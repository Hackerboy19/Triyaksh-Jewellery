"""Shared Playwright harness for the end-to-end checks.

Environment:
  TF_URL   page to test (default: dist/index.html next to this repo)
  CHROME   path to a Chrome/Chromium binary (default: playwright's bundled chromium,
           or /usr/bin/google-chrome when present)
GSAP is served from tests/node_modules (run `npm install` in tests/) so the suite runs offline;
the six photographs hotlinked from the concept host are replaced with the local
gradient fixtures in tests/fixtures so no network is needed for imagery either.
"""
import asyncio, sys, json, os
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FIX = str(HERE / 'fixtures') + '/'
D = str(HERE / 'out') + '/'          # screenshots land here (git-ignored)
os.makedirs(D, exist_ok=True)
URL = os.environ.get('TF_URL', 'file://' + str(ROOT / 'dist' / 'index.html'))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)

def _gsap(name):
    f = HERE / 'node_modules' / 'gsap' / 'dist' / name
    return f.read_bytes() if f.exists() else None
GS, ST = _gsap('gsap.min.js'), _gsap('ScrollTrigger.min.js')

async def route(r):
    u = r.request.url
    if 'ScrollTrigger' in u and ST: await r.fulfill(body=ST, content_type='application/javascript')
    elif 'gsap.min' in u and GS: await r.fulfill(body=GS, content_type='application/javascript')
    elif 'googleapis' in u or 'gstatic' in u: await r.abort()
    elif 'triyaksh-luxury-concept' in u:
        n = u.split('/')[-1].split('.')[0]
        f = FIX + n + '.jpg'
        await r.fulfill(body=open(f, 'rb').read() if os.path.exists(f) else b'', content_type='image/jpeg')
    else: await r.continue_()

async def launch(p):
    kw = dict(args=['--no-sandbox'])
    if CHROME: kw['executable_path'] = CHROME
    return await p.chromium.launch(**kw)

async def new(p, mode='desk', reduced=False):
    b = await launch(p)
    kw = dict(viewport={'width': 1440, 'height': 900}) if mode == 'desk' else dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    if reduced: kw['reduced_motion'] = 'reduce'
    ctx = await b.new_context(**kw)
    await ctx.route('**/*', route)
    pg = await ctx.new_page()
    errs = []
    pg.on('console', lambda m: errs.append(('console', m.type, m.text[:300])) if m.type in ('error',) and 'net::' not in m.text else None)
    pg.on('pageerror', lambda e: errs.append(('pageerror', str(e)[:400])))
    return b, ctx, pg, errs
