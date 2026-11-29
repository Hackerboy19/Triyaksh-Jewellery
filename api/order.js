/* POST /api/order {order, customer} — a shopper places an order.
   The server gives it the next order number, checks every piece is live and priced, takes
   stock down exactly (refusing if a piece would go below zero) and stores the order and customer.
   The catalogue itself is not rewritten. */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req); const o = b && b.order, c = b && b.customer;
  if (!o || !Array.isArray(o.items) || !o.items.length || o.items.length > 30 || !o.ship || !c || !c.id) return L.send(res, 400, { error: 'Order incomplete' });
  return L.wrap(res, async () => {
    const [catS, seqS, n, st, sa] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.seq], ['HLEN', L.K.kind('orders')], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales]]);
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
    const order = Object.assign({}, o, { no: 'TF-' + seq, status: 'pending', placed: new Date().toISOString() });
    delete order.priceCheck;
    const cust = { id: L.str(c.id, 40), name: L.str(c.name, 120), email: L.str(c.email, 160), phone: L.str(c.phone, 40), city: L.str(c.city, 80), joined: L.str(c.joined, 20) };
    const prev = await L.redis(['HGET', L.K.kind('customers'), cust.id]);
    const old = prev ? JSON.parse(prev) : null;
    const merged = old ? Object.assign(old, { phone: old.phone || cust.phone, city: old.city || cust.city }) : cust;
    await L.pipeline([['HSET', L.K.kind('orders'), order.id, JSON.stringify(order)], ['HSET', L.K.kind('customers'), cust.id, JSON.stringify(merged)], ...lines.map(l => ['HINCRBY', L.K.sales, l.pid, l.q])]);
    L.send(res, 200, { ok: true, no: order.no, id: order.id, stock: Object.fromEntries(lines.map((l, k) => [l.pid, +after[k]])) });
  });
};
