/* POST /api/login {user?, password} → {token, me}. With no user name (or "owner") the password is
   checked against ADMIN_PASSWORD; other accounts are the ones the owner added. 10 wrong tries
   per 15 minutes per address. */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  return L.wrap(res, async () => {
    const key = L.K.fail(L.ip(req)); const fails = +(await L.redis(['GET', key])) || 0;
    if (fails >= 10) return L.send(res, 429, { error: 'Too many attempts — try again in 15 minutes' });
    const b = await L.body(req) || {}, name = String(b.user || '').trim().toLowerCase();
    let me = null;
    if (!name || name === 'owner') { if (L.samePassword(b.password)) me = { uid: 'owner', role: 'owner', name: 'Owner' } }
    else { const all = L.hashToList(await L.redis(['HGETALL', L.K.users])), u = all.find(x => x.user === name && x.active !== false);
      if (u && L.checkPw(b.password, u)) { me = { uid: u.id, role: u.role, name: u.name || u.user }; u.last = new Date().toISOString(); await L.redis(['HSET', L.K.users, u.id, JSON.stringify(u)]) } }
    if (!me) { await L.pipeline([['INCR', key], ['EXPIRE', key, 900]]); return L.send(res, 401, { error: name ? 'Wrong user name or password' : 'Wrong password' }) }
    await L.pipeline([['DEL', key], ...L.logCmds(me, 'Signed in', '')]);
    L.send(res, 200, { token: L.makeToken(12, me.uid, me.role), hours: 12, me: Object.assign(me, { perms: L.X.ROLES[me.role] }) });
  });
};
