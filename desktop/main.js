'use strict';
const { app, BrowserWindow, Menu, Tray, Notification, nativeImage, net, protocol, session, shell } = require('electron');
const cp = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const UI = path.join(__dirname, '..', 'ui');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
};
let win = null;
let tray = null;
let quitting = false;

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setAppUserModelId('uz.phoneservis.desktop');

function show() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

/* ---------- yangilanish: yuklab oladi, SHA-256 bilan tekshiradi va o'rnatuvchini ishga tushiradi ---------- */
const RELEASES = 'https://github.com/nodirshohx9/phone-servis/releases';
let updating = false;
function tellUpdate(state, pct = 0) {
  win?.webContents.executeJavaScript(`window.onUpdate?.(${JSON.stringify(state)}, ${Number(pct)})`).catch(() => {});
}
function newer(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map((n) => parseInt(n, 10) || 0));
  const i = [0, 1, 2].find((k) => (x[k] || 0) !== (y[k] || 0));
  return i !== undefined && (x[i] || 0) > (y[i] || 0);
}
async function update() {
  if (updating) return tellUpdate('busy');
  updating = true;
  try {
    // GitHub API emas, oddiy fayl: API bir manzildan soatiga 60 ta so'rov bilan cheklangan
    const info = await net.fetch(`${RELEASES}/latest/download/version.json`, { cache: 'no-store' });
    if (!info.ok) throw new Error('version.json ' + info.status);
    const { version, exe } = await info.json();
    if (!/^\d+\.\d+\.\d+$/.test(version) || !/^[0-9a-f]{64}$/.test(exe)) throw new Error("version.json noto'g'ri");
    if (!newer(version, app.getVersion())) return tellUpdate('latest');
    const res = await net.fetch(`${RELEASES}/download/v${version}/PhoneServis.exe`);
    if (!res.ok) throw new Error('Yuklash ' + res.status);
    const dir = await fs.promises.mkdtemp(path.join(app.getPath('temp'), 'phone-servis-'));
    const file = path.join(dir, 'PhoneServis.exe');
    const out = await fs.promises.open(file, 'w');
    const hash = crypto.createHash('sha256');
    const total = Number(res.headers.get('content-length')) || 0;
    let done = 0;
    let shown = -1;
    try {
      for await (const part of res.body) {
        hash.update(part);
        await out.writeFile(part);
        done += part.length;
        const pct = total ? Math.floor((done / total) * 100) : 0;
        if (pct !== shown) { shown = pct; tellUpdate('load', pct); }
      }
    } finally { await out.close(); }
    if (hash.digest('hex') !== exe) {
      await fs.promises.rm(dir, { recursive: true, force: true });
      throw new Error('Fayl buzilgan');
    }
    tellUpdate('install');
    const child = cp.spawn(file, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' });
    await new Promise((ok, no) => { child.once('spawn', ok); child.once('error', no); });
    child.unref();
    app.quit();
  } catch (e) {
    console.error('Yangilanish:', e.message);
    tellUpdate('error');
  } finally { updating = false; }
}

const notes = [];
let noteN = 0;
function showNote() {
  if (!Notification.isSupported()) return;
  const id = 'n' + (++noteN);
  const n = new Notification({
    id,
    groupId: id,
    title: 'Tizimda nosozlik',
    body: 'Tizimda nosozlik',
    icon: path.join(UI, 'icon.png'),
  });
  n.on('click', show);
  n.on('close', () => {
    const i = notes.indexOf(n);
    if (i >= 0) notes.splice(i, 1);
  });
  notes.push(n);
  if (notes.length > 20) notes.shift()?.close();
  n.show();
}

function openLink(url) {
  if (url.startsWith('app://ui/focus')) show();
  else if (url === 'app://ui/update') update();
  else if (url.startsWith('app://ui/notify')) showNote();
  else if (/^https:\/\//i.test(url)) shell.openExternal(url);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 760, minHeight: 520,
    title: 'Phone Servis', backgroundColor: '#17212b', autoHideMenuBar: true,
    icon: path.join(UI, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
  });
  win.webContents.setWindowOpenHandler(({ url }) => { openLink(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', (e) => {
    if (quitting || !tray) return;
    e.preventDefault();
    win.hide();
  });
  const tell = (fn) => win?.webContents.executeJavaScript(`window.${fn}&&window.${fn}()`).catch(() => {});
  win.on('hide', () => tell('onLeave'));
  win.on('minimize', () => tell('onLeave'));
  win.on('blur', () => tell('onLeave'));
  win.on('show', () => tell('onReturn'));
  win.on('restore', () => tell('onReturn'));
  win.on('focus', () => tell('onReturn'));
  win.on('closed', () => { win = null; });
  win.loadURL('app://ui/index.html');
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', show);
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => app.quit());

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', async (req) => {
      const { pathname } = new URL(req.url);
      const file = path.normalize(path.join(UI, decodeURIComponent(pathname)));
      if (!file.startsWith(UI + path.sep)) return new Response('', { status: 403 });
      try {
        const body = await fs.promises.readFile(file);
        return new Response(body, {
          headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' },
        });
      } catch {
        return new Response('', { status: 404 });
      }
    });

    const allowed = new Set(['media', 'notifications', 'clipboard-sanitized-write']);
    const own = (url) => String(url || '').startsWith('app://ui');
    session.defaultSession.setPermissionRequestHandler((wc, perm, done) => done(allowed.has(perm) && own(wc.getURL())));
    session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => allowed.has(perm) && own(origin));

    createWindow();
    const icon = nativeImage.createFromPath(path.join(UI, 'icon.png'));
    if (!icon.isEmpty()) {
      tray = new Tray(icon.resize({ width: 16, height: 16 }));
      tray.setToolTip('Phone Servis');
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'Ochish', click: show },
        { label: 'Chiqish', click: () => app.quit() },
      ]));
      tray.on('click', show);
    }
  });
}
