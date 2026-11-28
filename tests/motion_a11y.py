import asyncio
from h import *
async def main():
    async with async_playwright() as p:
        # reduced motion, desktop
        b,ctx,pg,errs=await new(p,'desk',reduced=True)
        await pg.goto(URL+'#home'); await pg.wait_for_timeout(2500)
        H=await pg.evaluate("document.documentElement.scrollHeight")
        for y in range(0,H,500):
            await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(600)
        hid=await pg.evaluate("""[...document.querySelectorAll('main *, section *')].filter(e=>{const c=getComputedStyle(e);const r=e.getBoundingClientRect();return r.width>40&&r.height>10&&parseFloat(c.opacity)<0.05&&c.visibility!=='hidden'&&c.display!=='none'&&!e.closest('[hidden],.ov,.mega,#menu,#fDrawer,.dr,.sr')}).slice(0,8).map(e=>e.tagName+'.'+String(e.className).slice(0,30))""")
        print('reduced: near-invisible elements',hid,'height',H)
        await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=D+'rm_home.png')
        for h in ['lookbook','collections','story']:
            await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(1800)
            H=await pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0,H,500):
                await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(80)
            vis=await pg.evaluate("[...document.querySelectorAll('[data-page]:not([hidden]) .rv, [data-page]:not([hidden]) [data-r]')].filter(e=>parseFloat(getComputedStyle(e).opacity)<0.5).length")
            print('reduced',h,'height',H,'dim reveal els',vis)
        print('reduced ERRS',errs)
        await b.close()
        # desktop lookbook pin
        b,ctx,pg,errs=await new(p,'desk')
        await pg.goto(URL+'#lookbook'); await pg.wait_for_timeout(3500)
        H=await pg.evaluate("document.documentElement.scrollHeight")
        print('lookbook height',H)
        n=0
        for f in [0.0,0.15,0.3,0.45,0.6,0.8]:
            await pg.evaluate(f"scrollTo(0,{int(H*f)})"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=D+f'lb_{n}.png'); n+=1
        print('lookbook ERRS',errs)
        await b.close()
        # keyboard
        b,ctx,pg,errs=await new(p,'desk')
        await pg.goto(URL+'#home'); await pg.wait_for_timeout(4500)
        seq=[]
        for i in range(14):
            await pg.keyboard.press('Tab')
            seq.append(await pg.evaluate("(()=>{const a=document.activeElement;const cs=getComputedStyle(a);return (a.id||a.tagName+'.'+String(a.className).slice(0,16)||'')+' '+(a.getAttribute('aria-label')||a.textContent||'').trim().slice(0,18)+' | outline:'+cs.outlineStyle+' '+cs.outlineWidth})()"))
        print('\n'.join(seq))
        await pg.keyboard.press('Escape')
        await pg.click('#sPill'); await pg.wait_for_timeout(900)
        print('search open focus:',await pg.evaluate("document.activeElement.id||document.activeElement.tagName"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        print('after Esc overlay open?',await pg.evaluate("!!document.querySelector('.ov.on, .search.on, #search.on')"),' focus back:',await pg.evaluate("document.activeElement.id||document.activeElement.tagName"))
        print('kb ERRS',errs)
        await b.close()
asyncio.run(main())
