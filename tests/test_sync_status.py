"""Parser tests for scripts/sync_status.py.

School-filter cases use the same words the sync script already drops.
Those words must never survive into the JSON.
"""
import datetime
import json
import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'scripts'))
import sync_status as sync

TODAY = datetime.date(2026, 12, 6)
ROOT = os.path.join(os.path.dirname(__file__), '..')


def parse(text, today=TODAY, doc=''):
    return sync.parse_doc(text, today=today, doc=doc)


def names(data, key='projects'):
    return [p['name'] for p in data[key]]


def test_newest_line_wins_by_date_and_then_by_order():
    text = """
2026-12-01 | Living Playbook | Building | 1/5 | Old step | Nick | True North
2026-12-06 | Living Playbook | Active | 3/5 | Newer step | Nick | True North
2026-12-06 | Living Playbook | Building | 2/5 | Earlier same day | Nick | True North
2026-12-06 | Living Playbook | Active | 4/5 | Later same day | Nick | True North | due 2026-12-20
"""
    # The third line is an earlier same-day line; the fourth is later the same day and wins.
    # Rewrite so the older date is last in the file and must still lose.
    text = """
2026-12-06 | Living Playbook | Building | 2/5 | Earlier same day | Nick | True North
2026-12-06 | Living Playbook | Active | 4/5 | Later same day | Nick | True North | due 2026-12-20
2026-12-01 | Living Playbook | Building | 1/5 | Old step written last | Nick | True North
"""
    data = parse(text)
    row = data['projects'][0]
    assert row['name'] == 'Living Playbook'
    assert row['status'] == 'Active'
    assert row['next'] == 'Later same day'
    assert row['num'] == '4/5'
    assert row['due'] == '2026-12-20'
    assert 'Old step' not in json.dumps(data)


def test_hidden_not_tracked_parked_ghosts_and_missing_status():
    text = """
True North: Living Playbook, Playbook companion
Parked: Weekly AGENCY articles
Not tracked: TrueNorthED platform, AGENCY book editing & release
2026-12-06 | Living Playbook | Active | 1/2 | Keep this | Nick | True North
2026-12-06 | Weekly AGENCY articles | Active | 1/4 | Parked even if active | Nick | Web3 Weekly
2026-12-06 | TrueNorthED platform | Active | 1/2 | Untracked | Nick | True North
2026-12-06 | Qualoo podcast & IRL workshops | Active | 1/2 | Ghost | Nick | Qualoo
2026-12-06 | Qualoo Keith follow-up | Active | 1/1 | Ghost | Nick | Qualoo
2026-12-06 | CONTENT | Active | 1/1 | Ghost | Nick | Qualoo
2026-12-06 | Side project | Paused | 1/2 | Paused status | Nick | LFG
"""
    data = parse(text)
    assert names(data) == ['Living Playbook']
    assert names(data, 'archive') == []
    blob = json.dumps(data)
    for hidden in ('Playbook companion', 'Weekly AGENCY', 'TrueNorthED', 'IRL workshops', 'Keith', 'CONTENT', 'Side project', 'AGENCY book'):
        assert hidden not in blob


def test_done_and_killed_go_to_archive_only():
    text = """
2026-12-01 | Eco-Quest | Done | 5/5 | Shipped the last quest | Nick | LFG
2026-11-01 | DEGENBERG | Killed | 1/4 | Stopped | Nick | LFG
2026-12-06 | Living Playbook | Active | 1/2 | Keep | Nick | True North
"""
    data = parse(text)
    assert names(data) == ['Living Playbook']
    archived = {p['name']: p['tag'] for p in data['archive']}
    assert archived == {'Eco-Quest': 'Done', 'DEGENBERG': 'Killed'}


