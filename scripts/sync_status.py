#!/usr/bin/env python3
"""Turn the Command Center Status doc (plain text export) into data/status.json.

Usage:
  python3 scripts/sync_status.py STATUS.txt [--doc URL] [--out data/status.json] [--today YYYY-MM-DD]

Line grammar (append-only doc; newest date wins, and a later line wins on the same date):

  DATE | PROJECT | STATUS | DONE/TOTAL | NEXT STEP | SOURCE | BRAND | due YYYY-MM-DD
  DATE | NEEDS | BOT | question | recommended answer | SOURCE
  DATE | ANSWERED | BOT | decision | Nick
  DATE | TASK | BOT | text | Nick
  DATE | STEPS | PROJECT | ✓ done; next; later | SOURCE
  DATE | LATEST | Brand | Issue # · Title | link
  DATE | LINK | PROJECT | Label | https://…
  DATE | FOCUS | PROJECT | what Nick will do today
  DATE | METRIC | name | number | Me or BRAND
  DATE | ITEM | Personal brand | id | channel | status | first line of text | link

STATUS is one of Active, Building, Waiting, Decide, Done, Killed, Reopen, Paused.
A status line belongs to a bot when PROJECT equals the bot's name.
REVIEW lines are ignored. CREDITS lines are ignored.
Lines that match the school filter never reach the output.

The top of the doc may list "Area: Project A, Project B", plus Parked, Archive
and Not tracked lines. That list is the project-to-area map.
"""
import os, argparse, json, re, sys, datetime, zoneinfo

BOTS = ['Chief of Staff', 'Systems Lead', 'Chief Health & Life Officer', 'Social Media Manager', 'Newsletter Writer', 'Product Marketer',
        'Qualoo Director Desk', 'Qualoo Partner Research', 'Qualoo Design Lead', 'LFG Engineering Lead', 'Critiquito', 'LFG Prototype Designer']
ALIAS = {'Qualoo desk': 'Qualoo Director Desk'}
# School work never appears on this page. Kept in lockstep with the historical filter.
OFF = re.compile(r'chadwick|village school|whole school', re.I)
DATE = re.compile(r'^\d{4}-\d\d-\d\d$')
KEYWORDS = ('NEEDS', 'ANSWERED', 'TASK', 'STEPS', 'LATEST', 'LINK', 'FOCUS', 'CREDITS', 'METRIC', 'ITEM', 'REVIEW')
STATUSES = {'active': 'Active', 'building': 'Building', 'waiting': 'Waiting', 'decide': 'Decide',
            'done': 'Done', 'killed': 'Killed', 'reopen': 'Reopen', 'paused': 'Paused'}
GHOSTS = {
    'qualoo podcast & irl workshops',
    'qualoo keith follow-up',
    'content',
}
FOCUS_SKIP = re.compile(r'idea for nick to decide|open yes/no|8:30\s*pm card', re.I)
METRIC_SKIP = re.compile(r'credit|follower|open[-\s]?pr', re.I)
TED_HIDE_AFTER = datetime.date(2026, 11, 16)
CLUSTER_ORDER = ['true-north', 'qualoo-education', 'qualoo-admin', 'qualoo-workstream', 'lfg', 'web3-weekly', 'personal', 'other']
BRAND_OF = {
    'true-north': 'True North',
    'qualoo-education': 'Qualoo',
    'qualoo-admin': 'Qualoo',
    'qualoo-workstream': 'Qualoo',
    'lfg': 'LFG',
    'web3-weekly': 'Web3 Weekly',
    'personal': 'Personal',
    'other': 'Board',
}


def norm(s):
    return re.sub(r'\s+', ' ', (s or '')).strip().casefold()


def kind_of(p):
    return p[1] if len(p) > 1 and p[1] in KEYWORDS else None


def days_between(today, iso):
    return (today - datetime.date.fromisoformat(iso)).days


