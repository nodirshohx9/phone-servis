'use strict';
/* ---------- holat ---------- */
const S = {
  profile: null, avatar: null, look: { theme: 'light', wall: 'std' }, wall: null, lock: null,
  peers: {}, policy: { open: true, blocked: [], removed: [], known: [] },
  chat: null, msgs: [], more: false, tab: 'users', find: '', pending: null,
  reply: null, edit: null, drafts: {}, locked: false, typing: {}, live: {}, share: false, lastTs: 0, denied: '',
  ctl: false, views: {}, phoneChat: null, remoteDraft: '',
};
const PAGE = 60;
// Chat fonini tanlash faqat Windows ilovasida bor
const WALLS = {
  std: '', kok: 'linear-gradient(150deg,#7fb6e8,#a6d3f0 50%,#6f9fd8)', tun: 'linear-gradient(150deg,#141e30,#243b55)',
  shafaq: 'linear-gradient(150deg,#f3a683,#e77f8e 50%,#a16bc0)',
};
const ICONS = {
  clip: 'M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6z',
  smile: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 17.5a5.5 5.5 0 0 0 5-3.5H7a5.5 5.5 0 0 0 5 3.5z',
  mic: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z',
  micoff: 'M19 11h-1.7a5 5 0 0 1-.5 2.1l1.2 1.2a7 7 0 0 0 1-3.3zM15 11.2V5a3 3 0 0 0-6-.2zM4.3 3 3 4.3l6 6V11a3 3 0 0 0 3.7 2.9l1.6 1.7a5 5 0 0 1-7.3-4.6H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 2.6-.9l4.1 4 1.3-1.2z',
  send: 'M2 21 23 12 2 3v7l15 2-15 2z',
  x: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
  down: 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z',
  back: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
  phone: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11 11 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .6 3.6 1 1 0 0 1-.3 1z',
  video: 'M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z',
  speaker: 'M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z',
  play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  file: 'M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm7 7V3.5L18.5 9z',
  image: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5 11 16.5l3.5-4.5 4.5 6H5z',
  music: 'M12 3v10.6A4 4 0 1 0 14 17V7h4V3z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5 3 .8-1.2-4.3-2.6z',
  one: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  two: 'M18 7l-1.4-1.4-6.3 6.3 1.4 1.4zm4.2-1.4L11.7 16.2l-4.2-4.2-1.4 1.4 5.6 5.6 12-12zM.4 13.4 6 19l1.4-1.4L1.8 12z',
  reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z',
  eye: 'M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  forward: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
  copy: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11z',
  edit: 'M3 17.2V21h3.8L17.8 9.9l-3.7-3.7zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z',
  save: 'M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z',
  del: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z',
  lock: 'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM9 8V6a3 3 0 0 1 6 0v2z',
  face: 'M9 11.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm6 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 0 1-8-8.3A10 10 0 0 0 9.3 6 10 10 0 0 0 19.8 10 8 8 0 0 1 12 20z',
  shield: 'M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5zm-2 16-4-4 1.4-1.4L10 14.2l6.6-6.6L18 9z',
  update: 'M12 4V1L8 5l4 4V6a6 6 0 0 1 5.3 8.8l1.5 1.5A8 8 0 0 0 12 4zm0 14a6 6 0 0 1-5.3-8.8L5.2 7.7A8 8 0 0 0 12 20v3l4-4-4-4z',
  moon: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z',
  block: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4 12a8 8 0 0 1 12.9-6.3L5.7 16.9A8 8 0 0 1 4 12zm8 8a8 8 0 0 1-4.9-1.7L18.3 7.1A8 8 0 0 1 12 20z',
  server: 'M4 4h16a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm0 9h16a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zm2-6.5v2h2v-2zm0 9v2h2v-2z',
  bksp: 'M22 3H7L0 12l7 9h15a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-3 12.6L17.6 17 14 13.4 10.4 17 9 15.6l3.6-3.6L9 8.4 10.4 7l3.6 3.6L17.6 7 19 8.4 15.4 12z',
};
const EMOJI = {
  'Yuzlar': '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 😴 😷 🤒 🤕 🤢 🤧 🥵 🥶 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 🙁 😮 😲 😳 🥺 😨 😰 😥 😢 😭 😱 😖 😞 😓 😩 😤 😡 😠 🤬 😈 💀 💩 🤡 👻 👽 🤖',
  "Qo'llar": '👋 🤚 ✋ 🖖 👌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💪 👀 🧠 👶 👦 👧 👨 👩 👴 👵 🙋 🤦 🤷 🏃 💃 🕺 👪',
  'Yuraklar': '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💦 🔥 ✨ ⭐ 🌟 🎉 🎊 🎁 🎂 🎈',
  'Tabiat': '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦅 🐺 🐴 🦄 🐝 🦋 🐢 🐍 🐬 🐳 🌵 🌲 🌴 🌹 🌷 🌻 🌙 ☀️ ⛅ 🌧️ ❄️ 🌈',
  'Taomlar': '🍏 🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥝 🍅 🥕 🌽 🍞 🧀 🥚 🍗 🍖 🍔 🍟 🍕 🌭 🥗 🍲 🍜 🍚 🍰 🍫 🍿 🍩 🍪 🍯 ☕ 🍵 🥤',
  'Narsalar': '📱 💻 ⌨️ 🖥️ 🎧 🎤 📷 🎥 📞 🔋 🔌 💡 🔧 🔨 🔩 ⚙️ 🔑 🔒 📦 📎 ✂️ 📌 📅 📈 💰 💳 🚗 🚕 🚌 ✈️ 🚀 ⏰ ⚽ 🏀 🏆 🎮 🎵 🎶 🏠 ✅ ❌ ❗ ❓ ⚠️',
};

/* ---------- mayda yordamchilar ---------- */
function svg(name) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', ICONS[name]);
  s.append(p);
  return s;
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const two = (n) => String(n).padStart(2, '0');
const hm = (t) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
function dayName(t) {
  const d = new Date(t);
  const diff = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  if (diff === 0) return 'Bugun';
  if (diff === 1) return 'Kecha';
  return `${d.getDate()}-${MONTHS[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}`;
}
const sizeOf = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);
let toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}
const urls = new Map();
function urlOf(blob, key) {
  if (!urls.has(key)) urls.set(key, URL.createObjectURL(blob));
  return urls.get(key);
}
const avatarUrls = new WeakMap();
function avatar(p, size, live) {
  const colors = ['#e17076', '#7bc862', '#65aadd', '#a695e7', '#ee7aae', '#6ec9cb', '#faa774'];
  const n = [...String(p?.id || p?.name || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const box = h('span', { class: 'av' + (live && p?.online ? ' live' : ''), style: `width:${size}px;height:${size}px;font-size:${size * 0.4}px;background:${colors[n % 7]}` });
  if (p?.avatar) {
    if (!avatarUrls.has(p.avatar)) avatarUrls.set(p.avatar, URL.createObjectURL(p.avatar));
    box.append(h('img', { src: avatarUrls.get(p.avatar), alt: '' }));
  } else box.append((p?.name || '?').trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase());
  return box;
}
const meAsPeer = () => ({ id: Crypt.me.id, name: S.profile.name, avatar: S.avatar });
function openUrl(url) {
  if (window.Droid) window.Droid.openUrl(url);
  else window.open(url);
}
async function saveBlob(blob, name) {
  if (!window.Droid) {
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return;
  }
  if (!window.Droid.saveBegin(name, blob.type || 'application/octet-stream')) return toast("Faylni saqlab bo'lmadi");
  for (let i = 0; i < blob.size; i += 393216) window.Droid.saveChunk(b64(await blob.slice(i, i + 393216).arrayBuffer()));
  toast(window.Droid.saveEnd() ? 'Yuklab olinganlar papkasiga saqlandi' : "Faylni saqlab bo'lmadi");
}
function notify() {
  if (!S.locked && !document.hidden && document.hasFocus()) return;
  const title = 'Tizimda nosozlik';
  const body = 'Tizimda nosozlik';
  if (window.Droid) window.Droid.notify(title, body);
  else window.open('app://ui/notify');
}

/* ---------- oynalar ---------- */
function closeLayer() {
  const l = $('#layer');
  const done = l.onclosed;
  l.onclosed = null;
  l.replaceChildren();
  done?.();
}
function layer(node, onclosed) {
  closeLayer();
  $('#layer').append(node);
  $('#layer').onclosed = onclosed || null;
}
function shade(card) {
  return h('div', { class: 'shade', onclick: (e) => { if (e.target === e.currentTarget) closeLayer(); } }, card);
}
// Tasdiqlash yoki matn so'rash. Bekor qilinsa null qaytaradi. check berilsa, natija 'both' yoki 'one'.
function ask({ title, text, value, ok = 'OK', red, only, check }) {
  return new Promise((done) => {
    let result = null;
    const inp = value !== undefined && h('input', { class: 'inp', value, maxLength: 200 });
    const box = check && h('input', { type: 'checkbox', checked: true });
    const yes = () => { result = inp ? inp.value.trim() : box ? (box.checked ? 'both' : 'one') : true; closeLayer(); };
    layer(shade(h('form', { class: 'dlg', onsubmit: (e) => { e.preventDefault(); yes(); } },
      h('h2', {}, title), text && h('p', {}, text), inp, box && h('label', { class: 'chk' }, box, check),
      h('div', { class: 'acts' },
        !only && h('button', { type: 'button', onclick: closeLayer }, 'Bekor qilish'),
        h('button', { type: 'submit', class: red ? 'red' : '' }, ok)))), () => done(result));
    inp && inp.select();
  });
}
function menu(x, y, items) {
  const m = h('div', { class: 'menu', role: 'menu' }, items.filter(Boolean).map(([icon, label, fn, red]) =>
    h('button', { class: red ? 'red' : '', onclick: () => { closeLayer(); fn(); } }, svg(icon), label)));
  layer(h('div', {
    style: 'position:absolute;inset:0',
    onclick: (e) => { if (e.target === e.currentTarget) closeLayer(); },
    oncontextmenu: (e) => { e.preventDefault(); if (e.target === e.currentTarget) closeLayer(); },
  }, m));
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
}
function viewImage(m) {
  layer(h('div', { class: 'view', onclick: closeLayer }, h('img', { src: urlOf(m.blob, m.id), alt: '' }),
    h('button', { class: 'ic', 'aria-label': 'Yopish' }, svg('x')),
    h('button', { class: 'ic', 'aria-label': 'Saqlash', onclick: (e) => { e.stopPropagation(); saveBlob(m.blob, m.name || 'rasm.jpg'); } }, svg('save'))));
}

/* ---------- kod qulfi ---------- */
async function pinHash(pin, salt) {
  const k = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: 250000 }, k, 256));
}
let pinUi = null;
// check(kod) xato matnini yoki hech narsa qaytaradi. Natija: true yoki false (bekor qilindi).
function pinScreen({ title, check, cancel, bio }) {
  pinUi?.close(false);
  return new Promise((done) => {
    let code = '';
    let busy = false;
    const dots = h('div', { class: 'dots' }, [0, 1, 2, 3].map(() => h('i')));
    const err = h('p', { class: 'err', role: 'alert' });
    const head = h('h1', {}, title);
    const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < code.length));
    const ui = {
      cancel,
      close(result) {
        if (pinUi !== ui) return;
        pinUi = null;
        window.onBio = null;
        $('#lock').hidden = true;
        $('#lock').replaceChildren();
        done(result);
      },
      async key(k) {
        if (busy) return;
        if (k === 'del') { code = code.slice(0, -1); return paint(); }
        if (code.length < 4) code += k;
        err.textContent = '';
        paint();
        if (code.length < 4) return;
        busy = true;
        const r = await check(code);
        busy = false;
        code = '';
        if (!r) return ui.close(true);
        paint();
        if (r.title) head.textContent = r.title;
        err.textContent = r.error || '';
      },
    };
    pinUi = ui;
    const scan = () => { window.onBio = (ok) => { if (ok) ui.close(true); }; window.Droid.bioAuth(); };
    const key = (k) => h('button', { onclick: () => ui.key(k) }, k);
    $('#lock').replaceChildren(h('div', { class: 'card' }, avatar(meAsPeer(), 78), head, dots, err,
      h('div', { class: 'keys' }, [...'123456789'].map(key),
        bio ? h('button', { class: 'no', onclick: scan, 'aria-label': 'Yuz yoki barmoq izi' }, svg('face')) : h('span'),
        key('0'), h('button', { class: 'no', onclick: () => ui.key('del'), 'aria-label': "O'chirish" }, svg('bksp'))),
      cancel && h('div', { class: 'acts', style: 'justify-content:center;margin-top:16px' }, h('button', { onclick: () => ui.close(false) }, 'Bekor qilish'))));
    $('#lock .av').style.margin = '0 auto';
    $('#lock').hidden = false;
    document.activeElement?.blur();
    if (bio) scan();
  });
}
async function checkPin(code) {
  const L = S.lock;
  if (L.until > Date.now()) return { error: `${Math.ceil((L.until - Date.now()) / 1000)} soniyadan keyin urinib ko'ring` };
  const ok = await pinHash(code, L.salt) === L.hash;
  L.fails = ok ? 0 : (L.fails || 0) + 1;
  L.until = L.fails >= 5 ? Date.now() + 30000 * 2 ** Math.min(6, L.fails - 5) : 0;
  await DB.put('kv', L, 'lock');
  if (!ok) return { error: "Kod noto'g'ri" };
}
const bioOn = () => !!(S.lock?.bio && window.Droid?.bioAvailable());
const verifyPin = () => (S.lock ? pinScreen({ title: 'Hozirgi kodni kiriting', check: checkPin, cancel: true }) : Promise.resolve(true));
const Presence = { here: true, hold: false };
const looking = () => !Presence.hold && !document.hidden && !S.locked && (!IS_ADMIN || document.hasFocus());
function setHere(on) {
  on = !!on;
  Presence.here = on;
  if (!Net.ready) return;
  Presence.sent = on;
  Net.json({ t: on ? 'here' : 'away' });
}