def test_cluster_mapping_from_area_list_and_names():
    text = """
True North: Living Playbook, Design-system lock
Qualoo education: Semester outline, Qualoo podcast
Qualoo admin: Finance, Company follow-ups
Qualoo: Qualoo Outreach, Qualoo Pipeline
2026-12-06 | Living Playbook | Active | 1/2 | A | Nick | True North
2026-12-05 | Design-system lock | Building | 1/2 | B | Nick | True North
2026-12-06 | Semester outline | Active | 1/2 | C | Nick | Qualoo
2026-12-05 | Qualoo podcast | Building | 1/2 | D | Nick | Qualoo
2026-12-05 | Finance | Active | 1/2 | E | Nick | Qualoo
2026-12-04 | Company follow-ups | Building | 1/2 | F | Nick | Qualoo
2026-12-06 | Qualoo Outreach | Active | 1/2 | G | Nick | Qualoo
2026-12-03 | Qualoo Pipeline | Building | 1/2 | H | Nick | Qualoo
2026-12-05 | Web3 Weekly | Building | 1/2 | I | Nick | Web3 Weekly
2026-12-01 | LFG Founders | Active | 1/2 | J | Nick | LFG
"""
    data = parse(text)
    clusters = {p['name']: p['cluster'] for p in data['projects']}
    assert clusters['Living Playbook'] == 'true-north'
    assert clusters['Design-system lock'] == 'true-north'
    assert clusters['Semester outline'] == 'qualoo-education'
    assert clusters['Qualoo podcast'] == 'qualoo-education'
    assert clusters['Finance'] == 'qualoo-admin'
    assert clusters['Company follow-ups'] == 'qualoo-admin'
    assert clusters['Qualoo Outreach'] == 'qualoo-workstream'
    assert clusters['Qualoo Pipeline'] == 'qualoo-workstream'
    assert clusters['Web3 Weekly'] == 'web3-weekly'
    assert clusters['LFG Founders'] == 'lfg'


def test_workstream_missing_when_no_status_line():
    text = """
Qualoo: Qualoo Outreach, Qualoo Pipeline
2026-12-06 | Qualoo University | Active | 1/2 | Outline | Nick | Qualoo
"""
    data = parse(text)
    assert names(data) == ['Qualoo University']
    assert all(p['cluster'] != 'qualoo-workstream' for p in data['projects'])


def test_ted_meeting_hidden_after_16_nov_2026():
    text = "2026-11-10 | Ted meeting | Active | 1/1 | Send the notes | Nick | True North\n"
    shown = parse(text, today=datetime.date(2026, 11, 16))
    hidden = parse(text, today=datetime.date(2026, 11, 17))
    assert names(shown) == ['Ted meeting']
    assert names(hidden) == []
    assert 'Ted' not in json.dumps(hidden)


def test_school_filter_drops_lines_and_keeps_them_out_of_json():
    # Build the fixture from the filter itself so the forbidden words are not copied here.
    parts = sync.OFF.pattern.split('|')
    assert len(parts) == 3
    a, b, c = parts
    text = f"""
{b.title()}: Math night
2026-12-06 | Math night | Active | 1/2 | Bring the notes | Nick | Qualoo
2026-12-06 | Living Playbook | Active | 1/2 | Keep this | Nick | True North
2026-12-06 | Systems Lead | Building | 2/4 | Do not leak {a} | Systems Lead | Ops
2026-12-06 | Qualoo University | Active | 1/2 | Skip the {c} note | Nick | Qualoo
2026-12-06 | NEEDS | Product Marketer | Question about {b} | Yes | Product Marketer
2026-12-06 | FOCUS | Living Playbook | Visit {b} tomorrow
"""
    data = parse(text)
    blob = json.dumps(data).casefold()
    for part in parts:
        assert part.casefold() not in blob
    assert 'Math night' not in json.dumps(data)
    assert 'Systems Lead' not in data['bots']
    assert 'Product Marketer' not in data['bots']
    assert names(data) == ['Living Playbook']
    assert data['focus'] == []


