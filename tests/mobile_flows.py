import asyncio,sys
from h import *
async def main():
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,'mob')
        await pg.goto(URL+'#home'); await pg.wait_for_timeout(5200)
        await pg.screenshot(path=D+'mob_ann.png',clip={'x':0,'y':0,'width':390,'height':260})
        # menu
        await pg.tap('#mbtn'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=D+'mob_menu.png')
        await pg.tap('#menuNav a >> nth=3'); await pg.wait_for_timeout(3000)
        print('after menu tap hash',await pg.evaluate("location.hash"),'menu closed',not await pg.evaluate("document.getElementById('menu').style.display!=='none' && document.getElementById('menu').style.display!==''"))
        # filters drawer
        await pg.evaluate("location.hash='#shop'"); await pg.wait_for_timeout(2500)
        await pg.tap('#fOpen'); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=D+'mob_filters.png')
        await pg.tap('#fBody .opt >> nth=1'); await pg.wait_for_timeout(600)
        print('apply label:',await pg.inner_text('#fApply'))
        await pg.tap('#fApply'); await pg.wait_for_timeout(1200)
        print('hash',await pg.evaluate("location.hash"),'cards',await pg.evaluate("document.querySelectorAll('#shGrid .card').length"))
        # PDP sticky buy
        await pg.evaluate("location.hash='#product-emerald-radiance-solitaire-ring'"); await pg.wait_for_timeout(3000)
        await pg.evaluate("scrollTo(0,900)"); await pg.wait_for_timeout(900)
        print('sticky on:',await pg.evaluate("document.getElementById('stickyBuy')&&document.getElementById('stickyBuy').classList.contains('on')"))
        await pg.screenshot(path=D+'mob_pdp_scroll.png')
        await pg.tap('#stkAdd'); await pg.wait_for_timeout(1000)
        print('bag badge',await pg.inner_text('#bBdg'))
        await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(800); await pg.tap('#bBtn'); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=D+'mob_bag.png')
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
