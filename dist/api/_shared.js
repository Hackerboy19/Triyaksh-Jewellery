/* Shared business rules — the same file runs in the browser (bundled by build.py) and on the
   server (require('./_shared')), so a price, a coupon, a shipping fee or an order change is
   worked out the same way in both places. No dependencies; pure functions only. */
const TFX = (function () {
  const PUR_FR = { '24K': 1, '22K': .916, '18K': .75, '14K': .585 };
  const ORDER_FLOW = ['pending', 'confirmed', 'crafting', 'dispatched', 'delivered'];
  const PAY_ST = ['unpaid', 'partial', 'paid', 'part-refunded', 'refunded'];
  const ROLES = {
    owner: ['catalog', 'pricing', 'content', 'settings', 'orders', 'customers', 'enquiries', 'inventory', 'media', 'users', 'audit'],
    manager: ['catalog', 'pricing', 'content', 'orders', 'customers', 'enquiries', 'inventory', 'media', 'audit'],
    staff: ['orders', 'customers', 'enquiries', 'inventory', 'media']
  };
  /* which permission each part of the catalogue needs */
  const KEY_PERM = { products: 'catalog', cats: 'catalog', occasions: 'catalog', collections: 'catalog', bands: 'catalog', nav: 'catalog',
    rates: 'pricing', offers: 'pricing', promos: 'pricing', display: 'pricing',
    home: 'content', banners: 'content', campaigns: 'content', trust: 'content', gallery: 'content', cms: 'content', announce: 'content', stores: 'content', faqs: 'content', guides: 'content' };
  const permOfKey = k => KEY_PERM[k] || 'settings';
  const can = (role, perm) => !!(ROLES[role] || []).includes(perm);
  const num = v => (v === '' || v == null || isNaN(+v)) ? 0 : +v;
  const day = d => String(d || '').slice(0, 10);
  const inWindow = (from, to, today) => (!from || day(from) <= today) && (!to || day(to) >= today);
  const todayStr = now => (now ? new Date(now) : new Date()).toISOString().slice(0, 10);

  const rateKey = p => !p.metal ? '' : p.metal === 'Platinum' ? 'Platinum' : p.metal === 'Silver' ? '925' : p.purity;
  function stateAdj(cat, k, st) { const R = cat.rates && cat.rates.states; const a = st && R && R.on && R.adj && R.adj[st]; if (!a) return 0;
    if (k === '925') return num(a.s) * .925; if (k === 'Platinum') return 0; return num(a.g) * (PUR_FR[k] || 0) }
  function rateOf(cat, p, st) { const k = rateKey(p); if (!k) return 0; const b = num(cat.rates && cat.rates[k]); return b ? b + stateAdj(cat, k, st) : 0 }
  const makingOf = (cat, p) => (p.making === '' || p.making == null) ? num(((cat.cats || []).find(c => c.id === p.cat) || {}).making) : num(p.making);
  /* diamonds priced from the rate table (₹ per carat by grade) when the piece asks for it */
  function diamondValue(cat, p) { const D = cat.rates && cat.rates.dia; if (!p.diaAuto || !p.diamond || !D || !D.grades) return 0;
    const g = D.grades.find(x => x.id === p.diamond.grade); return g ? Math.round(num(p.diamond.ct) * num(g.rate)) : 0 }
  /* the best automatic promotion for a piece today (percentage off) */
  function promoFor(cat, p, today) { let best = null;
    (cat.promos || []).forEach(o => { if (!o.active || !inWindow(o.from, o.to, today)) return;
      if (o.scope === 'cat' && o.ref !== p.cat) return; if (o.scope === 'col' && o.ref !== p.col) return; if (o.scope === 'piece' && o.ref !== p.id) return;
      if (!best || num(o.value) > num(best.value)) best = o });
    return best }
  /* the price of one piece. Estimated = worked out from today's rates; verified = a retail quotation the shop checked */
  /* opt.all: the admin sees every price even when the shop hides them */
  function price(cat, p, st, now, opt) {
    if (!p || p.por) return null;
    if (!(opt && opt.all) && cat.display && cat.display.prices === 'hide') return null;
    const today = todayStr(now), gstPct = num(cat.site && cat.site.gst);
    const rate = rateOf(cat, p, st), metal = num(p.net) * rate, mk = makingOf(cat, p), making = metal * (mk / 100);
    const dia = diamondValue(cat, p), stone = num(p.stone) + dia, sub = metal + making + stone, gst = sub * (gstPct / 100);
    const fixed = num(p.fixed) > 0, mrp = fixed ? num(p.fixed) : sub + gst;
    const promo = promoFor(cat, p, today), pct = Math.min(100, Math.max(num(p.disc), promo ? num(promo.value) : 0));
    let sale = mrp * (1 - pct / 100), why = pct ? (promo && num(promo.value) > num(p.disc) ? 'promo' : 'disc') : '';
    const saleOn = num(p.salePrice) > 0 && inWindow(p.saleFrom, p.saleTo, today) && num(p.salePrice) < sale;
    if (saleOn) { sale = num(p.salePrice); why = 'sale' }
    const verified = !!(p.verified && fixed);
    return { rate, metal, making, makingPct: mk, stone, dia, sub, gst, gstPct, mrp, sale, total: Math.round(sale), disc: why === 'disc' ? num(p.disc) : why === 'promo' ? num(promo.value) : 0,
      why, promo: why === 'promo' ? promo : null, saleOn, fixed, verified, est: !verified, verifiedOn: verified ? (p.verifiedOn || '') : '' };
  }
  /* coupons: dates, minimum order, cap and an optional usage limit (used counts are passed in) */
  function offer(cat, code, sub, now, used) {
    const today = todayStr(now), c = String(code || '').trim().toLowerCase();
    const o = (cat.offers || []).find(x => x.active && String(x.code).toLowerCase() === c);
    if (!o) return { ok: false };
    if (!inWindow(o.from, o.to, today)) return { ok: false, o, expired: true };
    if (num(o.limit) > 0 && num(used && used[String(o.code).toUpperCase()]) >= num(o.limit)) return { ok: false, o, used: true };
    if (sub < num(o.min)) return { ok: false, min: num(o.min), o };
    let d = o.type === 'pct' ? sub * num(o.value) / 100 : num(o.value); if (num(o.cap)) d = Math.min(d, num(o.cap));
    return { ok: true, amt: Math.round(Math.min(d, sub)), o };
  }
  function shipFee(cat, amt) { const S = cat.shipping || {}; if (!num(S.fee) || !(amt > 0)) return 0; if (num(S.freeAbove) && amt >= num(S.freeAbove)) return 0; return Math.round(num(S.fee)) }
  /* the whole bag/order. items: [{pid|id, q, price?}] — price is only used when `trust` is set (saved orders) */
  function totals(cat, items, code, st, now, opt) { opt = opt || {}; let sub = 0, por = 0, est = 0; const lines = [];
    (items || []).forEach(i => { const p = (cat.products || []).find(x => x.id === (i.pid || i.id)); if (!p) return; const c = price(cat, p, st, now), q = Math.max(1, Math.round(num(i.q) || 1));
      if (opt.trust && num(i.price) > 0) { sub += num(i.price) * q; lines.push({ pid: p.id, q, price: num(i.price), est: !!i.est }); if (i.est) est++; return }
      if (c) { sub += c.total * q; lines.push({ pid: p.id, q, price: c.total, est: c.est }); if (c.est) est++ } else por++ });
    const of = code ? offer(cat, code, sub, now, opt.used) : { ok: false }, disc = of.ok ? of.amt : 0, ship = shipFee(cat, sub - disc);
    return { sub, disc, ship, gst: 0, total: sub - disc + ship, por, est, offer: of, lines };
  }
  /* GST included in a price, split out for the invoice */
  function gstSplit(amount, pct, sameState) { const taxable = Math.round(amount / (1 + pct / 100) * 100) / 100, tax = Math.round((amount - taxable) * 100) / 100;
    return sameState ? { taxable, cgst: Math.round(tax / 2 * 100) / 100, sgst: Math.round(tax / 2 * 100) / 100, igst: 0, tax } : { taxable, cgst: 0, sgst: 0, igst: tax, tax } }
  const fy = d => { const t = new Date(d || Date.now()), y = t.getMonth() >= 3 ? t.getFullYear() : t.getFullYear() - 1; return y + '-' + String(y + 1).slice(2) };
  const invoiceNo = (n, d) => 'TFI/' + fy(d) + '/' + String(n).padStart(4, '0');
  function words(n) { n = Math.round(n); if (!n) return 'Zero';
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'],
      b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const two = x => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : ''), three = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
    const parts = []; [[1e7, 'Crore'], [1e5, 'Lakh'], [1e3, 'Thousand']].forEach(([v, l]) => { if (n >= v) { parts.push((v === 1e7 ? words(Math.floor(n / v)) : two(Math.floor(n / v))) + ' ' + l); n %= v } });
    if (n) parts.push(three(n)); return parts.join(' ') }

  /* ---------- order lifecycle (one function, used by the admin in the browser and by the server) ----------
     Returns {order, moves:[{pid,d,reason}], error}. Stock goes back on cancel and comes off again on re-open. */
  function orderAction(o, act, a, who, now) {
    a = a || {}; o = JSON.parse(JSON.stringify(o)); const at = new Date(now || Date.now()).toISOString(), moves = [], log = t => (o.log = o.log || []).push({ at, by: who || '', t });
    const restock = (sign, why) => { if (!o.sample) (o.items || []).forEach(i => moves.push({ pid: i.pid, d: sign * Math.max(1, num(i.q)), reason: why })) };
    if (act === 'status') {
      const to = a.to; if (![...ORDER_FLOW, 'cancelled'].includes(to)) return { error: 'Unknown status' };
      if (to === o.status) return { order: o, moves };
      if (to === 'cancelled') return orderAction(o, 'cancel', a, who, now);
      if (o.status === 'cancelled') { restock(-1, 'Order ' + o.no + ' re-opened'); o.cancel = null; log('Re-opened') }
      if (to === 'confirmed' && !o.confirmed) o.confirmed = { at, by: who || '' };
      if (to === 'dispatched' && o.shipInfo && !o.shipInfo.date) o.shipInfo.date = at.slice(0, 10);
      if (to === 'delivered') o.deliveredAt = at.slice(0, 10);
      log('Status: ' + to); o.status = to; return { order: o, moves };
    }
    if (act === 'confirm') { if (o.status === 'cancelled') return { error: 'A cancelled order cannot be confirmed' };
      o.confirmed = { at, by: who || '', note: String(a.note || '').slice(0, 300) }; o.priceConfirmed = true; (o.items || []).forEach(i => i.est = false);
      if (o.status === 'pending') o.status = 'confirmed'; log('Confirmed' + (a.note ? ' — ' + a.note : '')); return { order: o, moves } }
    if (act === 'cancel') { if (o.status === 'cancelled') return { order: o, moves };
      if (o.status === 'delivered' && !a.force) return { error: 'This order was delivered — record a return as a refund instead' };
      restock(1, 'Order ' + o.no + ' cancelled'); o.status = 'cancelled'; o.cancel = { at, by: who || '', reason: String(a.reason || '').slice(0, 300) };
      log('Cancelled' + (a.reason ? ' — ' + a.reason : '')); return { order: o, moves } }
    if (act === 'pay') { if (!PAY_ST.includes(a.status)) return { error: 'Unknown payment status' };
      o.payStatus = a.status; o.paid = Math.max(0, Math.round(num(a.paid != null ? a.paid : (a.status === 'paid' ? o.total : o.paid)))); o.payRef = String(a.ref || o.payRef || '').slice(0, 120);
      log('Payment: ' + a.status + (o.paid ? ' · ₹' + o.paid : '') + (a.ref ? ' · ' + a.ref : '')); return { order: o, moves } }
    if (act === 'refund') { const amt = Math.round(num(a.amount)), done = (o.refunds || []).reduce((s, r) => s + num(r.amt), 0), max = Math.max(num(o.paid), 0) - done;
      if (!(amt > 0)) return { error: 'Enter the refund amount' }; if (amt > max) return { error: max > 0 ? 'Refunds cannot exceed the ₹' + max + ' still paid' : 'Nothing has been paid on this order yet' };
      (o.refunds = o.refunds || []).push({ amt, at, by: who || '', ref: String(a.ref || '').slice(0, 120), note: String(a.note || '').slice(0, 300) });
      o.payStatus = done + amt >= num(o.paid) ? 'refunded' : 'part-refunded'; log('Refunded ₹' + amt + (a.ref ? ' · ' + a.ref : '')); return { order: o, moves } }
    if (act === 'ship') { o.shipInfo = { carrier: String(a.carrier || '').slice(0, 80), awb: String(a.awb || '').slice(0, 80), url: /^https?:\/\//.test(String(a.url || '')) ? String(a.url).slice(0, 300) : '', date: day(a.date) };
      log('Shipping: ' + [o.shipInfo.carrier, o.shipInfo.awb].filter(Boolean).join(' · ')); return { order: o, moves } }
    if (act === 'invoice') { if (o.invoice) return { order: o, moves }; if (!a.no) return { error: 'No invoice number' }; o.invoice = { no: a.no, date: at.slice(0, 10) }; log('Invoice ' + a.no); return { order: o, moves } }
    if (act === 'note') { o.note = String(a.note || '').slice(0, 1000); return { order: o, moves } }
    return { error: 'Unknown action' };
  }

  /* ---------- checks run before the catalogue is saved (browser and server) ---------- */
  function validateCat(cat) {
    const errs = [], P = cat.products || [], sku = {};
    if (!Array.isArray(P)) return ['Pieces are missing'];
    P.forEach(p => { const n = p && p.name ? '“' + p.name + '”' : 'a piece';
      if (!p || !p.id) return errs.push('A piece has no id');
      if (!String(p.name || '').trim()) errs.push('A piece needs a name (' + p.id + ')');
      const s = String(p.sku || '').trim().toLowerCase(); if (!s) errs.push(n + ' needs an SKU'); else if (sku[s]) errs.push('SKU ' + p.sku + ' is used twice'); sku[s] = 1;
      if (!['live', 'draft', 'archived'].includes(p.status)) errs.push(n + ' has an unknown status');
      ['net', 'gross', 'stone', 'fixed', 'salePrice', 'cost'].forEach(k => { if (p[k] !== '' && p[k] != null && (isNaN(+p[k]) || +p[k] < 0)) errs.push(n + ': ' + k + ' must be zero or more') });
      if (num(p.disc) > 100 || num(p.disc) < 0) errs.push(n + ': discount must be 0–100%');
      if (num(p.gross) && num(p.net) > num(p.gross)) errs.push(n + ': net weight cannot be more than gross weight');
      if (p.saleFrom && p.saleTo && day(p.saleFrom) > day(p.saleTo)) errs.push(n + ': sale ends before it starts');
      if (p.verified && !(num(p.fixed) > 0) && !p.por) errs.push(n + ': a verified price needs the quoted retail price');
      if (p.barcode && !/^[\x20-\x7e]{1,40}$/.test(p.barcode)) errs.push(n + ': barcode may use plain letters and digits only');
      if (String(p.seoTitle || '').length > 70) errs.push(n + ': SEO title is over 70 characters');
      if (String(p.seoDesc || '').length > 170) errs.push(n + ': meta description is over 170 characters') });
    const codes = {}; (cat.offers || []).forEach(o => { const c = String(o.code || '').trim().toLowerCase(); if (!c) errs.push('A coupon needs a code'); else if (codes[c]) errs.push('Coupon ' + o.code + ' is listed twice'); codes[c] = 1;
      if (!(num(o.value) > 0)) errs.push('Coupon ' + o.code + ' needs a value'); if (o.type === 'pct' && num(o.value) > 100) errs.push('Coupon ' + o.code + ' is over 100%') });
    (cat.promos || []).forEach(o => { if (!(num(o.value) > 0 && num(o.value) <= 90)) errs.push('Promotion “' + (o.name || '') + '” needs a value between 1 and 90%') });
    if (cat.site && (isNaN(+cat.site.gst) || +cat.site.gst < 0 || +cat.site.gst > 28)) errs.push('GST must be between 0 and 28%');
    if (cat.tax && cat.tax.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(cat.tax.gstin).toUpperCase())) errs.push('GSTIN is not in the 15-character format');
    return errs.slice(0, 12);
  }
  return { PUR_FR, ORDER_FLOW, PAY_ST, ROLES, KEY_PERM, permOfKey, can, num, inWindow, todayStr, rateKey, stateAdj, rateOf, makingOf, diamondValue, promoFor, price, offer, shipFee, totals, gstSplit, fy, invoiceNo, words, orderAction, validateCat };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TFX;