def clean_url(url):
    url = (url or '').strip()
    if url.startswith('https://') or url.startswith('http://'):
        return url
    return ''


def split_tail(fields):
    """SOURCE | BRAND | due YYYY-MM-DD, brand and due optional."""
    source = fields[0] if fields else ''
    brand, due = '', None
    for ex in fields[1:]:
        m = re.fullmatch(r'(?:due\s+)?(\d{4}-\d\d-\d\d)', ex.strip(), re.I)
        if m:
            due = m.group(1)
        elif ex.strip():
            brand = ex.strip()
    return source, brand, due


def cluster_for(name, area, brand):
    a, n, b = norm(area), norm(name), norm(brand)
    if a == 'qualoo admin' or (re.search(r'finance|company follow', n) and a != 'qualoo education'):
        return 'qualoo-admin'
    if a == 'qualoo education' or re.search(r'university|podcast|workshop', n):
        return 'qualoo-education'
    if re.search(r'outreach|pipeline', n) or a == 'qualoo':
        return 'qualoo-workstream'
    if a == 'true north' or 'true north' in b or re.search(r'living playbook|true north academy|truenorthed|design.system|ted meeting', n):
        return 'true-north'
    if 'web3' in n or 'web3' in a or 'web3' in b:
        return 'web3-weekly'
    if re.search(r'\blfg\b', n) or a == 'lfg' or re.search(r'\blfg\b', b):
        return 'lfg'
    if 'personal' in n or 'personal' in a or 'personal' in b:
        return 'personal'
    if 'qualoo' in a or 'qualoo' in b:
        return 'qualoo-workstream'
    return 'other'


def is_ted(name):
    n = norm(name)
    return bool(re.search(r'\bted\b', n) and re.search(r'\bmeeting\b', n))


def is_personal_lane(name):
    return norm(name) in ('personal brand', 'personal')


def parse_steps(body):
    parts = [x.strip() for x in (body or '').split(';')]
    done = re.sub(r'^[✓✔☑]\s*', '', parts[0]).strip() if parts and parts[0] else ''
    nxt = parts[1].strip() if len(parts) > 1 else ''
    later = parts[2].strip() if len(parts) > 2 else ''
    return done, nxt, later


def parse_item_status(raw):
    """Map an ITEM status token to (state, kind). kind may stay None."""
    s = norm(raw).replace('_', '-')
    aliases = {
        'draft': ('draft', None), 'to-review': ('draft', None), 'review': ('draft', None), 'waiting': ('draft', None),
        'scheduled': ('scheduled', None), 'schedule': ('scheduled', None),
        'posted': ('posted', None), 'delivered': ('posted', None), 'sent': ('posted', None), 'live': ('posted', None),
        'post': ('draft', 'post'), 'reply': ('draft', 'reply'),
        'post-draft': ('draft', 'post'), 'reply-draft': ('draft', 'reply'),
        'draft-post': ('draft', 'post'), 'draft-reply': ('draft', 'reply'),
        'post-scheduled': ('scheduled', 'post'), 'reply-scheduled': ('scheduled', 'reply'),
        'post-posted': ('posted', 'post'), 'reply-posted': ('posted', 'reply'),
        'post-delivered': ('posted', 'post'), 'reply-delivered': ('posted', 'reply'),
    }
    if s in aliases:
        return aliases[s]
    if '-' in s:
        k, _, st = s.partition('-')
        if k in ('post', 'reply') and st in aliases:
            state, _ = aliases[st]
            return state, k
    return 'draft', None


def item_text_parts(text):
    text = (text or '').strip()
    kind = None
    m = re.match(r'(post|reply)\s*:\s*', text, re.I)
    if m:
        kind = m.group(1).lower()
        text = text[m.end():].strip()
    handle = ''
    hm = re.search(r'@([A-Za-z0-9_]{1,15})', text)
    if hm:
        handle = '@' + hm.group(1)
    return text, kind, handle


