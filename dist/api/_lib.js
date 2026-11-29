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
const K = { cat: 'tf:cat', ver: 'tf:ver', seq: 'tf:seq', kind: k => 'tf:k:' + k, fail: ip => 'tf:fail:' + ip };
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

/* ---- admin tokens: "<expiry>.<hmac>" signed with the admin password ---- */
const secret = () => crypto.createHash('sha256').update('triyaksh|' + (process.env.ADMIN_PASSWORD || '')).digest();
const sign = exp => crypto.createHmac('sha256', secret()).update(String(exp)).digest('base64url');
const makeToken = (hours = 12) => { const exp = Date.now() + hours * 3600e3; return exp + '.' + sign(exp) };
function isAdmin(req) {
  const h = req.headers['authorization'] || ''; const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [exp, sig] = t.split('.'); if (!exp || !sig || +exp < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp)); return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const samePassword = p => { const a = crypto.createHash('sha256').update(String(p || '')).digest(), b = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD || '').digest(); return crypto.timingSafeEqual(a, b) };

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

module.exports = { redis, pipeline, hashToList, makeToken, isAdmin, samePassword, send, body, ip, guard, wrap, configured, KINDS, PUBLIC_READ, K, MAX_CAT, MAX_REC, str };
