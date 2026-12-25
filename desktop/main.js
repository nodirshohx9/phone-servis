'use strict';
const { app, BrowserWindow, Menu, Tray, nativeImage, protocol, session, shell } = require('electron');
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

function openLink(url) {
  if (url.startsWith('app://ui/focus')) show();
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
