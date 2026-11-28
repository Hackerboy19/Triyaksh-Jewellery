import asyncio
from h import *
async def main():
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,'mob')
        await pg.goto(URL+'#product-emerald-radiance-solitaire-ring'); await pg.wait_for_timeout(3500)
        await pg.evaluate('scrollTo(0,900)'); await pg.wait_for_timeout(900); await pg.tap('#stkAdd'); await pg.wait_for_timeout(900)
        await pg.evaluate("location.hash='#checkout'"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path=D+'mob_co1.png')
        # submit empty -> errors
        await pg.tap('#coForm button[type=submit]'); await pg.wait_for_timeout(600)
        print('errors shown:',await pg.evaluate("document.querySelectorAll('#coForm .f.bad').length"))
        for i,v in [('coE','a@b.in'),('coP','9876543210'),('coN','Test Buyer'),('coA','12 Test Road'),('coC','Jaipur'),('coS','Rajasthan'),('coZ','302001')]:
            await pg.fill('#'+i,v)
        await pg.tap('#coForm button[type=submit]'); await pg.wait_for_timeout(3000)
        print('hash',await pg.evaluate("location.hash"))
        await pg.screenshot(path=D+'mob_order.png')
        # overflow check
        print('overflow',await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
        # admin on mobile
        for v in ['overview','products','orders','homepage']:
            await pg.evaluate(f"location.hash='#admin?v={v}'"); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=D+f'mob_adm_{v}.png')
            print(v,'overflow',await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
        await pg.evaluate("location.hash='#admin?v=orders'"); await pg.wait_for_timeout(2200)
        await pg.tap('[data-order] >> nth=0'); await pg.wait_for_timeout(1100)
        await pg.screenshot(path=D+'mob_adm_order.png')
        await pg.tap('[data-close]:visible >> nth=0'); await pg.wait_for_timeout(700)
        await pg.evaluate("location.hash='#admin?v=products'"); await pg.wait_for_timeout(2200)
        await pg.tap('[data-edit] >> nth=0'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=D+'mob_adm_prod.png')
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
