// Spirit Clash — game server (Cloudflare Worker + Durable Objects)
//
// Every online match gets its own little server room on Cloudflare, named after the 5-letter game code. The host's browser and
// the joiner's browser both connect to that room over a WebSocket, and the room passes their messages straight across. Nothing
// goes through the overloaded free public relays any more, and school Wi-Fi that blocks direct links still lets this through
// (it's an ordinary secure web connection).
//
// The host's browser still runs the match (it decides every hit); the room only relays. That keeps the server tiny and free.
//
// Routes
//   GET /                       → {"ok":true,...}  (check that it's up)
//   GET /room/<CODE>?role=host  → WebSocket for the host of game CODE
//   GET /room/<CODE>?role=guest&id=<id> → WebSocket for a joiner / spectator
//   GET /turn                   → short-lived Cloudflare TURN login (only if TURN_KEY_ID / TURN_KEY_API_TOKEN are set; optional)
//
// Wire format (all text frames)
//   host → room   'D<id>\n<data>'  send <data> to guest <id>        'X<id>'  close guest <id>
//   room → host   'J<id>'          guest <id> connected              'L<id>'  guest <id> left
//                 'D<id>\n<data>'  data from guest <id>
//   guest ↔ room  the data itself, nothing added
//   room → either '!<reason>' just before the room closes that socket (also given as the close code, but some networks lose
//                 close codes): guest '!nohost' 4004 · '!hostleft' 4001 · '!kicked' 4003 · '!replaced' 4009 · '!full' 4008,
//                 host '!taken' 4009. Game data is always JSON, so it never starts with '!'.
//
// Settings (wrangler.toml [vars] or the dashboard)
//   ALLOWED_ORIGINS  comma-separated sites allowed to connect. Default: https://waterloolou.github.io
//                    localhost and the downloaded file (Origin "null") are always allowed.
//
// Setup: server/README.md

import { DurableObject } from 'cloudflare:workers';

const MAX_GUESTS = 8;                 // 1 opponent + spectators
const MAX_MSG = 4 * 1024 * 1024;      // a full snapshot with terrain is well under this
const TURN_TTL = 86400;

function bye(ws, code, reason){ try{ ws.send('!' + reason); }catch(e){} try{ ws.close(code, reason); }catch(e){} }

function originOK(req, env){
  const origin = req.headers.get('Origin');
  if(origin === null) return true;                       // not a browser (curl, a health check): nothing to protect here
  if(origin === 'null' || origin === 'file://') return true;   // the downloaded game (2D from a file, or the 3D app)
  if(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  const allowed = (env.ALLOWED_ORIGINS || 'https://waterloolou.github.io').split(',').map(s => s.trim()).filter(Boolean);
  return allowed.includes(origin);
}

export default {
  async fetch(req, env){
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': originOK(req, env) && origin ? origin : 'https://waterloolou.github.io',
                   'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store' };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if(req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if(url.pathname === '/' || url.pathname === '/health') return json({ ok: true, name: 'cursed-clash-server', turn: !!(env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN) });

    const m = url.pathname.match(/^\/room\/([A-Z0-9]{5})$/);
    if(m){
      if(req.headers.get('Upgrade') !== 'websocket') return json({ error: 'expected a WebSocket' }, 426);
      if(!originOK(req, env)) return json({ error: 'origin not allowed' }, 403);
      const role = url.searchParams.get('role');
      if(role !== 'host' && role !== 'guest') return json({ error: 'role must be host or guest' }, 400);
      if(role === 'guest' && !/^[a-z0-9]{4,16}$/.test(url.searchParams.get('id') || '')) return json({ error: 'bad id' }, 400);
      const stub = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
      return stub.fetch(req);
    }

    if(url.pathname === '/turn'){
      if(!originOK(req, env)) return json({ error: 'origin not allowed' }, 403);
      if(!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return json({ error: 'TURN not set up (optional)' }, 404);
      let r;
      try{
        r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
          method: 'POST', headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ttl: TURN_TTL }) });
      }catch(e){ return json({ error: 'could not reach Cloudflare TURN' }, 502); }
      if(!r.ok) return json({ error: 'Cloudflare TURN refused the key', status: r.status }, 502);
      const data = await r.json();
      const list = Array.isArray(data.iceServers) ? data.iceServers : [data.iceServers];
      const iceServers = list.filter(Boolean).map(s => ({ ...s, urls: [].concat(s.urls).filter(u => !/:53(\?|$)/.test(u)) }));   // browsers block port 53
      return json({ iceServers, ttl: TURN_TTL });
    }

    return json({ error: 'not found' }, 404);
  },
};

