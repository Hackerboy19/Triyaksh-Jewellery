/* Local stand-in for Vercel + Upstash, for the end-to-end checks.
   node dev_server.js <port> [db|nodb]
   - serves dist/index.html at /
   - runs the real functions in ../api for /api/<name>, as Vercel would
   - in "db" mode, answers the Upstash Redis REST protocol in memory at /__redis
     (ADMIN_PASSWORD is "test-pass"); POST /__reset empties it */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +process.argv[2] || 8765, MODE = process.argv[3] || 'db';
if (MODE === 'db' || MODE === 'full') { process.env.KV_REST_API_URL = `http://127.0.0.1:${PORT}/__redis`; process.env.KV_REST_API_TOKEN = 'local-token'; process.env.ADMIN_PASSWORD = 'test-pass' }
/* "full" also switches on the optional integrations, answered by local stand-ins below */
if (MODE === 'full') Object.assign(process.env, { CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: 'k', CLOUDINARY_API_SECRET: 's', CLOUDINARY_API_BASE: `http://127.0.0.1:${PORT}/__cloudinary`,
  RESEND_API_KEY: 're_test', NOTIFY_FROM: 'shop@example.com', RESEND_API_BASE: `http://127.0.0.1:${PORT}/__resend`,
  ANTHROPIC_API_KEY: 'sk-test', ANTHROPIC_API_BASE: `http://127.0.0.1:${PORT}/__anthropic`,
  WHATSAPP_TOKEN: 'wa-token', WHATSAPP_PHONE_ID: '1111', WHATSAPP_VERIFY_TOKEN: 'verify-me', WHATSAPP_APP_SECRET: 'app-secret', WHATSAPP_API_BASE: `http://127.0.0.1:${PORT}/__wa` });
