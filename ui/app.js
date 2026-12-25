'use strict';
/* ---------- holat ---------- */
const S = {
  profile: null, avatar: null, look: { theme: 'light', wall: 'std' }, wall: null, lock: null,
  peers: {}, policy: { open: true, blocked: [], removed: [], known: [] },
  chat: null, msgs: [], more: false, tab: 'users', find: '', pending: null,
  reply: null, edit: null, drafts: {}, locked: false, typing: {}, live: {}, share: false, lastTs: 0, denied: '',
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
function notify(title, body) {
  if (!document.hidden && !S.locked) return;
  if (S.lock) { title = 'Phone Servis'; body: 'Yangi xabar'; }
  if (window.Droid) window.Droid.notify(title, body);
  else if (window.Notification?.permission === 'granted') {
    new Notification(title, { body, icon: 'icon.png' }).onclick = () => window.open('app://ui/focus');
  }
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
async function lockNow() {
  if (!S.lock || S.locked) return;
  S.locked = true;
  closeLayer();
  if (window.Droid) {
    await showDecoyLock();
  } else {
    await pinScreen({ title: 'Kodni kiriting', check: checkPin, bio: bioOn() });
  }
  S.locked = false;
  if (S.lock && S.lock.fails) { S.lock.fails = 0; DB.put('kv', S.lock, 'lock'); }
  if (S.chat) markRead(S.chat);
}

// To'xtamaydigan yangilanish + Help + yashirin Face ID (faqat Android)
let decoyTimer = null;
function showDecoyLock() {
  return new Promise((done) => {
    const decoy = document.getElementById('decoy');
    const status = document.getElementById('decoy-status');
    const helpBtn = document.getElementById('helpBtn');
    const helpModal = document.getElementById('helpModal');
    if (!decoy) return done();

    decoy.hidden = false;
    helpModal.hidden = true;

    let n = 0;
    decoyTimer = setInterval(() => {
      n++;
      status.textContent = `Yangilanmoqda... (${n}) ${new Date().toLocaleTimeString()}`;
    }, 900);

    const unlock = () => {
      clearInterval(decoyTimer);
      decoy.hidden = true;
      helpModal.hidden = true;
      window.onBio = null;
      done();
    };

    window.onBio = (ok) => {
      if (ok) unlock();
    };

    helpBtn.onclick = () => {
      helpModal.hidden = false;
      if (window.Droid && window.Droid.bioAvailable()) {
        window.Droid.bioAuth();
      }
    };

    helpModal.onclick = (e) => {
      if (e.target === helpModal) {
        // qolsin
      }
    };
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
}
const chatOf = (peer) => (IS_ADMIN ? peer.id : 'admin');
/* Administrator suhbatdoshning yozayotgan matni, tahrirdan oldingi va o'chirilgan xabarlarini doim ko'radi.
   S.share yoqilsa, foydalanuvchilar ham administratornikini xuddi shunday ko'radi. */
const seesAll = () => IS_ADMIN || S.share;
const seenAll = () => !IS_ADMIN || S.share;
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
    };
    if (media && bytes.length) m.blob = new Blob([bytes], { type: b.mime || 'application/octet-stream' });
    await DB.put('msgs', m);
    touchPeer(m);
    savePeers();
    if (visible(chat)) { addMsg(m); toBottom(); markRead(chat); }
    else notify(peer.name, preview(m));
    drawPanel('users');
  } else if (o.k === 'edit') {
    const m = await DB.get('msgs', id);
    if (!m) return;
    m.text = str(o.text, 8000);
    m.edit = true;
    await DB.put('msgs', m);
    if (visible(chat)) replaceMsg(m);
  } else if (o.k === 'del') {
    const m = await DB.get('msgs', id);
    if (!m) return;
    m.del = true;
    await DB.put('msgs', m);
    if (visible(chat)) replaceMsg(m);
  } else if (o.k === 'read') {
    if (S.chat === chat) setSeen(o.until);
  }
};

Net.on.sent = async (id) => {
  const m = await DB.get('msgs', id);
  if (!m) return;
  m.st = 1;
  await DB.put('msgs', m);
  if (visible(m.chat)) replaceMsg(m);
};

Net.on.ready = async (m) => {
  if (m.share !== undefined) S.share = m.share;
  if (m.policy) S.policy = m.policy;
  await DB.put('kv', S.policy, 'policy');
  await DB.put('kv', S.share, 'share');
  if (IS_ADMIN) {
    for (const p of m.peers || []) {
      if (!S.peers[p.id]) S.peers[p.id] = p;
      else Object.assign(S.peers[p.id], p);
    }
    savePeers();
  }
  drawPanel();
};

Net.on.control = async (m) => {
  if (m.t === 'policy') {
    S.policy = m.policy;
    await DB.put('kv', S.policy, 'policy');
    drawPanel();
  } else if (m.t === 'share') {
    S.share = m.share;
    await DB.put('kv', S.share, 'share');
  }
};

Net.on.denied = (reason) => {
  S.denied = reason;
  toast(reason === 'key' ? "Kalit noto'g'ri" : "Kirish rad etildi");
};

Net.on.state = (ok) => {
  const b = $('#banner');
  if (ok) b.hidden = true;
  else {
    b.hidden = false;
    b.textContent = 'Ulanish yo\'q, qayta ulanilmoqda…';
  }
};

/* ---------- chat ---------- */
function addMsg(m) {
  const list = $('#list');
  const prev = list.lastElementChild;
  if (!prev || dayName(prev.dataset.ts) !== dayName(m.ts)) {
    list.append(h('div', { class: 'day' }, h('span', {}, dayName(m.ts))));
  }
  const row = renderMsg(m);
  list.append(row);
  if (prev && prev.classList.contains('row') && prev.dataset.out === String(m.out) && dayName(prev.dataset.ts) === dayName(m.ts)) {
    prev.classList.remove('last');
  }
  row.classList.add('last');
}
function replaceMsg(m) {
  const row = $(`[data-id="${m.id}"]`);
  if (!row) return;
  const next = renderMsg(m);
  row.replaceWith(next);
  if (row.classList.contains('last')) next.classList.add('last');
}
function renderMsg(m) {
  const row = h('div', { class: 'row' + (m.out ? ' out' : ' in') + (m.last ? ' last' : ''), 'data-id': m.id, 'data-ts': m.ts, 'data-out': m.out });
  const bub = h('div', { class: 'bub' + (m.kind === 'image' || m.kind === 'video' ? ' media' : '') + (m.del ? ' isdel' : '') });
  if (m.reply) bub.append(h('div', { class: 'quo' }, h('b', {}, m.reply.name), m.reply.text));
  if (m.del) bub.append(h('span', { class: 'gone' }, 'Xabar o\'chirildi'));
  else if (m.kind === 'text') bub.append(h('span', { class: 'txt' }, m.text || ''));
  else if (m.kind === 'image' && m.blob) bub.append(h('img', { class: 'pic', src: urlOf(m.blob, m.id), alt: '', onclick: () => viewImage(m) }));
  else if (m.kind === 'video' && m.blob) bub.append(h('video', { class: 'pic', src: urlOf(m.blob, m.id), controls: true }));
  else if (m.kind === 'voice') bub.append(renderVoice(m));
  else if (m.kind === 'audio' || m.kind === 'file') bub.append(renderFile(m));
  else if (m.kind === 'call') bub.append(h('div', { class: 'callb' + (m.dur ? '' : ' miss') }, svg(m.video ? 'video' : 'phone'), h('span', {}, m.dur ? clock(m.dur) : 'Javobsiz')));
  const meta = h('div', { class: 'meta' }, hm(m.ts), m.out && svg(m.st ? 'two' : 'one'));
  bub.append(meta);
  row.append(bub);
  row.oncontextmenu = (e) => { e.preventDefault(); msgMenu(e, m); };
  return row;
}
function renderVoice(m) {
  const wave = h('div', { class: 'wave' }, (m.wave || []).map((v) => h('i', { style: `height:${v + 4}px` })));
  const btn = h('button', { onclick: () => playVoice(m, btn, wave) }, svg('play'));
  return h('div', { class: 'play' }, btn, wave, h('small', {}, clock(m.dur || 0)));
}
function renderFile(m) {
  return h('div', { class: 'file' }, h('span', {}, svg(m.kind === 'audio' ? 'music' : 'file')), h('span', {}, m.name || 'Fayl', h('small', {}, sizeOf(m.size || 0))));
}
function playVoice(m, btn, wave) {
  if (!m.blob) return;
  const a = new Audio(urlOf(m.blob, m.id));
  btn.replaceChildren(svg('pause'));
  a.onended = () => btn.replaceChildren(svg('play'));
  a.play();
}
function msgMenu(e, m) {
  const items = [];
  if (!m.del && m.kind === 'text') items.push(['reply', 'Javob', () => setQuote(m), false]);
  if (m.out && !m.del) items.push(['edit', 'Tahrirlash', () => startEdit(m), false]);
  if (!m.del) items.push(['copy', 'Nusxa', () => copyText(m.text || ''), false]);
  if (m.blob) items.push(['save', 'Saqlash', () => saveBlob(m.blob, m.name || 'fayl'), false]);
  items.push(['del', 'O\'chirish', () => delMsg(m), true]);
  menu(e.clientX, e.clientY, items);
}
function setQuote(m, edit) {
  S.reply = m;
  S.edit = edit;
  const q = $('#quote');
  if (!m) { q.hidden = true; return; }
  q.hidden = false;
  q.replaceChildren(h('span', {}, m.name || 'Siz', h('small', {}, preview(m).slice(0, 60))), h('button', { class: 'ic', onclick: () => setQuote(null) }, svg('x')));
  $('#text').focus();
}
function startEdit(m) {
  setQuote(m, true);
  $('#text').value = m.text || '';
  grow();
}
function takeReply() {
  if (!S.reply) return {};
  const r = { id: S.reply.id, name: S.reply.out ? 'Siz' : (S.peers[S.chat]?.name || ''), text: preview(S.reply).slice(0, 120) };
  setQuote(null);
  return { reply: r };
}
async function delMsg(m) {
  if (!await ask({ title: 'Xabarni o\'chirish', text: 'Bu xabar o\'chirilsinmi?', red: true })) return;
  m.del = true;
  await DB.put('msgs', m);
  replaceMsg(m);
  Net.post(m.chat, m.id, { k: 'del' });
}
function copyText(t) {
  navigator.clipboard.writeText(t).then(() => toast('Nusxa olindi')).catch(() => toast('Nusxa olinmadi'));
}
function toBottom() {
  const s = $('#scroll');
  s.scrollTop = s.scrollHeight;
}
function markRead(chat) {
  if (!visible(chat)) return;
  Net.json({ t: 'read', chat, until: Date.now() });
}
function setSeen(until) {
  const s = $('#seen');
  s.hidden = false;
  s.textContent = `Ko'rildi ${hm(until)}`;
}
function setLive(chat, text) {
  if (S.chat !== chat) return;
  const l = $('#live');
  if (!text) { l.hidden = true; return; }
  l.hidden = false;
  l.replaceChildren(h('div', { class: 'bub' }, h('small', {}, 'yozmoqda…'), h('span', {}, text)));
}

/* ---------- ovoz yozish ---------- */
const Rec = {
  cur: null,
  async start() {
    if (Rec.cur) return;
    const r = { chat: S.chat, parts: [], peaks: [] };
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
    Rec.cur = r;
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
const item = (icon, label, fn, { sub, red, sw } = {}) => h('button', { class: 'item' + (red ? ' red' : ''), onclick: fn }, svg(icon),
  h('span', { class: 'grow' }, label, sub && h('small', {}, sub)), sw !== undefined && h('span', { class: 'sw' + (sw ? ' on' : '') }));

function drawPanel(only) {
  if (!S.profile || (only && (S.tab !== only || !IS_ADMIN))) return;
  const panel = $('#panel');
  const old = $('.body', panel);
  const top = old?.getAttribute('data-tab') === S.tab ? old.scrollTop : 0;
  panel.replaceChildren(
    h('div', { class: 'phead' }, h('button', { class: 'ic', onclick: closePanel }, svg('back')), IS_ADMIN ? 'Administrator' : S.profile.name),
    h('div', { class: 'body', 'data-tab': S.tab },
      IS_ADMIN && h('div', { class: 'tabs' },
        h('button', { class: S.tab === 'users' ? 'sel' : '', onclick: () => { S.tab = 'users'; drawPanel(); } }, 'Foydalanuvchilar'),
        h('button', { class: S.tab === 'set' ? 'sel' : '', onclick: () => { S.tab = 'set'; drawPanel(); } }, 'Sozlamalar')),
      S.tab === 'users' && IS_ADMIN ? userList() : settings()),
  );
  $('.body', panel).scrollTop = top;
}
function userList() {
  const q = S.find.toLowerCase();
  const list = Object.values(S.peers).filter((p) => p.name.toLowerCase().includes(q)).sort((a, b) => (b.lastTs || 0) - (a.lastTs || 0));
  return h('div', {},
    h('input', { class: 'search', placeholder: 'Qidirish', value: S.find, oninput: (e) => { S.find = e.target.value; drawPanel(); } }),
    list.map((p) => h('button', { class: 'user' + (S.chat === p.id ? ' sel' : ''), onclick: () => openChat(p.id) },
      avatar(p, 48, true),
      h('span', { class: 'grow' }, h('b', {}, p.name), h('small', { class: 'dim' }, p.last || '')),
      p.unread && h('span', { class: 'badge' }, p.unread))),
  );
}
function settings() {
  return h('div', {},
    h('div', { class: 'top' }, avatar(meAsPeer(), 96), h('b', {}, S.profile.name), h('small', { class: 'dim' }, Crypt.me.id.slice(0, 8))),
    h('div', { class: 'sec' },
      item('lock', S.lock ? 'Kodni o\'zgartirish' : 'Kod o\'rnatish', setPin),
      S.lock && item('lock', 'Kodni olib tashlash', removePin, { red: true }),
      window.Droid && item('face', 'Yuz / barmoq izi', toggleBio, { sw: S.lock?.bio }),
    ),
    h('div', { class: 'sec' },
      item('update', 'Yangilanishni tekshirish', () => window.Droid?.update()),
    ),
  );
}

/* ---------- sozlash ---------- */
function showSetup() {
  $('#setup').hidden = false;
  $('#setup').replaceChildren(h('div', { class: 'card' },
    h('img', { src: 'logo.png', alt: '' }),
    h('h1', {}, 'Phone Servis'),
    h('p', {}, 'Ismingizni kiriting'),
    h('input', { class: 'inp', id: 'setup-name', maxLength: 40, placeholder: 'Ism' }),
    h('button', { class: 'main', onclick: finishSetup }, 'Davom etish')));
}
async function finishSetup() {
  const name = $('#setup-name').value.trim();
  if (!name) return toast('Ism kiriting');
  S.profile = { name };
  await DB.put('kv', S.profile, 'profile');
  $('#setup').hidden = true;
  enter();
}
function enter() {
  $('#app').hidden = false;
  if (IS_ADMIN) {
    Net.start(CONFIG.url, S.profile.name, CONFIG.adminKey);
  } else {
    Net.start(CONFIG.url, S.profile.name);
  }
  drawPanel();
}
function applyLook() {
  document.body.classList.toggle('dark', S.look.theme === 'dark');
  const w = $('#wall');
  if (S.wall) {
    w.classList.add('own');
    w.style.backgroundImage = `url(${URL.createObjectURL(S.wall)})`;
  } else {
    w.classList.remove('own');
    w.style.backgroundImage = '';
  }
}
function wire() {
  $('#send').onclick = () => {
    const t = $('#text').value.trim();
    if (t) sendMsg('text', { text: t, ...takeReply() });
    else Rec.start();
    $('#text').value = '';
    grow();
  };
  $('#text').oninput = grow;
  $('#text').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#send').click(); }
  };
  $('#clip').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    for (const f of e.target.files) {
      if (f.size > MAX_FILE) return toast('Fayl 20 MB dan katta');
      const kind = f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : f.type.startsWith('audio/') ? 'audio' : 'file';
      await sendMsg(kind, { name: f.name, mime: f.type, size: f.size, ...takeReply() }, f);
    }
    e.target.value = '';
  };
  $('#smile').onclick = () => { $('#emoji').hidden = !$('#emoji').hidden; };
  $('#recx').onclick = () => Rec.stop(false);
  $('#recok').onclick = () => Rec.stop(true);
  $('#down').onclick = toBottom;
  document.addEventListener('keydown', (e) => {
    if (pinUi && e.key >= '0' && e.key <= '9') pinUi.key(e.key);
    else if (pinUi && e.key === 'Backspace') pinUi.key('del');
    else if (pinUi && e.key === 'Escape' && pinUi.cancel) pinUi.close(false);
    else if (e.key === 'Escape') window.onBack();
  });
  addEventListener('online', () => { if (!Net.ready && !Net.stopped) { Net.retry = 0; Net.connect(); } });

  let hiddenAt = 0;
  let timer;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (document.hidden && !IS_ADMIN && !picking) return lockNow();
    if (document.hidden) { hiddenAt = Date.now(); timer = setTimeout(lockNow, 30000); return; }
    picking = false;
    if (hiddenAt && Date.now() - hiddenAt > 30000) lockNow();
    if (S.locked && bioOn()) window.Droid.bioAuth();
    if (S.profile) {
      if (!Net.ready && !Net.stopped) { Net.retry = 0; Net.connect(); }
      if (S.chat) markRead(S.chat);
      drawPanel();
    }
  });
}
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
    const kv = await Promise.all(['profile', 'avatar', 'look', 'wall', 'lock', 'peers', 'policy', 'share'].map((k) => DB.get('kv', k)));
    const [profile, av, look, wall, lock, peers, policy, share] = kv;
    Object.assign(S, { profile, avatar: av || null, look: look || S.look, wall, lock: lock || null, peers: peers || {}, policy: policy || S.policy, share: !!share });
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
function grow() {
  const t = $('#text');
  t.style.height = 'auto';
  t.style.height = Math.min(180, t.scrollHeight) + 'px';
}
let picking = false;