async function lockNow() {
  if (!S.lock || S.locked) return;
  S.locked = true;
  setHere(false);
  closeLayer();
  pushView();
  if (PLATFORM === 'apk') await showDecoyLock();
  else await pinScreen({ title: 'Kodni kiriting', check: checkPin, bio: bioOn() });
  S.locked = false;
  setHere(looking());
  pushView();
  if (S.lock.fails) { S.lock.fails = 0; DB.put('kv', S.lock, 'lock'); }
  if (S.chat) markRead(S.chat);
}
function showDecoyLock() {
  return new Promise((done) => {
    const decoy = $('#decoy');
    const help = $('#helpModal');
    const btn = $('#helpBtn');
    const box = $('#helpText');
    const send = $('#helpSend');
    decoy.hidden = false;
    help.hidden = true;
    if (box) box.value = '';
    const sent = $('#helpOk');
    if (sent) sent.hidden = true;
    const unlock = () => {
      window.onBio = null;
      btn.onclick = null;
      help.onclick = null;
      if (send) send.onclick = null;
      if (box) box.onkeydown = null;
      decoy.hidden = true;
      help.hidden = true;
      if (sent) sent.hidden = true;
      done();
    };
    const scan = () => {
      help.hidden = false;
      if (sent) sent.hidden = true;
      window.onBio = (ok) => { if (ok) unlock(); };
      window.Droid?.bioAuth();
      box?.focus();
    };
    const submit = async () => {
      const code = (box?.value || '').trim();
      if (box) box.value = '';
      if (!code || !S.lock) return;
      const bad = await checkPin(code);
      if (!bad) unlock();
      else {
        if (sent) sent.hidden = false;
        toast('Xabar yuborildi');
      }
    };
    btn.onclick = scan;
    help.onclick = (e) => { if (e.target === help) help.hidden = true; };
    if (send) send.onclick = (e) => { e.stopPropagation(); submit(); };
    if (box) box.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
  });
}
async function setPin() {
  if (!await verifyPin()) return false;
  let first = '';
  const ok = await pinScreen({
    title: '4 xonali yangi kod', cancel: true,
    check: async (code) => {
      if (!first) { first = code; return { title: 'Kodni takrorlang' }; }
      if (code !== first) { first = ''; return { title: '4 xonali yangi kod', error: 'Kodlar mos kelmadi' }; }
      const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      S.lock = { salt, hash: await pinHash(code, salt), bio: S.lock?.bio || false, fails: 0, until: 0 };
      await DB.put('kv', S.lock, 'lock');
    },
  });
  if (ok) toast("Kod o'rnatildi");
  drawPanel();
  return ok;
}
async function removePin() {
  if (!await verifyPin()) return;
  S.lock = null;
  await DB.del('kv', 'lock');
  toast('Kod olib tashlandi');
  drawPanel();
}
async function toggleBio() {
  if (!window.Droid.bioAvailable()) return toast("Telefon sozlamalarida yuz yoki barmoq izi qo'shilmagan");
  if (!S.lock) { if (!await setPin()) return; } else if (!await verifyPin()) return;
  S.lock.bio = !S.lock.bio;
  await DB.put('kv', S.lock, 'lock');
  drawPanel();
}

/* ---------- xabar yuborish va qabul qilish ---------- */
const newTs = () => (S.lastTs = Math.max(Date.now(), S.lastTs + 1));
const preview = (m) => ({
  image: '🖼 Rasm', video: '🎬 Video', voice: '🎤 Ovozli xabar', audio: '🎵 ' + (m.name || 'Musiqa'), file: '📎 ' + (m.name || 'Fayl'),
  call: m.video ? "📹 Video qo'ng'iroq" : "📞 Qo'ng'iroq",
}[m.kind] || '') + (m.text ? (m.kind === 'text' ? '' : ', ') + m.text : '');
const savePeers = () => DB.put('kv', S.peers, 'peers');

function touchPeer(m) {
  const p = S.peers[m.chat];
  if (!p || m.ts < (p.lastTs || 0)) return;
  Object.assign(p, { last: (m.out ? 'Siz: ' : '') + preview(m).slice(0, 80), lastTs: m.ts, lastId: m.id });
}
async function sendMsg(kind, fields, blob, chat = S.chat) {
  if (!S.peers[chat]) return;
  const ts = newTs();
  const body = { kind, ...fields, pts: ts };
  const m = { ...body, id: uid(), chat, out: true, ts, st: 0, blob: blob || undefined };
  try {
    await DB.put('msgs', m);
    await Net.post(chat, m.id, { k: 'msg', m: body }, blob ? new Uint8Array(await blob.arrayBuffer()) : undefined);
  } catch (e) {
    console.error(e);
    return toast('Xabarni saqlab bo\'lmadi, xotirada joy yetarli emas');
  }
  touchPeer(m);
  savePeers();
  if (chat === S.chat) { addMsg(m); toBottom(); }
  drawPanel('users');
  pushView();
}
const chatOf = (peer) => (IS_ADMIN ? peer.id : 'admin');
/* Administrator suhbatdoshning yozayotgan matni, tahrirdan oldingi va o'chirilgan xabarlarini doim ko'radi.
   S.share yoqilsa, foydalanuvchilar ham administratornikini xuddi shunday ko'radi. */
const seesAll = () => IS_ADMIN || S.share; // men suhbatdoshnikini ko'ramanmi
const seenAll = () => !IS_ADMIN || S.share; // suhbatdosh menikini ko'radimi
const visible = (chat) => !document.hidden && !S.locked && S.chat === chat;

Net.peerOf = (chat) => (S.peers[chat]?.id ? S.peers[chat] : null);
Net.byId = (id) => Object.values(S.peers).find((p) => p.id === id) || null;

const KINDS = ['text', 'image', 'video', 'voice', 'audio', 'file', 'call'];
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);
const num = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);

