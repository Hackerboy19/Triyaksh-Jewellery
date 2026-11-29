/* Shared helpers for the Triyaksh API (Vercel serverless functions, no dependencies).
   Storage: Upstash Redis over its REST API. Vercel's Upstash integration sets
   KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN).
   Admin access: the ADMIN_PASSWORD environment variable. */
const crypto = require('crypto');
const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOK = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const configured = () => !!(URL_() && TOK() && process.env.ADMIN_PASSWORD);
const KINDS = ['orders', 'customers', 'enquiries', 'appointments', 'media'];
const PUBLIC_READ = ['media'];
const K = { cat: 'tf:cat', ver: 'tf:ver', seq: 'tf:seq', stock: 'tf:stock', sales: 'tf:sales', kind: k => 'tf:k:' + k, fail: ip => 'tf:fail:' + ip,
  users: 'tf:users', audit: 'tf:audit', moves: 'tf:moves', inv: y => 'tf:inv:' + y, cpn: 'tf:cpnused' };
const X = require('./_shared');
/* Stock and sales are counters, kept apart from the catalogue so that saving the catalogue can
   never overwrite them and every order changes them exactly (HINCRBY). */
const flatToMap = flat => { const m = {}; for (let i = 0; flat && i < flat.length; i += 2) m[flat[i]] = +flat[i + 1] || 0; return m };
const stripCounts = cat => Object.assign({}, cat, { products: (cat.products || []).map(p => { const q = Object.assign({}, p); delete q.stock; delete q.sales; return q }) });
const mergeCounts = (cat, stock, sales) => { (cat.products || []).forEach(p => { p.stock = p.id in stock ? stock[p.id] : (+p.stock || 0); p.sales = p.id in sales ? sales[p.id] : (+p.sales || 0) }); return cat };
/* first use: copy counts still held in an older catalogue into the counter hashes (never overwrites) */
const seedCounts = (cat, stock, sales) => { const cmds = []; (cat.products || []).forEach(p => {
  if (!(p.id in stock)) { cmds.push(['HSETNX', K.stock, p.id, String(Math.max(0, Math.round(+p.stock || 0)))]); stock[p.id] = Math.max(0, Math.round(+p.stock || 0)) }
  if (!(p.id in sales)) { cmds.push(['HSETNX', K.sales, p.id, String(Math.max(0, Math.round(+p.sales || 0)))]); sales[p.id] = Math.max(0, Math.round(+p.sales || 0)) } }); return cmds };
/* save the catalogue only if nobody saved since the version the admin started from */
const CAS = "local cur = redis.call('GET', KEYS[2]) or '0' if ARGV[2] ~= '' and cur ~= ARGV[2] then return {0, cur} end redis.call('SET', KEYS[1], ARGV[1]) local v = redis.call('INCR', KEYS[2]) return {1, v}";
const MAX_CAT = 900 * 1024, MAX_REC = 700 * 1024;

async function redis(cmd) {
  const r = await fetch(URL_(), { method: 'POST', headers: { Authorization: 'Bearer ' + TOK(), 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({ error: 'Bad response from database (' + r.status + ')' }));
  if (j.error) throw new Error(j.error);
  return j.result;
}
async function pipeline(cmds) {
  if (!cmds.length) return [];
  const r = await fetch(URL_().replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOK(), 'content-type': 'application/json' }, body: JSON.stringify(cmds) });
  const j = await r.json().catch(() => null);
  if (!Array.isArray(j)) throw new Error('Bad response from database (' + r.status + ')');
  const bad = j.find(x => x && x.error); if (bad) throw new Error(bad.error);
  return j.map(x => x.result);
}
const hashToList = flat => { const out = []; for (let i = 0; flat && i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i + 1])) } catch (e) {} } return out };

/* ---- admin accounts and tokens ----
   The owner signs in with ADMIN_PASSWORD. The owner can add managers and staff (tf:users,
   passwords stored as scrypt hashes). A token is "<expiry>.<user id>.<role>.<hmac>". */
