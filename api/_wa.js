/* WhatsApp Business Cloud API (Meta). Needs WHATSAPP_TOKEN (a permanent system-user token) and
   WHATSAPP_PHONE_ID (the business number's id). WhatsApp only allows free text to someone who has
   messaged the number in the last 24 hours; outside that window an approved template is needed —
   set WHATSAPP_TEMPLATE to a template whose body is a single {{1}} (and WHATSAPP_TEMPLATE_LANG,
   default en) and alerts fall back to it. */
const ready = () => !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID);
const norm = n => { const d = String(n || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d };
async function post(body) {
  const r = await fetch((process.env.WHATSAPP_API_BASE || 'https://graph.facebook.com/v21.0') + '/' + process.env.WHATSAPP_PHONE_ID + '/messages', {
    method: 'POST', headers: { Authorization: 'Bearer ' + process.env.WHATSAPP_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ messaging_product: 'whatsapp' }, body)) });
  const j = await r.json().catch(() => ({})); return { ok: r.ok, j };
}
async function send(to, text) {
  if (!ready()) return { sent: false, why: 'WHATSAPP_TOKEN / WHATSAPP_PHONE_ID not set' };
  to = norm(to); if (to.length < 11) return { sent: false, why: 'bad number' };
  text = String(text).slice(0, 4000);
  let r = await post({ to, type: 'text', text: { body: text, preview_url: false } });
  const code = r.j && r.j.error && r.j.error.code;
  if (!r.ok && process.env.WHATSAPP_TEMPLATE && [131047, 131026, 470].includes(+code)) // outside the 24-hour window
    r = await post({ to, type: 'template', template: { name: process.env.WHATSAPP_TEMPLATE, language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' }, components: [{ type: 'body', parameters: [{ type: 'text', text: text.replace(/\n+/g, ' · ').slice(0, 1000) }] }] } });
  return r.ok ? { sent: true } : { sent: false, why: (r.j.error && r.j.error.message) || 'WhatsApp refused the message' };
}
module.exports = { ready, send, norm };