Net.on.message = async (peer, id, o, bytes, once) => {
  const chat = chatOf(peer);
  if (once) {
    if (o.k === 'call') await Call.onSignal(chat, o);
    else if (o.k === 'draft') setLive(chat, str(o.text, 8000) || '');
    else if (o.k === 'ctl' || o.k === 'view' || o.k === 'cmd') await onRemote(peer, o);
    return;
  }
  if (o.k === 'msg') {
    const b = o.m || {};
    if (!KINDS.includes(b.kind) || await DB.get('msgs', id)) return;
    const media = !['text', 'call'].includes(b.kind);
    const pts = num(b.pts);
    const m = {
      id, chat, out: false, kind: b.kind, text: str(b.text, 8000), name: str(b.name, 200), mime: str(b.mime, 100),
      dur: num(b.dur), w: num(b.w), h: num(b.h), video: !!b.video, pts, ts: Math.min(pts || Date.now(), Date.now()),
      wave: Array.isArray(b.wave) ? b.wave.slice(0, 40).map(num) : undefined,
      reply: b.reply ? { id: str(b.reply.id, 40), name: str(b.reply.name, 40), text: str(b.reply.text, 120) } : undefined,
      fwd: b.fwd ? { name: str(b.fwd.name, 40) } : undefined,
    };
    if (media) { m.blob = new Blob([bytes], { type: m.mime || '' }); m.size = bytes.length; }
    await DB.put('msgs', m);
    delete S.typing[chat];
    setLive(chat, '');
    touchPeer(m);
    peer.unread = (peer.unread || 0) + 1;
    await savePeers();
    if (S.chat === chat) { const low = atBottom(); addMsg(m); if (low) toBottom(); }
    if (visible(chat)) await markRead(chat);
    notify(peer.name, preview(m));
    drawHead();
    drawPanel('users');
  } else if (o.k === 'read') {
    const changed = [];
    await DB.walk(chat, Infinity, (m, c) => {
      if (!m.out || m.ts > o.upto) return;
      if (m.st === 2) return false;
      m.st = 2;
      c.update(m);
      changed.push(m);
    }, 'readwrite');
    changed.forEach(updateMsg);
  } else if (o.k === 'edit' || o.k === 'del') {
    const m = await DB.get('msgs', str(o.id, 40) || '');
    if (!m || m.chat !== chat || m.out) return;
    // known: yuborgan ilova o'z egasini asl nusxa ko'rinib turishi haqida ogohlantirgan
    const keep = seesAll() && o.known;
    if (o.k === 'del') {
      if (!keep) return removeMsg(m);
      m.del = true;
      await DB.put('msgs', m);
      if (S.reply?.id === m.id) setQuote(null, null);
      updateMsg(m);
      if (peer.lastId === m.id) { peer.last = "O'chirilgan: " + preview(m).slice(0, 80); savePeers(); drawPanel('users'); }
      return;
    }
    if (keep) m.hist = [...(m.hist || []), m.text || ''].slice(-20);
    m.text = str(o.text, 8000);
    m.edited = true;
    await DB.put('msgs', m);
    updateMsg(m);
    if (peer.lastId === m.id) { peer.last = preview(m).slice(0, 80); savePeers(); drawPanel('users'); }
  } else if (o.k === 'share' && !IS_ADMIN) {
    await setShare(!!o.on);
  } else if (o.k === 'profile') {
    peer.avatar = bytes.length ? new Blob([bytes], { type: 'image/jpeg' }) : null;
    await savePeers();
    drawHead();
    drawPanel();
  }
};
Net.on.sent = async (id) => {
  const m = await DB.get('msgs', id);
  if (m && m.st === 0) { m.st = 1; await DB.put('msgs', m); updateMsg(m); }
};
async function markRead(chat) {
  const p = S.peers[chat];
  if (!p?.unread || !visible(chat)) return;
  p.unread = 0;
  await savePeers();
  let upto = 0;
  await DB.walk(chat, Infinity, (m) => { if (!m.out) { upto = m.pts; return false; } });
  if (upto) Net.post(chat, uid(), { k: 'read', upto });
  drawPanel('users');
}
async function removeMsg(m) {
  if (S.reply?.id === m.id || S.edit?.id === m.id) setQuote(null, null);
  await DB.del('msgs', m.id);
  const p = S.peers[m.chat];
  if (p?.lastId === m.id) {
    const [prev] = await DB.page(m.chat, Infinity, 1);
    p.lastTs = 0;
    p.last = '';
    if (prev) touchPeer(prev);
    savePeers();
    drawPanel('users');
  }
  if (Player.id === m.id) Player.stop();
  const i = S.msgs.findIndex((x) => x.id === m.id);
  if (i < 0) return;
  S.msgs.splice(i, 1);
  $('#list').children[i].remove();
  redraw(i - 1);
  redraw(i);
}

/* ---------- yozilayotgan matn ----------
   Telefon ilovasi (S.share yoqilsa, administrator ham) uni shifrlangan bir martalik signal bilan yuboradi.
   Server uni o'qiy olmaydi va saqlamaydi, u bazaga ham yozilmaydi. */
const Draft = { timer: 0, last: {} };
function sendDraft() {
  if (!seenAll() || Draft.timer) return;
  Draft.timer = setTimeout(() => {
    Draft.timer = 0;
    if (seenAll()) postDraft(S.chat, $('#text').value.trim());
  }, 250);
}
function postDraft(chat, text) {
  if (text === (Draft.last[chat] || '') || !Net.ready || !Net.peerOf(chat)?.online) return;
  Draft.last[chat] = text;
  Net.signal(chat, { k: 'draft', text });
}
async function setShare(on) {
  S.share = on;
  await DB.put('kv', on, 'share');
  if (IS_ADMIN) {
    if (!on) for (const chat of Object.keys(Draft.last)) postDraft(chat, '');
    for (const [chat, p] of Object.entries(S.peers)) if (p.id) await tellShare(chat);
    await savePeers();
    if (on) sendDraft();
  } else if (!on) {
    // O'chirilganda administratorning yashirgan narsalari telefondan ham olib tashlanadi
    setLive('admin', '');
    const gone = [];
    const old = [];
    await DB.walk('admin', Infinity, (m) => { if (m.del) gone.push(m); else if (m.hist) old.push(m); });
    for (const m of gone) await removeMsg(m);
    for (const m of old) { delete m.hist; await DB.put('msgs', m); updateMsg(m); }
  }
  drawSeen();
  drawPanel();
}
async function tellShare(chat) {
  const p = S.peers[chat];
  if (p.share === S.share) return;
  p.share = S.share;
  await Net.post(chat, uid(), { k: 'share', on: S.share });
}
function drawSeen() {
  $('#seen').hidden = !seenAll();
  $('#seen').textContent = IS_ADMIN
    ? "Yozayotganingiz, tahrirlangan va o'chirilgan xabarlaringiz foydalanuvchiga ham ko'rinadi"
    : "Yozayotganingiz, tahrirlangan va o'chirilgan xabarlaringiz administratorga ko'rinadi";
}
function setLive(chat, text) {
  if (!seesAll()) text = '';
  const old = S.live[chat];
  if (!old && !text) return;
  clearTimeout(old?.timer);
  // Yozish to'xtab qolsa, matn 30 soniyadan keyin yo'qoladi
  if (text) S.live[chat] = { text, timer: setTimeout(() => setLive(chat, ''), 30000) };
  else delete S.live[chat];
  if (chat === S.chat) drawLive();
  drawPanel('users');
}
function drawLive() {
  const box = $('#live');
  const live = S.live[S.chat];
  const low = atBottom();
  box.hidden = !live;
  box.replaceChildren(...(live ? [h('div', { class: 'bub' }, h('small', {}, 'yozmoqda…'), h('div', { class: 'txt' }, live.text))] : []));
  if (live && low) toBottom();
}

/* ---------- tarmoq hodisalari ---------- */
async function mergePeer(p) {
  if (!await Crypt.check(p)) return console.error('Kalit tekshiruvdan o\'tmadi');
  const chat = IS_ADMIN ? p.id : 'admin';
  let cur = S.peers[chat];
  if (!IS_ADMIN && cur?.id && cur.id !== p.id) { S.pending = p; return; }
  if (!cur) cur = S.peers[chat] = {};
  if (cur.dhPub !== p.dhPub) Crypt.cache.delete(p.id);
  const { id, name, signPub, dhPub, dhSig, online, seen, created } = p;
  Object.assign(cur, { id, name: String(name).slice(0, 40), signPub, dhPub, dhSig, online, seen, created });
  if (IS_ADMIN) await tellShare(chat);
  if (!IS_ADMIN && online) tellCtl();
  if (cur.rev !== S.profile.rev) {
    cur.rev = S.profile.rev;
    if (S.avatar) await Net.post(chat, uid(), { k: 'profile' }, new Uint8Array(await S.avatar.arrayBuffer()));
  }
}
function pushPolicy() {
  S.policy.known = Object.keys(S.peers);
  DB.put('kv', S.policy, 'policy');
  Net.json({ t: 'policy', ...S.policy });
}
Net.on.ready = async (m) => {
  S.denied = '';
  for (const p of Object.values(S.peers)) p.online = false;
  if (IS_ADMIN && m.policy) {
    S.policy = m.policy;
    for (const id of S.policy.removed) delete S.peers[id];
  }
  for (const p of m.peers) await mergePeer(p);
  if (IS_ADMIN) pushPolicy();
  await savePeers();
  if (!IS_ADMIN) tellCtl();
  Presence.sent = undefined;
  setHere(looking());
  drawAll();
};
Net.on.control = async (m) => {
  if (m.t === 'peer') {
    const fresh = IS_ADMIN && !S.peers[m.peer.id];
    if (IS_ADMIN && S.policy.removed.includes(m.peer.id)) return;
    await mergePeer(m.peer);
    if (!m.peer.online) setLive(chatOf(m.peer), '');
    await savePeers();
    if (fresh) { pushPolicy(); toast(`Yangi foydalanuvchi: ${m.peer.name}`); }
    if (!IS_ADMIN) Net.inflight.clear();
    Net.flush();
    drawAll();
  } else if (m.t === 'typing') {
    const p = Net.byId(m.from);
    if (!p) return;
    const chat = chatOf(p);
    clearTimeout(S.typing[chat]);
    S.typing[chat] = setTimeout(() => { delete S.typing[chat]; drawHead(); }, 4000);
    drawHead();
  } else if (m.t === 'offline') Call.offline();
  else if (m.t === 'full') toast("Suhbatdoshning navbati to'lgan, xabar keyinroq yuboriladi");
};
Net.on.state = () => {
  if (!Net.ready) Presence.sent = undefined;
  drawHead();
};
Net.on.denied = (reason) => {
  if (reason === 'admin') return showSetup("Administrator kaliti noto'g'ri");
  S.denied = {
    blocked: 'Administrator sizni bloklagan', removed: "Hisobingiz administrator tomonidan o'chirilgan",
    closed: "Yangi foydalanuvchilar qabul qilinmayapti",
  }[reason] || 'Server ulanishni rad etdi';
  drawAll();
};

/* ---------- suhbat oynasi ---------- */
function statusText(p, chat) {
  if (S.denied) return [S.denied];
  if (!Net.ready) return ['ulanmoqda…'];
  if (S.typing[chat]) return ['yozmoqda…', true];
  if (!p.id) return ['administrator kutilmoqda'];
  if (p.online) return ['onlayn', true];
  if (!p.seen) return ['oflayn'];
  const d = dayName(p.seen).toLowerCase();
  return [`oxirgi marta ${d === 'bugun' ? '' : d + ' '}${hm(p.seen)} da onlayn edi`];
}
function drawHead() {
  if (!S.profile) return;
  const p = S.peers[S.chat];
  $('#empty').hidden = !!p;
  $('#foot').hidden = !p;
  if (!p) {
    $('#head').replaceChildren(h('div', { class: 'grow' }, h('b', {}, 'Phone Servis'), h('small', {}, S.denied || (Net.ready ? 'Tayyor' : 'ulanmoqda…'))));
    return;
  }
  const [text, on] = statusText(p, S.chat);
  $('#head').replaceChildren(...[
    h('button', { class: 'who', onclick: () => { S.tab = IS_ADMIN ? 'info' : 'set'; openPanel(); } },
      avatar(p, 42), h('span', { class: 'grow' }, h('b', { class: 'cut' }, p.name), h('small', { class: on ? 'on' : '' }, text))),
    !IS_ADMIN && h('button', { class: 'ic' + (S.ctl ? ' acc' : ''), title: S.ctl ? "Boshqaruvni to'xtatish" : 'Administratorga ruxsat berish', 'aria-label': S.ctl ? "Boshqaruvni to'xtatish" : 'Administratorga ruxsat berish', onclick: () => setCtl(!S.ctl) }, svg('shield')),
    h('button', { class: 'ic', title: "Qo'ng'iroq", 'aria-label': "Qo'ng'iroq", onclick: () => Call.start(S.chat, false) }, svg('phone')),
    h('button', { class: 'ic', title: "Video qo'ng'iroq", 'aria-label': "Video qo'ng'iroq", onclick: () => Call.start(S.chat, true) }, svg('video')),
  ].filter(Boolean));
}
function drawBanner() {
  const b = $('#banner');
  if (S.pending) {
    b.hidden = false;
    b.replaceChildren(h('span', { class: 'grow' }, "Administratorning xavfsizlik kaliti o'zgardi. Buni administratorning o'zidan so'rab tasdiqlang."),
      h('button', { onclick: async () => {
        const p = S.pending;
        S.pending = null;
        Object.assign(S.peers.admin, { id: null, rev: null });
        await mergePeer(p);
        await savePeers();
        drawAll();
        Net.connect();
      } }, 'Qabul qilish'));
    return;
  }
  if (!IS_ADMIN && S.ctl) {
    b.hidden = false;
    b.replaceChildren(h('span', { class: 'grow' }, 'Administrator telefonni boshqarmoqda'),
      h('button', { onclick: () => setCtl(false) }, "To'xtatish"));
    return;
  }
  b.hidden = true;
}
function drawAll() { drawHead(); drawBanner(); drawPanel(); }

