/* POST /api/chat — the shop concierge.
   {do:'track', no, contact}   order status for a shopper who gives the order number and the email
                               or phone used on it (nothing is shown otherwise)
   {do:'ask', messages, page}  a free-form question answered by Claude from the published catalogue,
                               FAQs, stores and policies. Needs ANTHROPIC_API_KEY (CHAT_MODEL optional);
                               without it the answer is {ai:false} and the built-in concierge answers.
   Both are limited per address so the shop's quota cannot be run down. */
const L = require('./_lib');
const digits = s => String(s || '').replace(/\D/g, '').slice(-10);
const aiOn = () => !!process.env.ANTHROPIC_API_KEY;
async function limited(req, kind, max) { const k = 'tf:chat:' + kind + ':' + L.ip(req); const [n] = await L.pipeline([['INCR', k], ['EXPIRE', k, 600]]); return +n > max }
function context(cat) {
  const live = (cat.products || []).filter(p => p.status === 'live');
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const pieces = live.map(p => { const c = L.X.price(cat, p, ''); const col = (cat.collections || []).find(x => x.id === p.col);
    return `- id:${p.id} | ${p.name} | ${((cat.cats || []).find(x => x.id === p.cat) || {}).name || p.cat}${col ? ' | ' + col.name : ''} | ${[p.purity, p.metal].filter(Boolean).join(' ')} | stones: ${(p.gems || []).join(', ') || 'none'} | ${c ? (c.verified ? 'verified price ' : 'estimated price ') + inr(c.total) : 'price on request'} | ${p.stock > 0 ? 'in stock' : 'sold out'}${p.sub ? ' | ' + p.sub : ''}` }).join('\n');
  const faqs = (cat.faqs || []).map(f => `Q: ${f.q}\nA: ${f.a}`).join('\n');
  const stores = (cat.stores || []).map(s => `${s.name}: ${s.addr}. Phone ${s.phone}. ${s.hours}`).join('\n');
  const offers = (cat.offers || []).filter(o => o.active).map(o => `${o.code}: ${o.label}`).join('\n');
  const S = cat.shipping || {}, site = cat.site || {};
  return `SHOP: ${site.name || 'Triyaksh Fine Jewellery'}. Phone ${site.phone || ''}, email ${site.email || ''}, WhatsApp ${site.whatsapp || ''}.
PRICES: include ${+site.gst || 3}% GST. "Estimated" prices are worked out from today's metal rate and are confirmed by the boutique before payment; "verified" prices are quotations the boutique checked. Gold rates per gram: 24K ${(cat.rates || {})['24K'] || '-'}, 22K ${(cat.rates || {})['22K'] || '-'}, 18K ${(cat.rates || {})['18K'] || '-'}.
SHIPPING: ${S.fee ? '₹' + S.fee + (S.freeAbove ? ', free above ₹' + S.freeAbove : '') : 'free'}${S.insured ? ', insured' : ''}. Standard delivery: ${((cat.delivery || {}).def || {}).days || 'see checkout'}.
PIECES (live in the shop):\n${pieces}\nOFFERS:\n${offers || 'none'}\nBOUTIQUES:\n${stores}\nFAQ:\n${faqs}`;
}
module.exports = async (req, res) => {
  if (req.method === 'GET') return L.send(res, 200, { ai: aiOn() && L.configured() });
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req) || {};
  return L.wrap(res, async () => {
    if (b.do === 'track') {
      if (await limited(req, 'track', 20)) return L.send(res, 429, { error: 'Too many look-ups — please try again in a few minutes' });
      const no = String(b.no || '').toUpperCase().replace(/^TF-?/, 'TF-'), who = String(b.contact || '').trim().toLowerCase();
      if (!/^TF-\d{3,}$/.test(no) || who.length < 5) return L.send(res, 400, { error: 'Give the order number and the email or phone used on it' });
      const all = L.hashToList(await L.redis(['HGETALL', L.K.kind('orders')])), o = all.find(x => x.no === no);
      const match = o && ((o.ship && String(o.ship.email || '').toLowerCase() === who) || (digits(who).length >= 10 && digits(o.ship && o.ship.phone) === digits(who)));
      if (!match) return L.send(res, 404, { error: 'No order matches that number and contact' });
      const cat = JSON.parse(await L.redis(['GET', L.K.cat]) || '{}'), name = id => ((cat.products || []).find(p => p.id === id) || { name: 'A piece' }).name;
      return L.send(res, 200, { order: { no: o.no, date: o.date, status: o.status, payStatus: o.payStatus || 'unpaid', total: o.total, est: !!(o.est && !o.priceConfirmed),
        items: o.items.map(i => ({ name: name(i.pid), q: i.q })), shipInfo: o.shipInfo && o.shipInfo.awb ? { carrier: o.shipInfo.carrier, awb: o.shipInfo.awb, url: o.shipInfo.url } : null } });
    }
    if (b.do === 'ask') {
      if (!aiOn()) return L.send(res, 200, { ai: false });
      if (await limited(req, 'ask', 40)) return L.send(res, 429, { error: 'The concierge is busy — please try again in a few minutes' });
      const cat = JSON.parse(await L.redis(['GET', L.K.cat]) || '{}');
      if (cat.assistant && cat.assistant.ai === false) return L.send(res, 200, { ai: false });
      const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-10).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: L.str(m.text, 1200) })).filter(m => m.content);
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      if (!msgs.length) return L.send(res, 400, { error: 'Ask a question' });
      const system = `You are the concierge of an Indian fine jewellery house. Be warm, brief (under 90 words) and precise. Answer ONLY from the shop facts below; if something is not there, say so and offer the boutique on WhatsApp. Never invent pieces, prices, stock, discounts or policies. Prices are in rupees and include GST; say "estimated" for estimated prices. You cannot take payment or change orders — for orders, the shopper can use the bag and checkout, or you can offer to start checkout.
Reply with JSON only: {"reply":"…","show":["piece id", …up to 4 ids from the list, only when recommending pieces],"action":null or one of "checkout","track","appointment","human"}.
${context(cat)}`;
      const r = await fetch((process.env.ANTHROPIC_API_BASE || 'https://api.anthropic.com') + '/v1/messages', { method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: process.env.CHAT_MODEL || 'claude-haiku-5-5', max_tokens: 500, system, messages: msgs }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { console.error('chat', r.status, j && j.error); return L.send(res, 200, { ai: false, error: 'The concierge could not answer just now' }) }
      const text = ((j.content || []).find(x => x.type === 'text') || {}).text || '';
      let out; try { out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) } catch (e) { out = { reply: text } }
      const ids = new Set((cat.products || []).filter(p => p.status === 'live').map(p => p.id));
      return L.send(res, 200, { ai: true, reply: L.str(out.reply || '', 1500), show: (Array.isArray(out.show) ? out.show : []).filter(id => ids.has(id)).slice(0, 4), action: ['checkout', 'track', 'appointment', 'human'].includes(out.action) ? out.action : null });
    }
    L.send(res, 400, { error: 'Unknown request' });
  });
};
