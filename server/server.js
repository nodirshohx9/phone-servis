'use strict';
// Phone Servis uzatish serveri.
// Xabarlar mazmunini ko'rmaydi: faqat shifrlangan paketlarni egasiga yetkazadi,
// egasi tarmoqda bo'lmasa vaqtincha diskda saqlaydi va yetkazilgach o'chiradi.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const { subtle } = crypto.webcrypto;
const PORT = Number(process.env.PORT) || 8787;
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const MAX_FRAME = 22 * 1024 * 1024;
const MAX_QUEUE_BYTES = 200 * 1024 * 1024;
const MAX_QUEUE_ITEMS = 2000;
const MAX_USERS = 500;

if (ADMIN_KEY.length < 12) {
  console.error("ADMIN_KEY muhit o'zgaruvchisini kiriting (kamida 12 belgi).");
  process.exit(1);
}

const QUEUE = path.join(DATA, 'queue');
const STATE = path.join(DATA, 'state.json');
fs.mkdirSync(QUEUE, { recursive: true });

const isId = (s) => typeof s === 'string' && /^[0-9a-f]{32}$/.test(s);
const isMsgId = (s) => typeof s === 'string' && /^[\w-]{8,40}$/.test(s);
const sha = (b) => crypto.createHash('sha256').update(b).digest();

/* ---------- holat ---------- */
let state = { admin: null, users: {}, policy: null };
try {
  state = Object.assign(state, JSON.parse(fs.readFileSync(STATE, 'utf8')));
} catch (e) {
  if (e.code !== 'ENOENT') console.error("Holat faylini o'qib bo'lmadi:", e.message);
}
let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    fs.writeFileSync(STATE + '.tmp', JSON.stringify(state));
    fs.renameSync(STATE + '.tmp', STATE);
  }, 300);
}