const secret = () => crypto.createHash('sha256').update('triyaksh|' + (process.env.ADMIN_PASSWORD || '')).digest();
const sign = s => crypto.createHmac('sha256', secret()).update(String(s)).digest('base64url');
const makeToken = (hours = 12, uid = 'owner', role = 'owner') => { const exp = Date.now() + hours * 3600e3, b = exp + '.' + uid + '.' + role; return b + '.' + sign(b) };
function readToken(req) {
  const h = req.headers['authorization'] || ''; const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const parts = t.split('.'); let exp, uid, role, sig;
  if (parts.length === 2) { [exp, sig] = parts; uid = 'owner'; role = 'owner'; const a = Buffer.from(sig || ''), b = Buffer.from(sign(exp)); if (!exp || +exp < Date.now() || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null; return { uid, role } }
  if (parts.length !== 4) return null; [exp, uid, role, sig] = parts;
  const a = Buffer.from(sig || ''), b = Buffer.from(sign(exp + '.' + uid + '.' + role));
  if (!exp || +exp < Date.now() || a.length !== b.length || !crypto.timingSafeEqual(a, b) || !X.ROLES[role]) return null;
  return { uid, role };
}
/* who is signed in — a removed or disabled account, or a changed role, ends its tokens at once */
async function who(req) {
  const t = readToken(req); if (!t) return null;
  if (t.uid === 'owner') return { uid: 'owner', role: 'owner', name: 'Owner' };
  const u = await redis(['HGET', K.users, t.uid]).then(x => x && JSON.parse(x)).catch(() => null);
  if (!u || u.active === false || u.role !== t.role) return null;
  return { uid: u.id, role: u.role, name: u.name || u.user };
}
const isAdmin = req => !!readToken(req);
const can = (w, perm) => !!w && X.can(w.role, perm);
const samePassword = p => { const a = crypto.createHash('sha256').update(String(p || '')).digest(), b = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD || '').digest(); return crypto.timingSafeEqual(a, b) };
const hashPw = (pw, salt) => { salt = salt || crypto.randomBytes(16).toString('hex'); return { salt, hash: crypto.scryptSync(String(pw), salt, 32).toString('hex') } };
const checkPw = (pw, u) => { if (!u || !u.salt || !u.hash) return false; const a = Buffer.from(hashPw(pw, u.salt).hash, 'hex'), b = Buffer.from(u.hash, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b) };
const publicUser = u => ({ id: u.id, user: u.user, name: u.name, role: u.role, active: u.active !== false, created: u.created, last: u.last || '' });

/* ---- activity log and stock movements (newest first, capped) ---- */
const logCmds = (w, act, detail) => [['LPUSH', K.audit, JSON.stringify({ at: new Date().toISOString(), uid: w ? w.uid : 'shop', by: w ? w.name : 'Shopper', role: w ? w.role : '', act, detail: String(detail || '').slice(0, 400) })], ['LTRIM', K.audit, 0, 1999]];
const moveCmds = (moves, w, ref) => moves.length ? [...moves.map(m => ['LPUSH', K.moves, JSON.stringify({ at: new Date().toISOString(), pid: m.pid, d: m.d, after: m.after, reason: String(m.reason || '').slice(0, 200), ref: ref || '', by: w ? w.name : 'Shop' })]), ['LTRIM', K.moves, 0, 4999]] : [];
const audit = (w, act, detail) => pipeline(logCmds(w, act, detail)).catch(e => console.error('audit', e.message));

function send(res, code, obj) { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(obj)) }
async function body(req) {
  if (req.body !== undefined && req.body !== null && typeof req.body !== 'string') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body || '{}') } catch (e) { return null } }
  const chunks = []; for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch (e) { return null }
}
const ip = req => String(req.headers['x-forwarded-for'] || req.socket && req.socket.remoteAddress || 'x').split(',')[0].trim();
function guard(res) { if (!configured()) { send(res, 503, { configured: false, error: 'Database not set up: add Upstash Redis and ADMIN_PASSWORD in Vercel' }); return false } return true }
async function wrap(res, fn) { try { await fn() } catch (e) { console.error(e); send(res, 500, { error: 'Database error: ' + e.message }) } }
const str = (v, n) => String(v == null ? '' : v).slice(0, n);

module.exports = { X, who, can, readToken, hashPw, checkPw, publicUser, logCmds, moveCmds, audit, flatToMap, stripCounts, mergeCounts, seedCounts, CAS, redis, pipeline, hashToList, makeToken, isAdmin, samePassword, send, body, ip, guard, wrap, configured, KINDS, PUBLIC_READ, K, MAX_CAT, MAX_REC, str };
