#!/usr/bin/env python3
"""Turn the Command Center Status doc (plain text export) into data/status.json.

Usage:  python3 scripts/sync_status.py STATUS.txt [--doc URL] [--out data/status.json]

Line grammar (append-only doc):
  DATE | PROJECT | STATUS | DONE/TOTAL | NEXT STEP | SOURCE | BRAND | due
  DATE | NEEDS | BOT | question | recommended answer | SOURCE
  DATE | ANSWERED | BOT | verdict | Nick
  DATE | TASK | BOT | text | Nick
A status line belongs to a bot when PROJECT equals the bot's name.
"""
import os, argparse, json, re, sys, datetime, zoneinfo

BOTS = ['Chief of Staff', 'Systems Lead', 'Chief Health & Life Officer', 'Social Media Manager', 'Newsletter Writer', 'Product Marketer',
        'Qualoo Director Desk', 'Qualoo Partner Research', 'Qualoo Design Lead', 'LFG Engineering Lead', 'Critiquito', 'LFG Prototype Designer']
ALIAS = {'Qualoo desk': 'Qualoo Director Desk'}
OFF = re.compile(r'chadwick|village school|whole school', re.I)  # school work never appears on this page
DATE = re.compile(r'^\d{4}-\d\d-\d\d$')

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('--doc', default=''); ap.add_argument('--out', default='data/status.json')
a = ap.parse_args()
today = datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Seoul')).date()
days = lambda d: (today - datetime.date.fromisoformat(d)).days

rows = []
for n, raw in enumerate(open(a.src, encoding='utf-8').read().split('\n')):
    p = [x.strip() for x in raw.split('|')]
    if len(p) >= 4 and DATE.match(p[0]): rows.append((n, p))

def kind(p):
    return p[1] if p[1] in ('NEEDS', 'ANSWERED', 'TASK', 'STEPS', 'LATEST', 'LINK', 'FOCUS', 'CREDITS', 'METRIC') else None

bot_lines = {b: [] for b in BOTS}
needs, answered, tasks = {}, [], {}
for n, p in rows:
    k = kind(p)
    if k is None:
        proj = ALIAS.get(p[1], p[1])
        m = re.match(r'^(\d+)\s*/\s*(\d+)$', p[3]) if len(p) > 3 else None
        if proj in bot_lines and len(p) > 4 and not OFF.search(raw := ' '.join(p)):
            bot_lines[proj].append(dict(n=n, date=p[0], status=p[2], done=int(m[1]) if m else 0, total=int(m[2]) if m else 0, text=p[4]))
    elif k == 'NEEDS' and len(p) > 4 and p[2] in BOTS and not OFF.search(' '.join(p)):
        needs[p[2]] = dict(n=n, date=p[0], bot=p[2], question=p[3], rec=p[4] if len(p) > 4 else '')
    elif k == 'ANSWERED' and len(p) > 2:
        answered.append((n, p[2]))
    elif k == 'TASK' and len(p) > 3 and p[2] in BOTS and not OFF.search(' '.join(p)):
        tasks[p[2]] = dict(n=n, date=p[0], text=p[3])

out, week = {}, 0
for b, ls in bot_lines.items():
    if not ls: continue
    ls.sort(key=lambda x: (x['date'], x['n']))
    last = ls[-1]; prev = ls[-2] if len(ls) > 1 else None
    for i in range(1, len(ls)):
        d = ls[i]['done'] - ls[i - 1]['done']
        if d > 0 and ls[i]['total'] and days(ls[i]['date']) <= 7: week += d
    delta = (last['done'] - prev['done']) if prev and last['total'] and prev['total'] else 0
    e = dict(date=last['date'], num=f"{last['done']}/{last['total']}" if last['total'] else None, text=last['text'],
             sig='|'.join([last['date'], f"{last['done']}/{last['total']}" if last['total'] else '', last['text']]),
             su=dict(delta=delta, status=last['status']))
    nd = needs.get(b)
    if nd and days(nd['date']) <= 14 and not any(an > nd['n'] and who == b for an, who in answered):
        e['need'] = dict(bot=b, date=nd['date'], question=nd['question'], rec=nd['rec'])
    tk = tasks.get(b)
    if tk and days(tk['date']) <= 14 and not any(l['n'] > tk['n'] for l in ls) and not any(an > tk['n'] and who == b for an, who in answered):
        e['task'] = dict(text=tk['text'])
    out[b] = e

# a bot with only a NEEDS or TASK line and no status line still shows that
for b in BOTS:
    if b in out: continue
    nd, tk = needs.get(b), tasks.get(b)
    e = {}
    if nd and days(nd['date']) <= 14 and not any(an > nd['n'] and who == b for an, who in answered):
        e['need'] = dict(bot=b, date=nd['date'], question=nd['question'], rec=nd['rec'])
    if tk and days(tk['date']) <= 14 and not any(an > tk['n'] and who == b for an, who in answered):
        e['task'] = dict(text=tk['text'])
    if e: out[b] = e

res = dict(doc=a.doc, updated=datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Seoul')).isoformat(timespec='minutes'), week=week, bots=out)
pw = os.environ.get('CC_PASSWORD')
if pw:
    import base64
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(pw.encode())
    ct = AESGCM(key).encrypt(iv, json.dumps(res, ensure_ascii=False).encode(), None)
    enc = dict(iter=200000, salt=base64.b64encode(salt).decode(), iv=base64.b64encode(iv).decode(), ct=base64.b64encode(ct).decode())
    json.dump(enc, open(os.path.join(os.path.dirname(a.out) or '.', 'status.enc.json'), 'w'))
    json.dump(dict(locked=True), open(a.out, 'w'))
else:
    json.dump(res, open(a.out, 'w'), indent=1, ensure_ascii=False)
print(f"{len(out)} bots, week={week}, waiting={sum(1 for v in out.values() if 'need' in v)}", file=sys.stderr)
