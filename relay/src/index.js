// Aisle Rush relay: one Durable Object per room code.
// The first player in a room is the host. The host runs the game;
// this server only passes messages between the host and everyone else.
//   host -> server:   "payload" (broadcast) or "@id|payload" (to one player)
//   player -> server: "payload"  (delivered to host as "#id|payload")
//   server -> anyone: {"t":"welcome"|"join"|"leave"|"hostleft", ...}
const MAX_PLAYERS = 8;

export class Room {
  constructor(ctx, env) { this.ctx = ctx; }

  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    const socks = this.ctx.getWebSockets();
    if (socks.length >= MAX_PLAYERS) return new Response("Room is full", { status: 403 });
    const host = !socks.some(w => w.deserializeAttachment()?.host);
    const id = crypto.randomUUID().slice(0, 8);
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, host });
    server.send(JSON.stringify({ t: "welcome", id, host }));
    if (!host) for (const w of socks) if (w.deserializeAttachment()?.host) w.send(JSON.stringify({ t: "join", id }));
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 65536) return;
    const me = ws.deserializeAttachment();
    if (!me) return;
    for (const w of this.ctx.getWebSockets()) {
      if (w === ws) continue;
      const other = w.deserializeAttachment();
      try {
        if (me.host) {
          if (msg[0] === "@") {
            const bar = msg.indexOf("|");
            if (other?.id === msg.slice(1, bar)) w.send(msg.slice(bar + 1));
          } else w.send(msg);
        } else if (other?.host) w.send("#" + me.id + "|" + msg);
      } catch (e) {}
    }
  }

  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }

  gone(ws) {
    const me = ws.deserializeAttachment();
    if (!me || me.left) return;
    ws.serializeAttachment({ ...me, left: true });
    for (const w of this.ctx.getWebSockets()) {
      if (w === ws) continue;
      try { w.send(JSON.stringify(me.host ? { t: "hostleft" } : { t: "leave", id: me.id })); } catch (e) {}
    }
    try { ws.close(1000, "bye"); } catch (e) {}
  }
}

export default {
  async fetch(req, env) {
    const m = new URL(req.url).pathname.match(/^\/room\/([A-Za-z0-9]{4,8})$/);
    if (!m) return new Response("Aisle Rush relay is running.", { headers: { "content-type": "text/plain" } });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1].toUpperCase())).fetch(req);
  },
};
