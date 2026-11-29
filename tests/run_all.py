#!/usr/bin/env python3
"""Run every end-to-end check; exit non-zero if any crashes or reports console/page errors.

    cd tests && npm install && pip install -r requirements.txt && python3 run_all.py
"""
import re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# (script, args) – args pick desktop/mobile where a script supports both
CHECKS = [
    ('shared_unit.js', []),
    ('smoke_home.py', ['desk']), ('smoke_home.py', ['mob']),
    ('pages_sweep.py', []),
    ('storefront_flows.py', []),
    ('admin_views.py', ['desk']), ('admin_views.py', ['mob']),
    ('admin_crud.py', []),
    ('mobile_overflow.py', []),
    ('mobile_flows.py', []),
    ('mobile_checkout_admin.py', []),
    ('motion_a11y.py', []),
    ('enhancements.py', []),
    ('previews.py', []),
    ('details_rates.py', []),
    ('state_prices.py', []),
    ('admin_local.py', []),
    ('database.py', []),
    ('business.py', []),
    ('business_local.py', []),
    ('concierge.py', []),
    ('whatsapp_team.py', []),
    ('price_display.py', []),
]
bad = 0
for script, args in CHECKS:
    label = ' '.join([script] + args)
    try:
        r = subprocess.run(([ 'node'] if script.endswith('.js') else [sys.executable]) + [str(HERE / script)] + args, capture_output=True, text=True, timeout=420, cwd=HERE)
        out = r.stdout + r.stderr
        errs = re.findall(r'ERRS\s*(\[.*?\])', out)
        failed = r.returncode != 0 or 'Traceback' in out or any(e.strip() != '[]' for e in errs)
    except subprocess.TimeoutExpired:
        failed, out = True, 'timeout'
    print(('FAIL ' if failed else 'ok   ') + label)
    if failed:
        bad += 1
        print('\n'.join('     ' + l for l in out.strip().splitlines()[-12:]))
sys.exit(1 if bad else 0)
