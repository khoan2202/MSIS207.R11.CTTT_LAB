import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";

// npm run pusher:local — máy chủ nói giao thức Pusher Channels tối giản để chạy lab khi chưa có tài khoản.
// Client vẫn là pusher-js thật, server vẫn là thư viện pusher thật; đổi sang Pusher thật chỉ cần sửa .env.
// CHỈ dùng trên máy cá nhân.
const PORT = Number(process.env.PUSHER_LOCAL_PORT ?? 6001);
const KEY = process.env.PUSHER_KEY ?? "local-key";
const SECRET = process.env.PUSHER_SECRET ?? "local-secret";

const channels = new Map(); // tên kênh -> Set<socket>
let opened = 0;
const log = (text) => console.log(`${new Date().toISOString().slice(11, 23)} ${text}`);
const send = (ws, event, data, channel) => ws.send(JSON.stringify({ event, channel, data: typeof data === "string" ? data : JSON.stringify(data) }));

function isSigned(req, url, body) {
  const params = [...url.searchParams].filter(([k]) => k !== "auth_signature").sort(([a], [b]) => (a < b ? -1 : 1));
  const text = [req.method, url.pathname, params.map(([k, v]) => `${k}=${v}`).join("&")].join("\n");
  const expected = Buffer.from(createHmac("sha256", SECRET).update(text).digest("hex"));
  const actual = Buffer.from(url.searchParams.get("auth_signature") ?? "");
  return (
    url.searchParams.get("auth_key") === KEY &&
    url.searchParams.get("body_md5") === createHash("md5").update(body).digest("hex") &&
    actual.length === expected.length &&
    timingSafeEqual(actual, expected)
  );
}

const http = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  let body = "";
  for await (const chunk of req) body += chunk;
  const reply = (status, data) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
  if (req.method !== "POST" || !/^\/apps\/[^/]+\/events$/.test(url.pathname)) return reply(404, {});
  if (!isSigned(req, url, body)) return reply(401, { error: "Sai chữ ký" });
  const { name, data, channel, channels: names = [channel] } = JSON.parse(body);
  for (const n of names) {
    const sockets = channels.get(n) ?? new Set();
    for (const ws of sockets) send(ws, name, data, n);
    log(`EVENT ${name} -> ${n} (${sockets.size} socket)`);
  }
  reply(200, {});
});

const wss = new WebSocketServer({ server: http });
wss.on("connection", (ws, req) => {
  if (new URL(req.url, "http://localhost").pathname !== `/app/${KEY}`) return ws.close(4001, "Sai key");
  opened += 1;
  const id = opened;
  log(`OPEN  #${id} (đang mở: ${wss.clients.size})`);
  send(ws, "pusher:connection_established", { socket_id: `1.${id}`, activity_timeout: 120 });
  ws.on("message", (raw) => {
    const { event, data } = JSON.parse(raw);
    if (event === "pusher:ping") send(ws, "pusher:pong", {});
    if (event === "pusher:subscribe") {
      if (!channels.has(data.channel)) channels.set(data.channel, new Set());
      channels.get(data.channel).add(ws);
      send(ws, "pusher_internal:subscription_succeeded", {}, data.channel);
      log(`SUB   #${id} ${data.channel}`);
    }
    if (event === "pusher:unsubscribe") channels.get(data.channel)?.delete(ws);
  });
  ws.on("close", () => {
    for (const set of channels.values()) set.delete(ws);
    log(`CLOSE #${id} (đang mở: ${wss.clients.size})`);
  });
});

http.listen(PORT, "127.0.0.1", () => console.log(`Pusher giả lập: ws://127.0.0.1:${PORT}`));
