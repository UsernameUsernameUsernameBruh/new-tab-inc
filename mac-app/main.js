// New Tab Inc for Mac and Windows: a window onto the live newtabinc.com, so the app always matches the website.
const { app, BrowserWindow, Menu, shell, session, screen, dialog } = require('electron');
const fs = require('fs');
const path = require('path');

const HOME = 'https://newtabinc.com/';
const HOSTS = new Set(['newtabinc.com', 'www.newtabinc.com']);
const isOurs = (url) => {
  try { const u = new URL(url); return u.protocol === 'https:' && HOSTS.has(u.hostname); } catch { return false; }
};
const openOutside = (url) => { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); };

let win = null;
let wanted = HOME; // the page to go back to when the internet returns
const stateFile = () => path.join(app.getPath('userData'), 'window.json');

function readState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    const a = screen.getDisplayMatching(s).workArea;
    const fits = s.x < a.x + a.width - 80 && s.y < a.y + a.height - 80 && s.x + s.width > a.x + 80 && s.y >= a.y - 10;
    return fits ? s : { width: s.width, height: s.height };
  } catch { return { width: 1280, height: 820 }; }
}

function createWindow() {
  win = new BrowserWindow({
    ...readState(), minWidth: 420, minHeight: 480, title: 'New Tab Inc', autoHideMenuBar: true, backgroundColor: '#0b0705',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  const wc = win.webContents;
  win.on('close', () => { try { fs.writeFileSync(stateFile(), JSON.stringify(win.getNormalBounds())); } catch {} });
  win.on('closed', () => { win = null; });

  // Our own pages stay in the app. Everything else opens in the normal browser.
  wc.setWindowOpenHandler(({ url }) => {
    if (isOurs(url)) wc.loadURL(url); else openOutside(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e) => {
    if (e.url.startsWith('file:') || isOurs(e.url)) return;
    e.preventDefault(); openOutside(e.url);
  });
  wc.on('did-fail-load', (e, code, text, url, mainFrame) => {
    if (!mainFrame || code === -3) return; // -3 means the page was changed before it finished
    if (isOurs(url)) wanted = url;
    wc.loadFile('offline.html', { query: { to: wanted } });
  });
  // Games that ask "leave this page?" would otherwise block closing without a word
  wc.on('will-prevent-unload', (e) => {
    const stay = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Leave', 'Stay'], defaultId: 0, cancelId: 1, message: 'Leave this game?', detail: 'Anything the game has not saved will be lost.' });
    if (stay === 0) e.preventDefault();
  });
  wc.loadURL(HOME);
}

const go = (fn) => () => { if (!win) createWindow(); else fn(win.webContents); };
const menu = () => Menu.buildFromTemplate([
  ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
  { role: 'editMenu' },
  { label: 'Games', submenu: [
    { label: 'All Games', accelerator: 'CmdOrCtrl+Shift+H', click: go((wc) => wc.loadURL(HOME)) },
    { label: 'Back', accelerator: 'CmdOrCtrl+[', click: go((wc) => wc.navigationHistory.canGoBack() && wc.navigationHistory.goBack()) },
    { label: 'Forward', accelerator: 'CmdOrCtrl+]', click: go((wc) => wc.navigationHistory.canGoForward() && wc.navigationHistory.goForward()) },
    { type: 'separator' },
    { label: 'Get Latest Version of This Page', accelerator: 'CmdOrCtrl+R', click: go((wc) => wc.reloadIgnoringCache()) },
    { type: 'separator' },
    { label: 'Open in Browser', click: go((wc) => openOutside(isOurs(wc.getURL()) ? wc.getURL() : HOME)) }
  ] },
  { label: 'View', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
  { role: 'windowMenu' }
]);

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    const ok = new Set(['fullscreen', 'pointerLock', 'media', 'clipboard-sanitized-write', 'keyboardLock']);
    session.defaultSession.setPermissionRequestHandler((wc, what, done, info) => done(ok.has(what) && isOurs(info.requestingUrl || wc.getURL())));
    Menu.setApplicationMenu(menu());
    createWindow();
  });
  app.on('activate', () => { if (!win) createWindow(); });
  app.on('window-all-closed', () => app.quit());
}
