import asyncio,sys
from h import *
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'desk'
    async with async_playwright() as p:
        b,ctx,pg,errs=await new(p,mode)
        q=lambda e: pg.evaluate("(()=>{const DB=JSON.parse(localStorage.getItem('tfdb3'));return "+e+"})()")
        async def go(v,tab=None):
            await pg.evaluate(f"location.hash='#admin?v={v}'"); await pg.wait_for_timeout(2600 if True else 0)
            if tab: await pg.click(f'.tabs2 [data-tab={tab}]'); await pg.wait_for_timeout(500)
        await pg.goto(URL+'#admin?v=orders'); await pg.wait_for_timeout(3500)
        # orders: open TF-1004, advance
        await pg.click('[data-order] >> nth=0'); await pg.wait_for_timeout(900)
        print('order drawer:',(await pg.inner_text('#edT')),'|',(await pg.inner_text('#edBody'))[:120].replace('\n',' '))
        await pg.click('#osAdv'); await pg.wait_for_timeout(900)
        print('rows status col:',await pg.evaluate("[...document.querySelectorAll('#oTbl tbody tr')].map(r=>r.children[0].innerText.split(' ')[0]+':'+r.children[4].innerText)"))
        # filter by status
        await pg.select_option('#oS','delivered'); await pg.wait_for_timeout(400)
        print('delivered rows',await pg.evaluate("document.querySelectorAll('#oTbl tbody tr').length"))
        # cancel order restores stock? (sample orders skip)
        # pricing: change rate
        await go('pricing')
        await pg.fill('#ef-r-18K','11000'); await pg.click('[data-save]'); await pg.wait_for_timeout(800)
        print('rate in DB:',await q("DB.rates['18K']"))
        # bulk
        await pg.click('.tabs2 [data-tab=bulk]'); await pg.wait_for_timeout(400)
        await pg.select_option('#bkF','disc'); await pg.fill('#bkV','10'); await pg.click('#bkGo'); await pg.wait_for_timeout(600); await pg.click('#cfOk'); await pg.wait_for_timeout(600)
        print('disc applied:',await q("DB.products.map(p=>p.disc)"))
        # offers
        await pg.click('.tabs2 [data-tab=offers]'); await pg.wait_for_timeout(500)
        await pg.click('[data-add=offers]'); await pg.wait_for_timeout(800)
        await pg.fill('#ef-code','diwali7'); await pg.fill('#ef-label','7% off'); await pg.fill('#ef-value','7'); await pg.click('#edSave'); await pg.wait_for_timeout(800)
        print('offers:',await q("DB.offers.map(o=>o.code+':'+o.active)"))
        # homepage reorder + hide
        await go('homepage')
        await pg.click('[data-hmv="1|-1"]'); await pg.wait_for_timeout(400)
        await pg.click('label:has([data-hvis="4"]) span'); await pg.wait_for_timeout(300)
        print('home order:',await q("DB.home.map(s=>s.id+(s.visible?'':'(off)'))"))
        # banner edit title
        await pg.click('.tabs2 [data-tab=banners]'); await pg.wait_for_timeout(400)
        await pg.click('[data-editc="banners|0"]'); await pg.wait_for_timeout(900)
        await pg.fill('#ef-title','Edited <em>headline</em>.'); await pg.click('#edSave'); await pg.wait_for_timeout(700)
        # settings: whatsapp
        await go('settings')
        await pg.fill('#ef-whatsapp','919812345678'); await pg.fill('#ef-phone','+91 98123 45678'); await pg.click('[data-save]'); await pg.wait_for_timeout(600)
        # structure: add price band, category guard
        await go('structure','cats')
        await pg.click('[data-delc="cats|0"]'); await pg.wait_for_timeout(500)
        print('toast after deleting used category:',await pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.innerText).join('|')"))
        # now storefront checks
        await pg.evaluate("location.hash='#home'"); await pg.wait_for_timeout(5000)
        print('hero title:',await pg.evaluate("document.querySelector('.hs-slide .hs-t').innerText"))
        print('home sections order:',await pg.evaluate("[...document.querySelectorAll('#homeBody > section, #homeBody > *')].map(e=>e.id||e.className.split(' ')[0]).slice(0,8)"))
        await pg.evaluate("location.hash='#contact'"); await pg.wait_for_timeout(2500)
        print('wa href:',await pg.evaluate("document.querySelector('#contactBody [data-wa]').href"))
        print('phone shown:',await pg.evaluate("document.getElementById('contactBody').innerText.includes('98123 45678')"))
        await pg.evaluate("location.hash='#shop'"); await pg.wait_for_timeout(2500)
        print('prices now:',await pg.evaluate("[...document.querySelectorAll('#shGrid .card-price')].map(c=>c.innerText)"))
        # contact form → enquiry
        await pg.evaluate("location.hash='#contact'"); await pg.wait_for_timeout(2500)
        await pg.fill('#cn','Zed'); await pg.fill('#ce','zed@example.com'); await pg.fill('#cm','Do you resize rings?'); await pg.click('#ctForm button[type=submit]'); await pg.wait_for_timeout(600)
        print('enquiries:',await q("DB.enquiries.length"),await q("DB.enquiries[0].name+': '+DB.enquiries[0].msg"))
        # appointment
        await pg.evaluate("location.hash='#stores'"); await pg.wait_for_timeout(2500)
        await pg.click('#stD [data-appt]'); await pg.wait_for_timeout(900)
        await pg.fill('#apN','Zed'); await pg.fill('#apP','9812345678'); await pg.fill('#apD','2027-01-15'); await pg.click('#apForm button[type=submit]'); await pg.wait_for_timeout(700)
        print('appointments:',await q("DB.appointments.length"),await pg.inner_text('#apOkT'))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        # back to admin enquiries
        await go('enquiries')
        print('enq rows',await pg.evaluate("document.querySelectorAll('#aPane tbody tr').length"))
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
