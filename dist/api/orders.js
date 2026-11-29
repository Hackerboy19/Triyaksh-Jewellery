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
    const key = L.K.kind('orders'), raw = await L.redis(['HGET', key, String(b.id)]);
    if (!raw) return L.send(res, 404, { error: 'Order not found' });
    const o = JSON.parse(raw), args = Object.assign({}, b.args);
    if (b.action === 'invoice' && !o.invoice) { const fy = L.X.fy(); args.no = L.X.invoiceNo(await L.redis(['INCR', L.K.inv(fy)]), Date.now()) }
    const r = L.X.orderAction(o, b.action, args, w.name);
    if (r.error) return L.send(res, 400, { error: r.error });
    const cmds = [['HSET', key, o.id, JSON.stringify(r.order)]];
    let after = [];
    if (r.moves.length) { after = await L.pipeline(r.moves.map(m => ['HINCRBY', L.K.stock, m.pid, m.d])); r.moves.forEach((m, k) => { m.after = +after[k]; if (m.after < 0) m.after = 0 }) }
    await L.pipeline([...cmds, ...L.moveCmds(r.moves, w, o.no), ...L.logCmds(w, 'Order ' + o.no, b.action + (args.to ? ' → ' + args.to : '') + (args.amount ? ' ₹' + args.amount : ''))]);
    L.send(res, 200, { ok: true, order: r.order, stock: Object.fromEntries(r.moves.map(m => [m.pid, m.after])) });
  });
};
