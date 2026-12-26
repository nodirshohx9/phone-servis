'use strict';
/* ---------- umumiy yordamchilar ---------- */
const PLATFORM = location.protocol === 'app:' ? 'exe' : window.Droid ? 'apk' : 'web';
const IS_ADMIN = PLATFORM === 'exe';
const MAX_FILE = 20 * 1024 * 1024;
const te = new TextEncoder();
const td = new TextDecoder();

const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e) e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((x) => x != null && x !== false && x !== '' && x !== 0));
  return e;
}
function b64(buf) {
  const u = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(s);
}
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const uid = () => crypto.randomUUID();
function pack(head, body) {
  const j = te.encode(JSON.stringify(head));
  const out = new Uint8Array(4 + j.length + body.length);
  new DataView(out.buffer).setUint32(0, j.length);
  out.set(j, 4);
  out.set(body, 4 + j.length);
  return out;
}
function unpack(u) {
  const n = new DataView(u.buffer, u.byteOffset).getUint32(0);
  return [JSON.parse(td.decode(u.subarray(4, 4 + n))), u.subarray(4 + n)];
}

/* ---------- mahalliy baza ---------- */
const DB = {
  db: null,
  open() {
    return new Promise((ok, no) => {
      const r = indexedDB.open('phone-servis', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('kv');
        r.result.createObjectStore('outbox');
        r.result.createObjectStore('msgs', { keyPath: 'id' }).createIndex('chat', ['chat', 'ts']);
      };
      r.onsuccess = () => { DB.db = r.result; ok(); };
      r.onerror = () => no(r.error);
    });
  },
  run(store, mode, fn) {
    return new Promise((ok, no) => {
      const tx = DB.db.transaction(store, mode);
      const r = fn(tx.objectStore(store));
      tx.oncomplete = () => ok(r && r.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  },
  get: (s, k) => DB.run(s, 'readonly', (o) => o.get(k)),
  keys: (s) => DB.run(s, 'readonly', (o) => o.getAllKeys()),
  put: (s, v, k) => DB.run(s, 'readwrite', (o) => (k === undefined ? o.put(v) : o.put(v, k))),
  del: (s, k) => DB.run(s, 'readwrite', (o) => o.delete(k)),
  range: (chat, before = Infinity) => IDBKeyRange.bound([chat, -Infinity], [chat, before], false, true),
  // Eng yangi xabardan orqaga qarab yuradi; fn false qaytarsa to'xtaydi.
  walk(chat, before, fn, mode = 'readonly') {
    return new Promise((ok, no) => {
      const tx = DB.db.transaction('msgs', mode);
      const r = tx.objectStore('msgs').index('chat').openCursor(DB.range(chat, before), 'prev');
      r.onsuccess = () => { const c = r.result; if (c && fn(c.value, c) !== false) c.continue(); };
      tx.oncomplete = () => ok();
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  },
  async page(chat, before, n) {
    const a = [];
    await DB.walk(chat, before, (m) => { a.push(m); return a.length < n; });
    return a.reverse();
  },
  clearChat: (chat) => DB.walk(chat, Infinity, (m, c) => { c.delete(); }, 'readwrite'),
};

/* ---------- kalitlar va shifrlash ----------
   ECDSA P-256 - shaxsni tasdiqlash, ECDH P-256 + HKDF + AES-256-GCM - xabarlar.
   Maxfiy kalitlar qurilmadan chiqmaydi (extractable: false). */
const Crypt = {
  me: null,
  cache: new Map(),
  async load() {
    let k = await DB.get('kv', 'keys');
    if (!k) {
      const sign = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
      const dh = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
      const signPub = await crypto.subtle.exportKey('raw', sign.publicKey);
      const dhPub = b64(await crypto.subtle.exportKey('raw', dh.publicKey));
      k = { sign: sign.privateKey, dh: dh.privateKey, signPub: b64(signPub), dhPub, id: await Crypt.idOf(signPub) };
      Crypt.me = k;
      k.dhSig = await Crypt.sign('ps-dh|' + dhPub);
      await DB.put('kv', k, 'keys');
    }
    Crypt.me = k;
  },
  async idOf(pub) {
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', pub));
    return [...d.subarray(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  },
  async sign(text) {
    return b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, Crypt.me.sign, te.encode(text)));
  },
  // Server yuborgan kalit haqiqatan shu shaxsniki ekanini tekshiradi
  async check(p) {
    try {
      const pub = unb64(p.signPub);
      if (await Crypt.idOf(pub) !== p.id) return false;
      const key = await crypto.subtle.importKey('raw', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(p.dhSig), te.encode('ps-dh|' + p.dhPub));
    } catch { return false; }
  },
  async key(peer) {
    if (Crypt.cache.has(peer.id)) return Crypt.cache.get(peer.id);
    const pub = await crypto.subtle.importKey('raw', unb64(peer.dhPub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, Crypt.me.dh, 256);
    const base = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt: te.encode([Crypt.me.id, peer.id].sort().join('|')), info: te.encode('phone-servis-v1') },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    Crypt.cache.set(peer.id, key);
    return key;
  },
  async seal(peer, id, obj, bytes) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: te.encode(`${Crypt.me.id}|${peer.id}|${id}`) },
      await Crypt.key(peer), pack(obj, bytes || new Uint8Array(0))));
    const out = new Uint8Array(12 + ct.length);
    out.set(iv);
    out.set(ct, 12);
    return out;
  },
  async open(peer, id, body) {
    const pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: body.slice(0, 12), additionalData: te.encode(`${peer.id}|${Crypt.me.id}|${id}`) },
      await Crypt.key(peer), body.slice(12));
    return unpack(new Uint8Array(pt));
  },
  async safety(peerId) {
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode([Crypt.me.id, peerId].sort().join('|'))));
    return Array.from({ length: 6 }, (_, i) => String(((d[i * 2] << 8) | d[i * 2 + 1]) % 100000).padStart(5, '0')).join(' ');
  },
};