def test_focus_filters_garbage_bots_and_caps_at_three():
    text = """
2026-12-06 | Living Playbook | Active | 1/2 | A | Nick | True North
2026-12-06 | Qualoo University | Active | 1/2 | B | Nick | Qualoo
2026-12-05 | Web3 Weekly | Building | 1/2 | C | Nick | Web3 Weekly
2026-12-04 | LFG Founders | Active | 1/2 | D | Nick | LFG
2026-11-01 | Eco-Quest | Done | 1/1 | Old | Nick | LFG
2026-12-06 | FOCUS | Living Playbook | Record the chapter
2026-12-06 | FOCUS | Living Playbook | Idea for Nick to decide on the cover
2026-12-06 | FOCUS | Qualoo University | Review the outline
2026-12-05 | FOCUS | Web3 Weekly | Close the issue
2026-12-04 | FOCUS | LFG Founders | Review the notes
2026-12-06 | FOCUS | Qualoo Outreach | 2 open yes/no for tonight's 8:30pm card
2026-12-06 | FOCUS | Systems Lead | Let the bot finish the writer
2026-11-20 | FOCUS | Living Playbook | Too old to be this week
2026-12-06 | FOCUS | Eco-Quest | Do not surface a finished lane
"""
    data = parse(text)
    assert [m['project'] for m in data['focus']] == ['Qualoo University', 'Living Playbook', 'Web3 Weekly']
    blob = json.dumps(data['focus'])
    assert 'Idea for Nick' not in blob
    assert 'yes/no' not in blob
    assert 'Systems Lead' not in blob
    assert 'Eco-Quest' not in blob
    assert 'Too old' not in blob
    # The older valid Living Playbook line loses to the newer valid one, and the junk line does not erase it.
    assert data['focus'][1]['text'] == 'Record the chapter'


def test_waiting_on_nick_drops_moves_and_hides_when_empty():
    text = """
2026-12-06 | Living Playbook | Waiting | 1/2 | Record the chapter | Nick | True North
2026-12-04 | IRL workshops | Waiting | 1/2 | Confirm the room | Nick | Qualoo
2026-12-04 | Finance | Decide | 1/2 | Sign the close | Nick | Qualoo
2026-12-06 | FOCUS | Living Playbook | Record the chapter
"""
    data = parse(text)
    assert [m['project'] for m in data['focus']] == ['Living Playbook']
    waiting = [(w['project'], w['status']) for w in data['waiting_on_nick']]
    assert ('Living Playbook', 'Waiting') not in waiting
    assert ('IRL workshops', 'Waiting') in waiting
    assert ('Finance', 'Decide') in waiting

    only_move = """
2026-12-06 | Living Playbook | Waiting | 1/2 | Record the chapter | Nick | True North
2026-12-06 | FOCUS | Living Playbook | Record the chapter
"""
    assert parse(only_move)['waiting_on_nick'] == []


def test_quiet_only_active_or_building_older_than_three_days():
    text = """
2026-12-01 | LFG Founders | Active | 1/2 | Quiet lane | Nick | LFG
2026-12-02 | Design-system lock | Building | 1/2 | Also quiet | Nick | True North
2026-12-03 | Qualoo Pipeline | Building | 1/2 | Exactly three days | Nick | Qualoo
2026-12-04 | IRL workshops | Waiting | 1/2 | Waiting is not quiet | Nick | Qualoo
2026-12-06 | Living Playbook | Active | 1/2 | Fresh | Nick | True North
"""
    data = parse(text)
    quiet = {p['name']: p['quiet'] for p in data['projects']}
    assert quiet['LFG Founders'] is True
    assert quiet['Design-system lock'] is True
    assert quiet['Qualoo Pipeline'] is False
    assert quiet['IRL workshops'] is False
    assert quiet['Living Playbook'] is False
    assert sync.is_quiet('Active', '2026-12-02', TODAY) is True
    assert sync.is_quiet('Active', '2026-12-03', TODAY) is False
    assert sync.is_quiet('Done', '2026-12-01', TODAY) is False


