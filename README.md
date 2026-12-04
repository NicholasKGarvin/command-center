# Command Center team

Standalone page. No account, no backend, no build step. Open `index.html` through any static host.

- `data/status.json` is the only data source. Bots (or Grok Bot) write it; the page reads it every 60 seconds.
- `assets/` holds the pencil logo, Nick's photo and the 12 bot avatars.

## status.json shape

```json
{
  "waiting": 2,
  "week": 6,
  "bots": {
    "Systems Lead": { "text": "Building the status writer", "num": "3/8", "days": 0, "when": "today", "need": { "question": "Approve the repo name?" } }
  }
}
```

`days` is days since last activity (0 = today). Bots missing from `bots` show as quiet.
Preview locally: `python3 -m http.server 8000`, then open http://localhost:8000
