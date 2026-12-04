# Command Center team

Standalone page. No account, no backend, no build step. Any static host serves it.

```
index.html            page shell and panel styles
team.js               the constellation, phone list, standup, cluster focus, approve / task buttons
data/status.json      the only data the page reads (refreshed every 60 seconds)
scripts/sync_status.py  turns the Status doc text into data/status.json
assets/               pencil logo, Nick's photo, 12 bot avatars
```

## Preview

```
python3 -m http.server 8000     # then open http://localhost:8000
```

## Refresh the data from the Status doc

1. Export the Status doc as plain text (File, Download, Plain text) to `status.txt`.
2. `CC_PASSWORD='<password>' python3 scripts/sync_status.py status.txt --doc "<doc URL>"` (needs `pip install cryptography`)
3. Commit and push `data/status.enc.json` and `data/status.json`.

The page is password gated: the data is AES-GCM encrypted in `data/status.enc.json` and decrypted in the browser. Without `CC_PASSWORD` the script writes plain `data/status.json` and the gate is off.

A bot shows up when a line's PROJECT column equals its exact name:

```
DATE | Systems Lead | Building | 3/8 | NEXT STEP | Systems Lead | Priorities & Ops
DATE | NEEDS | Product Marketer | yes/no question | recommended answer | Product Marketer
DATE | TASK | Qualoo Design Lead | one sentence | Nick
DATE | ANSWERED | Product Marketer | Approved: ... | Nick
```

NEEDS and TASK lines expire after 14 days or when answered. Lines mentioning school work are skipped, so they never reach this page.

## Automating it (Grok Bot)

Ask Grok Bot to run step 2 on a schedule from a copy of this repo and push `data/status.json`. The page picks up the change within a minute.

## status.json shape

```json
{
  "doc": "https://docs.google.com/document/d/.../edit",
  "week": 6,
  "bots": {
    "Systems Lead": { "date": "2026-12-03", "num": "3/8", "text": "Building the status writer", "sig": "...", "su": { "delta": 1, "status": "Building" }, "need": { "bot": "Systems Lead", "date": "2026-12-03", "question": "Approve repo name?", "rec": "Yes" }, "task": { "text": "..." } }
  }
}
```

Bots missing from `bots` show as quiet.