def test_personal_brand_items_counts_and_review_ignored():
    text = """
2026-12-01 | ITEM | Personal brand | x-1 | x | draft | Reply: @river Older line | https://x.com/river/status/1
2026-12-06 | ITEM | Personal brand | x-1 | x | draft | Reply: @river Newer line wins | https://x.com/river/status/1
2026-12-06 | ITEM | Personal brand | x-2 | x | to_review | @northstar Thanks for the note | https://x.com/northstar/status/2
2026-12-05 | ITEM | Personal brand | x-3 | x | posted | @ada Appreciate the careful read. | https://x.com/ada/status/3
2026-12-03 | ITEM | Personal brand | x-6 | x | scheduled | Friday note | https://x.com/intent/post
2026-12-06 | ITEM | Personal brand | li-1 | linkedin | reply-draft | Reply: Read this first. | https://www.linkedin.com/feed/update/1
2026-12-06 | ITEM | Personal brand | li-2 | linkedin | post-draft | Post: December note. | https://www.linkedin.com/feed/
2026-11-01 | ITEM | Personal brand | old | x | posted | @old Too old for this week | https://x.com/old/status/9
2026-12-06 | REVIEW | Personal brand | x-1 | approved
"""
    data = parse(text)
    pb = data['personal_brand']
    by_id = {i['id']: i for i in pb['items']}
    assert by_id['x-1']['text'] == '@river Newer line wins'
    assert by_id['x-1']['state'] == 'draft'
    assert by_id['x-1']['kind'] == 'reply'
    assert by_id['x-1']['handle'] == '@river'
    assert by_id['li-2']['kind'] == 'post'
    assert by_id['li-2']['state'] == 'draft'
    assert by_id['x-3']['state'] == 'posted'
    assert pb['counts'] == {'drafts_waiting': 4, 'replies_this_week': 1, 'scheduled_posts': 1}
    assert 'approved' not in json.dumps(pb)
    assert 'REVIEW' not in json.dumps(data)


def test_metrics_drop_followers_credits_and_open_prs():
    text = """
2026-12-06 | METRIC | Letters sent | 4 | Qualoo
2026-12-06 | METRIC | LinkedIn followers | 1200 | Me
2026-12-06 | METRIC | LFG open PRs | 3 | LFG
2026-12-06 | CREDITS | ignore | 9 | Me
2026-12-01 | METRIC | Letters sent | 1 | Qualoo
"""
    data = parse(text)
    assert data['metrics'] == [{'date': '2026-12-06', 'name': 'Letters sent', 'value': '4', 'scope': 'Qualoo'}]


def test_steps_supply_shipped_and_do_not_override_next():
    text = """
2026-12-06 | Living Playbook | Active | 3/5 | Record the chapter | Nick | True North
2026-12-05 | STEPS | Living Playbook | ✓ Chapter 3 is live; A different next; Later | Nick
"""
    row = parse(text)['projects'][0]
    assert row['shipped'] == 'Chapter 3 is live'
    assert row['next'] == 'Record the chapter'


def test_empty_doc():
    data = parse('')
    assert data['bots'] == {}
    assert data['projects'] == []
    assert data['archive'] == []
    assert data['focus'] == []
    assert data['waiting_on_nick'] == []
    assert data['links'] == []
    assert data['latest'] == []
    assert data['metrics'] == []
    assert data['personal_brand']['items'] == []
    assert data['personal_brand']['counts'] == {'drafts_waiting': 0, 'replies_this_week': 0, 'scheduled_posts': 0}
    assert data['week'] == 0


def test_bot_block_matches_the_team_page_rules():
    text = """
2026-12-01 | Systems Lead | Building | 1/8 | First | Systems Lead | Ops
2026-12-03 | Systems Lead | Building | 3/8 | Second | Systems Lead | Ops
2026-12-05 | NEEDS | Systems Lead | Approve the repo name? | Yes | Systems Lead
2026-12-04 | TASK | Qualoo Design Lead | Refresh the palette | Nick
2026-12-02 | NEEDS | Product Marketer | Already answered? | No | Product Marketer
2026-12-06 | ANSWERED | Product Marketer | Approved: go | Nick
"""
    data = parse(text)
    lead = data['bots']['Systems Lead']
    assert lead['num'] == '3/8'
    assert lead['text'] == 'Second'
    assert lead['su'] == {'delta': 2, 'status': 'Building'}
    assert lead['need']['question'] == 'Approve the repo name?'
    assert 'task' not in lead
    assert data['week'] == 2
    design = data['bots']['Qualoo Design Lead']
    assert design['task']['text'] == 'Refresh the palette'
    assert 'num' not in design
    assert 'Product Marketer' not in data['bots']


def test_bot_number_hidden_when_there_is_no_fraction(tmp_path=None):
    text = "2026-12-05 | Chief of Staff | Active | | Hold the morning brief | Chief of Staff | Ops\n"
    bot = parse(text)['bots']['Chief of Staff']
    assert bot['num'] is None
    assert bot['text'] == 'Hold the morning brief'


