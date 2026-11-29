/* POST /api/orders {id, action, args} — admin changes an order: status, confirm, cancel
   (stock goes back), re-open (stock comes off), payment, refund, shipping, invoice, note.
   The rules are TFX.orderAction in _shared.js, the same function the admin runs offline. */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req); if (!b || !b.id || !b.action) return L.send(res, 400, { error: 'Order and action needed' });
  return L.wrap(res, async () => {
    const w = await L.who(req); if (!w) return L.send(res, 401, { error: 'Admin sign-in needed' });
    if (!L.can(w, 'orders')) return L.send(res, 403, { error: 'Your role cannot change orders' });
    const r = await require('./_orderops').orderAct(String(b.id), b.action, b.args, w);
    if (r.error) return L.send(res, r.code, { error: r.error });
    if (b.action === 'status' || b.action === 'cancel' || b.action === 'confirm') await require('./_notify').send('updates', `${r.order.no} — ${r.order.status} (by ${w.name})`).catch(() => {});
    L.send(res, 200, { ok: true, order: r.order, stock: r.stock });
  });
};
