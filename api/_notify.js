/* Alerts to the shop team: email through Resend (RESEND_API_KEY + NOTIFY_FROM) and WhatsApp
   through the WhatsApp Cloud API (see _wa.js). Who gets what is set in Admin › Settings ›
   Notifications (emails) and Team on WhatsApp (numbers, and which alerts each person gets).
   kind: order | enquiry | lowstock | updates | test. Never throws for a missing service. */
const L = require('./_lib'), WA = require('./_wa');
const mailReady = () => !!(process.env.RESEND_API_KEY && process.env.NOTIFY_FROM);
const ready = mailReady;
const SUBJ = { order: 'New order', enquiry: 'New enquiry', lowstock: 'Low stock', updates: 'Order update', test: 'Test alert' };
const ICON = { order: '🛍️', enquiry: '💬', lowstock: '⚠️', updates: '📦', test: '✅' };
async function catNow() { const s = await L.redis(['GET', L.K.cat]); return s ? JSON.parse(s) : {} }
async function send(kind, text, subject, opt) {
  opt = opt || {}; const cat = opt.cat || await catNow(), N = cat.notify || {}, out = { sent: false, mail: null, wa: [] }, name = (cat.site && cat.site.name) || 'Triyaksh';
  // email
  if (!opt.waOnly) {
    if (!mailReady()) out.mail = 'RESEND_API_KEY / NOTIFY_FROM not set';
    else { const to = String(N.email || (cat.site && cat.site.email) || '').split(',').map(s => s.trim()).filter(s => /^\S+@\S+\.\S+$/.test(s));
      if (!to.length || (kind !== 'test' && !(N.on && N.on[kind]))) out.mail = 'alert switched off or no recipient';
      else { const r = await fetch((process.env.RESEND_API_BASE || 'https://api.resend.com') + '/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({ from: process.env.NOTIFY_FROM, to, subject: (subject || SUBJ[kind] || 'Shop alert') + ' — ' + name, text }) });
        if (!r.ok) out.mail = 'Email service answered ' + r.status; else { out.sent = true; out.to = to } } }
  }
  // WhatsApp to the team
  if (WA.ready() && !opt.mailOnly) {
    const team = (N.team || []).filter(m => m.phone && m.active !== false && (kind === 'test' || m[kind]) && WA.norm(m.phone) !== WA.norm(opt.except));
    for (const m of team) { try { const r = await WA.send(m.phone, `${ICON[kind] || ''} *${SUBJ[kind] || 'Alert'}* — ${name}\n${text}`); out.wa.push({ name: m.name, sent: r.sent, why: r.why }); if (r.sent) out.sent = true } catch (e) { out.wa.push({ name: m.name, sent: false, why: e.message }) } }
  }
  if (!out.sent) out.why = [out.mail, WA.ready() ? (out.wa.length ? 'WhatsApp failed' : 'no team member gets this alert') : 'WhatsApp not set up'].filter(Boolean).join('; ');
  return out;
}
module.exports = { send, ready, mailReady };
