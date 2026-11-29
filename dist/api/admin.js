/* GET /api/admin → everything the signed-in account may see: catalogue (with costs), version,
   counters and the record lists its role allows. */
const L = require('./_lib');
const KIND_PERM = { orders: 'orders', customers: 'customers', enquiries: 'enquiries', appointments: 'enquiries', media: 'media' };
module.exports = async (req, res) => {
  if (req.method !== 'GET') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  return L.wrap(res, async () => {
    const w = await L.who(req); if (!w) return L.send(res, 401, { error: 'Admin sign-in needed' });
    const r = await L.pipeline([['GET', L.K.cat], ['GET', L.K.ver], ['GET', L.K.seq], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales], ['HGETALL', L.K.cpn], ...L.KINDS.map(k => ['HGETALL', L.K.kind(k)])]);
    const out = { cat: r[0] ? JSON.parse(r[0]) : null, ver: +r[1] || 0, seq: +r[2] || 0, cpnUsed: L.flatToMap(r[5]), me: Object.assign({}, w, { perms: L.X.ROLES[w.role] }) };
    if (out.cat) { const stock = L.flatToMap(r[3]), sales = L.flatToMap(r[4]); await L.pipeline(L.seedCounts(out.cat, stock, sales)); L.mergeCounts(out.cat, stock, sales) }
    L.KINDS.forEach((k, i) => { if (L.can(w, KIND_PERM[k])) out[k] = L.hashToList(r[6 + i]) });
    L.send(res, 200, out);
  });
};