def test_sample_file_matches_the_overview_rules():
    path = os.path.join(ROOT, 'scripts', 'sample-status.txt')
    data = parse(open(path, encoding='utf-8').read(), doc='https://docs.google.com/document/d/sample-status/edit')
    assert [m['project'] for m in data['focus']] == ['Qualoo University', 'Living Playbook', 'Web3 Weekly']
    assert [w['project'] for w in data['waiting_on_nick']] == ['IRL workshops']
    quiet = sorted(p['name'] for p in data['projects'] if p['quiet'])
    assert quiet == ['Design-system lock', 'LFG Founders']
    assert 'Eco-Quest' in names(data, 'archive') and 'DEGENBERG' in names(data, 'archive')
    clusters = {p['cluster'] for p in data['projects']}
    assert {'true-north', 'qualoo-education', 'qualoo-admin', 'qualoo-workstream', 'lfg', 'web3-weekly'} <= clusters
    playbook = next(p for p in data['projects'] if p['name'] == 'Living Playbook')
    assert playbook['next'] == 'Record the chapter 4 walkthrough'
    assert playbook['num'] == '3/5'
    assert playbook['shipped'] == 'Chapter 3 is live'
    assert playbook['due'] == '2026-12-12'
    blob = json.dumps(data)
    for hidden in ('TrueNorthED', 'Weekly AGENCY', 'Playbook companion', 'Keith', 'CONTENT', 'IRL workshops &', 'followers', 'open PR', 'Old step'):
        assert hidden not in blob
    # The real podcast lane stays. The ghost combined name does not.
    assert 'Qualoo podcast' in names(data)
    assert data['personal_brand']['counts']['drafts_waiting'] == 4
    assert data['personal_brand']['counts']['scheduled_posts'] == 1
    assert data['bots']['Chief of Staff']['num'] is None
    assert data['bots']['Systems Lead']['num'] == '4/8'
    assert data['week'] == 3
    assert data['metrics'][0]['name'] == 'Letters sent'
    assert any(l['label'] == 'Qualoo Outreach Hub' for l in data['links'])
    # Newest item line wins for the same id, and a REVIEW line does not remove it.
    x1 = next(i for i in data['personal_brand']['items'] if i['id'] == 'x-1')
    assert 'newer' not in x1['text'].lower()
    assert 'older' not in x1['text'].lower()
    assert 'December note is up' in x1['text']


def test_sample_json_matches_parser_except_timestamp():
    sample = os.path.join(ROOT, 'data', 'sample.json')
    if not os.path.exists(sample):
        pytest.skip('data/sample.json is generated by sync_status.py')
    disk = json.load(open(sample, encoding='utf-8'))
    text = open(os.path.join(ROOT, 'scripts', 'sample-status.txt'), encoding='utf-8').read()
    fresh = sync.stamp(parse(text, doc=disk.get('doc', '')))
    disk.pop('updated', None)
    fresh.pop('updated', None)
    assert disk == fresh


def test_writer_does_not_touch_the_password_gate(tmp_path, monkeypatch):
    enc_path = os.path.join(ROOT, 'data', 'status.enc.json')
    locked_path = os.path.join(ROOT, 'data', 'status.json')
    enc_before = open(enc_path, 'rb').read()
    locked_before = open(locked_path, 'rb').read()
    monkeypatch.delenv('CC_PASSWORD', raising=False)
    out = tmp_path / 'status.json'
    sync.main(['scripts/sample-status.txt', '--out', str(out), '--today', '2026-12-06', '--doc', 'https://example.com/doc'])
    written = json.loads(out.read_text())
    assert written['bots']
    assert written['projects']
    assert not (tmp_path / 'status.enc.json').exists()
    assert open(enc_path, 'rb').read() == enc_before
    assert open(locked_path, 'rb').read() == locked_before


def test_large_doc_stays_fast():
    import time
    lines = ['True North: Living Playbook\n']
    for i in range(3000):
        day = 1 + (i % 27)
        lines.append(f'2026-11-{day:02d} | Living Playbook | Active | {i % 5}/9 | Step {i} | Nick | True North\n')
    started = time.perf_counter()
    data = parse(''.join(lines))
    elapsed = time.perf_counter() - started
    assert data['projects'][0]['name'] == 'Living Playbook'
    assert elapsed < 1.5