/* ---------- navbat: id -> Map(xabarId -> {file,size}) ---------- */
const queues = new Map();
for (const id of fs.readdirSync(QUEUE)) {
  if (!isId(id)) continue;
  const q = new Map();
  for (const f of fs.readdirSync(path.join(QUEUE, id)).sort()) {
    const file = path.join(QUEUE, id, f);
    if (f.endsWith('.tmp')) fs.rmSync(file, { force: true });
    else q.set(f.slice(f.indexOf('_') + 1), { file, size: fs.statSync(file).size });
  }
  queues.set(id, q);
}
function enqueue(to, msgId, frame) {
  let q = queues.get(to);
  if (!q) queues.set(to, (q = new Map()));
  if (q.has(msgId)) return true;
  let bytes = frame.length;
  for (const it of q.values()) bytes += it.size;
  if (bytes > MAX_QUEUE_BYTES || q.size >= MAX_QUEUE_ITEMS) return false;
  const dir = path.join(QUEUE, to);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${String(Date.now()).padStart(15, '0')}_${msgId}`);
  fs.writeFileSync(file + '.tmp', frame);
  fs.renameSync(file + '.tmp', file);
  q.set(msgId, { file, size: frame.length });
  return true;
}
function dequeue(id, msgId) {
  const it = queues.get(id)?.get(msgId);
  if (!it) return;
  queues.get(id).delete(msgId);
  fs.rmSync(it.file, { force: true });
}
function dropQueue(id) {
  queues.delete(id);
  if (isId(id)) fs.rmSync(path.join(QUEUE, id), { recursive: true, force: true });
}

/* ---------- ulanishlar ---------- */
const online = new Map(); // id -> ws
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

async function pump(id) {
  const ws = online.get(id);
  if (!ws) return;
  if (ws.pumping) { ws.again = true; return; }
  ws.pumping = true;
  try {
    do {
      ws.again = false;
      const q = queues.get(id);
      if (!q) break;
      for (const [msgId, it] of q) {
        if (ws.sentIds.has(msgId)) continue;
        if (ws.readyState !== 1) return;
        ws.sentIds.add(msgId);
        let buf;
        try { buf = await fs.promises.readFile(it.file); } catch { continue; }
        await new Promise((ok) => ws.send(buf, ok));
      }
    } while (ws.again);
  } finally {
    ws.pumping = false;
  }
}

const blocked = (id) => !!state.policy?.blocked.includes(id);
const removed = (id) => !!state.policy?.removed.includes(id);
function record(id) {
  const u = id === state.admin?.id ? state.admin : state.users[id];
  const ws = online.get(id);
  const live = !!ws && !ws.away && (!ws.presence || Date.now() - ws.pulse < 12000);
  return u && { ...u, role: u === state.admin ? 'admin' : 'user', online: live };
}
function announce(id) {
  const peer = record(id);
  if (!peer) return;
  if (id === state.admin?.id) {
    for (const uid of online.keys()) if (uid !== id) send(online.get(uid), { t: 'peer', peer });
  } else send(online.get(state.admin?.id), { t: 'peer', peer });
}

const fromB64 = (s, len) => {
  const b = Buffer.from(String(s || ''), 'base64');
  if (b.length !== len) throw new Error('uzunlik');
  return b;
};

async function verify(pubRaw, sigRaw, text) {
  const key = await subtle.importKey('raw', pubRaw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  return subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sigRaw, Buffer.from(text));
}

const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40);

async function auth(ws, m) {
  const deny = (reason) => { send(ws, { t: 'denied', reason }); ws.close(4003, reason); };
  const pub = fromB64(m.signPub, 65);
  fromB64(m.dhPub, 65);
  const ok = await verify(pub, fromB64(m.sig, 64), 'ps-auth|' + ws.nonce)
    && await verify(pub, fromB64(m.dhSig, 64), 'ps-dh|' + m.dhPub);
  const name = cleanName(m.name);
  if (!ok || !name) return deny('bad');
  const id = sha(pub).toString('hex').slice(0, 32);
  const now = Date.now();
  const rec = { id, name, signPub: m.signPub, dhPub: m.dhPub, dhSig: m.dhSig, created: now, seen: now };

  if (m.adminKey !== undefined) {
    if (!crypto.timingSafeEqual(sha(String(m.adminKey)), sha(ADMIN_KEY))) {
      await new Promise((r) => setTimeout(r, 1500));
      return deny('admin');
    }
    if (state.admin?.id === id) rec.created = state.admin.created;
    else if (state.admin) online.get(state.admin.id)?.close(4001, 'almashtirildi');
    delete state.users[id];
    state.admin = rec;
  } else {
    if (removed(id)) return deny('removed');
    if (blocked(id)) return deny('blocked');
    if (id === state.admin?.id) return deny('bad');
    const old = state.users[id];
    if (!old) {
      const known = state.policy?.known.includes(id);
      if (!known && state.policy && !state.policy.open) return deny('closed');
      if (Object.keys(state.users).length >= MAX_USERS) return deny('closed');
    } else rec.created = old.created;
    state.users[id] = rec;
  }
  if (ws.readyState !== 1) return;
  save();
  clearTimeout(ws.authTimer);
  online.get(id)?.close(4001, 'yangi ulanish');
  ws.id = id;
  ws.presence = typeof m.away === 'boolean';
  ws.away = !!m.away;
  ws.pulse = Date.now();
  online.set(id, ws);
  const isAdmin = id === state.admin?.id;
  const peers = isAdmin
    ? Object.keys(state.users).map(record)
    : state.admin ? [record(state.admin.id)] : [];
  send(ws, { t: 'ready', id, peers, policy: isAdmin ? state.policy : undefined });
  announce(id);
  pump(id);
}

const idList = (a) => [...new Set((Array.isArray(a) ? a : []).filter(isId))].slice(0, 5000);

function control(ws, m) {
  const isAdmin = ws.id === state.admin?.id;
  const rec = isAdmin ? state.admin : state.users[ws.id];
  switch (m.t) {
    case 'ack':
      if (isMsgId(m.id)) dequeue(ws.id, m.id);
      break;
    case 'typing':
      if (isAdmin ? isId(m.to) : m.to === state.admin?.id) send(online.get(m.to), { t: 'typing', from: ws.id });
      break;
    case 'name': {
      const name = cleanName(m.name);
      if (rec && name) { rec.name = name; save(); announce(ws.id); }
      break;
    }
    case 'away':
      ws.presence = true;
      ws.pulse = Date.now();
      if (ws.away) break;
      ws.away = true;
      if (rec) { rec.seen = Date.now(); save(); }
      announce(ws.id);
      break;
    case 'here':
      ws.presence = true;
      ws.pulse = Date.now();
      if (!ws.away) break;
      ws.away = false;
      announce(ws.id);
      break;
    case 'policy': {
      if (!isAdmin) break;
      state.policy = { open: !!m.open, blocked: idList(m.blocked), removed: idList(m.removed), known: idList(m.known) };
      for (const id of state.policy.removed) {
        send(online.get(id), { t: 'denied', reason: 'removed' });
        online.get(id)?.close(4003, 'removed');
        if (state.users[id]) { delete state.users[id]; send(ws, { t: 'gone', id }); }
        dropQueue(id);
      }
      for (const id of state.policy.blocked) {
        send(online.get(id), { t: 'denied', reason: 'blocked' });
        online.get(id)?.close(4003, 'blocked');
      }
      save();
      break;
    }
  }
}

// Paket: [4 bayt sarlavha uzunligi][sarlavha JSON][shifrlangan qism]
function relay(ws, buf) {
  if (buf.length < 8) return;
  const n = buf.readUInt32BE(0);
  if (n > 500 || buf.length < 4 + n) return;
  const { id, to, e } = JSON.parse(buf.toString('utf8', 4, 4 + n));
  if (!isMsgId(id) || !isId(to) || to === ws.id) return;
  const adminId = state.admin?.id;
  if (ws.id === adminId) {
    if (removed(to)) return send(ws, { t: 'sent', id });
    const known = state.users[to] || state.policy?.known.includes(to);
    if (!known) return;
  } else if (to !== adminId) return;

  const head = Buffer.from(JSON.stringify({ id, from: ws.id, e: e ? 1 : 0 }));
  const len = Buffer.alloc(4);
  len.writeUInt32BE(head.length);
  const frame = Buffer.concat([len, head, buf.subarray(4 + n)]);
  if (e) {
    const target = online.get(to);
    if (target?.readyState === 1) target.send(frame);
    else send(ws, { t: 'offline', to });
    return;
  }
  if (!enqueue(to, id, frame)) return send(ws, { t: 'full', id });
  send(ws, { t: 'sent', id });
  pump(to);
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Phone Servis serveri ishlayapti\n');
});
const wss = new WebSocketServer({ server, maxPayload: MAX_FRAME });

wss.on('connection', (ws) => {
  ws.alive = true;
  ws.sentIds = new Set();
  ws.budget = 3000;
  ws.nonce = crypto.randomBytes(24).toString('base64');
  ws.authTimer = setTimeout(() => ws.close(4002, 'vaqt tugadi'), 15000);
  send(ws, { t: 'challenge', nonce: ws.nonce });
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', async (data, binary) => {
    try {
      if (--ws.budget < 0) return ws.close(4008, "so'rov ko'p");
      if (binary) { if (ws.id && online.get(ws.id) === ws) relay(ws, data); return; }
      if (data.length > 400000) return;
      const m = JSON.parse(data.toString());
      if (!ws.id) {
        if (m.t === 'auth' && !ws.authing) { ws.authing = true; await auth(ws, m); }
      } else if (online.get(ws.id) === ws) control(ws, m);
    } catch (e) {
      if (!ws.id) ws.close(4000, "noto'g'ri so'rov");
      else console.error('Paket xatosi:', e.message);
    }
  });
  ws.on('close', () => {
    clearTimeout(ws.authTimer);
    if (!ws.id || online.get(ws.id) !== ws) return;
    online.delete(ws.id);
    const rec = ws.id === state.admin?.id ? state.admin : state.users[ws.id];
    if (rec) { rec.seen = Date.now(); save(); announce(ws.id); }
  });
});

setInterval(() => {
  for (const ws of wss.clients) ws.budget = Math.min(3000, ws.budget + 100);
}, 1000).unref();
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 10000).unref();
setInterval(() => {
  const now = Date.now();
  for (const [id, ws] of online) {
    if (!ws.presence || ws.away || now - ws.pulse < 12000) continue;
    ws.away = true;
    const rec = id === state.admin?.id ? state.admin : state.users[id];
    if (rec) { rec.seen = now; save(); }
    announce(id);
  }
}, 3000).unref();

server.listen(PORT, () => console.log(`Phone Servis serveri: ${PORT}`));
