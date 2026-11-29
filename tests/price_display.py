"""Admin › Pricing › Price display: hide every price, custom label, price breakup and struck-through
original price switches, show or hide the price of one piece, and the admin still seeing prices."""
import asyncio
from h import *
RING = 'emerald-radiance-solitaire-ring'
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
async def tab(pg):
    await pg.evaluate("location.hash='#admin?v=pricing'"); await pg.wait_for_timeout(900)
    await pg.click('.tabs2 [data-tab=display]'); await pg.wait_for_timeout(600)
async def shop(pg, h):
    await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(1600)
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        await pg.goto(URL + f'#product-{RING}'); await pg.wait_for_timeout(2500)
        check('prices shown by default', '₹1,28,164' in await pg.inner_text('#pdp') and await pg.locator('#addBtn').count() == 1)
        await tab(pg)
        check('Price display tab lists every piece', await pg.locator('#pdTbl [data-showp]').count() >= 19)
        await pg.select_option('[data-p=prices]', 'hide'); await pg.fill('[data-p=label]', 'Enquire for price'); await pg.click('#pdCfg [data-save]'); await pg.wait_for_timeout(600)
        check('admin still sees every price', '₹1,28,164' in await pg.inner_text('#pdTbl'))
        await shop(pg, f'#product-{RING}')
        t = await pg.inner_text('#pdp')
        check('hidden: label and enquiry instead of price and Add to bag', 'Enquire for price' in t and '₹1,28,164' not in t and await pg.locator('#addBtn').count() == 0 and await pg.locator('#pdp [data-wa]').count() >= 1, t[:300])
        await shop(pg, '#shop')
        g = await pg.inner_text('#grid') if await pg.locator('#grid').count() else await pg.inner_text('main')
        check('hidden: no prices on shop cards', 'Enquire for price' in g and '₹1,28,164' not in g)
        await pg.click('#ccBtn'); await pg.wait_for_timeout(600); await pg.fill('#ccIn', 'emerald ring'); await pg.press('#ccIn', 'Enter'); await pg.wait_for_timeout(1800)
        cl = await pg.inner_text('#ccLog'); check('hidden: the concierge shows no prices either', '₹1,28,164' not in cl and 'Enquire for price' in cl, cl[-500:])
        await pg.click('#ccMin'); await pg.wait_for_timeout(400)
        await tab(pg); await pg.click('[data-allp="1"]'); await pg.wait_for_timeout(500)
        await pg.uncheck(f'[data-showp="{RING}"]', force=True); await pg.wait_for_timeout(400)
        await pg.uncheck('[data-p=breakup]', force=True); await pg.click('#pdCfg [data-save]'); await pg.wait_for_timeout(500)
        await shop(pg, f'#product-{RING}')
        check('one piece hidden while others show', 'Enquire for price' in await pg.inner_text('#pdp'))
        await shop(pg, '#product-emerald-cascade-pendant-necklace')
        check('other pieces priced, breakup switched off', '₹' in await pg.inner_text('#pdp .pp') and await pg.locator('#pbkB').count() == 0)
        await tab(pg); await pg.check(f'[data-showp="{RING}"]', force=True); await pg.wait_for_timeout(400)
        await shop(pg, f'#product-{RING}')
        check('price shown again for the piece', '₹1,28,164' in await pg.inner_text('#pdp') and await pg.locator('#addBtn').count() == 1)
        await pg.reload(); await pg.wait_for_timeout(2500)
        check('settings kept after reload', await pg.locator('#pbkB').count() == 0 and '₹1,28,164' in await pg.inner_text('#pdp'))
        check('ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
