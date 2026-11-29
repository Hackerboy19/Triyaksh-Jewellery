"""Team on WhatsApp: team set up in the admin, alerts for new orders and enquiries, the webhook
check and signature, team commands (orders, details, confirm, dispatch, paid, stock, sales), a view-only
member refused, team chat between members and from the admin, customer messages kept as enquiries.
Runs the real /api functions on dev_server.js "full" mode (stand-ins for Upstash and the WhatsApp Cloud API)."""
import asyncio, json, subprocess, time, urllib.request, hmac, hashlib
from h import *
PORT = 8768
BASE = f'http://127.0.0.1:{PORT}/'
MEERA, ARJUN, CUST = '919876500001', '919876500002', '919999911111'
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (' ' + str(extra) if extra != '' else ''))
    if not ok: raise SystemExit(label)
def get(path): return json.loads(urllib.request.urlopen(BASE + path).read())
def dump(): return get('__dump')
def hlist(d, k): return [json.loads(v) for v in (d.get('tf:k:' + k) or {}).values()]
def wa(): return get('__wamsgs')
def sent_to(num, since=0): return [m['text']['body'] if m.get('type') == 'text' else json.dumps(m) for m in wa()[since:] if m['to'] == num]
mid = [0]
def hook(frm, text, name='Team', sign=True, msg_id=None):
    mid[0] += 1
    body = json.dumps({'object': 'whatsapp_business_account', 'entry': [{'changes': [{'value': {'contacts': [{'wa_id': frm, 'profile': {'name': name}}], 'messages': [{'from': frm, 'id': msg_id or f'wamid.T{mid[0]}', 'type': 'text', 'text': {'body': text}}]}}]}]}).encode()
    sig = 'sha256=' + hmac.new(b'app-secret' if sign else b'wrong', body, hashlib.sha256).hexdigest()
    req = urllib.request.Request(BASE + 'api/whatsapp', data=body, headers={'content-type': 'application/json', 'x-hub-signature-256': sig}, method='POST')
    try: return urllib.request.urlopen(req).status
    except urllib.error.HTTPError as e: return e.code
def ask(frm, text):
    n = len(wa()); hook(frm, text); return '\n'.join(sent_to(frm, n))
async def saved(pg):
    await pg.wait_for_timeout(700); await pg.wait_for_function("document.querySelector('#aMode .dbst.ok')", timeout=8000)

