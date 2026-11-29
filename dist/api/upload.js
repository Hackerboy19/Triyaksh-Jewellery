/* POST /api/upload {data, name, folder} — stores an image in Cloudinary (signed upload) and returns
   its address. Needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.
   Without them it answers {cloud:false} and the admin keeps the image in the database instead. */
const L = require('./_lib'), crypto = require('crypto');
const on = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
module.exports = async (req, res) => {
  if (!L.guard(res)) return;
  return L.wrap(res, async () => {
    const w = await L.who(req); if (!w) return L.send(res, 401, { error: 'Admin sign-in needed' });
    if (req.method === 'GET') return L.send(res, 200, { cloud: on() });
    if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
    if (!L.can(w, 'media')) return L.send(res, 403, { error: 'Your role cannot upload images' });
    if (!on()) return L.send(res, 200, { cloud: false });
    const b = await L.body(req) || {}, data = String(b.data || '');
    if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(data)) return L.send(res, 400, { error: 'Send a JPEG, PNG, WebP or GIF image' });
    if (data.length > 4.2e6) return L.send(res, 413, { error: 'Image too large — keep it under 3 MB' });
    const ts = Math.floor(Date.now() / 1000), folder = 'triyaksh/' + String(b.folder || 'library').toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40);
    const pid = String(b.name || 'image').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9-]+/g, '-').slice(0, 50) + '-' + crypto.randomBytes(3).toString('hex');
    const params = { folder, public_id: pid, timestamp: ts };
    const sig = crypto.createHash('sha1').update(Object.keys(params).sort().map(k => k + '=' + params[k]).join('&') + process.env.CLOUDINARY_API_SECRET).digest('hex');
    const form = new URLSearchParams(Object.assign({}, params, { file: data, api_key: process.env.CLOUDINARY_API_KEY, signature: sig }));
    const r = await fetch((process.env.CLOUDINARY_API_BASE || 'https://api.cloudinary.com/v1_1') + '/' + process.env.CLOUDINARY_CLOUD_NAME + '/image/upload', { method: 'POST', body: form });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.secure_url) return L.send(res, 502, { error: 'Image service: ' + ((j.error && j.error.message) || r.status) });
    await L.audit(w, 'Uploaded image', j.public_id);
    L.send(res, 200, { cloud: true, url: j.secure_url, id: j.public_id, bytes: j.bytes, w: j.width, h: j.height });
  });
};
