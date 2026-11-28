import asyncio,sys
from h import *
async def main():
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,sys.argv[1] if len(sys.argv)>1 else 'desk')
        await pg.goto(URL); await pg.wait_for_timeout(5500)
        print('cur page:',await pg.evaluate("[...document.querySelectorAll('[data-page]')].filter(s=>!s.hidden).map(s=>s.dataset.page)"))
        print('home sections:',await pg.evaluate("document.querySelectorAll('#homeBody > *').length"))
        print('slides:',await pg.evaluate("document.querySelectorAll('.hs-slide').length"))
        await pg.screenshot(path=D+'home_top.png')
        print('overflowX:',await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
