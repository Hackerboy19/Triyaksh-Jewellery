import asyncio,sys
from h import *
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'desk'
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,mode)
        await pg.goto(URL+'#admin'); await pg.wait_for_timeout(3500)
        print('admin visible:',await pg.evaluate("!document.getElementById('adm').hidden"),'body.is-admin',await pg.evaluate("document.body.classList.contains('is-admin')"))
        print('hash',await pg.evaluate("location.hash"),'kpis',await pg.evaluate("document.querySelectorAll('.kpi').length"))
        await pg.screenshot(path=D+f'{mode}_a_over.png')
        for v in ['orders','customers','enquiries','products','inventory','pricing','structure','homepage','content','media','settings']:
            await pg.click(f'#aNav [data-v={v}]'); await pg.wait_for_timeout(700)
            n=await pg.evaluate("document.querySelector('#aPane').innerText.length")
            ov=await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
            print(v,'title:',await pg.inner_text('#aTitle'),'len',n,'ovx',ov)
            await pg.screenshot(path=D+f'{mode}_a_{v}.png')
        # products: add
        await pg.click('#aNav [data-v=products]'); await pg.wait_for_timeout(600)
        await pg.click('#aTopAct [data-new]'); await pg.wait_for_timeout(1000)
        print('drawer open:',await pg.evaluate("document.getElementById('eDrawer').classList.contains('open')"))
        await pg.click('#edSave'); await pg.wait_for_timeout(500)
        print('required err count:',await pg.evaluate("document.querySelectorAll('#edBody .f.bad').length"))
        await pg.fill('#ef-name','Test Sapphire Ring'); await pg.fill('#ef-sub','Platinum ring, sapphire')
        await pg.fill('#ef-net','4.5'); await pg.fill('#ef-making','15'); await pg.fill('#ef-stone','50000'); await pg.fill('#ef-stock','3')
        await pg.select_option('#ef-cat','rings'); await pg.select_option('#ef-status','live')
        await pg.fill('#ef-desc','A sample piece.')
        print('calc preview:',(await pg.inner_text('#calcBox')).replace('\n',' | '))
        # image upload
        async with pg.expect_file_chooser() as fc:
            await pg.click('#edBody [data-upb]')
        f=await fc.value; await f.set_files(FIX+'up.jpg'); await pg.wait_for_timeout(1500)
        print('img src field:',await pg.input_value('#edBody [data-iv$=".src"]'))
        await pg.screenshot(path=D+f'{mode}_a_form.png')
        await pg.click('#edSave'); await pg.wait_for_timeout(1200)
        print('products rows:',await pg.evaluate("document.querySelectorAll('#pTbl tbody tr').length"),'drawer closed:',not await pg.evaluate("document.getElementById('eDrawer').classList.contains('open')"))
        print('db has new:',await pg.evaluate("DB.products.some(p=>p.name==='Test Sapphire Ring')") if False else 'n/a')
        # storefront shows it
        await pg.evaluate("location.hash='#shop?cat=rings'"); await pg.wait_for_timeout(2800)
        print('shop rings names:',await pg.evaluate("[...document.querySelectorAll('#shGrid .card-name')].map(c=>c.innerText)"))
        print('prices:',await pg.evaluate("[...document.querySelectorAll('#shGrid .card-price')].map(c=>c.innerText)"))
        # back to admin; edit & delete
        await pg.evaluate("location.hash='#admin?v=products'"); await pg.wait_for_timeout(2800)
        await pg.fill('#pQ','Sapphire'); await pg.wait_for_timeout(400)
        print('filtered rows',await pg.evaluate("document.querySelectorAll('#pTbl tbody tr').length"))
        await pg.click('#pTbl [data-edit] >> nth=0'); await pg.wait_for_timeout(900)
        await pg.fill('#ef-disc','10'); await pg.wait_for_timeout(300)
        print('calc after disc:',(await pg.inner_text('#calcBox')).replace('\n',' | ')[-120:])
        await pg.click('#edSave'); await pg.wait_for_timeout(900)
        await pg.click('#pTbl [data-delp] >> nth=0'); await pg.wait_for_timeout(700)
        await pg.click('#cfOk'); await pg.wait_for_timeout(900)
        print('rows after delete (filter kept):',await pg.evaluate("document.querySelectorAll('#pTbl tbody tr').length"),await pg.inner_text('#pTbl'))
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
