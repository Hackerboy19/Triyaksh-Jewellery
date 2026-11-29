/* GET /api/admin → everything: catalogue, version and every record list (admin only) */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  if (!L.isAdmin(req)) return L.send(res, 401, { error: 'Admin sign-in needed' });
  return L.wrap(res, async () => {
    const r = await L.pipeline([['GET', L.K.cat], ['GET', L.K.ver], ['GET', L.K.seq], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales], ...L.KINDS.map(k => ['HGETALL', L.K.kind(k)])]);
    const out = { cat: r[0] ? JSON.parse(r[0]) : null, ver: +r[1] || 0, seq: +r[2] || 0 };
    if (out.cat) { const stock = L.flatToMap(r[3]), sales = L.flatToMap(r[4]); await L.pipeline(L.seedCounts(out.cat, stock, sales)); L.mergeCounts(out.cat, stock, sales) }
    L.KINDS.forEach((k, i) => out[k] = L.hashToList(r[5 + i]));
    L.send(res, 200, out);
  });
};