def parse_header(lines):
    """Area map from the undated 'Area: A, B' lines at the top of the doc."""
    area_of, parked, not_tracked, school = {}, set(), set(), set()
    for raw in lines:
        if '|' in raw and DATE.match(raw.split('|', 1)[0].strip()):
            break
        m = re.match(r'^([^:]+):\s*(.+)$', raw.strip())
        if not m:
            continue
        area, rest = m.group(1).strip(), m.group(2).strip()
        if norm(area) in ('http', 'https'):
            continue
        names = [x.strip() for x in rest.split(',') if x.strip()]
        if not names:
            continue
        a = norm(area)
        school_area = bool(OFF.search(area))
        for name in names:
            area_of[norm(name)] = area
            if school_area or OFF.search(name):
                school.add(norm(name))
            elif a in ('parked', 'paused'):
                parked.add(norm(name))
            elif a in ('not tracked', 'untracked'):
                not_tracked.add(norm(name))
    return area_of, parked, not_tracked, school


def newer(a, b):
    """True when a should replace b. b may be None."""
    if b is None:
        return True
    return (a['date'], a['n']) >= (b['date'], b['n'])


def build_bots(rows, today):
    """Per-bot block. Same rules as the original team-page sync."""
    def days(iso):
        return days_between(today, iso)

    bot_lines = {b: [] for b in BOTS}
    needs, answered, tasks = {}, [], {}
    for n, p in rows:
        if OFF.search(' '.join(p)):
            continue
        k = kind_of(p)
        if k is None:
            proj = ALIAS.get(p[1], p[1])
            m = re.match(r'^(\d+)\s*/\s*(\d+)$', p[3]) if len(p) > 3 else None
            if proj in bot_lines and len(p) > 4:
                bot_lines[proj].append(dict(n=n, date=p[0], status=p[2], done=int(m[1]) if m else 0, total=int(m[2]) if m else 0, text=p[4]))
        elif k == 'NEEDS' and len(p) > 4 and p[2] in BOTS:
            needs[p[2]] = dict(n=n, date=p[0], bot=p[2], question=p[3], rec=p[4] if len(p) > 4 else '')
        elif k == 'ANSWERED' and len(p) > 2:
            answered.append((n, p[2]))
        elif k == 'TASK' and len(p) > 3 and p[2] in BOTS:
            tasks[p[2]] = dict(n=n, date=p[0], text=p[3])

    out, week = {}, 0
    for b, ls in bot_lines.items():
        if not ls:
            continue
        ls.sort(key=lambda x: (x['date'], x['n']))
        last = ls[-1]
        prev = ls[-2] if len(ls) > 1 else None
        for i in range(1, len(ls)):
            d = ls[i]['done'] - ls[i - 1]['done']
            if d > 0 and ls[i]['total'] and days(ls[i]['date']) <= 7:
                week += d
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

    for b in BOTS:
        if b in out:
            continue
        nd, tk = needs.get(b), tasks.get(b)
        e = {}
        if nd and days(nd['date']) <= 14 and not any(an > nd['n'] and who == b for an, who in answered):
            e['need'] = dict(bot=b, date=nd['date'], question=nd['question'], rec=nd['rec'])
        if tk and days(tk['date']) <= 14 and not any(an > tk['n'] and who == b for an, who in answered):
            e['task'] = dict(text=tk['text'])
        if e:
            out[b] = e
    return out, week


def is_quiet(status, iso, today):
    if status not in ('Active', 'Building'):
        return False
    try:
        return days_between(today, iso) > 3
    except ValueError:
        return False


def select_moves(focus, today, limit=3):
    """Nick's moves: this week only (a rolling 7 days either side of today), max 3, newest first."""
    picked = []
    for item in focus:
        d = days_between(today, item['date'])
        if d < -7 or d > 7:
            continue
        picked.append({'date': item['date'], 'project': item['project'], 'text': item['text']})
        if len(picked) >= limit:
            break
    return picked


