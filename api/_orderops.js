/* One way to change an order on the server — used by the admin (api/orders.js) and the team
   WhatsApp bot (api/whatsapp.js): load it, apply TFX.orderAction, move stock, keep the movement
   and activity records, save. Returns {order, stock} or {error, code}. */
const L = require('./_lib');
async function orderAct(no_or_id, action, args, w) {
  const key = L.K.kind('orders');
  let raw = await L.redis(['HGET', key, String(no_or_id)]);
  if (!raw && /^TF-\d+$/i.test(no_or_id)) { const o = L.hashToList(await L.redis(['HGETALL', key])).find(x => x.no === String(no_or_id).toUpperCase()); raw = o ? JSON.stringify(o) : null }
  if (!raw) return { error: 'Order not found', code: 404 };
  const o = JSON.parse(raw); args = Object.assign({}, args);
  if (action === 'invoice' && !o.invoice) args.no = L.X.invoiceNo(await L.redis(['INCR', L.K.inv(L.X.fy())]), Date.now());
  const r = L.X.orderAction(o, action, args, w.name);
  if (r.error) return { error: r.error, code: 400 };
  if (r.moves.length) { const after = await L.pipeline(r.moves.map(m => ['HINCRBY', L.K.stock, m.pid, m.d])); r.moves.forEach((m, k) => { m.after = Math.max(0, +after[k]) }) }
  await L.pipeline([['HSET', key, o.id, JSON.stringify(r.order)], ...L.moveCmds(r.moves, w, o.no), ...L.logCmds(w, 'Order ' + o.no, action + (args.to ? ' → ' + args.to : '') + (args.amount ? ' ₹' + args.amount : '') + (w.via ? ' (' + w.via + ')' : ''))]);
  return { order: r.order, stock: Object.fromEntries(r.moves.map(m => [m.pid, m.after])) };
}
module.exports = { orderAct };
