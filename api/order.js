/* POST /api/order {order, customer} — a shopper places an order.
   The server gives it the next order number, checks every piece is live, priced and in
   stock, takes the stock down in the catalogue and stores the order and the customer. */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req); const o = b && b.order, c = b && b.customer;
  if (!o || !Array.isArray(o.items) || !o.items.length || o.items.length > 30 || !o.ship || !c || !c.id) return L.send(res, 400, { error: 'Order incomplete' });
  return L.wrap(res, async () => {
    const [catS, seqS, n] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.seq], ['HLEN', L.K.kind('orders')]]);
    if (!catS) return L.send(res, 409, { error: 'The shop has not been published to the database yet' });
    const cat = JSON.parse(catS);
    for (const i of o.items) {
      const p = cat.products.find(x => x.id === i.pid);
      if (!p || p.status !== 'live' || p.por) return L.send(res, 409, { error: 'A piece in your bag is no longer available', pid: i.pid });
      const q = Math.max(1, Math.min(10, Math.round(+i.q || 1)));
      if (p.stock < q) return L.send(res, 409, { error: `Only ${p.stock} of ${p.name} left`, pid: i.pid });
      i.q = q;
    }
    if (!seqS) await L.redis(['SET', L.K.seq, String(Math.max(1004, 1000 + (+n || 0))), 'NX']);
    const seq = await L.redis(['INCR', L.K.seq]);
    o.items.forEach(i => { const p = cat.products.find(x => x.id === i.pid); p.stock = Math.max(0, p.stock - i.q); p.sales = (+p.sales || 0) + i.q });
    const order = Object.assign({}, o, { no: 'TF-' + seq, status: 'pending', placed: new Date().toISOString(), priceCheck: 'shop' });
    const cust = { id: L.str(c.id, 40), name: L.str(c.name, 120), email: L.str(c.email, 160), phone: L.str(c.phone, 40), city: L.str(c.city, 80), joined: L.str(c.joined, 20) };
    const prev = await L.redis(['HGET', L.K.kind('customers'), cust.id]);
    const merged = prev ? Object.assign(JSON.parse(prev), { phone: JSON.parse(prev).phone || cust.phone, city: JSON.parse(prev).city || cust.city }) : cust;
    await L.pipeline([['HSET', L.K.kind('orders'), order.id, JSON.stringify(order)], ['HSET', L.K.kind('customers'), cust.id, JSON.stringify(merged)], ['SET', L.K.cat, JSON.stringify(cat)], ['INCR', L.K.ver]]);
    L.send(res, 200, { ok: true, no: order.no, id: order.id });
  });
};
