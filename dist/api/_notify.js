/* Email alerts through Resend (https://resend.com). Needs RESEND_API_KEY and NOTIFY_FROM (a sender
   on a domain verified in Resend). Who receives them and which alerts are on is set in
   Admin › Settings › Notifications. Without the key nothing is sent and the admin says so. */
const L = require('./_lib');
const ready = () => !!(process.env.RESEND_API_KEY && process.env.NOTIFY_FROM);
const SUBJ = { order: 'New order', enquiry: 'New enquiry', lowstock: 'Low stock', test: 'Test alert' };
async function send(kind, text, subject) {
  if (!ready()) return { sent: false, why: 'RESEND_API_KEY / NOTIFY_FROM not set' };
  const catS = await L.redis(['GET', L.K.cat]), cat = catS ? JSON.parse(catS) : {}, N = cat.notify || {};
  const to = String(N.email || (cat.site && cat.site.email) || '').split(',').map(s => s.trim()).filter(s => /^\S+@\S+\.\S+$/.test(s));
  if (!to.length || (kind !== 'test' && !(N.on && N.on[kind]))) return { sent: false, why: 'alert switched off or no recipient' };
  const r = await fetch((process.env.RESEND_API_BASE || 'https://api.resend.com') + '/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.NOTIFY_FROM, to, subject: (subject || SUBJ[kind] || 'Shop alert') + ' — ' + ((cat.site && cat.site.name) || 'Triyaksh'), text }) });
  if (!r.ok) throw new Error('Email service answered ' + r.status);
  return { sent: true, to };
}
module.exports = { send, ready };