def waiting_for(projects, moves):
    """Waiting or Decide lanes, dropping any project already listed in Nick's moves."""
    names = {m['project'] for m in moves}
    texts = {m['text'] for m in moves if m.get('text')}
    out = []
    for p in projects:
        if p['status'] not in ('Waiting', 'Decide'):
            continue
        if p['name'] in names:
            continue
        if p.get('next') and p['next'] in texts:
            continue
        out.append({'project': p['name'], 'text': p.get('next') or '', 'date': p['date'], 'status': p['status']})
    return out


def empty_personal():
    return {
        'counts': {'drafts_waiting': 0, 'replies_this_week': 0, 'scheduled_posts': 0},
        'items': [],
    }


def parse_doc(text, today=None, doc=''):
    """Parse a Status doc into the dashboard JSON object (without the updated timestamp)."""
    if today is None:
        today = datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Seoul')).date()
    elif isinstance(today, str):
        today = datetime.date.fromisoformat(today)

    raw_lines = text.lstrip('\ufeff').replace('\r\n', '\n').replace('\r', '\n').split('\n')
    rows = []
    for n, raw in enumerate(raw_lines):
        p = [x.strip() for x in raw.split('|')]
        if len(p) >= 4 and DATE.match(p[0]):
            rows.append((n, p, raw))

    area_of, parked, not_tracked, school_names = parse_header(raw_lines)
    bots, week = build_bots([(n, p) for n, p, _raw in rows], today)

    status_best, steps_best = {}, {}
    focus_best, links_best, latest, metrics_best, items_best = {}, {}, [], {}, {}

    for n, p, raw in rows:
        if OFF.search(raw):
            continue
        k = kind_of(p)
        if k == 'REVIEW' or k == 'CREDITS' or k in ('NEEDS', 'ANSWERED', 'TASK'):
            continue
        if k == 'STEPS' and len(p) > 3:
            done, nxt, _later = parse_steps(p[3])
            item = {'n': n, 'date': p[0], 'project': p[2], 'shipped': done, 'next': nxt}
            if newer(item, steps_best.get(norm(p[2]))):
                steps_best[norm(p[2])] = item
        elif k == 'LATEST' and len(p) > 3:
            latest.append({'n': n, 'date': p[0], 'brand': p[2], 'title': p[3], 'url': clean_url(p[4] if len(p) > 4 else '')})
        elif k == 'LINK' and len(p) > 4:
            url = clean_url(p[4])
            if not url:
                continue
            item = {'n': n, 'date': p[0], 'project': p[2], 'label': p[3], 'url': url}
            if newer(item, links_best.get(url)):
                links_best[url] = item
        elif k == 'FOCUS' and len(p) > 3:
            project, text = p[2], p[3]
            if not text or FOCUS_SKIP.search(text):
                continue
            if project in BOTS or ALIAS.get(project) in BOTS:
                continue
            if norm(project) in school_names:
                continue
            item = {'n': n, 'date': p[0], 'project': project, 'text': text}
            key = norm(project)
            if newer(item, focus_best.get(key)):
                focus_best[key] = item
        elif k == 'METRIC' and len(p) > 3:
            name, value = p[2], p[3]
            if not name or not str(value).strip() or METRIC_SKIP.search(name):
                continue
            item = {'n': n, 'date': p[0], 'name': name, 'value': value, 'scope': p[4] if len(p) > 4 else ''}
            if newer(item, metrics_best.get(norm(name))):
                metrics_best[norm(name)] = item
        elif k == 'ITEM' and len(p) > 5:
            text, prefix_kind, handle = item_text_parts(p[6] if len(p) > 6 else '')
            state, kind = parse_item_status(p[5])
            if prefix_kind:
                kind = prefix_kind
            if not kind:
                kind = 'reply'
            channel = norm(p[4])
            if channel in ('twitter', 'x.com'):
                channel = 'x'
            item = {
                'n': n, 'date': p[0], 'id': p[3], 'channel': channel, 'kind': kind, 'state': state,
                'text': text, 'handle': handle, 'link': clean_url(p[7] if len(p) > 7 else ''),
            }
            key = p[3] or f'{n}'
            if newer(item, items_best.get(key)):
                items_best[key] = item
        elif k is None and len(p) > 4 and p[1] not in BOTS and ALIAS.get(p[1]) not in BOTS:
            status = STATUSES.get(norm(p[2]))
            if not status:
                continue
            m = re.match(r'^(\d+)\s*/\s*(\d+)$', p[3]) if len(p) > 3 else None
            source, brand, due = split_tail(p[5:])
            item = {
                'n': n, 'date': p[0], 'name': p[1], 'status': status,
                'num': f'{m[1]}/{m[2]}' if m and int(m[2]) else None,
                'next': p[4], 'source': source, 'brand_raw': brand, 'due': due,
            }
            if newer(item, status_best.get(norm(p[1]))):
                status_best[norm(p[1])] = item

    projects, archive = [], []
    for key, st in status_best.items():
        name = st['name']
        if key in school_names or OFF.search(name) or OFF.search(st.get('brand_raw') or '') or OFF.search(st.get('next') or ''):
            continue
        area = area_of.get(key, '')
        if key in parked or norm(area) in ('parked', 'paused') or st['status'] == 'Paused':
            continue
        if key in not_tracked or norm(area) in ('not tracked', 'untracked'):
            continue
        if key in GHOSTS or norm(name) in GHOSTS:
            continue
        if is_ted(name) and today > TED_HIDE_AFTER:
            continue
        if is_personal_lane(name):
            continue
        steps = steps_best.get(key)
        cluster = cluster_for(name, area, st.get('brand_raw') or '')
        brand = BRAND_OF.get(cluster, st.get('brand_raw') or area or 'Board')
        shipped = steps['shipped'] if steps else ''
        if steps and steps['next'] and not st['next']:
            st['next'] = steps['next']
        row = {
            'name': name,
            'area': area,
            'cluster': cluster,
            'brand': brand,
            'status': st['status'],
            'date': st['date'],
            'num': st['num'],
            'next': st['next'],
            'shipped': shipped,
            'due': st['due'],
            'quiet': is_quiet(st['status'], st['date'], today),
        }
        if st['status'] in ('Done', 'Killed'):
            row['tag'] = st['status']
            row['quiet'] = False
            archive.append(row)
        else:
            projects.append(row)

    rank = {c: i for i, c in enumerate(CLUSTER_ORDER)}
    # Cluster order, and inside a cluster the newest line first.
    projects.sort(key=lambda p: (rank.get(p['cluster'], 99), -datetime.date.fromisoformat(p['date']).toordinal(), p['name'].casefold()))
    archive.sort(key=lambda p: p['date'], reverse=True)

    visible = {norm(p['name']) for p in projects}
    focus_all = [f for f in focus_best.values() if norm(f['project']) in visible and norm(f['project']) not in school_names]
    focus_all.sort(key=lambda f: (f['date'], f['n']), reverse=True)
    focus = select_moves(focus_all, today, 3)
    waiting = waiting_for(projects, focus)

    links = []
    for item in sorted(links_best.values(), key=lambda x: (x['date'], x['n']), reverse=True):
        area = area_of.get(norm(item['project']), '')
        if norm(item['project']) in ('command center', 'board'):
            brand = 'Board'
        else:
            brand = BRAND_OF.get(cluster_for(item['project'], area, item['project']), item['project'])
        links.append({'date': item['date'], 'project': item['project'], 'label': item['label'], 'url': item['url'], 'brand': brand})

    seen_titles = set()
    latest_out = []
    for item in sorted(latest, key=lambda x: (x['date'], x['n']), reverse=True):
        if norm(item['title']) in seen_titles:
            continue
        seen_titles.add(norm(item['title']))
        latest_out.append({'date': item['date'], 'brand': item['brand'], 'title': item['title'], 'url': item['url']})
        if len(latest_out) == 8:
            break

    metrics = [{'date': m['date'], 'name': m['name'], 'value': m['value'], 'scope': m['scope']}
               for m in sorted(metrics_best.values(), key=lambda x: (x['date'], x['n']), reverse=True)]

    items = list(items_best.values())
    items.sort(key=lambda x: (x['date'], x['n']), reverse=True)
    clean_items = [{k: i[k] for k in ('id', 'date', 'channel', 'kind', 'state', 'text', 'handle', 'link')} for i in items]
    drafts = [i for i in clean_items if i['state'] == 'draft']
    scheduled = [i for i in clean_items if i['state'] == 'scheduled']
    replies_week = [i for i in clean_items if i['state'] == 'posted' and i['kind'] == 'reply' and -7 <= days_between(today, i['date']) <= 7]
    personal = {
        'counts': {
            'drafts_waiting': len(drafts),
            'replies_this_week': len(replies_week),
            'scheduled_posts': len(scheduled),
        },
        'items': clean_items,
    }

    return {
        'doc': doc,
        'week': week,
        'bots': bots,
        'projects': projects,
        'archive': archive,
        'focus': focus,
        'waiting_on_nick': waiting,
        'links': links,
        'latest': latest_out,
        'metrics': metrics,
        'personal_brand': personal,
    }


