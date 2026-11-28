"""Piece details (sizes, assurances, type/gender/colour filters) and live gold & silver rates."""
import asyncio, json
from h import *

def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)

OZ = 31.1034768; INR = 92.976116
G24 = round(3650 * INR / OZ * 1.22); G22 = round(3650 * INR / OZ * 1.22 * 0.916); AG = round(43.23 * INR / OZ * 1.10 * 0.925)
DB = "JSON.parse(localStorage.getItem('tfdb4'))"

async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        # ---- live rates in Admin › Pricing
        await pg.goto(URL + '#admin?v=pricing'); await pg.wait_for_timeout(3200)
        await pg.fill('[data-p=gp]', '22'); await pg.fill('[data-p=sp]', '10')
        await pg.click('[data-live]'); await pg.wait_for_timeout(1500)
        v24 = await pg.input_value('[data-p="r.24K"]'); v22 = await pg.input_value('[data-p="r.22K"]'); v925 = await pg.input_value('[data-p="r.925"]')
        check('24K filled from live spot + premium', int(v24) == G24, (v24, G24))
        check('22K is 91.6% of 24K', int(v22) == G22, (v22, G22))
        check('silver 925 filled', int(v925) == AG, (v925, AG))
        check('spot summary shown', 'US$3,650/oz' in await pg.inner_text('.live-r'))
        r = await pg.evaluate("document.querySelector('#aPane iframe').contentDocument.body.textContent")
        check('preview shows the new rate', f'₹{G24:,}'.replace(',', '') in r.replace(',', ''), G24)
        await pg.screenshot(path=D + 'rates_live.png')
        await pg.check('[data-p=auto]', force=True); await pg.click('[data-save]'); await pg.wait_for_timeout(800)
        d = json.loads(await pg.evaluate(f"JSON.stringify({DB}.rates)"))
        check('rates saved', d['24K'] == G24 and d['live']['auto'] and d['live']['gp'] == 22, (d['24K'], d['live']['gp']))
        # ---- daily auto-update runs when the saved day is old
        await pg.evaluate(f"(()=>{{const d={DB};d.rates.live.last='2026-01-01';d.rates['24K']=1;localStorage.setItem('tfdb4',JSON.stringify(d))}})()")
        await pg.evaluate("location.hash='#home'"); await pg.reload(); await pg.wait_for_timeout(4000)
        d = json.loads(await pg.evaluate(f"JSON.stringify({DB}.rates)"))
        check('auto-update refreshed rates on load', d['24K'] == G24 and d['live']['last'] != '2026-01-01', (d['24K'], d['live']['last']))
        # ---- service down: nothing breaks, rates kept
        await ctx.route('**/api.gold-api.com/**', lambda r: r.abort())
        await pg.evaluate("location.hash='#admin?v=pricing'"); await pg.wait_for_timeout(1800)
        await pg.click('[data-live]'); await pg.wait_for_timeout(1500)
        check('clear message when rate services are down', 'Could not reach' in await pg.inner_text('#toasts'))
        await ctx.unroute('**/api.gold-api.com/**')

        # ---- piece details in admin
        await pg.evaluate("location.hash='#admin?v=products'"); await pg.wait_for_timeout(1500)
        await pg.click('[data-edit="emerald-radiance-solitaire-ring"] >> nth=0'); await pg.wait_for_timeout(900)
        eb = await pg.inner_text('#edBody')
        check('design & assurance groups present', all(x.lower() in eb.lower() for x in ['Design & fit', 'Assurance & services', 'Jewellery type', 'HUID']))
        check('type and colour seeded from the catalogue', await pg.input_value('[data-p=type]') == 'Solitaire ring' and await pg.input_value('[data-p=colour]') == 'White')
        await pg.select_option('[data-p=gender]', 'Women'); await pg.select_option('[data-p=sizeLabel]', 'Ring size'); await pg.wait_for_timeout(400)
        await pg.fill('[data-p=sizes]', '10,12 , 14'); await pg.check('[data-p=bis]', force=True); await pg.fill('[data-p=huid]', 'ab12cd')
        await pg.fill('[data-p=returnDays]', '15'); await pg.check('[data-p=exchange]', force=True); await pg.fill('[data-p=gemShape]', 'Emerald cut'); await pg.wait_for_timeout(700)
        r = await pg.evaluate("document.querySelector('#edPv iframe').contentDocument.body.textContent")
        check('preview shows sizes and assurances before saving', 'Ring size' in r and 'BIS hallmarked' in r and '15-day returns' in r)
        await pg.click('#edSave'); await pg.wait_for_timeout(800)
        pc = json.loads(await pg.evaluate(f"JSON.stringify({DB}.products.find(p=>p.id==='emerald-radiance-solitaire-ring'))"))
        check('sizes tidied and HUID upper-cased', pc['sizes'] == '10, 12, 14' and pc['huid'] == 'AB12CD', (pc['sizes'], pc['huid']))

        # ---- piece page
        await pg.evaluate("location.hash='#product-emerald-radiance-solitaire-ring'"); await pg.wait_for_timeout(2800)
        check('three size chips', await pg.evaluate("document.querySelectorAll('#pdp .psize .chip').length") == 3)
        txt = await pg.inner_text('#pdp')
        check('specs list type, gender, HUID and gem shape', all(x in txt for x in ['Solitaire ring', 'Women', 'HUID AB12CD', 'Emerald cut', 'White']))
        check('assurances shown', all(x in txt for x in ['BIS hallmarked', '15-day returns', 'Lifetime exchange']))
        await pg.click('#addBtn'); await pg.wait_for_timeout(500)
        check('size required before adding', 'choose a ring size' in (await pg.inner_text('#toasts')).lower())
        await pg.click('#pdp [data-size="12"]'); await pg.wait_for_timeout(300)
        check('chosen size shown', 'Ring size: 12' in await pg.inner_text('#pdp .psize'))
        await pg.screenshot(path=D + 'pdp_sizes.png')
        await pg.click('#addBtn'); await pg.wait_for_timeout(800)
        bag = json.loads(await pg.evaluate("localStorage.getItem('tfs3')"))['bag']
        check('bag keeps the size', bag and bag[0].get('sz') == '12', bag)
        await pg.click('#bBtn'); await pg.wait_for_timeout(1000)
        check('bag row shows size', 'Ring size 12' in await pg.inner_text('#drawer'))
        await pg.click('#drawer [data-close] >> visible=true'); await pg.wait_for_timeout(700)

        # ---- filters
        await pg.evaluate("location.hash='#shop'"); await pg.wait_for_timeout(2500)
        f = await pg.evaluate("document.getElementById('flSide').textContent")
        check('gender and metal colour filters', 'Gender' in f and 'Metal colour' in f, f[:200])
        check('empty metal group hidden', 'Metal' not in f.replace('Metal colour', ''))
        await pg.evaluate("location.hash='#shop?gen=Women'"); await pg.wait_for_timeout(1800)
        check('gender filter narrows to one piece', await pg.evaluate("document.querySelectorAll('#shGrid .card').length") == 1)
        await pg.evaluate("location.hash='#shop?clr=White'"); await pg.wait_for_timeout(1800)
        check('white metal filter shows 8 pieces', await pg.evaluate("document.querySelectorAll('#shGrid .card').length") == 8)
        check('ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