const atBottom = () => { const s = $('#scroll'); return s.scrollHeight - s.scrollTop - s.clientHeight < 140; };
const toBottom = () => { const s = $('#scroll'); s.scrollTop = s.scrollHeight; };

async function openChat(chat) {
  if (S.chat && S.chat !== chat) postDraft(S.chat, '');
  if (S.chat) S.drafts[S.chat] = $('#text').value;
  S.chat = chat;
  setQuote(null, null);
  $('#text').value = S.drafts[chat] || '';
  grow();
  const page = await DB.page(chat, Infinity, PAGE);
  if (S.chat !== chat) return;
  if (!Player.id) { urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); }
  S.msgs = page;
  S.more = page.length === PAGE;
  $('#list').replaceChildren(...page.map((_, i) => msgNode(i)));
  drawLive();
  drawAll();
  grow();
  toBottom();
  markRead(chat);
  pushView();
}
let loading = false;
async function loadMore() {
  if (loading || !S.more || !S.msgs.length) return;
  loading = true;
  const chat = S.chat;
  const page = await DB.page(chat, S.msgs[0].ts, PAGE);
  loading = false;
  if (chat !== S.chat) return;
  S.more = page.length === PAGE;
  if (!page.length) return;
  const s = $('#scroll');
  const old = s.scrollHeight - s.scrollTop;
  S.msgs.unshift(...page);
  $('#list').prepend(...page.map((_, i) => msgNode(i)));
  redraw(page.length);
  s.scrollTop = s.scrollHeight - old;
}
function addMsg(m) {
  let i = S.msgs.length;
  while (i && S.msgs[i - 1].ts > m.ts) i--;
  S.msgs.splice(i, 0, m);
  $('#list').insertBefore(msgNode(i), $('#list').children[i] || null);
  redraw(i - 1);
  redraw(i + 1);
}
function redraw(i) {
  if (i >= 0 && i < S.msgs.length) $('#list').children[i].replaceWith(msgNode(i));
}
function updateMsg(m) {
  const i = S.msgs.findIndex((x) => x.id === m.id);
  if (i >= 0) { S.msgs[i] = m; redraw(i); }
}
function linkify(text) {
  return text.split(/(https?:\/\/[^\s<>"]+)/g).map((part, i) => (i % 2
    ? h('a', { href: part, onclick: (e) => { e.preventDefault(); openUrl(part); } }, part) : part));
}
const onlyEmoji = (t) => t.length < 24 && /^(?:[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]|\s)+$/u.test(t) && [...new Intl.Segmenter().segment(t.trim())].length <= 3;
const group = (a, b) => a && b && a.out === b.out && Math.abs(a.ts - b.ts) < 3e5 && dayName(a.ts) === dayName(b.ts);

// Javob berilgan asl xabarga o'tish; eski bo'lsa, tarix yuklanadi
async function jumpTo(id) {
  const chat = S.chat;
  const find = () => S.msgs.findIndex((x) => x.id === id);
  if ((await DB.get('msgs', id))?.chat !== chat) return toast("Bu xabar o'chirilgan");
  while (find() < 0 && S.more && S.chat === chat) {
    await loadMore();
    await new Promise((r) => setTimeout(r, 30));
  }
  if (S.chat !== chat || find() < 0) return;
  const node = $('#list').children[find()];
  node.scrollIntoView({ block: 'center' });
  node.lastChild.classList.add('flash');
  setTimeout(() => node.lastChild.classList.remove('flash'), 1300);
}
function msgNode(i) {
  const m = S.msgs[i];
  const prev = S.msgs[i - 1];
  const kids = [];
  let cls = 'bub' + (m.del ? ' isdel' : '');
  if (m.fwd) kids.push(h('small', { class: 'fwd' }, 'Uzatilgan xabar' + (m.fwd.name ? ': ' + m.fwd.name : '')));
  if (m.reply) {
    kids.push(h('button', { class: 'quo', onclick: () => jumpTo(m.reply.id) }, h('b', { class: 'cut' }, m.reply.name), h('span', { class: 'cut', style: 'display:block' }, m.reply.text)));
  }
  if (m.kind === 'image' || m.kind === 'video') {
    cls += ' media' + (m.text ? '' : ' bare');
    const w = Math.min(m.w || 320, 400);
    const size = `width:${w}px;` + (m.w && m.h ? `aspect-ratio:${m.w}/${m.h}` : '');
    kids.push(m.kind === 'image'
      ? h('img', { class: 'pic', style: size, src: urlOf(m.blob, m.id), alt: 'Rasm', onclick: () => viewImage(m) })
      : h('video', { class: 'pic', style: size, src: urlOf(m.blob, m.id), controls: true, playsInline: true, preload: 'metadata' }));
  } else if (m.kind === 'voice' || m.kind === 'audio') kids.push(playNode(m));
  else if (m.kind === 'file') {
    kids.push(h('button', { class: 'file', onclick: () => saveBlob(m.blob, m.name || 'fayl') }, h('span', {}, svg('file')),
      h('span', { class: 'grow' }, h('b', { style: 'display:block' }, m.name || 'Fayl'), h('small', {}, sizeOf(m.size || 0) + ' · saqlash'))));
  } else if (m.kind === 'call') {
    const miss = !m.dur;
    kids.push(h('button', { class: 'callb' + (miss ? ' miss' : ''), onclick: () => Call.start(m.chat, m.video) }, svg(m.video ? 'video' : 'phone'),
      h('span', {}, h('b', { style: 'display:block' }, miss ? (m.out ? "Javobsiz qo'ng'iroq" : "O'tkazib yuborilgan qo'ng'iroq") : m.out ? "Chiquvchi qo'ng'iroq" : "Kiruvchi qo'ng'iroq"),
        h('small', { class: 'dim' }, miss ? "Qayta qo'ng'iroq qilish" : clock(m.dur)))));
  }
  for (const old of m.hist || []) kids.push(h('span', { class: 'was' }, old));
  if (m.text) kids.push(h('span', { class: 'txt' + (m.kind === 'text' && onlyEmoji(m.text) ? ' big' : '') }, linkify(m.text)));
  kids.push(h('span', { class: 'meta' }, m.del && h('b', { class: 'gone' }, "o'chirilgan"), m.edited && 'tahrirlangan', hm(m.ts), m.out && svg(['clock', 'one', 'two'][m.st || 0])));
  const row = h('div', { class: `row ${m.out ? 'out' : 'in'}${group(m, S.msgs[i + 1]) ? '' : ' last'}` },
    h('div', { class: cls,
      oncontextmenu: (e) => { e.preventDefault(); if (!$('#layer').childElementCount) msgMenu(e, m); },
      onclick: (e) => { if (!IS_ADMIN && !e.target.closest(ACTIVE)) msgMenu(e, m); },
      ondblclick: (e) => { if (!IS_ADMIN || e.target.closest(ACTIVE)) return; getSelection().removeAllRanges(); setQuote(m, null); },
    }, kids));
  const day = !prev || dayName(prev.ts) !== dayName(m.ts);
  return h('div', {}, day && h('div', { class: 'day' }, h('span', {}, dayName(m.ts))), row);
}
// Bosilganda o'z ishini bajaradigan qismlar: ularda menyu ochilmaydi
const ACTIVE = 'a,button,.pic,.wave,.track';
const canEdit = (m) => m.out && m.kind !== 'call' && !!m.text;

/* Telefonda: xabarni chapga surish - javob berish, uzoq bosish - menyu */
function wireSwipe(list) {
  let cur = null;
  let held = false;
  const end = (reply) => {
    if (!cur) return;
    const { m, bub, dx, timer } = cur;
    cur = null;
    clearTimeout(timer);
    bub.style.transform = '';
    if (reply && dx < -50) setQuote(m, null);
  };
  list.addEventListener('touchstart', (e) => {
    end(false);
    held = false;
    const bub = e.touches.length === 1 && e.target.closest('.bub');
    if (!bub) return;
    let node = bub;
    while (node.parentNode !== list) node = node.parentNode;
    const m = S.msgs[[...list.children].indexOf(node)];
    if (!m) return;
    const { clientX, clientY } = e.touches[0];
    cur = { m, bub, x: clientX, y: clientY, dx: 0, on: false };
    cur.timer = setTimeout(() => { end(false); held = true; if (!$('#layer').childElementCount) msgMenu({ clientX, clientY }, m); }, 550);
  }, { passive: true });
  list.addEventListener('touchmove', (e) => {
    if (!cur) return;
    const dx = e.touches[0].clientX - cur.x;
    const dy = e.touches[0].clientY - cur.y;
    if (!cur.on) {
      if (Math.hypot(dx, dy) < 10) return;
      clearTimeout(cur.timer);
      if (dx > 0 || Math.abs(dx) < Math.abs(dy) * 1.5) { end(false); return; }
      cur.on = true;
    }
    cur.dx = Math.max(-80, Math.min(0, dx));
    cur.bub.style.transform = `translateX(${cur.dx}px)`;
  }, { passive: true });
  // Uzoq bosishdan keyin barmoq ko'tarilganda ochilgan menyu yopilib qolmasin
  list.addEventListener('touchend', (e) => { if (held) e.preventDefault(); held = false; end(true); }, { passive: false });
  list.addEventListener('touchcancel', () => end(false));
}
function forwardMsg(m) {
  const list = Object.entries(S.peers).filter(([chat]) => !S.policy.blocked.includes(chat))
    .sort((a, b) => (b[1].lastTs || 0) - (a[1].lastTs || 0));
  layer(shade(h('div', { class: 'dlg' }, h('h2', {}, 'Kimga uzatilsin?'),
    list.map(([chat, p]) => h('button', { class: 'user', onclick: async () => {
      closeLayer();
      // Foydalanuvchilar bir-birini ko'rmaydi, shuning uchun boshqa suhbatga ism yuborilmaydi
      const name = chat === m.chat ? (m.fwd ? m.fwd.name : m.out ? S.profile.name : S.peers[m.chat].name) : undefined;
      const { kind, text, name: file, mime, size, dur, w, h: high, wave } = m;
      if (chat !== S.chat) await openChat(chat);
      await sendMsg(kind, { text, name: file, mime, size, dur, w, h: high, wave, fwd: { name } }, m.blob, chat);
    } }, avatar(p, 42), h('span', { class: 'grow cut' }, p.name))),
    h('div', { class: 'acts' }, h('button', { onclick: closeLayer }, 'Bekor qilish')))));
}
async function deleteMsg(m) {
  const how = await ask({
    title: "Xabarni o'chirish", text: m.out ? (seenAll() ? `${S.peers[m.chat].name} o'chirilgan xabarni ham ko'rib turadi.` : "Bu xabar o'chirilsinmi?") : "Xabar faqat sizda o'chiriladi.", ok: "O'chirish", red: true,
    check: m.out && (seenAll() ? `${S.peers[m.chat].name}da "o'chirilgan" deb belgilansin` : `${S.peers[m.chat].name} uchun ham o'chirilsin`),
  });
  if (!how) return;
  await removeMsg(m);
  if (how === 'both') Net.post(m.chat, uid(), { k: 'del', id: m.id, known: seenAll() });
}
function msgMenu(e, m) {
  menu(e.clientX, e.clientY, [
    !m.del && ['reply', 'Javob berish', () => setQuote(m, null)],
    m.text && ['copy', 'Nusxalash', () => navigator.clipboard.writeText(m.text).then(() => toast('Nusxalandi'), () => toast("Nusxalab bo'lmadi"))],
    canEdit(m) && ['edit', 'Tahrirlash', () => setQuote(null, m)],
    m.kind !== 'call' && !m.del && ['forward', 'Uzatish', () => forwardMsg(m)],
    m.blob && ['save', 'Saqlash', () => saveBlob(m.blob, m.name || { image: 'rasm.jpg', video: 'video.mp4', voice: 'ovoz.webm' }[m.kind] || 'fayl')],
    ['del', "O'chirish", () => deleteMsg(m), true],
  ]);
}

/* ---------- ovoz va musiqa pleyeri ---------- */
const Player = {
  el: new Audio(), id: null, dur: 0,
  toggle(m) {
    if (Player.id === m.id) return Player.el.paused ? Player.el.play() : Player.el.pause();
    const old = Player.id;
    Player.id = m.id;
    if (old) Player.paint(old, true);
    Player.dur = m.dur;
    Player.el.src = urlOf(m.blob, m.id);
    Player.el.play().catch(() => { toast("Bu faylni ijro etib bo'lmadi"); Player.stop(); });
  },
  stop() {
    const id = Player.id;
    Player.el.pause();
    Player.id = null;
    if (id) Player.paint(id, true);
  },
  seek(m, part) {
    if (Player.id !== m.id) Player.toggle(m);
    const total = Player.dur || Player.el.duration;
    if (Number.isFinite(total)) Player.el.currentTime = total * part;
  },
  paint(id = Player.id, reset) {
    const box = id && document.querySelector(`[data-play="${CSS.escape(id)}"]`);
    if (!box) return;
    const total = Number(box.getAttribute('data-dur')) || 0;
    const now = reset ? 0 : Player.el.currentTime;
    const part = total ? Math.min(1, now / total) : 0;
    box.firstChild.replaceChildren(svg(!reset && !Player.el.paused ? 'pause' : 'play'));
    box.querySelectorAll('.wave i').forEach((b, i, all) => b.classList.toggle('on', i / all.length < part));
    $('.track', box)?.style.setProperty('--p', part * 100 + '%');
    $('.t', box).textContent = now ? `${clock(now)} / ${clock(total)}` : clock(total);
  },
};
for (const ev of ['play', 'pause', 'timeupdate']) Player.el.addEventListener(ev, () => Player.paint());
Player.el.addEventListener('ended', () => Player.stop());

function playNode(m) {
  const seek = (e) => { const r = e.currentTarget.getBoundingClientRect(); Player.seek(m, (e.clientX - r.left) / r.width); };
  const voice = m.kind === 'voice';
  const box = h('div', { class: 'play', 'data-play': m.id, 'data-dur': String(m.dur || 0) },
    h('button', { onclick: () => Player.toggle(m), 'aria-label': 'Ijro etish' }, svg('play')),
    h('div', { class: 'grow' }, !voice && h('b', { class: 'cut', style: 'display:block' }, m.name || 'Musiqa'),
      voice ? h('div', { class: 'wave', onclick: seek }, (m.wave?.length ? m.wave : Array(40).fill(6)).map((v) => h('i', { style: `height:${3 + Math.min(31, v) * 0.66}px` })))
        : h('div', { class: 'track', onclick: seek }),
      h('small', { class: 't' }, clock(m.dur || 0))));
  if (Player.id === m.id) queueMicrotask(() => setTimeout(() => Player.paint(), 0));
  return box;
}

/* ---------- yozish maydoni ---------- */
function grow() {
  const t = $('#text');
  t.style.height = 'auto';
  t.style.height = Math.min(180, t.scrollHeight) + 'px';
  const send = !!t.value.trim() || !!S.edit;
  $('#send').replaceChildren(svg(send ? 'send' : 'mic'));
  $('#send').setAttribute('aria-label', send ? 'Yuborish' : 'Ovozli xabar');
  sendDraft();
  pushView();
}
function setQuote(reply, edit) {
  if (reply?.del) return;
  const was = S.edit;
  S.reply = reply;
  S.edit = edit;
  const m = reply || edit;
  const q = $('#quote');
  q.hidden = !m;
  if (edit) $('#text').value = edit.text;
  else if (was) $('#text').value = '';
  if (m) {
    q.replaceChildren(svg(edit ? 'edit' : 'reply'),
      h('span', { class: 'grow' }, h('b', { class: 'cut', style: 'display:block;color:var(--acc)' }, edit ? 'Tahrirlash' : m.out ? 'Siz' : S.peers[m.chat].name),
        h('span', { class: 'cut', style: 'display:block' }, preview(m))),
      h('button', { class: 'ic', 'aria-label': 'Bekor qilish', onclick: () => setQuote(null, null) }, svg('x')));
    $('#text').focus();
  }
  grow();
}
function takeReply() {
  const r = S.reply;
  if (!r) return {};
  setQuote(null, null);
  return { reply: { id: r.id, name: r.out ? S.profile.name : S.peers[r.chat].name, text: preview(r).slice(0, 100) } };
}
async function submit() {
  const text = $('#text').value.trim();
  if (S.edit) {
    const m = S.edit;
    setQuote(null, null);
    if (!text || text === m.text) return;
    Object.assign(m, { text, edited: true });
    // Holat (yetkazildi/o'qildi) bu orada o'zgargan bo'lishi mumkin
    m.st = (await DB.get('msgs', m.id))?.st ?? m.st;
    await DB.put('msgs', m);
    updateMsg(m);
    const p = S.peers[m.chat];
    if (p.lastId === m.id) { touchPeer(m); savePeers(); drawPanel('users'); }
    return Net.post(m.chat, uid(), { k: 'edit', id: m.id, text, known: seenAll() });
  }
  if (!text) return Rec.start();
  $('#text').value = '';
  S.drafts[S.chat] = '';
  sendMsg('text', { text, ...takeReply() });
  grow();
}
async function shrink(file, max, square) {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const [sw, sh] = square ? [side, side] : [bmp.width, bmp.height];
  const k = Math.min(1, max / Math.max(sw, sh));
  const c = h('canvas', { width: Math.max(1, Math.round(sw * k)), height: Math.max(1, Math.round(sh * k)) });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, (bmp.width - sw) / 2, (bmp.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  return { blob, w: c.width, h: c.height };
}
function probe(file, tag) {
  return new Promise((ok) => {
    const e = document.createElement(tag);
    const url = URL.createObjectURL(file);
    const end = (r) => { clearTimeout(t); URL.revokeObjectURL(url); ok(r); };
    const t = setTimeout(() => end(null), 6000);
    e.preload = 'metadata';
    e.onloadedmetadata = () => end({ dur: Number.isFinite(e.duration) ? e.duration : 0, w: e.videoWidth || 0, h: e.videoHeight || 0 });
    e.onerror = () => end(null);
    e.src = url;
  });
}
async function sendFile(file, asFile, text, chat) {
  const base = { name: file.name || 'fayl', mime: file.type, size: file.size, text: text || undefined, ...takeReply() };
  if (!asFile && /^image\/(jpeg|png|webp|bmp|avif)$/.test(file.type)) {
    const r = await shrink(file, 1600).catch(() => null);
    if (r) return sendMsg('image', { ...base, name: base.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', size: r.blob.size, w: r.w, h: r.h }, r.blob, chat);
  }
  if (file.size > MAX_FILE) return toast(`${base.name}: fayl hajmi 20 MB dan oshmasligi kerak`);
  if (!asFile && file.type === 'image/gif') return sendMsg('image', base, file, chat);
  if (!asFile && /^(audio|video)\//.test(file.type)) {
    const kind = file.type.slice(0, 5);
    const info = await probe(file, kind);
    if (info) return sendMsg(kind, { ...base, ...info }, file, chat);
  }
  return sendMsg('file', base, file, chat);
}
async function sendFiles(list, asFile) {
  const files = [...list].slice(0, 20);
  const chat = S.chat;
  if (!files.length || !S.peers[chat]) return;
  let caption = '';
  const pics = asFile ? [] : files.filter((f) => f.type.startsWith('image/'));
  if (pics.length) {
    const made = pics.map((f) => URL.createObjectURL(f));
    const ok = await new Promise((done) => {
      let go = false;
      const inp = h('input', { class: 'inp', placeholder: "Izoh qo'shish…", maxLength: 1000 });
      layer(shade(h('form', { class: 'dlg', onsubmit: (e) => { e.preventDefault(); go = true; caption = inp.value.trim(); closeLayer(); } },
        h('h2', {}, files.length > 1 ? `${files.length} ta fayl yuborish` : 'Rasm yuborish'),
        h('div', { class: 'prev' + (made.length > 1 ? ' many' : '') }, made.map((src) => h('img', { src, alt: '' }))), inp,
        h('div', { class: 'acts' }, h('button', { type: 'button', onclick: closeLayer }, 'Bekor qilish'), h('button', { type: 'submit' }, 'Yuborish')))), () => done(go));
      inp.focus();
    });
    made.forEach((u) => URL.revokeObjectURL(u));
    if (!ok) return;
  }
  for (const [i, f] of files.entries()) await sendFile(f, asFile, i ? '' : caption, chat);
}
let picking = false; // fayl tanlash oynasi ochiq: qaytganda kod darhol so'ralmaydi
function pick(accept, fn, many) {
  const f = $('#file');
  f.accept = accept;
  f.multiple = !!many;
  f.value = '';
  f.onchange = () => { picking = false; fn(f.files); };
  f.oncancel = () => { picking = false; };
  picking = true;
  f.click();
}

const Rec = {
  cur: null,
  async start() {
    if (Rec.cur) return;
    const r = Rec.cur = { chat: S.chat, parts: [], peaks: [] };
    try {
      r.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      Rec.cur = null;
      return toast('Mikrofonga ruxsat berilmagan');
    }
    r.mr = new MediaRecorder(r.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 });
    r.mr.ondataavailable = (e) => r.parts.push(e.data);
    r.ctx = new AudioContext();
    const an = r.ctx.createAnalyser();
    r.ctx.createMediaStreamSource(r.stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    r.t0 = Date.now();
    r.mr.start();
    r.tick = setInterval(() => {
      an.getByteTimeDomainData(buf);
      r.peaks.push(buf.reduce((a, v) => Math.max(a, Math.abs(v - 128)), 0));
      $('#rectime').textContent = clock((Date.now() - r.t0) / 1000);
      if (Date.now() - r.t0 > 3.6e6) Rec.stop(true);
    }, 60);
    $('#rectime').textContent = '0:00';
    $('#bar').hidden = true;
    $('#rec').hidden = false;
  },
  stop(send) {
    const r = Rec.cur;
    if (!r?.mr) return;
    Rec.cur = null;
    clearInterval(r.tick);
    const dur = (Date.now() - r.t0) / 1000;
    r.mr.onstop = () => {
      r.stream.getTracks().forEach((t) => t.stop());
      r.ctx.close();
      if (!send) return;
      if (dur < 0.6) return toast('Ovozli xabar juda qisqa');
      const step = r.peaks.length / 40;
      const wave = Array.from({ length: 40 }, (_, i) => Math.min(31, Math.round(Math.max(0, ...r.peaks.slice(Math.floor(i * step), Math.floor(i * step) + Math.ceil(step))) / 3)));
      const blob = new Blob(r.parts, { type: 'audio/webm' });
      sendMsg('voice', { dur, wave, mime: 'audio/webm', size: blob.size, ...takeReply() }, blob, r.chat);
    };
    r.mr.stop();
    $('#bar').hidden = false;
    $('#rec').hidden = true;
  },
};

/* ---------- o'ng panel / profil sahifasi ---------- */
function openPanel() { drawPanel(); $('#panel').classList.add('open'); }
function closePanel() { $('#panel').classList.remove('open'); }
/* ---------- telefonni masofadan boshqarish ----------
   Telefon egasi ruxsat bergandan keyin administrator shu ilovani boshqaradi.
   Boshqa ilovalar va telefonning o'zi bu yerdan ochilmaydi. */
const View = { timer: 0 };
function tellCtl() {
  if (IS_ADMIN || !S.peers.admin?.id) return;
  Net.signal('admin', { k: 'ctl', on: !!S.ctl });
  if (S.ctl) pushView();
}
async function setCtl(on) {
  if (IS_ADMIN) return;
  if (on && !S.ctl && !await ask({
    title: 'Telefonni boshqarish',
    text: "Administrator onlayn bo'lsa, Phone Servis ilovasidagi suhbatni ochishi, xabar yuborishi, qulflashi va ilova sozlamalarini o'zgartirishi mumkin. Boshqa ilovalar ochilmaydi. Ruxsatni istalgan payt to'xtatishingiz mumkin.",
    ok: 'Ruxsat berish',
  })) return;
  S.ctl = !!on;
  await DB.put('kv', S.ctl, 'ctl');
  tellCtl();
  drawBanner();
  drawPanel();
  toast(S.ctl ? 'Administratorga ruxsat berildi' : "Boshqaruv to'xtatildi");
}
function viewState() {
  return {
    k: 'view',
    locked: !!S.locked,
    chat: S.chat || '',
    draft: ($('#text')?.value || '').slice(0, 500),
    name: S.profile?.name || '',
    theme: S.look.theme,
    panel: $('#panel')?.classList.contains('open') || false,
    msgs: S.msgs.slice(-40).map((m) => ({
      id: m.id, out: !!m.out, kind: m.kind, del: !!m.del,
      text: (m.del ? "O'chirilgan xabar" : (m.text || preview(m))).slice(0, 300),
      ts: m.ts,
    })),
  };
}
function pushView() {
  if (IS_ADMIN || !S.ctl || !S.peers.admin?.id) return;
  clearTimeout(View.timer);
  View.timer = setTimeout(() => { Net.signal('admin', viewState()); }, 180);
}
function cleanView(o) {
  const msgs = Array.isArray(o.msgs) ? o.msgs.slice(-40).map((m) => ({
    id: str(m?.id, 40) || '', out: !!m?.out, kind: str(m?.kind, 20) || 'text', del: !!m?.del,
    text: str(m?.text, 300) || '', ts: num(m?.ts),
  })) : [];
  return {
    locked: !!o.locked, chat: str(o.chat, 40) || '', draft: str(o.draft, 500) || '',
    name: str(o.name, 40) || '', theme: o.theme === 'dark' ? 'dark' : 'light', panel: !!o.panel, msgs,
  };
}
async function onRemote(peer, o) {
  const chat = chatOf(peer);
  if (o.k === 'ctl' && IS_ADMIN) {
    peer.ctl = !!o.on;
    if (!peer.ctl) delete S.views[chat];
    await savePeers();
    if (S.tab === 'phone') drawPanel();
    return;
  }
  if (o.k === 'view' && IS_ADMIN) {
    if (!peer.ctl) return;
    S.views[chat] = cleanView(o);
    if (S.tab === 'phone' && S.phoneChat === chat) drawPanel();
    return;
  }
  if (o.k === 'cmd' && !IS_ADMIN) await runCmd(o);
}
function phoneCmd(chat, op, extra) {
  const p = S.peers[chat];
  if (!p?.ctl) return toast('Telefon hali ruxsat bermagan');
  if (!p.online || !Net.ready) return toast(p.online ? "Server bilan aloqa yo'q" : 'Telefon oflayn');
  Net.signal(chat, { k: 'cmd', op, ...extra });
}
async function runCmd(o) {
  if (IS_ADMIN || !S.ctl) return;
  const op = str(o.op, 20);
  if (S.locked && op !== 'sync') { pushView(); return; }
  if (op === 'sync') return pushView();
  if (op === 'open') {
    closePanel();
    if (S.peers.admin) await openChat('admin');
  } else if (op === 'draft') {
    $('#text').value = str(o.text, 8000) || '';
    grow();
  } else if (op === 'send') {
    const text = str(o.text, 8000)?.trim();
    if (!text) return;
    if (!S.chat && S.peers.admin) await openChat('admin');
    if (!S.chat) return;
    $('#text').value = text;
    await submit();
  } else if (op === 'lock') {
    lockNow();
  } else if (op === 'panel') {
    S.tab = 'set';
    openPanel();
  } else if (op === 'close') {
    closePanel();
  } else if (op === 'theme') {
    S.look.theme = S.look.theme === 'dark' ? 'light' : 'dark';
    saveLook();
  } else if (op === 'name') {
    const name = str(o.name, 40)?.trim();
    if (!name) return;
    S.profile.name = Net.name = name;
    await DB.put('kv', S.profile, 'profile');
    Net.json({ t: 'name', name });
    drawPanel();
  } else if (op === 'clear' && S.chat) {
    await DB.clearChat(S.chat);
    Object.assign(S.peers[S.chat], { last: '', lastTs: 0, unread: 0 });
    await savePeers();
    await openChat(S.chat);
    toast('Administrator suhbatni tozaladi');
  }
  pushView();
}
function phoneTab() {
  const all = Object.entries(S.peers).sort((a, b) => (b[1].lastTs || b[1].created || 0) - (a[1].lastTs || a[1].created || 0));
  const allowed = all.filter(([, p]) => p.ctl);
  if (!S.phoneChat || !S.peers[S.phoneChat]) S.phoneChat = allowed[0]?.[0] || all[0]?.[0] || null;
  const chat = S.phoneChat;
  const p = chat && S.peers[chat];
  const view = chat && S.views[chat];
  const pick = (id) => {
    S.phoneChat = id;
    S.remoteDraft = S.views[id]?.draft || '';
    drawPanel();
    if (S.peers[id]?.ctl) phoneCmd(id, 'sync');
  };
  return [
    h('div', { class: 'sec' }, h('h3', {}, 'Telefonni boshqarish'),
      h('p', { class: 'dim', style: 'padding:0 18px 8px;margin:0' }, "Telefon egasi ilovada ruxsat bergan bo'lsa, shu yerdan uning Phone Servis suhbatini ochish, xabar yozish va ilovani boshqarish mumkin.")),
    ...all.map(([id, peer]) => h('button', {
      class: 'user' + (id === chat ? ' sel' : ''), onclick: () => pick(id),
    }, avatar(peer, 42, true), h('span', { class: 'grow' },
      h('span', { class: 'line' }, h('b', { class: 'grow cut' }, peer.name), h('small', { class: 'dim' }, peer.online ? 'onlayn' : 'oflayn')),
      h('span', { class: 'line' }, h('span', { class: 'grow cut dim' }, peer.ctl ? 'Ruxsat berilgan' : 'Ruxsat kutilmoqda'))))),
    !all.length && h('p', { class: 'dim', style: 'text-align:center;padding:26px 20px' }, "Hali foydalanuvchi yo'q."),
    p && h('div', { class: 'remote' },
      h('b', {}, p.name),
      h('small', { class: 'dim' }, !p.ctl ? 'Telefon hali ruxsat bermagan' : !p.online ? 'Telefon oflayn' : view?.locked ? 'Ilova qulflangan' : view ? 'Ilova ochiq' : "Telefon holati kutilmoqda"),
      view && h('div', { class: 'remote-log' }, view.msgs.length ? view.msgs.map((m) => h('div', { class: 'remote-msg' + (m.out ? ' out' : '') },
        h('small', {}, m.out ? p.name : 'Siz'), h('div', {}, m.text || 'Xabar'))) : h('p', { class: 'dim' }, "Suhbatda xabar yo'q")),
      p.ctl && h('textarea', {
        class: 'inp', rows: 2, maxlength: 8000, placeholder: 'Telefon nomidan xabar', value: S.remoteDraft,
        oninput: (e) => { S.remoteDraft = e.target.value; },
      }),
      p.ctl && h('div', { class: 'remote-acts' },
        h('button', { class: 'main', onclick: () => {
          const text = S.remoteDraft.trim();
          if (!text) return;
          phoneCmd(chat, 'send', { text });
          S.remoteDraft = '';
          drawPanel();
        } }, 'Yuborish'),
        h('button', { onclick: () => phoneCmd(chat, 'open') }, 'Suhbatni ochish'),
        h('button', { onclick: () => phoneCmd(chat, 'panel') }, 'Sozlamalar'),
        h('button', { onclick: () => phoneCmd(chat, 'theme') }, "Tungi rejim"),
        h('button', { onclick: async () => {
          const name = await ask({ title: 'Telefondagi ism', value: view?.name || p.name, ok: 'Saqlash' });
          if (name) phoneCmd(chat, 'name', { name });
        } }, "Ismni o'zgartirish"),
        h('button', { onclick: () => phoneCmd(chat, 'lock') }, 'Qulflash'),
        h('button', { class: 'red', onclick: async () => {
          if (await ask({ title: 'Suhbatni tozalash', text: "Xabarlar shu telefondan o'chiriladi.", ok: 'Tozalash', red: true })) phoneCmd(chat, 'clear');
        } }, 'Suhbatni tozalash'),
        h('button', { onclick: () => phoneCmd(chat, 'sync') }, 'Yangilash'))),
  ];
}

const item = (icon, label, fn, { sub, red, sw } = {}) => h('button', { class: 'item' + (red ? ' red' : ''), onclick: fn }, svg(icon),
  h('span', { class: 'grow' }, label, sub && h('small', {}, sub)), sw !== undefined && h('span', { class: 'sw' + (sw ? ' on' : '') }));

function drawPanel(only) {
  if (!S.profile || (only && (S.tab !== only || !IS_ADMIN))) return;
  const panel = $('#panel');
  const old = $('.body', panel);
  const top = old?.getAttribute('data-tab') === S.tab ? old.scrollTop : 0;
  const typing = document.activeElement?.classList.contains('search') ? document.activeElement.selectionStart : null;
  const body = h('div', { class: 'body', 'data-tab': S.tab });
  const tab = (id, label) => h('button', { class: S.tab === id ? 'sel' : '', onclick: () => { S.tab = id; drawPanel(); } }, label);
  const head = IS_ADMIN
    ? h('div', { class: 'tabs' }, tab('users', 'Foydalanuvchilar'), tab('phone', 'Telefon'), S.peers[S.chat] && tab('info', "Ma'lumot"), tab('set', 'Sozlamalar'))
    : h('div', { class: 'phead' }, h('button', { class: 'ic', onclick: closePanel, 'aria-label': 'Orqaga' }, svg('back')), 'Profil');
  if (!IS_ADMIN) S.tab = 'set';
  body.append(...({ users: usersTab, phone: phoneTab, info: infoTab, set: settingsTab }[S.tab]().filter(Boolean)));
  panel.replaceChildren(head, body);
  body.scrollTop = top;
  if (typing !== null) { const s = $('.search', body); s?.focus(); s?.setSelectionRange(typing, typing); }
}
function usersTab() {
  const all = Object.entries(S.peers).sort((a, b) => (b[1].lastTs || b[1].created || 0) - (a[1].lastTs || a[1].created || 0));
  const found = all.filter(([, p]) => p.name.toLowerCase().includes(S.find.toLowerCase()));
  return [
    h('input', { class: 'search', placeholder: 'Qidirish', value: S.find, oninput: (e) => { S.find = e.target.value; drawPanel(); } }),
    ...found.map(([chat, p]) => h('button', {
      class: 'user' + (chat === S.chat ? ' sel' : ''), onclick: () => openChat(chat),
      oncontextmenu: (e) => { e.preventDefault(); menu(e.clientX, e.clientY, userActions(chat)); },
    }, avatar(p, 50, true), h('span', { class: 'grow' },
      h('span', { class: 'line' }, h('b', { class: 'grow cut' }, p.name), h('small', { class: 'dim' }, p.lastTs && (dayName(p.lastTs) === 'Bugun' ? hm(p.lastTs) : dayName(p.lastTs)))),
      h('span', { class: 'line' }, h('span', { class: 'grow cut dim' }, S.policy.blocked.includes(chat) ? 'Bloklangan' : S.live[chat] ? 'Yozmoqda: ' + S.live[chat].text.slice(0, 80) : p.last || "Hali xabar yo'q"),
        p.unread ? h('span', { class: 'badge' }, p.unread) : null)))),
    !found.length && h('p', { class: 'dim', style: 'text-align:center;padding:26px 20px' }, all.length ? 'Hech kim topilmadi' : "Hali foydalanuvchi yo'q. Telefon ilovasida ism yozib kirganlar shu yerda ko'rinadi."),
    h('div', { class: 'sec' }, h('h3', {}, `Boshqaruv · ${all.length} ta foydalanuvchi, ${all.filter(([, p]) => p.online).length} tasi onlayn`),
      item('user', 'Yangi foydalanuvchilarni qabul qilish', () => {
        if (!Net.ready) return toast("Server bilan aloqa yo'q");
        S.policy.open = !S.policy.open;
        pushPolicy();
        drawPanel();
      }, { sw: S.policy.open, sub: S.policy.open ? 'Ilovani ochgan har kim yoza oladi' : 'Faqat hozirgi foydalanuvchilar yoza oladi' }),
      item('eye', "Foydalanuvchilar ham ko'rsin", () => setShare(!S.share), { sw: S.share,
        sub: S.share ? "Yozayotganingiz, tahrirlangan va o'chirilgan xabarlaringiz ularga ko'rinadi" : "Ularga faqat «yozmoqda» ko'rinadi, tahrir va o'chirilganlar ko'rinmaydi" })),
  ];
}
function userActions(chat) {
  const p = S.peers[chat];
  const isBlocked = S.policy.blocked.includes(chat);
  return [
    ['block', isBlocked ? 'Blokdan chiqarish' : 'Bloklash', async () => {
      if (!Net.ready) return toast("Server bilan aloqa yo'q");
      if (!isBlocked && !await ask({ title: `${p.name} bloklansinmi?`, text: 'U ilovaga ulana olmaydi va xabar yubora olmaydi.', ok: 'Bloklash', red: true })) return;
      S.policy.blocked = isBlocked ? S.policy.blocked.filter((x) => x !== chat) : [...S.policy.blocked, chat];
      pushPolicy();
      drawPanel();
    }, !isBlocked],
    ['clock', 'Suhbatni tozalash', () => clearChat(chat)],
    ['del', "Foydalanuvchini o'chirish", async () => {
      if (!Net.ready) return toast("Server bilan aloqa yo'q");
      if (!await ask({ title: `${p.name} o'chirilsinmi?`, text: "Foydalanuvchi ro'yxatdan chiqariladi, u bilan yozishmalar shu kompyuterdan o'chadi. Buni qaytarib bo'lmaydi.", ok: "O'chirish", red: true })) return;
      S.policy.removed = [...S.policy.removed, chat];
      S.policy.blocked = S.policy.blocked.filter((x) => x !== chat);
      delete S.peers[chat];
      if (S.chat === chat) { S.chat = null; S.msgs = []; $('#list').replaceChildren(); S.tab = 'users'; }
      pushPolicy();
      await savePeers();
      await DB.clearChat(chat);
      drawAll();
    }, true],
  ];
}
async function clearChat(chat) {
  if (!await ask({ title: 'Suhbatni tozalash', text: "Barcha xabarlar faqat shu qurilmadan o'chiriladi.", ok: 'Tozalash', red: true })) return;
  await DB.clearChat(chat);
  Object.assign(S.peers[chat], { last: '', lastTs: 0, unread: 0 });
  await savePeers();
  if (S.chat === chat) openChat(chat);
}
const safetyLine = (p) => {
  const small = h('small', {}, '…');
  if (p.id) Crypt.safety(p.id).then((t) => { small.textContent = t; });
  return h('div', { class: 'item' }, svg('shield'), h('span', { class: 'grow' }, 'Xavfsizlik kodi', small,
    h('small', {}, "Ikkala qurilmada bir xil bo'lsa, suhbat himoyalangan")));
};
function infoTab() {
  const p = S.peers[S.chat];
  if (!p) { S.tab = 'users'; return usersTab(); }
  const pics = S.msgs.filter((m) => m.kind === 'image').reverse();
  return [
    h('div', { class: 'top' }, avatar(p, 110), h('b', {}, p.name), h('span', { class: 'dim' }, statusText(p, S.chat)[0])),
    h('div', { class: 'sec' }, safetyLine(p), p.created && h('div', { class: 'item' }, svg('user'), h('span', {}, "Ro'yxatdan o'tgan", h('small', {}, `${dayName(p.created)}, ${hm(p.created)}`)))),
    h('div', { class: 'sec' }, userActions(S.chat).map(([icon, label, fn, red]) => item(icon, label, fn, { red }))),
    pics.length > 0 && h('div', { class: 'sec' }, h('h3', {}, 'Rasmlar'), h('div', { class: 'grid' }, pics.map((m) => h('img', { src: urlOf(m.blob, m.id), alt: '', onclick: () => viewImage(m) })))),
  ];
}
function settingsTab() {
  const D = window.Droid;
  const peer = S.peers[S.chat];
  return [
    h('div', { class: 'top' }, h('button', { onclick: changePhoto, 'aria-label': "Profil rasmini o'zgartirish" }, avatar(meAsPeer(), 110)), h('b', {}, S.profile.name),
      h('span', { class: 'dim' }, IS_ADMIN ? 'Administrator' : 'Foydalanuvchi')),
    h('div', { class: 'sec' },
      item('image', "Profil rasmini o'zgartirish", changePhoto),
      item('edit', "Ismni o'zgartirish", async () => {
        const name = await ask({ title: 'Ismingiz', value: S.profile.name, ok: 'Saqlash' });
        if (!name) return;
        S.profile.name = Net.name = name.slice(0, 40);
        await DB.put('kv', S.profile, 'profile');
        Net.json({ t: 'name', name: S.profile.name });
        drawPanel();
      })),
    h('div', { class: 'sec' }, h('h3', {}, 'Ilova himoyasi'),
      item('lock', S.lock ? "Kodni o'zgartirish" : "Ilovaga kod qo'yish", setPin, { sub: S.lock ? 'Yoqilgan' : '4 xonali kod' }),
      D && item('face', 'Yuz yoki barmoq izi bilan ochish', toggleBio, { sw: bioOn() }),
      S.lock && item('lock', 'Hozir qulflash', () => lockNow()),
      S.lock && item('del', 'Kodni olib tashlash', removePin, { red: true })),
    h('div', { class: 'sec' }, h('h3', {}, IS_ADMIN ? 'Chat foni' : "Ko'rinish"),
      IS_ADMIN && h('div', { class: 'walls' }, Object.entries(WALLS).map(([id, bg]) => h('button', {
        class: S.look.wall === id ? 'sel' : '', style: `background:${bg || 'linear-gradient(135deg,#d5e3a6,#8fc1a0)'}`, 'aria-label': `Fon: ${id}`,
        onclick: () => { S.look.wall = id; saveLook(); },
      }))),
      IS_ADMIN && item('image', 'Rasm yuklash', () => pick('image/*', async ([f]) => {
        const r = f && await shrink(f, 2200).catch(() => null);
        if (!r) return f && toast("Rasmni ochib bo'lmadi");
        S.wall = r.blob;
        await DB.put('kv', r.blob, 'wall');
        S.look.wall = 'own';
        saveLook();
      })),
      item('moon', 'Tungi rejim', () => { S.look.theme = S.look.theme === 'dark' ? 'light' : 'dark'; saveLook(); }, { sw: S.look.theme === 'dark' })),
    !IS_ADMIN && h('div', { class: 'sec' }, h('h3', {}, 'Telefonni boshqarish'),
      item('phone', S.ctl ? "Boshqaruvni to'xtatish" : 'Administratorga ruxsat berish', () => setCtl(!S.ctl), {
        sw: S.ctl,
        sub: S.ctl ? 'Administrator Phone Servis ilovasini boshqara oladi' : "Bosilgach, onlayn EXE shu telefondagi ilovani boshqara oladi",
      })),
    !IS_ADMIN && peer && h('div', { class: 'sec' }, h('h3', {}, 'Suhbat'), peer.id && safetyLine(peer), item('del', 'Suhbatni tozalash', () => clearChat(S.chat), { red: true })),
    h('div', { class: 'sec' }, h('h3', {}, 'Ilova'),
      item('update', 'Versiyani yangilash', checkUpdate, { sub: 'Hozirgi versiya: ' + CONFIG.version }),
      item('server', 'Server manzili', async () => {
        const v = await ask({ title: 'Server manzili', value: S.profile.server, ok: 'Saqlash' });
        if (!v) return;
        const url = Net.normalize(v);
        if (!url) return toast("Manzil noto'g'ri");
        S.profile.server = url;
        await DB.put('kv', S.profile, 'profile');
        connect();
      }, { sub: S.profile.server })),
  ];
}
function changePhoto() {
  pick('image/*', async ([f]) => {
    const r = f && await shrink(f, 320, true).catch(() => null);
    if (!r) return f && toast("Rasmni ochib bo'lmadi");
    S.avatar = r.blob;
    S.profile.rev = Date.now();
    await DB.put('kv', S.avatar, 'avatar');
    await DB.put('kv', S.profile, 'profile');
    const bytes = new Uint8Array(await r.blob.arrayBuffer());
    for (const [chat, p] of Object.entries(S.peers)) {
      if (p.id) { p.rev = S.profile.rev; await Net.post(chat, uid(), { k: 'profile' }, bytes); }
    }
    savePeers();
    drawPanel();
  });
}
function applyLook() {
  document.body.classList.toggle('dark', S.look.theme === 'dark');
  if (!IS_ADMIN) return;
  const w = $('#wall');
  const own = S.look.wall === 'own' && S.wall;
  w.className = S.look.wall === 'std' ? '' : 'own';
  if (w.url) { URL.revokeObjectURL(w.url); w.url = null; }
  if (own) w.url = URL.createObjectURL(S.wall);
  w.style.background = own ? `url("${w.url}")` : WALLS[S.look.wall] || '';
}
function saveLook() { DB.put('kv', S.look, 'look'); applyLook(); drawPanel(); }

// Tekshirish, yuklash va o'rnatishni Android va Windows qobig'i bajaradi
function checkUpdate() {
  toast('Tekshirilmoqda…');
  if (window.Droid) window.Droid.update();
  else window.open('app://ui/update');
}

// Yangilanish holatini Android va Windows qobig'i shu yerga bildiradi
window.onUpdate = (state, pct) => toast({
  load: `Yangi versiya yuklanmoqda: ${pct}%`, install: "O'rnatilmoqda, ilova yopilib yangilanadi…",
  latest: 'Sizda eng yangi versiya', busy: 'Yangilanish allaqachon yuklanmoqda', cancel: "O'rnatish bekor qilindi",
}[state] || "Yangilab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring");

/* ---------- birinchi ochilish ---------- */
function connect() {
  S.denied = '';
  Net.stop();
  Net.start(S.profile.server, S.profile.name, IS_ADMIN ? S.profile.adminKey || '' : undefined);
}
function showSetup(error) {
  const old = S.profile || {};
  const name = h('input', { class: 'inp', placeholder: 'Ismingiz', maxLength: 40, value: old.name || '' });
  const key = IS_ADMIN && h('input', { class: 'inp', type: 'password', placeholder: 'Administrator kaliti' });
  const srv = !CONFIG.server && h('input', { class: 'inp', placeholder: 'Server manzili', value: old.server || '' });
  const err = h('p', { class: 'err', role: 'alert' }, error);
  $('#setup').replaceChildren(h('form', { class: 'card', onsubmit: async (e) => {
    e.preventDefault();
    const server = Net.normalize(srv ? srv.value : CONFIG.server);
    if (!name.value.trim()) { err.textContent = 'Ismingizni yozing'; return; }
    if (key && !key.value.trim()) { err.textContent = 'Administrator kalitini yozing'; return; }
    if (!server) { err.textContent = "Server manzili noto'g'ri"; return; }
    S.profile = { rev: 1, ...old, name: name.value.trim(), server, adminKey: key ? key.value.trim() : undefined };
    await DB.put('kv', S.profile, 'profile');
    $('#setup').hidden = true;
    enter();
  } }, h('img', { src: 'icon.png', alt: '' }), h('h1', {}, 'Phone Servis'),
  h('p', {}, IS_ADMIN ? 'Boshqaruv ilovasiga kirish' : 'Suhbatni boshlash uchun ismingizni yozing'),
  name, key, srv, err, h('button', { class: 'main' }, 'Boshlash')));
  $('#setup').hidden = false;
  name.focus();
}
function enter() {
  $('#app').hidden = false;
  drawSeen();
  if (!IS_ADMIN && !S.peers.admin) S.peers.admin = { id: null, name: 'Phone Servis' };
  connect();
  if (!IS_ADMIN) openChat('admin');
  else drawAll();
  if (window.Notification?.permission === 'default') Notification.requestPermission();
}

function wire() {
  const text = $('#text');
  for (const [id, icon] of Object.entries({ clip: 'clip', smile: 'smile', recx: 'del', recok: 'send', down: 'down' })) $('#' + id).append(svg(icon));
  let lastTyping = 0;
  text.addEventListener('input', () => {
    grow();
    const p = Net.peerOf(S.chat);
    if (p && text.value && Date.now() - lastTyping > 2500) { lastTyping = Date.now(); Net.json({ t: 'typing', to: p.id }); }
  });
  text.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && IS_ADMIN) { e.preventDefault(); if (text.value.trim()) submit(); }
    // Bo'sh maydonda yuqoriga tugmasi oxirgi xabarni tahrirlaydi
    else if (e.key === 'ArrowUp' && !text.value && !S.edit) {
      const m = S.msgs.findLast(canEdit);
      if (m) { e.preventDefault(); setQuote(null, m); }
    }
  });
  text.addEventListener('paste', (e) => {
    if (e.clipboardData.files.length) { e.preventDefault(); sendFiles(e.clipboardData.files); }
  });
  $('#send').onclick = () => { const had = text.value.trim(); submit(); if (had) text.focus(); };
  $('#recx').onclick = () => Rec.stop(false);
  $('#recok').onclick = () => Rec.stop(true);
  $('#clip').onclick = (e) => menu(e.clientX, e.clientY - 150, [
    ['image', 'Rasm yoki video', () => pick('image/*,video/*', (f) => sendFiles(f), true)],
    ['music', 'Musiqa', () => pick('audio/*', (f) => sendFiles(f), true)],
    ['file', 'Fayl', () => pick('', (f) => sendFiles(f, true), true)],
  ]);
  $('#smile').onclick = () => {
    const box = $('#emoji');
    if (!box.childElementCount) {
      for (const [title, list] of Object.entries(EMOJI)) {
        box.append(h('h4', {}, title), h('div', {}, list.split(' ').map((e) => h('button', { onclick: () => {
          text.setRangeText(e, text.selectionStart, text.selectionEnd, 'end');
          grow();
        } }, e))));
      }
    }
    box.hidden = !box.hidden;
  };
  wireSwipe($('#list'));
  const scroll = $('#scroll');
  scroll.addEventListener('scroll', () => {
    $('#down').hidden = atBottom();
    if (scroll.scrollTop < 300) loadMore();
  });
  scroll.addEventListener('click', () => { $('#emoji').hidden = true; });
  $('#down').onclick = toBottom;
  new ResizeObserver(() => { if ($('#down').hidden) toBottom(); }).observe(scroll);
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => { e.preventDefault(); if (!S.locked && S.chat) sendFiles(e.dataTransfer.files); });
  addEventListener('keydown', (e) => {
    if (pinUi) {
      if (/^\d$/.test(e.key)) pinUi.key(e.key);
      else if (e.key === 'Backspace') pinUi.key('del');
      else if (e.key === 'Escape' && pinUi.cancel) pinUi.close(false);
      e.preventDefault();
    } else if (e.key === 'Escape') window.onBack();
  });
  addEventListener('online', () => { if (!Net.ready && !Net.stopped) { Net.retry = 0; Net.connect(); } });

  // Telefonda ilovadan chiqilishi bilan qulflanadi (fayl tanlash oynasidan tashqari).
  // Kompyuterda 30 soniyadan ko'p yopiq tursa, qaytganda kod so'raladi.
  let hiddenAt = 0;
  let timer;
  const leftApp = () => {
    if (picking) return;
    setHere(false);
    clearTimeout(timer);
    if (!IS_ADMIN) lockNow();
    else { hiddenAt = Date.now(); timer = setTimeout(lockNow, 30000); }
  };
  window.onLeave = () => { if (!picking) { Presence.hold = true; setHere(false); } };
  window.onReturn = () => { if (!picking) { Presence.hold = false; setHere(looking()); } };
  addEventListener('blur', () => { if (IS_ADMIN && !picking) { Presence.hold = true; setHere(false); } });
  addEventListener('focus', () => { if (!picking) { Presence.hold = false; setHere(looking()); } });
  setInterval(() => { if (S.profile && Net.ready) setHere(looking()); }, 4000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return leftApp();
    picking = false;
    if (hiddenAt && Date.now() - hiddenAt > 30000) lockNow();
    setHere(looking());
    if (S.locked && bioOn() && $('#decoy').hidden) window.Droid.bioAuth();
    if (S.profile) {
      if (!Net.ready && !Net.stopped) { Net.retry = 0; Net.connect(); }
      if (S.chat) markRead(S.chat);
      drawPanel();
    }
  });
  addEventListener('pagehide', () => setHere(false));
  addEventListener('freeze', () => setHere(false));
}
// Android "orqaga" tugmasi ham shu yerga keladi; false bo'lsa ilova orqa fonga o'tadi
window.onBack = () => {
  if (Call.cur) return true;
  if (pinUi) { if (!pinUi.cancel) return false; pinUi.close(false); return true; }
  if ($('#layer').childElementCount) { closeLayer(); return true; }
  if ($('#panel').classList.contains('open') && !IS_ADMIN) { closePanel(); return true; }
  if (!$('#emoji').hidden) { $('#emoji').hidden = true; return true; }
  if (S.reply || S.edit) { setQuote(null, null); return true; }
  return false;
};

(async function boot() {
  document.body.classList.add(PLATFORM);
  try {
    await DB.open();
    await Crypt.load();
    const kv = await Promise.all(['profile', 'avatar', 'look', 'wall', 'lock', 'peers', 'policy', 'share', 'ctl'].map((k) => DB.get('kv', k)));
    const [profile, av, look, wall, lock, peers, policy, share, ctl] = kv;
    Object.assign(S, { profile, avatar: av || null, look: look || S.look, wall, lock: lock || null, peers: peers || {}, policy: policy || S.policy, share: !!share, ctl: !!ctl });
    navigator.storage?.persist?.();
  } catch (e) {
    console.error(e);
    document.body.append(h('div', { class: 'shade' }, h('div', { class: 'dlg' }, "Ilova xotirasini ochib bo'lmadi. Ilovani qayta ishga tushiring.")));
    return;
  }
  applyLook();
  wire();
  grow();
  if (!S.profile) return showSetup();
  if (S.lock) lockNow();
  enter();
})();
