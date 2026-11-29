"""Business management with the database: accounts and roles, product codes/cost/SEO, verified vs
estimated prices, promotions, coupon limits, shipping, payment methods, tax invoices, the order
lifecycle (confirm, payment, shipping, refund, cancel), stock movements, customer profiles, enquiry
handling, cloud media, email alerts, the activity log and server-side checks. Runs the real /api
functions on dev_server.js in "full" mode (local stand-ins for Upstash, Cloudinary and Resend)."""
import asyncio, json, subprocess, time, urllib.request
from h import *

PORT = 8767
BASE = f'http://127.0.0.1:{PORT}/'
RING = 'emerald-radiance-solitaire-ring'
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
def get(path): return json.loads(urllib.request.urlopen(BASE + path).read())
def dump(): return get('__dump')
def hlist(d, k): return [json.loads(v) for v in (d.get('tf:k:' + k) or {}).values()]
def stock(d, pid): return int((d.get('tf:stock') or {}).get(pid, -99))
def api(path, body=None, token=None, method=None):
    h = {'content-type': 'application/json'}
    if token: h['authorization'] = 'Bearer ' + token
    req = urllib.request.Request(BASE + 'api/' + path, data=json.dumps(body).encode() if body is not None else None, headers=h, method=method or ('POST' if body is not None else 'GET'))
    try:
        r = urllib.request.urlopen(req); return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
def token(user, pw): return api('login', {'user': user, 'password': pw})[1].get('token')

async def saved(pg):
    await pg.wait_for_timeout(700)
    await pg.wait_for_function("document.querySelector('#aMode .dbst.ok')", timeout=8000)
async def go(pg, view, tab=None):
    await pg.evaluate(f"location.hash='#admin?v={view}'"); await pg.wait_for_timeout(1100)
    if tab: await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(700)
async def toast(pg): return (await pg.inner_text('#toasts')).lower()