let store = new Map(), emails = [], imgs = new Map(), wamsgs = [];
const list = k => { if (!store.has(k)) store.set(k, []); return store.get(k) };
function cmd(c) {
  const [op, ...a] = c.map(String), O = op.toUpperCase();
  const h = k => { if (!store.has(k)) store.set(k, new Map()); return store.get(k) };
  switch (O) {
    case 'GET': return store.has(a[0]) ? store.get(a[0]) : null;
    case 'SET': if (a.includes('NX') && store.has(a[0])) return null; store.set(a[0], a[1]); return 'OK';
    case 'INCR': { const v = (+store.get(a[0]) || 0) + 1; store.set(a[0], String(v)); return v }
    case 'DEL': return store.delete(a[0]) ? 1 : 0;
    case 'EXPIRE': return 1;
    case 'HGET': return store.has(a[0]) && store.get(a[0]).has(a[1]) ? store.get(a[0]).get(a[1]) : null;
    case 'HSET': h(a[0]).set(a[1], a[2]); return 1;
    case 'HSETNX': if (h(a[0]).has(a[1])) return 0; h(a[0]).set(a[1], a[2]); return 1;
    case 'HDEL': return store.has(a[0]) && store.get(a[0]).delete(a[1]) ? 1 : 0;
    case 'HLEN': return store.has(a[0]) ? store.get(a[0]).size : 0;
    case 'HGETALL': { const m = store.get(a[0]); return m ? [...m].flat() : [] }
    case 'HINCRBY': { const m = h(a[0]); const v = (+m.get(a[1]) || 0) + (+a[2]); m.set(a[1], String(v)); return v }
    case 'LPUSH': { const l = list(a[0]); l.unshift(...a.slice(1).reverse()); return l.length }
    case 'LTRIM': { const l = list(a[0]), st = +a[1], en = +a[2]; store.set(a[0], l.slice(st, en < 0 ? l.length + en + 1 : en + 1)); return 'OK' }
    case 'LRANGE': { const l = store.get(a[0]) || [], st = +a[1], en = +a[2]; return l.slice(st, en < 0 ? l.length + en + 1 : en + 1) }
    case 'EVAL': {
      // only the catalogue compare-and-set script from api/_lib.js is supported
      if (!a[0].includes("cur ~= ARGV[2]")) throw new Error('ERR script not supported by the local stand-in');
      const [cat, ver] = [a[2], a[3]], [json, base] = [a[4], a[5]];
      const cur = store.has(ver) ? store.get(ver) : '0';
      if (base !== '' && cur !== base) return [0, cur];
      store.set(cat, json); const v = (+cur || 0) + 1; store.set(ver, String(v)); return [1, v];
    }
    default: throw new Error('ERR unknown command ' + op);
  }
}
const readBody = req => new Promise(r => { const ch = []; req.on('data', c => ch.push(c)); req.on('end', () => r(Buffer.concat(ch).toString('utf8'))) });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname.startsWith('/__redis')) {
      if (req.headers.authorization !== 'Bearer local-token') { res.statusCode = 401; return res.end('{"error":"Unauthorized"}') }
      const b = JSON.parse(await readBody(req) || 'null'); res.setHeader('content-type', 'application/json');
      if (u.pathname.endsWith('/pipeline')) return res.end(JSON.stringify(b.map(c => { try { return { result: cmd(c) } } catch (e) { return { error: e.message } } })));
      try { return res.end(JSON.stringify({ result: cmd(b) })) } catch (e) { return res.end(JSON.stringify({ error: e.message })) }
    }
    if (u.pathname === '/__reset') { store = new Map(); emails = []; imgs = new Map(); wamsgs = []; return res.end('ok') }
    if (u.pathname.startsWith('/__cloudinary/')) { const raw = await readBody(req), f = new URLSearchParams(raw); res.setHeader('content-type', 'application/json');
      if (!f.get('signature') || f.get('api_key') !== 'k') { res.statusCode = 401; return res.end('{"error":{"message":"Invalid signature"}}') }
      const id = (f.get('folder') ? f.get('folder') + '/' : '') + (f.get('public_id') || 'img' + imgs.size), b64 = String(f.get('file') || '').split(',')[1] || ''; imgs.set(id, Buffer.from(b64, 'base64'));
      return res.end(JSON.stringify({ public_id: id, secure_url: `http://127.0.0.1:${PORT}/__img/${id}`, bytes: imgs.get(id).length, width: 1200, height: 900, format: 'jpg' })) }
    if (u.pathname.startsWith('/__img/')) { const b = imgs.get(u.pathname.slice(7)); if (!b) { res.statusCode = 404; return res.end() } res.setHeader('content-type', 'image/jpeg'); return res.end(b) }
    if (u.pathname.startsWith('/__resend')) { emails.push(JSON.parse(await readBody(req) || '{}')); res.setHeader('content-type', 'application/json'); return res.end('{"id":"em_1"}') }
    if (u.pathname === '/__anthropic/v1/messages') { const j = JSON.parse(await readBody(req) || '{}'); res.setHeader('content-type', 'application/json');
      if (req.headers['x-api-key'] !== 'sk-test' || !String(j.system || '').includes('PIECES')) { res.statusCode = 400; return res.end('{"error":{"message":"bad request"}}') }
      const m = String(j.system).match(/id:(\S+) \| [^|\n]*Ring/), last = j.messages[j.messages.length - 1].content;
      return res.end(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ reply: 'From our collection, for “' + last + '”: the ring below is a lovely choice.', show: m ? [m[1], 'not-a-real-id'] : [], action: 'appointment' }) }] })) }
    if (u.pathname === '/__wa/1111/messages') { const j = JSON.parse(await readBody(req) || '{}'); res.setHeader('content-type', 'application/json');
      if (req.headers.authorization !== 'Bearer wa-token') { res.statusCode = 401; return res.end('{"error":{"message":"bad token","code":190}}') }
      wamsgs.push(j); return res.end(JSON.stringify({ messages: [{ id: 'wamid.' + wamsgs.length }] })) }
    if (u.pathname === '/__wamsgs') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(wamsgs)) }
    if (u.pathname === '/__emails') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(emails)) }
    if (u.pathname === '/__dump') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(Object.fromEntries([...store].map(([k, v]) => [k, v instanceof Map ? Object.fromEntries(v) : v])))) }
    const m = u.pathname.match(/^\/api\/([a-z]+)$/);
    if (m) {
      const f = path.join(ROOT, 'api', m[1] + '.js'); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('{"error":"Not found"}') }
      const raw = await readBody(req); req.rawBody = raw || ''; req.body = raw ? (() => { try { return JSON.parse(raw) } catch (e) { return raw } })() : undefined;
      req.query = Object.fromEntries(u.searchParams); delete require.cache[require.resolve(f)];
      return await require(f)(req, res);
    }
    if (u.pathname === '/' || u.pathname === '/index.html') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.end(fs.readFileSync(path.join(ROOT, 'dist', 'index.html'))) }
    res.statusCode = 404; res.end('Not found');
  } catch (e) { console.error(e); res.statusCode = 500; res.end(JSON.stringify({ error: e.message })) }
}).listen(PORT, '127.0.0.1', () => console.log(`dev server ${MODE} on ${PORT}`));
