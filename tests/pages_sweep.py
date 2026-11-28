import asyncio,sys
from h import *
async def main():
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,'desk')
        await pg.goto(URL); await pg.wait_for_timeout(5200)
        # mega
        await pg.hover('#navrow a[data-nav=rings]'); await pg.wait_for_timeout(700)
        print('mega open:',await pg.evaluate("document.getElementById('mega').classList.contains('open')"),'links',await pg.evaluate("document.querySelectorAll('#megaIn a').length"))
        await pg.screenshot(path=D+'mega.png')
        await pg.mouse.move(700,700); await pg.wait_for_timeout(600)
        # search
        await pg.click('#sPill'); await pg.wait_for_timeout(600)
        await pg.fill('#sInput','ruby'); await pg.wait_for_timeout(400)
        print('search results:',await pg.evaluate("document.querySelectorAll('#sRes a[data-pid]').length"),await pg.inner_text('#sLbl'))
        await pg.screenshot(path=D+'search.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        # pages
        for h in ['shop','shop?cat=earrings','shop?occ=wedding&sort=asc','collections','story','craft','lookbook','stores','contact','help?tab=faq','help?tab=shipping','help?tab=care','checkout','account','product-emerald-elegance-drop-earrings','product-nope']:
            await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(2600)
            info=await pg.evaluate("(()=>{const s=[...document.querySelectorAll('[data-page]')].find(s=>!s.hidden);return {p:s&&s.dataset.page,h:s?Math.round(s.getBoundingClientRect().height):0,ovx:document.documentElement.scrollWidth-innerWidth,cards:document.querySelectorAll('[data-page]:not([hidden]) .card').length,t:document.title}})()")
            print(h,info)
            await pg.screenshot(path=D+'pg_'+h.replace('?','_').replace('=','').replace('&','_').replace('/','')+'.png')
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
