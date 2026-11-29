"""Database mode: admin edits are saved to the database and reach other visitors; shoppers'
orders, sign-ups, enquiries and appointments reach the admin. Runs the real /api functions
on a local stand-in for Vercel + Upstash Redis (dev_server.js)."""
import asyncio, json, subprocess, time, urllib.request, os
from h import *

PORT = 8766
BASE = f'http://127.0.0.1:{PORT}/'
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
def dump(): return json.loads(urllib.request.urlopen(BASE + '__dump').read())
def hlist(d, k): return [json.loads(v) for v in (d.get('tf:k:' + k) or {}).values()]
def stock(d, pid): return int((d.get('tf:stock') or {}).get(pid, -99))

async def saved(pg):
    await pg.wait_for_timeout(600)
    await pg.wait_for_function("document.querySelector('#aMode .dbst.ok')", timeout=8000)

async def crud_edit(pg, view, tab, idx, fills):
    await pg.evaluate(f"location.hash='#admin?v={view}'"); await pg.wait_for_timeout(1200)
    if tab: await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(600)
    await pg.click(f'[data-editc="{tab}|{idx}"]'); await pg.wait_for_timeout(600)
    for k, v in fills.items(): await pg.fill(f'#edBody [data-p="{k}"]', v)
    await pg.click('#edSave'); await saved(pg)

