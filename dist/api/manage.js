/* GET  /api/manage?do=log|moves|users|status   (admin)
   POST /api/manage {do:'user', user}             owner adds or changes an account
   POST /api/manage {do:'deluser', id}            owner removes an account
   POST /api/manage {do:'password', old, new}     a manager or staff member changes their own password
   POST /api/manage {do:'testmail'}               owner sends a test alert */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.guard(res)) return;
  return L.wrap(res, async () => {
    const w = await L.who(req); if (!w) return L.send(res, 401, { error: 'Admin sign-in needed' });
    if (req.method === 'GET') {
      const d = String((req.query && req.query.do) || ''), n = Math.min(1000, Math.max(1, +(req.query && req.query.n) || 300));
      if (d === 'log') { if (!L.can(w, 'audit')) return L.send(res, 403, { error: 'Your role cannot see the activity log' }); return L.send(res, 200, { items: (await L.redis(['LRANGE', L.K.audit, 0, n - 1])).map(x => JSON.parse(x)) }) }
      if (d === 'moves') { if (!L.can(w, 'inventory')) return L.send(res, 403, { error: 'Your role cannot see stock movements' }); return L.send(res, 200, { items: (await L.redis(['LRANGE', L.K.moves, 0, n - 1])).map(x => JSON.parse(x)) }) }
      if (d === 'teamchat') { if (!L.can(w, 'orders')) return L.send(res, 403, { error: 'Your role cannot see the team chat' }); return L.send(res, 200, { items: (await L.redis(['LRANGE', 'tf:teamchat', 0, n - 1])).map(x => JSON.parse(x)) }) }
      if (d === 'users') { if (!L.can(w, 'users')) return L.send(res, 403, { error: 'Only the owner manages accounts' }); return L.send(res, 200, { items: L.hashToList(await L.redis(['HGETALL', L.K.users])).map(L.publicUser) }) }
      if (d === 'status') return L.send(res, 200, { me: Object.assign({}, w, { perms: L.X.ROLES[w.role] }), integrations: {
        database: true, images: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
        email: require('./_notify').ready(), payments: !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET), ai: !!process.env.ANTHROPIC_API_KEY, whatsapp: require('./_wa').ready() } });
      return L.send(res, 400, { error: 'Unknown request' });
    }
    if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
    const b = await L.body(req) || {};
    if (b.do === 'password') {
      if (w.uid === 'owner') return L.send(res, 400, { error: 'The owner password is ADMIN_PASSWORD in Vercel — change it there and redeploy' });
      const u = JSON.parse(await L.redis(['HGET', L.K.users, w.uid]) || 'null');
      if (!u || !L.checkPw(b.old, u)) return L.send(res, 400, { error: 'Your current password is not right' });
      if (String(b.new || '').length < 10) return L.send(res, 400, { error: 'Use at least 10 characters' });
      Object.assign(u, L.hashPw(b.new)); await L.pipeline([['HSET', L.K.users, u.id, JSON.stringify(u)], ...L.logCmds(w, 'Changed own password', '')]);
      return L.send(res, 200, { ok: true });
    }
    if (b.do === 'teammsg') { if (!L.can(w, 'orders')) return L.send(res, 403, { error: 'Your role cannot post to the team chat' });
      const text = L.str(b.text, 1500).trim(); if (!text) return L.send(res, 400, { error: 'Write a message' });
      const r = await require('./whatsapp').relay(w.name + ' (admin)', text, null); return L.send(res, 200, { ok: true, delivered: r }) }
    if (!L.can(w, 'users')) return L.send(res, 403, { error: 'Only the owner manages accounts' });
    if (b.do === 'user') {
      const x = b.user || {}, all = L.hashToList(await L.redis(['HGETALL', L.K.users]));
      const name = String(x.user || '').trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(name) || name === 'owner') return L.send(res, 400, { error: 'User name: 3–30 letters, digits, dots or dashes (not “owner”)' });
      if (!L.X.ROLES[x.role] || x.role === 'owner') return L.send(res, 400, { error: 'Role must be manager or staff' });
      if (all.some(u => u.user === name && u.id !== x.id)) return L.send(res, 400, { error: 'That user name is taken' });
      const prev = x.id ? all.find(u => u.id === x.id) : null;
      if (x.id && !prev) return L.send(res, 404, { error: 'Account not found' });
      if (!prev && String(x.password || '').length < 10) return L.send(res, 400, { error: 'Give the new account a password of at least 10 characters' });
      if (x.password && String(x.password).length < 10) return L.send(res, 400, { error: 'Passwords need at least 10 characters' });
      const u = Object.assign(prev || { id: 'a_' + require('crypto').randomBytes(5).toString('hex'), created: new Date().toISOString().slice(0, 10) },
        { user: name, name: L.str(x.name || name, 80), role: x.role, active: x.active !== false }, x.password ? L.hashPw(x.password) : {});
      await L.pipeline([['HSET', L.K.users, u.id, JSON.stringify(u)], ...L.logCmds(w, prev ? 'Changed account' : 'Added account', name + ' · ' + u.role + (u.active ? '' : ' · disabled') + (prev && x.password ? ' · new password' : ''))]);
      return L.send(res, 200, { ok: true, user: L.publicUser(u) });
    }
    if (b.do === 'deluser') { const u = JSON.parse(await L.redis(['HGET', L.K.users, String(b.id)]) || 'null'); if (!u) return L.send(res, 404, { error: 'Account not found' });
      await L.pipeline([['HDEL', L.K.users, u.id], ...L.logCmds(w, 'Removed account', u.user)]); return L.send(res, 200, { ok: true }) }
    if (b.do === 'testmail') { const r = await require('./_notify').send('test', 'This is a test alert from your shop admin.', null, { mailOnly: true }); return L.send(res, r.sent ? 200 : 400, r.sent ? { ok: true, to: r.to } : { error: 'Not sent: ' + r.mail }) }
    if (b.do === 'testwa') { const r = await require('./_notify').send('test', 'WhatsApp alerts are working. Reply *help* to see what I can do.', null, { waOnly: true }); return L.send(res, r.sent ? 200 : 400, r.sent ? { ok: true, wa: r.wa } : { error: 'Not sent: ' + (r.wa.find(x => x.why) || {}).why || r.why, wa: r.wa }) }
    L.send(res, 400, { error: 'Unknown request' });
  });
};