async def main():
    srv = subprocess.Popen(['node', str(HERE / 'dev_server.js'), str(PORT), 'full'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1.2); urllib.request.urlopen(urllib.request.Request(BASE + '__reset', method='POST'))
        async with async_playwright() as p:
            b, ctx, pg, errs = await new(p, 'desk')
            await pg.goto(BASE + '#admin'); await pg.wait_for_timeout(3000)
            check('owner signs in with an empty user name', await pg.locator('#alUser').count() == 1)
            await pg.fill('#alPw', 'test-pass'); await pg.click('#alGo'); await pg.wait_for_timeout(2500)
            check('shop published', 'published' in await toast(pg))
            check('header names the signed-in account', 'Owner (owner)' in await pg.inner_text('#aMode'))

            # ---------- accounts & roles ----------
            await go(pg, 'settings', 'users')
            for name, user, role, pw in [('Meera Manager', 'meera', 'manager', 'manager-pass-1'), ('Arjun Staff', 'arjun', 'staff', 'staff-pass-12')]:
                await pg.click('[data-uadd]'); await pg.wait_for_timeout(500)
                await pg.fill('#edBody [data-p=name]', name); await pg.fill('#edBody [data-p=user]', user)
                await pg.select_option('#edBody [data-p=role]', role); await pg.fill('#edBody [data-p=password]', pw)
                await pg.click('#edSave'); await pg.wait_for_timeout(1200)
            rows = await pg.inner_text('#uTbl')
            check('owner added a manager and a staff member', 'meera' in rows and 'arjun' in rows and 'Manager' in rows and 'Staff' in rows, rows)
            users = dump().get('tf:users') or {}
            check('passwords are stored hashed, never in plain text', len(users) == 2 and all('manager-pass-1' not in v and 'staff-pass-12' not in v and '"hash"' in v for v in users.values()))

            # ---------- a piece: codes, cost, SEO, verified quotation ----------
            await go(pg, 'products')
            await pg.click(f'[data-edit="{RING}"] >> nth=0'); await pg.wait_for_timeout(700)
            await pg.click('#edBody [data-bcgen]'); await pg.fill('#edBody [data-p=cost]', '90000')
            await pg.fill('#edBody [data-p=seoTitle]', 'Emerald solitaire ring in white gold'); await pg.fill('#edBody [data-p=seoDesc]', 'A rectangular emerald on a stone-set band.')
            await pg.check('#edBody [data-p=verified]', force=True); await pg.wait_for_timeout(400)
            calc_txt = await pg.inner_text('#calcBox')
            check('price preview says verified and shows the margin', 'verified' in calc_txt and 'Margin before GST' in calc_txt, calc_txt)
            await pg.click('#edSave'); await saved(pg)
            cat = json.loads(dump()['tf:cat']); ring = next(x for x in cat['products'] if x['id'] == RING)
            check('barcode, cost, SEO and verification saved', ring['barcode'] == ring['sku'] and ring['cost'] == 90000 and ring['seoTitle'].startswith('Emerald solitaire') and ring['verified'] and ring['verifiedOn'], {k: ring.get(k) for k in ['barcode', 'cost', 'verified', 'verifiedOn']})
            pub = next(x for x in get('api/db')['cat']['products'] if x['id'] == RING)
            check('cost price is never sent to shoppers', 'cost' not in pub and pub['verified'])

            # ---------- promotion, coupon with a usage limit ----------
            await go(pg, 'pricing', 'promos')
            await pg.click('[data-add=promos]'); await pg.wait_for_timeout(500)
            await pg.fill('#edBody [data-p=name]', 'Ring week'); await pg.fill('#edBody [data-p=value]', '10')
            await pg.select_option('#edBody [data-p=scope]', 'cat'); await pg.select_option('#edBody [data-p=ref]', 'rings')
            await pg.click('#edSave'); await saved(pg)
            await go(pg, 'pricing', 'offers')
            await pg.click('[data-add=offers]'); await pg.wait_for_timeout(500)
            await pg.fill('#edBody [data-p=code]', 'ONCE'); await pg.fill('#edBody [data-p=label]', '5% off, one use'); await pg.fill('#edBody [data-p=value]', '5'); await pg.fill('#edBody [data-p=limit]', '1')
            await pg.check('#edBody [data-p=active]', force=True); await pg.click('#edSave'); await saved(pg)
            await go(pg, 'pricing', 'quotes')
            q = await pg.inner_text('#qTbl')
            check('estimates & quotes lists verified and estimated pieces', 'Verified' in q and 'Estimate' in q)

            # ---------- settings: tax, shipping, payments, alerts ----------
            await go(pg, 'settings', 'tax')
            await pg.fill('[data-p=gstin]', '123'); await pg.click('[data-save]'); await pg.wait_for_timeout(600)
            check('a malformed GSTIN is refused', 'gstin' in await toast(pg))
            await pg.fill('[data-p=gstin]', '08abcde1234f1z5'); await pg.fill('[data-p=legal]', 'Triyaksh Jewels LLP'); await pg.fill('[data-p=addr]', 'MI Road, Jaipur'); await pg.select_option('[data-p=state]', 'Rajasthan')
            await pg.click('[data-save]'); await saved(pg)
            await go(pg, 'settings', 'delivery')
            await pg.fill('[data-p=fee]', '500'); await pg.fill('[data-p=freeAbove]', '200000'); await pg.click('#aPane [data-save] >> nth=-1'); await saved(pg)
            await go(pg, 'settings', 'payments')
            await pg.check('[data-p=cod]', force=True); await pg.fill('[data-p=upi]', 'triyaksh@upi'); await pg.click('[data-save]'); await saved(pg)
            await go(pg, 'settings', 'notify')
            await pg.fill('[data-p=email]', 'owner@example.com'); await pg.click('[data-save]'); await saved(pg)
            await pg.wait_for_timeout(500); await pg.click('#ntTest'); await pg.wait_for_timeout(1000)
            cat = json.loads(dump()['tf:cat'])
            check('tax, shipping, payment and alert settings stored', cat['tax']['gstin'] == '08ABCDE1234F1Z5' and cat['shipping']['fee'] == 500 and cat['payments']['cod'] and cat['notify']['email'] == 'owner@example.com')
            mails = get('__emails')
            check('test email sent through the email service', any('Test alert' in m['subject'] and m['to'] == ['owner@example.com'] for m in mails), mails)

            # ---------- a shopper ----------
            b2, ctx2, v, errs2 = await new(p, 'desk')
            await v.goto(BASE + f'#product-{RING}'); await v.wait_for_timeout(4000)
            pdp = await v.inner_text('#pdp')
            check('verified price labelled, promotion applied', 'Verified retail price' in pdp and '₹1,15,348' in pdp, pdp[:400])
            check('SEO title used for the page', 'Emerald solitaire ring in white gold' in await v.title(), await v.title())
            await v.evaluate("location.hash='#product-emerald-cascade-pendant-necklace'"); await v.wait_for_timeout(2000)
            check('an estimated price says so', 'Estimated price' in await v.inner_text('#pdp'))
            await v.evaluate("location.hash='#contact'"); await v.wait_for_timeout(1500)
            await v.fill('#cn', 'Kavya Shopper'); await v.fill('#ce', 'kavya@example.com'); await v.fill('#cm', 'Is the emerald certified?'); await v.click('#ctForm button[type=submit]'); await v.wait_for_timeout(1500)
            await v.evaluate(f"location.hash='#product-{RING}'"); await v.wait_for_timeout(2000)
            await v.click('#addBtn'); await v.wait_for_timeout(600)
            await v.evaluate("location.hash='#checkout'"); await v.wait_for_timeout(2500)
            s = await v.inner_text('#coSum')
            check('checkout adds the shipping fee', 'Shipping' in s and '₹500' in s, s)
            check('payment methods follow the settings', 'Cash on delivery' in await v.inner_text('#coForm'))
            await v.fill('#coCpn', 'ONCE'); await v.click('#coCpnB'); await v.wait_for_timeout(500)
            for i, val in [('coE', 'kavya@example.com'), ('coP', '9876511111'), ('coN', 'Kavya Shopper'), ('coA', '4 Civil Lines'), ('coC', 'Jaipur'), ('coS', 'Rajasthan'), ('coZ', '302006')]: await v.fill('#' + i, val)
            await v.click('#coForm button[type=submit]'); await v.wait_for_timeout(3000)
            check('order placed', 'TF-1005' in await v.inner_text('#okHead'))
            d = dump(); o = hlist(d, 'orders')[0]
            check('server worked out the total: promotion, coupon, shipping', o['sub'] == 115348 and o['disc'] == 5767 and o['shipFee'] == 500 and o['total'] == 110081 and o['payStatus'] == 'unpaid', {k: o.get(k) for k in ['sub', 'disc', 'shipFee', 'total']})
            check('coupon use counted', (d.get('tf:cpnused') or {}).get('ONCE') == '1')
            mails = get('__emails')
            check('new order and new enquiry emailed to the owner', any(m['subject'].startswith('New order') and 'TF-1005' in m['text'] for m in mails) and any(m['subject'].startswith('New enquiry') for m in mails), [m['subject'] for m in mails])
            check('low stock emailed after the sale', any(m['subject'].startswith('Low stock') for m in mails), [m['subject'] for m in mails])
            # tampering and limits (refused on purpose)
            pend = 'emerald-cascade-pendant-necklace'
            r = await v.evaluate("""p=>fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({order:{id:'ox1',items:[{pid:p,q:1,price:1000}],ship:{name:'X'},total:1000},customer:{id:'u_abcdefg1',email:'x@example.com'}})}).then(async r=>[r.status,await r.json()])""", pend)
            check('a changed price from the browser is refused', r[0] == 409 and r[1].get('reprice'), r)
            r = await v.evaluate("""p=>fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({order:{id:'ox2',items:[{pid:p,q:1,price:1326187}],ship:{name:'X'},offer:'ONCE',total:1259878},customer:{id:'u_abcdefg1',email:'x@example.com'}})}).then(async r=>[r.status,await r.json()])""", pend)
            check('a used-up coupon is refused', r[0] == 409 and 'used up' in r[1]['error'], r)
            errs2[:] = [e for e in errs2 if '409' not in str(e)]
            check('shopper ERRS none', errs2 == [], errs2)

            # ---------- dashboard ----------
            await go(pg, 'overview'); await pg.wait_for_timeout(32000)  # the live refresh brings the new order in
            k = await pg.inner_text('.kpis')
            check('dashboard refreshed itself with the new order', '₹1,10,081' in k, k)
            check('profit uses the cost price', 'Gross profit' in k and '₹16,389' in k, k)
            check('best sellers list the piece', 'Emerald Radiance' in await pg.inner_text('.a-charts'))
            await pg.select_option('#dR', 'custom'); await pg.wait_for_timeout(500); await pg.fill('#dF', '2026-01-01'); await pg.dispatch_event('#dF', 'change'); await pg.fill('#dT', '2026-01-31'); await pg.dispatch_event('#dT', 'change'); await pg.wait_for_timeout(500)
            check('date range filters the figures', '₹0' in await pg.inner_text('.kpis'))

            # ---------- order lifecycle ----------
            ring_stock = stock(dump(), RING)
            await go(pg, 'orders'); await pg.click('[data-order] >> nth=0'); await pg.wait_for_timeout(800)
            await pg.click('#osConf'); await pg.wait_for_timeout(1200)
            await pg.select_option('#opS', 'paid'); await pg.fill('#opA', '110081'); await pg.fill('#opR', 'UPI-REF-9'); await pg.click('#opSave'); await pg.wait_for_timeout(1200)
            await pg.fill('#shC', 'BVC'); await pg.fill('#shN', 'AWB123'); await pg.fill('#shU', 'https://track.example.com/AWB123'); await pg.click('#shSave'); await pg.wait_for_timeout(1200)
            await pg.click('#osInv'); await pg.wait_for_timeout(1500)
            inv = await pg.inner_text('#printArea')
            check('GST tax invoice with number, GSTIN, CGST/SGST and words', 'TFI/' in inv and '08ABCDE1234F1Z5' in inv and 'CGST' in inv and 'One Lakh Ten Thousand Eighty One' in inv, inv[:600])
            await pg.evaluate("document.body.classList.remove('printing')")
            await pg.fill('#orA', '1000'); await pg.fill('#orR', 'RF-1'); await pg.click('#orGo'); await pg.wait_for_timeout(400); await pg.click('#cfOk'); await pg.wait_for_timeout(1200)
            await pg.fill('#ocR', 'Customer asked to cancel'); await pg.click('#ocGo'); await pg.wait_for_timeout(400); await pg.click('#cfOk'); await pg.wait_for_timeout(1500)
            d = dump(); o = hlist(d, 'orders')[0]
            check('confirm, payment, shipping, invoice, refund and cancel all saved', o['confirmed'] and o['payRef'] == 'UPI-REF-9' and o['shipInfo']['awb'] == 'AWB123' and o['invoice']['no'].startswith('TFI/') and o['refunds'][0]['amt'] == 1000 and o['payStatus'] == 'part-refunded' and o['status'] == 'cancelled', {k: o.get(k) for k in ['status', 'payStatus', 'invoice']})
            check('cancelling put the piece back in stock', stock(d, RING) == ring_stock + 1, (ring_stock, stock(d, RING)))
            check('order history kept', len(o['log']) >= 6, o['log'])
            await v.evaluate("location.hash='#order-TF-1005'"); await v.wait_for_timeout(2500)

            # ---------- inventory with reasons ----------
            await go(pg, 'inventory')
            await pg.select_option('#iWhy', 'New stock received'); await pg.fill('[data-stkin="golden-pebble-pendant"]', '7'); await pg.dispatch_event('[data-stkin="golden-pebble-pendant"]', 'change'); await saved(pg)
            await pg.click('.tabs2 [data-tab=moves]'); await pg.wait_for_timeout(1200)
            mv = await pg.inner_text('#mvTbl')
            check('movement history: sale, cancellation and manual change with reason', 'Sold · TF-1005' in mv and 'cancelled' in mv and 'New stock received' in mv, mv[:500])

            # ---------- customer profile, enquiry handling ----------
            await go(pg, 'customers'); await pg.click('[data-cust] >> nth=0'); await pg.wait_for_timeout(800)
            prof = await pg.inner_text('#edBody')
            check('customer profile shows history and enquiries', 'TF-1005' in prof and 'Is the emerald certified?' in prof, prof[:500])
            await pg.fill('#edBody [data-p=notes]', 'Ring size 12'); await pg.click('#edSave'); await saved(pg)
            check('customer notes saved', hlist(dump(), 'customers')[0]['notes'] == 'Ring size 12')
            await go(pg, 'enquiries'); await pg.click('[data-enq] >> nth=0'); await pg.wait_for_timeout(700)
            check('reply by email link prepared', await pg.locator('#eqMail').count() == 1)
            await pg.select_option('#edBody [data-p=status]', 'replied'); await pg.fill('#edBody [data-p=note]', 'Sent IGI certificate'); await pg.click('#edSave'); await saved(pg)
            e = hlist(dump(), 'enquiries')[0]
            check('enquiry status and note saved', e['status'] == 'replied' and e['note'] == 'Sent IGI certificate', e)

            # ---------- media in cloud storage ----------
            await go(pg, 'media')
            await pg.set_input_files('#mFile', str(HERE / 'fixtures' / sorted(os.listdir(HERE / 'fixtures'))[0])); await pg.wait_for_timeout(2500); await saved(pg)
            m = hlist(dump(), 'media')[0]
            check('upload stored in cloud image storage', m['src'].startswith(BASE + '__img/triyaksh/') and m.get('cloud'), m.get('src', '')[:80])
            await pg.click('[data-medit] >> nth=0'); await pg.wait_for_timeout(600)
            await pg.fill('#edBody [data-p=alt]', 'Emerald ring on satin'); await pg.fill('#edBody [data-p=folder]', 'Rings'); await pg.click('#edSave'); await saved(pg)
            m = hlist(dump(), 'media')[0]
            check('alt text and folder saved', m['alt'] == 'Emerald ring on satin' and m['folder'] == 'Rings')

            # ---------- roles on the server ----------
            st, mg, ow = token('arjun', 'staff-pass-12'), token('meera', 'manager-pass-1'), token('', 'test-pass')
            check('staff and manager can sign in', bool(st) and bool(mg))
            c0 = json.loads(dump()['tf:cat'])
            r1 = api('db', {'cat': dict(c0, site=dict(c0['site'], name='Hacked')), 'base': int(dump()['tf:ver'])}, st, 'PUT')
            check('staff cannot change the catalogue or settings', r1[0] == 403, r1)
            r2 = api('db', {'cat': dict(c0, site=dict(c0['site'], name='Changed')), 'base': int(dump()['tf:ver'])}, mg, 'PUT')
            check('a manager cannot change business settings', r2[0] == 403 and 'settings' in r2[1]['error'], r2)
            c1 = json.loads(dump()['tf:cat']); c1['products'][0]['name'] = 'Manager rename'
            r3 = api('db', {'cat': c1, 'base': int(dump()['tf:ver'])}, mg, 'PUT')
            check('a manager can change pieces', r3[0] == 200, r3)
            check('only the owner sees accounts', api('manage?do=users', None, mg)[0] == 403 and api('manage?do=users', None, ow)[0] == 200)
            check('staff cannot read the activity log', api('manage?do=log', None, st)[0] == 403)
            c2 = json.loads(dump()['tf:cat']); c2['products'][1]['sku'] = c2['products'][0]['sku']
            r4 = api('db', {'cat': c2, 'base': int(dump()['tf:ver'])}, ow, 'PUT')
            check('the server refuses a duplicate SKU', r4[0] == 400 and 'used twice' in r4[1]['error'], r4)
            b3, ctx3, s3, errs3 = await new(p, 'desk')
            await s3.goto(BASE + '#admin'); await s3.wait_for_timeout(3000)
            await s3.fill('#alUser', 'arjun'); await s3.fill('#alPw', 'staff-pass-12'); await s3.click('#alGo'); await s3.wait_for_timeout(2500)
            nav = await s3.inner_text('#aNav')
            check('staff see only their areas', 'Orders' in nav and 'Inventory' in nav and 'Pricing' not in nav and 'Pieces' not in nav and 'Homepage' not in nav, nav)
            await s3.evaluate("location.hash='#admin?v=settings'"); await s3.wait_for_timeout(1000)
            check('staff cannot open business settings', 'Only the owner' in await s3.inner_text('#aPane'))
            uid = next(json.loads(x)['id'] for x in dump()['tf:users'].values() if '"arjun"' in x)
            api('manage', {'do': 'user', 'user': {'id': uid, 'user': 'arjun', 'name': 'Arjun Staff', 'role': 'staff', 'active': False}}, ow)
            check('disabling an account ends its session at once', api('admin', None, st)[0] == 401)
            await b3.close()

            # ---------- concierge: tracking on another device, AI answers ----------
            b5, ctx5, c5, errs5 = await new(p, 'desk')
            await c5.goto(BASE + '#home'); await c5.wait_for_timeout(3500)
            async def say(text, wait=1800):
                n = await c5.locator('#ccLog .cc-m').count()
                await c5.fill('#ccIn', text); await c5.press('#ccIn', 'Enter'); await c5.wait_for_timeout(wait)
                return await c5.evaluate("(n=>[...document.querySelectorAll('#ccLog .cc-m')].slice(n).filter(m=>m.classList.contains('bot')).map(m=>m.innerText).join('\\n'))", n)
            await c5.click('#ccBtn'); await c5.wait_for_timeout(700)
            t = await say('track TF-1005'); check('concierge asks for the email or phone before showing an order', 'email or phone' in t, t)
            t = await say('someone@else.com'); check('wrong contact shows nothing', 'No order matches' in t and 'Cancelled' not in t, t)
            await c5.click('#ccLog .cc-m.bot:last-child .cc-chip:has-text("Try again")'); await c5.wait_for_timeout(1500)
            check('try again asks for the contact again', 'email or phone' in await c5.evaluate("[...document.querySelectorAll('#ccLog .cc-m.bot')].pop().innerText"))
            t = await say('kavya@example.com'); check('order tracked from another device', 'TF-1005' in t and 'Cancelled' in t, t)
            t = await say('something to celebrate a promotion at work', 2500)
            names = await c5.evaluate("[...document.querySelectorAll('#ccLog .cc-m.bot:last-child .cc-nm')].map(a=>a.textContent)")
            check('open questions answered by Claude from the catalogue; unknown ids dropped', 'From our collection' in t and len(names) == 1 and 'Ring' in names[0] and 'Book a visit' in t, (t, names))
            errs5[:] = [e for e in errs5 if '404' not in str(e)]
            check('concierge ERRS none', errs5 == [], errs5)
            await b5.close()

            # ---------- activity log ----------
            await go(pg, 'settings', 'log')
            lg = await pg.inner_text('#logTbl')
            check('activity log records sign-ins, saves, orders and accounts', all(x in lg for x in ['Signed in', 'Order TF-1005', 'Added account', 'Saved shop settings', 'Order placed']), lg[:600])
            errs[:] = [e for e in errs if '403' not in str(e) and '401' not in str(e)]
            check('admin ERRS none', errs == [], errs)
            await b.close(); await b2.close()
    finally:
        srv.terminate()
asyncio.run(main())
