/* POST /api/records {ops:[{kind, op:'put'|'del', id, item}]}
   Admin: any change to orders, customers, enquiries, appointments, media.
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
  const admin = L.isAdmin(req);
  return L.wrap(res, async () => {
    const cmds = [], refused = [];
    for (const o of ops) {
      if (o && o.kind === 'stock' && admin && o.id && String(o.id).length <= 120) {
        // admin sets a piece's stock: only sent when the admin changed that number
        if (o.op === 'del') cmds.push(['HDEL', L.K.stock, String(o.id)], ['HDEL', L.K.sales, String(o.id)]);
        else cmds.push(['HSET', L.K.stock, String(o.id), String(Math.max(0, Math.round(+(o.item && o.item.qty) || 0)))]);
        continue;
      }
      if (!o || !L.KINDS.includes(o.kind) || !o.id || String(o.id).length > 60) { refused.push(o && o.id); continue }
      const key = L.K.kind(o.kind), id = String(o.id);
      if (admin) {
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
      } else cmds.push(['HSETNX', key, id, JSON.stringify(it)]);
    }
    await L.pipeline(cmds);
    L.send(res, 200, { ok: true, saved: cmds.length, refused });
  });
};
