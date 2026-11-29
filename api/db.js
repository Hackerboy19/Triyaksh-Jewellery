/* GET  /api/db  → public catalogue + media (or {configured:false} when no database is set up)
   PUT  /api/db  → admin saves the catalogue {cat, ver} */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (!L.configured()) return L.send(res, 200, { configured: false });
    return L.wrap(res, async () => {
      const [cat, ver, media] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.ver], ['HGETALL', L.K.kind('media')]]);
      L.send(res, 200, { configured: true, cat: cat ? JSON.parse(cat) : null, ver: +ver || 0, media: L.hashToList(media) });
    });
  }
  if (req.method === 'PUT') {
    if (!L.guard(res)) return;
    if (!L.isAdmin(req)) return L.send(res, 401, { error: 'Admin sign-in needed' });
    const b = await L.body(req); if (!b || !b.cat || typeof b.cat !== 'object' || !Array.isArray(b.cat.products)) return L.send(res, 400, { error: 'Catalogue missing' });
    const s = JSON.stringify(b.cat); if (s.length > L.MAX_CAT) return L.send(res, 413, { error: 'Catalogue too large for the database (' + Math.round(s.length / 1024) + ' KB)' });
    return L.wrap(res, async () => { const [, ver] = await L.pipeline([['SET', L.K.cat, s], ['INCR', L.K.ver]]); L.send(res, 200, { ok: true, ver }) });
  }
  res.setHeader('allow', 'GET, PUT'); L.send(res, 405, { error: 'Method not allowed' });
};
