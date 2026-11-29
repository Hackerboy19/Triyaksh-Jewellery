/* POST /api/order {order, customer} — a shopper places an order.
   The server gives it the next order number, checks every piece is live and priced, works out
   every price, the coupon and shipping again from the published catalogue (api/_shared.js — the
   same rules the shop page uses) and refuses the order if the shopper saw different numbers,
   takes stock down exactly (refusing if a piece would go below zero) and stores the order and
   customer. The catalogue itself is not rewritten. */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req); const o = b && b.order, c = b && b.customer;
  if (!o || !Array.isArray(o.items) || !o.items.length || o.items.length > 30 || !o.ship || !c || !c.id) return L.send(res, 400, { error: 'Order incomplete' });
  return L.wrap(res, async () => {
    const [catS, seqS, n, st, sa, usedS] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.seq], ['HLEN', L.K.kind('orders')], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales], ['HGETALL', L.K.cpn]]);
    if (!catS) return L.send(res, 409, { error: 'The shop has not been published to the database yet' });
    const cat = JSON.parse(catS); await L.pipeline(L.seedCounts(cat, L.flatToMap(st), L.flatToMap(sa)));
    const lines = [];
    for (const i of o.items) {
      const p = cat.products.find(x => x.id === i.pid);
      if (!p || p.status !== 'live' || p.por) return L.send(res, 409, { error: 'A piece in your bag is no longer available', pid: i.pid });
      const ex = lines.find(l => l.pid === i.pid), q = Math.max(1, Math.min(10, Math.round(+i.q || 1)));
      if (ex) ex.q += q; else lines.push({ pid: i.pid, q, name: p.name });
      i.q = q;
    }
    // prices: worked out here, never taken from the browser
    const state = o.priceState && o.priceState !== 'India' ? String(o.priceState) : '';
    const T = L.X.totals(cat, o.items, o.offer || '', state, null, { used: L.flatToMap(usedS) });
    if (T.por) return L.send(res, 409, { error: 'A piece in your bag is priced on request', reprice: true });
    const moved = o.items.find(i => { const l = T.lines.find(x => x.pid === i.pid); return !l || Math.abs((+i.price || 0) - l.price) > 1 });
    if (moved) return L.send(res, 409, { error: 'Prices have changed since this page was opened — please check your bag', reprice: true, pid: moved.pid });
    if (o.offer && !T.offer.ok) return L.send(res, 409, { error: T.offer.used ? 'That coupon has been used up' : T.offer.expired ? 'That coupon has expired' : 'That coupon no longer applies', reprice: true });
    if (Math.abs((+o.total || 0) - T.total) > 1) return L.send(res, 409, { error: 'The order total has changed — please check your bag', reprice: true });
    // take stock down exactly; if any piece would go below zero, put every line back and refuse
    const after = await L.pipeline(lines.map(l => ['HINCRBY', L.K.stock, l.pid, -l.q]));
    const short = lines.findIndex((l, k) => +after[k] < 0);
    if (short >= 0) {
      await L.pipeline(lines.map(l => ['HINCRBY', L.K.stock, l.pid, l.q]));
      const left = Math.max(0, +after[short] + lines[short].q);
      return L.send(res, 409, { error: left ? `Only ${left} of ${lines[short].name} left` : `${lines[short].name} has just sold out`, pid: lines[short].pid });
    }
    if (!seqS) await L.redis(['SET', L.K.seq, String(Math.max(1004, 1000 + (+n || 0))), 'NX']);
    const seq = await L.redis(['INCR', L.K.seq]);
    const at = new Date().toISOString();
    const order = { id: L.str(o.id, 40), no: 'TF-' + seq, date: at.slice(0, 10), placed: at, cid: L.str(c.id, 40), priceState: L.str(o.priceState, 40), status: 'pending',
      items: o.items.map(i => { const l = T.lines.find(x => x.pid === i.pid); return Object.assign({ pid: i.pid, q: i.q, price: l.price, est: l.est }, i.sz ? { sz: L.str(i.sz, 20) } : {}) }),
      pay: L.str(o.pay, 120), payStatus: 'unpaid', paid: 0, ship: Object.fromEntries(['name', 'addr', 'city', 'state', 'pin', 'phone', 'email'].map(k => [k, L.str(o.ship[k], 300)])),
      offer: T.offer.ok ? String(T.offer.o.code).toUpperCase() : '', sub: T.sub, disc: T.disc, shipFee: T.ship, gst: 0, gstPct: +(cat.site && cat.site.gst) || 0, total: T.total, est: T.est,
      gift: o.gift && o.gift.msg != null ? { msg: L.str(o.gift.msg, 240) } : null, log: [{ at, by: 'Shopper', t: 'Order placed' }] };
    const cust = { id: L.str(c.id, 40), name: L.str(c.name, 120), email: L.str(c.email, 160), phone: L.str(c.phone, 40), city: L.str(c.city, 80), joined: L.str(c.joined, 20) };
    const prev = await L.redis(['HGET', L.K.kind('customers'), cust.id]);
    const old = prev ? JSON.parse(prev) : null;
    const merged = old ? Object.assign(old, { phone: old.phone || cust.phone, city: old.city || cust.city }) : cust;
    await L.pipeline([['HSET', L.K.kind('orders'), order.id, JSON.stringify(order)], ['HSET', L.K.kind('customers'), cust.id, JSON.stringify(merged)], ...lines.map(l => ['HINCRBY', L.K.sales, l.pid, l.q]),
      ...(order.offer ? [['HINCRBY', L.K.cpn, order.offer, 1]] : []),
      ...L.moveCmds(lines.map((l, k) => ({ pid: l.pid, d: -l.q, after: +after[k], reason: 'Sold · ' + order.no })), null, order.no), ...L.logCmds(null, 'Order placed', order.no + ' · ₹' + order.total)]);
    // alerts (never block the order)
    const N = require('./_notify'), low = +(cat.inventory && cat.inventory.low) || 2, inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
    try { await N.send('order', `${order.no} — ${inr(order.total)}${order.est ? ' (includes estimated prices to confirm)' : ''}\n${order.items.map(i => i.q + ' × ' + (lines.find(l => l.pid === i.pid) || {}).name + ' · ' + inr(i.price)).join('\n')}\n\n${order.ship.name}, ${order.ship.city} · ${order.ship.phone}`);
      const lowL = lines.filter((l, k) => +after[k] <= low); if (lowL.length) await N.send('lowstock', lowL.map(l => l.name + ': ' + Math.max(0, +after[lines.indexOf(l)]) + ' left').join('\n')) } catch (e) { console.error('notify', e.message) }
    L.send(res, 200, { ok: true, no: order.no, id: order.id, order, stock: Object.fromEntries(lines.map((l, k) => [l.pid, +after[k]])) });
  });
};
