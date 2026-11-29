"""Business modules offline (opened as a file = demo mode): order lifecycle with stock going back,
invoice without GSTIN, barcode label, stock movements, pricing tabs, quotations shown in the shop,
customer profile and every new settings tab."""
import asyncio, json
from h import *
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
async def go(pg, view, tab=None):
    await pg.evaluate(f"location.hash='#admin?v={view}'"); await pg.wait_for_timeout(900)
    if tab: await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(600)
db = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('tfdb4'))")
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        await pg.goto(URL + '#admin'); await pg.wait_for_timeout(2500)
        check('dashboard has a period filter and four figures', await pg.locator('#dR').count() == 1 and await pg.locator('.kpis .kpi').count() == 4)
        for r in ['today', '7', 'month', 'fy', 'all']:
            await pg.select_option('#dR', r); await pg.wait_for_timeout(250)
        check('every period renders', await pg.locator('.a-charts').count() == 1)
        # order lifecycle offline (save once so the sample shop is in storage)
        await pg.evaluate("location.hash='#product-emerald-radiance-solitaire-ring'"); await pg.wait_for_timeout(1800); await pg.click('#addBtn'); await pg.wait_for_timeout(500)
        await pg.evaluate("location.hash='#checkout'"); await pg.wait_for_timeout(1800)
        for i, val in [('coE', 'local@example.com'), ('coP', '9876522222'), ('coN', 'Local Buyer'), ('coA', '9 Park Street'), ('coC', 'Kolkata'), ('coS', 'West Bengal'), ('coZ', '700016')]: await pg.fill('#' + i, val)
        await pg.click('#coForm button[type=submit]'); await pg.wait_for_timeout(2000)
        D = await db(pg); o = D['orders'][0]; pid = o['items'][0]['pid']
        check('a shop order carries price kind, payment status and history', o['payStatus'] == 'unpaid' and 'est' in o['items'][0] and o['log'][0]['t'] == 'Order placed', o)
        st0 = next(x for x in D['products'] if x['id'] == pid)['stock']
        await go(pg, 'orders'); await pg.click(f'[data-order="{o["id"]}"]'); await pg.wait_for_timeout(700)
        await pg.click('#osConf'); await pg.wait_for_timeout(700)
        await pg.select_option('#opS', 'paid'); await pg.fill('#opA', str(o['total'])); await pg.click('#opSave'); await pg.wait_for_timeout(700)
        await pg.click('#osInv'); await pg.wait_for_timeout(800)
        inv = await pg.inner_text('#printArea')
        check('invoice offline, GSTIN missing is flagged', 'TFI/' in inv and 'GSTIN not set' in inv and 'IGST' in inv, inv[:300])
        await pg.evaluate("document.body.classList.remove('printing')")
        await pg.fill('#ocR', 'Test cancel'); await pg.click('#ocGo'); await pg.wait_for_timeout(300); await pg.click('#cfOk'); await pg.wait_for_timeout(800)
        D = await db(pg); o2 = next(x for x in D['orders'] if x['id'] == o['id'])
        check('cancelled, paid and invoiced', o2['status'] == 'cancelled' and o2['payStatus'] == 'paid' and o2['invoice']['no'].startswith('TFI/'))
        check('stock went back and the movement was recorded', next(x for x in D['products'] if x['id'] == pid)['stock'] == st0 + o['items'][0]['q'] and D['_moves'][0]['d'] > 0)
        await pg.select_option('#osS', 'confirmed'); await pg.click('#osSave'); await pg.wait_for_timeout(700)
        D = await db(pg)
        check('re-opening takes the stock again', next(x for x in D['products'] if x['id'] == pid)['stock'] == st0)
        await go(pg, 'orders'); await pg.select_option('#oP', 'paid'); await pg.wait_for_timeout(300)
        check('orders filter by payment', await pg.locator('#oTbl [data-order]').count() == 1)
        await go(pg, 'inventory', 'moves')
        check('movement history offline', 'cancelled' in await pg.inner_text('#mvTbl'))
        # barcode label
        await go(pg, 'products'); await pg.click('[data-edit] >> nth=0'); await pg.wait_for_timeout(600)
        await pg.click('#edBody [data-bcgen]'); await pg.click('#edBody [data-bcprint]'); await pg.wait_for_timeout(500)
        check('barcode label drawn', await pg.locator('#printArea svg rect').count() > 30)
        await pg.evaluate("document.body.classList.remove('printing')"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        # pricing tabs
        await go(pg, 'pricing', 'making'); await pg.fill('[data-p="m.0"]', '14'); await pg.click('[data-save]'); await pg.wait_for_timeout(500)
        await go(pg, 'pricing', 'diamonds'); await pg.click('[data-addg]'); await pg.wait_for_timeout(300); await pg.fill('[data-p="grades.3.name"]', 'IF · D'); await pg.fill('[data-p="grades.3.rate"]', '150000'); await pg.click('[data-save]'); await pg.wait_for_timeout(500)
        D = await db(pg)
        check('making defaults and diamond rates saved', D['cats'][0]['making'] == 14 and D['rates']['dia']['grades'][-1]['rate'] == 150000)
        await go(pg, 'pricing', 'quotes'); await pg.click('[data-q] >> nth=0'); await pg.wait_for_timeout(300); await pg.click('#cfOk'); await pg.wait_for_timeout(600)
        D = await db(pg); vp = next(x for x in D['products'] if x.get('verified'))
        await pg.evaluate(f"location.hash='#product-{vp['id']}'"); await pg.wait_for_timeout(2000)
        check('a verified quotation shows as verified in the shop', 'Verified retail price' in await pg.inner_text('#pdp'))
        # customer profile
        await go(pg, 'customers'); await pg.click('[data-cust] >> nth=0'); await pg.wait_for_timeout(600)
        t = (await pg.inner_text('#edBody')).lower(); check('customer profile summary', 'total spent' in t and 'purchase history' in t)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        for t in ['tax', 'delivery', 'payments', 'notify', 'users', 'log', 'account', 'backup', 'site']:
            await go(pg, 'settings', t)
        check('every settings tab opens', await pg.locator('#aPane').count() == 1)
        await go(pg, 'media'); check('media library opens', await pg.locator('#mQ').count() == 1)
        check('ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