// One room per game code. Uses the hibernation API: between messages the room costs nothing, and the sockets stay open.
export class Room extends DurableObject {
  async fetch(req){
    const url = new URL(req.url);
    const role = url.searchParams.get('role'), id = url.searchParams.get('id') || '';
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);

    if(role === 'host'){
      // a code is one host's. A second host with the same code (very rare) is turned away; the game picks a new code.
      const old = this.ctx.getWebSockets('host');
      if(old.length){ this.ctx.acceptWebSocket(server, ['dead']); bye(server, 4009, 'taken'); return new Response(null, { status: 101, webSocket: client }); }
      this.ctx.acceptWebSocket(server, ['host']);
      server.serializeAttachment({ role: 'host' });
      return new Response(null, { status: 101, webSocket: client });
    }

    // guest
    const host = this.ctx.getWebSockets('host')[0];
    this.ctx.acceptWebSocket(server, ['g:' + id]);
    server.serializeAttachment({ role: 'guest', id });
    if(!host){ bye(server, 4004, 'nohost'); return new Response(null, { status: 101, webSocket: client }); }
    for(const ws of this.ctx.getWebSockets('g:' + id)) if(ws !== server) bye(ws, 4009, 'replaced');   // same player reloaded
    const guests = this.ctx.getWebSockets().filter(ws => { const a = ws.deserializeAttachment(); return a && a.role === 'guest'; });
    if(guests.length > MAX_GUESTS){ bye(server, 4008, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    try{ host.send('J' + id); }catch(e){}
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, msg){
    if(typeof msg !== 'string') return;                 // the game only sends text
    if(msg.length > MAX_MSG){ try{ ws.close(1009, 'too big'); }catch(e){} return; }
    const a = ws.deserializeAttachment(); if(!a) return;
    if(a.role === 'host'){
      const kind = msg[0], nl = msg.indexOf('\n');
      const to = kind === 'D' ? msg.slice(1, nl < 0 ? msg.length : nl) : msg.slice(1);
      for(const g of this.ctx.getWebSockets('g:' + to)){
        try{
          if(kind === 'D' && nl >= 0) g.send(msg.slice(nl + 1));
          else if(kind === 'X') bye(g, 4003, 'kicked');
        }catch(e){}
      }
      return;
    }
    if(a.role === 'guest'){
      const host = this.ctx.getWebSockets('host')[0];
      if(host) try{ host.send('D' + a.id + '\n' + msg); }catch(e){}
    }
  }

  async webSocketClose(ws, code){
    const a = ws.deserializeAttachment(); if(!a) return;
    if(a.role === 'host'){
      for(const g of this.ctx.getWebSockets()) if(g !== ws){ const b = g.deserializeAttachment(); if(b && b.role === 'guest') bye(g, 4001, 'hostleft'); }
    } else if(a.role === 'guest'){
      const host = this.ctx.getWebSockets('host')[0];
      // only report a leave if this was the guest's live socket (not one replaced by a reload)
      if(host && !this.ctx.getWebSockets('g:' + a.id).some(s => s !== ws)) try{ host.send('L' + a.id); }catch(e){}
    }
    try{ ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); }catch(e){}
  }

  async webSocketError(ws){ try{ await this.webSocketClose(ws, 1011); }catch(e){} }
}
