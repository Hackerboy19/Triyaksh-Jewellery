/* GET  /api/db  → public catalogue + media (or {configured:false} when no database is set up)
   PUT  /api/db  → admin saves the catalogue {cat, ver} */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (!L.configured()) return L.send(res, 200, { configured: false });
    return L.wrap(res, async () => {
      const [catS, ver, media, st, sa] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.ver], ['HGETALL', L.K.kind('media')], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales]]);
      let cat = null;
      if (catS) { cat = JSON.parse(catS); const stock = L.flatToMap(st), sales = L.flatToMap(sa); await L.pipeline(L.seedCounts(cat, stock, sales)); L.mergeCounts(cat, stock, sales) }
      L.send(res, 200, { configured: true, cat, ver: +ver || 0, media: L.hashToList(media) });
    });
  }
  if (req.method === 'PUT') {
    if (!L.guard(res)) return;
    if (!L.isAdmin(req)) return L.send(res, 401, { error: 'Admin sign-in needed' });
    const b = await L.body(req); if (!b || !b.cat || typeof b.cat !== 'object' || !Array.isArray(b.cat.products)) return L.send(res, 400, { error: 'Catalogue missing' });
    const s = JSON.stringify(L.stripCounts(b.cat)); if (s.length > L.MAX_CAT) return L.send(res, 413, { error: 'Catalogue too large for the database (' + Math.round(s.length / 1024) + ' KB)' });
    const base = b.base == null ? '' : String(b.base);
    return L.wrap(res, async () => {
      const [ok, v] = await L.redis(['EVAL', L.CAS, 2, L.K.cat, L.K.ver, s, base]);
      if (!+ok) return L.send(res, 409, { error: 'The shop was changed in another admin window', ver: +v || 0 });
      // pieces new to the database start from the stock entered in admin; existing counts are left alone
      const [st, sa] = await L.pipeline([['HGETALL', L.K.stock], ['HGETALL', L.K.sales]]);
      await L.pipeline(L.seedCounts(b.cat, L.flatToMap(st), L.flatToMap(sa)));
      L.send(res, 200, { ok: true, ver: +v });
    });
  }
  res.setHeader('allow', 'GET, PUT'); L.send(res, 405, { error: 'Method not allowed' });
};
