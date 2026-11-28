import asyncio,sys
from h import *
PAGES=['home','shop','shop?cat=earrings','product-emerald-elegance-drop-earrings','collections','story','craft','lookbook','stores','contact','help?tab=faq','help?tab=shipping','help?tab=care','checkout','account','admin?v=overview','admin?v=products','admin?v=orders','admin?v=pricing','admin?v=homepage','admin?v=settings','system']
async def main():
    async with async_playwright() as p:
        for w in [390,360,320]:
            b=await launch(p)
            ctx=await b.new_context(viewport={'width':w,'height':760},device_scale_factor=1,is_mobile=True,has_touch=True)
            await ctx.route('**/*',route)
            pg=await ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
            pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' and 'net::' not in m.text else None)
            await pg.goto(URL+'#home'); await pg.wait_for_timeout(5200)
            bad=[]
            for h in PAGES:
                await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(2300)
                ov=await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                if ov>0:
                    culprit=await pg.evaluate("[...document.querySelectorAll('[data-page]:not([hidden]) *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,40)+':'+Math.round(e.getBoundingClientRect().right))")
                    bad.append((h,ov,culprit))
                if w==390: await pg.screenshot(path=D+'mob_'+h.replace('?','_').replace('=','').replace('&','_')+'.png')
            print(w,'overflow pages:',bad,'ERRS',errs)
            await b.close()
asyncio.run(main())
