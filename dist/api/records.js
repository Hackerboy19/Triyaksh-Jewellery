/* POST /api/records {ops:[{kind, op:'put'|'del', id, item}]}
   Admin: changes to the record lists its role allows (orders, customers, enquiries and
   appointments, media) and stock counts; each stock change is kept as a movement with its reason.
   Shoppers: may only add new enquiries and appointments, and save their own customer
   details (keyed by an id derived from their email); they cannot read or delete anything. */
const L = require('./_lib');
const clean = (kind, it) => {
  const s = L.str;
  if (kind === 'enquiries') return { id: s(it.id, 40), type: s(it.type, 20), name: s(it.name, 120), contact: s(it.contact, 160), msg: s(it.msg, 2000), date: s(it.date, 20), status: 'new', pid: s(it.pid, 120) };
  if (kind === 'appointments') return { id: s(it.id, 40), name: s(it.name, 120), phone: s(it.phone, 40), date: s(it.date, 20), time: s(it.time, 20), store: s(it.store, 40), kind: s(it.kind, 60), status: 'requested', pid: s(it.pid, 120), note: s(it.note, 600) };
  if (kind === 'customers') return { id: s(it.id, 40), name: s(it.name, 120), email: s(it.email, 160), phone: s(it.phone, 40), city: s(it.city, 80), joined: s(it.joined, 20) };
  return null;
};
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  const b = await L.body(req); const ops = b && Array.isArray(b.ops) ? b.ops.slice(0, 200) : null;
  if (!ops) return L.send(res, 400, { error: 'No changes sent' });
  return L.wrap(res, async () => {
    const w = L.readToken(req) ? await L.who(req) : null, admin = !!w;
    if (L.readToken(req) && !w) return L.send(res, 401, { error: 'Admin sign-in needed' });
    const cmds = [], refused = [], moves = [], notes = [];
    const stockNow = ops.some(o => o && o.kind === 'stock') && admin ? L.flatToMap(await L.redis(['HGETALL', L.K.stock])) : {};
    for (const o of ops) {
      if (o && o.kind === 'stock' && admin && o.id && String(o.id).length <= 120) {
        if (!L.can(w, 'inventory')) { refused.push(o.id); continue }
        // admin sets a piece's stock: only sent when the admin changed that number
        const id = String(o.id);
        if (o.op === 'del') { cmds.push(['HDEL', L.K.stock, id], ['HDEL', L.K.sales, id]); continue }
        const q = Math.max(0, Math.round(+(o.item && o.item.qty) || 0)), was = id in stockNow ? stockNow[id] : null;
        cmds.push(['HSET', L.K.stock, id, String(q)]);
        if (was !== q) moves.push({ pid: id, d: q - (was || 0), after: q, reason: String(o.item && o.item.reason || 'Stock count updated') });
        continue;
      }
      if (!o || !L.KINDS.includes(o.kind) || !o.id || String(o.id).length > 60) { refused.push(o && o.id); continue }
      const key = L.K.kind(o.kind), id = String(o.id);
      if (admin) {
        if (!L.can(w, { orders: 'orders', customers: 'customers', enquiries: 'enquiries', appointments: 'enquiries', media: 'media' }[o.kind])) { refused.push(id); continue }
        notes.push(o.kind + ' ' + (o.op === 'del' ? 'deleted ' : 'saved ') + (o.item && (o.item.no || o.item.name) || id));
        if (o.op === 'del') cmds.push(['HDEL', key, id]);
        else { const s = JSON.stringify(Object.assign({}, o.item, { id })); if (s.length > L.MAX_REC) { refused.push(id); continue } cmds.push(['HSET', key, id, s]) }
        continue;
      }
      // shoppers
      if (o.op !== 'put' || !['enquiries', 'appointments', 'customers'].includes(o.kind)) { refused.push(id); continue }
      const it = clean(o.kind, Object.assign({}, o.item, { id }));
      if (o.kind === 'customers') {
        if (!/^u_[a-z0-9]{6,20}$/.test(id) || !/^\S+@\S+\.\S+$/.test(it.email)) { refused.push(id); continue }
        const prev = await L.redis(['HGET', key, id]);
        const merged = prev ? Object.assign(JSON.parse(prev), { name: it.name || undefined, phone: it.phone || undefined, city: it.city || undefined }) : it;
        Object.keys(merged).forEach(k => merged[k] === undefined && delete merged[k]);
        cmds.push(['HSET', key, id, JSON.stringify(merged)]);
      } else { cmds.push(['HSETNX', key, id, JSON.stringify(it)]); if (o.kind === 'enquiries' || o.kind === 'appointments') notes.push(o.kind === 'enquiries' ? 'New enquiry from ' + (it.name || 'a visitor') + ': ' + it.msg : 'Appointment request from ' + it.name + ' for ' + it.date + ' ' + it.time) }
    }
    await L.pipeline([...cmds, ...L.moveCmds(moves, w, 'manual'), ...(admin && (notes.length || moves.length) ? L.logCmds(w, 'Updated records', [...notes, ...moves.map(m => 'stock ' + m.pid + ' → ' + m.after + ' (' + m.reason + ')')].slice(0, 8).join('; ')) : [])]);
    if (!admin && notes.length) await require('./_notify').send('enquiry', notes.join('\n')).catch(() => {});
    L.send(res, 200, { ok: true, saved: cmds.length, refused });
  });
};
