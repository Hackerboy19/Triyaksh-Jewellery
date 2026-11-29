/* /api/whatsapp — the team's WhatsApp bot (WhatsApp Cloud API webhook).
   GET  : Meta's webhook check (hub.verify_token must equal WHATSAPP_VERIFY_TOKEN).
   POST : incoming messages. Signed by Meta (X-Hub-Signature-256, checked with WHATSAPP_APP_SECRET).
   - From a team number (Admin › Settings › Team on WhatsApp): commands — orders, today, TF-1005,
     confirm / process / dispatch / deliver / cancel / paid TF-1005, stock, low, enquiries, help —
     and anything else is shared with the rest of the team (a team chat through the shop number).
   - From anyone else (a customer): saved as an enquiry and passed to the team.
   relay(from, text, exceptPhone) is also used by the admin to post into the team chat. */
const L = require('./_lib'), WA = require('./_wa'), crypto = require('crypto');
const inr = n => '₹' + Math.round(+n || 0).toLocaleString('en-IN');
const LBL = { pending: 'Received', confirmed: 'Confirmed', crafting: 'Processing', dispatched: 'Dispatched', delivered: 'Delivered', cancelled: 'Cancelled' };
const PAY = { unpaid: 'unpaid', partial: 'part paid', paid: 'paid', 'part-refunded': 'part refunded', refunded: 'refunded' };
const HELP = `*Team commands*
• *orders* — open orders
• *today* / *week* / *month* — sales
• *TF-1005* — an order's details
• *confirm TF-1005*
• *process TF-1005*
• *dispatch TF-1005 BlueDart AWB123*
• *deliver TF-1005*
• *paid TF-1005 110081 UPI-REF*
• *cancel TF-1005 reason*
• *stock emerald* · *low* — stock
• *enquiries* — new enquiries
Anything else you send is shared with the team.`;
async function cat() { const s = await L.redis(['GET', L.K.cat]); return s ? JSON.parse(s) : {} }
const team = c => ((c.notify || {}).team || []).filter(m => m.phone && m.active !== false);
async function relay(from, text, exceptPhone) {
  const c = await cat(), to = team(c).filter(m => m.chat !== false && WA.norm(m.phone) !== WA.norm(exceptPhone));
  await L.pipeline([['LPUSH', 'tf:teamchat', JSON.stringify({ at: new Date().toISOString(), from, text: String(text).slice(0, 1500) })], ['LTRIM', 'tf:teamchat', 0, 499]]);
  let n = 0; for (const m of to) { try { if ((await WA.send(m.phone, `*${from}*: ${text}`)).sent) n++ } catch (e) {} }
  return n;
}
const line = (o, name) => `${o.no} · ${name || (o.ship && o.ship.name) || 'Guest'} · ${inr(o.total)} · ${LBL[o.status] || o.status} · ${PAY[o.payStatus || 'unpaid']}`;
function details(o, c) { const pn = id => ((c.products || []).find(p => p.id === id) || { name: 'Removed piece' }).name, s = o.ship || {}, si = o.shipInfo || {};
  return `*${o.no}* — ${LBL[o.status]}${o.est && !o.priceConfirmed ? ' · ⚠️ estimated prices to confirm' : ''}
${o.items.map(i => `${i.q} × ${pn(i.pid)}${i.sz ? ' (size ' + i.sz + ')' : ''} · ${inr(i.price * i.q)}`).join('\n')}
Total ${inr(o.total)}${o.disc ? ' (offer ' + o.offer + ')' : ''} · ${PAY[o.payStatus || 'unpaid']}${o.paid ? ' ' + inr(o.paid) : ''}
${s.name || ''} · ${s.phone || ''}\n${[s.addr, s.city, s.state, s.pin].filter(Boolean).join(', ')}
Payment: ${o.pay || '—'}${si.awb ? '\nShipped: ' + [si.carrier, si.awb].filter(Boolean).join(' ') : ''}${o.note ? '\nNote: ' + o.note : ''}`}
async function command(m, text, c) {
  const t = text.trim(), q = t.toLowerCase(), w = { uid: 'wa:' + WA.norm(m.phone), role: 'staff', name: m.name || 'Team', via: 'WhatsApp' };
  const orders = () => L.redis(['HGETALL', L.K.kind('orders')]).then(L.hashToList);
  if (/^(help|menu|commands|hi|hello|\?)$/.test(q)) return HELP;
  if (/^(orders|open|open orders|pending)$/.test(q)) { const O = (await orders()).filter(o => !['delivered', 'cancelled'].includes(o.status)).sort((a, b) => String(b.placed || b.date).localeCompare(String(a.placed || a.date)));
    return O.length ? `*Open orders (${O.length})*\n` + O.slice(0, 12).map(o => line(o)).join('\n') + (O.length > 12 ? `\n…and ${O.length - 12} more in the admin` : '') : 'No open orders 🎉' }
  const per = q.match(/^(today|sales|sales today|week|this week|month|this month)$/);
  if (per) { const d = new Date(Date.now() + 330 * 60e3), today = d.toISOString().slice(0, 10), from = /week/.test(q) ? new Date(Date.now() + 330 * 60e3 - 6 * 864e5).toISOString().slice(0, 10) : /month/.test(q) ? today.slice(0, 8) + '01' : today;
    const O = (await orders()).filter(o => String(o.date) >= from && String(o.date) <= today && o.status !== 'cancelled'), net = O.reduce((s, o) => s + o.total - (o.refunds || []).reduce((a, r) => a + r.amt, 0), 0);
    return `*Sales ${from === today ? 'today' : 'since ' + from}*\n${O.length} order${O.length === 1 ? '' : 's'} · ${inr(net)}${O.length ? '\n' + O.slice(0, 8).map(o => line(o)).join('\n') : ''}` }
  const one = q.match(/^tf-?\s?(\d{3,})$/);
  if (one) { const o = (await orders()).find(x => x.no === 'TF-' + one[1]); return o ? details(o, c) : `No order TF-${one[1]}.` }
  const act = t.match(/^(confirm|process|processing|prepare|dispatch|dispatched|ship|shipped|deliver|delivered|cancel|paid)\s+tf-?\s?(\d{3,})\s*(.*)$/i);
  if (act) { if (!m.act) return 'Your number can view orders but not change them. Ask the owner to allow it in Settings › Team on WhatsApp.';
    const no = 'TF-' + act[2], rest = act[3].trim(), v = act[1].toLowerCase(), O = require('./_orderops');
    let r;
    if (v === 'confirm') r = await O.orderAct(no, 'confirm', { note: rest }, w);
    else if (/^(process|processing|prepare)$/.test(v)) r = await O.orderAct(no, 'status', { to: 'crafting' }, w);
    else if (/^(dispatch|dispatched|ship|shipped)$/.test(v)) { const [carrier, awb] = rest.split(/\s+/); if (carrier) { r = await O.orderAct(no, 'ship', { carrier, awb: awb || '', date: new Date().toISOString().slice(0, 10) }, w); if (r.error) return '⚠️ ' + r.error } r = await O.orderAct(no, 'status', { to: 'dispatched' }, w) }
    else if (/^deliver/.test(v)) r = await O.orderAct(no, 'status', { to: 'delivered' }, w);
    else if (v === 'cancel') r = await O.orderAct(no, 'cancel', { reason: rest || 'Cancelled on WhatsApp' }, w);
    else { const [amt, ref] = rest.split(/\s+/); const cur = (await orders()).find(x => x.no === no); if (!cur) return `No order ${no}.`;
      r = await O.orderAct(no, 'pay', { status: amt && +amt.replace(/\D/g, '') < cur.total ? 'partial' : 'paid', paid: amt ? +amt.replace(/[^\d.]/g, '') : cur.total, ref: ref || '' }, w) }
    if (r.error) return '⚠️ ' + r.error;
    await require('./_notify').send('updates', `${no} — ${LBL[r.order.status]}${r.order.payStatus === 'paid' && v === 'paid' ? ' · paid' : ''} (by ${w.name} on WhatsApp)`, null, { cat: c, waOnly: true, except: m.phone }).catch(() => {});
    return `✓ ${line(r.order)}` }
  if (/^(low|low stock)$/.test(q) || /^stock\b/.test(q)) { const st = L.flatToMap(await L.redis(['HGETALL', L.K.stock])), term = q.replace(/^stock\s*/, ''), lowAt = +((c.inventory || {}).low) || 2;
    const P = (c.products || []).filter(p => p.status !== 'archived' && (/^low/.test(q) ? (st[p.id] || 0) <= lowAt : !term || (p.name + ' ' + p.sku).toLowerCase().includes(term)));
    return P.length ? P.slice(0, 15).map(p => `${p.name} (${p.sku}) — ${st[p.id] || 0} in stock`).join('\n') : (/^low/.test(q) ? 'Nothing is low on stock.' : 'No piece matches “' + term + '”.') }
  if (/^(enquiries|enquiry|enq|messages)$/.test(q)) { const E = L.hashToList(await L.redis(['HGETALL', L.K.kind('enquiries')])).filter(e => e.status === 'new').sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return E.length ? `*New enquiries (${E.length})*\n` + E.slice(0, 8).map(e => `${e.date} · ${e.name || 'Visitor'} (${e.contact || '—'}): ${String(e.msg).slice(0, 140)}`).join('\n') : 'No new enquiries.' }
  return null; // not a command: shared with the team
}
function rawBody(req) { return new Promise(res => { if (typeof req.rawBody === 'string') return res(req.rawBody); const ch = []; req.on('data', c => ch.push(c)); req.on('end', () => res(Buffer.concat(ch).toString('utf8'))); req.on('error', () => res('')) }) }
const handler = async (req, res) => {
  if (req.method === 'GET') { const qy = req.query || {};
    if (qy['hub.mode'] === 'subscribe' && process.env.WHATSAPP_VERIFY_TOKEN && qy['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN) { res.statusCode = 200; res.setHeader('content-type', 'text/plain'); return res.end(String(qy['hub.challenge'] || '')) }
    return L.send(res, 403, { error: 'Verification failed' }) }
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.configured() || !WA.ready()) return L.send(res, 503, { error: 'WhatsApp is not set up' });
  const raw = await rawBody(req);
  if (process.env.WHATSAPP_APP_SECRET) { const sig = String(req.headers['x-hub-signature-256'] || ''), want = 'sha256=' + crypto.createHmac('sha256', process.env.WHATSAPP_APP_SECRET).update(raw).digest('hex');
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return L.send(res, 401, { error: 'Bad signature' }) }
  let b; try { b = JSON.parse(raw || '{}') } catch (e) { b = typeof req.body === 'object' ? req.body : {} }
  return L.wrap(res, async () => {
    const msgs = []; (b.entry || []).forEach(e => (e.changes || []).forEach(ch => { const v = ch.value || {}, names = Object.fromEntries((v.contacts || []).map(x => [x.wa_id, (x.profile || {}).name])); (v.messages || []).forEach(m => msgs.push(Object.assign({ pname: names[m.from] }, m))) }));
    const c = msgs.length ? await cat() : {};
    for (const m of msgs.slice(0, 20)) {
      if (!(await L.redis(['SET', 'tf:wamsg:' + m.id, '1', 'NX', 'EX', 86400]))) continue; // Meta can deliver twice
      const text = m.type === 'text' ? String((m.text || {}).body || '') : m.type === 'button' ? String((m.button || {}).text || '') : m.type === 'interactive' ? String(((m.interactive || {}).button_reply || {}).title || '') : '[' + m.type + ']';
      const who = team(c).find(x => WA.norm(x.phone) === WA.norm(m.from));
      if (who) { const reply = await command(who, text, c);
        if (reply) { await WA.send(m.from, reply); await L.audit({ uid: 'wa:' + m.from, name: who.name, role: 'team' }, 'WhatsApp command', text.slice(0, 120)) }
        else { const n = await relay(who.name || '+' + m.from, text, m.from); await WA.send(m.from, n ? `✓ Shared with ${n} team member${n === 1 ? '' : 's'}. Send *help* for commands.` : 'Nobody else is in the team chat yet. Send *help* for commands.') } continue }
      // a customer writing to the shop's number: keep it as an enquiry and tell the team
      const e = { id: 'w' + m.id.replace(/[^a-zA-Z0-9]/g, '').slice(-16), type: 'whatsapp', name: L.str(m.pname || 'WhatsApp customer', 120), contact: '+' + m.from, msg: L.str(text, 2000), date: new Date().toISOString().slice(0, 10), status: 'new', pid: '' };
      await L.redis(['HSETNX', L.K.kind('enquiries'), e.id, JSON.stringify(e)]);
      await require('./_notify').send('enquiry', `From ${e.name} (${e.contact}) on WhatsApp:\n${e.msg}\n\nReply to them directly from the shop's WhatsApp.`, null, { cat: c }).catch(() => {});
      const auto = (c.notify || {}).waAuto; if (auto) await WA.send(m.from, auto);
    }
    L.send(res, 200, { ok: true });
  });
};
module.exports = handler; module.exports.relay = relay; module.exports.command = command;