/* ---------- tarmoq ---------- */
const Net = {
  ws: null, ready: false, url: '', name: '', adminKey: undefined, stopped: true,
  retry: 0, timer: 0, inflight: new Map(), flushing: false, again: false, counter: 0, chain: Promise.resolve(),
  // Quyidagilarni app.js belgilaydi
  on: { state() {}, ready() {}, control() {}, message() {}, sent() {}, denied() {} },
  peerOf: () => null, // suhbat kaliti -> peer
  byId: () => null, // tarmoq id -> peer

  normalize(s) {
    s = String(s || '').trim().replace(/\/+$/, '');
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) s = s.replace(/^http/i, 'ws');
    if (!/^wss?:\/\//i.test(s)) s = 'wss://' + s;
    try {
      const u = new URL(s);
      return u.protocol === 'wss:' || ['localhost', '127.0.0.1'].includes(u.hostname) ? s : '';
    } catch { return ''; }
  },
  start(url, name, adminKey) {
    Object.assign(Net, { url, name, adminKey, stopped: false, retry: 0 });
    Net.connect();
  },
  stop() {
    Net.stopped = true;
    clearTimeout(Net.timer);
    const ws = Net.ws;
    Net.ws = null;
    Net.ready = false;
    ws?.close();
  },
  connect() {
    if (Net.stopped) return;
    clearTimeout(Net.timer);
    const old = Net.ws;
    Net.ws = null;
    Net.ready = false;
    old?.close();
    Net.on.state(false);
    let ws;
    try { ws = new WebSocket(Net.url); } catch { return Net.later(); }
    ws.binaryType = 'arraybuffer';
    Net.ws = ws;
    ws.onmessage = (e) => {
      // Ketma-ketlik saqlanishi uchun paketlar navbat bilan ochiladi
      Net.chain = Net.chain.then(() => (ws === Net.ws ? Net.receive(ws, e.data) : null))
        .catch((err) => console.error(err));
    };
    ws.onclose = () => {
      if (ws !== Net.ws) return;
      Net.ws = null;
      Net.ready = false;
      Net.on.state(false);
      Net.later();
    };
  },
  later() {
    if (Net.stopped) return;
    clearTimeout(Net.timer);
    Net.timer = setTimeout(Net.connect, Math.min(20000, 1000 * 2 ** Net.retry++));
  },
  json(o) {
    if (Net.ws?.readyState === 1) Net.ws.send(JSON.stringify(o));
  },
  async receive(ws, data) {
    if (typeof data !== 'string') return Net.frame(new Uint8Array(data));
    const m = JSON.parse(data);
    if (m.t === 'challenge') {
      const { signPub, dhPub, dhSig } = Crypt.me;
      ws.send(JSON.stringify({
        t: 'auth', name: Net.name, signPub, dhPub, dhSig, adminKey: Net.adminKey,
        away: document.hidden || !document.hasFocus(), sig: await Crypt.sign('ps-auth|' + m.nonce),
      }));
    } else if (m.t === 'ready') {
      Net.retry = 0;
      Net.inflight.clear();
      Net.ready = true;
      await Net.on.ready(m);
      Net.on.state(true);
      Net.flush();
    } else if (m.t === 'denied') {
      Net.stop();
      Net.on.denied(m.reason);
    } else if (m.t === 'sent') {
      const key = Net.inflight.get(m.id);
      if (key !== undefined) { await DB.del('outbox', key); Net.inflight.delete(m.id); }
      await Net.on.sent(m.id);
    } else await Net.on.control(m);
  },
  async frame(u) {
    const [head, body] = unpack(u);
    const peer = Net.byId(head.from);
    if (!peer) return; // tasdiqlanmagan: server saqlab turaveradi
    let msg;
    try { msg = await Crypt.open(peer, head.id, body); } catch { msg = null; }
    if (msg) await Net.on.message(peer, head.id, msg[0], msg[1], !!head.e);
    if (!head.e) Net.json({ t: 'ack', id: head.id });
  },
  // Kafolatli yuborish: tarmoq yo'q bo'lsa ham navbatda turadi
  async post(chat, id, obj, bytes) {
    await DB.put('outbox', { id, chat, obj, bytes }, Date.now() * 1000 + (Net.counter++ % 1000));
    Net.flush();
  },
  async flush() {
    if (!Net.ready) return;
    if (Net.flushing) { Net.again = true; return; }
    Net.flushing = true;
    try {
      do {
        Net.again = false;
        const busy = new Set(Net.inflight.values());
        for (const key of await DB.keys('outbox')) {
          if (busy.has(key)) continue;
          const it = await DB.get('outbox', key);
          const peer = it && Net.peerOf(it.chat);
          if (!peer) continue;
          const body = await Crypt.seal(peer, it.id, it.obj, it.bytes);
          while (Net.ready && Net.ws.bufferedAmount > 1e6) await new Promise((r) => setTimeout(r, 100));
          if (!Net.ready) return;
          Net.inflight.set(it.id, key);
          Net.ws.send(pack({ id: it.id, to: peer.id }, body));
        }
      } while (Net.again);
    } finally { Net.flushing = false; }
  },
  // Bir martalik signal (qo'ng'iroq uchun): qabul qiluvchi yo'q bo'lsa saqlanmaydi
  signals: Promise.resolve(true),
  signal(chat, obj) {
    // Signallar chaqirilgan tartibda ketishi shart (taklif har doim birinchi)
    Net.signals = Net.signals.then(() => Net.signalNow(chat, obj)).catch((e) => { console.error(e); return false; });
    return Net.signals;
  },
  async signalNow(chat, obj) {
    const peer = Net.peerOf(chat);
    if (!peer || !Net.ready) return false;
    const id = uid();
    const body = await Crypt.seal(peer, id, obj);
    if (!Net.ready) return false;
    Net.ws.send(pack({ id, to: peer.id, e: 1 }, body));
    return true;
  },
};
