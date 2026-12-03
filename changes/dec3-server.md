# Dec 3 — Cloudflare game server

**Problem**: when two computers can't link directly, online matches went through free public MQTT brokers (HiveMQ, Mosquitto,
EMQX) shared with the whole internet: slow, and sometimes down.

## What changed
- **New `server/worker.js` + `server/wrangler.toml`**: a Cloudflare Worker with a `Room` Durable Object (SQLite-backed, so it runs
  on the Workers Free plan). `GET /room/<CODE>?role=host|guest&id=…` opens a WebSocket to the room for that game code. The room
  relays text frames: host → `D<id>\n<data>` / `X<id>` (close a guest); room → host `J<id>` / `L<id>` / `D<id>\n<data>`; guest ↔ room
  is the raw data. Before closing a socket the room sends `!<reason>` (`nohost`, `hostleft`, `kicked`, `replaced`, `full`, `taken`)
  and a close code. Uses the hibernation API, checks `Origin` (`ALLOWED_ORIGINS`, plus localhost and file pages), max 8 guests,
  4 MB per message. `GET /` is a health check. `GET /turn` replaces `server/turn-worker.js` (removed) and only works if the TURN
  key settings are added.
- **`index.html`** (search `CLOUDFLARE GAME SERVER (Dec 3)`):
  - `GAME_SERVER` (empty = off), `SERVER_ONLY`, `serverURL()`, `serverOnly()`, `ServerConn` (looks like a PeerJS DataConnection,
    like `RelayConn`), `serverHostStart`, `serverJoin`, `serverStop` (called from `relayStopAll`).
  - Host: opens its room next to PeerJS and the MQTT relay (server-only: the room alone). Code taken → new code. Reconnects if the
    link to the server drops.
  - Joiner: direct link first (timeout 6s instead of 9s when a server is set), then the server, then the public relays.
    Server-only goes straight to the server.
  - Server links are `relay` links with `route = 'server'`: ~30 snapshots/s (public relay 25), inputs every 33ms.
  - Status line and FPS meter: **VIA CLOUDFLARE SERVER** / **CLOUDFLARE SERVER**. Wiki lag paragraph updated.
  - `turnURL()` also asks `<GAME_SERVER>/turn` when no TURN endpoint is set.
  - URL switches: `?server=<url>`, `?server=0`, `?serveronly=1`.

## Tests
- Server run locally with `wrangler dev`, raw WebSocket checks: no host → `!nohost`; second host → `!taken`; join, data both ways,
  300 KB message, kick, host leaving.
- The game's own server-link code (cut from `index.html`) run against it in Node: link, welcome queued until the game listens,
  inputs and snapshots both ways, guest leaves / host leaves / host kicks, ~2 ms round trip locally.
- `index.html` scripts parse. **Not run**: the browser suites (`net.js`, `smoke.js`) — no browser available in that session.
  Run `node net.js` before relying on it, and try `?serveronly=1` on two computers.

## Revert
`GAME_SERVER = ''`. To remove fully: delete the `CLOUDFLARE GAME SERVER (Dec 3)` block, the `serverHostStart` / `sOnly` lines in
`netHost`, the server branch in `netJoin`'s fallback, and the `route==='server'` checks.
