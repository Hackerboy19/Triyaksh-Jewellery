"""Every admin edit form shows a live storefront preview that follows unsaved changes."""
import asyncio
from h import *

def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)

PV = "(()=>{const f=document.querySelector('%s iframe');if(!f||!f.contentDocument||!f.contentDocument.body)return null;const d=f.contentDocument;return {txt:d.body.textContent.replace(/\s+/g,' ').slice(0,6000),h:f.getBoundingClientRect().height,ph:d.querySelectorAll('.ph.loaded').length}})()"

async def pv(pg, host='#edPv', wait=900):
    await pg.wait_for_timeout(wait)
    return await pg.evaluate(PV % host)

async def view(pg, v, tab=None):
    await pg.evaluate(f"location.hash='#admin?v={v}'"); await pg.wait_for_timeout(1300)
    if tab: await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(700)

async def close(pg):
    await pg.click('#eDrawer [data-close]'); await pg.wait_for_timeout(700)

async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await new(p, 'desk')
        await pg.goto(URL + '#admin'); await pg.wait_for_timeout(3000)

        # ---- piece editor: card + piece page, follows typing
        await view(pg, 'products')
        await pg.click('[data-edit] >> nth=0'); await pg.wait_for_timeout(900)
        check('drawer widens for preview', await pg.evaluate("document.getElementById('eDrawer').classList.contains('pv-on')"))
        r = await pv(pg)
        check('piece preview shows card and page', r and 'Shop card' in r['txt'] and 'Piece page' in r['txt'] and r['ph'] >= 2, r and r['txt'][:80])
        await pg.fill('#ef-name', 'Preview Test Ring'); await pg.wait_for_timeout(100)
        r = await pv(pg, wait=600)
        check('piece preview follows the name as you type', r['txt'].count('Preview Test Ring') >= 2)
        await pg.select_option('#ef-status', 'draft')
        r = await pv(pg, wait=600)
        check('draft status is flagged', 'Draft' in await pg.inner_text('#edPv [data-pvnote]'))
        await pg.screenshot(path=D + 'pv_piece.png')
        await pg.click('#edPv [data-pvd=mob]'); await pg.wait_for_timeout(1200)
        w = await pg.evaluate("document.querySelector('#edPv iframe').style.width")
        check('phone view renders at 390px', w == '390px', w)
        await pg.screenshot(path=D + 'pv_piece_mob.png')
        await pg.click('#edPv [data-pvd=desk]'); await pg.wait_for_timeout(900)
        await close(pg)
        check('nothing saved on cancel', 'Preview Test Ring' not in await pg.evaluate("localStorage.getItem('tfdb4')||''"))

        # ---- every CRUD editor (first item) shows a preview
        crud = [('homepage', 'banners', 'Grace'), ('homepage', 'campaigns', 'Emerald'), ('homepage', 'trust', 'Natural'), ('homepage', 'gallery', ''),
                ('structure', 'cats', 'Earrings'), ('structure', 'occasions', 'Wedding'), ('structure', 'collections', 'Emerald'), ('structure', 'bands', 'lakh'), ('structure', 'nav', 'Earrings'),
                ('content', 'stores', 'Jaipur'), ('content', 'faqs', 'price'), ('content', 'guides', 'Gold'), ('pricing', 'offers', 'WELCOME5')]
        for v, tab, want in crud:
            await view(pg, v, tab)
            await pg.click('[data-editc] >> nth=0'); await pg.wait_for_timeout(500)
            r = await pv(pg, wait=1200)
            check(f'{v}/{tab} preview drawn', r and r['h'] > 60 and (want.lower() in r['txt'].lower()), r and (r['h'], r['txt'][:70].replace('\n', ' ')))
            if tab == 'banners':
                await pg.fill('[data-p=eyebrow]', 'Live eyebrow check'); r = await pv(pg, wait=700)
                check('banner preview follows edits', 'LIVE EYEBROW CHECK' in r['txt'].upper())
                await pg.screenshot(path=D + 'pv_banner.png')
            if tab == 'offers':
                await pg.screenshot(path=D + 'pv_offer.png')
            await close(pg)

        # ---- add-new also previews
        await view(pg, 'structure', 'cats'); await pg.click('[data-add=cats]'); await pg.wait_for_timeout(500)
        await pg.fill('[data-p=name]', 'Anklets'); r = await pv(pg, wait=900)
        check('new category appears in preview', 'Anklets' in r['txt'])
        await close(pg)

        # ---- homepage section, story, craft
        await view(pg, 'homepage', 'sections'); await pg.click('[data-hedit] >> nth=1'); r = await pv(pg, wait=1200)
        check('homepage section preview', r and r['h'] > 100, r and r['txt'][:60])
        await close(pg)
        for tab, want in [('story', 'meaning'), ('craft', 'Selection')]:
            await view(pg, 'content', tab); await pg.click('[data-edstory]'); r = await pv(pg, wait=1300)
            check(f'{tab} page preview', r and want.lower() in r['txt'].lower(), r and r['txt'][:60])
            if tab == 'story': await pg.screenshot(path=D + 'pv_story.png')
            await close(pg)

        # ---- customers and orders
        await view(pg, 'customers'); await pg.click('[data-cust] >> nth=0'); r = await pv(pg)
        check('customer preview', r and 'Delivering to' in r['txt'])
        await close(pg)
        await view(pg, 'orders'); await pg.click('[data-order] >> nth=0'); r = await pv(pg, wait=1200)
        check('order preview shows the customer order page', r and 'Thank you' in r['txt'] and 'Order progress' not in r['txt'][:0], r and r['txt'][:60])
        await close(pg)
        check('order preview leaves the shop order page untouched', await pg.evaluate("document.getElementById('okBody').innerHTML") == '')

        # ---- inline forms: announcement, philosophy, site, delivery, rates
        inl = [('content', 'announce', 'Prototype'), ('content', 'philosophy', 'personal'), ('settings', 'site', 'Jaipur'), ('settings', 'delivery', '302001'), ('pricing', 'rates', 'Indicative')]
        for v, tab, want in inl:
            await view(pg, v, tab); r = await pv(pg, '#aPane', 1400)
            check(f'{v}/{tab} inline preview', r and want.lower() in r['txt'].lower(), r and r['txt'][:70].replace('\n', ' '))
            if tab == 'announce':
                await pg.fill('[data-p=text]', 'Wedding season appointments open'); r = await pv(pg, '#aPane', 700)
                check('announcement preview follows typing', 'Wedding season appointments open' in r['txt'])
                await pg.screenshot(path=D + 'pv_announce.png')
            if tab == 'site': await pg.screenshot(path=D + 'pv_site.png')
            if tab == 'delivery':
                await pg.click('[data-addr]'); await pg.wait_for_timeout(300)
                await pg.fill('[data-p="rules.0.p"]', '302'); await pg.fill('[data-p="rules.0.days"]', 'Same day in Jaipur')
                r = await pv(pg, '#aPane', 900)
                check('delivery rule shows in PIN results', 'Same day in Jaipur' in r['txt'])
        check('ERRS none', errs == [], errs)
        await b.close()

        # ---- phone-sized admin: preview stacks above the form
        b, ctx, pg, errs = await new(p, 'mob')
        await pg.goto(URL + '#admin?v=products'); await pg.wait_for_timeout(3200)
        await pg.click('[data-edit] >> nth=0'); await pg.wait_for_timeout(1300)
        box = await pg.evaluate("(()=>{const a=document.getElementById('edPv').getBoundingClientRect(),b=document.getElementById('edBody').getBoundingClientRect();return [Math.round(a.top),Math.round(b.top),Math.round(a.width)]})()")
        check('preview sits above the form on phones', box[0] < box[1] and box[2] > 300, box)
        check('no horizontal overflow', await pg.evaluate("document.documentElement.scrollWidth-innerWidth") == 0)
        await pg.screenshot(path=D + 'pv_mob_drawer.png')
        check('mobile ERRS none', errs == [], errs)
        await b.close()
asyncio.run(main())
