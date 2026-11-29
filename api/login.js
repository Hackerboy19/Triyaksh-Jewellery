/* POST /api/login {password} → {token}; 10 wrong tries per 15 minutes per address */
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(res)) return;
  return L.wrap(res, async () => {
    const key = L.K.fail(L.ip(req)); const fails = +(await L.redis(['GET', key])) || 0;
    if (fails >= 10) return L.send(res, 429, { error: 'Too many attempts — try again in 15 minutes' });
    const b = await L.body(req);
    if (!b || !L.samePassword(b.password)) { await L.pipeline([['INCR', key], ['EXPIRE', key, 900]]); return L.send(res, 401, { error: 'Wrong password' }) }
    await L.redis(['DEL', key]); L.send(res, 200, { token: L.makeToken(12), hours: 12 });
  });
};