async def main():
    srv = subprocess.Popen(['node', str(HERE / 'dev_server.js'), str(PORT), 'db'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1.2); urllib.request.urlopen(urllib.request.Request(BASE + '__reset', method='POST'))
        async with async_playwright() as p:
            # ================= admin =================
            b, ctx, pg, errs = await new(p, 'desk')
            await pg.goto(BASE + '#admin'); await pg.wait_for_timeout(3500)
            check('admin asks for the password', await pg.locator('#alForm').count() == 1)
            check('header says the database is connected', 'Database connected' in await pg.inner_text('#aMode'))
            await pg.fill('#alPw', 'wrong'); await pg.click('#alGo'); await pg.wait_for_timeout(800)
            check('wrong password refused', 'Wrong password' in await pg.inner_text('#alErr'))
            errs.clear()  # the refused sign-in logs a 401 on purpose
            await pg.fill('#alPw', 'test-pass'); await pg.click('#alGo'); await pg.wait_for_timeout(2000)
            check('signed in and shop published', 'published' in (await pg.inner_text('#toasts')).lower() and await pg.locator('#alForm').count() == 0)
            d = dump()
            check('catalogue stored in the database', 'tf:cat' in d and len(json.loads(d['tf:cat'])['products']) == 20)
            check('sample orders and customers left out', not hlist(d, 'orders') and not hlist(d, 'customers'))
            await pg.screenshot(path=D + 'db_admin.png')

            # ---- edits across the admin
            await pg.evaluate("location.hash='#admin?v=products'"); await pg.wait_for_timeout(1200)
            await pg.click('[data-edit="emerald-radiance-solitaire-ring"] >> nth=0'); await pg.wait_for_timeout(700)
            await pg.fill('#ef-name', 'Emerald Radiance Ring DB'); await pg.click('#edSave'); await saved(pg)
            await pg.click('[data-edit="golden-pebble-pendant"] >> nth=0'); await pg.wait_for_timeout(700)
            await pg.select_option('[data-p=metal]', 'Yellow Gold'); await pg.select_option('[data-p=purity]', '22K')
            await pg.uncheck('[data-p=por]', force=True); await pg.wait_for_timeout(300)
            for k, v in [('net', '5'), ('gross', '5.4'), ('making', '10'), ('stone', '0'), ('fixed', '0'), ('stock', '2')]: await pg.fill(f'[data-p={k}]', v)
            await pg.click('#edSave'); await saved(pg)
            await crud_edit(pg, 'homepage', 'banners', 0, {'eyebrow': 'Database banner check'})
            await crud_edit(pg, 'structure', 'cats', 0, {'name': 'Earrings DB'})
            await crud_edit(pg, 'content', 'faqs', 0, {'q': 'Is this FAQ from the database?'})
            await crud_edit(pg, 'content', 'stores', 0, {'hours': 'Open 11–8 daily (DB)'})
            await pg.evaluate("location.hash='#admin?v=content'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=announce]'); await pg.wait_for_timeout(600)
            await pg.fill('[data-p=text]', 'Announcement saved in the database'); await pg.click('[data-save]'); await saved(pg)
            await pg.evaluate("location.hash='#admin?v=settings'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=site]'); await pg.wait_for_timeout(600)
            await pg.fill('[data-p=phone]', '+91 90000 11111'); await pg.click('[data-save]'); await saved(pg)
            await pg.evaluate("location.hash='#admin?v=pricing'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=offers]'); await pg.wait_for_timeout(600)
            await pg.click('[data-add=offers]'); await pg.wait_for_timeout(500)
            await pg.fill('#edBody [data-p=code]', 'DBTEN'); await pg.fill('#edBody [data-p=label]', '10% off (database test)')
            await pg.select_option('#edBody [data-p=type]', 'pct'); await pg.fill('#edBody [data-p=value]', '10')
            await pg.check('#edBody [data-p=active]', force=True); await pg.click('#edSave'); await saved(pg)
            cat = json.loads(dump()['tf:cat'])
            check('all admin edits are in the database', cat['announce']['text'] == 'Announcement saved in the database' and cat['site']['phone'] == '+91 90000 11111'
                  and any(x['code'] == 'DBTEN' for x in cat['offers']) and cat['cats'][0]['name'] == 'Earrings DB'
                  and next(x for x in cat['products'] if x['id'] == 'emerald-radiance-solitaire-ring')['name'] == 'Emerald Radiance Ring DB')

            # ================= visitor 1 (separate browser) =================
            b2, ctx2, v, errs2 = await new(p, 'desk')
            await v.goto(BASE + '#home'); await v.wait_for_timeout(4500)
            check('visitor sees the new announcement', 'Announcement saved in the database' in await v.inner_text('#ann'))
            home = await v.evaluate("document.getElementById('homeBody').textContent")
            check('visitor sees the banner and category edits', 'Database banner check' in home and 'Earrings DB' in home)
            check('visitor sees the phone in the footer', '+91 90000 11111' in await v.evaluate("document.getElementById('ftrGrid').textContent"))
            await v.evaluate("location.hash='#product-emerald-radiance-solitaire-ring'"); await v.wait_for_timeout(2500)
            check('visitor sees the renamed piece', 'Emerald Radiance Ring DB' in await v.inner_text('#pdp'))
            await v.evaluate("location.hash='#help?tab=faq'"); await v.wait_for_timeout(2000)
            check('visitor sees the FAQ edit', 'Is this FAQ from the database?' in await v.evaluate("document.getElementById('helpBody').textContent"))
            await v.evaluate("location.hash='#stores'"); await v.wait_for_timeout(2000)
            check('visitor sees the store hours', 'Open 11–8 daily (DB)' in await v.evaluate("document.getElementById('storesBody').textContent"))
            # contact form → enquiry; appointment
            await v.evaluate("location.hash='#contact'"); await v.wait_for_timeout(2000)
            await v.fill('#cn', 'Riya Visitor'); await v.fill('#ce', 'riya@example.com'); await v.fill('#cm', 'Do you resize rings?'); await v.click('#ctForm button[type=submit]'); await v.wait_for_timeout(1500)
            await v.evaluate("openAppt('golden-pebble-pendant')"); await v.wait_for_timeout(800)
            await v.fill('#apN', 'Riya Visitor'); await v.fill('#apP', '9876500000'); await v.fill('#apD', '2026-12-12')
            await v.click('#apForm button[type=submit]'); await v.wait_for_timeout(1500)
            # buy the weight-priced piece with the admin's offer code
            await v.evaluate("location.hash='#product-golden-pebble-pendant'"); await v.wait_for_timeout(2500)
            check('stock from the admin shows', 'Only 2 left' in await v.inner_text('#pdp'))
            await v.click('#addBtn'); await v.wait_for_timeout(600)
            await v.evaluate("location.hash='#checkout'"); await v.wait_for_timeout(2500)
            await v.fill('#coCpn', 'DBTEN'); await v.click('#coCpnB'); await v.wait_for_timeout(500)
            check('admin offer code works for the visitor', '10% off (database test)' in await v.inner_text('#coSum'))
            for i, val in [('coE', 'riya@example.com'), ('coP', '9876500000'), ('coN', 'Riya Visitor'), ('coA', '12 Lake Road'), ('coC', 'Jaipur'), ('coS', 'Rajasthan'), ('coZ', '302001')]: await v.fill('#' + i, val)
            await v.click('#coForm button[type=submit]'); await v.wait_for_timeout(3000)
            check('order number comes from the database', 'TF-1005' in await v.inner_text('#okHead'), await v.inner_text('#okHead'))
            await v.wait_for_timeout(1200)
            d = dump()
            o = hlist(d, 'orders'); cu = hlist(d, 'customers'); en = hlist(d, 'enquiries'); ap = hlist(d, 'appointments')
            check('order stored', len(o) == 1 and o[0]['no'] == 'TF-1005' and o[0]['offer'] == 'DBTEN', [x.get('no') for x in o])
            check('customer stored once', len(cu) == 1 and cu[0]['email'] == 'riya@example.com', [x.get('email') for x in cu])
            check('enquiry and appointment stored', len(en) == 1 and 'resize' in en[0]['msg'] and len(ap) == 1 and ap[0]['name'] == 'Riya Visitor')
            check('stock went down in the database', stock(d, 'golden-pebble-pendant') == 1, stock(d, 'golden-pebble-pendant'))
            check('catalogue no longer holds stock (counters are separate)', all('stock' not in x for x in json.loads(d['tf:cat'])['products']))
            await v.reload(); await v.wait_for_timeout(3500)
            check('visitor can reopen their order page', 'TF-1005' in await v.inner_text('#okHead'))
            check('visitor ERRS none', errs2 == [], errs2)
            # privacy (these requests are meant to be refused, so they log 401s)
            r = await v.evaluate("Promise.all([fetch('/api/admin').then(r=>r.status),fetch('/api/db',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({cat:{products:[]}})}).then(r=>r.status),fetch('/api/records',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ops:[{kind:'orders',op:'del',id:'x'}]})}).then(r=>r.json())])")
            check('shoppers cannot read admin data, change the shop or delete records', r[0] == 401 and r[1] == 401 and r[2]['refused'] == ['x'], r)
            check('visitor sees no sample orders', await v.evaluate("JSON.parse(localStorage.getItem('tfdb4')).orders.every(o=>!o.sample)"))

            # ================= the original bug: an admin page opened before the order saves something =================
            check('admin page still shows the old stock (loaded before the order)', await pg.evaluate("JSON.parse(localStorage.getItem('tfdb4')).products.find(p=>p.id==='golden-pebble-pendant').stock") == 2)
            await crud_edit(pg, 'content', 'faqs', 1, {'q': 'Saved from a stale admin page'})
            d = dump()
            check('stale admin save keeps the sold stock (was reverting to 2)', stock(d, 'golden-pebble-pendant') == 1, stock(d, 'golden-pebble-pendant'))
            check('and the FAQ edit was saved', json.loads(d['tf:cat'])['faqs'][1]['q'] == 'Saved from a stale admin page')
            # ================= admin sees the shopper's records =================
            await pg.evaluate("location.hash='#admin?v=orders'"); await pg.reload(); await pg.wait_for_timeout(4000)
            check('admin stays signed in after reload', await pg.locator('#alForm').count() == 0)
            t = await pg.inner_text('#aBody')
            check('admin sees the new order', 'TF-1005' in t and 'Riya Visitor' in t)
            await pg.click('[data-order] >> nth=0'); await pg.wait_for_timeout(900)
            await pg.select_option('#osS', 'dispatched'); await pg.click('#osSave'); await saved(pg)
            check('order status saved to the database', hlist(dump(), 'orders')[0]['status'] == 'dispatched')
            await pg.evaluate("location.hash='#admin?v=customers'"); await pg.wait_for_timeout(1200)
            check('admin sees the new customer', 'riya@example.com' in await pg.inner_text('#aBody'))
            await pg.evaluate("location.hash='#admin?v=enquiries'"); await pg.wait_for_timeout(1200)
            t = await pg.inner_text('#aBody')
            check('admin sees the enquiry and appointment', 'Riya Visitor' in t)
            # delete the FAQ → gone for visitors
            await pg.evaluate("location.hash='#admin?v=content'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=faqs]'); await pg.wait_for_timeout(600)
            await pg.click('[data-delc="faqs|0"]'); await pg.wait_for_timeout(400); await pg.click('#cfOk'); await saved(pg)

            # ================= visitor 2: fresh browser =================
            b3, ctx3, w, errs3 = await new(p, 'mob')
            await w.goto(BASE + '#product-golden-pebble-pendant'); await w.wait_for_timeout(4500)
            check('second visitor sees the stock after the sale', 'Only 1 left' in await w.inner_text('#pdp'))
            await w.evaluate("location.hash='#help?tab=faq'"); await w.wait_for_timeout(2000)
            check('deleted FAQ is gone for visitors', 'Is this FAQ from the database?' not in await w.evaluate("document.getElementById('helpBody').textContent"))
            check('visitor 2 ERRS none', errs3 == [], errs3)
            await b3.close(); await b2.close()

            # ---- admin sets stock: only that number is sent
            await pg.evaluate("location.hash='#admin?v=products'"); await pg.wait_for_timeout(1200)
            await pg.click('[data-edit="emerald-cascade-pendant-necklace"] >> nth=0'); await pg.wait_for_timeout(600)
            await pg.fill('[data-p=stock]', '7'); await pg.click('#edSave'); await saved(pg)
            check('admin stock edit saved to the counter', stock(dump(), 'emerald-cascade-pendant-necklace') == 7)

            # ---- two admin windows saving at the same time: both changes kept
            b4, ctx4, a2, errs4 = await new(p, 'desk')
            await a2.goto(BASE + '#admin'); await a2.wait_for_timeout(3500)
            await a2.fill('#alPw', 'test-pass'); await a2.click('#alGo'); await a2.wait_for_timeout(2000)
            await a2.evaluate("location.hash='#admin?v=content'"); await a2.wait_for_timeout(1000)
            await a2.click('.tabs2 [data-tab=announce]'); await a2.wait_for_timeout(600)
            await a2.fill('[data-p=text]', 'Announcement from the second admin window'); await a2.click('[data-save]'); await saved(a2)
            await pg.evaluate("location.hash='#admin?v=settings'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=site]'); await pg.wait_for_timeout(600)
            await pg.fill('[data-p=phone]', '+91 90000 22222'); await pg.click('[data-save]'); await pg.wait_for_timeout(2500)
            await pg.wait_for_function("document.querySelector('#aMode .dbst.ok')", timeout=8000)
            cat = json.loads(dump()['tf:cat'])
            check('first window was told about the other save', 'both sets of changes were kept' in await pg.inner_text('#toasts'))
            check('both admins\' changes are in the database', cat['announce']['text'] == 'Announcement from the second admin window' and cat['site']['phone'] == '+91 90000 22222', (cat['announce']['text'], cat['site']['phone']))
            check('stock untouched by the merge', stock(dump(), 'emerald-cascade-pendant-necklace') == 7 and stock(dump(), 'golden-pebble-pendant') == 1)
            check('second admin ERRS none', errs4 == [], errs4)
            await b4.close()

            # ---- two shoppers race for the last piece
            # the server prices orders itself, so send the real price (the one the first order was charged)
            px = next(i['price'] for o in hlist(dump(), 'orders') for i in o['items'] if i['pid'] == 'golden-pebble-pendant')
            body = json.dumps({'order': {'id': 'oRACE1', 'items': [{'pid': 'golden-pebble-pendant', 'q': 1, 'price': px}], 'ship': {'name': 'A'}, 'total': px}, 'customer': {'id': 'u_race0001', 'name': 'A', 'email': 'a@example.com'}})
            body2 = body.replace('oRACE1', 'oRACE2').replace('u_race0001', 'u_race0002').replace('a@example.com', 'b@example.com')
            r = await pg.evaluate("async ([b1,b2])=>{const go=b=>fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:b}).then(async r=>[r.status,(await r.json()).error||'ok']);return Promise.all([go(b1),go(b2)])}", [body, body2])
            codes = sorted(x[0] for x in r)
            check('exactly one of two shoppers gets the last piece', codes == [200, 409], r)
            check('the other is told it has just sold out', any('sold out' in x[1] for x in r if x[0] == 409), r)
            check('stock ends at 0, never below', stock(dump(), 'golden-pebble-pendant') == 0)
            errs.clear()  # the refused order logs a 409 on purpose

            # ---- sign out
            await pg.click('#aMode [data-signout]'); await pg.wait_for_timeout(800)
            check('sign out returns to the password screen', await pg.locator('#alForm').count() == 1 and not await pg.evaluate("sessionStorage.getItem('tfadm')"))
            check('admin ERRS none', errs == [], errs)
            await b.close()
    finally:
        srv.terminate()

    # ================= no database set up: works from the browser as before =================
    srv = subprocess.Popen(['node', str(HERE / 'dev_server.js'), str(PORT + 1), 'nodb'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1.2)
        async with async_playwright() as p:
            b, ctx, pg, errs = await new(p, 'desk')
            await pg.goto(f'http://127.0.0.1:{PORT + 1}/#admin'); await pg.wait_for_timeout(3500)
            check('without a database the admin shows the setup screen, not local data', await pg.locator('#setup').count() == 1 and await pg.locator('#alForm').count() == 0 and await pg.locator('.kpis').count() == 0)
            await pg.click('#suDemo'); await pg.wait_for_timeout(600)
            check('demo mode is an explicit choice and says data stays in this browser', await pg.locator('.kpis').count() == 1 and 'this browser only' in await pg.inner_text('#aMode'))
            await pg.reload(); await pg.wait_for_timeout(3000)
            check('demo choice lasts for the session', await pg.locator('.kpis').count() == 1)
            check('nodb ERRS none', errs == [], errs)
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