def stamp(result):
    result = dict(result)
    result['updated'] = datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Seoul')).isoformat(timespec='minutes')
    # Keep the historical key order: doc, updated, week, bots, then the overview keys.
    ordered = {
        'doc': result.get('doc', ''),
        'updated': result['updated'],
        'week': result.get('week', 0),
        'bots': result.get('bots', {}),
        'projects': result.get('projects', []),
        'archive': result.get('archive', []),
        'focus': result.get('focus', []),
        'waiting_on_nick': result.get('waiting_on_nick', []),
        'links': result.get('links', []),
        'latest': result.get('latest', []),
        'metrics': result.get('metrics', []),
        'personal_brand': result.get('personal_brand', empty_personal()),
    }
    return ordered


def write_output(result, out_path):
    pw = os.environ.get('CC_PASSWORD')
    if pw:
        import base64
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
        from cryptography.hazmat.primitives import hashes
        salt, iv = os.urandom(16), os.urandom(12)
        key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(pw.encode())
        ct = AESGCM(key).encrypt(iv, json.dumps(result, ensure_ascii=False).encode(), None)
        enc = dict(iter=200000, salt=base64.b64encode(salt).decode(), iv=base64.b64encode(iv).decode(), ct=base64.b64encode(ct).decode())
        json.dump(enc, open(os.path.join(os.path.dirname(out_path) or '.', 'status.enc.json'), 'w'))
        json.dump(dict(locked=True), open(out_path, 'w'))
    else:
        json.dump(result, open(out_path, 'w'), indent=1, ensure_ascii=False)
        with open(out_path, 'a', encoding='utf-8') as fh:
            fh.write('\n')


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('--doc', default='')
    ap.add_argument('--out', default='data/status.json')
    ap.add_argument('--today', default='', help='Override the Seoul today used for windows (YYYY-MM-DD). For tests and sample data.')
    a = ap.parse_args(argv)
    today = datetime.date.fromisoformat(a.today) if a.today else datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Seoul')).date()
    text = open(a.src, encoding='utf-8').read()
    result = stamp(parse_doc(text, today=today, doc=a.doc))
    parent = os.path.dirname(a.out)
    if parent:
        os.makedirs(parent, exist_ok=True)
    write_output(result, a.out)
    bots = result['bots']
    print(f"{len(bots)} bots, {len(result['projects'])} projects, {len(result['archive'])} archived, week={result['week']}, waiting={sum(1 for v in bots.values() if 'need' in v)}", file=sys.stderr)


if __name__ == '__main__':
    main()
