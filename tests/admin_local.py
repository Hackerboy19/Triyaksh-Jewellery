"""Every kind of admin edit shows on the storefront and survives a reload (browser-storage mode)."""
import asyncio, re
from h import *

def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
num = lambda t: int(re.sub(r'[^\d]', '', t))

async def go(pg, h, w=1300): await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(w)
async def crud(pg, view, tab, idx, fills):
    await go(pg, f'#admin?v={view}'); await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(500)
    await pg.click(f'[data-editc="{tab}|{idx}"]'); await pg.wait_for_timeout(500)
    for k, v in fills.items(): await pg.fill(f'#edBody [data-p="{k}"]', v)
    await pg.click('#edSave'); await pg.wait_for_timeout(500)

async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        await pg.goto(URL + '#admin'); await pg.wait_for_timeout(3000)
        # ---- edits
        await crud(pg, 'structure', 'collections', 0, {'blurb': 'Collection blurb edited in admin'})
        await crud(pg, 'structure', 'nav', 0, {'label': 'All Pieces'})
        await go(pg, '#admin?v=homepage'); await pg.click('.tabs2 [data-tab=sections]'); await pg.wait_for_timeout(500)
        await pg.click('[data-hedit] >> nth=1'); await pg.wait_for_timeout(500)
        await pg.fill('#edBody [data-p=title]', 'Section title edited in admin'); await pg.click('#edSave'); await pg.wait_for_timeout(500)
        await go(pg, '#admin?v=products')
        await pg.click('[data-edit="emerald-garden-chandelier-earrings"] >> nth=0'); await pg.wait_for_timeout(600)
        await pg.select_option('#ef-status', 'draft'); await pg.click('#edSave'); await pg.wait_for_timeout(500)
        await pg.click('[data-edit="golden-pebble-pendant"] >> nth=0'); await pg.wait_for_timeout(600)
        await pg.select_option('[data-p=metal]', 'Yellow Gold'); await pg.select_option('[data-p=purity]', '22K')
        await pg.uncheck('[data-p=por]', force=True); await pg.wait_for_timeout(300)
        for k, v in [('net', '5'), ('gross', '5.4'), ('making', '10'), ('stone', '0'), ('fixed', '0'), ('desc', 'Description edited in admin.')]: await pg.fill(f'[data-p={k}]', v)
        await pg.click('#edSave'); await pg.wait_for_timeout(500)
        await go(pg, '#admin?v=pricing'); await pg.click('.tabs2 [data-tab=rates]'); await pg.wait_for_timeout(600)
        await pg.fill('[data-p="r.22K"]', '15000'); await pg.fill('[data-p=gst]', '3'); await pg.click('[data-save]'); await pg.wait_for_timeout(500)
        await go(pg, '#admin?v=settings'); await pg.click('.tabs2 [data-tab=delivery]'); await pg.wait_for_timeout(600)
        await pg.click('[data-addr]'); await pg.wait_for_timeout(300)
        await pg.fill('[data-p="rules.0.p"]', '302'); await pg.fill('[data-p="rules.0.days"]', 'Same-day delivery in Jaipur'); await pg.click('[data-save]'); await pg.wait_for_timeout(500)
        await go(pg, '#admin?v=content'); await pg.click('.tabs2 [data-tab=story]'); await pg.wait_for_timeout(500)
        await pg.click('[data-edstory]'); await pg.wait_for_timeout(600)
        await pg.fill('#edBody [data-p="chapters.0.title"]', 'Chapter edited in admin'); await pg.click('#edSave'); await pg.wait_for_timeout(500)
        await go(pg, '#admin?v=media'); await pg.set_input_files('#mFile', str(HERE / 'fixtures' / sorted(os.listdir(HERE / 'fixtures'))[0])); await pg.wait_for_timeout(1500)
        n_media = await pg.evaluate("JSON.parse(localStorage.getItem('tfdb4')).media.length")
        check('image uploaded to the media library', n_media >= 1, n_media)

        async def verify(when):
            await go(pg, '#collections', 2200)
            check(f'{when}: collection blurb', 'Collection blurb edited in admin' in await pg.evaluate("document.getElementById('colBody')?.textContent||document.body.textContent"))
            check(f'{when}: menu label', 'All Pieces' in await pg.inner_text('#navrow'))
            await go(pg, '#home', 2500)
            check(f'{when}: homepage section title', 'Section title edited in admin' in await pg.evaluate("document.getElementById('homeBody').textContent"))
            await go(pg, '#shop', 2200); await pg.click('[data-more]'); await pg.wait_for_timeout(700)
            names = await pg.evaluate("[...document.querySelectorAll('#shGrid .card')].map(x=>x.textContent)")
            check(f'{when}: draft piece hidden from the shop', len(names) == 19 and not any('Chandelier' in x for x in names), len(names))
            await go(pg, '#product-golden-pebble-pendant', 2500)
            price = num(await pg.inner_text('#pdp .pp b')); want = round(5 * 15000 * 1.10 * 1.03)
            check(f'{when}: weight price uses the new 22K rate', abs(price - want) <= 1, (price, want))
            check(f'{when}: description', 'Description edited in admin.' in await pg.inner_text('#pdp'))
            await pg.fill('#pinIn', '302001'); await pg.click('#pinBtn'); await pg.wait_for_timeout(500)
            check(f'{when}: delivery rule in PIN check', 'Same-day delivery in Jaipur' in await pg.inner_text('#pinRes'))
            await go(pg, '#story', 2200)
            check(f'{when}: story chapter', 'Chapter edited in admin' in await pg.evaluate("document.getElementById('storyBody').textContent"))
        await verify('after editing')
        await pg.reload(); await pg.wait_for_timeout(3000)
        await verify('after reload')
        check('ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
