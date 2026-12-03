# Spirit Clash game server (Cloudflare) — setup

Every online match gets its own small **server room on Cloudflare**, named after the 5-letter game code. The host and the joiner
both connect to it over a secure WebSocket and the room passes their messages across. It replaces the slow free public relays
(the "VIA BACKUP RELAY" link), and school Wi-Fi that blocks direct links still lets it through.

- **What runs where**: the host's browser still runs the match (it decides every hit). The server only relays, so it stays tiny.
- **When it's used**: by default the game still tries a **direct** link first (fastest when it works). If that fails, it goes
  through the server, and the public relays are only a last resort. To send **every** match through the server, set
  `SERVER_ONLY = true` in `index.html` (or add `?serveronly=1` to the address to try it).
- **Cost: $0.** It runs on Cloudflare's **Workers Free** plan, which needs no card and never charges. The free plan gives
  100,000 Durable Object requests a day; a match through the server uses about 11,000 an hour (Cloudflare counts 20 WebSocket
  messages as 1 request), so roughly **9 hours of server matches a day**. Past that, joining through the server fails until
  midnight UTC and the game falls back to the public relays. Direct matches don't use the server at all.
  Stay on the free plan: on the paid plan ($5/month) the same usage would be billed.
- **Code**: [`worker.js`](worker.js) (the Worker and the `Room` Durable Object), [`wrangler.toml`](wrangler.toml) (its settings).

## Deploy (about 5 minutes, needs Node.js)

From a terminal in this `server` folder:

```
npx wrangler login
npx wrangler deploy
```

`login` opens a Cloudflare page in your browser: sign in and press **Allow**. `deploy` uploads the server and prints its address,
like `https://cursed-clash-server.<your-name>.workers.dev`. (The first time, Cloudflare may ask you to pick that `<your-name>`.)

**No Node.js?** Use the dashboard instead: **Workers & Pages** → **Create** → **Import a repository** → pick
`waterloolou/Cursed_Clash` → set **Root directory** (under advanced settings) to `server` → **Deploy**. It redeploys by itself on
every push.

### Check it
Open the address in a browser tab. It should show `{"ok":true,"name":"cursed-clash-server","turn":false}`.

### Try it before switching it on
Open the game on both computers with the address added, e.g.
`https://waterloolou.github.io/Cursed_Clash/?server=https://cursed-clash-server.<your-name>.workers.dev&serveronly=1`.
Host and join: the bottom line should say **VIA CLOUDFLARE SERVER**. Compare the ping with a normal (direct) match.

### Switch it on
Set `GAME_SERVER` in `index.html` to the address (search for `const GAME_SERVER`), commit and push. Or send the address to Claude.

## Settings (optional)
- **Another site** (a test copy): in `wrangler.toml`, `ALLOWED_ORIGINS = "https://waterloolou.github.io,https://other.site"`.
  `localhost` and the downloaded game (opened from a file) are always allowed.
- **Cloudflare TURN relay** (the older Oct 24 option, for the direct link): the same server hands out TURN logins at `/turn` if you
  add `TURN_KEY_ID` (text) and `TURN_KEY_API_TOKEN` (secret) under the Worker's **Settings → Variables and Secrets**. TURN is a
  separate Cloudflare product: the first 1,000 GB a month are free, then it's billed per GB, so add a billing alert first.
  Without those two settings `/turn` just answers 404 and the game ignores it.

## Watch it
**Workers & Pages → cursed-clash-server → Metrics** shows requests and errors. **Durable Objects** shows how much of the free
daily allowance is used.

## Revert
Set `GAME_SERVER = ''` in `index.html`. The game goes back to direct links and the public relays.