async def main():
    srv = subprocess.Popen(['node', str(HERE / 'dev_server.js'), str(PORT), 'full'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1.2); urllib.request.urlopen(urllib.request.Request(BASE + '__reset', method='POST'))
        async with async_playwright() as p:
            b, ctx, pg, errs = await new(p, 'desk')
            await pg.goto(BASE + '#admin'); await pg.wait_for_timeout(3000)
            await pg.fill('#alPw', 'test-pass'); await pg.click('#alGo'); await pg.wait_for_timeout(2500)
            await pg.evaluate("location.hash='#admin?v=settings'"); await pg.wait_for_timeout(1000)
            await pg.click('.tabs2 [data-tab=whatsapp]'); await pg.wait_for_timeout(1200)
            check('admin says WhatsApp is connected', 'WhatsApp is connected' in await pg.inner_text('#waSt'))
            for i, (nm, ph) in enumerate([('Meera', '+91 98765 00001'), ('Arjun', '98765 00002')]):
                await pg.click('[data-addt]'); await pg.wait_for_timeout(400)
                await pg.fill(f'[data-p="team.{i}.name"]', nm); await pg.fill(f'[data-p="team.{i}.phone"]', ph)
            await pg.check('[data-p="team.0.act"]', force=True); await pg.check('[data-p="team.0.updates"]', force=True)
            await pg.click('#waCfg [data-save]'); await saved(pg)
            team = json.loads(dump()['tf:cat'])['notify']['team']
            check('team saved with alerts and permissions', len(team) == 2 and team[0]['act'] and not team[1]['act'] and team[1]['order'], team)
            check('team numbers are never sent to shoppers', 'notify' not in get('api/db')['cat'])
            await pg.click('#waTest'); await pg.wait_for_timeout(1200)
            check('test message reaches both', any('working' in t for t in sent_to(MEERA)) and any('working' in t for t in sent_to(ARJUN)))
            # a shopper orders
            b2, ctx2, v, errs2 = await new(p, 'desk')
            await v.goto(BASE + '#product-emerald-radiance-solitaire-ring'); await v.wait_for_timeout(3500); await v.click('#addBtn'); await v.wait_for_timeout(500)
            await v.evaluate("location.hash='#checkout'"); await v.wait_for_timeout(2500)
            for i, val in [('coE', 'neha@example.com'), ('coP', '9876533333'), ('coN', 'Neha Shopper'), ('coA', '7 Hill Road'), ('coC', 'Pune'), ('coS', 'Maharashtra'), ('coZ', '411001')]: await v.fill('#' + i, val)
            n0 = len(wa()); await v.click('#coForm button[type=submit]'); await v.wait_for_timeout(3000)
            m = sent_to(MEERA, n0)
            check('new order arrives on WhatsApp at once', any('New order' in t and 'TF-1005' in t and 'Neha Shopper' in t for t in m) and any('TF-1005' in t for t in sent_to(ARJUN, n0)), m)
            check('shopper ERRS none', errs2 == [], errs2); await b2.close()
            # webhook
            r = urllib.request.urlopen(BASE + 'api/whatsapp?hub.mode=subscribe&hub.verify_token=verify-me&hub.challenge=4242').read().decode()
            check('webhook verification answers Meta', r == '4242')
            try: urllib.request.urlopen(BASE + 'api/whatsapp?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=1'); bad = 200
            except urllib.error.HTTPError as e: bad = e.code
            check('wrong verify token refused', bad == 403)
            check('unsigned messages refused', hook(MEERA, 'orders', sign=False) == 401)
            t = ask(MEERA, 'help'); check('help lists commands', 'dispatch TF-1005' in t, t)
            t = ask(MEERA, 'orders'); check('open orders', 'TF-1005' in t and 'Neha Shopper' in t and 'unpaid' in t, t)
            t = ask(MEERA, 'tf-1005'); check('order details', 'Emerald Radiance' in t and '411001' in t, t)
            t = ask(ARJUN, 'confirm TF-1005'); check('view-only member cannot change orders', 'cannot' in t.lower() or 'but not change' in t, t)
            t = ask(MEERA, 'confirm TF-1005'); check('confirmed by WhatsApp', '✓' in t and 'Confirmed' in t, t)
            t = ask(MEERA, 'dispatch TF-1005 BVC AWB9'); t2 = ask(MEERA, 'paid TF-1005 128164 UPI77')
            o = hlist(dump(), 'orders')[0]
            check('dispatch and payment saved on the order', o['status'] == 'dispatched' and o['shipInfo']['awb'] == 'AWB9' and o['payStatus'] == 'paid' and o['payRef'] == 'UPI77' and any('WhatsApp' in json.dumps(l) or l['by'] == 'Meera' for l in o['log']), (o['status'], o.get('shipInfo'), o.get('payStatus')))
            t = ask(MEERA, 'stock emerald'); check('stock look-up', 'in stock' in t and 'Emerald' in t, t)
            t = ask(MEERA, 'today'); check('sales today', 'Sales today' in t and '1 order' in t, t)
            n = len(wa()); t = ask(ARJUN, 'Lunch at 2? Packing the Pune order after.')
            check('team chat: shared with the others', 'Shared with 1' in t and any('*Arjun*: Lunch at 2?' in x for x in sent_to(MEERA, n)), (t, sent_to(MEERA, n)))
            # a customer writes to the shop's number (and Meta delivers it twice)
            n = len(wa()); hook(CUST, 'Do you have the emerald ring in rose gold?', name='Ritu', msg_id='wamid.CUST1'); hook(CUST, 'Do you have the emerald ring in rose gold?', name='Ritu', msg_id='wamid.CUST1')
            E = [e for e in hlist(dump(), 'enquiries') if e['type'] == 'whatsapp']
            check('customer message kept once as an enquiry', len(E) == 1 and E[0]['name'] == 'Ritu' and E[0]['contact'] == '+' + CUST, E)
            check('team told about the customer', any('Ritu' in x and 'rose gold' in x for x in sent_to(MEERA, n)) and not sent_to(CUST, n))
            # admin in the team chat
            await pg.evaluate("location.hash='#admin?v=settings'"); await pg.wait_for_timeout(800); await pg.click('.tabs2 [data-tab=whatsapp]'); await pg.wait_for_timeout(1500)
            check('team chat visible in the admin', 'Lunch at 2?' in await pg.inner_text('#tcLog'))
            n = len(wa()); await pg.fill('#tcIn', 'Great work team'); await pg.click('#tcGo'); await pg.wait_for_timeout(1200)
            check('admin message reaches the team on WhatsApp', any('Great work team' in x for x in sent_to(MEERA, n)) and any('Great work team' in x for x in sent_to(ARJUN, n)))
            await pg.click('.tabs2 [data-tab=log]'); await pg.wait_for_timeout(1200)
            check('commands recorded in the activity log', 'WhatsApp command' in await pg.inner_text('#logTbl'))
            check('admin ERRS none', errs == [], errs)
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
