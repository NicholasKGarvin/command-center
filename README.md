# Command Center

Static board for Nick. No account, no backend, no build step. Any static host can serve it.

```
index.html              Overview
team.html               Team map (constellation, standup, copy-to-doc actions)
archive.html            Completed / Killed
overview.js archive.js  page renderers
gate.js                 password gate shared by Overview and Archive
team.js                 team map
cc.css                  the gray field and dark glass cards
data/status.json        unlocked data, or {"locked": true} when the gate is on
data/status.enc.json    AES-GCM ciphertext (PBKDF2 in the browser)
data/sample.json        synthetic preview, generated from scripts/sample-status.txt
scripts/sync_status.py  turns a Status doc export into that JSON
scripts/sample-status.txt
assets/                 pencil logo, Nick's photo, bot avatars, Inter
```

The header on every page reads **Team · Archive**.

## Preview

The live board stays behind the password. Sample data is a separate file:

```
python3 -m http.server 8000
```

Open `http://localhost:8000/?preview=1` for the Overview, `team.html?preview=1` for the team map, and `archive.html?preview=1` for the archive. `?preview=1` reads only `data/sample.json`. It does not decrypt `data/status.enc.json`.

Regenerate the sample (the date locks the "this week" and "gone quiet" windows to 6 Dec 2026):

```
python3 scripts/sync_status.py scripts/sample-status.txt --out data/sample.json --today 2026-12-06 --doc "https://docs.google.com/document/d/sample-status/edit"
```

## Refresh the live data

1. Export the Status doc as plain text (File, Download, Plain text).
2. `CC_PASSWORD='…' python3 scripts/sync_status.py status.txt --doc "<doc URL>"` (needs `pip install cryptography`).
3. Commit `data/status.enc.json` and `data/status.json` only. Do not commit the password or the plain export if it holds private lines.

Without `CC_PASSWORD` the script writes plain `data/status.json` and the gate is off. With it, the script writes `data/status.enc.json` beside the output and sets `data/status.json` to `{"locked": true}`.

Tests:

```
python3 -m pytest tests/
```

## What the Overview shows

Nick's moves (at most 3, from this week), Waiting on Nick when that list is not the same items, area clusters, a Personal brand card, Latest, Quick links, Gone quiet, and Proof of work. Search is Command-K or Ctrl-K.

Personal brand pills only open X or LinkedIn. The page never posts and never writes a line back to the Status doc.

Gone quiet is Active or Building lanes whose newest line is more than 3 days old. The panel is omitted when nothing qualifies. A number is omitted when the doc has no fraction for that row.

"This week" is a rolling 7 days either side of the Seoul date the sync used, matching the existing bot week window.

## Status doc lines

Newest line per project wins: a later date wins, and on the same date the later line wins. The top of the doc maps areas:

```
True North: Living Playbook, True North Academy
Qualoo education: Qualoo University, Qualoo podcast
Parked: …
Not tracked: …
```

```
DATE | PROJECT | STATUS | DONE/TOTAL | NEXT STEP | SOURCE | BRAND | due YYYY-MM-DD
DATE | STEPS | PROJECT | ✓ done; next; later | SOURCE
DATE | LATEST | Brand | Issue # · Title | https://…
DATE | LINK | PROJECT | Label | https://…
DATE | FOCUS | PROJECT | what Nick will do today
DATE | METRIC | name | number | Me or BRAND
DATE | ITEM | Personal brand | id | channel | status | first line of text | https://…
DATE | NEEDS | BOT | question | recommended answer | SOURCE
DATE | ANSWERED | BOT | decision | Nick
DATE | TASK | BOT | text | Nick
```

STATUS is Active, Building, Waiting, Decide, Done, Killed, Reopen, or Paused. ITEM status is `draft`, `to_review`, `scheduled`, `posted`, `delivered`, `reply-draft`, or `post-draft`. A `Reply:` or `Post:` prefix on the text sets the kind. REVIEW and CREDITS lines are ignored.

Done and Killed lanes go to the archive. Parked, Not tracked, paused, ghost names, and lanes with no STATUS line stay off both pages. Lines that match the school filter are dropped before anything is written.

A bot shows up when PROJECT equals its exact name. NEEDS and TASK lines expire after 14 days or when a later ANSWERED line names that bot. Bot numbers come only from a `done/total` fraction. An empty fraction stores `num: null`, and the team map hides that number.

## status.json shape

`bots` is unchanged. The sync adds `projects`, `archive`, `focus`, `waiting_on_nick`, `links`, `latest`, `metrics`, and `personal_brand`.

```json
{
  "doc": "https://docs.google.com/document/d/.../edit",
  "updated": "2026-12-06T09:00+09:00",
  "week": 3,
  "bots": {
    "Systems Lead": { "date": "2026-12-06", "num": "4/8", "text": "Extend the status writer", "sig": "...", "su": { "delta": 2, "status": "Building" } }
  },
  "projects": [
    { "name": "Living Playbook", "area": "True North", "cluster": "true-north", "brand": "True North", "status": "Active", "date": "2026-12-05", "num": "3/5", "next": "Record the chapter 4 walkthrough", "shipped": "Chapter 3 is live", "due": "2026-12-12", "quiet": false }
  ],
  "archive": [],
  "focus": [ { "date": "2026-12-06", "project": "Qualoo University", "text": "Review the university outline" } ],
  "waiting_on_nick": [],
  "links": [],
  "latest": [],
  "metrics": [],
  "personal_brand": { "counts": { "drafts_waiting": 0, "replies_this_week": 0, "scheduled_posts": 0 }, "items": [] }
}
```

Bots missing from `bots` show as quiet on the team map.
