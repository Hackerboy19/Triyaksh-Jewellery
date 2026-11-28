"""India (national) rate plus state-wise gold and silver rates."""
import asyncio, json, re
from h import *

def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)

DB = "JSON.parse(localStorage.getItem('tfdb4'))"
num = lambda t: int(re.sub(r'[^\d]', '', t))
PID = 'golden-pebble-pendant'

async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        # ---- price one piece by weight: 22K gold, 5 g, 10% making
        await pg.goto(URL + '#admin?v=products'); await pg.wait_for_timeout(3000)
        await pg.click(f'[data-edit="{PID}"] >> nth=0'); await pg.wait_for_timeout(800)
        await pg.select_option('[data-p=metal]', 'Yellow Gold'); await pg.select_option('[data-p=purity]', '22K')
        await pg.uncheck('[data-p=por]', force=True); await pg.wait_for_timeout(400)
        for k, v in [('net', '5'), ('gross', '5.4'), ('making', '10'), ('stone', '0'), ('fixed', '0')]: await pg.fill(f'[data-p={k}]', v)
        await pg.click('#edSave'); await pg.wait_for_timeout(800)

        # ---- State prices tab
        await pg.evaluate("location.hash='#admin?v=pricing'"); await pg.wait_for_timeout(1500)
        await pg.click('.tabs2 [data-tab=states]'); await pg.wait_for_timeout(900)
        check('36 states and territories listed', await pg.evaluate("document.querySelectorAll('.st-tbl tbody tr').length") == 36)
        tn = await pg.evaluate("[...document.querySelectorAll('.st-tbl tbody tr')].findIndex(r=>r.cells[0].textContent==='Tamil Nadu')")
        await pg.check('[data-p=on]', force=True)
        await pg.fill(f'[data-p="adj.{tn}.g"]', '100'); await pg.fill(f'[data-p="adj.{tn}.s"]', '2'); await pg.wait_for_timeout(900)
        r = await pg.evaluate("document.querySelector('#aPane iframe').contentDocument.body.textContent")
        check('preview lists Tamil Nadu and the example piece', 'Tamil Nadu' in r and 'Golden Pebble Pendant' in r)
        await pg.screenshot(path=D + 'state_admin.png')
        await pg.click('[data-save]'); await pg.wait_for_timeout(800)
        sr = json.loads(await pg.evaluate(f"JSON.stringify({DB}.rates.states)"))
        check('saved: on, Tamil Nadu +100/+2', sr['on'] and sr['adj'].get('Tamil Nadu') == {'g': 100, 's': 2}, sr)

        # ---- piece page: India vs Tamil Nadu
        await pg.evaluate(f"location.hash='#product-{PID}'"); await pg.wait_for_timeout(2800)
        india = num(await pg.inner_text('#pdp .pp b'))
        check('state picker on the piece page', await pg.locator('#pdp [data-state]').count() == 1)
        await pg.select_option('#pdp [data-state]', 'Tamil Nadu'); await pg.wait_for_timeout(2500)
        tnp = num(await pg.inner_text('#pdp .pp b')); want = 5 * 100 * 0.916 * 1.10 * 1.03
        check('Tamil Nadu price is higher by the state difference', abs((tnp - india) - want) <= 2, (india, tnp, round(want)))
        check('picker keeps the chosen state', await pg.input_value('#pdp [data-state]') == 'Tamil Nadu')
        check('breakup names the state rate', 'Tamil Nadu rate' in await pg.evaluate("document.getElementById('pbk').textContent"))
        await pg.screenshot(path=D + 'state_pdp.png')
        # ---- gold rate menu
        await pg.click('#rateBtn'); await pg.wait_for_timeout(400)
        t = await pg.inner_text('.ratepop'); d = json.loads(await pg.evaluate(f"JSON.stringify({DB}.rates)"))
        check('rate menu shows Tamil Nadu 24K', 'Tamil Nadu rates' in t and f"{d['24K'] + 100:,}".replace(',', '') in t.replace(',', ''), t[:80])
        await pg.select_option('.ratepop [data-state]', ''); await pg.wait_for_timeout(2500)
        check('back to India rate', num(await pg.inner_text('#pdp .pp b')) == india)
        await pg.keyboard.press('Escape')
        # ---- PIN code suggests the state
        await pg.fill('#pinIn', '600001'); await pg.click('#pinBtn'); await pg.wait_for_timeout(2500)
        check('PIN 600001 sets Tamil Nadu', json.loads(await pg.evaluate("localStorage.getItem('tfs3')"))['state'] == 'Tamil Nadu')
        check('PIN result still shown', 'Delivery to 600001' in await pg.inner_text('#pdp'))
        check('price follows the PIN state', num(await pg.inner_text('#pdp .pp b')) == tnp)

        # ---- checkout: delivery state reprices and is kept on the order
        await pg.click('#addBtn'); await pg.wait_for_timeout(700)
        await pg.evaluate("location.hash='#checkout'"); await pg.wait_for_timeout(2500)
        check('summary names the state rate', 'Tamil Nadu rate' in await pg.inner_text('#coSum'))
        for i, v in [('coE', 's@example.com'), ('coP', '9876543210'), ('coN', 'State Buyer'), ('coA', '1 Lane'), ('coC', 'Bengaluru'), ('coZ', '560001')]: await pg.fill('#' + i, v)
        await pg.fill('#coS', 'karnataka'); await pg.press('#coS', 'Tab'); await pg.wait_for_timeout(700)
        check('state name tidied', await pg.input_value('#coS') == 'Karnataka')
        check('summary repriced at Karnataka (India) rate', 'Karnataka rate' in await pg.inner_text('#coSum') and f'{india:,}' in (await pg.inner_text('#coSum')).replace('₹', '') .replace(',', ',') or str(india) in re.sub(r'[^\d ]', '', await pg.inner_text('#coSum')))
        await pg.click('#coForm button[type=submit]'); await pg.wait_for_timeout(2500)
        o = json.loads(await pg.evaluate(f"JSON.stringify({DB}.orders[0])"))
        check('order keeps the price state', o['priceState'] == 'Karnataka' and o['items'][0]['price'] == india, (o['priceState'], o['items'][0]['price'], india))
        check('ERRS none', errs == [], errs)
        await b.close()

        # ---- phone: picker fits
        b, ctx, pg, errs = await new(p, 'mob')
        await pg.goto(URL + '#admin?v=pricing'); await pg.wait_for_timeout(3000)
        await pg.evaluate(f"(()=>{{const d={DB}||null;return d}})()")
        await pg.evaluate(f"location.hash='#product-emerald-elegance-drop-earrings'"); await pg.wait_for_timeout(2500)
        check('no overflow on phones', await pg.evaluate("document.documentElement.scrollWidth-innerWidth") == 0)
        check('mobile ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
