/* GET  /api/db  → public catalogue + media (or {configured:false} when no database is set up)
   PUT  /api/db  → admin saves the catalogue {cat, base}. Each changed section needs the
   matching permission (pieces → catalog, rates/coupons → pricing, pages → content,
   everything else → settings); the catalogue is checked before it is stored. */
const L = require('./_lib');
const PRIVATE = ['cost'];
module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (!L.configured()) return L.send(res, 200, { configured: false });
    return L.wrap(res, async () => {
      const [catS, ver, media, st, sa, used] = await L.pipeline([['GET', L.K.cat], ['GET', L.K.ver], ['HGETALL', L.K.kind('media')], ['HGETALL', L.K.stock], ['HGETALL', L.K.sales], ['HGETALL', L.K.cpn]]);
      let cat = null;
      if (catS) { cat = JSON.parse(catS); const stock = L.flatToMap(st), sales = L.flatToMap(sa); await L.pipeline(L.seedCounts(cat, stock, sales)); L.mergeCounts(cat, stock, sales);
        cat.products.forEach(p => PRIVATE.forEach(k => delete p[k])); delete cat.notify /* team emails and phone numbers */ }
      L.send(res, 200, { configured: true, cat, ver: +ver || 0, media: L.hashToList(media), cpnUsed: L.flatToMap(used) });
    });
  }
  if (req.method === 'PUT') {
    if (!L.guard(res)) return;
    const b = await L.body(req); if (!b || !b.cat || typeof b.cat !== 'object' || !Array.isArray(b.cat.products)) return L.send(res, 400, { error: 'Catalogue missing' });
    return L.wrap(res, async () => {
      const w = await L.who(req); if (!w) return L.send(res, 401, { error: 'Admin sign-in needed' });
      const clean = L.stripCounts(b.cat); delete clean.users;
      const s = JSON.stringify(clean); if (s.length > L.MAX_CAT) return L.send(res, 413, { error: 'Catalogue too large for the database (' + Math.round(s.length / 1024) + ' KB)' });
      const errs = L.X.validateCat(clean); if (errs.length) return L.send(res, 400, { error: errs[0], errors: errs });
      const curS = await L.redis(['GET', L.K.cat]), cur = curS ? JSON.parse(curS) : {};
      const changed = [...new Set([...Object.keys(clean), ...Object.keys(cur)])].filter(k => JSON.stringify(clean[k]) !== JSON.stringify(cur[k]));
      const denied = curS ? [...new Set(changed.map(L.X.permOfKey))].filter(p => !L.can(w, p)) : (L.can(w, 'settings') ? [] : ['settings']);
      if (denied.length) return L.send(res, 403, { error: 'Your role (' + w.role + ') cannot change ' + denied.join(', ') });
      const base = b.base == null ? '' : String(b.base);
      const [ok, v] = await L.redis(['EVAL', L.CAS, 2, L.K.cat, L.K.ver, s, base]);
      if (!+ok) return L.send(res, 409, { error: 'The shop was changed in another admin window', ver: +v || 0 });
      // pieces new to the database start from the stock entered in admin; existing counts are left alone
      const [st, sa] = await L.pipeline([['HGETALL', L.K.stock], ['HGETALL', L.K.sales]]);
      const stock = L.flatToMap(st), fresh = b.cat.products.filter(p => !(p.id in stock));
      await L.pipeline([...L.seedCounts(b.cat, stock, L.flatToMap(sa)), ...L.moveCmds(fresh.filter(p => +p.stock > 0).map(p => ({ pid: p.id, d: Math.round(+p.stock), after: Math.round(+p.stock), reason: 'Opening stock' })), w, 'new piece')]);
      const cp = Object.fromEntries((cur.products || []).map(p => [p.id, JSON.stringify(p)]));
      const names = changed.includes('products') ? clean.products.filter(p => cp[p.id] !== JSON.stringify(p)).map(p => p.name).concat((cur.products || []).filter(p => !clean.products.some(x => x.id === p.id)).map(p => p.name + ' (deleted)')) : [];
      await L.audit(w, curS ? 'Saved shop settings' : 'Published the shop', changed.join(', ') + (names.length ? ' — ' + names.slice(0, 6).join(', ') + (names.length > 6 ? ' +' + (names.length - 6) : '') : ''));
      L.send(res, 200, { ok: true, ver: +v });
    });
  }
  res.setHeader('allow', 'GET, PUT'); L.send(res, 405, { error: 'Method not allowed' });
};
