#!/usr/bin/env python3
"""Assemble the single-file site: src/ -> dist/index.html (+ dist/bundle.js for `node --check`)."""
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / 'src'
read = lambda p: (SRC / p).read_text()

STYLES = ['styles/base.css', 'styles/commerce-admin.css', 'styles/overrides.css', 'styles/extras.css', 'styles/concierge.css']
# order matters: data layer first, router/boot last-but-one, admin last
SCRIPTS = ['../api/_shared.js', 'js/data.js', 'js/core.js', 'js/home-shop-product.js', 'js/extras.js', 'js/pages-router.js', 'js/admin.js','js/preview.js','js/remote.js','js/business.js','js/concierge.js']

head = read('html/head.html')          # doctype, meta, fonts, opens <style>
tail_head = read('html/scripts.html')  # GSAP tags, js-class script, </head>
body = read('html/body.html').replace('@@SYSTEM@@', read('html/system.html'))
js = '\n'.join(read(f) for f in SCRIPTS)

css = '\n'.join(read(f) for f in STYLES)
out = (head + '\n' + css
       + '\n</style>\n' + tail_head + '\n' + body
       + '\n<script>\n{\n' + js + '\n}\n</script>\n</body>\n</html>\n')

dist = ROOT / 'dist'
dist.mkdir(exist_ok=True)
(dist / 'index.html').write_text(out)
(dist / 'bundle.js').write_text('{\n' + js + '\n}')
print(f'dist/index.html  {len(out) // 1024} KB')

# The Vercel functions also go into dist/api, so the database works whether the Vercel
# project's Root Directory is the repository root or dist.
import shutil
(dist / 'api').mkdir(exist_ok=True)
for f in sorted((ROOT / 'api').glob('*.js')):
    shutil.copyfile(f, dist / 'api' / f.name)
print('dist/api         ' + ', '.join(f.name for f in sorted((dist / 'api').glob('*.js'))))
