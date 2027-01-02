const os = require('os');
const { app, BrowserWindow, ipcMain, powerSaveBlocker, shell, protocol, net, dialog, Menu, nativeImage, Tray, globalShortcut, desktopCapturer, screen, session, clipboard } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('disable-features','CalculateNativeWinOcclusion');
/* Descargas en varias conexiones con el motor propio de Chromium (el mismo que usa el navegador): hasta 6 partes a la vez, y si el servidor no lo permite baja normal */
app.commandLine.appendSwitch('force-fieldtrials','WtPar/On');
app.commandLine.appendSwitch('force-fieldtrial-params','WtPar.On:parallel_download_request_count/5/min_slice_size/524288');
app.commandLine.appendSwitch('enable-features','ParallelDownloading<WtPar');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows','true');
/* un error inesperado del proceso principal queda en el registro en vez de mostrar la ventana de error de Windows y dejar WINTER a medias */
process.on('uncaughtException', (e) => { try { trkLog('error principal: ' + ((e && e.stack) || e).toString().slice(0, 600)); } catch (x) {} });
process.on('unhandledRejection', (e) => { try { trkLog('promesa sin manejar: ' + ((e && e.stack) || e).toString().slice(0, 400)); } catch (x) {} });
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.setAppUserModelId('com.winteer.launcher');
const { spawn, execFile } = require('child_process');
const { pathToFileURL, fileURLToPath } = require('url');

protocol.registerSchemesAsPrivileged([{ scheme: 'wimg', privileges: { standard: true, secure: true, supportFetchAPI: true, bypassCSP: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

let webFetchCancel = null, dlEng = null, srcEng = null, win = null, tray = null, quitting = false, fromBg = false, padProc = null;
const CFGF = path.join(app.getPath('userData'), 'winteer-cfg.json');
let cfg = { bg: false, auto: false, pad: true, shots: true, shotKey: 'F12', clipKey: 'F9', ovKey: 'Shift+Tab' };
/* consultas a internet con tiempo límite: si el sitio no empieza a responder en 30 s se cancela, en vez de dejar la función colgada (las descargas largas no se cortan: el límite es solo hasta que el sitio responde) */
function nfetch(u, o) { o = o || {}; if (o.signal) return net.fetch(u, o); const ac = new AbortController(), t = setTimeout(() => ac.abort(), o.timeout || 30000); const q = Object.assign({}, o, { signal: ac.signal }); delete q.timeout; return net.fetch(u, q).then((r) => { clearTimeout(t); return r; }, (e) => { clearTimeout(t); throw e; }); }
/* guardado seguro: se escribe a un archivo aparte y recién después reemplaza al original, así un corte de luz nunca deja la configuración rota */
/* dos capturas o clips en el mismo segundo: el segundo se guarda como …-2 en vez de pisar al primero */
function uniqStamp(dir, base, ext) { let s = base, i = 2; try { while (fs.existsSync(path.join(dir, s + ext))) s = base + '-' + (i++); } catch (e) {} return s; }
function wSafe(f, s) { const t = f + '.tmp'; try { fs.writeFileSync(t, s); fs.renameSync(t, f); } catch (e) { fs.writeFileSync(f, s); } }
function rSafe(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { try { return JSON.parse(fs.readFileSync(f + '.tmp', 'utf8')); } catch (e2) { return null; } } }
try { cfg = Object.assign(cfg, rSafe(CFGF) || {}); } catch (e) {}
const saveCfg = () => { try { wSafe(CFGF, JSON.stringify(cfg)); } catch (e) {} };
const updSil = require('./updsil');
/* después de instalarse sola en segundo plano, WINTER vuelve a arrancar escondido en la bandeja, como estaba */
const UPDMK = path.join(app.getPath('userData'), 'upd-oculto'); let updVuelta = false;
try { updVuelta = updSil.marcaVale(fs.readFileSync(UPDMK, 'utf8'), Date.now()); fs.unlinkSync(UPDMK); } catch (e) {}
const startHidden = process.argv.includes('--hidden') || (updVuelta && cfg.bg);
let hidAt = startHidden ? Date.now() : 0, updAt = 0;
function applyLogin() { try { app.setLoginItemSettings({ openAtLogin: !!cfg.auto, args: ['--hidden'] }); } catch (e) {} }
function hideWin() { if (!win) return; win.setFullScreen(false); win.hide(); hidAt = Date.now(); try { win.webContents.setBackgroundThrottling(true); } catch (e) {} }
function showWin() { if (pendingInstall && !gameOpen()) { installNow(); return; } hidAt = 0; if (!win) createWindow(); send({ type: 'abre' }); if (Date.now() - updAt > 10 * 60e3) setTimeout(updCheck, 4000); if (!win.isMaximized() && !win.isFullScreen()) win.maximize(); try { win.webContents.setBackgroundThrottling(false); } catch (e) {} if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function bpFromBg() { const hidden = !win || !win.isVisible() || !win.isFocused(); if (!win) createWindow(); if (hidden) { fromBg = true; showWin(); win.webContents.send('bp', 'open'); } else win.webContents.send('bp', 'toggle'); }
function mkShortcut() {
  if (process.platform !== 'win32') return;
  try {
    const sm = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'WINTEER.lnk');
    shell.writeShortcutLink(sm, 'replace', { target: process.execPath, cwd: path.dirname(process.execPath), description: 'WINTER', icon: path.join(__dirname, 'winter.ico'), iconIndex: 0, appUserModelId: 'com.winteer.launcher' });
  } catch (e) {}
}
function fixShortcuts() {
  if (process.platform !== 'win32') return;
  /* nombre propio: Windows guarda el dibujo por nombre de archivo y seguía mostrando el ícono viejo */
  const ico = path.join(__dirname, 'winter.ico'), me = String(process.execPath).toLowerCase();
  const dirs = [app.getPath('desktop'), path.join(process.env.PUBLIC || 'C:\\Users\\Public', 'Desktop'), path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs'), path.join(app.getPath('appData'), 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar')];
  for (const d of dirs) {
    let list = []; try { list = fs.readdirSync(d); } catch (e) { continue; }
    for (const f of list) {
      if (!/\.lnk$/i.test(f)) continue;
      const lp = path.join(d, f);
      try {
        const o = shell.readShortcutLink(lp);
        if (String(o.target || '').toLowerCase() === me) shell.writeShortcutLink(lp, 'update', { icon: ico, iconIndex: 0, appUserModelId: 'com.winteer.launcher' });
      } catch (e) {}
    }
  }
}
/* al cambiar el ícono, una sola vez: le avisa a Windows que vuelva a leer los dibujos de los accesos */
function icoRefresh() {
  if (process.platform !== 'win32') return;
  try { const M = path.join(app.getPath('userData'), 'icono.txt'); let v = ''; try { v = fs.readFileSync(M, 'utf8'); } catch (e) {} if (v === '2') return; require('child_process').execFile('ie4uinit.exe', ['-show'], { windowsHide: true, timeout: 15000 }, () => {}); fs.writeFileSync(M, '2'); } catch (e) {}
}
function mkTray() {
  if (tray) return;
  try {
    const ic = nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 32, height: 32 });
    tray = new Tray(ic); tray.setToolTip('WINTER');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Abrir WINTER', click: () => showWin() },
      { label: 'Modo consola', click: () => { fromBg = true; showWin(); win.webContents.send('bp', 'open'); } },
      { type: 'separator' },
      { label: 'Salir', click: () => { quitting = true; app.quit(); } },
    ]));
    tray.on('click', () => showWin());
  } catch (e) {}
}
function rmTray() { if (tray) { try { tray.destroy(); } catch (e) {} tray = null; } }
const PADPS = `Add-Type @"
using System;using System.Runtime.InteropServices;
public class XI{[StructLayout(LayoutKind.Sequential)]public struct S{public uint P;public ushort B;public byte LT,RT;public short LX,LY,RX,RY;}
[DllImport("xinput1_4.dll",EntryPoint="#100")]public static extern int Ex(int i,out S s);
[DllImport("psapi.dll")]public static extern bool EmptyWorkingSet(IntPtr h);}
"@
$trim=[DateTime]::UtcNow.AddSeconds(-50);$held=0;$gh=0;$pend=0;$cool=0;$was=$false;$cs=$false;$ck=$false
while($true){if(([DateTime]::UtcNow-$trim).TotalSeconds -gt 60){$trim=[DateTime]::UtcNow;try{[GC]::Collect();[void][XI]::EmptyWorkingSet([System.Diagnostics.Process]::GetCurrentProcess().Handle)}catch{}};$on=$false;$g=$false;$c=$false;$s1=$false;$k1=$false
for($i=0;$i -lt 4;$i++){$s=New-Object XI+S;if([XI]::Ex($i,[ref]$s) -eq 0){$on=$true;if(($s.B -band 0x400) -ne 0){$g=$true};if(($s.B -band 0x30) -eq 0x30){$c=$true};if(($s.B -band 0x10) -eq 0 -and ($s.B -band 0x20) -ne 0){if(($s.B -band 0x80) -ne 0){$s1=$true};if(($s.B -band 0x40) -ne 0){$k1=$true}}}}
if($s1 -and -not $cs){Write-Output 'S'};$cs=$s1
if($k1 -and -not $ck){Write-Output 'K'};$ck=$k1
if($on -ne $was){$cool=16;$was=$on;$pend=0;$gh=0;$held=0}
if($cool -gt 0){$cool--}
if($g){$gh++}else{if($gh -gt 0 -and $gh -le 4 -and $on -and $cool -le 0){$pend=3};$gh=0}
if($pend -gt 0){if(-not $on -or $g){$pend=0}else{$pend--;if($pend -eq 0){Write-Output 'T'}}}
if($c -and $cool -le 0){$held++;if($held -eq 8){Write-Output 'C'}}else{$held=0}
if($on){Start-Sleep -Milliseconds 120}else{Start-Sleep -Milliseconds 1500}}`;
function startPad(force) {
  if (padProc || process.platform !== 'win32' || cfg.pad === false || (!force && !cfg.bg)) return;
  try {
    padProc = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(PADPS, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    padProc.stdout.on('data', (d) => {
      const t = String(d); if (!/[TCSK]/.test(t)) return;
      /* Atrás + clic del stick derecho = captura; Atrás + clic del stick izquierdo = clip (solo con juego en curso) */
      try { if (curNonSteam() && cfg.shots) { if (t.includes('S')) takeShot(); if (t.includes('K')) takeClip(); } } catch (e) {}
      if (!/[TC]/.test(t)) return;
      /* si el launcher está en primer plano, el propio launcher atiende el botón */
      if (win && win.isVisible() && win.isFocused()) return;
      /* tocar el botón Xbox con un juego en curso abre/cierra el overlay; sin juego (o con Atrás+Menú sostenidos) abre el Modo consola */
      try { if (t.includes('T') && !t.includes('C') && ovReg && (ovWin || curAny())) { ovToggle(); return; } } catch (e) {}
      bpFromBg();
    });
    padProc.on('exit', () => { padProc = null; });
  } catch (e) { padProc = null; }
}
function stopPad() { if (padProc) { try { padProc.kill(); } catch (e) {} padProc = null; } }
function applyBg() { mkShortcut(); fixShortcuts(); icoRefresh(); applyLogin(); if (cfg.bg) { mkTray(); startPad(); } else { rmTray(); stopPad(); } if (!cfg.bg) stopPad(); }
/* registro de seguimiento de juegos (para ver por qué una hora no se contó): userData/seguimiento.log */
/* registros con tope: al llenarse, el actual pasa a ser "<nombre>.1" (se conserva el historial reciente) en vez de borrarse entero */
function logAppend(f, line, max) { try { try { if (fs.statSync(f).size > (max || 200000)) { try { fs.rmSync(f + '.1', { force: true }); } catch (e) {} fs.renameSync(f, f + '.1'); } } catch (e) {} fs.appendFileSync(f, line); } catch (e) {} }
function trkLog(s) { try { const f = path.join(app.getPath('userData'), 'seguimiento.log'); logAppend(f, new Date().toISOString() + ' ' + s + '\n'); } catch (e) {} }
const send = (ev) => { try { if (ev && ev.type === 'stopped' && updLater) setTimeout(() => { if (updLater && !gameOpen()) { updLater = false; updCheck(); } }, 60e3); if (ev && /^(started|stopped|never|learn)$/.test(ev.type)) { const t = track.get(ev.id); trkLog(ev.type + ' ' + ev.id + (t ? ' app=' + (t.app || 0) + ' exe=' + (t.exe ? path.win32.basename(t.exe) : '-') + ' rexe=' + (t.rexe || '-') + ' dirs=' + (t.dirs || []).length : '') + (ev.rexe ? ' ->' + ev.rexe : '')); } } catch (e) {} if (win && !win.isDestroyed()) win.webContents.send('game', ev); };

/* ---------- caché de imágenes en disco ---------- */
let CACHE = '';
const idx = new Map(), bad = new Map();
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
const sniff = (b) => b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b[0] === 0x89 && b[1] === 0x50 ? 'png' : b.slice(0, 4).toString() === 'RIFF' ? 'webp' : b.slice(0, 3).toString() === 'GIF' ? 'gif' : '';
/* el índice se arma al abrir sin bloquear (con miles de imágenes en caché la ventana aparecía más tarde); las imágenes esperan a que esté listo */
let IDXR = Promise.resolve();
function loadIdxA() { IDXR = (async () => { try { await fs.promises.mkdir(CACHE, { recursive: true }); const ls = await fs.promises.readdir(CACHE); for (const f of ls) { const m = f.match(/^([0-9a-f]{40})\.(\w+)$/); if (m) idx.set(m[1], m[2]); } } catch (e) {} })(); return IDXR; }
const pend = new Map();
async function srcBuffer(u) {
  if (/^file:/i.test(u)) { return fs.promises.readFile(fileURLToPath(u)); }
  await IDXR; const h = crypto.createHash('sha1').update(u).digest('hex'), ext = idx.get(h);
  if (ext) { try { return await fs.promises.readFile(path.join(CACHE, h + '.' + ext)); } catch (e) { idx.delete(h); } }
  const r = await nfetch(u, { headers: { 'user-agent': 'Mozilla/5.0 WINTEER' } });
  if (!r.ok) throw 0;
  const buf = Buffer.from(await r.arrayBuffer()), e = sniff(buf);
  if (!e || buf.length < 300) throw 0;
  await fs.promises.writeFile(path.join(CACHE, h + '.' + e), buf); idx.set(h, e);
  return buf;
}
let imgAct = 0; const imgQ = [];
const imgSlot = () => new Promise((r) => { const go = () => { imgAct++; r(); }; imgAct < 3 ? go() : imgQ.push(go); });
const imgFree = () => { imgAct--; const n = imgQ.shift(); if (n) n(); };
const tick = () => new Promise((r) => setImmediate(r));
/* ancho y alto de un video leyendo solo su encabezado (mp4 o webm) */
function vidSize(file) {
  let fd; try { fd = fs.openSync(file, 'r'); const size = fs.fstatSync(fd).size, rd = (p, n) => { const b = Buffer.alloc(Math.max(0, Math.min(n, size - p))); fs.readSync(fd, b, 0, b.length, p); return b; }, h = rd(0, 12);
    if (h.length > 4 && h.readUInt32BE(0) === 0x1a45dfa3) { const b = rd(0, 65536); let W = 0, H = 0; for (let i = 0; i < b.length - 4; i++) { if (b[i] === 0xb0 && b[i + 1] === 0x82 && !W) W = b.readUInt16BE(i + 2); if (b[i] === 0xba && b[i + 1] === 0x82 && W && !H) H = b.readUInt16BE(i + 2); } return W && H ? { w: W, h: H } : null; }
    let p = 0; while (p + 8 <= size) { const q = rd(p, 16); let n = q.readUInt32BE(0); const t = q.toString('latin1', 4, 8); if (n === 1) n = Number(q.readBigUInt64BE(8)); if (n === 0) n = size - p; if (n < 8) return null;
      if (t === 'moov') { const b = rd(p, Math.min(n, 16e6)); if (b.length < Math.min(n, 16e6)) return null; let best = null, i = 0; while ((i = b.indexOf('tkhd', i, 'latin1')) > 0) { const len = b.readUInt32BE(i - 4), e = i - 4 + len; if (len >= 84 && len < 200 && e <= b.length) { const w = b.readUInt32BE(e - 8) / 65536, hh = b.readUInt32BE(e - 4) / 65536; if (w > 0 && hh > 0 && (!best || w > best.w)) best = { w: Math.round(w), h: Math.round(hh) }; } i += 4; } return best; }
      p += n; } return null;
  } catch (e) { return null; } finally { try { if (fd !== undefined) fs.closeSync(fd); } catch (e) {} }
}
const vidHd = (s) => s.w >= 1900 || s.h >= 1070;
async function imgHandler(req) {
  await IDXR;
  const sp = new URL(req.url).searchParams, u = sp.get('u') || '', w = parseInt(sp.get('w') || '0', 10) || 0;
  if (!/^(https?|file):/i.test(u)) return new Response('', { status: 400 });
  const key = crypto.createHash('sha1').update(w ? u + '|w' + w + '|a2' : u).digest('hex');
  const serve = (p) => nfetch(pathToFileURL(p).toString());
  let ext = idx.get(key);
  if (ext) { try { return await serve(path.join(CACHE, key + '.' + ext)); } catch (e) { idx.delete(key); } }
  if (bad.has(u) && Date.now() - bad.get(u) < 10 * 60 * 1000) return new Response('', { status: 404 });
  try {
    let job = pend.get(key);
    if (!job) {
      job = (async () => {
        await imgSlot();
        try {
          const buf = await srcBuffer(u);
          await tick();
          if (w) {
            let out = buf, e = sniff(buf) || 'jpg';
            try { const ni = nativeImage.createFromBuffer(buf); if (!ni.isEmpty() && ni.getSize().width > w) { await tick(); const rz = ni.resize({ width: w, quality: 'good' }); if (e === 'png' || e === 'webp' || e === 'gif') { out = rz.toPNG(); e = 'png'; } else { out = rz.toJPEG(86); e = 'jpg'; } } } catch (x) {}
            await fs.promises.writeFile(path.join(CACHE, key + '.' + e), out); idx.set(key, e);
          } else if (!idx.has(key)) { const e = sniff(buf); if (e) { await fs.promises.writeFile(path.join(CACHE, key + '.' + e), buf); idx.set(key, e); } }
        } finally { imgFree(); }
      })().finally(() => pend.delete(key));
      pend.set(key, job);
    }
    await job;
    ext = idx.get(key);
    return await serve(path.join(CACHE, key + '.' + ext));
  } catch (e) { bad.set(u, Date.now()); return new Response('', { status: 404 }); }
}

/* ---------- seguimiento de procesos (detectar cuándo cerrás un juego) ---------- */
async function listProcs() { return (await listProcsN()) || []; }
function listProcsN() {
  return new Promise((res) => {
    if (process.platform === 'win32') {
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-Process | Where-Object {$_.Path} | ForEach-Object {$_.Path}'], { windowsHide: true, maxBuffer: 8e6, timeout: 15000 }, (err, out) => res(err ? null : out.split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(Boolean)));
    } else {
      try { const o = []; for (const p of fs.readdirSync('/proc')) { if (!/^\d+$/.test(p)) continue; try { o.push(fs.readlinkSync('/proc/' + p + '/exe').toLowerCase()); } catch (e) {} } res(o); } catch (e) { res(null); }
    }
  });
}
/* lista rapida (solo nombres de programa, ~0,1 s): sirve para ver enseguida que un .exe ya esta abierto sin esperar a la lista completa con rutas */
function listNamesN() {
  return new Promise((res) => {
    if (process.platform !== 'win32') return res(null);
    execFile('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true, maxBuffer: 8e6, timeout: 8000 }, (err, out) => {
      if (err) return res(null);
      const set = new Set(); for (const m of String(out || '').matchAll(/^"([^"]+)"/gm)) set.add(m[1].toLowerCase());
      res(set);
    });
  });
}
/* carpeta real de Steam (registro de Windows): si Steam está instalado en otro disco, se usa esa en vez de la de por defecto */
let STEAM_REG = '';
function steamRegLoad() { return new Promise((res) => { if (process.platform !== 'win32') return res(''); try { execFile('reg', ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'], { windowsHide: true, timeout: 6000 }, (err, out) => { const m = !err && /SteamPath\s+REG_SZ\s+(.+)/i.exec(String(out || '')); const d = m ? path.win32.normalize(m[1].trim()) : ''; if (d && fs.existsSync(d)) STEAM_REG = d; res(STEAM_REG); }); } catch (e) { res(''); } }); }
setTimeout(() => { steamRegLoad().catch(() => {}); }, 3000);
function steamLibs(steamDir) {
  const libs = new Set(); const root = steamDir || STEAM_REG || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Steam' : '');
  if (!root) return [];
  libs.add(root);
  try { const t = fs.readFileSync(path.join(root, 'steamapps', 'libraryfolders.vdf'), 'utf8'); for (const m of t.matchAll(/"path"\s+"([^"]+)"/g)) libs.add(m[1].replace(/\\\\/g, '\\')); } catch (e) {}
  return [...libs];
}
function installDir(appid, steamDir) {
  for (const l of steamLibs(steamDir)) {
    try { const t = fs.readFileSync(path.join(l, 'steamapps', `appmanifest_${appid}.acf`), 'utf8'); const m = t.match(/"installdir"\s+"([^"]+)"/); if (m) return path.join(l, 'steamapps', 'common', m[1]); } catch (e) {}
  }
  return '';
}
function installedApps(steamDir) {
  const libs = steamLibs(steamDir), set = []; let ok = false;
  const list = [], dl = {};
  const num = (t, k) => { const m = new RegExp('"' + k + '"\\s+"(\\d+)"', 'i').exec(t); return m ? +m[1] : 0; };
  for (const l of libs) {
    try {
      for (const f of fs.readdirSync(path.join(l, 'steamapps'))) {
        ok = true; const x = /^appmanifest_(\d+)\.acf$/.exec(f); if (!x) continue;
        let t = ''; try { t = fs.readFileSync(path.join(l, 'steamapps', f), 'utf8'); } catch (e) {}
        const fl = num(t, 'StateFlags'), inst = !t || !/"StateFlags"/i.test(t) || !!(fl & 4);
        const toDl = num(t, 'BytesToDownload'), done = num(t, 'BytesDownloaded'), toSt = num(t, 'BytesToStage'), st = num(t, 'BytesStaged');
        const busy = !!(fl & 1024) || (!inst && (toDl > 0 || !!(fl & 2)));
        if (inst) set.push(+x[1]);
        if (busy) { const tot = toDl + toSt, cur = Math.min(done, toDl) + Math.min(st, toSt); dl[x[1]] = { p: tot > 0 ? Math.max(0, Math.min(99, Math.floor(cur / tot * 100))) : -1, upd: inst ? 1 : 0, pause: !(fl & 1024) ? 1 : 0 }; }
        const nm = /"name"\s+"([^"]+)"/.exec(t); if (nm && inst) list.push({ app: +x[1], n: nm[1] });
      }
    } catch (e) {}
  }
  return { ok, apps: set, list, dl };
}
let bgForGame = false;
function backFromGame() { if (bgForGame) { bgForGame = false; showWin(); } }

/* ---------- capturas de pantalla (solo juegos fuera de Steam, solo monitor principal) ---------- */
const SHOTS = path.join(app.getPath('userData'), 'shots');
let shotReg = '', shotBusy = false, toastWin = null;
function curNonSteam() {
  let best = null;
  for (const [id, t] of track) if (capOk(t) && t.started && (!best || t.started > best.t.started)) best = { id, t };
  return best;
}
/* juego en curso, sea de Steam o no (para el overlay, que es una ventana propia y no se engancha al juego) */
/* ¿se pueden hacer capturas y clips en este juego? Siempre fuera de Steam; en Steam si está activada la opción, o si es un juego online con anti-trampas (ahí se permite sin tocar nada, solo que no se pausa) */
const capOk = (t) => !t.app || !!cfg.stCap || t.ac === true || (typeof AC_NAMES !== 'undefined' && AC_NAMES.test(String(t.name || '')));
function curAny() {
  let best = null;
  for (const [id, t] of track) if (t.started && (!best || t.started > best.t.started)) best = { id, t };
  return best;
}
function syncShot() {
  const want = cfg.shots && [...track.values()].some(capOk), wantOv = cfg.shots && track.size > 0;
  try {
    if (shotReg && (!want || shotReg !== cfg.shotKey)) { globalShortcut.unregister(shotReg); shotReg = ''; }
    if (want && !shotReg) { if (globalShortcut.register(cfg.shotKey || 'F12', takeShot)) shotReg = cfg.shotKey || 'F12'; try { desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } }).catch(() => {}); } catch (e) {} }
    if (ovReg && (!wantOv || ovReg !== (cfg.ovKey || 'Shift+Tab'))) { globalShortcut.unregister(ovReg); ovReg = ''; if (!wantOv) ovClose(); }
    if (wantOv && !ovReg) { if (globalShortcut.register(cfg.ovKey || 'Shift+Tab', ovToggle)) ovReg = cfg.ovKey || 'Shift+Tab'; }
    if (want || wantOv) startPad(true); else if (!cfg.bg) stopPad();
    if (clipReg && (!want || clipReg !== cfg.clipKey)) { globalShortcut.unregister(clipReg); clipReg = ''; }
    if (want && !clipReg) { if (globalShortcut.register(cfg.clipKey || 'F9', takeClip)) clipReg = cfg.clipKey || 'F9'; }
  } catch (e) {}
  try { if (!want) obsStopAll(); else if (obsActive() && !obsRec) obsStart().then(() => obsPreAim(0)).catch(() => {}); } catch (e) {}
}
let clipReg = '', clipBusy = false;
let recWin = null, recTimer = null;
/* aviso mínimo mientras graba un clip: solo un puntito rojo en la esquina, sin texto, hasta que termina */
function recIcon(on) {
  try {
    clearTimeout(recTimer); recTimer = null;
    if (recWin && !recWin.isDestroyed()) { recWin.destroy(); } recWin = null;
    if (!on) return;
    const d = screen.getPrimaryDisplay(), s = 30;
    recWin = new BrowserWindow({ width: s, height: s, x: d.workArea.x + d.workArea.width - s - 10, y: d.workArea.y + 8, frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, focusable: false, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { sandbox: true } });
    recWin.setAlwaysOnTop(true, 'screen-saver'); try { recWin.setContentProtection(true); } catch (e) {} recWin.setIgnoreMouseEvents(true);
    const html = '<html><body style="margin:0;background:transparent;overflow:hidden"><style>@keyframes p{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}.d{position:absolute;left:8px;top:8px;width:14px;height:14px;border-radius:50%;background:#ff3b4e;box-shadow:0 0 0 2px rgba(0,0,0,.45),0 0 10px #ff3b4e;animation:p 1s ease-in-out infinite}</style><div class="d"></div></body></html>';
    recWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    recWin.once('ready-to-show', () => { try { recWin.showInactive(); } catch (e) {} });
    recTimer = setTimeout(() => recIcon(false), 20000);
  } catch (e) {}
}

/* ---------- grabacion con OBS (audio solo del juego, tiempo libre) ---------- */
const OBS_PORT = 4477, OBS_SC = 'WINTEER';
const OBS_HOSTS = /^(api\.github\.com|github\.com|objects\.githubusercontent\.com|release-assets\.githubusercontent\.com)$/i;
let obsCanvas = null, obsBusyT = 0, obsBusy = false, obsProc = null, obsWS = null, obsReq = new Map(), obsSeq = 0, obsRec = null, obsReady = false, obsPrep = null, obsLimitT = null;
function obsDir() { for (const b of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], 'C:\\Program Files']) { if (!b) continue; const d = path.join(b, 'obs-studio', 'bin', '64bit'); if (fs.existsSync(path.join(d, 'obs64.exe'))) return d; } return ''; }
function obsOn() { return cfg.obs !== false; }
function obsActive() { return process.platform === 'win32' && obsOn() && !!obsDir() && !!curNonSteam(); }
function obsCfgDir() { return path.join(process.env.APPDATA || '', 'obs-studio'); }
function obsWriteCfg() {
  const root = obsCfgDir(); fs.mkdirSync(path.join(root, 'plugin_config', 'obs-websocket'), { recursive: true });
  const g = path.join(root, 'global.ini');
  if (!fs.existsSync(g)) fs.writeFileSync(g, '[General]\r\nFirstRun=true\r\nLastVersion=520093696\r\nEnableAutoUpdates=false\r\n');
  const wf = path.join(root, 'plugin_config', 'obs-websocket', 'config.json');
  let j = {}; try { j = JSON.parse(fs.readFileSync(wf, 'utf8')); } catch (e) {}
  Object.assign(j, { server_enabled: true, server_port: OBS_PORT, auth_required: false, alerts_enabled: false, first_load: false });
  fs.writeFileSync(wf, JSON.stringify(j, null, 2));
}
function obsClose() { try { if (obsWS) obsWS.close(); } catch (e) {} obsWS = null; obsReady = false; try { obsAimReset(); } catch (e) {} for (const [, r] of obsReq) { try { r(null); } catch (e) {} } obsReq.clear(); }
function obsConnect() {
  return new Promise((resolve) => {
    let ws; try { const WS = require('ws'); ws = new WS('ws://127.0.0.1:' + OBS_PORT, { perMessageDeflate: false }); try { ws._socket && ws._socket.setNoDelay(true); ws.on('open', () => { try { ws._socket.setNoDelay(true); } catch (e) {} }); } catch (e) {} } catch (e) { resolve(false); return; }
    let done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
    const t = setTimeout(() => { try { ws.terminate(); } catch (e) {} fin(false); }, 4000);
    ws.on('message', (m) => {
      let j; try { j = JSON.parse(m.toString()); } catch (e) { return; }
      if (j.op === 0) { if (j.d && j.d.authentication) { try { ws.close(); } catch (e) {} fin(false); return; } ws.send(JSON.stringify({ op: 1, d: { rpcVersion: 1, eventSubscriptions: 0 } })); }
      else if (j.op === 2) { clearTimeout(t); obsWS = ws; obsReady = true; fin(true); }
      else if (j.op === 7 && j.d) { const r = obsReq.get(j.d.requestId); if (r) { obsReq.delete(j.d.requestId); r(j.d); } }
    });
    ws.on('close', () => { if (obsWS === ws) { obsWS = null; obsReady = false; } fin(false); });
    ws.on('error', () => { fin(false); });
  });
}
function obsCall(type, data, ms) {
  return new Promise((resolve) => {
    if (!obsWS || !obsReady) { resolve(null); return; }
    const id = 'w' + (++obsSeq), t = setTimeout(() => { obsReq.delete(id); resolve(null); }, ms || 8000);
    obsReq.set(id, (d) => { clearTimeout(t); resolve(d); });
    try { obsWS.send(JSON.stringify({ op: 6, d: { requestType: type, requestId: id, requestData: data || {} } })); } catch (e) { obsReq.delete(id); clearTimeout(t); resolve(null); }
  });
}
const obsOk = (r) => !!(r && r.requestStatus && r.requestStatus.result);
async function obsGpuEnc() {
  try { const i = await app.getGPUInfo('basic'); const v = ((i.gpuDevice || []).find(d => d.active) || (i.gpuDevice || [])[0] || {}).vendorId; if (v === 0x10de) return 'nvenc'; if (v === 0x1002) return 'amd'; if (v === 0x8086) return 'qsv'; } catch (e) {}
  return 'x264';
}
/* abre OBS escondido y lo deja listo */
function obsLog(m) { try { const f = path.join(app.getPath('userData'), 'obs-wint.log'); logAppend(f, new Date().toISOString() + ' ' + m + '\n'); } catch (e) {} }
/* OBS pregunta si abrir en modo seguro cuando no se cerro bien: borramos la marca antes de abrirlo */
function obsNoSafe() { try { fs.rmSync(path.join(process.env.APPDATA || '', 'obs-studio', '.sentinel'), { recursive: true, force: true }); } catch (e) {} }
async function obsStart() {
  if (obsReady) return true;
  if (obsPrep) return obsPrep;
  obsPrep = (async () => {
    try {
      const dir = obsDir(); if (!dir) return false;
      if (await obsConnect()) { /* ya abierto */ }
      else {
        obsWriteCfg(); obsNoSafe(); obsLog('abro OBS');
        obsProc = spawn(path.join(dir, 'obs64.exe'), ['--minimize-to-tray', '--disable-shutdown-check'], { cwd: dir, detached: false, stdio: 'ignore', windowsHide: false });
        try { os.setPriority(obsProc.pid, os.constants.priority.PRIORITY_ABOVE_NORMAL); } catch (e) {}
        obsProc.on('exit', () => { obsProc = null; obsClose(); });
        obsProc.on('error', () => { obsProc = null; });
        let ok = false; for (let i = 0; i < 30 && !ok; i++) { await new Promise(r => setTimeout(r, 1500)); ok = await obsConnect(); }
        if (!ok) { obsLog('OBS no respondio por websocket'); return false; }
      }
      /* perfil y coleccion propios para no tocar los del usuario */
      let r = await obsCall('CreateProfile', { profileName: 'WINTEER' }); await obsCall('SetCurrentProfile', { profileName: 'WINTEER' });
      r = await obsCall('CreateSceneCollection', { sceneCollectionName: 'WINTEER' }); await obsCall('SetCurrentSceneCollection', { sceneCollectionName: 'WINTEER' });
      await new Promise(r => setTimeout(r, 1200));
      const enc = await obsGpuEnc(), P = (cat, name, v) => obsCall('SetProfileParameter', { parameterCategory: cat, parameterName: name, parameterValue: v });
      await P('Output', 'Mode', 'Simple'); await P('SimpleOutput', 'RecQuality', 'Small'); await P('SimpleOutput', 'RecFormat2', 'mp4'); await P('SimpleOutput', 'RecEncoder', (enc === 'nvenc' || enc === 'amd') ? enc + '_hevc' : enc); await P('SimpleOutput', 'RecAudioEncoder', 'aac'); await P('SimpleOutput', 'ABitrate', '96');
      const rd = path.join(app.getPath('userData'), 'obsrec'); fs.mkdirSync(rd, { recursive: true });
      await obsCall('SetRecordDirectory', { recordDirectory: rd });
      try { const d = screen.getPrimaryDisplay(), w = Math.round(d.size.width * d.scaleFactor), h = Math.round(d.size.height * d.scaleFactor), ow = Math.min(w, 1920), oh = Math.round(h * ow / w / 2) * 2; obsCanvas = { w, h }; await obsCall('SetVideoSettings', { baseWidth: w, baseHeight: h, outputWidth: ow, outputHeight: oh, fpsNumerator: 30, fpsDenominator: 1 }); } catch (e) {}
      await obsCall('CreateScene', { sceneName: OBS_SC }); await obsCall('SetCurrentProgramScene', { sceneName: OBS_SC });
      return true;
    } catch (e) { obsLog('obsStart error ' + (e && e.message)); return false; }
    finally { obsPrep = null; }
  })();
  return obsPrep;
}
/* programa que tiene la ventana al frente (el juego, cuando se aprieta la tecla) */
function fgExe() {
  return new Promise((res) => {
    if (process.platform !== 'win32') return res('');
    const ps = "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class WFg{[DllImport(\"user32.dll\")]public static extern IntPtr GetForegroundWindow();[DllImport(\"user32.dll\")]public static extern int GetWindowThreadProcessId(IntPtr h,out int p);}';$p=0;[void][WFg]::GetWindowThreadProcessId([WFg]::GetForegroundWindow(),[ref]$p);(Get-Process -Id $p).Path";
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true, timeout: 12000 }, (err, out) => res(err ? '' : String(out || '').trim().toLowerCase()));
  });
}
/* ---- captura precalentada: el enganche al juego se hace al abrirlo, no al apretar la tecla ---- */
let obsAimed = '', obsLive = false, obsAimBusy = false, obsAimT = null;
const obsKey = (c) => c ? c.id + ':' + c.t.started : '';
function obsAimReset() { obsAimed = ''; obsLive = false; clearTimeout(obsAimT); obsAimT = null; }
/* ¿la captura ya manda imagen real? (negro puro = el gancho todavia no engancho) */
async function obsFrameOk() {
  try {
    const s = await obsCall('GetSourceScreenshot', { sourceName: OBS_SC, imageFormat: 'jpg', imageWidth: 160, imageHeight: 90, imageCompressionQuality: 60 }, 4000);
    const m = /^data:image\/\w+;base64,(.+)$/.exec((s && s.responseData && s.responseData.imageData) || ''); if (!m) return false;
    const im = nativeImage.createFromBuffer(Buffer.from(m[1], 'base64')); if (im.isEmpty()) return false;
    const b = im.toBitmap(); let mx = 0; for (let i = 0; i < b.length; i += 16) { if (b[i] > mx) mx = b[i]; if (b[i + 1] > mx) mx = b[i + 1]; if (b[i + 2] > mx) mx = b[i + 2]; }
    return mx > 12;
  } catch (e) { return false; }
}
async function obsWaitFrame(ms) {
  const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await obsFrameOk()) return true; await new Promise(r => setTimeout(r, 100)); } return false;
}
async function obsPreAim(tries) {
  clearTimeout(obsAimT); obsAimT = null;
  if (obsAimBusy || obsRec || obsBusy) return;
  const cur = curNonSteam(); if (!cur || !obsActive()) return;
  const k = obsKey(cur); if (obsAimed === k) return;
  obsAimBusy = true; let ok = false;
  try {
    if (!obsReady && !(await obsStart())) return;
    const t0 = Date.now(); ok = await obsAim(cur, true);
    if (ok) { obsAimed = k; obsLive = false; obsLog('pre-aim ok en ' + (Date.now() - t0) + ' ms'); obsAimBusy = false; obsLive = await obsWaitFrame(25000); obsLog('captura precalentada: ' + (obsLive ? 'lista' : 'sin imagen aun') + ' (+' + (Date.now() - t0) + ' ms)'); }
  } catch (e) { obsLog('pre-aim error ' + (e && e.message)); }
  finally { obsAimBusy = false; }
  if (!ok && tries < 25) obsAimT = setTimeout(() => obsPreAim(tries + 1), 6000);
}
/* mantiene todo listo: si OBS se cae o se pierde la conexion mientras jugas, se rearma solo antes de que apretes la tecla */
setInterval(() => {
  try {
    if (obsRec || obsBusy || obsAimBusy || obsPrep || !obsActive() || !curNonSteam()) return;
    if (!obsReady) { obsAimReset(); obsPreAim(0); return; }
    obsCall('GetVersion', {}, 3000).then((r) => { if (!r) { obsClose(); } else if (obsAimed !== obsKey(curNonSteam() || null)) obsPreAim(0); }).catch(() => {});
  } catch (e) {}
}, 8000);
/* que el video siempre entre entero en el cuadro (nunca recortado), aunque el juego cambie de tamano o sea una ventana mas grande/chica */
let obsFitSig = '';
async function obsFit(log) {
  try {
    let cv = obsCanvas; if (!cv) { const r = await obsCall('GetVideoSettings', {}); const d = r && r.responseData; if (d) cv = { w: d.baseWidth, h: d.baseHeight }; }
    const si = await obsCall('GetSceneItemId', { sceneName: OBS_SC, sourceName: 'WINTEER video' }), id = si && si.responseData && si.responseData.sceneItemId;
    if (!cv || id == null) return;
    const g = await obsCall('GetSceneItemTransform', { sceneName: OBS_SC, sceneItemId: id }), t = (g && g.responseData && g.responseData.sceneItemTransform) || {};
    const sw = +t.sourceWidth || 0, sh = +t.sourceHeight || 0;
    const sig = sw + 'x' + sh + '|' + (t.boundsType || '') + '|' + (t.cropLeft || 0) + (t.cropTop || 0) + (t.cropRight || 0) + (t.cropBottom || 0) + '|' + Math.round(+t.width || 0) + 'x' + Math.round(+t.height || 0) + '|' + Math.round(+t.positionX || 0) + ',' + Math.round(+t.positionY || 0);
    if (sig === obsFitSig && !log) return;
    if (log || sig !== obsFitSig) obsLog('fit: fuente ' + sw + 'x' + sh + ' en lienzo ' + cv.w + 'x' + cv.h);
    await obsCall('SetSceneItemTransform', { sceneName: OBS_SC, sceneItemId: id, sceneItemTransform: { positionX: cv.w / 2, positionY: cv.h / 2, alignment: 0, boundsType: 'OBS_BOUNDS_SCALE_INNER', boundsAlignment: 0, boundsWidth: cv.w, boundsHeight: cv.h, cropLeft: 0, cropRight: 0, cropTop: 0, cropBottom: 0, rotation: 0 } });
    obsFitSig = sig;
  } catch (e) {}
}
setInterval(() => { if (obsReady) obsFit(); }, 2500);
/* apunta la captura al juego que esta abierto */
async function obsAim(cur, pre, fgP) {
  let cands = [];
  if (cur.t.rexe) cands = [cur.t.rexe];
  else if (cur.t.exe) cands = [path.win32.basename(String(cur.t.exe)).toLowerCase()];
  else if ((cur.t.dirs || []).length) { try { const ps = await listProcs(); cands = [...new Set(ps.filter(p => cur.t.dirs.some(d => String(p).toLowerCase().startsWith(String(d).toLowerCase()))).map(p => path.win32.basename(String(p)).toLowerCase()))]; } catch (e) {} }
  try {
    if (cur.t.edir && !cands.length) { const ps = await listProcs(); cands = [...new Set(ps.filter(p => String(p).toLowerCase().startsWith(cur.t.edir)).map(p => path.win32.basename(String(p)).toLowerCase()))]; }
    const fg = pre ? '' : await (fgP || fgExe()), fb = fg ? path.win32.basename(fg) : '';
    if (!pre) obsLog('aim al frente: ' + (fg || '?'));
    if (fb && !/^(winteer|electron|explorer|obs64|chrome|msedge|firefox|steam|steamwebhelper|cmd|powershell|conhost|searchhost|applicationframehost|shellhost)\.exe$/.test(fb)) cands = [fb, ...cands.filter(x => x !== fb)];
  } catch (e) {}
  obsLog('aim candidatos: ' + cands.join(','));
  if (!cands.length) return false;
  const inp = [['WINTEER video', 'game_capture', { capture_mode: 'window', capture_cursor: false, allow_transparency: false }], ['WINTEER audio', 'wasapi_process_output_capture', {}]];
  for (const [name, kind, st] of inp) {
    const r = await obsCall('CreateInput', { sceneName: OBS_SC, inputName: name, inputKind: kind, inputSettings: st, sceneItemEnabled: true });
    if (!obsOk(r) && !(r && r.requestStatus && r.requestStatus.code === 601)) { /* ya existe: sigue */ }
  }
  let val = '';
  for (let i = 0; i < 6 && !val; i++) {
    const r = await obsCall('GetInputPropertiesListPropertyItems', { inputName: 'WINTEER video', propertyName: 'window' });
    const items = (r && r.responseData && r.responseData.propertyItems) || [];
    let it = null; for (const e of cands) { if (/crashhandler|crashreport|setup|unins/.test(e)) continue; it = items.find(x => String(x.itemValue || '').toLowerCase().endsWith(':' + e)); if (it) break; }
    if (it) val = it.itemValue; else await new Promise(r => setTimeout(r, 1000));
  }
  obsLog('aim ventana: ' + (val || 'NO ENCONTRADA'));
  if (!val) return false;
  await obsCall('SetInputSettings', { inputName: 'WINTEER video', inputSettings: { window: val, capture_mode: 'window', capture_cursor: false }, overlay: true });
  await obsCall('SetInputSettings', { inputName: 'WINTEER audio', inputSettings: { window: val }, overlay: true });
  await obsFit();
  return true;
}
async function obsToggle() {
  if (obsBusy && Date.now() - obsBusyT > 90000) { obsLog('obsBusy trabado, lo libero'); obsBusy = false; }
  if (obsBusy) return; obsBusy = true; obsBusyT = Date.now();
  try {
    const cur = curNonSteam();
    obsLog('tecla: rec=' + !!obsRec + ' juego=' + (cur ? cur.id : 'ninguno') + ' ws=' + obsReady);
    if (obsRec) { await obsStopRec(); return; }
    if (!cur) return;
    /* camino rapido: la captura ya estaba enganchada desde que abriste el juego -> grabar ya, sin esperas */
    if (obsReady && obsAimed === obsKey(cur)) {
      const F0 = Date.now();
      const p0 = obsCall('StartRecord', {}, 15000); /* la orden sale primero; el icono se arma mientras OBS arranca */
      setImmediate(() => recIcon(true));
      const r0 = await p0;
      obsLog('rapido: StartRecord ' + JSON.stringify(r0 && r0.requestStatus) + ' a los ' + (Date.now() - F0) + ' ms de la tecla');
      if (obsOk(r0)) { clearTimeout(recTimer); recTimer = null; obsRec = { id: cur.id, t: Date.now() }; try { send({ type: 'clrec', on: true }); } catch (e) {} clearTimeout(obsLimitT); obsLimitT = setTimeout(() => { if (obsRec && !obsBusy) obsToggle(); }, 20 * 60000); return; }
      recIcon(false); obsLog('rapido fallo, sigo por el camino normal');
    }
    const T0 = Date.now(), fgP = (obsAimed === obsKey(cur)) ? null : fgExe();
    for (let i = 0; i < 20 && obsAimBusy; i++) await new Promise(r => setTimeout(r, 400));
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      if (i) { obsLog('reintento'); obsClose(); obsAimReset(); await new Promise(r => setTimeout(r, 1500)); }
      if (!(await obsStart())) continue;
      if (obsAimed === obsKey(cur) && obsReady) ok = true; /* ya estaba enganchada desde que abriste el juego */
      else { ok = await obsAim(cur, false, fgP); if (ok) { obsAimed = obsKey(cur); obsLive = false; } }
    }
    if (!ok) { recIcon(false); shotToast(null, 'No se pudo preparar OBS', 'err', 'Probá de nuevo con el juego a la vista.'); return; }
    /* no arranca hasta que llegue imagen real: asi el clip no empieza en negro (si no llega en 5 s, graba igual) */
    const T1 = Date.now(); let live = obsLive; if (!live) { live = await obsWaitFrame(1500); obsLive = live; }
    obsLog('listo para grabar: ' + (Date.now() - T0) + ' ms desde la tecla (espera de imagen ' + (Date.now() - T1) + ' ms, ' + (live ? 'con imagen' : 'SIN imagen') + ')');
    const r = await obsCall('StartRecord', {}, 15000);
    obsLog('StartRecord: ' + JSON.stringify(r && r.requestStatus) + ' a los ' + (Date.now() - T0) + ' ms');
    if (!obsOk(r)) { recIcon(false); shotToast(null, 'No se pudo empezar a grabar', 'err'); return; }
    recIcon(true); clearTimeout(recTimer); recTimer = null;
    obsRec = { id: cur.id, t: Date.now() }; try { send({ type: 'clrec', on: true }); } catch (e) {}
    clearTimeout(obsLimitT); obsLimitT = setTimeout(() => { if (obsRec && !obsBusy) obsToggle(); }, 20 * 60000);
  } catch (e) { obsLog('toggle error ' + (e && e.message)); recIcon(false); } finally { obsBusy = false; }
}
/* clips durante una llamada: además del juego, se graba tu micrófono y la voz de tus amigos (solo si hay una llamada conectada) */
let callAudRes = null;
function clipCallStop() {
  return new Promise((res) => { const to = setTimeout(() => { callAudRes = null; res(null); }, 4000); callAudRes = (o) => { clearTimeout(to); callAudRes = null; res(o); }; try { send({ type: 'clrec', on: false }); } catch (e) { clearTimeout(to); callAudRes = null; res(null); } });
}
try { ipcMain.handle('clAud', (_e, o) => { if (callAudRes) callAudRes(o && o.buf ? o : null); return true; }); } catch (e) {}
async function clipMuxCall(file, aud, rec) {
  const ff = ffExe(); if (!ff) return;
  const tmpA = path.join(app.getPath('temp'), 'wt-call-' + Date.now() + '.webm'), out = file + '.mux.mp4';
  fs.writeFileSync(tmpA, Buffer.from(aud.buf));
  const off = Math.round((+aud.t0 || 0) - rec.t), dl = off > 0 ? off : 0, sk = off < 0 ? Math.min(5, -off / 1000) : 0;
  const run = (fc, map) => new Promise((res) => execFile(ff, ['-y', '-loglevel', 'error', '-i', file, ...(sk ? ['-ss', String(sk)] : []), '-i', tmpA, '-filter_complex', fc, '-map', '0:v', '-map', map, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], { windowsHide: true, timeout: 180000 }, (err) => res(!err && fs.existsSync(out) && fs.statSync(out).size > 1000)));
  try {
    let ok = await run('[1:a]adelay=' + dl + '|' + dl + '[c];[0:a][c]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]', '[a]');
    if (!ok) { try { fs.unlinkSync(out); } catch (e) {} ok = await run('[1:a]adelay=' + dl + '|' + dl + '[a]', '[a]'); } /* el clip no tenia audio de juego */
    if (ok) { fs.renameSync(out, file); trkLog('clip con audio de llamada ok'); } else trkLog('clip con audio de llamada: ffmpeg fallo');
  } finally { try { fs.unlinkSync(tmpA); } catch (e) {} try { if (fs.existsSync(out)) fs.unlinkSync(out); } catch (e) {} }
}
async function obsStopRec() {
  const rec = obsRec; obsRec = null; clearTimeout(obsLimitT); obsLimitT = null; if (!rec) return;
  let th = null;
  try { const s = await obsCall('GetSourceScreenshot', { sourceName: OBS_SC, imageFormat: 'jpg', imageWidth: 640, imageHeight: 360, imageCompressionQuality: 85 }); const m = /^data:image\/\w+;base64,(.+)$/.exec((s && s.responseData && s.responseData.imageData) || ''); if (m) th = Buffer.from(m[1], 'base64'); } catch (e) {}
  const pAud = clipCallStop(); /* si había llamada, el launcher entrega el audio de la llamada grabado durante el clip */
  const r = await obsCall('StopRecord', {}, 30000); recIcon(false);
  const src = r && r.responseData && r.responseData.outputPath;
  if (!obsOk(r) || !src) { shotToast(null, 'No se pudo guardar el clip', 'err'); return; }
  for (let i = 0; i < 20; i++) { try { const a = fs.statSync(src).size; await new Promise(q => setTimeout(q, 400)); if (fs.statSync(src).size === a && a > 0) break; } catch (e) { await new Promise(q => setTimeout(q, 400)); } }
  try {
    const dir = path.join(SHOTS, String(rec.id).replace(/[^\w.-]/g, '_')); fs.mkdirSync(dir, { recursive: true });
    const stamp = uniqStamp(dir, 'c' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), '.mp4'), file = path.join(dir, stamp + '.mp4');
    try { fs.renameSync(src, file); } catch (e) { fs.copyFileSync(src, file); try { fs.unlinkSync(src); } catch (e2) {} }
    if (!th) { try { const d = screen.getPrimaryDisplay(), ss = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 640, height: 360 } }); const x = ss.find(q => String(q.display_id) === String(d.id)) || ss[0]; if (x) th = x.thumbnail.toJPEG(82); } catch (e) {} }
    try { const au = await pAud; if (au && au.buf) await clipMuxCall(file, au, rec); } catch (e) { trkLog('mux llamada error ' + (e && e.message)); }
    if (th) fs.writeFileSync(path.join(dir, stamp + '.t.jpg'), th);
    const secs = Math.max(1, Math.round((Date.now() - rec.t) / 1000)), mb = Math.max(1, Math.round(fs.statSync(file).size / 1048576));
    shotToast(th, 'Clip guardado', 'clip', Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + ' · ' + mb + ' MB');
    send({ type: 'shot', id: rec.id, clip: true });
  } catch (e) { shotToast(null, 'No se pudo guardar el clip', 'err'); }
}
/* cierra OBS cuando termina el juego */
async function obsStopAll(force) {
  try { if (obsRec) await obsStopRec(); } catch (e) {}
  if (!force && curNonSteam()) return;
  obsClose(); try { if (obsProc) { const p = obsProc; obsProc = null; execFile('taskkill', ['/PID', String(p.pid), '/T'], { windowsHide: true }, () => {}); } } catch (e) {}
}
async function obsSetup() {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  if (obsBusy) return { ok: false, err: 'busy' }; obsBusy = true;
  const send = (p, t) => { try { if (win && !win.isDestroyed()) win.webContents.send('obsprog', { p, t }); } catch (e) {} };
  try {
    if (!obsDir()) {
      send(0, 'Buscando OBS');
      const api = await nfetch('https://api.github.com/repos/obsproject/obs-studio/releases/latest', { headers: { 'User-Agent': 'WINTEER/' + app.getVersion(), Accept: 'application/vnd.github+json' } });
      if (!api.ok) return { ok: false, err: 'net', d: 'api ' + api.status };
      const rel = await api.json(), assets = (rel.assets || []).filter(a => /windows.*installer\.exe$/i.test(a.name || ''));
      const a = assets.find(x => /x64/i.test(x.name)) || assets[0]; if (!a) return { ok: false, err: 'net', d: 'sin instalador' };
      let host = ''; try { host = new URL(a.browser_download_url).hostname; } catch (e) {} if (!OBS_HOSTS.test(host)) return { ok: false, err: 'net', d: host };
      const dir = path.join(app.getPath('userData'), 'obs'), setup = path.join(dir, 'OBS-Installer.exe'); fs.mkdirSync(dir, { recursive: true });
      const r = await nfetch(a.browser_download_url, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, redirect: 'follow' });
      let h2 = ''; try { h2 = new URL(r.url || a.browser_download_url).hostname; } catch (e) {}
      if (!r.ok || !r.body || !OBS_HOSTS.test(h2)) return { ok: false, err: 'net', d: 'http ' + r.status + ' ' + h2 };
      const tot = Number(r.headers.get('content-length')) || a.size || 0; if (tot > 600 * 1024 * 1024) return { ok: false, err: 'big' };
      const ws = fs.createWriteStream(setup), hash = require('crypto').createHash('sha256'); let got = 0, last = 0; const rd = r.body.getReader();
      for (;;) {
        const { done, value } = await rd.read(); if (done) break; got += value.length; if (got > 600 * 1024 * 1024) { ws.destroy(); return { ok: false, err: 'big' }; }
        const b = Buffer.from(value); hash.update(b); if (!ws.write(b)) await new Promise(q => ws.once('drain', q));
        const now = Date.now(); if (now - last > 500) { last = now; send(tot ? Math.round(got / tot * 60) : 30, 'Descargando OBS'); }
      }
      await new Promise(q => ws.end(q));
      if (got < 20 * 1024 * 1024) return { ok: false, err: 'net' };
      send(62, 'Revisando que sea el instalador oficial');
      const want = String(a.digest || '').replace(/^sha256:/i, '').toLowerCase();
      if (want && want !== hash.digest('hex')) { try { fs.unlinkSync(setup); } catch (e) {} return { ok: false, err: 'sig' }; }
      const sig = await new Promise((res) => { try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '$s=Get-AuthenticodeSignature -LiteralPath $env:WT_F;Write-Output $s.Status.ToString()'], { windowsHide: true, timeout: 60000, env: Object.assign({}, process.env, { WT_F: setup }) }, (e, o) => res(String(o || ''))); } catch (e) { res(''); } });
      if (/HashMismatch|NotTrusted/i.test(sig)) { try { fs.unlinkSync(setup); } catch (e) {} return { ok: false, err: 'sig' }; }
      send(70, 'Instalando OBS (Windows te va a pedir permiso)');
      await new Promise((res) => { try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Start-Process -FilePath $env:WT_F -ArgumentList "/S" -Verb RunAs -Wait'], { windowsHide: true, timeout: 15 * 60000, env: Object.assign({}, process.env, { WT_F: setup }) }, () => res()); } catch (e) { res(); } });
      try { fs.unlinkSync(setup); } catch (e) {}
      if (!obsDir()) return { ok: false, err: 'inst' };
    }
    send(88, 'Terminando de configurar'); try { await ffInstall((p) => send(88 + Math.round(p * 0.1), 'Terminando de configurar')); } catch (e) {}
    send(98, 'Probando OBS');
    cfg.obs = true; saveCfg();
    send(100, 'Listo');
    return { ok: true };
  } catch (e) { return { ok: false, err: 'x', d: String(e && e.message || e).slice(0, 80) }; }
  finally { obsBusy = false; }
}


/* ---------- ffmpeg: se baja en silencio junto con OBS; recorta, comprime y arma resumenes ---------- */
const FFD = () => path.join(app.getPath('userData'), 'ffmpeg');
const ffExe = () => { const p = path.join(FFD(), 'ffmpeg.exe'); return fs.existsSync(p) ? p : ''; };
let ffInstP = null;
function ffSend(p, t) { try { if (win && !win.isDestroyed()) win.webContents.send('ffprog', { p, t }); } catch (e) {} }
function ffInstall(prog) {
  if (ffExe()) return Promise.resolve(true);
  if (process.platform !== 'win32') return Promise.resolve(false);
  if (ffInstP) return ffInstP;
  ffInstP = (async () => {
    try {
      prog(0, 'Preparando el editor');
      const api = await nfetch('https://api.github.com/repos/GyanD/codexffmpeg/releases/latest', { headers: { 'User-Agent': 'WINTEER/' + app.getVersion(), Accept: 'application/vnd.github+json' } });
      if (!api.ok) return false;
      const rel = await api.json(), a = (rel.assets || []).find(x => /essentials_build\.zip$/i.test(x.name || '')); if (!a) return false;
      let host = ''; try { host = new URL(a.browser_download_url).hostname; } catch (e) {} if (!OBS_HOSTS.test(host)) return false;
      fs.mkdirSync(FFD(), { recursive: true }); const zip = path.join(FFD(), 'ff.zip');
      const r = await nfetch(a.browser_download_url, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, redirect: 'follow' });
      let h2 = ''; try { h2 = new URL(r.url || a.browser_download_url).hostname; } catch (e) {}
      if (!r.ok || !r.body || !OBS_HOSTS.test(h2)) return false;
      const tot = Number(r.headers.get('content-length')) || a.size || 0; if (tot > 400 * 1024 * 1024) return false;
      const ws = fs.createWriteStream(zip), hash = require('crypto').createHash('sha256'); let got = 0, last = 0; const rd = r.body.getReader();
      for (;;) {
        const { done, value } = await rd.read(); if (done) break; got += value.length; if (got > 400 * 1024 * 1024) { ws.destroy(); return false; }
        const b = Buffer.from(value); hash.update(b); if (!ws.write(b)) await new Promise(q => ws.once('drain', q));
        const now = Date.now(); if (now - last > 600) { last = now; prog(tot ? Math.round(got / tot * 90) : 40, 'Preparando el editor'); }
      }
      await new Promise(q => ws.end(q));
      const want = String(a.digest || '').replace(/^sha256:/i, '').toLowerCase();
      if (got < 5 * 1024 * 1024 || (want && want !== hash.digest('hex'))) { try { fs.unlinkSync(zip); } catch (e) {} return false; }
      prog(93, 'Preparando el editor');
      await new Promise((res) => { try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', "Add-Type -A System.IO.Compression.FileSystem; $z=[IO.Compression.ZipFile]::OpenRead($env:FF_Z); try{$e=$z.Entries|Where-Object{$_.FullName -like '*/bin/ffmpeg.exe'}|Select-Object -First 1; [IO.Compression.ZipFileExtensions]::ExtractToFile($e,$env:FF_O,$true)}finally{$z.Dispose()}"], { windowsHide: true, timeout: 120000, env: Object.assign({}, process.env, { FF_Z: zip, FF_O: path.join(FFD(), 'ffmpeg.exe') }) }, () => res()); } catch (e) { res(); } });
      try { fs.unlinkSync(zip); } catch (e) {}
      return !!ffExe();
    } catch (e) { return false; }
    finally { ffInstP = null; }
  })();
  return ffInstP;
}
function ffRun(args, dur, prog) {
  return new Promise((resolve) => {
    const exe = ffExe(); if (!exe) { resolve({ ok: false, err: 'noff' }); return; }
    let err = '', lastP = -1;
    let c; try { c = spawn(exe, ['-hide_banner', '-y', '-nostats', '-progress', 'pipe:1', ...args], { windowsHide: true }); } catch (e) { resolve({ ok: false, err: 'spawn' }); return; }
    c.stdout.on('data', (d) => { if (!prog || !dur) return; const m = /out_time_(?:us|ms)=(\d+)/.exec(String(d)); if (m) { const p = Math.min(99, Math.round(Number(m[1]) / 1e6 / dur * 100)); if (p !== lastP) { lastP = p; prog(p); } } });
    c.stderr.on('data', (d) => { err = (err + String(d)).slice(-1500); });
    const t = setTimeout(() => { try { c.kill(); } catch (e) {} }, 40 * 60000);
    c.on('error', () => { clearTimeout(t); resolve({ ok: false, err: 'run' }); });
    c.on('close', (code) => { clearTimeout(t); resolve({ ok: code === 0, err: err }); });
  });
}
function ffProbe(file) {
  return new Promise((resolve) => {
    const exe = ffExe(); if (!exe) { resolve({ dur: 0, audio: false }); return; }
    execFile(exe, ['-hide_banner', '-i', file], { windowsHide: true, timeout: 30000 }, (e, o, se) => {
      const t = String(se || ''), m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(t);
      resolve({ dur: m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : 0, audio: /Stream #.*Audio:/.test(t) });
    });
  });
}
const shSafe = (id) => String(id).replace(/[^\w.-]/g, '_');
function shFile(id, n) { if (!/^c?[\d-T]+\.(jpg|png|webm|mp4)$/.test(String(n))) return ''; const p = path.join(SHOTS, shSafe(id), String(n)); return fs.existsSync(p) ? p : ''; }
function shStamp(dir, pre, ext) { let t = Date.now(); for (let i = 0; i < 60; i++) { const s = pre + new Date(t + i * 1000).toISOString().replace(/[:.]/g, '-').slice(0, 19); if (!fs.existsSync(path.join(dir, s + '.' + ext))) return s; } return pre + Date.now(); }
function shMkThumb(file, tfile) { try { const im = nativeImage.createFromPath(file); if (!im.isEmpty()) fs.writeFileSync(tfile, im.resize({ width: 640 }).toJPEG(85)); } catch (e) {} }
function outDir() { const d = path.join(app.getPath('desktop'), 'WINTEER clips'); fs.mkdirSync(d, { recursive: true }); return d; }
const ffNum = (x, mx) => { x = Number(x); return isFinite(x) && x >= 0 && x < (mx || 86400) ? x : 0; };

function takeClip() {
  if (obsActive()) { obsToggle(); return; }
  if (clipBusy) return;
  const cur = curNonSteam(); if (!cur) return;
  clipBusy = true; setTimeout(() => { clipBusy = false; }, 25000);
  recIcon(true);
  send({ type: 'clipreq', id: cur.id });
}
let achWin = null;

/* ---------- overlay en juego (Shift+Tab) ---------- */
let SPM = null, ovBye = false, ovWin = null, ovReg = '', ovPend = null, ovPerfT = null, ovTp = null, ovGpu = 0, ovCpuPrev = null, ovTemps = { cpu: null, gpu: null, ok: false }, ovTempT = 0, ovTempMiss = 0;
const OVP = () => path.join(app.getPath('userData'), 'ov');
const OVD = { ach: true, shots: true, chat: true, perf: true };
const ovPanes = () => Object.assign({}, OVD, cfg.ovPanes || {});
function ovStopPerf() { try { clearInterval(ovPerfT); } catch (e) {} ovPerfT = null; try { if (ovTp) ovTp.kill(); } catch (e) {} ovTp = null; ovGpu = 0; }

/* Congela el juego mientras el overlay esta abierto: asi ningun boton (mando o teclado) le llega.
   Un PowerShell aparte lo suspende y lo reanuda al cerrar, al salir WINTER o si WINTER se cae (nunca queda congelado). */
let ovSusp = null;
const OVSUSP_PS = `
$ErrorActionPreference='SilentlyContinue'
Add-Type 'using System;using System.Runtime.InteropServices;public class NT{[DllImport("ntdll.dll")]public static extern int NtSuspendProcess(IntPtr h);[DllImport("ntdll.dll")]public static extern int NtResumeProcess(IntPtr h);[DllImport("kernel32.dll")]public static extern IntPtr OpenProcess(uint a,bool b,uint p);[DllImport("kernel32.dll")]public static extern bool CloseHandle(IntPtr h);[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);}'
$par=[int]$env:OV_PAR; $pre=@($env:OV_PRE -split '\\|' | Where-Object {$_}); 
$skip='^(winteer|electron|explorer|obs64|chrome|msedge|firefox|steam|steamwebhelper|cmd|powershell|conhost|searchhost|applicationframehost|shellhost|spotify|discord|dwm|csrss)$'
$ids=@()
[uint32]$fp=0; [void][NT]::GetWindowThreadProcessId([NT]::GetForegroundWindow(),[ref]$fp)
$all=Get-Process | Where-Object {$_.Path}
foreach($p in $all){ $pa=$p.Path.ToLower(); foreach($x in $pre){ if($x -and ($pa -eq $x -or $pa.StartsWith($x))){ $ids+=$p.Id; break } } }
if($fp -gt 0){ $f=$all | Where-Object {$_.Id -eq $fp}; if($f -and $f.ProcessName.ToLower() -notmatch $skip -and $fp -ne $PID){ $ids+=$fp } }
$ids=@($ids | Select-Object -Unique | Where-Object {$_ -ne $PID -and $_ -ne $par})
$hs=@(); foreach($i in $ids){ $h=[NT]::OpenProcess(0x800,$false,[uint32]$i); if($h -ne [IntPtr]::Zero){ [void][NT]::NtSuspendProcess($h); $hs+=$h } }
[Console]::Out.WriteLine('S '+$ids.Count); [Console]::Out.Flush()
$job=[Console]::In.ReadLineAsync()
while(-not $job.IsCompleted){ if(-not (Get-Process -Id $par -ErrorAction SilentlyContinue)){ break }; Start-Sleep -Milliseconds 300 }
foreach($h in $hs){ [void][NT]::NtResumeProcess($h); [void][NT]::CloseHandle($h) }
[Console]::Out.WriteLine('R'); [Console]::Out.Flush()
`;
/* juegos con anti-trampas (Easy Anti-Cheat, BattlEye, Vanguard…): nunca se pausan, porque pausarlos puede cerrarlos o dar sanciones */
const AC_NAMES = new RegExp('(' + ['counter-?strike', '\\bcs2\\b', '\\bcsgo\\b', 'rematch', 'valorant', 'apex legends', 'fortnite', 'rainbow six', 'pubg', 'battlegrounds', 'marvel rivals', 'overwatch', '\\brust\\b', 'destiny 2', 'the finals', 'deadlock', 'call of duty', 'warzone', 'modern warfare', 'black ops', 'xdefiant', 'battlefield', 'dead by daylight', 'halo infinite', 'hunt: showdown', 'tarkov', 'fragpunk', 'spectre divide', 'delta force', 'naraka', 'paladins', 'smite', 'splitgate', 'predecessor', 'off the grid', 'arc raiders', 'world of tanks', 'war thunder', 'dota 2', 'team fortress', 'faceit', 'gta online', 'fall guys', 'rocket league', 'brawlhalla', 'warframe', 'path of exile', 'lost ark', 'new world', 'black desert', 'throne and liberty', 'once human', 'ark: survival', 'conan exiles', '7 days to die', '\\bsquad\\b', 'insurgency', 'hell let loose', 'post scriptum', '\\barma\\b', 'dayz', 'scum', 'chivalry', 'mordhau', 'for honor', 'the division', 'ghost recon', 'sea of thieves', 'star citizen', 'league of legends', 'teamfight tactics', '2xko', 'crossfire', 'point blank', 'warface', 'combat arms', 'krunker', 'quake champions', 'dirty bomb', 'farlight', 'bloodhunt', 'hyenas', 'suicide squad', 'payday 3', 'back 4 blood', 'darktide', 'helldivers', 'ready or not', 'pavlov', 'onward', 'population: one', 'dying light', 'killing floor', 'sniper elite', 'gray zone', 'ea sports fc', 'fc ?2\\d', 'the first descendant', 'dune: awakening', 'dark and darker', 'vigor', 'phasmophobia', 'roblox', 'minecraft: bedrock', 'overwatch 2'].join('|') + ')', 'i');
const AC_FILES = /^(easyanticheat.*|eac.*|be_?service.*|battleye|beclient.*|vgc|vgk.*|xigncode.*|nprotect.*|equ8.*|ricochet|eaanticheat.*|anticheat.*|punkbuster|pnkbstr.*|gameguard.*|mhyprot.*)$/i;
const AC_PROCS = /^(easyanticheat.*|beservice.*|battleye.*|vgc|vgtray|eaanticheat.*|xigncode.*|equ8.*|nprotect.*|gameguard.*)\.exe$/i;
async function acBlock(cur) {
  try {
    const t = cur.t; if (t.ac === true) return true;
    if (AC_NAMES.test(String(t.name || ''))) return (t.ac = true);
    if (t.acd === false) { try { const nm0 = await listNamesN(); if (nm0) for (const x of nm0) if (AC_PROCS.test(x)) return (t.ac = true); } catch (e) {} return false; }
    const roots = [...(t.dirs || []), t.edir].filter(Boolean).map(String);
    for (const r of roots) {
      const q = [[r, 0]]; let n = 0;
      while (q.length && n < 600) {
        const [d, k] = q.shift(); let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { continue; }
        for (const e of l) { n++; if (AC_FILES.test(e.name.replace(/\.[a-z0-9]+$/i, '')) || AC_FILES.test(e.name)) return (t.ac = true); if (k < 2 && e.isDirectory()) q.push([path.join(d, e.name), k + 1]); }
      }
    }
    t.acd = false;
    try { const nm = await listNamesN(); if (nm) for (const x of nm) if (AC_PROCS.test(x)) return (t.ac = true); } catch (e) {}
    return false;
  } catch (e) { return true; }
}
function ovSuspend(cur) {
  try {
    if (process.platform !== 'win32' || ovSusp || cfg.ovPause === false) return;
    const pre = [];
    if (cur && cur.t) { if (cur.t.exe) pre.push(String(cur.t.exe).toLowerCase()); if (cur.t.edir) pre.push(String(cur.t.edir).toLowerCase()); (cur.t.dirs || []).forEach((d) => pre.push(String(d).toLowerCase())); }
    const c = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(OVSUSP_PS, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'], env: { ...process.env, OV_PAR: String(process.pid), OV_PRE: pre.join('|') } });
    ovSusp = c; c.on('exit', () => { if (ovSusp === c) ovSusp = null; }); c.on('error', () => { if (ovSusp === c) ovSusp = null; });
  } catch (e) { ovSusp = null; }
}
function ovResume() {
  const c = ovSusp; if (!c) return; ovSusp = null;
  try { c.stdin.write('r\n'); c.stdin.end(); } catch (e) {}
  setTimeout(() => { try { c.kill(); } catch (e) {} }, 4000);
}
function ovClose(anim) {
  if (anim && ovWin && !ovWin.isDestroyed()) {
    if (ovBye) return; const w = ovWin; ovBye = true;
    try { w.webContents.send('ov', 'bye'); } catch (e) {}
    setTimeout(() => { ovBye = false; if (ovWin === w) ovClose(); }, 480); return;
  }
  ovBye = false; clearInterval(ovGrabT); ovStopPerf(); ovResume(); try { if (ovWin && !ovWin.isDestroyed()) ovWin.destroy(); } catch (e) {} ovWin = null; send({ type: 'ovfr', op: 'off' });
}
function ovToggle() {
  if (ovWin && !ovWin.isDestroyed()) { ovClose(true); return; }
  const cur = curAny(); if (!cur) return;
  if (ovPend) return;
  ovPend = setTimeout(() => { ovPend = null; ovOpen({ id: cur.id, name: String(cur.id), items: [], t: cur.t.started }); }, 900);
  send({ type: 'ovreq', id: cur.id });
}
function ovTempFetch() {
  try {
    const http = require('http');
    const rq = http.get({ host: '127.0.0.1', port: 8085, path: '/data.json', timeout: 900 }, (r) => {
      let b = ''; r.on('data', (c) => { b += c; if (b.length > 4e6) rq.destroy(); });
      r.on('end', () => {
        try {
          const j = JSON.parse(b), found = { cpu: [], gpu: [] };
          const walk = (n, ctx) => {
            const img = String(n.ImageURL || '').toLowerCase();
            let c = ctx; if (/cpu/.test(img)) c = 'cpu'; else if (/nvidia|ati|amd|gpu|intel/.test(img) && !/cpu/.test(img) && !ctx) c = 'gpu'; else if (/nvidia|ati|gpu/.test(img)) c = 'gpu';
            const v = String(n.Value || '');
            if (c && /°C/.test(v)) { const t = parseFloat(v.replace(',', '.')); if (!isNaN(t)) found[c].push({ n: String(n.Text || ''), t }); }
            (n.Children || []).forEach((k) => walk(k, c));
          };
          walk(j, '');
          const pick = (arr, re) => { const m = arr.find((x) => re.test(x.n)) || arr[0]; return m ? Math.round(m.t) : null; };
          ovTempMiss = 0; ovTemps = { cpu: pick(found.cpu, /package|tctl|tdie|cpu/i), gpu: pick(found.gpu, /core|gpu/i), ok: true };
        } catch (e) { ovTemps.ok = false; }
      });
    });
    rq.on('error', () => { ovTempMiss++; ovTemps = { cpu: null, gpu: null, ok: false }; }); rq.on('timeout', () => rq.destroy());
  } catch (e) {}
}
function ovStartPerf() {
  ovStopPerf();
  ovCpuPrev = os.cpus().map((c) => Object.assign({}, c.times));
  try {
    if (process.platform === 'win32') {
      const { spawn } = require('child_process');
      ovTp = spawn('typeperf', ['\\GPU Engine(*)\\Utilization Percentage', '-si', '1'], { windowsHide: true });
      let cols = null, buf = '';
      ovTp.stdout.on('data', (d) => {
        buf += d.toString(); let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!line.startsWith('"')) continue;
          const f = line.replace(/^"|"$/g, '').split('","');
          if (!cols) { cols = f; continue; }
          const g = {};
          for (let k = 1; k < f.length && k < cols.length; k++) {
            const m = /luid_(0x[0-9a-f]+_0x[0-9a-f]+)_phys_(\d+)_eng_\d+_engtype_(\w+)/i.exec(cols[k]); if (!m) continue;
            const key = m[1] + m[2] + m[3]; g[key] = (g[key] || 0) + (parseFloat(f[k]) || 0);
          }
          const v = Object.values(g); ovGpu = v.length ? Math.min(100, Math.round(Math.max.apply(null, v))) : 0;
        }
      });
      ovTp.on('error', () => { ovTp = null; }); ovTp.on('exit', () => { ovTp = null; });
    }
  } catch (e) {}
  const tick = () => {
    try {
      if (!ovWin || ovWin.isDestroyed()) return ovStopPerf();
      const now = os.cpus().map((c) => Object.assign({}, c.times)); let idle = 0, tot = 0;
      now.forEach((c, i) => { const p = ovCpuPrev[i] || c; let t = 0; for (const k in c) t += c[k] - (p[k] || 0); idle += c.idle - (p.idle || 0); tot += t; });
      ovCpuPrev = now;
      const mem = process.getSystemMemoryInfo ? process.getSystemMemoryInfo() : null, total = os.totalmem(), used = mem ? (mem.total - mem.free) * 1024 : total - os.freemem();
      /* sin programa de temperaturas abierto: se deja de preguntar cada 2,5 s y se vuelve a probar cada 30 s */
      if (Date.now() - ovTempT > (ovTempMiss >= 3 ? 30000 : 2500)) { ovTempT = Date.now(); ovTempFetch(); }
      ovWin.webContents.send('ov', 'perf', { cpu: tot ? Math.round((1 - idle / tot) * 100) : 0, gpu: ovGpu, ram: used / 1073741824, ramT: total / 1073741824, tc: ovTemps.cpu, tg: ovTemps.gpu, th: ovTemps.ok });
    } catch (e) {}
  };
  ovPerfT = setInterval(tick, 1000); setTimeout(tick, 300);
}
function ovOpen(data) {
  try {
    { const c0 = curAny(); if (!ovSusp && c0) acBlock(c0).then((b) => { if (!b && !ovSusp && ovWin) ovSuspend(c0); }).catch(() => {}); } /* no pauso juegos con anti-trampas */
    try { if (cfg.sp && cfg.sp.r && SPM) SPM.call('ensure').catch(() => {}); } catch (e) {}
    if (ovPend) { clearTimeout(ovPend); ovPend = null; }
    if (ovWin && !ovWin.isDestroyed()) { ovStopPerf(); try { ovWin.destroy(); } catch (e) {} ovWin = null; }
    const dir = OVP(); fs.mkdirSync(dir, { recursive: true });
    const cur = curAny(); if (!cur) return;
    const shots = listShots(cur.id).slice(0, 9).map(x => ({ n: x.n, clip: !!x.clip, thumb: x.thumb }));
    fs.writeFileSync(path.join(dir, 'pre.js'), `const{ipcRenderer:r,contextBridge:c}=require('electron');c.exposeInMainWorld('ov',{act:a=>r.invoke('ovAct',a),open:n=>r.invoke('ovOpen',n),sp:(o,a)=>r.invoke('ovSp',o,a),on:f=>r.on('ov',(e,t,d)=>{try{f(t,d)}catch(x){}})});`);
    fs.writeFileSync(path.join(dir, 'ov.html'), ovHTML(data, shots, cur.t.started, ovPanes(), { k1: cfg.shotKey || 'F12', k2: cfg.clipKey || 'F9' }));
    const d = screen.getPrimaryDisplay(), b = d.bounds;
    ovWin = new BrowserWindow({ x: b.x, y: b.y, width: b.width, height: b.height, frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, alwaysOnTop: true, show: false, hasShadow: false, fullscreenable: false, enableLargerThanScreen: true, webPreferences: { sandbox: true, contextIsolation: true, preload: path.join(dir, 'pre.js') } });
    ovWin.setAlwaysOnTop(true, 'screen-saver');
    ovWin.loadFile(path.join(dir, 'ov.html'));
    ovWin.once('ready-to-show', () => { try { ovWin.setBounds({ x: b.x, y: b.y, width: b.width, height: b.height }); ovWin.show(); ovWin.setBounds({ x: b.x, y: b.y, width: b.width, height: b.height }); ovWin.focus(); ovGrab(); setTimeout(() => { try { if (ovWin && !ovWin.isDestroyed()) ovWin.setBounds({ x: b.x, y: b.y, width: b.width, height: b.height }); } catch (e) {} }, 120); } catch (e) {} });
    ovWin.on('closed', () => { ovWin = null; clearInterval(ovGrabT); ovResume(); });
    ovWin.on('blur', () => { setTimeout(ovGrab, 60); });
    clearInterval(ovGrabT); ovGrabN = 0; ovGrabT = setInterval(ovGrab, 700);
    ovStartPerf();
  } catch (e) {}
}
/* Toma el foco de verdad (Windows no deja a una app quitarle el primer plano a un juego): así el juego deja de recibir el mando/teclado */
let ovGrabT = null, ovGrabBusy = false, ovGrabOff = 0, ovGrabN = 0, ovGrabLast = 0;
function ovGrab() {
  try {
    if (!ovWin || ovWin.isDestroyed() || ovBye || Date.now() < ovGrabOff) return;
    if (ovWin.isFocused()) { ovGrabN = 0; return; }
    ovWin.setAlwaysOnTop(true, 'screen-saver'); ovWin.show(); ovWin.focus();
    if (process.platform !== 'win32' || ovGrabBusy || ovWin.isFocused()) return;
    /* si el juego no suelta el foco, después de 5 intentos se reintenta cada 3 s (cada intento abre un proceso de PowerShell) */
    if (ovGrabN >= 5 && Date.now() - ovGrabLast < 3000) return; ovGrabN++; ovGrabLast = Date.now();
    const hb = ovWin.getNativeWindowHandle(), h = hb.length >= 8 ? Number(hb.readBigUInt64LE(0)) : hb.readUInt32LE(0);
    ovGrabBusy = true;
    const ps = "Add-Type 'using System;using System.Runtime.InteropServices;public class FG{[DllImport(\"user32.dll\")]public static extern bool SetForegroundWindow(IntPtr h);[DllImport(\"user32.dll\")]public static extern IntPtr GetForegroundWindow();[DllImport(\"user32.dll\")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport(\"user32.dll\")]public static extern bool AttachThreadInput(uint a,uint b,bool f);[DllImport(\"kernel32.dll\")]public static extern uint GetCurrentThreadId();}';$h=[IntPtr]" + h + ";$f=[FG]::GetForegroundWindow();$p=0;$t=[FG]::GetWindowThreadProcessId($f,[ref]$p);$c=[FG]::GetCurrentThreadId();[void][FG]::AttachThreadInput($c,$t,$true);[void][FG]::SetForegroundWindow($h);[void][FG]::AttachThreadInput($c,$t,$false)";
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', ps], { windowsHide: true, timeout: 8000 }, () => { ovGrabBusy = false; });
  } catch (e) { ovGrabBusy = false; }
}
function ovHTML(o, shots, started, P, K) {
  const th = o.th || {};
  const SAFE = (s) => String(s || '').replace(/[^#\w\s,.()%-]/g, '').slice(0, 60);
  const T = { a: SAFE(th.a) || '#f2f2f5', a2: SAFE(th.a2) || '#ffffff', rgb: SAFE(th.rgb) || '242,242,245', on: SAFE(th.on) || '#0c0c0e' };
  const data = { name: o.name, img: /^(data:image\/|https?:\/\/|file:)/i.test(String(o.img || '')) && String(o.img).length < 400000 ? String(o.img) : '', items: Array.isArray(o.items) ? o.items.slice(0, 40) : [], shots, started: +started || 0, P, K };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  let html = fs.readFileSync(path.join(__dirname, 'overlay.tpl.html'), 'utf8');
  return html.split('__A2__').join(T.a2).split('__A__').join(T.a).split('__RGB__').join(T.rgb).split('__ON__').join(T.on).split('__DATA__').join(json);
}
let achQ = [], achQRun = false;
function achToast(o) {
  achQ.push(o || {}); if (achQ.length > 40) achQ.shift(); /* antes el tope era 8 y se perdían avisos cuando caían muchos juntos */
  if (!achQRun) achQNext();
}
function achQNext() {
  const o = achQ.shift();
  if (!o) { achQRun = false; return; }
  achQRun = true;
  /* la siguiente sale recién cuando esta terminó de verdad (animación y sonido) */
  let ok = false; const next = () => { if (ok) return; ok = true; setTimeout(achQNext, 250); };
  try { achShow(o, next); } catch (e) { next(); }
}
/* Pantalla completa exclusiva: el sonido se oye pero Windows no dibuja la ventana. Se comprueba con una captura y, si no se vio, el aviso se repite al salir del juego o al volver a WINTER */
let achMiss = [], achMissT = null, achOkId = '';
async function achCheck(win, o, PH, h) {
  if (o && o.nr) return; /* estos avisos no se repiten después de cerrar el juego */
  const cur = curAny(); if (process.platform !== 'win32' || !cur || achOkId === cur.id) return;
  try {
    const W = parseFloat(await win.webContents.executeJavaScript("getComputedStyle(document.documentElement).getPropertyValue('--W')")) || 0; if (!W || win.isDestroyed()) return;
    const d = screen.getPrimaryDisplay(), b = win.getBounds(), D = { x: b.x - d.bounds.x, y: b.y - d.bounds.y };
    win.setContentProtection(false); await new Promise((r) => setTimeout(r, 220));
    let im = null; try { const ss = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: d.bounds.width, height: d.bounds.height } }); const x = ss.find((q) => String(q.display_id) === String(d.id)) || (ss.length === 1 ? ss[0] : null); im = x && x.thumbnail; } finally { try { if (!win.isDestroyed()) win.setContentProtection(true); } catch (e) {} }
    if (!im || im.isEmpty()) return;
    const z = im.getSize(), S = require('./achseen.js');
    if (S.seen(im.toBitmap(), z.width, z.height, S.points(D, W, PH, h, z.width / d.bounds.width))) { achOkId = cur.id; return; }
    achMiss.push(Object.assign({}, o, { re: 1 })); if (achMiss.length > 20) achMiss.shift();
    if (!achMissT) achMissT = setInterval(() => { if (!curAny()) achReplay(1500); }, 2000);
  } catch (e) {}
}
function achReplay(ms) {
  clearInterval(achMissT); achMissT = null; const l = achMiss; achMiss = []; if (l.length) setTimeout(() => l.forEach(achToast), ms || 0);
}
app.on('browser-window-focus', (_e, w) => { if (achMiss.length && w === win) achReplay(600); });
let achVol = 0.6; /* volumen de Ajustes (0 a 1); 0.6 es el valor de fábrica */
const achSetVol = (v) => { if (typeof v === 'number' && v >= 0 && v <= 1) achVol = v; };
function achShow(o, done) {
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p = typeof o.p === 'number' && o.p > 0 ? o.p : 0;
  const pl = !!o.plat, c = pl ? '#9fd8ff' : '#ff4d6a';
  const PH = pl ? 84 : 68, D = pl ? 1.5 : 0, ICE = '#9fd8ff', ACC = pl ? ICE : '#e0687d', NF = pl ? 18.5 : 16.5;
  /* dibujo local -> data: ; los de la web van directo y, si no cargan, queda el dibujo local de respaldo (fb) */
  const loc = (x) => { x = String(x || ''); if (!x || /^(https?:|data:image\/)/i.test(x)) return x; try { const ud = path.join(app.getPath('userData'), path.sep), fu = /^file:/i.test(x), f = fu ? fileURLToPath(x) : path.join(__dirname, x); return f.startsWith(fu ? ud : __dirname) && fs.existsSync(f) ? 'data:image/' + (/\.svg$/i.test(f) ? 'svg+xml' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64') : ''; } catch (e) { return ''; } };
  const img = loc(o.img), fb = loc(o.fb);
  if (achWin && !achWin.isDestroyed()) achWin.destroy();
  const d = screen.getPrimaryDisplay(), w = 680, h = pl ? 176 : 120, wa = d.workArea;
  achWin = new BrowserWindow({ width: w, height: h, x: wa.x + Math.round((wa.width - w) / 2), y: wa.y + wa.height - h + 16, frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, focusable: false, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { sandbox: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  achWin.setAlwaysOnTop(true, 'screen-saver'); try { achWin.setContentProtection(true); } catch (e) {} achWin.setIgnoreMouseEvents(true);
  const foot = [o.game ? E(o.game) : '', +o.tot > 0 ? (+o.cur || 0) + ' de ' + (+o.tot) : '', p ? (p < 10 ? p.toFixed(1) : Math.round(p)) + ' % de jugadores' : ''].filter(Boolean).join(' · ');
  const pct = +o.tot > 0 ? Math.max(4, Math.min(100, Math.round(((+o.cur || 0) / (+o.tot)) * 100))) : 100;
  const arms = [0, 1, 2, 3, 4, 5].map((k) => `<g transform="rotate(${k * 60} 12 12)"><path pathLength="1" class="ar" style="animation:dr .5s ${(0.15 + k * 0.05).toFixed(2)}s ease-out forwards,ud .45s ${(5.85 + D + (5 - k) * 0.05).toFixed(2)}s ease-in forwards" d="M12 12V3.2M12 6.4 9.9 4.3M12 6.4l2.1-2.1M12 9.2 10.8 7.9M12 9.2l1.2-1.3"/></g>`).join('');
  const tw = Math.max(String(o.n || '').length * 8.8, String(o.d || '').length * 6.4, 200), W = Math.round(Math.max(360, Math.min(560, 83 + (img ? 56 : 0) + tw + 26))), L = (640 - W) / 2, H2 = W / 2, TX = Math.round(W / 2 - 34), TW = W - 83 - (img ? 56 : 0) - 26;
  const arms2 = pl ? [0, 1, 2, 3, 4, 5].map((k) => `<g transform="rotate(${k * 60 + 30} 12 12)"><path pathLength="1" class="ar" style="animation:dr .45s ${(0.95 + k * 0.05).toFixed(2)}s ease-out forwards,ud .4s ${(5.9 + D + (5 - k) * 0.04).toFixed(2)}s ease-in forwards" d="M12 12V6.6M12 8.6 10.9 7.5M12 8.6l1.1-1.1"/></g>`).join('') : '';
  const tips = pl ? [0, 1, 2, 3, 4, 5].map((k) => `<g transform="rotate(${k * 60} 12 12)"><circle cx="12" cy="2.7" r=".62" fill="#fff" stroke="none" class="tp" style="animation:tp .35s ${(0.75 + k * 0.05).toFixed(2)}s cubic-bezier(.22,1.4,.36,1) both,tpo .3s ${(5.9 + D + (5 - k) * 0.04).toFixed(2)}s ease forwards"/></g>`).join('') : '';
  const FL = pl ? [[26, 0, 2.3, 58, 14, 3], [40, 0, 2.7, 74, -16, 2.4], [18, 0, 3.1, 66, -10, 2], [48, 0, 3.4, 84, 18, 2.6], [32, 0, 3.8, 70, 8, 1.8], [22, 0, 4.2, 92, -20, 2.2], [44, 0, 4.7, 62, -8, 2.8]].map((f) => `<i class="fl" style="left:${f[0]}px;width:${f[5]}px;height:${f[5]}px;animation:fl 2.4s ${f[2]}s ease-out both;--dy:-${f[3]}px;--dx:${f[4]}px"></i>`).join('') : '';
  const trophy = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#cfeaff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" class="tz" style="animation-delay:1.45s" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path pathLength="1" class="tz" style="animation-delay:1.75s" d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><path pathLength="1" class="tz" style="animation-delay:2s" d="M12 14v4M8 20h8"/><path class="tz2" d="M12 6.2l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.8-1.4.8.3-1.5-1.1-1 1.5-.2z" fill="#cfeaff" stroke="none"/></svg>`;
  let sndSrc = ''; try { const sf = path.join(__dirname, 'audio', 'logros', pl ? 'platino.ogg' : 'logro.ogg'); if (fs.existsSync(sf)) sndSrc = 'data:audio/ogg;base64,' + fs.readFileSync(sf).toString('base64'); } catch (e) {}
  const SN = pl ? [[784, 0], [1047, .1], [1319, .2], [1568, .34], [2093, 1]] : [[880, 0], [1320, .1], [1760, .9]];
  const html0 = `<html><body style="margin:0;background:transparent;overflow:hidden;font-family:'Segoe UI Variable','Segoe UI',system-ui,sans-serif;-webkit-user-select:none"><style>:root{--W:420px}body:not(.go) *{animation-play-state:paused!important}
@keyframes bgx{from{opacity:1;left:340px;width:0}to{opacity:1;left:calc((680px - var(--W)) / 2);width:var(--W)}}
@keyframes bgc{from{opacity:1;left:calc((680px - var(--W)) / 2);width:var(--W)}to{opacity:1;left:340px;width:0}}
@keyframes ex{from{clip-path:inset(0 calc(var(--W) / 2) 0 calc(var(--W) / 2) round 14px)}to{clip-path:inset(0 0 0 0 round 14px)}}
@keyframes cl{from{clip-path:inset(0 0 0 0 round 14px)}to{clip-path:inset(0 calc(var(--W) / 2) 0 calc(var(--W) / 2) round 14px)}}
@keyframes bm{from{transform:translateX(calc(var(--W) / 2 - 34px))}to{transform:none}}@keyframes bb{from{transform:none}to{transform:translateX(calc(var(--W) / 2 - 34px))}}
@keyframes bi{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes ud{from{stroke-dashoffset:0}to{stroke-dashoffset:1}}
@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes dn{from{opacity:1;transform:none}to{opacity:0;transform:translateY(10px)}}@keyframes bo{to{opacity:0;transform:scale(.7)}}
@keyframes ic{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
.bg{position:absolute;bottom:30px;height:${PH}px;left:340px;width:0;border-radius:14px;background:linear-gradient(180deg,rgba(26,24,33,.98),rgba(14,13,19,.98));box-shadow:0 12px 28px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.08) inset,0 1px 0 rgba(255,255,255,.07) inset;opacity:0;animation:bgx 1s .7s cubic-bezier(.22,1,.36,1) forwards,bgc 1s ${5 + D}s cubic-bezier(.64,0,.78,0) forwards}
.p{position:absolute;left:calc((680px - var(--W)) / 2);bottom:30px;height:${PH}px;width:var(--W);display:flex;align-items:center;padding:0 22px 0 68px;box-sizing:border-box;color:#fff;overflow:hidden;animation:ex 1s .73s cubic-bezier(.22,1,.36,1) both,cl 1s ${5 + D}s cubic-bezier(.64,0,.78,0) forwards}
.bw{position:absolute;left:calc((680px - var(--W)) / 2);bottom:${30 + (PH - 68) / 2}px;width:68px;height:68px;animation:bm 1s .7s cubic-bezier(.22,1,.36,1) both,bb 1s ${5 + D}s cubic-bezier(.64,0,.78,0) forwards}
.b{position:relative;width:68px;height:68px;animation:bi .6s .1s cubic-bezier(.22,1,.36,1) both,bo .6s ${6.2 + D}s cubic-bezier(.64,0,.78,0) forwards}
.b svg.f{position:absolute;left:2px;top:2px;fill:none;stroke:${pl ? '#cfeaff' : '#fff'};stroke-width:1;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 5px rgba(0,0,0,.6))}.ar{stroke-dasharray:1;stroke-dashoffset:1}
.dv{width:1px;height:36px;background:rgba(255,255,255,.1);flex:none;margin-right:15px;animation:ic .6s 1.1s ease both,dn .45s ${4.64 + D}s cubic-bezier(.64,0,.78,0) forwards}.i{width:44px;height:44px;border-radius:10px;flex:none;margin-right:12px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.14);animation:ic .6s 1.15s cubic-bezier(.22,1,.36,1) both,dn .45s ${4.64 + D}s cubic-bezier(.64,0,.78,0) forwards}.i img{width:100%;height:100%;object-fit:cover;display:block}
.x{min-width:0;flex:0 1 auto}.x>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k{font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:${ACC};animation:up .6s 1.2s cubic-bezier(.22,1,.36,1) both,dn .45s ${4.56 + D}s cubic-bezier(.64,0,.78,0) forwards}
.n{font-size:${NF}px;font-weight:650;margin-top:2px;animation:up .6s 1.28s cubic-bezier(.22,1,.36,1) both,dn .45s ${4.48 + D}s cubic-bezier(.64,0,.78,0) forwards}
.d{font-size:12.5px;color:#aaa6b8;margin-top:2px;animation:up .6s 1.36s cubic-bezier(.22,1,.36,1) both,dn .45s ${4.4 + D}s cubic-bezier(.64,0,.78,0) forwards}
${pl ? `.i{background:rgba(159,216,255,.08);box-shadow:0 0 0 1px rgba(159,216,255,.4);display:grid;place-items:center}.tz{stroke-dasharray:1;stroke-dashoffset:1;animation:dr .55s ease-out forwards}.tz2{opacity:0;transform-box:fill-box;transform-origin:center;animation:tp .45s 2.45s cubic-bezier(.22,1.4,.36,1) forwards}@keyframes tp{from{opacity:0;transform:scale(0)}to{opacity:1;transform:none}}@keyframes tpo{to{opacity:0}}.tp{transform-box:fill-box;transform-origin:center}.fl{position:absolute;bottom:34px;border-radius:50%;background:#e6f4ff;opacity:0}@keyframes fl{0%{opacity:0;transform:translate(0,0)}20%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}@keyframes rt{to{transform:rotate(60deg)}}.b svg.f{animation:rt 2.6s 2.3s cubic-bezier(.45,0,.2,1) both}.tr{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.tr rect{fill:none;stroke:#9fd8ff;stroke-width:1.2;stroke-dasharray:1;stroke-dashoffset:1;x:.6px;y:.6px;width:calc(100% - 1.2px);height:calc(100% - 1.2px);rx:14px;animation:dr 1.6s 1.7s cubic-bezier(.45,0,.2,1) forwards,fo .7s 3.5s ease forwards}@keyframes fo{to{opacity:0}}` : ''}</style><script>(function(){try{var T=${JSON.stringify([String(o.n == null ? '' : o.n), String(o.d == null ? '' : o.d), (img || pl) ? 1 : 0]).replace(/</g, '\\u003c')},c=document.createElement('canvas').getContext('2d'),F="'Segoe UI Variable','Segoe UI',system-ui,sans-serif";c.font='650 ${NF}px '+F;var a=c.measureText(T[0]).width;c.font='12.5px '+F;var d=c.measureText(T[1]).width;var k=18*8.2+2;var w=Math.max(a,d,k)+4;var W=Math.round(Math.max(340,Math.min(620,68+1+15+(T[2]?56:0)+w+22)));document.documentElement.style.setProperty('--W',W+'px')}catch(e){}})()</script><div class="bg"></div><div class="p">${pl ? '<svg class="tr"><rect pathLength="1"/></svg>' : ''}<div class="dv"></div>${pl ? `<div class="i">${trophy}</div>` : img ? `<div class="i"><img src="${E(img)}"${fb ? ` data-f="${E(fb)}" onerror="this.onerror=null;this.src=this.dataset.f"` : ''}></div>` : ''}<div class="x"><div class="k">${pl ? 'Platino conseguido' : 'Logro desbloqueado'}</div><div class="n">${E(o.n)}</div><div class="d">${E(o.d)}</div></div></div><div class="bw"><div class="b"><svg class="f" viewBox="0 0 24 24" width="64" height="64">${arms}${arms2}${tips}</svg>${FL}</div></div>
${sndSrc ? `<audio id="au" preload="auto" src="${sndSrc}"></audio>` : ''}<script>${ACHGO}</script></body></html>`;
  /* La página espera quieta: arranca cuando la ventana ya está en pantalla y avisa (cambiando su título) cuando terminó.
     Con un juego abierto la ventana puede tardar segundos en aparecer; contar desde la creación cortaba el final. */
  const win = achWin; let end = false, started = false;
  const fin = () => { if (end) return; end = true; clearTimeout(guard); try { if (!win.isDestroyed()) win.destroy(); } catch (e) {} if (achWin === win) achWin = null; done(); };
  let guard = setTimeout(fin, 20000);
  const vol = Math.round(Math.min(1, achVol * 0.5) * 1000) / 1000;
  const go = () => { if (started || end) return; started = true; clearTimeout(guard); guard = setTimeout(fin, 20000); try { win.showInactive(); } catch (e) {} setTimeout(() => { if (!end && !win.isDestroyed()) win.webContents.executeJavaScript('achGo(' + vol + ')').catch(fin); }, 60); [0, 500, 1500, 3000].forEach((ms) => setTimeout(() => { try { if (!end && !win.isDestroyed()) { win.setAlwaysOnTop(true, 'screen-saver', 1); win.moveTop(); } } catch (e) {} }, ms)); /* algunos juegos sin bordes se ponen adelante de todo */ if (!o.re) setTimeout(() => { if (!end) achCheck(win, o, PH, h); }, 2500); };
  win.on('page-title-updated', (_e, t) => { if (t === 'fin') fin(); });
  win.on('closed', fin); win.webContents.on('render-process-gone', fin);
  win.once('ready-to-show', go); win.webContents.once('did-finish-load', () => setTimeout(go, 400));
  win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html0)).catch(fin);
}
const ACHGO = `function achGo(v){var A=document.getAnimations(),au=document.getElementById('au'),W=[],mx=8000;document.body.classList.add('go');A.forEach(function(a){try{var t=a.effect.getComputedTiming().endTime;if(t<30000){if(t>mx)mx=t;W.push(a.finished.catch(function(){}))}}catch(e){}});if(au&&v>0){au.volume=v;W.push(new Promise(function(r){au.onended=au.onerror=r;au.play().catch(r)}))}Promise.race([Promise.all(W),new Promise(function(r){setTimeout(r,mx+4000)})]).then(function(){setTimeout(function(){document.title='fin'},120)})}`;

/* Logros leídos de partidas de Ren'Py (ver renlogros.js): las imágenes salen de los archivos del propio juego o de Steam y quedan guardadas */
const RLI = {}, RLB = {};
async function rlogImgs(F, dir, exe) {
  if (RLI[F.f]) return RLI[F.f];
  const R = require('./renlogros.js'), f = path.join(dir, F.f.replace(/^f/, 'i')); try { return (RLI[F.f] = R.unpack(fs.readFileSync(f))); } catch (e) {}
  if (Date.now() - (RLB[F.f] || 0) < 6e5) return {}; RLB[F.f] = Date.now(); const o = {};
  if (F.rpa) { try { const r = R.rpaRead(fs, path.join(path.dirname(exe), 'game', path.basename(F.rpa)), [...new Set(F.l.map((d) => d[3]).filter(Boolean))]); for (const k in r) o[k] = 'data:image/' + (/\.webp$/i.test(k) ? 'webp' : /\.jpe?g$/i.test(k) ? 'jpeg' : 'png') + ';base64,' + r[k].toString('base64'); } catch (e) {} }
  if (F.steam) { try { const r = await jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + (+F.steam) + '&language=english', { timeout: 12000 }); for (const a of (r.json && r.json.response && r.json.response.achievements) || []) if (a && a.internal_name && /^[\w.-]+$/.test(a.icon || '')) o['#' + a.internal_name] = 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + (+F.steam) + '/' + a.icon; } catch (e) {} }
  if (Object.keys(o).length) { RLI[F.f] = o; try { fs.writeFileSync(f, R.pack(o)); } catch (e) {} }
  return o;
}
let rlQ = Promise.resolve();
function rlog(exe) {
  const run = async () => {
    const R = require('./renlogros.js'), dir = path.join(app.getPath('userData'), 'logros-r'), r = await R.sync(fs, path, dir, exe, path.join(app.getPath('appData'), 'RenPy')); if (!r) return { ok: false };
    const I = await rlogImgs(r.F, dir, exe); return { ok: true, w: r.w, list: r.list.map((a) => ({ id: a.id, n: a.n, d: a.d, u: a.u, t: a.t, pr: a.pr, h: a.h, x: a.x, ic: I[a.im] || I['#' + a.id] || '@' })) };
  };
  return (rlQ = rlQ.then(run, run));
}
/* Vigilante de logros: mientras se juega, detecta desbloqueos nuevos (Steam, Epic, Xbox, exes con logros) y avisa con el toast de WINTER */
const achWB = {};
const achSlow = (k) => k === 'xb' || k === 'ep' || k === 'gog' || k === 'ra';
async function achWatch(g, last) {
  if (!g || !g.id || !g.k) return { ok: false };
  achSetVol(g.vol);
  const W = achWB[g.id] || (achWB[g.id] = { ids: null, t: 0, t0: Date.now() }), slow = achSlow(g.k);
  if (!last) { W.end = 0; W.g = g; if (Date.now() - W.t < (g.k === 'ra' ? 45000 : slow ? 90000 : 4000)) return { ok: true, n: 0 }; }
  W.t = Date.now();
  const old = achLoad().g[g.id];
  await achSync([Object.assign({}, g, { force: slow ? 1 : 0 })]);
  const e = achLoad().g[g.id], N = require('./achnew.js').fresh(W, e, old, Date.now());
  for (const x of N) {
    const a = x.a;
    achToast({ n: a.n || 'Logro', d: a.d || '', img: a.ic === '@' ? g.ico || '' : a.ic || '', fb: a.fb === '@' ? g.ico || '' : a.fb || '', p: a.p, game: g.nm || '', cur: x.cur, tot: x.tot });
    if (x.all) achToast({ n: g.nm || 'Juego', d: 'Todos los logros desbloqueados', game: g.nm || '', cur: x.cur, tot: x.tot, plat: true });
  }
  return { ok: true, n: N.length, sum: N.length ? { [g.id]: achSum(e) } : null };
}
/* al cerrar el juego se revisa dos veces más: muchos guardan recién al salir, y Xbox, Epic, GOG y RetroAchievements tardan en publicarlo */
function achWatchEnd(id) {
  const W = achWB[id]; if (!W) return; if (!W.g || !W.ids) { delete achWB[id]; return; }
  const n = W.end = Date.now(), T = achSlow(W.g.k) ? [8000, 60000] : [3000, 11000];
  T.forEach((ms, i) => setTimeout(async () => { if (achWB[id] !== W || W.end !== n) return; try { await achWatch(W.g, 1); } catch (e) {} if (i === T.length - 1 && achWB[id] === W && W.end === n) delete achWB[id]; }, ms));
}

let ftWin = null;
function friendToast(o) {
  try {
    o = o || {};
    /* una llamada entrante queda a la vista mientras suena (hasta 45 s), no solo 5 s */
    const dur = Math.max(5000, Math.min(45000, +o.ms || 5000));
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ac = /^(#[0-9a-f]{3,8}|rgb\([\d\s,.]+\))$/i.test(o.ac || '') ? o.ac : '#7c5cff';
    const pic = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o.pic || '') && o.pic.length < 120000 ? o.pic : '';
    if (ftWin && !ftWin.isDestroyed()) ftWin.destroy();
    const d = screen.getPrimaryDisplay(), w = 412, h = 152, wa = d.workArea;
    ftWin = new BrowserWindow({ width: w, height: h, x: wa.x + wa.width - w + 14, y: wa.y + wa.height - h + 14, frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, focusable: false, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { sandbox: true } });
    ftWin.setAlwaysOnTop(true, 'screen-saver'); try { ftWin.setContentProtection(true); } catch (e) {}
    const ini = E(String(o.n || '?').trim().charAt(0).toUpperCase());
    const html = `<html><head><title>x</title></head><body style="margin:0;background:transparent;overflow:hidden;font-family:'Segoe UI',system-ui,sans-serif;-webkit-user-select:none"><style>
@keyframes i{from{opacity:0;transform:translateX(46px)}to{opacity:1;transform:none}}@keyframes o{to{opacity:0;transform:translateX(36px)}}@keyframes p{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.t{position:absolute;left:30px;top:30px;right:30px;bottom:30px;display:flex;align-items:center;gap:13px;padding:0 16px 0 18px;border-radius:12px;background:rgba(19,16,32,.97);border:1px solid rgba(255,255,255,.09);box-shadow:0 8px 18px rgba(0,0,0,.55);color:#fff;overflow:hidden;cursor:pointer;animation:i .38s cubic-bezier(.2,.8,.2,1) both}
.t.o{animation:o .3s ease both}.t:hover{background:rgba(27,23,45,.98)}
.t:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:${ac}}
.t:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:${ac};opacity:.55;transform-origin:left;animation:p ${dur / 1000}s linear forwards}
.a{width:46px;height:46px;border-radius:50%;flex:none;background:linear-gradient(135deg,${ac},#4b3fd1);display:grid;place-items:center;font-weight:700;font-size:19px;overflow:hidden}.a img{width:100%;height:100%;object-fit:cover}
.x{min-width:0;flex:1}.k{font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:${ac};filter:brightness(1.35)}
.n{font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.b{font-size:12.5px;color:#b6b2cc;margin-top:2px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
</style><div class="t" id="t" onclick="document.title='click'"><div class="a">${pic ? `<img src="${pic}">` : ini}</div><div class="x"><div class="k">${E(o.k || 'Mensaje')}</div><div class="n">${E(o.n || 'Amigo')}</div><div class="b">${E(o.b || '')}</div></div></div><script>setTimeout(function(){document.getElementById('t').classList.add('o')},${dur - 300})</script></body></html>`;
    ftWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    ftWin.webContents.on('page-title-updated', (_e, t) => {
      if (t === 'click') { try { showWin(); } catch (e) {} send({ type: 'friend-open', c: String(o.c || '') }); try { ftWin.destroy(); } catch (e) {} }
    });
    ftWin.once('ready-to-show', () => { try { ftWin.showInactive(); } catch (e) {} });
    setTimeout(() => { try { if (ftWin && !ftWin.isDestroyed()) ftWin.destroy(); } catch (e) {} }, dur + 200);
  } catch (e) {}
}
function shotToast(thumbPng, text, kind, sub2) {
  try {
    if (toastWin && !toastWin.isDestroyed()) toastWin.destroy();
    kind = kind || 'shot';
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const d = screen.getPrimaryDisplay(), w = 410, h = 160, dur = kind === 'rec' ? 3200 : 3600;
    toastWin = new BrowserWindow({ width: w, height: h, x: d.workArea.x + d.workArea.width - w + 16, y: d.workArea.y - 16, frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, focusable: false, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { sandbox: true } });
    toastWin.setAlwaysOnTop(true, 'screen-saver'); try { toastWin.setContentProtection(true); } catch (e) {} toastWin.setIgnoreMouseEvents(true);
    const C = { shot: '#8ec5ff', clip: '#c4a4ff', rec: '#ff5d6c', err: '#ffb454', dl: '#4ade80' }[kind] || '#8ec5ff';
    const T = { shot: 'Captura', clip: 'Clip', rec: 'Grabando', err: 'Aviso', dl: 'Descarga' }[kind] || 'Captura';
    const I = {
      shot: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
      clip: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>',
      rec: '<circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="9"/>',
      err: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
      dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'
    }[kind] || '';
    const img = thumbPng ? `<div class="th"><img src="data:image/jpeg;base64,${thumbPng.toString('base64')}">${kind === 'clip' ? '<i></i>' : ''}</div>` : '';
    const sub = { shot: 'En la carpeta de este juego', clip: 'Listo en tu launcher', rec: 'Los próximos 10 segundos', err: 'Probá de nuevo' }[kind] || '';
    const html = `<html><body style="margin:0;background:transparent;overflow:hidden;font-family:'Segoe UI Variable','Segoe UI',system-ui,sans-serif"><style>
@keyframes i{0%{opacity:0;transform:translateX(40px) scale(.94)}60%{opacity:1;transform:translateX(-4px) scale(1.01)}100%{opacity:1;transform:none}}@keyframes o{to{opacity:0;transform:translateX(50px)}}@keyframes sh{from{transform:translateX(-130%) skewX(-18deg)}to{transform:translateX(480%) skewX(-18deg)}}@keyframes pr{from{transform:scaleX(1)}to{transform:scaleX(0)}}@keyframes pu{0%,100%{box-shadow:0 0 0 0 ${C}88}50%{box-shadow:0 0 0 6px ${C}00}}
.t{position:absolute;left:30px;top:30px;right:30px;bottom:30px;display:flex;align-items:center;gap:13px;padding:0 16px 0 12px;border-radius:22px;background:linear-gradient(160deg,rgba(34,34,40,.97),rgba(13,13,17,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 18px rgba(0,0,0,.5),0 0 18px ${C}30,inset 0 1.5px 0 rgba(255,255,255,.2);color:#fff;overflow:hidden;animation:i .5s cubic-bezier(.2,.9,.25,1.1) both}
.t.o{animation:o .32s ease both}.t:before{content:"";position:absolute;top:0;bottom:0;width:30%;left:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.14),transparent);animation:sh 1.3s .45s ease-out both}
.t:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,${C},#fff8);transform-origin:left;animation:pr ${dur / 1000}s linear forwards}
.b{width:46px;height:46px;border-radius:15px;flex:none;display:grid;place-items:center;color:${C};background:linear-gradient(145deg,${C}33,${C}0d);border:1px solid ${C}55;${kind === 'rec' ? 'border-radius:50%;animation:pu 1.2s ease-in-out infinite;' : ''}}
.th{position:relative;flex:none}.th img{height:60px;border-radius:12px;display:block;box-shadow:0 0 0 1px rgba(255,255,255,.2),0 6px 16px rgba(0,0,0,.5)}.th i{position:absolute;inset:0;margin:auto;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.55);border:2px solid #fff}.th i:before{content:"";position:absolute;left:9px;top:5px;border-left:8px solid #fff;border-top:5px solid transparent;border-bottom:5px solid transparent}
.x{min-width:0;flex:1}.k{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:${C}}.n{font-size:15.5px;font-weight:700;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.s{font-size:11.5px;color:#a9a9b3;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style><div class="t" id="t"><div class="b"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I}</svg></div>${img}<div class="x"><div class="k">WINTER · ${T}</div><div class="n">${E(text)}</div><div class="s">${E(sub2 || sub)}</div></div></div>
<script>setTimeout(function(){document.getElementById('t').classList.add('o')},${dur - 350});</script></body></html>`;
    toastWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    toastWin.once('ready-to-show', () => { try { toastWin.showInactive(); } catch (e) {} });
    setTimeout(() => { try { if (toastWin && !toastWin.isDestroyed()) toastWin.destroy(); } catch (e) {} }, dur);
  } catch (e) {}
}
let scrPickId = null, scrPickAudio = false;
// ---------- Ayudante de Windows (volumen por programa y control remoto) ----------
const WH_PS = `$ErrorActionPreference = 'SilentlyContinue'
$cs = @'
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorCom { }
[ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator { void EnumAudioEndpoints(int f, int s, out IntPtr d); void GetDefaultAudioEndpoint(int f, int r, out IMMDevice d); }
[ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice { void Activate(ref Guid iid, int ctx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
[ComImport, Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionManager2 { void GetAudioSessionControl(IntPtr a, int b, out IntPtr c); void GetSimpleAudioVolume(IntPtr a, int b, out IntPtr c); void GetSessionEnumerator(out IAudioSessionEnumerator e); }
[ComImport, Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionEnumerator { void GetCount(out int n); void GetSession(int i, out IAudioSessionControl2 s); }
[ComImport, Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionControl2 {
  void GetState(out int s); void GetDisplayName(out IntPtr n); void SetDisplayName(IntPtr n, ref Guid c); void GetIconPath(out IntPtr p); void SetIconPath(IntPtr p, ref Guid c);
  void GetGroupingParam(out Guid g); void SetGroupingParam(ref Guid g, ref Guid c); void RegisterAudioSessionNotification(IntPtr n); void UnregisterAudioSessionNotification(IntPtr n);
  void GetSessionIdentifier(out IntPtr i); void GetSessionInstanceIdentifier(out IntPtr i); void GetProcessId(out uint pid); void IsSystemSoundsSession(); void SetDuckingPreference(bool b);
}
[ComImport, Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ISimpleAudioVolume { void SetMasterVolume(float v, ref Guid c); void GetMasterVolume(out float v); void SetMute(bool m, ref Guid c); void GetMute(out bool m); }

public static class WH {
  [StructLayout(LayoutKind.Sequential)] struct MOUSEINPUT { public int dx, dy; public uint mouseData, dwFlags, time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Sequential)] struct KEYBDINPUT { public ushort wVk, wScan; public uint dwFlags, time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Explicit)] struct INPUTU { [FieldOffset(0)] public MOUSEINPUT mi; [FieldOffset(0)] public KEYBDINPUT ki; }
  [StructLayout(LayoutKind.Sequential)] struct INPUT { public uint type; public INPUTU u; }
  [DllImport("user32.dll")] static extern uint SendInput(uint n, INPUT[] p, int size);
  [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] static extern uint MapVirtualKey(uint c, uint t);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint a, bool b, uint pid);
  [DllImport("kernel32.dll")] static extern bool QueryFullProcessImageName(IntPtr h, int f, StringBuilder s, ref int n);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);

  static Dictionary<uint, float> orig = new Dictionary<uint, float>();
  static HashSet<int> down = new HashSet<int>();
  static HashSet<int> btn = new HashSet<int>();

  [DllImport("psapi.dll")] static extern bool EmptyWorkingSet(IntPtr h);
  static System.Threading.Timer trimT;
  /* el ayudante queda abierto toda la llamada: cada minuto devuelve la memoria que no usa */
  public static void Init() { try { SetProcessDPIAware(); } catch (Exception) { } try { trimT = new System.Threading.Timer(_ => { try { GC.Collect(); EmptyWorkingSet(Process.GetCurrentProcess().Handle); } catch (Exception) { } }, null, 15000, 60000); } catch (Exception) { } }

  static string PathOf(uint pid) {
    IntPtr h = OpenProcess(0x1000, false, pid);
    if (h == IntPtr.Zero) return null;
    try { StringBuilder sb = new StringBuilder(1024); int n = 1024; if (QueryFullProcessImageName(h, 0, sb, ref n)) return sb.ToString().ToLowerInvariant(); } finally { CloseHandle(h); }
    return null;
  }

  public static void Duck(float f, string[] pre) {
    IMMDeviceEnumerator en = (IMMDeviceEnumerator)(new MMDeviceEnumeratorCom());
    IMMDevice dev; en.GetDefaultAudioEndpoint(0, 1, out dev);
    Guid iid = typeof(IAudioSessionManager2).GUID; object o; dev.Activate(ref iid, 23, IntPtr.Zero, out o);
    IAudioSessionManager2 mgr = (IAudioSessionManager2)o; IAudioSessionEnumerator se; mgr.GetSessionEnumerator(out se);
    int n; se.GetCount(out n);
    for (int i = 0; i < n; i++) {
      try {
        IAudioSessionControl2 c; se.GetSession(i, out c);
        uint pid; c.GetProcessId(out pid); if (pid == 0) continue;
        string p = PathOf(pid); if (p == null) continue;
        bool ok = false;
        if (pre == null) { ok = orig.ContainsKey(pid); }
        else { foreach (string x in pre) { if (x.Length > 0 && p.StartsWith(x)) { ok = true; break; } } }
        if (!ok) continue;
        ISimpleAudioVolume sv = (ISimpleAudioVolume)c; float cur; sv.GetMasterVolume(out cur);
        Guid g = Guid.Empty;
        if (f >= 0.999f) { if (orig.ContainsKey(pid)) { sv.SetMasterVolume(orig[pid], ref g); orig.Remove(pid); } }
        else { if (!orig.ContainsKey(pid)) orig[pid] = cur; sv.SetMasterVolume(orig[pid] * f, ref g); }
      } catch (Exception) { }
    }
  }

  public static void Restore() {
    try { Duck(1f, null); } catch (Exception) { }
    orig.Clear();
  }

  static void Send(INPUT i) { INPUT[] a = new INPUT[1]; a[0] = i; SendInput(1, a, Marshal.SizeOf(typeof(INPUT))); }
  public static void Move(int x, int y) { SetCursorPos(x, y); }
  public static void Btn(int b, bool d) {
    uint f = b == 0 ? (d ? 2u : 4u) : (b == 2 ? (d ? 8u : 16u) : (d ? 32u : 64u));
    INPUT i = new INPUT(); i.type = 0; i.u.mi.dwFlags = f; Send(i);
    if (d) btn.Add(b); else btn.Remove(b);
  }
  public static void Wheel(int dl) { INPUT i = new INPUT(); i.type = 0; i.u.mi.mouseData = (uint)dl; i.u.mi.dwFlags = 0x800; Send(i); }
  public static void Key(int vk, bool d, bool ext) {
    uint sc = MapVirtualKey((uint)vk, 0);
    INPUT i = new INPUT(); i.type = 1; i.u.ki.wVk = 0; i.u.ki.wScan = (ushort)sc;
    i.u.ki.dwFlags = 8u | (d ? 0u : 2u) | (ext ? 1u : 0u); Send(i);
    if (d) down.Add(vk | (ext ? 0x10000 : 0)); else down.Remove(vk | (ext ? 0x10000 : 0));
  }
  public static void ReleaseAll() {
    foreach (int k in new List<int>(down)) { Key(k & 0xFFFF, false, (k & 0x10000) != 0); }
    foreach (int b in new List<int>(btn)) { Btn(b, false); }
  }

  public static void Cmd(string l) {
    string[] p = l.Split(new char[] { ' ' }, 3);
    switch (p[0]) {
      case "d": Duck(float.Parse(p[1], System.Globalization.CultureInfo.InvariantCulture), p.Length > 2 ? p[2].Split('|') : new string[0]); break;
      case "u": Restore(); break;
      case "m": { string[] q = (p[1] + " " + (p.Length > 2 ? p[2] : "")).Split(' '); Move(int.Parse(q[0]), int.Parse(q[1])); break; }
      case "b": { string[] q = (p[1] + " " + (p.Length > 2 ? p[2] : "")).Split(' '); Btn(int.Parse(q[0]), q[1] == "1"); break; }
      case "w": Wheel(int.Parse(p[1])); break;
      case "k": { string[] q = (p[1] + " " + (p.Length > 2 ? p[2] : "")).Split(' '); Key(int.Parse(q[0]), q[1] == "1", q.Length > 2 && q[2] == "1"); break; }
      case "x": ReleaseAll(); break;
    }
  }
}
'@
try { Add-Type -TypeDefinition $cs -ErrorAction Stop } catch { try { ($_ | Out-String) | Out-File (Join-Path $env:TEMP 'winteer_wh.log') } catch { } ; exit }
[WH]::Init()
while (($l = [Console]::In.ReadLine()) -ne $null) { try { [WH]::Cmd($l) } catch { } }
[WH]::Restore()
`;
let whp = null;
function whSend(l) {
  if (process.platform !== 'win32') return false;
  try {
    if (!whp) {
      const f = path.join(os.tmpdir(), 'winteer_wh.ps1');
      fs.writeFileSync(f, WH_PS, 'utf8');
      whp = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', f], { windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] });
      whp.on('exit', () => { whp = null; }); whp.on('error', () => { whp = null; });
      whp.stdin.on('error', () => {});
    }
    if (whp && whp.stdin.writable) { whp.stdin.write(l + '\n'); return true; }
  } catch (e) { whp = null; }
  return false;
}
function whStop() { try { if (whp) { whp.stdin.write('x\n'); whp.stdin.write('u\n'); const p = whp; whp = null; setTimeout(() => { try { p.stdin.end(); } catch (e) {} }, 400); setTimeout(() => { try { p.kill(); } catch (e) {} }, 2500); } } catch (e) { whp = null; } }
function duckPrefixes() {
  const a = [];
  for (const t of track.values()) {
    if (!t.started) continue;
    if (t.exe) a.push(String(t.exe).toLowerCase());
    if (t.edir) a.push(String(t.edir).toLowerCase());
    for (const d of (t.dirs || [])) a.push(String(d).toLowerCase());
  }
  return a.map(x => x.replace(/\//g, '\\')).filter(x => x.length > 3 && !/\|/.test(x));
}
// teclas globales de la llamada
let clkReg = { mute: '', end: '', kill: '' };
function clkSet(o) {
  const want = { mute: '', end: '', kill: '' };
  if (o && o.on) { want.mute = String(o.mute || ''); want.end = String(o.end || ''); want.kill = String(o.kill || ''); }
  const res = {};
  for (const k of ['mute', 'end', 'kill']) {
    if (clkReg[k] && clkReg[k] !== want[k]) { try { globalShortcut.unregister(clkReg[k]); } catch (e) {} clkReg[k] = ''; }
    if (want[k] && !clkReg[k]) {
      let ok = false;
      try { ok = globalShortcut.register(want[k], () => send({ type: 'clkey', k })); } catch (e) {}
      if (ok) clkReg[k] = want[k];
      res[k] = ok;
    } else res[k] = !want[k] || !!clkReg[k];
  }
  return res;
}
// control remoto (mouse y teclado) de la pantalla compartida
let scrShare = null, rcOn = false;
function rcPoint(nx, ny) {
  let d = null;
  try { const all = screen.getAllDisplays(); if (scrShare && scrShare.disp) d = all.find(x => String(x.id) === String(scrShare.disp)); if (!d) d = screen.getPrimaryDisplay(); } catch (e) { return null; }
  const b = d.bounds, x = Math.round(b.x + Math.min(1, Math.max(0, nx)) * (b.width - 1)), y = Math.round(b.y + Math.min(1, Math.max(0, ny)) * (b.height - 1));
  try { return screen.dipToScreenPoint({ x, y }); } catch (e) { return { x, y }; }
}
function rcIn(m) {
  if (!rcOn || !m || process.platform !== 'win32') return;
  if (m.t === 'm') { const p = rcPoint(+m.x, +m.y); if (p) whSend('m ' + p.x + ' ' + p.y); }
  else if (m.t === 'x') whSend('x');
  else if (m.t === 'b') { const b = m.b === 2 ? 2 : m.b === 1 ? 1 : 0; whSend('b ' + b + ' ' + (m.d ? 1 : 0)); }
  else if (m.t === 'w') { const d = Math.max(-1200, Math.min(1200, Math.round(+m.d || 0))); if (d) whSend('w ' + d); }
  else if (m.t === 'k') { const vk = (+m.vk) | 0; if (vk > 0 && vk < 255 && vk !== 0x5B && vk !== 0x5C && vk !== 0x5D) whSend('k ' + vk + ' ' + (m.d ? 1 : 0) + ' ' + (m.e ? 1 : 0)); }
}

async function takeShot() {
  if (shotBusy) return; shotBusy = true;
  try {
    const cur = curNonSteam() || { id: 'otros' }; /* sin juego detectado igual se guarda (carpeta «otros») */
    const d = screen.getPrimaryDisplay(), sf = d.scaleFactor || 1, size = { width: Math.round(d.size.width * sf), height: Math.round(d.size.height * sf) };
    if (size.width < 1920) { const k = 1920 / size.width; size.width = 1920; size.height = Math.round(size.height * k); }
    const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: size });
    const s = srcs.find(x => String(x.display_id) === String(d.id)) || srcs[0];
    if (!s || s.thumbnail.isEmpty()) { shotToast(null, 'No se pudo capturar la pantalla', 'err'); return; }
    const dir = path.join(SHOTS, String(cur.id).replace(/[^\w.-]/g, '_')); fs.mkdirSync(dir, { recursive: true });
    const stamp = uniqStamp(dir, new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), '.png'), file = path.join(dir, stamp + '.png'), tfile = path.join(dir, stamp + '.t.jpg');
    const th = s.thumbnail.resize({ width: 640, quality: 'good' }).toJPEG(80);
    shotToast(th, 'Captura guardada', 'shot');
    await Promise.all([fs.promises.writeFile(tfile, th), fs.promises.writeFile(file, s.thumbnail.toPNG())]);
    send({ type: 'shot', id: cur.id, file: pathToFileURL(file).href, thumb: pathToFileURL(tfile).href });
  } catch (e) { shotToast(null, 'No se pudo guardar la captura', 'err'); } finally { shotBusy = false; }
}
/* tamaño de un archivo sin cortar el recorrido si justo se borró o está bloqueado */
function szOf(p, d) { try { return fs.statSync(p).size; } catch (e) { return d === undefined ? 0 : d; } }
/* la galería pide la lista sin trabar WINTER: con cientos de capturas la versión de una sola pasada congelaba la ventana un momento */
let BORR = null; const borr = () => BORR || (BORR = require('./clips.js').borrador(fs, path.join(app.getPath('userData'), 'borrar.json')));
async function listShotsA(id) {
  const dir = path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_')), out = [];
  let ls = []; try { ls = await fs.promises.readdir(dir); } catch (e) { return out; }
  ls = ls.filter((f) => (/^c[\d-T]+\.(webm|mp4)$/.test(f) || /^[\d-T]+\.(jpg|png)$/.test(f)) && !borr().has(path.join(dir, f)));
  for (let k = 0; k < ls.length; k += 64) {
    const part = await Promise.all(ls.slice(k, k + 64).map((f) => fs.promises.stat(path.join(dir, f)).then((s) => [f, s.mtimeMs], () => null)));
    for (const x of part) { if (!x) continue; const [f, t] = x, clip = /^c[\d-T]+\.(webm|mp4)$/.test(f); const o = { n: f, file: pathToFileURL(path.join(dir, f)).href, thumb: pathToFileURL(path.join(dir, f.replace(/\.(webm|mp4|jpg|png)$/, '.t.jpg'))).href, t }; if (clip) o.clip = true; out.push(o); }
  }
  return out.sort((a, b) => b.t - a.t);
}
function listShots(id) {
  const dir = path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_')), out = [];
  /* se lee la carpeta una vez y cada archivo por separado: si uno se borra o está bloqueado en ese momento, el resto se sigue mostrando */
  let ls = []; try { ls = fs.readdirSync(dir); } catch (e) { return out; }
  for (const f of ls) {
    const clip = /^c[\d-T]+\.(webm|mp4)$/.test(f); if (!clip && !/^[\d-T]+\.(jpg|png)$/.test(f) || borr().has(path.join(dir, f))) continue;
    let t = 0; try { t = fs.statSync(path.join(dir, f)).mtimeMs; } catch (e) { continue; }
    const o = { n: f, file: pathToFileURL(path.join(dir, f)).href, thumb: pathToFileURL(path.join(dir, f.replace(/\.(webm|mp4|jpg|png)$/, '.t.jpg'))).href, t };
    if (clip) o.clip = true; out.push(o);
  }
  return out.sort((a, b) => b.t - a.t);
}

/* puntaje visual de capturas y clips (para sugerir las mejores): contraste, detalle, color y exposicion */
const SHSC = new Map();
function shotScores(id) {
  const dir = path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_')), out = {};
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => /^c?[\d-T]+\.(jpg|png|webm|mp4)$/.test(f)); } catch (e) { return out; }
  for (const f of files) {
    const tp = path.join(dir, f.replace(/\.(jpg|png|webm|mp4)$/, '.t.jpg'));
    let mt = 0; try { mt = fs.statSync(tp).mtimeMs; } catch (e) { continue; }
    const ck = tp + '|' + mt;
    if (SHSC.has(ck)) { out[f] = SHSC.get(ck); continue; }
    let sc = -1;
    try {
      const img = nativeImage.createFromPath(tp);
      if (!img.isEmpty()) {
        const r = img.resize({ width: 48, quality: 'good' }), sz = r.getSize(), bm = r.toBitmap(), w = sz.width, h = sz.height;
        const L = new Float32Array(w * h); let sum = 0, col = 0;
        for (let i = 0; i < w * h; i++) {
          const b = bm[i * 4], g = bm[i * 4 + 1], rr = bm[i * 4 + 2];
          L[i] = 0.299 * rr + 0.587 * g + 0.114 * b; sum += L[i]; col += Math.abs(rr - g) + Math.abs(g - b);
        }
        const n = w * h, mean = sum / n; let v = 0, ed = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x; v += (L[i] - mean) * (L[i] - mean);
          if (x + 1 < w) ed += Math.abs(L[i] - L[i + 1]);
          if (y + 1 < h) ed += Math.abs(L[i] - L[i + w]);
        }
        const sd = Math.sqrt(v / n), edge = ed / (2 * n), colr = col / n;
        let s = 100 * (0.35 * Math.min(1, edge / 14) + 0.25 * Math.min(1, sd / 55) + 0.2 * Math.min(1, colr / 40) + 0.2 * (1 - Math.min(1, Math.abs(mean - 105) / 105)));
        if (mean < 22 || sd < 9) s *= 0.3;
        sc = Math.round(s);
      }
    } catch (e) {}
    SHSC.set(ck, sc); out[f] = sc;
  }
  return out;
}

/* pasa las capturas y clips de una entrada a otra (vincular con la tienda) */
function shotsMerge(from, to) {
  const dir = id => path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_'));
  const a = dir(from), b = dir(to);
  if (a === b || !fs.existsSync(a)) return { ok: true, n: 0 };
  fs.mkdirSync(b, { recursive: true });
  let n = 0;
  for (const f of fs.readdirSync(a)) {
    const t = path.join(b, f);
    if (fs.existsSync(t)) continue;
    try { fs.renameSync(path.join(a, f), t); n++; } catch (e) { try { fs.copyFileSync(path.join(a, f), t); fs.unlinkSync(path.join(a, f)); n++; } catch (e2) {} }
  }
  try { fs.rmdirSync(a); } catch (e) {}
  return { ok: true, n };
}

const track = new Map();

/* ---------- gestor de mods: Project Zomboid ---------- */
const PZ_HOME = () => path.join(app.getPath('home'), 'Zomboid');
function pzInfo(txt) { const o = {}; for (const l of String(txt).split(/\r?\n/)) { const x = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(l); if (x) { const k = x[1].toLowerCase(); if (!(k in o)) o[k] = x[2].trim(); } } return o; }
function pzModAt(dir, wid, local) {
  const cands = [path.join(dir, 'common')];
  try { for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && /^\d/.test(e.name)) cands.push(path.join(dir, e.name)); } catch (e) {}
  cands.sort((a, b) => (b.endsWith('common') ? 1 : 0) - (a.endsWith('common') ? 1 : 0)); cands.push(dir);
  for (const d of cands) {
    const f = path.join(d, 'mod.info'); if (!fs.existsSync(f)) continue;
    try {
      const o = pzInfo(fs.readFileSync(f, 'utf8')); if (!o.id) continue;
      let poster = ''; const pn = o.poster || 'poster.png';
      for (const b of [d, dir]) { const pp = path.join(b, pn); if (fs.existsSync(pp)) { poster = pathToFileURL(pp).href; break; } }
      return { id: o.id, name: o.name || o.id, author: o.author || '', ver: o.modversion || '', wid: wid || '', local: !!local, poster, desc: String(o.description || '').slice(0, 240), req: String(o.require || '').split(',').map((s) => s.trim().replace(/^\\/, '')).filter(Boolean) };
    } catch (e) {}
  }
  return null;
}
function pzActive() {
  try {
    const t = fs.readFileSync(path.join(PZ_HOME(), 'mods', 'default.txt'), 'utf8');
    const b = /mods\s*\{([\s\S]*?)\}/.exec(t); if (!b) return [];
    return [...b[1].matchAll(/^\s*mod\s*=\s*([^,\r\n]+?)\s*,?\s*$/gm)].map((x) => x[1].trim());
  } catch (e) { return null; }
}
function pzScan(steamDir) {
  const mods = [], seen = new Set();
  const push = (x) => { if (x && !seen.has(x.id)) { seen.add(x.id); mods.push(x); } };
  for (const lib of steamLibs(steamDir)) {
    const base = path.join(lib, 'steamapps', 'workshop', 'content', '108600');
    let ws = []; try { ws = fs.readdirSync(base); } catch (e) { continue; }
    for (const w of ws) { const md = path.join(base, w, 'mods'); let ns = []; try { ns = fs.readdirSync(md); } catch (e) { continue; } for (const n of ns) push(pzModAt(path.join(md, n), w, false)); }
  }
  const lm = path.join(PZ_HOME(), 'mods'); let ln = []; try { ln = fs.readdirSync(lm); } catch (e) {}
  for (const n of ln) { if (n.toLowerCase() === 'examplemod') continue; try { if (fs.statSync(path.join(lm, n)).isDirectory()) push(pzModAt(path.join(lm, n), '', true)); } catch (e) {} }
  mods.sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, mods, active: pzActive(), home: fs.existsSync(PZ_HOME()) };
}
async function pzApply(ids, steamDir) {
  try {
    const procs = await listProcs(); if (procs.some((p) => /projectzomboid/.test(p))) return { ok: false, err: 'run' };
    ids = [...new Set((ids || []).map((s) => String(s).trim()).filter((s) => /^[\w.\-]+$/.test(s)))];
    const f = path.join(PZ_HOME(), 'mods', 'default.txt'); fs.mkdirSync(path.dirname(f), { recursive: true });
    let old = ''; try { old = fs.readFileSync(f, 'utf8'); } catch (e) {}
    const cur = pzActive() || [], idx = new Map(cur.map((x, i) => [x, i]));
    const info = new Map(pzScan(steamDir).mods.map((x) => [x.id, x]));
    const sel = new Set(ids);
    let ord = ids.slice().sort((a, b) => (idx.has(a) ? idx.get(a) : 1e6 + ids.indexOf(a)) - (idx.has(b) ? idx.get(b) : 1e6 + ids.indexOf(b)));
    const out = [], st = new Set(), visit = (id) => { if (st.has(id)) return; st.add(id); const x = info.get(id); if (x) for (const r of x.req) if (sel.has(r)) visit(r); out.push(id); };
    ord.forEach(visit);
    const body = '\r\n' + out.map((i) => '    mod = ' + i + ',').join('\r\n') + '\r\n';
    let text;
    if (/mods\s*\{[\s\S]*?\}/.test(old)) text = old.replace(/(mods\s*\{)[\s\S]*?(\})/, (_m, a, b) => a + body + b);
    else text = 'VERSION = 1,\r\n\r\nmods\r\n{' + body + '}\r\n\r\nmaps\r\n{\r\n}\r\n';
    if (old) { try { fs.writeFileSync(f + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), old); } catch (e) {} }
    const tmp = f + '.wt-tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, f);
    return { ok: true, count: out.length, active: out };
  } catch (e) { return { ok: false, err: String(e && e.message || e) }; }
}
function pzSearch(q, page, sort, tag, app) {
  app = /^\d{2,9}$/.test(String(app || '')) ? String(app) : '108600';
  return new Promise((res) => {
    let w = null, done = false;
    const fin = (r) => { if (done) return; done = true; try { if (w && !w.isDestroyed()) w.destroy(); } catch (e) {} res(r); };
    try {
      w = new BrowserWindow({ show: false, width: 1200, height: 900, webPreferences: { partition: 'wt-pzsearch', sandbox: true, backgroundThrottling: false } });
      const so = q ? 'textsearch' : (['trend', 'mostrecent', 'totaluniquesubscribers'].includes(sort) ? sort : 'trend');
      const u = 'https://steamcommunity.com/workshop/browse/?appid=' + app + '&searchtext=' + encodeURIComponent(String(q || '').slice(0, 80)) + '&browsesort=' + so + '&section=readytouseitems&actualsort=' + so + '&p=' + (Math.max(1, Math.min(20, +page || 1))) + '&days=' + (so === 'trend' ? 7 : -1) + (tag ? '&requiredtags%5B0%5D=' + encodeURIComponent('Build 42') : '');
      setTimeout(() => fin({ ok: false, err: 'timeout' }), 20000);
      w.webContents.on('did-fail-load', (_e, c) => { if (c !== -3) fin({ ok: false, err: 'net' }); });
      w.webContents.on('did-finish-load', async () => {
        try {
          const items = await w.webContents.executeJavaScript(`(async function(){var get=function(){var by={};document.querySelectorAll('a[href*="filedetails/?id="]').forEach(function(a){var x=/[?&]id=(\\d+)/.exec(a.href);if(!x)return;var id=x[1],o=by[id]||(by[id]={wid:id,t:'',img:'',a:''});var im=a.querySelector('img');if(im){if(!o.img)o.img=im.getAttribute('src')||'';if(!o.t)o.t=(im.getAttribute('alt')||'').trim()}var tx=(a.textContent||'').trim();if(tx&&!im&&tx.length>1&&!/^(M\\u00e1s informaci\\u00f3n|Learn More)$/i.test(tx))o.t=tx;var c=a.closest('.workshopItem');if(c){var t=c.querySelector('.workshopItemTitle');if(t&&!o.t)o.t=t.textContent.trim();var au=c.querySelector('.workshopItemAuthorName');if(au)o.a=au.textContent.replace(/^\\s*(por|by)\\s*/i,'').trim()}});return Object.keys(by).map(function(k){return by[k]}).filter(function(o){return o.img&&o.t})};var t0=Date.now(),r=get();while(r.length<4&&Date.now()-t0<11000){await new Promise(function(z){setTimeout(z,500)});r=get()}return r})()`);
          fin({ ok: true, items: (items || []).slice(0, 40).map((x) => ({ wid: String(x.wid).replace(/\D/g, ''), t: String(x.t).slice(0, 120), img: /^https:\/\//.test(x.img) ? x.img : '', a: String(x.a || '').slice(0, 60) })) });
        } catch (e) { fin({ ok: false, err: 'parse' }); }
      });
      w.loadURL(u);
    } catch (e) { fin({ ok: false, err: 'err' }); }
  });
}

/* ---------- suscribirse a mods del Workshop con la cuenta de Steam ---------- */
const PZ_PART = 'persist:wt-steamweb';
async function swCookie(name) { try { const c = await session.fromPartition(PZ_PART).cookies.get({ url: 'https://steamcommunity.com', name }); return c && c.length ? c[0] : null; } catch (e) { return null; } }
function swLogin() {
  return new Promise((res) => {
    let done = false, t = null, w = null;
    const fin = (ok) => { if (done) return; done = true; clearInterval(t); try { if (w && !w.isDestroyed()) w.destroy(); } catch (e) {} res(ok); };
    try {
      w = new BrowserWindow({ width: 520, height: 780, autoHideMenuBar: true, title: 'Iniciar sesión en Steam', backgroundColor: '#111111', webPreferences: { partition: PZ_PART, contextIsolation: true, nodeIntegration: false, sandbox: true } });
      t = setInterval(async () => { if (await swCookie('steamLoginSecure')) fin(true); }, 1200);
      w.on('closed', () => fin(false));
      w.loadURL('https://steamcommunity.com/login/home/?goto=' + encodeURIComponent('https://steamcommunity.com/app/108600/workshop/'));
      setTimeout(() => fin(false), 5 * 60 * 1000);
    } catch (e) { fin(false); }
  });
}
async function pzSub(wid, retry, app) {
  try {
    app = /^\d{2,9}$/.test(String(app || '')) ? String(app) : '108600';
    wid = String(wid || ''); if (!/^\d{5,12}$/.test(wid)) return { ok: false, err: 'id' };
    if (!(await swCookie('steamLoginSecure'))) { if (!(await swLogin())) return { ok: false, err: 'login' }; }
    const ses = session.fromPartition(PZ_PART);
    let sid = await swCookie('sessionid');
    if (!sid) { try { await ses.fetch('https://steamcommunity.com/app/108600/workshop/'); } catch (e) {} sid = await swCookie('sessionid'); }
    if (!sid) return { ok: false, err: 'sid' };
    const r = await ses.fetch('https://steamcommunity.com/sharedfiles/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Origin: 'https://steamcommunity.com', Referer: 'https://steamcommunity.com/sharedfiles/filedetails/?id=' + wid, 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams({ id: wid, appid: app, sessionid: sid.value }).toString() });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (j && (j.success === 1 || j.success === true)) return { ok: true };
    if (!retry) { try { await ses.clearStorageData({ storages: ['cookies'] }); } catch (e) {} return pzSub(wid, true, app); }
    return { ok: false, err: 'api', st: r.status };
  } catch (e) { return { ok: false, err: 'net' }; }
}

/* ---------- Workshop de Steam para cualquier juego: quitar suscripción y ver lo instalado ---------- */
async function wsUnsub(wid, app, retry) {
  try {
    wid = String(wid || ''); app = String(app || ''); if (!/^\d{5,12}$/.test(wid) || !/^\d{2,9}$/.test(app)) return { ok: false, err: 'id' };
    if (!(await swCookie('steamLoginSecure'))) { if (!(await swLogin())) return { ok: false, err: 'login' }; }
    const ses = session.fromPartition(PZ_PART);
    let sid = await swCookie('sessionid');
    if (!sid) { try { await ses.fetch('https://steamcommunity.com/app/' + app + '/workshop/'); } catch (e) {} sid = await swCookie('sessionid'); }
    if (!sid) return { ok: false, err: 'sid' };
    const r = await ses.fetch('https://steamcommunity.com/sharedfiles/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Origin: 'https://steamcommunity.com', Referer: 'https://steamcommunity.com/sharedfiles/filedetails/?id=' + wid, 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams({ id: wid, appid: app, sessionid: sid.value }).toString() });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (j && (j.success === 1 || j.success === true)) return { ok: true };
    if (!retry) { try { await ses.clearStorageData({ storages: ['cookies'] }); } catch (e) {} return wsUnsub(wid, app, true); }
    return { ok: false, err: 'api' };
  } catch (e) { return { ok: false, err: 'net' }; }
}
function dirSize(d, depth) {
  let n = 0; if ((depth || 0) > 6) return 0;
  try { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) n += dirSize(p, (depth || 0) + 1); else { try { n += fs.statSync(p).size; } catch (x) {} } } } catch (e) {}
  return n;
}
/* igual que dirSize pero sin trabar la ventana: con cientos de mods el cálculo sincrónico congelaba WINTER (y una llamada en curso) varios segundos */
async function dirSizeA(d, depth) {
  let n = 0; if ((depth || 0) > 6) return 0; let ls = [];
  try { ls = await fs.promises.readdir(d, { withFileTypes: true }); } catch (e) { return 0; }
  for (const e of ls) { const p = path.join(d, e.name); if (e.isDirectory()) n += await dirSizeA(p, (depth || 0) + 1); else { try { n += (await fs.promises.stat(p)).size; } catch (x) {} } }
  return n;
}
async function wsList(app, steamDir) {
  try {
    app = String(app || ''); if (!/^\d{2,9}$/.test(app)) return { ok: false, items: [] };
    const items = [], seen = new Set();
    for (const lib of steamLibs(steamDir)) {
      const base = path.join(lib, 'steamapps', 'workshop', 'content', app);
      let ws = []; try { ws = fs.readdirSync(base); } catch (e) { continue; }
      for (const w of ws) if (/^\d{5,12}$/.test(w) && !seen.has(w)) { seen.add(w); items.push({ wid: w, size: await dirSizeA(path.join(base, w)), t: '', img: '' }); }
    }
    items.sort((a, b) => b.size - a.size);
    const top = items.slice(0, 100);
    if (top.length) {
      try {
        const body = new URLSearchParams({ itemcount: String(top.length) }); top.forEach((x, i) => body.set('publishedfileids[' + i + ']', x.wid));
        const r = await nfetch('https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
        const j = await r.json().catch(() => null), det = (j && j.response && j.response.publishedfiledetails) || [];
        const by = new Map(det.map((x) => [String(x.publishedfileid), x]));
        for (const x of top) { const d = by.get(x.wid); if (d) { x.t = String(d.title || '').slice(0, 120); x.img = /^https:\/\//.test(d.preview_url || '') ? d.preview_url : ''; } }
      } catch (e) {}
    }
    return { ok: true, items: top, total: items.length };
  } catch (e) { return { ok: false, items: [] }; }
}

async function pzDeps(wid) {
  try {
    const seen = new Set([String(wid)]), out = []; let level = [String(wid)];
    for (let d = 0; d < 3 && level.length; d++) {
      const body = new URLSearchParams({ itemcount: String(level.length) }); level.forEach((id, i) => body.set('publishedfileids[' + i + ']', id));
      const r = await nfetch('https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
      const j = await r.json().catch(() => null); const det = (j && j.response && j.response.publishedfiledetails) || [];
      const next = [];
      for (const x of det) for (const c of (x.children || [])) { const id = String(c.publishedfileid || ''); if (/^\d{5,12}$/.test(id) && !seen.has(id)) { seen.add(id); out.push(id); next.push(id); } }
      level = next;
    }
    return { ok: true, ids: out.slice(0, 30) };
  } catch (e) { return { ok: false, ids: [] }; }
}

/* ---------- mods de otros juegos: mod.io ---------- */
async function mioReq(o) {
  try {
    o = o || {}; const p = String(o.p || ''); if (!/^\/(games|me|oauth)(\/|$)/.test(p) || p.includes('..')) return { ok: false, err: 'path' };
    if (!cfg.mioKey) return { ok: false, err: 'key' };
    const q = new URLSearchParams(o.q || {}); const h = { Accept: 'application/json' };
    if (o.auth) { if (!cfg.mioTok) return { ok: false, err: 'auth' }; h.Authorization = 'Bearer ' + cfg.mioTok; } else q.set('api_key', cfg.mioKey);
    let body; if (o.f) { h['Content-Type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(o.f).toString(); }
    const r = await nfetch('https://api.mod.io/v1' + p + (q.toString() ? '?' + q : ''), { method: o.m || 'GET', headers: h, body });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 && o.auth) { cfg.mioTok = ''; saveCfg(); return { ok: false, st: 401, err: 'auth' }; }
    return { ok: r.ok, st: r.status, d: j };
  } catch (e) { return { ok: false, err: 'net' }; }
}

/* ---------- Minecraft: Modrinth + CurseForge ---------- */
const MC_SUB = { mod: 'mods', resourcepack: 'resourcepacks', shader: 'shaderpacks' };
function mcRoot(r) {
  r = String(r || '').trim();
  if (r && path.isAbsolute(r)) return r;
  return path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), '.minecraft');
}
function mcInfo(r) {
  const root = mcRoot(r); const out = { root, exists: false, versions: [] };
  try { out.exists = fs.statSync(root).isDirectory(); } catch (e) {}
  const seen = new Set();
  const add = (v, l) => { const k = v + '|' + l; if (!seen.has(k)) { seen.add(k); out.versions.push({ v, l }); } };
  try {
    for (const d of fs.readdirSync(path.join(root, 'versions'))) {
      let m;
      if ((m = /^fabric-loader-[\d.]+(?:-beta\.?\d+)?-(\d+\.\d+(?:\.\d+)?)$/.exec(d))) add(m[1], 'fabric');
      else if ((m = /^quilt-loader-[\d.]+-(\d+\.\d+(?:\.\d+)?)$/.exec(d))) add(m[1], 'quilt');
      else if ((m = /^(\d+\.\d+(?:\.\d+)?)-forge-/i.exec(d))) add(m[1], 'forge');
      else if ((m = /^neoforge-(\d+)\.(\d+)/i.exec(d))) add('1.' + m[1] + (+m[2] > 0 ? '.' + m[2] : ''), 'neoforge');
      else if ((m = /^(\d+\.\d+(?:\.\d+)?)$/.exec(d))) add(m[1], '');
    }
  } catch (e) {}
  return out;
}
const MC_HOSTS = /^(cdn\.modrinth\.com|edge\.forgecdn\.net|mediafilez\.forgecdn\.net|media\.forgecdn\.net)$/;
async function mcReq(o) {
  try {
    o = o || {}; const p = String(o.p || ''); if (!p.startsWith('/') || p.includes('..')) return { ok: false, err: 'path' };
    const q = new URLSearchParams(o.q || {}); let base, h = { Accept: 'application/json', 'User-Agent': 'WINTEER/' + app.getVersion() };
    if (o.src === 'cf') { if (!cfg.cfKey) return { ok: false, err: 'key' }; base = 'https://api.curseforge.com/v1'; h['x-api-key'] = cfg.cfKey; }
    else base = 'https://api.modrinth.com/v2';
    const r = await nfetch(base + p + (q.toString() ? '?' + q : ''), { headers: h });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 403 && o.src === 'cf') return { ok: false, st: 403, err: 'key' };
    return { ok: r.ok, st: r.status, d: j };
  } catch (e) { return { ok: false, err: 'net' }; }
}
function mcDirOf(root, kind) { const sub = MC_SUB[kind]; if (!sub) return null; return path.join(mcRoot(root), sub); }
async function mcGet(o) {
  try {
    o = o || {}; const dir = mcDirOf(o.root, o.kind); if (!dir) return { ok: false, err: 'kind' };
    const u = new URL(String(o.url || '')); if (u.protocol !== 'https:' || !MC_HOSTS.test(u.hostname)) return { ok: false, err: 'host' };
    const name = path.basename(String(o.name || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'); if (!/\.(jar|zip)$/i.test(name)) return { ok: false, err: 'name' };
    const r = await nfetch(u.href, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, redirect: 'follow' });
    if (!r.ok) return { ok: false, err: 'http', st: r.status };
    const buf = Buffer.from(await r.arrayBuffer()); if (!buf.length || buf.length > 400 * 1024 * 1024) return { ok: false, err: 'size' };
    if (o.sha1 && crypto.createHash('sha1').update(buf).digest('hex') !== String(o.sha1).toLowerCase()) return { ok: false, err: 'hash' };
    if (o.sha512 && crypto.createHash('sha512').update(buf).digest('hex') !== String(o.sha512).toLowerCase()) return { ok: false, err: 'hash' };
    fs.mkdirSync(dir, { recursive: true });
    const tmp = path.join(dir, name + '.wtpart'); fs.writeFileSync(tmp, buf); fs.renameSync(tmp, path.join(dir, name));
    return { ok: true, file: name, size: buf.length };
  } catch (e) { return { ok: false, err: 'net' }; }
}
function mcList(root, kind) {
  const dir = mcDirOf(root, kind); if (!dir) return [];
  try {
    return fs.readdirSync(dir).filter(f => /\.(jar|zip)(\.disabled)?$/i.test(f)).map(f => {
      let st = null; try { st = fs.statSync(path.join(dir, f)); } catch (e) {}
      return { f, size: st ? st.size : 0, t: st ? st.mtimeMs : 0, off: /\.disabled$/i.test(f) };
    }).sort((a, b) => a.f.localeCompare(b.f));
  } catch (e) { return []; }
}
function mcFileOp(o) {
  try {
    const dir = mcDirOf(o.root, o.kind); if (!dir) return { ok: false };
    const f = path.basename(String(o.file || '')); if (!/\.(jar|zip)(\.disabled)?$/i.test(f)) return { ok: false };
    const p = path.join(dir, f); if (!fs.existsSync(p)) return { ok: true, file: f };
    if (o.op === 'del') { fs.unlinkSync(p); return { ok: true }; }
    if (o.op === 'toggle') { const nf = /\.disabled$/i.test(f) ? f.replace(/\.disabled$/i, '') : f + '.disabled'; fs.renameSync(p, path.join(dir, nf)); return { ok: true, file: nf }; }
    return { ok: false };
  } catch (e) { return { ok: false }; }
}

/* ---------- Nexus Mods ---------- */
async function nxReq(o) {
  try {
    o = o || {}; if (!cfg.nxKey) return { ok: false, err: 'key' };
    const p = String(o.p || ''); const h = { Accept: 'application/json', apikey: cfg.nxKey, 'Application-Name': 'WINTEER', 'Application-Version': app.getVersion(), 'User-Agent': 'WINTEER/' + app.getVersion() };
    let r;
    if (o.gql) { h['Content-Type'] = 'application/json'; r = await nfetch('https://api.nexusmods.com/v2/graphql', { method: 'POST', headers: h, body: JSON.stringify({ query: String(o.gql), variables: o.vars || {} }) }); }
    else { if (!/^\/(games|users)(\/|\.|$)/.test(p) || p.includes('..')) return { ok: false, err: 'path' }; r = await nfetch('https://api.nexusmods.com/v1' + p, { headers: h }); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 || r.status === 403) return { ok: false, st: r.status, err: 'key' };
    return { ok: r.ok, st: r.status, d: j };
  } catch (e) { return { ok: false, err: 'net' }; }
}
async function nxGet(o) {
  try {
    o = o || {}; const kx = o.key && o.expires && /^[A-Za-z0-9_-]{4,200}$/.test(String(o.key)) && /^\d{6,14}$/.test(String(o.expires)); if (!cfg.nxKey || (!cfg.nxPrem && !kx)) return { ok: false, err: 'prem' };
    const dom = String(o.domain || ''), mid = +o.mod, fid = +o.file; if (!/^[a-z0-9_]+$/i.test(dom) || !mid || !fid) return { ok: false, err: 'args' };
    const lk = await nxReq({ p: `/games/${dom}/mods/${mid}/files/${fid}/download_link.json` + (kx ? `?key=${o.key}&expires=${o.expires}` : '') });
    const u0 = lk.ok && Array.isArray(lk.d) && lk.d[0] && lk.d[0].URI; if (!u0) return { ok: false, err: 'link' };
    const u = new URL(u0); if (u.protocol !== 'https:' || !/(^|\.)nexusmods\.com$/i.test(u.hostname)) return { ok: false, err: 'host' };
    const base = o.dest && path.isAbsolute(String(o.dest)) ? String(o.dest) : path.join(app.getPath('downloads'), 'WINTEER Mods', dom);
    fs.mkdirSync(base, { recursive: true });
    const name = path.basename(String(o.name || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_') || ('mod-' + mid + '.zip');
    const r = await nfetch(u.href, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() } }); if (!r.ok) return { ok: false, err: 'http', st: r.status };
    const buf = Buffer.from(await r.arrayBuffer()); if (!buf.length || buf.length > 3 * 1024 * 1024 * 1024) return { ok: false, err: 'size' };
    const fp = path.join(base, name); fs.writeFileSync(fp, buf);
    let ext = '';
    if (o.extract && process.platform === 'win32' && /\.zip$/i.test(name)) {
      ext = path.join(base, name.replace(/\.zip$/i, ''));
      await new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Expand-Archive -LiteralPath $env:WT_Z -DestinationPath $env:WT_D -Force'], { windowsHide: true, timeout: 120000, env: Object.assign({}, process.env, { WT_Z: fp, WT_D: ext }) }, () => res()));
      if (!fs.existsSync(ext)) ext = '';
    }
    return { ok: true, dir: base, file: name, ext };
  } catch (e) { return { ok: false, err: 'net' }; }
}

/* ---------- lector mínimo de zip/jar (sin dependencias) ---------- */
const zlib = require('zlib');
function zipOpen(fp) {
  const fd = fs.openSync(fp, 'r'); const size = fs.fstatSync(fd).size;
  const tl = Math.min(size, 65557 + 22), tb = Buffer.alloc(tl); fs.readSync(fd, tb, 0, tl, size - tl);
  let e = -1; for (let i = tl - 22; i >= 0; i--) if (tb.readUInt32LE(i) === 0x06054b50) { e = i; break; }
  if (e < 0) { fs.closeSync(fd); throw new Error('zip'); }
  const n = tb.readUInt16LE(e + 10), csz = tb.readUInt32LE(e + 12), coff = tb.readUInt32LE(e + 16);
  const cb = Buffer.alloc(csz); fs.readSync(fd, cb, 0, csz, coff);
  const ents = new Map(); let p = 0;
  for (let i = 0; i < n && p + 46 <= csz; i++) {
    if (cb.readUInt32LE(p) !== 0x02014b50) break;
    const meth = cb.readUInt16LE(p + 10), cs = cb.readUInt32LE(p + 20), us = cb.readUInt32LE(p + 24), nl = cb.readUInt16LE(p + 28), xl = cb.readUInt16LE(p + 30), cl = cb.readUInt16LE(p + 32), off = cb.readUInt32LE(p + 42);
    const name = cb.toString('utf8', p + 46, p + 46 + nl); ents.set(name, { name, meth, cs, us, off }); p += 46 + nl + xl + cl;
  }
  const read = (name) => {
    const en = ents.get(name); if (!en || en.us > 200 * 1024 * 1024) return null;
    const lh = Buffer.alloc(30); fs.readSync(fd, lh, 0, 30, en.off); if (lh.readUInt32LE(0) !== 0x04034b50) return null;
    const ds = en.off + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28); const raw = Buffer.alloc(en.cs); fs.readSync(fd, raw, 0, en.cs, ds);
    return en.meth === 0 ? raw : en.meth === 8 ? zlib.inflateRawSync(raw) : null;
  };
  return { ents, read, close: () => { try { fs.closeSync(fd); } catch (x) {} } };
}
/* qué mods hay en la carpeta y qué necesita cada uno (para detectar conflictos) */
function mcScan(root) {
  const dir = mcDirOf(root, 'mod'), out = [];
  let L = []; try { L = fs.readdirSync(dir).filter(f => /\.jar$/i.test(f)); } catch (e) {}
  for (const f of L) {
    const it = { f, loaders: [], ids: [], deps: [], mc: '' }; let z = null;
    try {
      z = zipOpen(path.join(dir, f));
      let b;
      if ((b = z.read('fabric.mod.json'))) {
        const j = JSON.parse(b.toString('utf8').replace(/^﻿/, '')); it.loaders.push('fabric', 'quilt'); if (j.id) it.ids.push(j.id); (Array.isArray(j.provides) ? j.provides : []).forEach(x => it.ids.push(String(x)));
        const d = j.depends || {}; for (const k of Object.keys(d)) { if (k === 'minecraft') it.mc = Array.isArray(d[k]) ? d[k].join(' || ') : String(d[k]); else if (!['fabricloader', 'java', 'fabric-loader'].includes(k)) it.deps.push(k); }
      }
      if ((b = z.read('quilt.mod.json'))) { it.loaders.push('quilt'); try { const j = JSON.parse(b.toString('utf8')); const id = j.quilt_loader && j.quilt_loader.id; if (id) it.ids.push(id); } catch (x) {} }
      for (const tn of ['META-INF/mods.toml', 'META-INF/neoforge.mods.toml']) {
        if ((b = z.read(tn))) {
          const t = b.toString('utf8'); it.loaders.push(tn.includes('neoforge') ? 'neoforge' : 'forge'); if (tn.includes('mods.toml') && !tn.includes('neoforge')) it.loaders.push('neoforge');
          const m = /\[\[mods\]\][\s\S]*?modId\s*=\s*"([^"]+)"/.exec(t); if (m) it.ids.push(m[1]);
          const re = /\[\[dependencies\.[^\]]+\]\]([\s\S]*?)(?=\n\s*\[\[|$)/g; let x;
          while ((x = re.exec(t))) { const blk = x[1], id = /modId\s*=\s*"([^"]+)"/.exec(blk), req = /mandatory\s*=\s*true/i.test(blk) || /type\s*=\s*"required"/i.test(blk); if (!id || !req) continue; if (id[1] === 'minecraft') { const vr = /versionRange\s*=\s*"([^"]*)"/.exec(blk); if (vr) it.mc = vr[1]; } else if (!['forge', 'neoforge'].includes(id[1])) it.deps.push(id[1]); }
        }
      }
      if (!it.loaders.length && z.ents.has('mcmod.info')) it.loaders.push('forge');
    } catch (e) { it.bad = 1; }
    if (z) z.close(); it.loaders = [...new Set(it.loaders)]; it.ids = [...new Set(it.ids)]; out.push(it);
  }
  return out;
}
const MP_HOSTS = /^(cdn\.modrinth\.com|github\.com|raw\.githubusercontent\.com|gitlab\.com)$/;
const mcSend = (c, d) => { if (win && !win.isDestroyed()) win.webContents.send('mcprog', { c, d }); };
async function mcPackInstall(o) {
  const root = mcRoot(o.root); const tmp = path.join(app.getPath('temp'), 'wt-pack-' + Date.now() + '.mrpack');
  try {
    const u = new URL(String(o.url || '')); if (u.protocol !== 'https:' || u.hostname !== 'cdn.modrinth.com') return { ok: false, err: 'host' };
    mcSend('Bajando el pack…');
    const r = await nfetch(u.href, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() } }); if (!r.ok) return { ok: false, err: 'http' };
    const buf = Buffer.from(await r.arrayBuffer());
    if (o.sha512 && crypto.createHash('sha512').update(buf).digest('hex') !== String(o.sha512).toLowerCase()) return { ok: false, err: 'hash' };
    fs.writeFileSync(tmp, buf);
    const z = zipOpen(tmp); const ib = z.read('modrinth.index.json'); if (!ib) { z.close(); return { ok: false, err: 'pack' }; }
    const idx = JSON.parse(ib.toString('utf8')); const files = (idx.files || []).filter(f => !(f.env && f.env.client === 'unsupported'));
    const safe = (rel) => { rel = String(rel || '').replace(/\\/g, '/'); if (!rel || rel.startsWith('/') || rel.split('/').includes('..') || /^[a-z]:/i.test(rel)) return null; const p = path.join(root, rel); return p.startsWith(root + path.sep) ? p : null; };
    // overrides primero
    for (const pre of ['overrides/', 'client-overrides/']) for (const [name] of z.ents) {
      if (!name.startsWith(pre) || name.endsWith('/')) continue; const dest = safe(name.slice(pre.length)); if (!dest) continue;
      const d = z.read(name); if (!d) continue; fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, d);
    }
    z.close();
    let done = 0; const failed = []; let i = 0;
    const work = async () => {
      while (i < files.length) {
        const f = files[i++], dest = safe(f.path); let ok = false;
        if (dest) for (const url of (f.downloads || [])) {
          try {
            const uu = new URL(url); if (uu.protocol !== 'https:' || !MP_HOSTS.test(uu.hostname)) continue;
            const rr = await nfetch(uu.href, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() } }); if (!rr.ok) continue;
            const b = Buffer.from(await rr.arrayBuffer());
            if (f.hashes && f.hashes.sha512 && crypto.createHash('sha512').update(b).digest('hex') !== f.hashes.sha512.toLowerCase()) continue;
            fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, b); ok = true; break;
          } catch (e) {}
        }
        if (!ok) failed.push(path.basename(String(f.path || '?')));
        done++; mcSend('Bajando mods… ' + done + '/' + files.length);
      }
    };
    await Promise.all([work(), work(), work(), work()]);
    const dep = idx.dependencies || {}; const ld = dep['fabric-loader'] ? 'fabric' : dep['quilt-loader'] ? 'quilt' : dep.neoforge ? 'neoforge' : dep.forge ? 'forge' : '';
    return { ok: true, name: idx.name || 'Modpack', mc: dep.minecraft || '', ld, count: files.length, failed: failed.slice(0, 20) };
  } catch (e) { return { ok: false, err: 'net' }; }
  finally { try { fs.unlinkSync(tmp); } catch (e) {} }
}
function mcNewRoot(name) {
  const n = String(name || 'Instancia').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim().slice(0, 60) || 'Instancia';
  let base = path.join(app.getPath('documents'), 'WINTEER Minecraft', n), p = base, k = 2;
  while (fs.existsSync(p)) p = base + ' ' + (k++);
  fs.mkdirSync(p, { recursive: true }); return p;
}
/* ---------- nxm:// (botón «Descarga con gestor» de Nexus) ---------- */
let nxmPending = [];
function parseNxm(u) {
  const m = /^nxm:\/\/([a-z0-9_]+)\/mods\/(\d+)\/files\/(\d+)\?(.*)$/i.exec(String(u || '').trim()); if (!m) return null;
  const q = new URLSearchParams(m[4]); const key = q.get('key') || '', ex = q.get('expires') || '';
  if (!/^[A-Za-z0-9_-]{4,200}$/.test(key) || !/^\d{6,14}$/.test(ex)) return null;
  return { domain: m[1].toLowerCase(), mod: +m[2], file: +m[3], key, expires: ex };
}
function nxmArgv(argv) { for (const a of (argv || [])) if (/^nxm:\/\//i.test(a)) { const r = parseNxm(a); if (r) { nxmPending.push(r); nxmFlush(); } } }
function nxmFlush() { if (win && !win.isDestroyed() && nxmPending.length && win.webContents && !win.webContents.isLoading()) { for (const r of nxmPending.splice(0)) win.webContents.send('nxm', r); showWin(); } }

/* ---------- Modo remoto: jugar desde el celular con Sunshine (en la PC) + Moonlight (en el celular) ---------- */
const RM_F = () => path.join(app.getPath('userData'), 'remote.json');
const rmCfg = () => rSafe(RM_F()) || {};
const rmSave = (o) => { try { wSafe(RM_F(), JSON.stringify(Object.assign(rmCfg(), o))); } catch (e) {} };
const SUN_EXE = () => { for (const b of [process.env['ProgramFiles'], process.env['ProgramFiles(x86)'], 'C:\\Program Files']) { if (!b) continue; const p = path.join(b, 'Sunshine', 'sunshine.exe'); if (fs.existsSync(p)) return p; } return ''; };
const TS_EXE = () => { for (const b of [process.env['ProgramFiles'], process.env['ProgramFiles(x86)'], 'C:\\Program Files']) { if (!b) continue; const p = path.join(b, 'Tailscale', 'tailscale.exe'); if (fs.existsSync(p)) return p; } return ''; };
function rmProg(t) { try { if (win && !win.isDestroyed()) win.webContents.send('rmprog', t); } catch (e) {} trkLog('remoto: ' + t); }
function sunReq(method, p, body, auth, tmo) {
  return new Promise((res) => {
    const https = require('https'); const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const h = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    if (data) h['Content-Length'] = data.length;
    if (auth) h.Authorization = 'Basic ' + Buffer.from(auth.u + ':' + auth.p).toString('base64');
    if (auth && auth.csrf) h['X-CSRF-Token'] = auth.csrf;
    const rq = https.request({ host: '127.0.0.1', port: 47990, path: p, method, headers: h, rejectUnauthorized: false, timeout: tmo || 8000 }, (r) => {
      let s = ''; r.on('data', (c) => { s += c; }); r.on('end', () => { let j = null; try { j = JSON.parse(s); } catch (e) {} res({ status: r.statusCode, json: j, text: s }); });
    });
    rq.on('error', () => res(null)); rq.on('timeout', () => { rq.destroy(); res(null); });
    if (data) rq.write(data); rq.end();
  });
}
async function sunAuth() {
  const c = rmCfg(); if (!c.u || !c.p) return null; const a = { u: c.u, p: c.p };
  try { const r = await sunReq('GET', '/api/csrf-token', null, a); if (r && r.json && (r.json.csrf_token || r.json.token)) a.csrf = r.json.csrf_token || r.json.token; } catch (e) {}
  return a;
}
function psRun(script, ms) { return new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { windowsHide: true, timeout: ms || 60000, maxBuffer: 4e6 }, (err, so, se) => res({ err, out: String(so || '').trim(), se: String(se || '').trim() }))); }
const rmPadOk = () => new Promise((res) => execFile('sc.exe', ['query', 'ViGEmBus'], { windowsHide: true, timeout: 6000 }, (e, so) => res(!e && /STATE/i.test(String(so || '')))));
async function rmPadInstall() {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  try {
    if (await rmPadOk()) return { ok: true };
    rmProg('Instalando el mando virtual… aceptá el permiso de Windows');
    const f = path.join(app.getPath('temp'), 'vigembus.exe');
    const urls = ['https://github.com/nefarius/ViGEmBus/releases/download/v1.22.0/ViGEmBus_1.22.0_x64_x86_arm64.exe', 'https://github.com/ViGEm/ViGEmBus/releases/download/v1.22.0/ViGEmBus_1.22.0_x64_x86_arm64.exe'];
    let okd = false; for (const u of urls) { okd = await rmDownload(u, f); if (okd) break; }
    if (okd) { const ps = await psRun("$p=Start-Process -FilePath '" + f.replace(/'/g, "''") + "' -ArgumentList '/passive /norestart' -Verb RunAs -Wait -PassThru; exit $p.ExitCode", 300000); trkLog('remoto vigem instalador ' + (ps.err ? (ps.err.code || ps.err.message) : 0)); try { fs.unlinkSync(f); } catch (e) {} }
    if (!(await rmPadOk())) {
      const w = await psRun("winget install -e --id Nefarius.ViGEmBus --silent --accept-source-agreements --accept-package-agreements 2>&1 | Out-String", 300000); trkLog('remoto vigem winget ' + String(w.out).slice(-160).replace(/\s+/g, ' '));
    }
    if (!(await rmPadOk())) return { ok: false, err: 'No se pudo instalar el mando virtual. Probá de nuevo y aceptá el permiso de Windows.' };
    /* Sunshine toma el driver al reiniciarse */
    await psRun("Restart-Service SunshineService -ErrorAction SilentlyContinue", 30000);
    return { ok: true };
  } catch (e) { trkLog('remoto vigem error ' + (e && e.message)); return { ok: false, err: 'Error: ' + ((e && e.message) || e) }; }
}
async function rmStatus() {
  if (process.platform !== 'win32') return { win: false };
  const c = rmCfg(), exe = SUN_EXE(), r0 = await sunReq('GET', '/', null, null);
  const ts = TS_EXE(); let ip = '';
  if (ts) { const q = await new Promise((res) => execFile(ts, ['ip', '-4'], { windowsHide: true, timeout: 6000 }, (e, so) => res(e ? '' : String(so || '').trim().split(/\s+/)[0]))); if (/^\d+\.\d+\.\d+\.\d+$/.test(q)) ip = q; }
  return { win: true, installed: !!exe, up: !!r0, creds: !!(c.u && c.p), apps: c.apps || 0, paired: !!c.paired, power: !!c.power, ts: !!ts, ip, pad: await rmPadOk() };
}
const https = require('https');
function rmDownload(url, dest, hops) {
  return new Promise((res) => {
    hops = hops || 0; if (hops > 6) return res(false);
    let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    try {
      const rq = https.get(url, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, timeout: 20000 }, (r) => {
        if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return rmDownload(new URL(r.headers.location, url).toString(), dest, hops + 1).then(fin); }
        if (r.statusCode !== 200) { r.resume(); trkLog('remoto descarga http ' + r.statusCode + ' ' + url); return fin(false); }
        const tot = +r.headers['content-length'] || 0; let got = 0, last = 0; const ws = fs.createWriteStream(dest);
        r.on('data', (c) => { got += c.length; if (tot && Date.now() - last > 700) { last = Date.now(); rmProg('Descargando Sunshine… ' + Math.round(got * 100 / tot) + '%'); } });
        r.on('error', () => { try { ws.destroy(); } catch (e) {} fin(false); });
        r.pipe(ws); ws.on('finish', () => { trkLog('remoto descargado ' + got + ' bytes'); fin(got > 1e6); }); ws.on('error', () => fin(false));
      });
      rq.on('timeout', () => { trkLog('remoto descarga timeout ' + url); rq.destroy(); fin(false); });
      rq.on('error', (e) => { trkLog('remoto descarga error ' + (e && e.message)); fin(false); });
    } catch (e) { fin(false); }
  });
}
async function rmInstall() {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  try {
    if (!SUN_EXE()) {
      rmProg('Buscando la última versión de Sunshine…');
      const base = 'https://github.com/LizardByte/Sunshine/releases/latest/download/';
      const urls = [];
      try {
        const api = await nfetch('https://api.github.com/repos/LizardByte/Sunshine/releases/latest', { headers: { 'User-Agent': 'WINTEER/' + app.getVersion(), Accept: 'application/vnd.github+json' } });
        const rel = await api.json(); const as = (rel.assets || []).find(a => /windows.*amd64.*installer\.msi$/i.test(a.name || '')) || (rel.assets || []).find(a => /windows.*amd64.*installer\.exe$/i.test(a.name || ''));
        if (as && as.browser_download_url) urls.push(as.browser_download_url);
      } catch (e) {}
      urls.push(base + 'Sunshine-Windows-AMD64-installer.msi', base + 'Sunshine-Windows-AMD64-installer.exe');
      rmProg('Descargando Sunshine…');
      let isMsi = true; const f = path.join(app.getPath('temp'), 'sunshine-installer.msi');
      let okd = false;
      for (const u of urls) { okd = await rmDownload(u, f); if (okd) { isMsi = /\.msi$/i.test(u); break; } }
      if (!okd) {
        rmProg('Probando otra forma de descarga…');
        for (const u of urls) {
          const ps0 = await psRun("$ProgressPreference='SilentlyContinue';[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;try{Invoke-WebRequest -UseBasicParsing -Uri '" + u + "' -OutFile '" + f.replace(/'/g, "''") + "' -TimeoutSec 120}catch{exit 1}", 150000);
          try { if (!ps0.err && fs.statSync(f).size > 1e6) { okd = true; isMsi = /\.msi$/i.test(u); break; } } catch (e) {}
        }
      }
      if (!okd) return { ok: false, err: 'No se pudo descargar Sunshine. Revisá tu internet o el antivirus y probá de nuevo.' };
      rmProg('Instalando… aceptá el permiso de Windows que aparece');
      const fq = f.replace(/'/g, "''"); const ps = await psRun(isMsi ? "$p=Start-Process -FilePath 'msiexec.exe' -ArgumentList '/i \"" + fq + "\" /qn /norestart' -Verb RunAs -Wait -PassThru; exit $p.ExitCode" : "$p=Start-Process -FilePath '" + fq + "' -ArgumentList '/S' -Verb RunAs -Wait -PassThru; exit $p.ExitCode", 420000);
      trkLog('remoto instalador salió ' + (ps.err ? (ps.err.code || ps.err.message) : 0) + ' ' + ps.se.slice(0, 200));
      try { fs.unlinkSync(f); } catch (e) {}
      if (!SUN_EXE()) return { ok: false, err: 'No se pudo instalar (¿cancelaste el permiso de Windows?).' };
    }
    rmProg('Iniciando Sunshine…');
    for (let i = 0; i < 40; i++) { if (await sunReq('GET', '/', null, null)) break; if (i === 6) { try { const e = SUN_EXE(); if (e) spawn(e, [], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch (e) {} } await new Promise(q => setTimeout(q, 1500)); }
    if (!(await sunReq('GET', '/', null, null))) return { ok: false, err: 'Sunshine no arrancó. Probá reiniciar la PC.' };
    try { await rmPadInstall(); } catch (e) {}
    return { ok: true };
  } catch (e) { trkLog('remoto install error ' + (e && e.message)); return { ok: false, err: 'Error: ' + ((e && e.message) || e) }; }
}
async function rmSetup(games) {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  try {
    let c = rmCfg();
    if (!c.u || !c.p) {
      const pw = require('crypto').randomBytes(12).toString('hex'), u = 'winteer';
      const r = await sunReq('POST', '/api/password', { newUsername: u, newPassword: pw, confirmNewPassword: pw }, null);
      if (!r || r.status >= 400) { const r2 = await sunReq('GET', '/api/apps', null, null); if (r2 && r2.status === 401) return { ok: false, err: 'Sunshine ya tiene un usuario que WINTER no conoce. Desinstalalo y probá de nuevo.' }; }
      rmSave({ u, p: pw }); c = rmCfg();
    }
    /* que la PC no se duerma mientras estás afuera (la pantalla sí puede apagarse) */
    try { await new Promise((res) => execFile('powercfg', ['/change', 'standby-timeout-ac', '0'], { windowsHide: true }, () => res())); await new Promise((res) => execFile('powercfg', ['/change', 'hibernate-timeout-ac', '0'], { windowsHide: true }, () => res())); rmSave({ power: true }); } catch (e) {}
    const ap = await rmApps(games); return { ok: true, apps: ap };
  } catch (e) { trkLog('remoto setup error ' + (e && e.message)); return { ok: false, err: 'Error: ' + ((e && e.message) || e) }; }
}
async function rmApps(games) {
  const a = await sunAuth(); if (!a) return 0;
  const cur = await sunReq('GET', '/api/apps', null, a); if (!cur || cur.status >= 400 || !cur.json) return 0;
  const list = Array.isArray(cur.json.apps) ? cur.json.apps : [];
  for (let i = list.length - 1; i >= 0; i--) if (/--remote-play=/.test(String(list[i].cmd || ''))) await sunReq('DELETE', '/api/apps/' + i, null, a);
  let n = 0; const exe = process.execPath;
  /* app fija: abre el Modo consola de WINTER para elegir cualquier juego (además de "Desktop" de Sunshine, que muestra la PC entera) */
  { const r0 = await sunReq('POST', '/api/apps', { index: -1, name: 'WINTEER · Elegir juego', cmd: '"' + exe + '" --remote-play=__console', output: '', 'working-dir': '', elevated: false, 'auto-detach': true, 'wait-all': false, 'exit-timeout': 5, 'exclude-global-prep-cmd': false, 'prep-cmd': [], detached: [] }, a); if (r0 && r0.status < 400) n++; }
  for (const g of (Array.isArray(games) ? games : []).slice(0, 200)) {
    if (!g || !g.id || !g.name) continue;
    const r = await sunReq('POST', '/api/apps', { index: -1, name: String(g.name).slice(0, 80), cmd: '"' + exe + '" --remote-play=' + encodeURIComponent(String(g.id)), output: '', 'working-dir': '', elevated: false, 'auto-detach': true, 'wait-all': false, 'exit-timeout': 5, 'exclude-global-prep-cmd': false, 'prep-cmd': [], detached: [], 'image-path': '' }, a);
    if (r && r.status < 400) n++;
  }
  rmSave({ apps: n }); return n;
}
async function rmPin(pin, nm) {
  const a = await sunAuth(); if (!a) return { ok: false, err: 'Primero preparalo.' };
  pin = String(pin || '').replace(/\D/g, '').slice(0, 4); if (pin.length !== 4) return { ok: false, err: 'El código tiene 4 números.' };
  /* Sunshine 2026.9+: cada celular que espera tiene un pairing_id; hay que listarlo (GET /api/pin) y mandarlo junto al PIN */
  let ids = [];
  for (let i = 0; i < 8 && !ids.length; i++) {
    const g = await sunReq('GET', '/api/pin', null, a);
    trkLog('remoto pin lista -> ' + (g ? (g.status + ' ' + String(g.text || '').slice(0, 220)) : 'sin respuesta'));
    if (g && g.status === 404) break;
    if (g && g.status === 401) return { ok: false, err: 'Sunshine rechazó el usuario de WINTER.' };
    ids = [...new Set((String((g && g.text) || '').match(/\b[0-9a-f]{32}\b/gi) || []))];
    if (!ids.length) await new Promise(q => setTimeout(q, 1000));
  }
  let last = null;
  if (ids.length) {
    for (const id of ids.slice(0, 3)) {
      const r = await sunReq('POST', '/api/pin', { pairing_id: id, pin, name: nm || 'Celular' }, a, 70000);
      last = r; trkLog('remoto pin envío ' + id.slice(0, 6) + ' -> ' + (r ? (r.status + ' ' + String(r.text || '').slice(0, 120)) : 'sin respuesta'));
      if (r && r.status < 400 && !(r.json && r.json.status === false)) { rmSave({ paired: true }); return { ok: true }; }
    }
    return { ok: false, err: 'El código no coincide o Moonlight se cansó de esperar. Tocá tu PC en Moonlight otra vez y escribí el nuevo código.' };
  }
  const r = await sunReq('POST', '/api/pin', { pin, name: nm || 'Celular' }, a, 20000);
  trkLog('remoto pin sin id -> ' + (r ? (r.status + ' ' + String(r.text || '').slice(0, 120)) : 'sin respuesta'));
  if (r && r.status < 400 && !(r.json && r.json.status === false)) { rmSave({ paired: true }); return { ok: true }; }
  return { ok: false, err: 'Sunshine no ve ningún celular esperando. En Moonlight tocá tu PC (te muestra el código) y recién ahí escribilo y tocá Vincular.' };
}
async function rmTsInstall() {
  if (TS_EXE()) return { ok: true };
  rmProg('Instalando Tailscale… aceptá el permiso de Windows');
  const r = await psRun("winget install -e --id Tailscale.Tailscale --silent --accept-source-agreements --accept-package-agreements 2>&1 | Out-String", 420000);
  if (TS_EXE()) return { ok: true };
  try { shell.openExternal('https://tailscale.com/download/windows'); } catch (e) {}
  return { ok: false, err: 'No se pudo instalar automáticamente; se abrió la página de descarga.' };
}
function rmTsLogin() {
  const ts = TS_EXE(); if (!ts) return { ok: false, err: 'Falta instalar Tailscale.' };
  try {
    const p = spawn(ts, ['up'], { windowsHide: true }); let opened = false;
    const on = (d) => { const m = /(https:\/\/login\.tailscale\.com\/\S+)/.exec(String(d)); if (m && !opened) { opened = true; try { shell.openExternal(m[1]); } catch (e) {} } };
    p.stdout.on('data', on); p.stderr.on('data', on); setTimeout(() => { try { p.kill(); } catch (e) {} }, 300000);
    return { ok: true };
  } catch (e) { return { ok: false, err: 'No se pudo abrir el inicio de sesión.' }; }
}
/* ---------- Jugar juntos: un amigo juega en esta PC con su mando (Sunshine acá, Moonlight allá, Tailscale entre los dos) ---------- */
const ML_EXE = () => { for (const b of [process.env['ProgramFiles'], process.env['ProgramFiles(x86)'], 'C:\\Program Files']) { if (!b) continue; const p = path.join(b, 'Moonlight Game Streaming', 'Moonlight.exe'); if (fs.existsSync(p)) return p; } return ''; };
function jjProg(o) { try { if (win && !win.isDestroyed()) win.webContents.send('jjprog', o); } catch (e) {} trkLog('jugar juntos: ' + JSON.stringify(o)); }
const jjWait = (ms) => new Promise(q => setTimeout(q, ms));
function tsIp() { return new Promise((res) => { const ts = TS_EXE(); if (!ts) return res(''); execFile(ts, ['ip', '-4'], { windowsHide: true, timeout: 8000 }, (e, so) => res(((String(so || '').match(/100\.\d+\.\d+\.\d+/) || [])[0]) || '')); }); }
/* instaladores de respaldo: si winget no está (Windows recortados o viejos), se baja el instalador oficial y se instala en silencio */
async function jjSetup(url, file, args) {
  const f = path.join(app.getPath('temp'), file); if (!(await rmDownload(url, f))) return false;
  const ps = await psRun("$p=Start-Process -FilePath '" + f.replace(/'/g, "''") + "' -ArgumentList '" + args + "' -Verb RunAs -Wait -PassThru; exit $p.ExitCode", 600000);
  trkLog('jugar juntos instalador ' + file + ' ' + (ps.err ? (ps.err.code || 'error') : 'ok')); try { fs.unlinkSync(f); } catch (e) {} return true;
}
async function jjMlInstall() {
  if (ML_EXE()) return true;
  jjProg({ s: 'Instalando', t: 'Instalando el cliente de juego… aceptá el permiso de Windows' });
  await psRun("winget install -e --id MoonlightGameStreamingProject.Moonlight --silent --accept-source-agreements --accept-package-agreements 2>&1 | Out-String", 420000);
  if (ML_EXE()) return true;
  try {
    const api = await nfetch('https://api.github.com/repos/moonlight-stream/moonlight-qt/releases/latest', { headers: { 'User-Agent': 'WINTEER/' + app.getVersion(), Accept: 'application/vnd.github+json' } });
    const j = await api.json(); const as = ((j && j.assets) || []).find(x => /^MoonlightSetup-.*\.exe$/i.test(x.name || ''));
    if (as) { jjProg({ s: 'Instalando', t: 'Descargando el cliente de juego…' }); await jjSetup(as.browser_download_url, 'moonlight-setup.exe', '/quiet /norestart'); }
  } catch (e) { trkLog('jugar juntos moonlight api ' + (e && e.message)); }
  return !!ML_EXE();
}
async function jjTsInstall() {
  if (TS_EXE()) return true;
  jjProg({ s: 'Instalando', t: 'Instalando la conexión segura… aceptá el permiso de Windows' });
  await psRun("winget install -e --id Tailscale.Tailscale --silent --accept-source-agreements --accept-package-agreements 2>&1 | Out-String", 420000);
  if (TS_EXE()) return true;
  jjProg({ s: 'Instalando', t: 'Descargando la conexión segura…' });
  await jjSetup('https://pkgs.tailscale.com/stable/tailscale-setup-latest.exe', 'tailscale-setup.exe', '/quiet /norestart');
  if (TS_EXE()) { await jjWait(4000); return true; }
  try { shell.openExternal('https://tailscale.com/download/windows'); } catch (e) {}
  return false;
}
async function tsReady() {
  if (!(await jjTsInstall())) return '';
  let ip = ''; for (let i = 0; i < 4 && !ip; i++) { ip = await tsIp(); if (!ip) await jjWait(1500); }
  if (ip) return ip;
  jjProg({ s: 'Iniciando sesión', t: 'Iniciá sesión en la ventana que se abrió para activar la conexión segura.' }); rmTsLogin();
  for (let i = 0; i < 150 && !ip; i++) { await jjWait(2000); ip = await tsIp(); }
  return ip;
}
function jjReach(host) { return new Promise((res) => { try { const s = require('net').connect({ host, port: 47989 }); const k = setTimeout(() => { s.destroy(); res(false); }, 3000); s.on('connect', () => { clearTimeout(k); s.destroy(); res(true); }); s.on('error', () => { clearTimeout(k); res(false); }); } catch (e) { res(false); } }); }
/* ping por la red de Tailscale: si el amigo llega directo o por un relevo (más lento), y cuánto tarda */
function tsPing(host) { return new Promise((res) => { const ts = TS_EXE(); if (!ts) return res(null); execFile(ts, ['ping', '--c', '4', '--timeout', '3s', host], { windowsHide: true, timeout: 20000 }, (e, so, se) => { const s = String(so || '') + String(se || ''); const ms = [...s.matchAll(/in (\d+)ms/g)].map(x => +x[1]); if (!ms.length) return res(null); res({ relay: !/via \d+\.\d+\.\d+\.\d+:\d+/.test(s), ms: Math.min(...ms) }); }); }); }
/* el firewall de Windows puede frenar la conexión aunque la red segura funcione: se abren los puertos de Sunshine (pide permiso) */
async function jjFw() {
  if (process.platform !== 'win32') return false;
  const r = [['TCP', '47984,47989,47990,48010'], ['UDP', '47998-48000,48002,48010']].map(([p, ports]) => "netsh advfirewall firewall add rule name=\"WINTEER Jugar juntos " + p + "\" dir=in action=allow protocol=" + p + " localport=" + ports + " profile=any").join(' & ');
  const ps = await psRun("netsh advfirewall firewall delete rule name='WINTEER Jugar juntos TCP' | Out-Null; netsh advfirewall firewall delete rule name='WINTEER Jugar juntos UDP' | Out-Null; $p=Start-Process cmd.exe -ArgumentList '/c " + r.replace(/'/g, "''") + "' -Verb RunAs -WindowStyle Hidden -Wait -PassThru; exit $p.ExitCode", 120000);
  return !ps.err;
}
/* "Desktop" (la pantalla entera) es lo que ve el invitado: si alguien la borró de Sunshine, se vuelve a crear */
async function jjDesk() {
  try {
    const a = await sunAuth(); if (!a) return; const cur = await sunReq('GET', '/api/apps', null, a);
    const list = (cur && cur.json && Array.isArray(cur.json.apps)) ? cur.json.apps : null; if (!list || list.some(x => x && x.name === 'Desktop')) return;
    await sunReq('POST', '/api/apps', { index: -1, name: 'Desktop', cmd: '', output: '', 'working-dir': '', elevated: false, 'auto-detach': true, 'wait-all': true, 'exit-timeout': 5, 'image-path': 'desktop.png' }, a);
  } catch (e) {}
}
async function jjHost(o) {
  if (process.platform !== 'win32') return { ok: false, err: 'Disponible solo en Windows.' };
  try {
    if (!SUN_EXE()) { jjProg({ s: 'Preparando', t: 'Preparando el servidor de juego…' }); const r = await rmInstall(); if (!r || !r.ok) return { ok: false, err: 'No se pudo preparar el servidor de juego. Revisá la conexión e intentá de nuevo.' }; }
    else if (!(await sunReq('GET', '/', null, null))) { try { spawn(SUN_EXE(), [], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch (e) {} for (let i = 0; i < 20; i++) { if (await sunReq('GET', '/', null, null)) break; await jjWait(1500); } }
    if (!rmCfg().u) { const r = await rmSetup(null); if (!r || !r.ok) return { ok: false, err: 'No se pudo configurar el servidor de juego.' }; }
    if (!(await rmPadOk())) { jjProg({ s: 'Preparando', t: 'Instalando el mando virtual… aceptá el permiso de Windows' }); const r = await rmPadInstall(); if (!r || !r.ok) return { ok: false, err: 'No se pudo instalar el mando virtual, necesario para el control de tu amigo.' }; }
    jjProg({ s: 'Preparando', t: 'Configurando los controles…' }); await jjInput(true, o && o.snk); await jjDesk();
    const ip = await tsReady(); if (!ip) return { ok: false, err: 'No se pudo activar la conexión segura.' };
    return { ok: true, ip };
  } catch (e) { trkLog('jugar juntos host error ' + (e && e.message)); return { ok: false, err: 'No se pudo preparar la PC.' }; }
}
let jjClipT = null;
function jjShare() {
  try { shell.openExternal('https://login.tailscale.com/admin/machines'); } catch (e) {}
  return new Promise((res) => {
    const t0 = Date.now(); let start = ''; try { start = clipboard.readText(); } catch (e) {} clearInterval(jjClipT);
    jjClipT = setInterval(() => {
      let s = ''; try { s = clipboard.readText(); } catch (e) {}
      const m = /https:\/\/login\.tailscale\.com\/\S*invite\S*/.exec(s || '');
      if (m && s !== start) { clearInterval(jjClipT); res({ ok: true, url: m[0] }); } else if (Date.now() - t0 > 600000) { clearInterval(jjClipT); res({ ok: false }); }
    }, 1000);
  });
}
/* durante Jugar juntos el invitado solo usa su mando: teclado y mouse remotos desactivados (se restauran al terminar) */
async function jjInput(lock, snk) {
  try {
    const a = await sunAuth(); if (!a) return;
    const c = rmCfg(); if (!lock && !c.jjBak) return;
    const g = await sunReq('GET', '/api/config', null, a); if (!g || g.status >= 400 || !g.json || typeof g.json !== 'object' || Array.isArray(g.json)) return;
    const cfg = {}; for (const [k, v] of Object.entries(g.json)) if (v != null && typeof v !== 'object' && !['status', 'platform', 'version', 'restart_supported', 'vdisplayStatus'].includes(k)) cfg[k] = v;
    if (lock) {
      snk = String(snk || '').trim();
      if (cfg.keyboard === 'disabled' && cfg.mouse === 'disabled' && cfg.controller !== 'disabled' && (!snk || cfg.virtual_sink === snk)) return;
      if (!c.jjBak) rmSave({ jjBak: { keyboard: cfg.keyboard || 'enabled', mouse: cfg.mouse || 'enabled', controller: cfg.controller || 'enabled', virtual_sink: cfg.virtual_sink || '' } });
      cfg.keyboard = 'disabled'; cfg.mouse = 'disabled'; cfg.controller = 'enabled';
      /* Sunshine pasa el sonido a unos parlantes virtuales y el anfitrión deja de escuchar su juego: se le indica que use los parlantes reales */
      if (snk) cfg.virtual_sink = snk;
    } else { Object.assign(cfg, c.jjBak); if (!cfg.virtual_sink) delete cfg.virtual_sink; }
    const r = await sunReq('POST', '/api/config', cfg, a); if (!r || r.status >= 400) return;
    if (!lock) rmSave({ jjBak: null });
    await sunReq('POST', '/api/restart', null, a, 4000); await jjWait(2500);
    for (let i = 0; i < 20; i++) { if (await sunReq('GET', '/', null, null)) break; await jjWait(1500); }
  } catch (e) { trkLog('jugar juntos controles error ' + (e && e.message)); }
}
let mlProc = null, jjQ = 'high', jjQuitDone = false;
const JJ_Q = { high: ['--1080', '--fps', '60', '--bitrate', '15000'], mid: ['--1080', '--fps', '60', '--bitrate', '10000'], low: ['--720', '--fps', '60', '--bitrate', '6000'] };
function mlStream(host) {
  return new Promise((res) => {
    let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    const run = (args, fb) => {
      let p; try { p = spawn(ML_EXE(), args, { windowsHide: false }); } catch (e) { return fin(false); }
      mlProc = p; const t0 = Date.now();
      p.on('error', () => {});
      p.on('exit', (x) => {
        if (mlProc === p) mlProc = null;
        if (Date.now() - t0 < 8000 && !done) { if (fb && x !== 0) return run(['stream', host, 'Desktop'], false); return fin(false); }
        jjProg({ ended: 1 });
      });
      setTimeout(() => { if (mlProc === p) fin(true); }, 8000);
    };
    /* 60 fps, cada mando como un jugador aparte y el mando sigue andando aunque la ventana pierda el foco */
    run(['stream', host, 'Desktop', ...(JJ_Q[jjQ] || JJ_Q.mid), '--multi-controller', '--background-gamepad', '--no-game-optimization', '--keep-awake'], true);
  });
}
async function jjEnd(role) {
  if (role === 'guest') { try { mlProc && mlProc.kill(); } catch (e) {} mlProc = null; return true; }
  try { const a = await sunAuth(); if (a) await sunReq('POST', '/api/apps/close', null, a); } catch (e) {}
  await jjInput(false); return true;
}
function jjInv(u) { u = String(u || ''); if (/^https:\/\/login\.tailscale\.com\//.test(u)) { try { shell.openExternal(u); } catch (e) {} return true; } return false; }
async function jjGuest(o) {
  o = o || {}; const host = String(o.ip || '');
  if (!/^100\.\d+\.\d+\.\d+$/.test(host)) return { ok: false, err: 'Los datos de conexión no son válidos.' };
  if (process.platform !== 'win32') return { ok: false, err: 'Disponible solo en Windows.' };
  try {
    if (!(await jjMlInstall())) { try { shell.openExternal('https://moonlight-stream.org/'); } catch (e) {} return { ok: false, err: 'No se pudo instalar el cliente de juego. Se abrió la página de descarga.' }; }
    if (!(await tsReady())) return { ok: false, err: 'No se pudo activar la conexión segura.' };
    if (!(await jjReach(host))) {
      if (o.inv) { jjProg({ s: 'Aceptando invitación', t: 'Aceptá la invitación en la página que se abrió.' }); jjInv(o.inv); } else jjProg({ s: 'Esperando invitación', t: 'Esperando la invitación del anfitrión…' });
      let ok = false, fw = 0;
      for (let i = 0; i < 300 && !ok; i++) {
        await jjWait(2000); ok = await jjReach(host);
        /* la PC del anfitrión ya se ve pero no responde: es su firewall, se le pide que lo abra (una sola vez) */
        if (!ok && i % 5 === 4 && fw < 1 && (await tsPing(host))) { fw++; jjProg({ fw: 1, t: 'Ajustando la conexión con la PC del anfitrión…' }); }
      }
      if (!ok) return { ok: false, err: 'No se pudo llegar a la PC del anfitrión.' };
    }
    jjProg({ reach: 1 });
    const pg = await tsPing(host); jjQ = !pg ? 'mid' : pg.relay ? 'low' : pg.ms <= 40 ? 'high' : 'mid'; trkLog('jugar juntos ping ' + JSON.stringify(pg) + ' -> ' + jjQ);
    if (jjQ === 'low') jjProg({ t: 'Conexión indirecta: la calidad se ajusta para evitar demoras.' });
    const pair = async () => {
      const pin = String(1000 + Math.floor(Math.random() * 9000));
      jjProg({ s: 'Vinculando', t: 'Vinculando con la PC del anfitrión…', pin });
      const code = await new Promise((res) => { try { const p = spawn(ML_EXE(), ['pair', host, '--pin', pin], { windowsHide: true }); const k = setTimeout(() => { try { p.kill(); } catch (e) {} res(-1); }, 120000); p.on('exit', (x) => { clearTimeout(k); res(x); }); p.on('error', () => { clearTimeout(k); res(-1); }); } catch (e) { res(-1); } });
      const pd = rmCfg().jjPaired || {}; if (code === 0) { pd[host] = 1; rmSave({ jjPaired: pd }); } return code === 0;
    };
    const was = !!(rmCfg().jjPaired || {})[host];
    if (!was) await pair(); /* aunque falle, Moonlight puede tenerla vinculada de antes: se intenta igual */
    jjProg({ s: 'Conectando', t: 'Conectando…' });
    let st = await mlStream(host);
    /* vínculo viejo (por ej. el anfitrión reinstaló): se vuelve a vincular una vez */
    if (!st) { const pd = rmCfg().jjPaired || {}; delete pd[host]; rmSave({ jjPaired: pd }); if (await pair()) { jjProg({ s: 'Conectando', t: 'Conectando…' }); st = await mlStream(host); } }
    if (!st) return { ok: false, err: 'No se pudo iniciar la transmisión.' };
    { const pd = rmCfg().jjPaired || {}; if (!pd[host]) { pd[host] = 1; rmSave({ jjPaired: pd }); } }
    jjProg({ on: 1 });
    return { ok: true };
  } catch (e) { trkLog('jugar juntos invitado error ' + (e && e.message)); return { ok: false, err: 'No se pudo conectar.' }; }
}
let rpPending = [], rpTries = 0;
function rpFlush() {
  if (!rpPending.length) return;
  if (win && !win.isDestroyed() && win.webContents && !win.webContents.isLoading()) { for (const id of rpPending.splice(0)) send({ type: 'remoteplay', id }); return; }
  if (++rpTries < 60) setTimeout(rpFlush, 1500);
}
function rpArgv(argv) { for (const a of (argv || [])) { const m = /^--remote-play=(.+)$/.exec(String(a)); if (m) {
  if (decodeURIComponent(m[1]) === '__console') { /* "Elegir juego": abre el Modo consola para elegir cualquier juego con el mando */
    const go = () => { try { fromBg = true; showWin(); if (win && win.webContents) win.webContents.send('bp', 'open'); } catch (e) {} };
    if (win && !win.isDestroyed() && win.webContents && !win.webContents.isLoading()) go(); else setTimeout(go, 6000); continue; }
  try { rpPending.push(decodeURIComponent(m[1])); } catch (e) {} rpTries = 0; rpFlush(); } } }
/* ---------- ventana sin bordes para juegos que no la tienen ---------- */
const BL_PS = 'JABFAHIAcgBvAHIAQQBjAHQAaQBvAG4AUAByAGUAZgBlAHIAZQBuAGMAZQA9ACcAUwBpAGwAZQBuAHQAbAB5AEMAbwBuAHQAaQBuAHUAZQAnAAoAQQBkAGQALQBUAHkAcABlACAALQBBAHMAcwBlAG0AYgBsAHkATgBhAG0AZQAgAFMAeQBzAHQAZQBtAC4AVwBpAG4AZABvAHcAcwAuAEYAbwByAG0AcwAKAEEAZABkAC0AVAB5AHAAZQAgAEAAIgAKAHUAcwBpAG4AZwAgAFMAeQBzAHQAZQBtADsAdQBzAGkAbgBnACAAUwB5AHMAdABlAG0ALgBSAHUAbgB0AGkAbQBlAC4ASQBuAHQAZQByAG8AcABTAGUAcgB2AGkAYwBlAHMAOwAKAHAAdQBiAGwAaQBjACAAYwBsAGEAcwBzACAAVwBUAHsACgBbAEQAbABsAEkAbQBwAG8AcgB0ACgAIgB1AHMAZQByADMAMgAuAGQAbABsACIAKQBdAHAAdQBiAGwAaQBjACAAcwB0AGEAdABpAGMAIABlAHgAdABlAHIAbgAgAGkAbgB0ACAARwBlAHQAVwBpAG4AZABvAHcATABvAG4AZwAoAEkAbgB0AFAAdAByACAAaAAsAGkAbgB0ACAAaQApADsACgBbAEQAbABsAEkAbQBwAG8AcgB0ACgAIgB1AHMAZQByADMAMgAuAGQAbABsACIAKQBdAHAAdQBiAGwAaQBjACAAcwB0AGEAdABpAGMAIABlAHgAdABlAHIAbgAgAGkAbgB0ACAAUwBlAHQAVwBpAG4AZABvAHcATABvAG4AZwAoAEkAbgB0AFAAdAByACAAaAAsAGkAbgB0ACAAaQAsAGkAbgB0ACAAdgApADsACgBbAEQAbABsAEkAbQBwAG8AcgB0ACgAIgB1AHMAZQByADMAMgAuAGQAbABsACIAKQBdAHAAdQBiAGwAaQBjACAAcwB0AGEAdABpAGMAIABlAHgAdABlAHIAbgAgAGIAbwBvAGwAIABTAGUAdABXAGkAbgBkAG8AdwBQAG8AcwAoAEkAbgB0AFAAdAByACAAaAAsAEkAbgB0AFAAdAByACAAYQAsAGkAbgB0ACAAeAAsAGkAbgB0ACAAeQAsAGkAbgB0ACAAdwAsAGkAbgB0ACAAYwAsAHUAaQBuAHQAIABmACkAOwAKAFsARABsAGwASQBtAHAAbwByAHQAKAAiAHUAcwBlAHIAMwAyAC4AZABsAGwAIgApAF0AcAB1AGIAbABpAGMAIABzAHQAYQB0AGkAYwAgAGUAeAB0AGUAcgBuACAAYgBvAG8AbAAgAFMAaABvAHcAVwBpAG4AZABvAHcAKABJAG4AdABQAHQAcgAgAGgALABpAG4AdAAgAGMAKQA7AAoAWwBEAGwAbABJAG0AcABvAHIAdAAoACIAdQBzAGUAcgAzADIALgBkAGwAbAAiACkAXQBwAHUAYgBsAGkAYwAgAHMAdABhAHQAaQBjACAAZQB4AHQAZQByAG4AIABiAG8AbwBsACAAUwBlAHQAUAByAG8AYwBlAHMAcwBEAFAASQBBAHcAYQByAGUAKAApADsACgB9AAoAIgBAAAoAWwB2AG8AaQBkAF0AWwBXAFQAXQA6ADoAUwBlAHQAUAByAG8AYwBlAHMAcwBEAFAASQBBAHcAYQByAGUAKAApAAoAJABlAHgAPQAkAGUAbgB2ADoAVwBUAF8ARQBYAEUAOwAkAGQAaQByAHMAPQBAACgAKQA7AGkAZgAoACQAZQBuAHYAOgBXAFQAXwBEAEkAUgApAHsAJABkAGkAcgBzAD0AJABlAG4AdgA6AFcAVABfAEQASQBSAC4AUwBwAGwAaQB0ACgAJwB8ACcAKQB9AAoAJABuAD0AMAAKAGYAbwByAGUAYQBjAGgAKAAkAHAAIABpAG4AIAAoAEcAZQB0AC0AUAByAG8AYwBlAHMAcwAgAHwAIABXAGgAZQByAGUALQBPAGIAagBlAGMAdAAgAHsAIAAkAF8ALgBNAGEAaQBuAFcAaQBuAGQAbwB3AEgAYQBuAGQAbABlACAALQBuAGUAIAAwACAAfQApACkAewAKACAAIAAkAHAAYQA9ACQAbgB1AGwAbAA7AHQAcgB5AHsAJABwAGEAPQAkAHAALgBQAGEAdABoAC4AVABvAEwAbwB3AGUAcgAoACkAfQBjAGEAdABjAGgAewB9AAoAIAAgAGkAZgAoAC0AbgBvAHQAIAAkAHAAYQApAHsAYwBvAG4AdABpAG4AdQBlAH0ACgAgACAAJABoAGkAdAA9ACQAZgBhAGwAcwBlADsAaQBmACgAJABlAHgAIAAtAGEAbgBkACAAJABwAGEAIAAtAGUAcQAgACQAZQB4ACkAewAkAGgAaQB0AD0AJAB0AHIAdQBlAH0AOwBmAG8AcgBlAGEAYwBoACgAJABkACAAaQBuACAAJABkAGkAcgBzACkAewBpAGYAKAAkAGQAIAAtAGEAbgBkACAAJABwAGEALgBTAHQAYQByAHQAcwBXAGkAdABoACgAJABkACkAKQB7ACQAaABpAHQAPQAkAHQAcgB1AGUAfQB9AAoAIAAgAGkAZgAoAC0AbgBvAHQAIAAkAGgAaQB0ACkAewBjAG8AbgB0AGkAbgB1AGUAfQAKACAAIAAkAGgAPQAkAHAALgBNAGEAaQBuAFcAaQBuAGQAbwB3AEgAYQBuAGQAbABlAAoAIAAgAFsAdgBvAGkAZABdAFsAVwBUAF0AOgA6AFMAaABvAHcAVwBpAG4AZABvAHcAKAAkAGgALAA5ACkACgAgACAAJABzAD0AWwBXAFQAXQA6ADoARwBlAHQAVwBpAG4AZABvAHcATABvAG4AZwAoACQAaAAsAC0AMQA2ACkAOwAkAHMAPQAkAHMAIAAtAGIAYQBuAGQAIAAoAC0AYgBuAG8AdAAgADAAeABDAEYAMAAwADAAMAApADsAWwB2AG8AaQBkAF0AWwBXAFQAXQA6ADoAUwBlAHQAVwBpAG4AZABvAHcATABvAG4AZwAoACQAaAAsAC0AMQA2ACwAJABzACkACgAgACAAJAB4AD0AWwBXAFQAXQA6ADoARwBlAHQAVwBpAG4AZABvAHcATABvAG4AZwAoACQAaAAsAC0AMgAwACkAOwAkAHgAPQAkAHgAIAAtAGIAYQBuAGQAIAAoAC0AYgBuAG8AdAAgADAAeAAyADAAMwAwADEAKQA7AFsAdgBvAGkAZABdAFsAVwBUAF0AOgA6AFMAZQB0AFcAaQBuAGQAbwB3AEwAbwBuAGcAKAAkAGgALAAtADIAMAAsACQAeAApAAoAIAAgACQAYgA9AFsAUwB5AHMAdABlAG0ALgBXAGkAbgBkAG8AdwBzAC4ARgBvAHIAbQBzAC4AUwBjAHIAZQBlAG4AXQA6ADoARgByAG8AbQBIAGEAbgBkAGwAZQAoACQAaAApAC4AQgBvAHUAbgBkAHMACgAgACAAWwB2AG8AaQBkAF0AWwBXAFQAXQA6ADoAUwBlAHQAVwBpAG4AZABvAHcAUABvAHMAKAAkAGgALABbAEkAbgB0AFAAdAByAF0AOgA6AFoAZQByAG8ALAAkAGIALgBYACwAJABiAC4AWQAsACQAYgAuAFcAaQBkAHQAaAAsACQAYgAuAEgAZQBpAGcAaAB0ACwAMAB4ADAAMAA2ADAAKQAKACAAIAAkAG4AKwArAAoAfQAKAFcAcgBpAHQAZQAtAE8AdQB0AHAAdQB0ACAAKAAiAGQAbwBuAGUAIAAiACsAJABuACkA';
function applyBl(t) {
  return new Promise((res) => {
    if (process.platform !== 'win32') return res(false);
    try {
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', BL_PS], { windowsHide: true, timeout: 20000, env: Object.assign({}, process.env, { WT_EXE: t.exe || '', WT_DIR: (t.dirs || []).join('|') }) }, (err, out) => {
        const m = /done (\d+)/.exec(out || ''); res(!!(m && +m[1] > 0));
      });
    } catch (e) { res(false); }
  });
}
function blStep(t) {
  if (!t.bl || !t.started || t.blRun || (t.blS || 0) >= 3) return;
  const el = Date.now() - t.started, due = [0, 8000, 25000], i = t.blS || 0;
  if (el < due[i]) return;
  t.blRun = 1;
  applyBl(t).then((ok) => { t.blRun = 0; if (ok) t.blS = i + 1; else if (el > 90000) t.blS = 3; });
}
let poller = null, pollT = null, pollBusy = false, pollBusyT = 0;
/* revisa seguido justo al abrir (buscar el juego) y justo al cerrar (confirmar que se fue); el resto del tiempo, cada 4 s */
function pollSched(first) {
  clearTimeout(pollT); pollT = null;
  if (!track.size) { poller = null; return; }
  poller = true;
  let fast = false; const n = Date.now();
  for (const t of track.values()) if ((!t.started && n - t.since < 45000) || t.miss > 0) fast = true;
  pollT = setTimeout(async () => { if (!pollBusy || Date.now() - pollBusyT > 40000) { pollBusy = true; pollBusyT = Date.now(); try { await poll(); } catch (e) {} pollBusy = false; } pollSched(); }, first || (fast ? 1200 : 2500));
}
const norm = (p) => p.toLowerCase().replace(/\//g, path.sep === '\\' ? '\\' : '/');
function steamRun(app) {
  return new Promise((res) => {
    if (process.platform !== 'win32') return res(null);
    execFile('reg', ['query', 'HKCU\\Software\\Valve\\Steam\\Apps\\' + app, '/v', 'Running'], { windowsHide: true, timeout: 6000 }, (err, out) => {
      if (err) return res(null);
      const x = /Running\s+REG_DWORD\s+0x([0-9a-f]+)/i.exec(out || ''); res(x ? parseInt(x[1], 16) > 0 : null);
    });
  });
}
async function poll() {
  if (!track.size) { poller = null; return; }
  const sr = new Map();
  for (const [id, t] of track) if (t.app) sr.set(id, await steamRun(t.app));
  const fastOk = new Set(), fastNo = new Set();
  /* Steam tarda en apagar su marca "Running" (a veces ~30 s despues de cerrar el juego): ademas miro si siguen abiertos los programas de la carpeta del juego */
  const stN = [...track.values()].some((t) => t.app && t.started && t.dirs.length);
  if (stN && process.platform === 'win32') {
    for (const [id, t] of track) {
      if (!(t.app && t.started && t.dirs.length) || t.pnBusy || Date.now() < (t.pnNext || 0)) continue;
      t.pnBusy = true; t.pnNext = Date.now() + ((t.pnN || 0) < 2 ? 12000 : 60000);
      listProcsN().then((pl) => { if (pl) { t.pn = t.pn || new Set(); for (const p of pl) if (t.dirs.some((d) => String(p).startsWith(d))) t.pn.add(path.win32.basename(String(p)).toLowerCase()); t.pnN = (t.pnN || 0) + 1; } t.pnBusy = false; }).catch(() => { t.pnBusy = false; });
    }
    if ([...track.values()].some((t) => t.app && t.pn && t.pn.size && (t.pnN || 0) >= 3 && sr.get([...track].find(([, x]) => x === t)[0]) === true)) {
      const nmS = await listNamesN();
      if (nmS) for (const [id, t] of track) if (t.app && t.pn && t.pn.size && (t.pnN || 0) >= 3 && sr.get(id) === true && ![...t.pn].some((n) => nmS.has(n))) sr.set(id, false);
    }
  }
  const tn = (t) => t.rexe || (t.exe ? path.win32.basename(t.exe) : '');
  if ([...track.values()].some((t) => !t.app && tn(t))) { const nm = await listNamesN(); if (nm) for (const [id, t] of track) if (!t.app && tn(t)) { if (nm.has(tn(t))) fastOk.add(id); else if (t.started) fastNo.add(id); } }
  const need = [...track].some(([id, t]) => (!t.app && !fastOk.has(id) && !fastNo.has(id)) || (t.app && sr.get(id) === null));
  const pl = need ? await listProcsN() : [], procs = pl || [], plFail = pl === null;
  for (const [id, t] of [...track]) {
    const byProc = () => procs.some(p => t.rexe ? path.win32.basename(String(p)) === t.rexe : t.mc ? /[\\/](javaw|minecraft\.windows)\.exe$/i.test(String(p)) : t.exe ? (p === t.exe || (t.edir && p.startsWith(t.edir))) : t.dirs.some(d => p.startsWith(d)));
    const run = fastOk.has(id) ? true : fastNo.has(id) ? false : (t.app && sr.get(id) !== null ? sr.get(id) : byProc());
    if (run) { t.miss = 0; t.seen = Date.now(); if (!t.started) { t.started = Date.now(); send({ type: 'started', id, t: t.started }); try { syncShot(); } catch (e) {} try { require('./memlog.js').start(spawn, fs, path, os.tmpdir(), path.join(app.getPath('userData'), 'registro-pes'), t.exe); } catch (e) {} } blStep(t); }
    else if (t.started) { if (plFail && !t.app) continue; t.miss++; const gone = Date.now() - (t.seen || t.started), lim = flIs(t.name) ? (Date.now() - t.started < 4 * 60 * 1000 ? 180000 : 20000) : (Date.now() - t.started < 4 * 60 * 1000 ? 15000 : 5000); if (gone >= lim && t.miss >= 2) { send({ type: 'stopped', id, t: t.seen || (Date.now() - t.miss * 1500) }); if (flIs(t.name)) { try { flFiles().forEach(flHist); } catch (e) {} } track.delete(id); syncShot(); backFromGame(); } }
    else if (Date.now() - t.since > 5 * 60 * 1000) { send({ type: 'never', id, rexe: t.rexe || '' }); track.delete(id); syncShot(); backFromGame(); }
  }
}
/* juegos que se abren desde un launcher que queda abierto (Minecraft, ReStreet…): busco entre los procesos hijos del launcher el que tiene ventana; ese es el juego de verdad */
let kidBusy = false;
function kidLearn() {
  if (kidBusy || process.platform !== 'win32') return;
  const now = Date.now();
  for (const [id, t] of track) {
    if (t.app || !t.exe || t.rexe || t.mc || !t.started) continue;
    t.kn = t.kn || 0; if (now < (t.kNext || 0)) continue;
    if ((t.kn || 0) >= 18) continue; /* ~4 min buscando; un juego normal no gasta mas */
    t.kNext = now + (t.kn < 10 ? 7000 : 30000); t.kn++;
    kidBusy = true;
    const ps = "$ErrorActionPreference='SilentlyContinue';$n=$env:WT_N;$a=@(Get-CimInstance Win32_Process|Select-Object ProcessId,ParentProcessId,Name);$q=New-Object System.Collections.Queue;$a|Where-Object{$_.Name -ieq $n}|ForEach-Object{$q.Enqueue([int]$_.ProcessId)};$seen=@{};$out=@();while($q.Count){$p=$q.Dequeue();foreach($c in ($a|Where-Object{$_.ParentProcessId -eq $p})){if(-not $seen.ContainsKey($c.ProcessId)){$seen[$c.ProcessId]=1;$q.Enqueue([int]$c.ProcessId);$g=Get-Process -Id $c.ProcessId;if($g -and $g.MainWindowHandle -ne 0 -and $g.Path -and $g.Name+'.exe' -ine $n){$out+=[pscustomobject]@{p=$g.Path;t=[int64]([DateTimeOffset]$g.StartTime).ToUnixTimeMilliseconds()}}}}};$out|ConvertTo-Json -Compress";
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true, maxBuffer: 2e6, timeout: 20000, env: Object.assign({}, process.env, { WT_N: path.win32.basename(t.exe) }) }, (err, so) => {
      kidBusy = false; if (err || !track.has(id) || t.rexe) return;
      let arr = []; try { const j = JSON.parse(String(so || '').trim() || '[]'); arr = Array.isArray(j) ? j : [j]; } catch (e) { return; }
      arr = arr.filter(x => x && x.p && !/crashhandler|crashreport|setup|unins|webview|steamwebhelper|conhost|cmd\.exe|powershell|winteer|electron/i.test(x.p)).sort((a, b) => b.t - a.t);
      const k = arr[0]; if (!k) return;
      t.rexe = path.win32.basename(String(k.p)).toLowerCase(); t.started = Math.max(t.since || 0, +k.t || 0) || t.started;
      send({ type: 'started', id, t: t.started }); send({ type: 'learn', id, rexe: t.rexe });
    });
    break;
  }
}
setInterval(kidLearn, 3000);
/* PCSX2 no abre .cue: le paso el .bin (o .iso) que dice adentro */
function cueFix(exe, args) {
  try {
    if (!/pcsx2/i.test(path.basename(String(exe)))) return args;
    return args.map((x) => {
      if (!/\.cue$/i.test(x)) return x;
      const t = fs.readFileSync(x, 'utf8'), m = /FILE\s+"([^"]+)"|FILE\s+(\S+)/i.exec(t);
      const f = m && (m[1] || m[2]); if (!f) return x;
      const p = path.resolve(path.dirname(x), f); return fs.existsSync(p) ? p : x;
    });
  } catch (e) { return args; }
}
/* Football Life / PES 2021: el juego pierde el mapeo del mando si se abre con otro mando enchufado (o sin mando).
   Guardamos el mapeo bueno y lo ponemos de nuevo antes de abrir el juego. Solo se toca si el archivo tiene el formato esperado. */
const flIs = (n) => FLS.is(n);
function flFiles() { try { const d = app.getPath('documents'); return [{ f: path.join(d, 'SPGAME', 'Football Life', 'settings.dat'), g: 'fl-mapeo-bueno.dat' }, { f: path.join(d, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE', 'settings.dat'), g: 'fl-mapeo-bueno-pes.dat' }].filter((x) => fs.existsSync(x.f)); } catch (e) { return []; } }
const flOk = (b) => b && b.length === 612 && b.slice(0, 4).toString('latin1') === 'WECF';
const flHas = (b, o) => b.slice(o + 10, o + 14).toString('latin1') === 'DEST';
function flHist(x) { try { const h = path.join(app.getPath('userData'), 'fl-hist'); fs.mkdirSync(h, { recursive: true }); fs.copyFileSync(x.f, path.join(h, new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '-' + path.basename(path.dirname(x.f)).replace(/\W/g, '') + '.dat')); const l = fs.readdirSync(h).sort(); while (l.length > 20) fs.unlinkSync(path.join(h, l.shift())); } catch (e) {} }
/* busca sider.exe cerca del juego (carpeta del juego, "sider addons", etc.) */
function flSider(exe) {
  try {
    const roots = [path.dirname(exe), path.dirname(path.dirname(exe))], seen = new Set(); let n = 0;
    for (const r of roots) {
      const q = [[r, 0]];
      while (q.length && n < 3000) {
        const [d, k] = q.shift(); if (seen.has(d)) continue; seen.add(d);
        let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { continue; }
        for (const e of l) { n++; if (e.isFile() && /^sider\.exe$/i.test(e.name)) return path.join(d, e.name); }
        if (k < 3) for (const e of l) if (e.isDirectory() && !/^(node_modules|\$recycle\.bin|system volume information|save|replay|dt\d+|common)$/i.test(e.name)) q.push([path.join(d, e.name), k + 1]);
      }
    }
  } catch (e) {}
  return '';
}
function flFix() {
  try {
    for (const x of flFiles()) {
      const gp = path.join(app.getPath('userData'), x.g); if (!fs.existsSync(gp)) continue;
      const g = fs.readFileSync(gp), c = fs.readFileSync(x.f); if (!flOk(g) || !flOk(c)) continue;
      let ch = false;
      for (const o of [100, 164]) {
        if (!flHas(g, o)) continue;
        if (!flHas(c, o)) { g.copy(c, o, o, o + 64); ch = true; }
        else if (Buffer.compare(g.slice(o + 16, o + 64), c.slice(o + 16, o + 64)) !== 0) { g.copy(c, o + 16, o + 16, o + 64); ch = true; }
      }
      if (ch) { flHist(x); fs.writeFileSync(x.f, c); }
    }
  } catch (e) {}
}
/* huellas de lo que se ve en los juegos privados, para contar cuántas veces se repite cada escena (renvistas.js). Todo queda en esta PC */
const VW = new Map(), VWR = {}, vwKey = (id) => require('crypto').createHash('sha1').update('wt:' + id).digest('hex').slice(0, 16), vwDir = () => path.join(app.getPath('userData'), 'logros-r'), vwFile = (t, id) => path.join(vwDir(), t + vwKey(id) + '.dat');
const vwBase = () => path.join(app.getPath('appData'), 'RenPy');
async function vwScan(o) {
  const exe = String(o.exe || ''), g = (root) => require('./renguion.js').leer(fs, path, root, path.join(vwDir(), 's' + vwKey(root) + '.dat'));
  return require('./renlogros.js').escenas(fs, path, vwDir(), exe, String(o.name || ''), vwBase(), g);
}
async function vwStart(id, o) {
  if (process.platform !== 'win32' || VW.has(id) || !o.exe) return; const e = { m: null, t: 0 }; VW.set(id, e);
  try {
    /* los juegos que quedan afuera del todo no se miran nunca */
    const g = await require('./renlogros.js').girls(fs, path, vwDir(), String(o.exe), String(o.vname || o.name || ''), vwBase()); if (g && g.blocked) return;
    if (VW.get(id) !== e || !track.has(id)) return; const t = track.get(id), own = (p) => !!p && (p === t.exe || (!!t.edir && p.startsWith(t.edir)));
    try { fs.mkdirSync(vwDir(), { recursive: true }); } catch (x) {} e.m = require('./renvistas.js').mirar({ spawn: require('child_process').spawn, desktopCapturer, screen, fs }, vwFile('v', id), own);
  } catch (x) {} finally { e.t = setInterval(() => { if (!track.has(id)) { clearInterval(e.t); VW.delete(id); if (e.m) e.m.stop(); } }, 1500); }
}
const vwRefs = (id) => { try { return require('./renlogros.js').unpack(fs.readFileSync(vwFile('g', id))); } catch (e) { return {}; } };
/* un archivo del juego entero, para sacarle la huella */
async function vwBuf(exe, f) {
  const R = require('./renlogros.js'), MAX = 90e6; if (f.startsWith('rpgm:')) { const x = R.rpgm(fs, path, exe, f.slice(5)); return x && x.buf; }
  const m = /^rpa:([^|\\/]+\.rpa)\|(.+)$/i.exec(f); if (m) return R.rpaRead(fs, path.join(path.dirname(exe), 'game', m[1]), [m[2]], MAX)[m[2]] || null;
  const p = path.resolve(/^file:/i.test(f) ? fileURLToPath(f) : f), d = path.resolve(path.dirname(exe)) + path.sep; if (!p.toLowerCase().startsWith(d.toLowerCase()) || !/\.(jpe?g|png|webp|gif|webm|mp4|ogv)$/i.test(p) || (await fs.promises.stat(p)).size > MAX) return null; return fs.promises.readFile(p);
}
function watch(o) {
  const sep = path.sep, dirs = [];
  let exe = '';
  if (o.exe) { exe = norm(o.exe); }
  else if (o.app) { const d = installDir(o.app, o.steamDir); if (d) dirs.push(norm(d) + sep); }
  const mc = /minecraft/i.test(String(o.name || '')); /* Minecraft: el juego real es javaw.exe (o Minecraft.Windows.exe), no el launcher */
  if (mc) exe = '';
  else if (!o.exe && !o.app && o.xdir) dirs.push(norm(String(o.xdir)).replace(/[\\/]+$/, '') + sep); /* juego de Xbox sin .exe conocido: sigo los procesos de su carpeta */
  if (!exe && !dirs.length && !mc && !(o.app && process.platform === 'win32')) return false;
  let edir = '';
  if (exe) { try { const d = path.win32.dirname(exe); if (d.length > 3 && !/[\\/](program files( \(x86\))?|windows|system32|syswow64)$/i.test(d)) edir = d.replace(/[\\/]+$/, '') + sep; } catch (e) {} }
  const rexe = o.rexe ? String(o.rexe).toLowerCase() : '';
  track.set(o.id, { rexe, name: String(o.name || '') + ' ' + (o.exe ? path.basename(String(o.exe)) : ''), app: (!o.exe && o.app) ? o.app : 0, exe, edir, dirs, mc, since: Date.now(), started: 0, miss: 0, bl: !!o.borderless, vault: !!o.vault });
  pollSched(900);
  syncShot();
  if (o.vault) vwStart(o.id, o);
  try { const tt = track.get(o.id); if (tt && tt.app) acBlock({ t: tt }).then(() => { if (tt.ac === true) syncShot(); }).catch(() => {}); } catch (e) {}
  return true;
}

/* ---------- HowLongToBeat (best effort) ---------- */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
async function hltbOne(name, ini, H) {
  const inc = { mode: 'include', values: [] };
  const body = JSON.stringify({ searchType: 'games', searchTerms: name.replace(/[™®©:]/g, ' ').split(/\s+/).filter(Boolean), searchPage: 1, size: 20, searchOptions: { games: { userId: 0, platform: inc, sortCategory: 'popular', rangeCategory: 'main', rangeTime: { min: null, max: null }, gameplay: { perspective: inc, flow: inc, genre: inc }, year: inc, modifier: '' }, users: { sortCategory: 'postcount' }, lists: { sortCategory: 'follows' }, filter: '', sort: 0, randomizer: 0 }, useCache: true });
  const r = await nfetch('https://howlongtobeat.com/api/search/site', { method: 'POST', headers: { ...H, 'content-type': 'application/json', 'x-auth-token': ini.token || '' }, body });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json(), list = j.data || [];
  const nrm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const n0 = nrm(name);
  const g = list.find(x => nrm(x.game_name) === n0) || list.find(x => (x.game_alias || '').split(',').some(a => nrm(a) === n0)) || list.find(x => nrm(x.game_name).startsWith(n0) || n0.startsWith(nrm(x.game_name)));
  if (!g) return null;
  const h = (s) => s ? Math.round(s / 3600 * 2) / 2 : 0;
  return { m: h(g.comp_main), e: h(g.comp_plus), c: h(g.comp_100), id: g.game_id };
}

/* si con el nombre completo no aparece, se reintenta sin la edición ("Game of the Year Edition", "Ultimate Edition", "Remastered"…) */
function hltbClean(n) { return String(n || '').replace(/[™®©]/g, '').replace(/\s*[-–:]\s*(the\s+)?(game of the year|goty|definitive|ultimate|deluxe|complete|enhanced|gold|premium|special|collector'?s|anniversary|director'?s cut|standard)\b.*$/i, '').replace(/\b(game of the year|goty|definitive|ultimate|deluxe|complete|enhanced|gold|premium|special|collector'?s|anniversary|standard)\s+edition\b.*$/i, '').replace(/\s+(edition|remastered|remaster|director'?s cut)\s*$/i, '').replace(/\s{2,}/g, ' ').trim(); }
async function hltb({ name, app }) {
  const H = { 'user-agent': UA, referer: 'https://howlongtobeat.com/', origin: 'https://howlongtobeat.com' };
  const ini = await (await nfetch('https://howlongtobeat.com/api/search/site/init?t=' + Date.now(), { headers: H })).json();
  const r1 = await hltbOne(name, ini, H); if (r1) return r1;
  const c = hltbClean(name); if (c && c.toLowerCase() !== String(name || '').toLowerCase()) return hltbOne(c, ini, H);
  return null;
}

/* ---------- datos de HowLongToBeat que ya tiene Playnite ---------- */
function playniteHltb() {
  const out = [], base = path.join(app.getPath('appData'), 'Playnite', 'ExtensionsData');
  let subs = []; try { subs = fs.readdirSync(base); } catch (e) { return { found: false, list: [] }; }
  let dirFound = false;
  for (const sd of subs) {
    const d = path.join(base, sd, 'HowLongToBeat');
    let files; try { files = fs.readdirSync(d); } catch (e) { continue; }
    dirFound = true;
    for (const f of files) {
      if (!f.endsWith('.json')) continue;
      try {
        const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8').replace(/^\uFEFF/, ''));
        const it = (j.Items || [])[0], h = it && it.GameHltbData;
        if (!h || !j.Name) continue;
        const r = (x) => x ? Math.round(x / 3600 * 2) / 2 : 0;
        const m = r(h.MainStoryAverage || h.MainStoryMedian), e = r(h.MainExtraAverage || h.MainExtraMedian), c = r(h.CompletionistAverage || h.CompletionistMedian);
        if (m || e || c) out.push({ n: j.Name, m, e, c });
      } catch (e) {}
    }
  }
  for (const sd of subs) {
    const f = path.join(base, sd, 'HowLongToBeatPageCache.json');
    let raw; try { raw = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch (e) { continue; }
    dirFound = true;
    let d; try { d = JSON.parse(raw); } catch (e) { continue; }
    const r = (x) => x ? Math.round(x / 3600 * 2) / 2 : 0;
    for (const k in d) {
      try {
        const g = JSON.parse(d[k].Json).props.pageProps.game.data.game[0];
        const m = r(g.comp_main), e = r(g.comp_plus), c = r(g.comp_100);
        if (!g.game_name || !(m || e || c)) continue;
        out.push({ n: g.game_name, m, e, c });
        String(g.game_alias || '').split(',').map(x => x.trim()).filter(Boolean).forEach(al => out.push({ n: al, m, e, c }));
      } catch (e) {}
    }
  }
  return { found: dirFound, list: out };
}

/* ---------- Epic Games y Xbox ---------- */
/* ===== cuentas: Epic y Xbox (importar biblioteca completa) ===== */
const UA_CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const EPIC_UA = 'UELauncher/11.0.1-14907503+++Portal+Release-Live Windows/10.0.19041.1.256.64bit';
function loginWin(url, check, title, opt) {
  opt = opt || {};
  return new Promise((resolve) => {
    let done = false;
    const w = new BrowserWindow({ width: 540, height: 780, show: !opt.silent, autoHideMenuBar: true, title: title || 'Iniciar sesión', backgroundColor: '#111111', webPreferences: { partition: opt.part || ('wt-login-' + Date.now()), contextIsolation: true, nodeIntegration: false } });
    if (opt.silent) setTimeout(() => fin(null), opt.timeout || 15000);
    w.webContents.setUserAgent(UA_CHROME);
    const fin = (v) => { if (done) return; done = true; try { if (!w.isDestroyed()) w.destroy(); } catch (e) {} resolve(v); };
    const probe = async (u) => { if (done) return; try { const r = await check(u, w); if (r) fin(r); } catch (e) {} };
    w.webContents.on('will-redirect', (_e, u) => probe(u));
    w.webContents.on('did-navigate', (_e, u) => probe(u));
    w.webContents.on('did-navigate-in-page', (_e, u) => probe(u));
    w.webContents.on('did-finish-load', () => probe(w.webContents.getURL()));
    if (opt.poll) { const pt = setInterval(() => { if (done || w.isDestroyed()) { clearInterval(pt); return; } probe(w.webContents.getURL()); }, opt.poll); }
    w.on('closed', () => fin(null));
    w.webContents.setWindowOpenHandler(({ url: u }) => { w.loadURL(u).catch(() => {}); return { action: 'deny' }; });
    w.loadURL(url, { userAgent: UA_CHROME }).catch(() => {});
  });
}
async function jreq(u, o) {
  const r = await nfetch(u, o); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, ok: r.ok, json: j, text: t.slice(0, 300) };
}
const EP_ID = '34a02cf8f4414e29b15921876da36f9a', EP_SEC = 'daafbccc737745039dffe53d94fc76cf';
const EP_REDIR = 'https://www.epicgames.com/id/api/redirect?clientId=' + EP_ID + '&responseType=code';
const EP_LOGIN = 'https://www.epicgames.com/id/login?redirectUrl=' + encodeURIComponent(EP_REDIR);
function epCode(silent) {
  return loginWin(EP_LOGIN, async (u, w) => {
    if (!/epicgames\.com\/id\/api\/redirect/.test(u)) return null;
    const t = await w.webContents.executeJavaScript('document.body ? document.body.innerText : ""');
    try { const j = JSON.parse(t); return j.authorizationCode || null; } catch (e) { return null; }
  }, 'Epic Games · Iniciar sesión', { part: 'persist:wt-epic', silent });
}
async function epicImport(o) {
  const diag = [];
  let code = ((o && o.code) || '').trim(), pre = null;
  if (o && o.silent) { const a = await epAuth(false); if (!a) return { ok: false, silent: true }; pre = a; code = 'silent'; }
  if (code && !pre) { try { const j = JSON.parse(code); code = j.authorizationCode || code; } catch (e) {} code = code.replace(/^["'\s]+|["'\s]+$/g, ''); }
  if (!code) {
    code = await epCode(false);
    if (!code) return { ok: false, cancel: true };
  }
  const tok = pre ? { ok: true, status: 200, text: '', json: { access_token: pre.tok, account_id: pre.acc, displayName: '' } } : await jreq('https://account-public-service-prod03.ol.epicgames.com/account/api/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'basic ' + Buffer.from(EP_ID + ':' + EP_SEC).toString('base64'), 'user-agent': EPIC_UA }, body: 'grant_type=authorization_code&token_type=eg1&code=' + encodeURIComponent(code) });
  try { if (!pre && tok.json && tok.json.refresh_token) acctPut('ep', { rt: tok.json.refresh_token, acc: tok.json.account_id }); } catch (e) {}
  diag.push('token ' + tok.status);
  if (!tok.ok || !tok.json || !tok.json.access_token) return { ok: false, err: 'Epic no aceptó el inicio de sesión (el código vence rápido, probá de nuevo).', diag: diag.join(' | ') + ' ' + tok.text };
  const H = { authorization: 'bearer ' + tok.json.access_token, 'user-agent': EPIC_UA };
  const acc = tok.json.account_id, who = tok.json.displayName || '';
  const recs = new Map();
  const add = (r) => { if (r && r.namespace && r.catalogItemId) { const k = r.namespace + ':' + r.catalogItemId; if (!recs.has(k)) recs.set(k, r); else if (!recs.get(k).appName && r.appName) recs.get(k).appName = r.appName; } };
  try {
    let cursor = '';
    for (let i = 0; i < 40; i++) {
      const r = await jreq('https://library-service.live.use1a.on.epicgames.com/library/api/public/items?includeMetadata=true&platform=Windows' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''), { headers: H });
      diag.push('library ' + r.status);
      if (!r.ok || !r.json) break;
      (r.json.records || []).forEach((x) => { if (!x.recordType || x.recordType === 'APPLICATION') add(x); });
      cursor = r.json.responseMetadata && r.json.responseMetadata.nextCursor; if (!cursor) break;
    }
  } catch (e) { diag.push('library err ' + e.message); }
  try {
    const r = await jreq('https://entitlement-public-service-prod08.ol.epicgames.com/entitlement/api/account/' + acc + '/entitlements?start=0&count=5000', { headers: H });
    diag.push('entitlements ' + r.status);
    if (r.ok && Array.isArray(r.json)) r.json.forEach((x) => { if (!x.entitlementType || /EXECUTABLE|GAME/i.test(x.entitlementType)) add({ namespace: x.namespace, catalogItemId: x.catalogItemId, appName: '' }); });
  } catch (e) { diag.push('ent err ' + e.message); }
  if (!recs.size) return { ok: false, err: 'Epic respondió pero no se encontraron juegos en la cuenta.', diag: diag.join(' | ') };
  const byNs = new Map(); for (const r of recs.values()) { if (!byNs.has(r.namespace)) byNs.set(r.namespace, []); byNs.get(r.namespace).push(r); }
  const jobs = []; for (const [ns, arr] of byNs) { for (let i = 0; i < arr.length; i += 20) jobs.push([ns, arr.slice(i, i + 20)]); }
  const out = []; let cat = 0, catFail = 0, idx = 0;
  const worker = async () => {
    while (idx < jobs.length) {
      const [ns, arr] = jobs[idx++];
      try {
        const r = await jreq('https://catalog-public-service-prod06.ol.epicgames.com/catalog/api/shared/namespace/' + encodeURIComponent(ns) + '/bulk/items?' + arr.map((x) => 'id=' + encodeURIComponent(x.catalogItemId)).join('&') + '&country=US&locale=en-US&includeMainGameDetails=true&includeDLCDetails=false', { headers: H });
        if (!r.ok || !r.json) { catFail++; continue; }
        cat++;
        for (const x of arr) {
          const it = r.json[x.catalogItemId]; if (!it || !it.title) continue;
          const paths = (it.categories || []).map((c) => String(c.path || '').toLowerCase());
          if (!paths.includes('games')) continue;
          if (paths.some((p) => /addon|digitalextra|editor|plugin|demo|soundtrack|dlc|bundles\/|applications\/asset/.test(p))) continue;
          if (it.mainGameItem) continue;
          const kind = (t) => { const k = (it.keyImages || []).find((i) => i.type === t); return k ? k.url : ''; };
          const appName = x.appName || ((it.releaseInfo || [])[0] || {}).appId || '';
          if (!appName) continue;
          out.push({ id: 'ep_' + appName, name: it.title.replace(/\s+/g, ' ').trim(), uri: 'com.epicgames.launcher://apps/' + encodeURIComponent(ns + ':' + x.catalogItemId + ':' + appName) + '?action=launch&silent=true', img: kind('DieselGameBoxTall') || kind('OfferImageTall') || kind('Thumbnail'), wide: kind('DieselGameBox') || kind('OfferImageWide') || kind('DieselStoreFrontWide') });
        }
      } catch (e) { catFail++; }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker(), worker()]);
  diag.push('catalog ok ' + cat + ' fail ' + catFail + ' juegos ' + out.length);
  if (!out.length) return { ok: false, err: 'No se pudo leer los datos de los juegos de Epic.', diag: diag.join(' | ') };
  return { ok: true, who, list: out, diag: diag.join(' | ') };
}

/* ===== Steam: biblioteca de la cuenta + juegos del grupo familiar ===== */
/* Steam retiró en diciembre de 2026 la página que entregaba el acceso; ahora se toma de la sesión iniciada (cookie "id||acceso") */
function steamCookieParse(v, now) {
  let t = String(v || ''); try { t = decodeURIComponent(t); } catch (e) {}
  const m = /^(\d{15,20})\|\|([\w-]+\.[\w-]+\.[\w-]+)$/.exec(t); if (!m) return null;
  try { const pl = JSON.parse(Buffer.from(m[2].split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); if (pl.exp && pl.exp * 1000 < (now || Date.now()) + 60000) return null; } catch (e) { return null; }
  return { tok: m[2], id: m[1] };
}
async function steamSess() {
  try { const cs = await session.fromPartition('persist:wt-steam').cookies.get({ url: 'https://store.steampowered.com/', name: 'steamLoginSecure' }); for (const c of cs) { const r = steamCookieParse(c.value); if (r) return r; } } catch (e) {}
  return null;
}
/* el acceso dura 24 horas: se renueva en segundo plano con la sesión recordada de Steam (dura unos 6 meses), igual que lo hace un navegador */
let steamRnw = null;
function steamRenew() {
  if (!steamRnw) steamRnw = (async () => {
    const ses = session.fromPartition('persist:wt-steam');
    try { const c = await ses.cookies.get({ url: 'https://login.steampowered.com/', name: 'steamRefresh_steam' }); if (!c.length) return { exp: 1 }; } catch (e) { return null; }
    let out = false;
    const r = await loginWin('https://login.steampowered.com/jwt/refresh?redir=' + encodeURIComponent('https://store.steampowered.com/about/'), async (u) => { if (!/^https:\/\/store\.steampowered\.com\//.test(u)) return null; const q = await steamSess(); if (!q) out = true; return q; }, 'Steam', { part: 'persist:wt-steam', silent: true, timeout: 20000, poll: 1500 });
    if (r) { try { await ses.cookies.flushStore(); } catch (e) {} }
    /* Steam respondió pero ya no reconoce la sesión: venció de verdad (sin conexión no cuenta) */
    return r || (out ? { exp: 1 } : null);
  })().finally(() => { steamRnw = null; });
  return steamRnw;
}
async function steamImport(o) {
  const diag = [], silent = !!(o && o.silent);
  /* sesión vigente o renovada: no se abre ninguna ventana; el inicio de sesión se pide solo si hace falta de verdad */
  let sx = (await steamSess()) || (await steamRenew()); const expired = !!(sx && sx.exp); if (expired) sx = null;
  const cfg = sx || (silent ? null : await loginWin('https://store.steampowered.com/login/?redir=' + encodeURIComponent('about/') + '&redir_ssl=1', async (u) => {
    if (!/^https:\/\/store\.steampowered\.com\//.test(u) || /\/login/.test(u)) return null;
    return steamSess();
  }, 'Steam · Iniciar sesión', { part: 'persist:wt-steam', poll: 2500 }));
  if (cfg && !silent) { try { await session.fromPartition('persist:wt-steam').cookies.flushStore(); } catch (e) {} }
  if (!cfg) return silent ? { ok: false, silent: true, expired } : { ok: false, cancel: true };
  const A = 'https://api.steampowered.com/', T = 'access_token=' + encodeURIComponent(cfg.tok);
  const map = new Map();
  const own = await jreq(A + 'IPlayerService/GetOwnedGames/v1/?' + T + '&steamid=' + cfg.id + '&include_appinfo=1&include_played_free_games=1&language=spanish');
  /* sesión cerrada desde otro lado: se descarta y se vuelve a pedir el inicio de sesión una sola vez */
  if ((own.status === 401 || own.status === 403) && !(o && o.re)) { try { await session.fromPartition('persist:wt-steam').cookies.remove('https://store.steampowered.com/', 'steamLoginSecure'); } catch (e) {} return steamImport({ silent, re: 1 }); }
  const og = own.json && own.json.response && own.json.response.games;
  diag.push('propios ' + own.status + ' ' + (og ? og.length : 0));
  (og || []).forEach((x) => map.set(+x.appid, { appid: +x.appid, name: x.name, min: x.playtime_forever || 0, last: x.rtime_last_played || 0, own: true }));
  let fam = 0;
  try {
    const fg = await jreq(A + 'IFamilyGroupsService/GetFamilyGroupForUser/v1/?' + T + '&steamid=' + cfg.id);
    const gid = fg.json && fg.json.response && fg.json.response.family_groupid;
    diag.push('grupo ' + fg.status + ' ' + (gid || 'no'));
    if (gid) {
      const sh = await jreq(A + 'IFamilyGroupsService/GetSharedLibraryApps/v1/?' + T + '&family_groupid=' + gid + '&steamid=' + cfg.id + '&include_own=true&include_excluded=true&include_free=true&include_non_games=false&language=spanish');
      const ap = sh.json && sh.json.response && sh.json.response.apps;
      diag.push('compartidos ' + sh.status + ' ' + (ap ? ap.length : 0));
      (ap || []).forEach((x) => { const id = +x.appid; if (!id) return; if (!map.has(id)) { const mine = (x.owner_steamids || []).map(String).includes(cfg.id); map.set(id, { appid: id, name: x.name || ('Juego ' + id), min: 0, last: 0, own: mine }); if (!mine) fam++; } });
    }
  } catch (e) { diag.push('familia error ' + e); }
  if (!map.size) return { ok: false, err: 'Steam no devolvió ningún juego (si el perfil tiene los detalles de juego privados puede pasar).', diag: diag.join(' | ') };
  return { ok: true, list: [...map.values()], fam, diag: diag.join(' | ') };
}
const XB_ID = '000000004C12AE6F';
const XB_REDIR = 'https://login.live.com/oauth20_desktop.srf';
const XB_LOGIN = 'https://login.live.com/oauth20_authorize.srf?client_id=' + XB_ID + '&redirect_uri=' + encodeURIComponent(XB_REDIR) + '&response_type=token&display=touch&scope=' + encodeURIComponent('service::user.auth.xboxlive.com::MBI_SSL') + '&locale=es';
function xbLoginUrl(silent) { return loginWin(XB_LOGIN, async (u) => { if (u.indexOf(XB_REDIR) === 0 && /access_token=/.test(u)) return u; return null; }, 'Xbox · Iniciar sesión', { part: 'persist:wt-xbox', silent }); }
async function xboxImport(o) {
  const diag = [], silent = !!(o && o.silent);
  if (silent && !acctGet('xb')) return { ok: false, silent: true };
  const tokUrl = await xbLoginUrl(silent);
  if (!tokUrl) return silent ? { ok: false, silent: true } : { ok: false, cancel: true };
  const m = /access_token=([^&]+)/.exec(tokUrl); if (!m) return { ok: false, err: 'Microsoft no devolvió el acceso.', diag: tokUrl.slice(0, 120) };
  const access = decodeURIComponent(m[1]);
  const J = { 'content-type': 'application/json', accept: 'application/json' };
  let ut = null;
  for (const pre of ['t=', 'd=']) {
    const r = await jreq('https://user.auth.xboxlive.com/user/authenticate', { method: 'POST', headers: { ...J, 'x-xbl-contract-version': '1' }, body: JSON.stringify({ Properties: { AuthMethod: 'RPS', SiteName: 'user.auth.xboxlive.com', RpsTicket: pre + access }, RelyingParty: 'http://auth.xboxlive.com', TokenType: 'JWT' }) });
    diag.push('user ' + pre + ' ' + r.status);
    if (r.ok && r.json && r.json.Token) { ut = r.json.Token; break; }
  }
  if (!ut) return { ok: false, err: 'Xbox Live no aceptó el acceso de Microsoft.', diag: diag.join(' | ') };
  const xs = await jreq('https://xsts.auth.xboxlive.com/xsts/authorize', { method: 'POST', headers: { ...J, 'x-xbl-contract-version': '1' }, body: JSON.stringify({ Properties: { UserTokens: [ut], SandboxId: 'RETAIL' }, RelyingParty: 'http://xboxlive.com', TokenType: 'JWT' }) });
  diag.push('xsts ' + xs.status);
  const xui = xs.json && xs.json.DisplayClaims && xs.json.DisplayClaims.xui && xs.json.DisplayClaims.xui[0];
  if (!xs.ok || !xs.json || !xs.json.Token || !xui) return { ok: false, err: 'No se pudo autorizar tu cuenta de Xbox (puede que no tenga perfil de Xbox creado).', diag: diag.join(' | ') + ' ' + xs.text };
  const auth = 'XBL3.0 x=' + xui.uhs + ';' + xs.json.Token;
  try { XBA = { auth, xid: xui.xid, exp: Date.parse(xs.json.NotAfter) || Date.now() + 36e5 }; acctPut('xb', { on: 1 }); } catch (e) {}
  const ident = xui.xid ? 'xuid(' + xui.xid + ')' : 'me';
  const th = await jreq('https://titlehub.xboxlive.com/users/' + ident + '/titles/titlehistory/decoration/detail,image,scid?maxItems=2000', { headers: { authorization: auth, 'x-xbl-contract-version': '2', 'accept-language': 'es-AR', accept: 'application/json' } });
  diag.push('titlehub ' + th.status);
  if (!th.ok || !th.json || !Array.isArray(th.json.titles)) return { ok: false, err: 'Xbox no devolvió tu lista de juegos.', diag: diag.join(' | ') + ' ' + th.text };
  const out = [];
  for (const t of th.json.titles) {
    if (!t || !t.name || !t.pfn) continue;
    if (t.type && !/game/i.test(t.type)) continue;
    const dev = (t.devices || []).map((d) => String(d).toLowerCase());
    if (!dev.some((d) => d === 'pc' || d === 'win32')) continue;
    const imgs = t.images || [];
    const img = (ty) => { const k = imgs.find((i) => String(i.type).toLowerCase() === ty); return k ? k.url : ''; };
    out.push({ id: 'xb_' + t.pfn, name: t.name.replace(/\s+/g, ' ').trim(), uri: 'ms-windows-store://pdp/?PFN=' + encodeURIComponent(t.pfn), img: img('poster') || img('boxart') || img('tile') || t.displayImage || '', wide: img('screenshot') || img('hero') || '' });
  }
  diag.push('juegos PC ' + out.length);
  if (!out.length) return { ok: false, err: 'Tu cuenta de Xbox no tiene juegos de PC en su historial.', diag: diag.join(' | ') };
  return { ok: true, list: out, diag: diag.join(' | ') };
}
/* ===== logros de todas las plataformas ===== */
const ACH = require('./ach.js');
const FLS = require('./flsave.js'), F16 = require('./fifasave.js'), COT = require('./crashsave.js'), ZEL = require('./zeldasave.js'), REX = require('./rexach.js'), JOU = require('./journeysave.js'), FUS = require('./fusersave.js'), FH2 = require('./fh2save.js'), DCS = require('./dcsave.js'), MC3 = require('./mc3save.js'), WOLF = require('./wolfsave.js'), CYC = require('./cyclosave.js'), NFS = require('./nfsmwsave.js');
/* Football Life / PES 2021 (Liga Máster), FIFA 16 (modo Carrera), Crash of the Titans y Zelda: Ocarina of Time: logros propios leídos de la partida guardada (solo lectura) */
/* íconos de RetroAchievements para los logros leídos de la partida: se piden una vez por mes con la cuenta conectada; sin cuenta quedan los dibujos locales */
const raIcoT = {};
/* RetroAchievements en español (el sitio solo los tiene en inglés) */
let RATR = null;
const raTr = () => RATR || (RATR = require('./ratr.js').make(fs, path.join(app.getPath('userData'), 'ra-es.json'), async (t) => {
  try { const r = await nfetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=' + encodeURIComponent(t), { timeout: 12000 }); if (!r.ok) return null; const j = JSON.parse(await r.text()); return Array.isArray(j && j[0]) ? j[0].map((x) => (x && x[0]) || '').join('') : null; } catch (e) { return null; }
}));
/* cada logro guarda su texto original en o; si algo todavía no está traducido, queda en inglés y se completa la próxima vez */
async function raEs(e, ms) {
  try {
    const T = raTr(), L = e.list, P = L.map((a) => a.o || [a.n, a.d]); await T.need(P, ms); let ch = 0;
    L.forEach((a, i) => { const n = T.es(P[i][0]), d = T.es(P[i][1]); if (!a.o || a.n !== n || a.d !== d) { a.o = P[i]; a.n = n; a.d = d; ch = 1; } }); return ch;
  } catch (er) { return 0; }
}
function raIcons(gid) {
  const f = path.join(app.getPath('userData'), 'ra-ico-' + gid + '.json'); let j = null; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {}
  if ((!j || Date.now() - j.t > 30 * 864e5) && cfg.raUser && cfg.raKey && Date.now() - (raIcoT[gid] || 0) > 6e5) {
    raIcoT[gid] = Date.now();
    raApi('API_GetGameInfoAndUserProgress', { g: gid, u: cfg.raUser }).then((r) => {
      const b = {}; for (const a of Object.values((!r.err && r.data && r.data.Achievements) || {})) if (a && a.Title && a.BadgeName) b[ZEL.norm(a.Title)] = String(a.BadgeName);
      if (Object.keys(b).length) fs.writeFileSync(f, JSON.stringify({ t: Date.now(), b }));
    }).catch(() => {});
  }
  return j && j.b;
}
/* imágenes oficiales de Steam por nombre original del logro: se piden una vez y quedan guardadas */
function steamIcons(gid) {
  const f = path.join(app.getPath('userData'), 'st-ico-' + gid + '.json'); let j = null; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {}
  if (!j && Date.now() - (raIcoT['s' + gid] || 0) > 6e5) {
    raIcoT['s' + gid] = Date.now();
    jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + gid + '&language=english', { timeout: 15000 }).then((r) => {
      const b = {}; for (const a of (r.json && r.json.response && r.json.response.achievements) || []) if (a && a.localized_name && /^[\w.-]+$/.test(a.icon || '')) b[FUS.norm(a.localized_name)] = 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + gid + '/' + a.icon;
      if (Object.keys(b).length) fs.writeFileSync(f, JSON.stringify(b));
    }).catch(() => {});
  }
  return j;
}
function flLocal(g) {
  try {
    const nm = String(g.nm || '') + ' ' + path.basename(String(g.exe || ''));
    if (/\bfifa\s*_?16\b|\bfifa16\.exe/i.test(nm)) { const l = F16.sync(fs, path, app.getPath('documents'), path.join(app.getPath('userData'), 'fifa16-logros.json')); return l && { src: 'f16', list: l }; }
    if (g.exe && COT.match(nm)) { const l = COT.sync(fs, path, path.dirname(String(g.exe)), path.join(app.getPath('userData'), 'crash-titans-logros.json')); return l && { src: 'cot', list: l, story: ['fin'] }; }
    if (g.exe && ZEL.match(nm)) { const l = ZEL.sync(fs, path, path.dirname(String(g.exe)), path.join(app.getPath('userData'), 'zelda-oot-logros.json'), raIcons(ZEL.RA)); return l && { src: 'zel', list: l, story: ['ganon'] }; }
    if (JOU.match(nm)) { const l = JOU.sync(fs, path, app.getPath('documents'), path.join(app.getPath('userData'), 'fifa17-logros.json')); return l && { src: 'f17', list: l, story: ['fin'] }; }
    if (g.exe && FUS.match(nm)) { const l = FUS.sync(fs, path, process.env.LOCALAPPDATA || '', path.join(app.getPath('userData'), 'fuser-logros.json'), steamIcons(FUS.APP)); return l && { src: 'fus', list: l, story: ['s6'] }; }
    if (g.exe && MC3.match(nm)) { const l = MC3.sync(fs, path, path.dirname(String(g.exe)), path.join(app.getPath('userData'), 'mc3-logros.json'), raIcons(MC3.RA)); return l && { src: 'mc3', list: l, story: ['camp'] }; }
    if (g.exe && WOLF.match(nm) && fs.existsSync(path.join(path.dirname(String(g.exe)), 'Galaxy.dll'))) return { src: 'wolf', list: WOLF.list(steamIcons(WOLF.APP)), story: ['e5'] };
    if (g.exe && CYC.match(nm)) return { src: 'cyc', list: CYC.sync(fs, path, process.env.LOCALAPPDATA || '', path.join(app.getPath('userData'), 'cyclo2-logros.json')), story: ['villanos'] };
    if (g.exe && (NFS.match(nm) || NFS.match(g.exe))) return { src: 'nfs', list: NFS.sync(fs, path, app.getPath('documents'), path.join(app.getPath('userData'), 'nfsmw-logros.json')), story: ['r1'] };
    if (g.exe && FH2.match(nm)) { const l = FH2.sync(fs, path, path.dirname(String(g.exe)), path.join(app.getPath('userData'), 'fh2-logros.json')); return l && { src: 'fh2', list: l, story: ['campeon'] }; }
    if (g.exe && DCS.match(nm)) { const U = app.getPath('userData'), l = DCS.sync(fs, path, path.dirname(String(g.exe)), path.join(U, 'driveclub-logros.json'), path.join(U, 'driveclub-trofeos')); return l && { src: 'dc', list: l, story: ['31'] }; }
    const rx = REX.find(nm); if (rx) { const l = REX.sync(fs, path, app.getPath('documents'), rx, path.join(app.getPath('userData'), rx.key + '-logros.json'), g.exe && String(g.exe)); return l && { src: 'rex', list: l, story: [rx.story] }; }
    if (!flIs(nm)) return null;
    const dirs = FLS.saveDirs(fs, path, app.getPath('documents'), nm); if (!dirs.length) return null;
    const l = FLS.sync(fs, path, dirs, path.join(app.getPath('userData'), 'fl-logros.json')); return l && { src: 'fl', list: l };
  } catch (e) { return null; }
}
const ACCTF = path.join(app.getPath('userData'), 'cuentas-logros.json');
function acctAll() { try { return JSON.parse(fs.readFileSync(ACCTF, 'utf8')) || {}; } catch (e) { return {}; } }
function acctGet(k) { const j = acctAll()[k]; if (!j) return null; const o = Object.assign({}, j); if (o.rt) { try { const { safeStorage } = require('electron'); o.rt = o.enc ? safeStorage.decryptString(Buffer.from(o.rt, 'base64')) : Buffer.from(o.rt, 'base64').toString('utf8'); } catch (e) { o.rt = ''; } } return o; }
function acctPut(k, v) {
  const all = acctAll(); if (!v) { delete all[k]; } else { const o = Object.assign({}, v); if (o.rt) { let enc = false, b = ''; try { const { safeStorage } = require('electron'); if (safeStorage.isEncryptionAvailable()) { b = safeStorage.encryptString(o.rt).toString('base64'); enc = true; } } catch (e) {} o.rt = enc ? b : Buffer.from(o.rt).toString('base64'); o.enc = enc; } all[k] = o; }
  try { fs.writeFileSync(ACCTF, JSON.stringify(all)); } catch (e) {}
}
let XBA = null, EPA = null;
async function xbAuth(interactive) {
  if (XBA && XBA.exp - Date.now() > 6e5) return XBA;
  const st = acctGet('xb'); if (!st && !interactive) return null;
  let u = await xbLoginUrl(true); if (!u && interactive) u = await xbLoginUrl(false);
  const m = u && /access_token=([^&]+)/.exec(u); if (!m) return null;
  const access = decodeURIComponent(m[1]), J = { 'content-type': 'application/json', accept: 'application/json' };
  let ut = null;
  for (const pre of ['t=', 'd=']) { const r = await jreq('https://user.auth.xboxlive.com/user/authenticate', { method: 'POST', headers: { ...J, 'x-xbl-contract-version': '1' }, body: JSON.stringify({ Properties: { AuthMethod: 'RPS', SiteName: 'user.auth.xboxlive.com', RpsTicket: pre + access }, RelyingParty: 'http://auth.xboxlive.com', TokenType: 'JWT' }) }); if (r.ok && r.json && r.json.Token) { ut = r.json.Token; break; } }
  if (!ut) return null;
  const xs = await jreq('https://xsts.auth.xboxlive.com/xsts/authorize', { method: 'POST', headers: { ...J, 'x-xbl-contract-version': '1' }, body: JSON.stringify({ Properties: { UserTokens: [ut], SandboxId: 'RETAIL' }, RelyingParty: 'http://xboxlive.com', TokenType: 'JWT' }) });
  const xui = xs.json && xs.json.DisplayClaims && xs.json.DisplayClaims.xui && xs.json.DisplayClaims.xui[0];
  if (!xs.ok || !xui || !xui.xid) return null;
  XBA = { auth: 'XBL3.0 x=' + xui.uhs + ';' + xs.json.Token, xid: xui.xid, exp: Date.parse(xs.json.NotAfter) || Date.now() + 36e5 };
  acctPut('xb', { on: 1 });
  return XBA;
}
async function epAuth(interactive) {
  if (EPA && EPA.exp - Date.now() > 3e5) return EPA;
  const B = { 'content-type': 'application/x-www-form-urlencoded', authorization: 'basic ' + Buffer.from(EP_ID + ':' + EP_SEC).toString('base64'), 'user-agent': EPIC_UA };
  const TU = 'https://account-public-service-prod03.ol.epicgames.com/account/api/oauth/token';
  const st = acctGet('ep'); let tok = null;
  if (st && st.rt) { const r = await jreq(TU, { method: 'POST', headers: B, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(st.rt) + '&token_type=eg1' }); if (r.ok && r.json && r.json.access_token) tok = r.json; }
  if (!tok && (st || interactive)) { let code = await epCode(true); if (!code && interactive) code = await epCode(false); if (code) { const r = await jreq(TU, { method: 'POST', headers: B, body: 'grant_type=authorization_code&code=' + encodeURIComponent(code) + '&token_type=eg1' }); if (r.ok && r.json && r.json.access_token) tok = r.json; } }
  if (!tok) return null;
  acctPut('ep', { rt: tok.refresh_token, acc: tok.account_id });
  EPA = { tok: tok.access_token, acc: tok.account_id, exp: Date.parse(tok.expires_at) || Date.now() + 7e6 };
  return EPA;
}
/* GOG: logros de la cuenta (inicio de sesión en la página oficial de GOG; mismo cliente que usa GOG Galaxy) */
const GOG_ID = '46899977096215655', GOG_SEC = '9d85c43b1482497dbbce61f6e4aa173a433796eeae2ca8c5f6129f2dc4de46d9', GOG_REDIR = 'https://embed.gog.com/on_login_success?origin=client';
const GOG_LOGIN = 'https://auth.gog.com/auth?client_id=' + GOG_ID + '&redirect_uri=' + encodeURIComponent(GOG_REDIR) + '&response_type=code&layout=client2';
function gogCode(silent) { return loginWin(GOG_LOGIN, async (u) => { if (u.indexOf('https://embed.gog.com/on_login_success') !== 0) return null; const m = /[?&]code=([^&#]+)/.exec(u); return m ? decodeURIComponent(m[1]) : null; }, 'GOG · Iniciar sesión', { part: 'persist:wt-gog', silent }); }
let GGA = null;
async function gogAuth(interactive) {
  if (GGA && GGA.exp - Date.now() > 3e5) return GGA;
  const TU = 'https://auth.gog.com/token?client_id=' + GOG_ID + '&client_secret=' + GOG_SEC;
  const st = acctGet('gog'); let tok = null;
  if (st && st.rt) { const r = await jreq(TU + '&grant_type=refresh_token&refresh_token=' + encodeURIComponent(st.rt), { timeout: 15000 }); if (r.ok && r.json && r.json.access_token) tok = r.json; }
  if (!tok && (st || interactive)) { let code = await gogCode(true); if (!code && interactive) code = await gogCode(false); if (code) { const r = await jreq(TU + '&grant_type=authorization_code&code=' + encodeURIComponent(code) + '&redirect_uri=' + encodeURIComponent(GOG_REDIR), { timeout: 15000 }); if (r.ok && r.json && r.json.access_token) tok = r.json; } }
  if (!tok || !tok.user_id) return null;
  acctPut('gog', { rt: tok.refresh_token || (st && st.rt) || '', uid: String(tok.user_id) });
  GGA = { tok: tok.access_token, uid: String(tok.user_id), exp: Date.now() + (tok.expires_in || 3600) * 1000 };
  return GGA;
}
/* clientId del juego: primero el archivo goggame-<id>.info de la carpeta; si no está, el manifiesto oficial del juego */
async function gogClient(gid, dir) {
  const C = achLoad(); C.gcl = C.gcl || {};
  if (C.gcl[gid]) return C.gcl[gid];
  let cid = '';
  try { for (const d of [dir, dir && path.dirname(dir)].filter(Boolean)) { const f = path.join(d, 'goggame-' + gid + '.info'); if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.clientId) { cid = String(j.clientId); break; } } } } catch (e) {}
  if (!cid) {
    try {
      const b = await jreq('https://content-system.gog.com/products/' + gid + '/os/windows/builds?generation=2', { timeout: 15000 });
      const link = b.json && b.json.items && b.json.items[0] && b.json.items[0].link;
      if (link) { const r = await nfetch(link, { timeout: 15000 }); const buf = Buffer.from(await r.arrayBuffer()); let t = ''; try { t = require('zlib').inflateSync(buf).toString('utf8'); } catch (e) { t = buf.toString('utf8'); } const j = JSON.parse(t); if (j.clientId) cid = String(j.clientId); }
    } catch (e) {}
  }
  if (cid) { C.gcl[gid] = cid; achSave(); }
  return cid;
}
const ACHF = path.join(app.getPath('userData'), 'logros.json');
let ACHC = null;
function achLoad() { if (!ACHC) { try { ACHC = JSON.parse(fs.readFileSync(ACHF, 'utf8')) || {}; } catch (e) { ACHC = {}; } ACHC.g = ACHC.g || {}; ACHC.pct = ACHC.pct || {}; } return ACHC; }
let achSaveT = null;
function achSave() { clearTimeout(achSaveT); achSaveT = setTimeout(() => { try { const f = ACHF + '.tmp'; fs.writeFileSync(f, JSON.stringify(ACHC)); fs.renameSync(f, ACHF); } catch (e) {} }, 800); }
async function achPct(app) {
  const C = achLoad(), c = C.pct[app];
  if (c && Date.now() - c.ts < 7 * 864e5) return c.p;
  try { const r = await jreq('https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=' + app, { timeout: 12000 }); const l = r.json && r.json.achievementpercentages && r.json.achievementpercentages.achievements; if (Array.isArray(l)) { const p = {}; l.forEach((x) => { p[x.name] = Math.round(parseFloat(x.percent) * 10) / 10; }); C.pct[app] = { ts: Date.now(), p }; achSave(); return p; } } catch (e) {}
  return c ? c.p : null;
}
function achSum(e) {
  if (!e || !Array.isArray(e.list)) return null;
  const d = {}; let u = 0, st = 0, r5 = 0, r1 = 0;
  for (const a of e.list) if (a.u) { u++; if (typeof a.p === 'number' && (a.p > 0 || e.src === 'steam')) { if (a.p < 5) r5++; if (a.p < 1) r1++; } if (a.t > 0) { const k = new Date(a.t * 1000); const ds = k.getFullYear() + '-' + String(k.getMonth() + 1).padStart(2, '0') + '-' + String(k.getDate()).padStart(2, '0'); d[ds] = (d[ds] || 0) + 1; } }
  const S = new Set(e.story || []);
  for (const a of e.list) if (S.has(a.id) && a.u) { st = a.t > 0 ? a.t : (st || 1); break; }
  return { src: e.src, u, t: e.list.length, s: (e.story || [])[0] || '', st, d, ts: e.ts, r5, r1, pt: e.partial ? 1 : 0 };
}
/* GTA VI: logros locales del mod Meritline (se leen del archivo de progreso que deja el mod; el catálogo y los íconos vienen incluidos en img/meritline) */
function merLocal(exe, nm) {
  try {
    const la = process.env.LOCALAPPDATA; if (!la) return null;
    const base = path.join(la, 'victory', 'Achievements');
    let ok = false;
    if (exe) { let d = path.dirname(exe); for (let i = 0; i < 2 && !ok; i++, d = path.dirname(d)) { try { ok = fs.existsSync(path.join(d, 'mods', 'Achievements.dll')); } catch (e) {} } }
    if (!ok && /grand\s+theft\s+auto\s*(vi|6)\b/i.test(nm || '')) { try { ok = fs.existsSync(path.join(base, 'progress.txt')) || fs.existsSync(path.join(base, 'achievements.log')); } catch (e) {} }
    if (!ok) return null;
    const cat = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'meritline', 'gta6.json'), 'utf8'));
    const P = {};
    try { for (const ln of fs.readFileSync(path.join(base, 'progress.txt'), 'utf8').split(/\r?\n/)) { const m = /^(\d+)\s+(\d+)\s+(\d+)/.exec(ln); if (m) P[m[1]] = { p: +m[2], t: +m[3] }; } } catch (e) {}
    const list = Object.keys(cat).map(Number).sort((a, b) => a - b).map((i) => {
      const c = cat[i], p = P[i] || { p: 0, t: 0 }, u = p.p >= 100;
      /* los de historia siguen ocultos hasta desbloquearlos, para no spoilear */
      const sp = /misión|capítulo/i.test(c.d) && !/cadenas/i.test(c.d);
      return { id: String(i), n: c.n, d: c.d, h: sp && !u ? 1 : 0, ic: u || !sp ? 'img/meritline/' + i + '.png' : '', icg: '', u: u ? 1 : 0, t: u && p.t > 0 ? p.t : 0, pr: !u && p.p > 0 ? p.p : 0 };
    });
    return { list, story: ['6'] };
  } catch (e) { return null; }
}
/* Juegos con emulador de Steam (GSE/Goldberg, carpeta steam_settings): si falta la lista de logros, se arma sola desde Steam con sus íconos, así el emulador los desbloquea dentro del juego y WINTER los muestra */
const gseDone = new Set();
async function gseFix(exe) {
  try {
    if (!exe || gseDone.has(exe)) return false; gseDone.add(exe);
    const f = ACH.findAppId(fs, path, exe); if (!f) return false;
    let ss = null;
    for (const d of [path.dirname(exe), f.dir]) { const p = path.join(d, 'steam_settings'); try { if (fs.statSync(p).isDirectory()) { ss = p; break; } } catch (e) {} }
    if (!ss && f.mk) ss = path.join(f.dir, 'steam_settings');
    if (!ss) return false;
    const out = path.join(ss, 'achievements.json');
    if (fs.existsSync(out)) return false;
    const r = await jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + f.app + '&language=latam', { timeout: 15000 });
    const L = (r.json && r.json.response && r.json.response.achievements) || [];
    if (!L.length) return false;
    const seen = new Set(), arr = [];
    for (const a of L) {
      if (!a || !a.internal_name || seen.has(a.internal_name)) continue; seen.add(a.internal_name);
      arr.push({ name: a.internal_name, displayName: a.localized_name || a.internal_name, description: a.localized_desc || '', hidden: a.hidden ? '1' : '0', icon: a.icon ? 'achievement_images/' + a.icon : '', icongray: a.icon_gray ? 'achievement_images/' + a.icon_gray : '' });
    }
    const imgd = path.join(ss, 'achievement_images'); try { fs.mkdirSync(imgd, { recursive: true }); } catch (e) {}
    const files = [...new Set(L.flatMap((a) => [a.icon, a.icon_gray]).filter((x) => x && /^[\w.-]+$/.test(x)))];
    let i = 0;
    const dl = async () => { while (i < files.length) { const fn = files[i++], dst = path.join(imgd, fn); if (fs.existsSync(dst)) continue; try { const rr = await nfetch('https://shared.fastly.steamstatic.com/community_assets/images/apps/' + f.app + '/' + fn, { timeout: 15000 }); if (rr.ok) { const b = Buffer.from(await rr.arrayBuffer()); if (b.length > 100 && b[0] === 0xff && b[1] === 0xd8) fs.writeFileSync(dst, b); } } catch (e) {} } };
    await Promise.all([dl(), dl(), dl(), dl()]);
    fs.writeFileSync(out, JSON.stringify(arr, null, 2), { encoding: 'utf8' });
    if (f.mk) fs.writeFileSync(path.join(ss, 'steam_appid.txt'), f.app);
    return true;
  } catch (e) { return false; }
}
async function achOne(g, ctx) {
  const C = achLoad(), old = C.g[g.id];
  let e = null;
  if (g.k === 'steam') {
    const root = STEAM_REG || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Steam' : '');
    const r = root ? ACH.steamLocal(fs, path, root, String(g.app), ctx.acc && ctx.acc.acc) : null;
    if (r && r.local && r.list.length) e = { src: 'steam', app: g.app, list: r.list };
    else if (ctx.acc && (g.pl || g.force) && (g.force || !old || Date.now() - (old.ts || 0) > 864e5)) {
      try { const rr = await nfetch('https://steamcommunity.com/profiles/' + ctx.acc.id64 + '/stats/' + g.app + '/achievements/?xml=1&l=latam', { timeout: 12000 }); const l = ACH.steamXml(await rr.text()); if (l.length) e = { src: 'steam', app: g.app, list: l }; } catch (err) {}
      if (!e && r && r.list.length) e = { src: 'steam', app: g.app, list: r.list };
    } else if (old) return old;
  } else if (g.k === 'emu' && g.exe) {
    const fl = flLocal(g), mr = fl ? null : merLocal(g.exe, g.nm);
    if (fl) { e = { src: fl.src, list: fl.list, story: fl.story || [] }; }
    else if (mr) { e = { src: 'mer', list: mr.list, story: mr.story }; }
    else {
    let stid = '';
    let r = ACH.emuLocal(fs, path, process.env, g.exe);
    if (r && r.app && (!r.list || r.partial) && await gseFix(g.exe)) r = ACH.emuLocal(fs, path, process.env, g.exe);
    if (r && r.app && (!r.list || r.partial)) {
      /* sin lista local (RUNE, CODEX, etc.): se toma la lista oficial de Steam y se cruza con lo desbloqueado */
      try {
        const C2 = achLoad(); C2.sch = C2.sch || {};
        let L = C2.sch[r.app] && Date.now() - C2.sch[r.app].ts < 7 * 864e5 ? C2.sch[r.app].l : null;
        if (!L) { const rr = await jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + r.app + '&language=latam', { timeout: 15000 }); const A = (rr.json && rr.json.response && rr.json.response.achievements) || []; if (A.length) { L = A.map((a) => ({ id: a.internal_name, n: a.localized_name || a.internal_name, d: a.localized_desc || '', h: a.hidden ? 1 : 0, ic: a.icon ? 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + r.app + '/' + a.icon : '', icg: a.icon_gray ? 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + r.app + '/' + a.icon_gray : '' })); C2.sch[r.app] = { l: L, ts: Date.now() }; } }
        /* juegos donde el texto no dice que es el final: se busca la última misión en la lista en inglés */
        if (L && ACH.STEND[r.app]) { const ch = C2.sch[r.app]; if (ch && ch.st === undefined) { const re = await jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + r.app + '&language=english', { timeout: 15000 }); const h = ((re.json && re.json.response && re.json.response.achievements) || []); if (h.length) { const x = h.find((q) => ACH.STEND[r.app].test(q.localized_desc || '')); ch.st = x ? x.internal_name : ''; } } if (ch && ch.st) stid = ch.st; }
        if (L && L.length) { const U = {}; (r.list || []).forEach((a) => { if (a.u) U[String(a.id).toLowerCase()] = a.t || 1; }); const gu = (id) => U[String(id).toLowerCase()] || 0; r = { app: r.app, list: L.map((a) => ({ ...a, u: gu(a.id) ? 1 : 0, t: gu(a.id) > 1 ? gu(a.id) : 0 })), partial: false }; }
      } catch (e) {}
    }
    if (r && r.list && r.list.length) e = { src: 'cat', app: r.app, list: r.list, partial: r.partial, story: stid ? [stid] : undefined };
    }
  } else if (g.k === 'ra') {
    if (old && !g.force && Date.now() - (old.ts || 0) < 6 * 36e5) { if (old.src === 'ra' && await raEs(old, 8000)) achSave(); return old; }
    const r = await raGame({ console: g.con, name: g.nm, force: g.force });
    if (r && r.ok && r.total) {
      const ts = (v) => { const t = Date.parse(String(v).replace(' ', 'T') + 'Z'); return t > 0 ? Math.floor(t / 1000) : 1; };
      e = { src: 'ra', list: r.list.map((a) => ({ id: a.id || a.t, n: a.t || '', d: a.d || '', h: 0, ic: a.b ? 'https://media.retroachievements.org/Badge/' + a.b + '.png' : '', icg: a.b ? 'https://media.retroachievements.org/Badge/' + a.b + '_lock.png' : '', u: a.e ? 1 : 0, t: a.e ? ts(a.e) : 0 })) };
      e.story = ACH.storyPick(e.list, null) || []; await raEs(e, 8000); /* el final de la historia se reconoce con el texto original */
    } else return old || null;
  } else if (g.k === 'xb') {
    const t = ctx.xbt && ctx.xbt[g.pfn]; if (!t || !t.titleId) return old || null;
    if (old && old.cur === t.cur && !g.force) return old;
    const r = await jreq('https://achievements.xboxlive.com/users/xuid(' + ctx.xb.xid + ')/achievements?titleId=' + t.titleId + '&maxItems=1000', { headers: { authorization: ctx.xb.auth, 'x-xbl-contract-version': '2', 'accept-language': 'es-AR', accept: 'application/json' }, timeout: 15000 });
    if (r.ok && r.json) { const l = ACH.xbList(r.json); if (l.length) e = { src: 'xbox', list: l, cur: t.cur }; }
  } else if (g.k === 'gog' && g.gid) {
    if (old && !g.force && Date.now() - (old.ts || 0) < 6 * 36e5) return old;
    const cid = await gogClient(g.gid, g.dir || (g.exe ? path.dirname(g.exe) : '')); if (!cid) return old || null;
    const r = await jreq('https://gameplay.gog.com/clients/' + cid + '/users/' + ctx.gog.uid + '/achievements', { headers: { authorization: 'Bearer ' + ctx.gog.tok, accept: 'application/json' }, timeout: 15000 });
    if (r.ok && r.json) { const l = ACH.gogList(r.json); if (l.length) e = { src: 'gog', list: l }; }
  } else if (g.k === 'ep' && g.ns) {
    if (old && !g.force && Date.now() - (old.ts || 0) < 6 * 36e5) return old;
    const q = async (query, variables) => { for (const u of ['https://store.epicgames.com/graphql', 'https://graphql.epicgames.com/graphql']) { try { const r = await jreq(u, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'bearer ' + ctx.ep.tok, 'user-agent': UA_CHROME }, body: JSON.stringify({ query, variables }), timeout: 15000 }); if (r.ok && r.json && r.json.data) return r.json; } catch (err) {} } return null; };
    const sj = await q(ACH.EPQ_SCHEMA, { sandboxId: g.ns, locale: 'es-MX' });
    if (sj) { const uj = await q(ACH.EPQ_USER, { epicAccountId: ctx.ep.acc, sandboxId: g.ns }); const l = ACH.epList(sj, uj); if (l.length) e = { src: 'epic', list: l }; }
  }
  /* logros de Football Life guardados por error en otro PES */
  if (!e && old && old.src === 'fl' && g.k === 'emu' && !flIs(String(g.nm || '') + ' ' + path.basename(String(g.exe || '')))) { delete C.g[g.id]; achSave(); return null; }
  if (!e) return old || null;
  let pct = null;
  if (e.app) { pct = await achPct(e.app); if (pct) e.list.forEach((a) => { if (typeof pct[a.id] === 'number') a.p = pct[a.id]; }); }
  e.story = e.story || ACH.storyPick(e.list, pct) || [];
  e.ts = Date.now();
  if (old && old.src === e.src && JSON.stringify([old.list, old.story, old.partial, old.cur, old.app]) === JSON.stringify([e.list, e.story, e.partial, e.cur, e.app])) { old.ts = e.ts; return old; } /* sin cambios: no se reescribe el archivo cada pocos segundos */
  C.g[g.id] = e; achSave();
  return e;
}
let achBusy = null;
async function achSync(list) {
  if (achBusy) { try { await achBusy; } catch (e) {} }
  const run = (async () => {
    const C = achLoad(), ctx = {};
    const root = STEAM_REG || (await steamRegLoad().catch(() => '')) || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Steam' : '');
    ctx.acc = root ? ACH.steamAccount(fs, path, root) : null;
    if (list.some((g) => g.k === 'xb')) {
      try {
        ctx.xb = await xbAuth(false);
        if (ctx.xb) { const th = await jreq('https://titlehub.xboxlive.com/users/xuid(' + ctx.xb.xid + ')/titles/titlehistory/decoration/achievement?maxItems=2000', { headers: { authorization: ctx.xb.auth, 'x-xbl-contract-version': '2', accept: 'application/json' }, timeout: 15000 }); ctx.xbt = {}; ((th.json && th.json.titles) || []).forEach((t) => { if (t.pfn) ctx.xbt[t.pfn] = { titleId: t.titleId, cur: t.achievement ? t.achievement.currentAchievements : -1 }; }); }
      } catch (e) {}
    }
    if (list.some((g) => g.k === 'ep')) { try { ctx.ep = await epAuth(false); } catch (e) {} }
    if (list.some((g) => g.k === 'gog')) { try { ctx.gog = await gogAuth(false); } catch (e) {} }
    const out = {}; let i = 0;
    const work = async () => { while (i < list.length) { const g = list[i++]; if ((g.k === 'xb' && !ctx.xb) || (g.k === 'ep' && !ctx.ep) || (g.k === 'gog' && !ctx.gog)) { const o = C.g[g.id]; if (o) out[g.id] = achSum(o); continue; } try { const e = await achOne(g, ctx); if (e) out[g.id] = achSum(e); else out[g.id] = null; } catch (err) {} } };
    await Promise.all([work(), work(), work(), work()]);
    return { ok: true, sum: out, xb: !!acctGet('xb'), ep: !!acctGet('ep'), gog: !!acctGet('gog') };
  })();
  achBusy = run; try { return await run; } finally { if (achBusy === run) achBusy = null; }
}
/* un logro puntual por su nombre en inglés: el texto y el ícono salen de la lista oficial de Steam (se pide una sola vez y se guarda);
   el estado, de los logros ya leídos del juego id. Sin coincidencia exacta devuelve a:null, nunca un logro parecido */
const ACHAPI = new Map();
function achOfi(app, lang) {
  const k = app + '|' + lang; if (!ACHAPI.has(k)) { ACHAPI.set(k, (async () => { const r = await jreq('https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?appid=' + app + '&language=' + lang, { timeout: 15000 }); if (!r.json || !r.json.response) throw 0; return r.json.response.achievements || []; })()); setTimeout(() => ACHAPI.delete(k), 120000); }
  return ACHAPI.get(k);
}
async function achFind(id, app, name) {
  const C = achLoad(), e = id ? C.g[id] : null, list = (e && e.list) || []; C.ofi = C.ofi || {}; const k = app + '|' + name; let o = C.ofi[k];
  if (app && (!o || (o.no && Date.now() - o.ts > 30 * 864e5))) {
    try {
      const en = await achOfi(app, 'english'), x = ACH.findAch(en.map((a) => ({ id: a.internal_name, n: a.localized_name })), name);
      if (!x) o = { no: 1, ts: Date.now() };
      else { const a = (await achOfi(app, 'latam')).find((q) => q.internal_name === x.id) || en.find((q) => q.internal_name === x.id); o = { id: x.id, n: a.localized_name || x.n, d: a.localized_desc || '', ic: a.icon ? 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + app + '/' + a.icon : '', ts: Date.now() }; }
      C.ofi[k] = o; achSave();
    } catch (err) {}
  }
  const m = (o && o.id && list.find((a) => String(a.id).toLowerCase() === o.id.toLowerCase())) || ACH.findAch(list, name) || (o && o.id && ACH.findAch(list, o.n));
  if (!m && !(o && o.id)) return { ok: !!o || !!list.length, a: null };
  return { ok: true, a: { n: (o && o.n) || m.n, d: (o && o.d) || (m && m.d) || '', ic: (o && o.ic) || (m && m.ic) || '', u: m && m.u ? 1 : 0, t: (m && m.t) || 0 } };
}
function achCached() { const C = achLoad(), out = {}; for (const id in C.g) { const s = achSum(C.g[id]); if (s) out[id] = s; } return { ok: true, sum: out, xb: !!acctGet('xb'), ep: !!acctGet('ep'), gog: !!acctGet('gog') }; }
/* GOG: juegos instalados (los registra el instalador de GOG en el registro de Windows) */
function parseGogReg(t) {
  const out = []; let cur = null;
  for (const raw of String(t || '').split(/\r?\n/)) {
    if (/^HKEY_/i.test(raw.trim())) { cur = {}; out.push(cur); continue; }
    const m = /^\s+(\w+)\s+REG_\w+\s+(.*)$/.exec(raw); if (m && cur) cur[m[1].toLowerCase()] = m[2].trim();
  }
  return out.filter((x) => x.gameid && x.gamename && x.exe).map((x) => ({ id: 'gog_' + x.gameid, name: x.gamename.replace(/\s+/g, ' ').trim(), exe: x.exe, dir: x.path || path.dirname(x.exe) }));
}
function scanGog() {
  return new Promise((res) => {
    if (process.platform !== 'win32') return res({ found: false, list: [] });
    execFile('reg', ['query', 'HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games', '/s'], { windowsHide: true, timeout: 8000, maxBuffer: 4e6 }, (e, so) => {
      if (e || !so) return res({ found: false, list: [] });
      const list = parseGogReg(so).filter((x) => { try { return fs.existsSync(x.exe); } catch (er) { return false; } });
      res({ found: list.length > 0, list });
    });
  });
}
function scanEpic() {
  const out = [], dir = path.join(process.env.ProgramData || 'C:\\ProgramData', 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests');
  let files = []; try { files = fs.readdirSync(dir); } catch (e) { return { found: false, list: [] }; }
  for (const f of files) {
    if (!/\.item$/i.test(f)) continue;
    try {
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, ''));
      if (!j.DisplayName || !j.AppName) continue;
      if (j.bIsIncompleteInstall) { out.push({ id: 'ep_' + j.AppName, name: j.DisplayName, inc: 1 }); continue; }
      if (j.MainGameAppName && j.MainGameAppName !== j.AppName) continue;
      if ((j.AppCategories || []).length && !(j.AppCategories || []).includes('games')) continue;
      const exe = j.LaunchExecutable ? path.join(j.InstallLocation || '', j.LaunchExecutable) : '';
      const uri = 'com.epicgames.launcher://apps/' + encodeURIComponent((j.CatalogNamespace || '') + ':' + (j.CatalogItemId || '') + ':' + j.AppName) + '?action=launch&silent=true';
      out.push({ id: 'ep_' + j.AppName, name: j.DisplayName, exe, uri, size: j.InstallSize ? (j.InstallSize / 1073741824).toFixed(1) + ' GB' : '' });
    } catch (e) {}
  }
  return { found: true, list: out };
}
function scanXbox() {
  return new Promise((res) => {
    const ps = "Get-AppxPackage | Where-Object { $_.InstallLocation -and ((Test-Path (Join-Path $_.InstallLocation 'MicrosoftGame.config')) -or $_.InstallLocation -like '*XboxGames*') } | ForEach-Object { [pscustomobject]@{N=$_.Name;F=$_.PackageFamilyName;L=$_.InstallLocation} } | ConvertTo-Json -Compress";
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, maxBuffer: 8e6, timeout: 30000 }, (err, outp) => {
      if (err) return res({ found: false, list: [] });
      let arr; try { arr = JSON.parse(outp.trim() || '[]'); } catch (e) { return res({ found: false, list: [] }); }
      if (!Array.isArray(arr)) arr = [arr];
      const list = [];
      for (const p of arr) {
        if (!p || !p.L) continue;
        let name = '', exe = '', appId = 'Game';
        const cfg = (() => { try { return fs.readFileSync(path.join(p.L, 'MicrosoftGame.config'), 'utf8'); } catch (e) { return ''; } })();
        const man = (() => { try { return fs.readFileSync(path.join(p.L, 'AppxManifest.xml'), 'utf8'); } catch (e) { return ''; } })();
        let m = /DefaultDisplayName="([^"]+)"/.exec(cfg); if (m && !/^ms-resource/i.test(m[1])) name = m[1];
        if (!name && /XboxGames/i.test(p.L)) { const parts = p.L.split(/[\\/]/); const i = parts.findIndex(x => /^XboxGames$/i.test(x)); if (i >= 0 && parts[i + 1]) name = parts[i + 1]; }
        if (!name) name = p.N.replace(/^[^.]+\./, '').replace(/([a-z])([A-Z])/g, '$1 $2');
        m = /<Executable[^>]*Name="([^"]+\.exe)"/i.exec(cfg); if (m) exe = path.join(p.L, m[1]);
        m = /<Application[^>]*Id="([^"]+)"/i.exec(man); if (m) appId = m[1];
        if (!cfg && !/XboxGames/i.test(p.L)) continue;
        list.push({ id: 'xb_' + p.F, name, exe, dir: p.L, shellApp: 'shell:AppsFolder\\' + p.F + '!' + appId });
      }
      res({ found: true, list });
    });
  });
}

/* ---------- copias de seguridad ---------- */
function writeBackup({ dir, json }) {
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'WINTER-copia.json'), tmp = f + '.tmp';
  fs.writeFileSync(tmp, json, 'utf8');
  /* la copia anterior queda como WINTER-copia-anterior.json: si alguna vez se guardara una copia con datos dañados, siempre queda la previa */
  try { if (fs.existsSync(f)) { const prev = fs.readFileSync(f, 'utf8'); JSON.parse(prev); fs.writeFileSync(path.join(dir, 'WINTER-copia-anterior.json'), prev, 'utf8'); } } catch (e) {}
  fs.renameSync(tmp, f);
  /* prueba de vida: se vuelve a leer lo que quedó en el disco y tiene que coincidir con lo que se mandó */
  const back = fs.readFileSync(f, 'utf8');
  if (back.length !== json.length) throw new Error('La copia quedó incompleta (se escribió ' + back.length + ' de ' + json.length + ' caracteres)');
  JSON.parse(back);
  return f;
}
/* estado de la carpeta y del archivo de copias (sin escribir nada importante) */

function bkRead(dir) {
  const f = path.join(String(dir || ''), 'WINTER-copia.json'); let st; try { st = fs.statSync(f); } catch (e) { return { ok: false, err: 'nofile' }; }
  if (!st.size) return { ok: false, err: 'empty' };
  let t; try { t = fs.readFileSync(f, 'utf8'); const j = JSON.parse(t); if (!j || !j.winteer2) return { ok: false, err: 'bad' }; } catch (e) { return { ok: false, err: 'bad' }; }
  let games = 0; try { games = fs.readdirSync(path.join(dir, 'Partidas'), { withFileTypes: true }).filter(d => d.isDirectory()).length; } catch (e) {}
  return { ok: true, json: t, mtime: st.mtimeMs, games };
}
function bkCheck({ dir, deep }) {
  const out = { ok: false, err: '', exists: false, bytes: 0, mtime: 0, free: -1, games: 0 };
  try {
    if (!dir) { out.err = 'No hay una carpeta de copias elegida'; return out; }
    if (!fs.existsSync(dir)) { out.err = 'La carpeta de copias no existe (¿se desconectó el disco o el pendrive?)'; return out; }
    try { const t = path.join(dir, '.wt-prueba'); fs.writeFileSync(t, 'x'); fs.unlinkSync(t); } catch (e) { out.err = 'No se puede escribir en la carpeta de copias'; return out; }
    try { const s = fs.statfsSync(dir); out.free = Number(s.bavail) * Number(s.bsize); } catch (e) {}
    const f = path.join(dir, 'WINTER-copia.json');
    if (!fs.existsSync(f)) { out.err = 'Todavía no hay ningún archivo de copia'; return out; }
    const st = fs.statSync(f); out.exists = true; out.bytes = st.size; out.mtime = st.mtimeMs;
    if (!st.size) { out.err = 'El archivo de copia está vacío'; return out; }
    if (deep) {
      let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { out.err = 'El archivo de copia está dañado y no se puede abrir'; return out; }
      if (!j || typeof j !== 'object' || !j.winteer2) { out.err = 'El archivo de copia no tiene tus datos adentro'; return out; }
      try { const s = JSON.parse(j.winteer2); out.games = Array.isArray(s.G) ? s.G.length : (Array.isArray(s.games) ? s.games.length : 0); } catch (e) { out.err = 'Los datos de la copia están dañados'; return out; }
    }
    if (out.free >= 0 && out.free < st.size * 3 + 50 * 1024 * 1024) { out.err = 'Queda poco lugar libre en el disco de las copias'; return out; }
    out.ok = true; return out;
  } catch (e) { out.err = String((e && e.message) || e).slice(0, 120); return out; }
}

/* ---------- IGDB (Twitch) ---------- */
let igTok = { tok: '', exp: 0, key: '' }, igChain = Promise.resolve();
async function igToken(id, secret) {
  const key = id + ':' + secret;
  if (igTok.key === key && Date.now() < igTok.exp) return igTok.tok;
  const r = await nfetch('https://id.twitch.tv/oauth2/token?client_id=' + encodeURIComponent(id) + '&client_secret=' + encodeURIComponent(secret) + '&grant_type=client_credentials', { method: 'POST' });
  if (!r.ok) throw new Error('auth');
  const j = await r.json();
  igTok = { tok: j.access_token, exp: Date.now() + Math.max(60, j.expires_in - 3600) * 1000, key };
  return igTok.tok;
}
function igq(id, secret, endpoint, body) {
  const run = async () => {
    const tok = await igToken(id, secret);
    const r = await nfetch('https://api.igdb.com/v4/' + endpoint, { method: 'POST', headers: { 'Client-ID': id, Authorization: 'Bearer ' + tok, 'content-type': 'text/plain', accept: 'application/json' }, body });
    if (r.status === 401) { igTok.exp = 0; throw new Error('auth'); }
    if (!r.ok) throw new Error('igdb ' + r.status);
    return r.json();
  };
  const p = igChain.then(() => new Promise(r => setTimeout(r, 280))).then(run);
  igChain = p.catch(() => {});
  return p;
}
const siteLabel = (u) => {
  let h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return null; }
  if (/(^|\.)(twitter|x)\.com$/.test(h)) return 'X';
  if (/instagram\.com$/.test(h)) return 'Instagram';
  if (/facebook\.com$/.test(h)) return 'Facebook';
  if (/youtube\.com$|youtu\.be$/.test(h)) return 'YouTube';
  if (/twitch\.tv$/.test(h)) return 'Twitch';
  if (/reddit\.com$/.test(h)) return 'Reddit';
  if (/discord\.(gg|com)$/.test(h)) return 'Discord';
  if (/linkedin\.com$/.test(h)) return 'LinkedIn';
  if (/wikipedia\.org$|wikia\.|fandom\.com$|steampowered\.com$|epicgames\.com$|gog\.com$|itch\.io$|apple\.com$|play\.google\.com$|igdb\.com$|bsky\.app$|tiktok\.com$/.test(h)) return null;
  return 'Web';
};
const links = (arr) => { const out = [], seen = new Set(); for (const w of (arr || [])) { const l = siteLabel(w.url || ''); if (l && !seen.has(l)) { seen.add(l); out.push([l, w.url]); } } return out; };
async function igdbVid({ id, secret, name, app }) {
  const nrm = (x) => (x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let gid = 0;
  if (app) {
    for (const cond of ['external_game_source = 1', 'category = 1']) {
      try { const ex = await igq(id, secret, 'external_games', `fields game; where uid = "${app}" & ${cond}; limit 1;`); if (ex[0] && ex[0].game) gid = ex[0].game; break; }
      catch (e) { if (String(e.message) === 'auth') throw e; }
    }
  }
  if (!gid) {
    const n = (name || '').replace(/[™®©]/g, '').replace(/"/g, '').trim(), n0 = nrm(n);
    const r = await igq(id, secret, 'games', `search "${n}"; fields name; limit 8;`);
    const g = r.find(x => nrm(x.name) === n0) || r.find(x => nrm(x.name).startsWith(n0) || n0.startsWith(nrm(x.name)));
    if (g) gid = g.id;
  }
  if (!gid) return { v: '' };
  const r = await igq(id, secret, 'games', `fields videos.video_id,videos.name; where id = ${gid}; limit 1;`);
  const vs = (r[0] && r[0].videos) || [];
  const pick = vs.find(v => /trailer|launch|release/i.test(v.name || '')) || vs[0];
  return { v: pick ? pick.video_id : '' };
}
async function igdbChars({ id, secret, name, app }) {
  const nrm = (x) => (x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let gid = 0;
  if (app) for (const cond of ['external_game_source = 1', 'category = 1']) {
    try { const ex = await igq(id, secret, 'external_games', `fields game; where uid = "${app}" & ${cond}; limit 1;`); if (ex[0] && ex[0].game) gid = ex[0].game; break; }
    catch (e) { if (String(e.message) === 'auth') throw e; }
  }
  if (!gid) {
    const n = (name || '').replace(/[™®©]/g, '').replace(/"/g, '').trim(), n0 = nrm(n);
    const r = await igq(id, secret, 'games', `search "${n}"; fields name; limit 8;`);
    const g = r.find((x) => nrm(x.name) === n0) || r.find((x) => nrm(x.name).startsWith(n0) || n0.startsWith(nrm(x.name)));
    if (g) gid = g.id;
  }
  if (!gid) return { list: [] };
  const r = await igq(id, secret, 'characters', `fields name,mug_shot.image_id; where games = (${+gid}); limit 60;`);
  return { list: r.filter((x) => x.name && x.mug_shot && x.mug_shot.image_id).map((x) => ({ n: x.name, i: x.mug_shot.image_id })) };
}
async function igdb({ id, secret, name, app }) {
  const F = 'game_modes.slug,platforms,category,parent_game,version_parent,name,slug,summary,storyline,first_release_date,total_rating,url,genres.name,themes.name,cover.image_id,artworks.image_id,screenshots.image_id,websites.url,involved_companies.developer,involved_companies.publisher,involved_companies.company.name,involved_companies.company.websites.url';
  let g = null;
  const nrm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (app) {
    for (const cond of ['external_game_source = 1', 'category = 1']) {
      try {
        const ex = await igq(id, secret, 'external_games', `fields game; where uid = "${app}" & ${cond}; limit 1;`);
        if (ex[0] && ex[0].game) { const r = await igq(id, secret, 'games', `fields ${F}; where id = ${ex[0].game}; limit 1;`); g = r[0]; }
        break;
      } catch (e) { if (String(e.message) === 'auth') throw e; }
    }
  }
  if (!g) {
    const n = name.replace(/[™®©]/g, '').replace(/"/g, '').trim();
    const r = await igq(id, secret, 'games', `search "${n}"; fields ${F}; limit 8;`);
    const n0 = nrm(n);
    g = r.find(x => nrm(x.name) === n0) || r.find(x => nrm(x.name).startsWith(n0) || n0.startsWith(nrm(x.name))) || (n0.length >= 5 ? r.find(x => nrm(x.name).length >= 5 && (nrm(x.name).includes(n0) || n0.includes(nrm(x.name)))) : null) || null;
  }
  /* preferir la version de PC: si lo hallado no es de PC (port/consola), buscar la de PC */
  const hasPC = (x) => x && (x.platforms || []).some(pl => (pl && pl.id !== undefined ? pl.id : pl) === 6);
  if (g && !hasPC(g)) {
    try {
      const n = name.replace(/[™®©]/g, '').replace(/"/g, '').trim(), n0 = nrm(n);
      const pool = [];
      const par = g.version_parent || g.parent_game;
      if (par) { const r0 = await igq(id, secret, 'games', `fields ${F}; where id = ${par}; limit 1;`); if (r0[0]) pool.push(r0[0]); }
      const r1 = await igq(id, secret, 'games', `search "${n}"; fields ${F}; where platforms = (6); limit 10;`);
      pool.push(...r1);
      const best = pool.find(x => hasPC(x) && nrm(x.name) === n0 && (x.category === 0 || x.category === undefined)) || pool.find(x => hasPC(x) && nrm(x.name) === n0) || pool.find(x => hasPC(x) && (nrm(x.name).startsWith(n0) || n0.startsWith(nrm(x.name))));
      if (best && (best.summary || !g.summary)) g = best;
    } catch (e) { if (String(e.message) === 'auth') throw e; }
  }
  if (!g) return { none: true };
  const comps = (g.involved_companies || []);
  const co = (flag) => comps.filter(c => c[flag] && c.company).slice(0, 3).map(c => ({ n: c.company.name, s: links(c.company.websites) }));
  const txt = [g.summary, g.storyline].filter(Boolean).map(t => t.trim()).join('\n\n');
  const im = (x) => x && x[0] ? x[0].image_id : '';
  return { d: txt, u: g.url || '', dev: co('developer'), pub: co('publisher'), gl: links(g.websites), gen: [...(g.genres || []), ...(g.themes || [])].map(x => x.name).slice(0, 5), pcv: 1, gm: (g.game_modes || []).map(x => ({ 'single-player': 'un jugador', 'co-operative': 'cooperativo', multiplayer: 'multijugador' })[x.slug]).filter(Boolean), rt: g.total_rating || 0, rel: g.first_release_date || 0, ig: { cover: g.cover ? g.cover.image_id : '', art: im(g.artworks), shot: im(g.screenshots) }, igs: [...(g.screenshots || []), ...(g.artworks || [])].map((x) => x && x.image_id).filter(Boolean).slice(0, 14) };
}


/* ---------- portadas y datos de los juegos del catálogo propio (IGDB por título, con caché en disco) ---------- */
let scMem = null, scTimer = null;
const scFile = () => path.join(app.getPath('userData'), 'srccovers.json');
function scLoad() { if (!scMem) { try { scMem = JSON.parse(fs.readFileSync(scFile(), 'utf8')); } catch (e) { scMem = {}; } } return scMem; }
function scSave() { clearTimeout(scTimer); scTimer = setTimeout(() => { try { fs.writeFileSync(scFile() + '.tmp', JSON.stringify(scMem)); fs.renameSync(scFile() + '.tmp', scFile()); } catch (e) {} }, 1500); }
/* ---------- versión de prueba (beta): solo se usa si fue armada sobre esta misma versión ---------- */
function betaPage() {
  try {
    const dir = path.join(app.getPath('userData'), 'beta'), src = path.join(dir, 'index.html');
    if (!fs.existsSync(src)) return null;
    let base = ''; try { base = fs.readFileSync(path.join(dir, 'base.txt'), 'utf8').trim(); } catch (e) {}
    if (base !== app.getVersion()) return null;
    let h = fs.readFileSync(src, 'utf8');
    const b = pathToFileURL(__dirname).href.replace(/\/?$/, '/');
    h = h.replace(/<head[^>]*>/i, (x) => x + '<base href="' + b + '">');
    const out = path.join(dir, '_run.html'); fs.writeFileSync(out, h); return out;
  } catch (e) { return null; }
}

/* ---------- navegador + descargas ---------- */
const WEB_PART = 'persist:wt-web';
const WDL = new Map(); let wdlN = 0, webOk = false;
/* cerrar WINTER con algo bajando lo deja en la bandeja hasta que termine (si no está activado «segundo plano», después se cierra solo) */
let dlHold = null;
const dlBusy = () => [...WDL.values()].some((d) => d.state === 'run' || d.state === 'move' || d.state === 'unz');
function dlHoldOff() { if (!dlHold) return; clearInterval(dlHold); dlHold = null; }
function dlHoldOn() { mkTray(); try { tray && tray.setToolTip('WINTER · Descargando'); } catch (e) {} if (dlHold) return; let idle = 0;
  dlHold = setInterval(() => { if (win && win.isVisible()) { dlHoldOff(); try { tray && tray.setToolTip('WINTER'); } catch (e) {} if (!cfg.bg) rmTray(); return; }
    idle = dlBusy() ? 0 : idle + 1; if (idle < 3) return; dlHoldOff(); try { tray && tray.setToolTip('WINTER'); } catch (e) {} if (!cfg.bg) { quitting = true; app.quit(); } }, 4000); }
const wsend = (m) => { if (win && !win.isDestroyed()) win.webContents.send('webdl', m); };
const wdlSafe = (n) => { n = String(n || 'archivo').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '').trim(); return n || 'archivo'; };
function wdlUniq(dir, name) { let p = path.join(dir, name); if (!fs.existsSync(p)) return p; const e = path.extname(name), b = path.basename(name, e); for (let i = 1; i < 500; i++) { p = path.join(dir, b + ' (' + i + ')' + e); if (!fs.existsSync(p)) return p; } return p; }

/* ---------- descarga en partes (varias conexiones a la vez, como un gestor de descargas) ---------- */
const WDL_SEG = false; /* descarga en varias conexiones: APAGADA. Con BuzzHeavier dejaba la descarga en 0 B; se reactiva solo cuando se pruebe contra el servidor real */
const WDL_CONN = 8, WDL_BLK = 4 * 1024 * 1024, WDL_MIN = 16 * 1024 * 1024;
function wdlProbe(ses, url, ref) {
  return new Promise((resolve) => {
    let done = false, rq = null; const end = (v) => { if (done) return; done = true; clearTimeout(tm); try { rq && rq.abort(); } catch (e) {} resolve(v); };
    const tm = setTimeout(() => end(null), 9000);
    try {
      rq = net.request({ url, session: ses, useSessionCookies: true, redirect: 'follow' });
      rq.setHeader('Range', 'bytes=0-0'); if (ref) rq.setHeader('Referer', ref);
      rq.on('response', (r) => { const cr = String(r.headers['content-range'] || ''), m = /\/(\d+)\s*$/.exec(cr); if (r.statusCode === 206 && m) end({ total: +m[1] }); else end(null); r.on('data', () => {}); r.on('error', () => end(null)); });
      rq.on('error', () => end(null)); rq.end();
    } catch (e) { end(null); }
  });
}
async function wdlStart(d, wsend) {
  const sz = d.item.getTotalBytes();
        /* vigilante: si no llega ningún dato (enlace vencido o servidor caído) se corta y se avisa, en vez de quedar en 0 % para siempre */
        d.wdB = -1; d.wdT = Date.now();
        d.wd = setInterval(() => {
          try {
            if (d.state !== 'run') { clearInterval(d.wd); return; }
            const paused = d.seg ? d.paused : (d.item && d.item.isPaused());
            if (paused) { d.wdT = Date.now(); return; }
            const got = d.seg ? d.got : d.item.getReceivedBytes();
            if (got !== d.wdB) { d.wdB = got; d.wdT = Date.now(); return; }
            if (Date.now() - d.wdT < (got > 0 ? 60000 : 35000)) return;
            clearInterval(d.wd); d.stall = 1; d.state = 'cancel';
            if (d.seg) d.stop(true); else { try { d.item.cancel(); } catch (e) {} }
            setTimeout(() => { WDL.delete(d.id); wsend({ id: d.id, st: 'err', msg: got > 0 ? 'La descarga se quedó sin datos. Probá de nuevo.' : 'El enlace no respondió (puede haber vencido). Volvé a tocar Descargar para generar uno nuevo.' }); }, 400);
          } catch (e) { clearInterval(d.wd); }
        }, 5000);
        let seg = false;
        try {
          const chain = d.item.getURLChain(), url = chain[chain.length - 1] || d.item.getURL(); let ref = ''; try { ref = new URL(chain[0] || url).origin + '/'; } catch (e) {}
          if (WDL_SEG && /^https?:/i.test(url) && (sz <= 0 || sz >= WDL_MIN)) {
            const pr = await wdlProbe(session.fromPartition(d.vt ? 'persist:wt-vault' : WEB_PART), url, ref);
            if (pr && pr.total >= WDL_MIN && (sz <= 0 || Math.abs(pr.total - sz) < 4096) && d.state === 'run') {
              seg = wdlSegRun(d, session.fromPartition(d.vt ? 'persist:wt-vault' : WEB_PART), url, pr.total, ref, wsend);
              if (seg) {
                /* prueba: la descarga normal queda en pausa de reserva; si en 10 s no llegan datos por varias conexiones, se aborta y sigue la normal */
                d.seg = true; const dbgLog = (t) => { try { logAppend(path.join(app.getPath('userData'), 'dl-debug.log'), new Date().toISOString() + ' ' + t + '\n'); } catch (e) {} };
                setTimeout(() => {
                  try {
                    if (d.state !== 'run' || !d.seg) return;
                    if (d.got > 65536) { try { d.item.cancel(); } catch (e) {} dbgLog('varias conexiones OK ' + d.got + ' B en 10 s · ' + url.slice(0, 80)); return; }
                    dbgLog('varias conexiones sin datos (' + (d.dbg || 'sin respuesta') + '), vuelvo a la normal · ' + url.slice(0, 80));
                    d.noFin = 1; d.cancelled = true; d.reqs.forEach((q) => { try { q.abort(); } catch (e) {} });
                    d.seg = false; setTimeout(() => { try { fs.unlinkSync(d.tmp); } catch (e) {} }, 1500);
                    d.lastT = Date.now(); d.last = 0; d.item.resume();
                  } catch (e) {}
                }, 10000);
              }
            }
          }
        } catch (e) { seg = false; }
        if (!seg) { try { d.item.resume(); } catch (e) {} }
  return seg;
}
const WDL_RE = [];
function wdlSegRun(d, ses, url, total, ref, send) {
  const nb = Math.ceil(total / WDL_BLK), blocks = [];
  for (let i = 0; i < nb; i++) blocks.push({ s: i * WDL_BLK, e: Math.min(total, (i + 1) * WDL_BLK) - 1, got: 0, tries: 0, busy: false, ok: false });
  d.seg = true; d.paused = false; d.cancelled = false; d.reqs = new Set(); d.got = 0; d.left = nb; d.failed = '';
  let fd = -1; try { fd = fs.openSync(d.tmp, 'w'); fs.ftruncateSync(fd, total); } catch (e) { return false; }
  d.fd = fd; let last = 0, lastT = Date.now(), spd = 0;
  const tick = setInterval(() => { const now = Date.now(), dt = (now - lastT) / 1000; if (dt <= 0) return; const inst = (d.got - last) / dt; spd = spd ? spd * .7 + inst * .3 : inst; last = d.got; lastT = now; d.speed = d.paused ? 0 : spd; send({ id: d.id, st: d.paused ? 'pause' : 'prog', got: d.got, size: total, speed: d.speed }); }, 400);
  const fetchBlock = (b) => new Promise((resolve, reject) => {
    let rq; try { rq = net.request({ url, session: ses, useSessionCookies: true, redirect: 'follow' }); } catch (e) { return reject(e); }
    d.reqs.add(rq); let st; const arm = () => { clearTimeout(st); st = setTimeout(() => { try { rq.abort(); } catch (e) {} }, 25000); }; arm(); const fin = (e) => { clearTimeout(st); d.reqs.delete(rq); e ? reject(e) : resolve(); };
    rq.setHeader('Range', 'bytes=' + (b.s + b.got) + '-' + b.e); if (ref) rq.setHeader('Referer', ref);
    rq.on('response', (r) => {
      if (r.statusCode !== 206) { d.dbg = 'HTTP ' + r.statusCode; r.on('data', () => {}); return fin(Object.assign(new Error('El servidor no permite bajar en partes'), { fatal: true })); }
      r.on('data', (ch) => { arm(); try { fs.writeSync(d.fd, ch, 0, ch.length, b.s + b.got); b.got += ch.length; d.got += ch.length; } catch (e) { try { rq.abort(); } catch (x) {} fin(Object.assign(new Error('No se pudo escribir en el disco'), { fatal: true })); } });
      r.on('end', () => fin(b.got >= b.e - b.s + 1 ? null : new Error('corte'))); r.on('error', (e) => fin(e)); r.on('aborted', () => fin(new Error('corte')));
    });
    rq.on('error', (e) => fin(e)); rq.on('abort', () => fin(new Error('abort'))); rq.end();
  });
  const finish = (st) => { clearInterval(tick); try { d.reqs.forEach((q) => { try { q.abort(); } catch (e) {} }); } catch (e) {} try { fs.closeSync(d.fd); } catch (e) {} d.fd = -1; if (d.noFin) return; d.fin(st); };
  d.stop = (cancel) => { if (cancel) { d.cancelled = true; } else d.paused = true; d.reqs.forEach((q) => { try { q.abort(); } catch (e) {} }); };
  const worker = async () => {
    while (!d.cancelled && d.left > 0 && !d.failed) {
      if (d.paused) { await new Promise((r) => setTimeout(r, 200)); continue; }
      const b = blocks.find((x) => !x.ok && !x.busy); if (!b) { await new Promise((r) => setTimeout(r, 150)); continue; }
      b.busy = true;
      try { await fetchBlock(b); b.ok = true; d.left--; }
      catch (e) { if (d.cancelled) break; if (e && e.fatal) { d.failed = e.message; break; } if (d.paused) { b.busy = false; continue; } if (++b.tries > 6) { d.failed = 'La descarga se cortó'; break; } await new Promise((r) => setTimeout(r, 700 * b.tries)); }
      b.busy = false;
    }
  };
  Promise.all(Array.from({ length: Math.min(WDL_CONN, nb) }, worker)).then(() => { if (d.cancelled) finish('cancelled'); else if (d.failed || d.left > 0) finish('interrupted'); else finish('completed'); });
  return true;
}
function wdlMove(d) {
  return new Promise((res, rej) => {
    try { fs.mkdirSync(path.dirname(d.final), { recursive: true }); fs.renameSync(d.tmp, d.final); return res(); } catch (e) { if (!e || e.code !== 'EXDEV') return rej(e); }
    try {
      const tot = fs.statSync(d.tmp).size || 1; let got = 0, lt = 0;
      const rs = fs.createReadStream(d.tmp), ws = fs.createWriteStream(d.final);
      rs.on('data', (c) => { got += c.length; const n = Date.now(); if (n - lt > 250) { lt = n; wsend({ id: d.id, st: 'moving', p: got / tot }); } });
      rs.on('error', rej); ws.on('error', rej);
      ws.on('finish', () => { try { fs.unlinkSync(d.tmp); } catch (e) {} res(); });
      rs.pipe(ws);
    } catch (e) { rej(e); }
  });
}
const UNZ_RE = /\.(zip|rar|7z|tar|gz|tgz|bz2|xz|cab)$/i;
function z7Exe() {
  const pf = [process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean).map(p => path.join(p, '7-Zip', '7z.exe'));
  for (const p of [path.join(process.resourcesPath || '', '7z', '7z.exe'), path.join(__dirname, 'bin7z', '7z.exe'), ...pf]) { try { if (fs.existsSync(p)) return p; } catch (e) {} }
  return '';
}
function z7Run(archive, out, onP, opt) {
  return new Promise((res) => {
    const exe = z7Exe(); let err = '';
    let cp;
    try {
      if (exe) cp = spawn(exe, ['x', '-y', '-bsp1', '-aoa', '-o' + out, ...(opt && opt.password ? ['-p' + opt.password] : []), archive], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      else if (process.platform === 'win32' && /\.zip$/i.test(archive)) cp = spawn('tar', ['-xf', archive, '-C', out], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      else return res({ err: 'No se encontró 7-Zip para descomprimir' });
    } catch (e) { return res({ err: 'No se pudo abrir 7-Zip' }); }
    let lp = -1;
    cp.stdout.on('data', (c) => { const m = String(c).match(/(\d{1,3})%/g); if (m && onP) { const v = parseInt(m[m.length - 1], 10); if (v !== lp && v <= 100) { lp = v; onP(v / 100); } } });
    cp.stderr.on('data', (c) => { err += String(c).slice(0, 400); });
    cp.on('error', () => res({ err: 'No se pudo abrir 7-Zip' }));
    cp.on('close', (code) => res(code === 0 || code === 1 ? { ok: 1 } : { err: /password|Wrong/i.test(err) ? 'El archivo tiene contraseña' : 'El archivo está dañado o no se pudo abrir' }));
  });
}
const z7Sum = (txt) => { let t = 0; for (const b of String(txt).split(/\r?\n\r?\n/)) { if (/^Folder = \+/m.test(b) || /^Attributes = D/m.test(b)) continue; const m = b.match(/^Size = (\d+)/m); if (m) t += parseInt(m[1], 10); } return t; };
function z7Size(archive) {
  return new Promise((res) => {
    const exe = z7Exe(); if (!exe) return res(0);
    let out = '', cp; try { cp = spawn(exe, ['l', '-slt', archive], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return res(0); }
    cp.stdout.on('data', (c) => { out += c; });
    cp.on('error', () => res(0));
    cp.on('close', () => res(z7Sum(out)));
  });
}
const wdlFmt = (n) => n >= 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1048576)) + ' MB';
const EXE_BAD = /unins|uninst|setup|install|redist|vc_?red|dxsetup|dxwebsetup|dotnet|netfx|crash|report|helper|updater|update\b|notif|oalinst|ue4prereq|cef(sub)?process|physx|7z|vulkan|dxcpl|ndp\d|windowsdesktop|sandbox|benchmark|config(ur)?\b|launcherhelper|easyanticheat|eac_|battleye|be_?service|webview2|msedge/i;
const EXE_DIR_BAD = /^(_commonredist|commonredist|redist|redistributables?|directx|vcredist|dotnet|__installer|installer|_redist|support|prerequisites|crashpad|crashreport|3rdparty|thirdparty|engine|mono|monobleedingedge|_data)$/i;
function wdlExes(root) {
  const nrm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const rn = nrm(path.basename(root).replace(/-steamrip\.com|steamrip/ig, ''));
  const out = [];
  const walk = (dir, depth) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 3 && !EXE_DIR_BAD.test(e.name) && !e.name.startsWith('.')) walk(f, depth + 1); continue; }
      if (!/\.exe$/i.test(e.name) || EXE_BAD.test(e.name)) continue;
      let size = 0; try { size = fs.statSync(f).size; } catch (x) { continue; }
      if (size < 200 * 1024) continue;
      const b = nrm(e.name.replace(/\.exe$/i, ''));
      let sc = Math.log10(size) - depth * 0.35;
      if (b.length >= 4 && rn && (rn.includes(b) || b.includes(rn))) sc += 2.2;
      if (/-win(64|32)?-shipping\.exe$/i.test(e.name)) sc += 2;
      out.push({ p: f, rel: path.relative(root, f), size, sc });
    }
  };
  walk(root, 0);
  out.sort((a, b) => b.sc - a.sc);
  const pick = out.length === 1 || (out.length > 1 && out[0].sc - out[1].sc >= 1.2) ? out[0].p : '';
  return { exes: out.slice(0, 8).map(({ p, rel, size }) => ({ p, rel, size })), pick };
}
async function wdlUnz(d, onP) {
  const file = d.final, dir = path.dirname(file);
  const base = path.basename(file).replace(/\.(tar\.(gz|bz2|xz)|tgz|zip|rar|7z|tar|gz|bz2|xz|cab)$/i, '');
  let tmp = path.join(dir, '.wt-unz-' + d.id + '-' + Date.now());
  const rm = (p) => { try { fs.rmSync(p, { recursive: true, force: true }); } catch (e) {} };
  try {
    const need = await z7Size(file);
    if (need > 0) { let free = -1; try { const st = fs.statfsSync(dir); free = st.bsize * st.bavail; } catch (e) {} if (free >= 0 && free < need + 5e7) throw new Error('No hay espacio para descomprimir: necesita ' + wdlFmt(need) + ' y quedan ' + wdlFmt(free)); }
    fs.mkdirSync(tmp, { recursive: true });
    let r = await z7Run(file, tmp, onP); if (!r.ok) throw new Error(r.err);
    let ents = fs.readdirSync(tmp);
    if (ents.length === 1 && /\.tar$/i.test(ents[0]) && !/\.tar$/i.test(path.basename(file))) {
      const t2 = tmp + '-t'; fs.mkdirSync(t2, { recursive: true });
      r = await z7Run(path.join(tmp, ents[0]), t2, onP); rm(tmp); tmp = t2; if (!r.ok) throw new Error(r.err);
      ents = fs.readdirSync(tmp);
    }
    // Descartar lo que traen los repacks de SteamRIP y que no hace falta (redistribuibles, instrucciones, acceso directo a la web)
    const JUNK = /^(_commonredist|read_?me_?instructions\.txt|.*steamrip.*\.(url|lnk|txt))$/i;
    if (ents.some((n) => JUNK.test(n)) && ents.some((n) => !JUNK.test(n) && fs.statSync(path.join(tmp, n)).isDirectory())) {
      for (const n of ents) if (JUNK.test(n)) rm(path.join(tmp, n));
      ents = fs.readdirSync(tmp);
    }
    if (!ents.length) throw new Error('El archivo estaba vacío');
    let src = tmp, name = base;
    if (ents.length === 1 && fs.statSync(path.join(tmp, ents[0])).isDirectory()) { src = path.join(tmp, ents[0]); name = ents[0]; }
    const dest = wdlUniq(dir, wdlSafe(name));
    fs.renameSync(src, dest); if (src !== tmp) rm(tmp);
    return { ok: 1, dest };
  } catch (e) { rm(tmp); return { err: String((e && e.message) || e).slice(0, 120) }; }
}
const AD_URLS = ['https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0&mimetype=plaintext', 'https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts'];
let adHosts = new Set(['buzzonclick.com']), adOn = false, adLoaded = false, adP = null, adBlocked = 0;
function adParse(txt) {
  for (let ln of String(txt).split(/\r?\n/)) {
    ln = ln.replace(/#.*/, '').trim(); if (!ln) continue;
    const pt = ln.split(/\s+/); let h = '';
    if (pt.length >= 2 && /^(0\.0\.0\.0|127\.0\.0\.1)$/.test(pt[0])) h = pt[1]; else if (pt.length === 1) h = pt[0];
    h = h.toLowerCase(); if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(h) && h !== 'localhost') adHosts.add(h);
  }
}
const adHit = (h) => { h = String(h || '').toLowerCase(); for (let d = h; d && d.includes('.'); d = d.slice(d.indexOf('.') + 1)) { if (adHosts.has(d)) return true; } return false; };
const adUrlHit = (u) => { try { return adOn && adHit(new URL(u).hostname); } catch (e) { return false; } };
async function adLoad() {
  const f = path.join(app.getPath('userData'), 'adhosts.txt');
  try { const st = fs.statSync(f); if (Date.now() - st.mtimeMs < 7 * 864e5) { adParse(fs.readFileSync(f, 'utf8')); return; } } catch (e) {}
  let all = '';
  for (const u of AD_URLS) { try { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 30000); const r = await nfetch(u, { signal: ac.signal }); clearTimeout(t); if (r.ok) all += '\n' + await r.text(); } catch (e) {} }
  if (all.length > 5000) { adParse(all); try { fs.writeFileSync(f, all); } catch (e) {} }
  else { try { adParse(fs.readFileSync(f, 'utf8')); } catch (e) {} }
}
/* Catálogo liviano: en las páginas del Catálogo el diseño es de WINTER, así que lo que la página original traía de afuera
   (scripts de terceros, marcos de comentarios y publicidad, fuentes, video) no se descarga. Se conserva lo de Cloudflare. */
const LITE_KEEP = /(^|\.)(cloudflare\.com|cloudflareinsights\.com|steamrip\.com|gstatic\.com|recaptcha\.net|hcaptcha\.com)$/i;
const liteHit = (d) => {
  try {
    const t = d.resourceType; if (t !== 'script' && t !== 'subFrame' && t !== 'font' && t !== 'media') return false;
    let pg = ''; try { pg = d.webContents ? d.webContents.getURL() : ''; } catch (e) {} if (!pg) pg = d.referrer || '';
    if (!/^https?:\/\/([^/]+\.)?steamrip\.com\//i.test(pg)) return false;
    const h = new URL(d.url).hostname; if (t === 'font' || t === 'media') return true;
    return !LITE_KEEP.test(h);
  } catch (e) { return false; }
};
let liteSet = false;
function webReqSet() {
  const ses = session.fromPartition(WEB_PART); liteSet = true;
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    let hit = false; try { if (adOn && adHit(new URL(d.url).hostname)) { hit = true; adBlocked++; } else if (liteHit(d)) hit = true; } catch (e) {}
    cb({ cancel: hit });
  });
}
async function adSet(on) {
  const ses = session.fromPartition(WEB_PART);
  try {
    if (on) {
      if (!adLoaded) { if (!adP) adP = adLoad().catch(() => {}); await adP; adLoaded = true; }
      if (!adOn) { adOn = true; webReqSet(); }
      return adHosts.size;
    }
    if (adOn) { adOn = false; webReqSet(); }
    return 1;
  } catch (e) { adOn = false; return 0; }
}
/* Torrents desde el navegador: enlaces magnet: y archivos .torrent se pasan al motor BitTorrent (se ven en Descargas). */
function webTorrent(u, hint) {
  const note = (t) => wsend({ st: 'note', msg: t });
  try {
    if (!dlEng) { note('Las descargas no están disponibles en esta instalación'); return; }
    let nm = String(hint || '').trim(); try { if (!nm && /^magnet:/i.test(u)) nm = new URL(u).searchParams.get('dn') || ''; } catch (e) {}
    nm = (nm || 'Torrent').replace(/\.torrent$/i, '').slice(0, 120);
    const gid = 'web:' + require('crypto').createHash('sha1').update(String(u)).digest('hex').slice(0, 20);
    Promise.resolve().then(() => dlEng.add({ gid, name: nm, autoInstall: false, localOk: /^file:/i.test(u), files: [{ url: u }] }))
      .then((r) => note(r && r.dup ? '«' + nm + '» ya está en Descargas' : 'Agregué «' + nm + '» a Descargas (BitTorrent)'))
      .catch((e) => note(String((e && e.message) || e).slice(0, 160)));
  } catch (e) { note('No se pudo agregar el torrent'); }
}
let wdlHint = '';
// Captcha de Cloudflare: dentro del navegador integrado suele fallar. Si sigue ahí unos segundos, se abre una ventana
// de navegador normal con la misma sesión para resolverlo; al pasar se cierra sola y la pestaña se recarga ya verificada.
const CF_PROBE = "(()=>{const d=document,b=((d.body&&d.body.innerText)||'').slice(0,500);return !!(d.querySelector('#challenge-form,#challenge-stage,#challenge-running,.cf-turnstile,[name=\"cf-turnstile-response\"],iframe[src*=\"challenges.cloudflare\"]')||/just a moment|checking if you are human|verify you are human|attention required/i.test((d.title||'')+' '+b))})()";
let cfWin = null;
async function webCfCheck(wc) {
  try {
    if (cfWin || wc.isDestroyed()) return;
    if (!(await wc.executeJavaScript(CF_PROBE, true).catch(() => false))) return;
    await new Promise((r) => setTimeout(r, 6000));
    if (cfWin || wc.isDestroyed() || !(await wc.executeJavaScript(CF_PROBE, true).catch(() => false))) return;
    const url = wc.getURL(), ses = session.fromPartition(WEB_PART);
    const w = new BrowserWindow({ width: 560, height: 680, center: true, title: 'WINTER · verificá que sos humano', autoHideMenuBar: true, backgroundColor: '#111', webPreferences: { session: ses, sandbox: true, contextIsolation: true } });
    cfWin = w; let closed = false; w.on('closed', () => { closed = true; cfWin = null; });
    try { w.webContents.setUserAgent(ses.getUserAgent()); } catch (e) {}
    w.loadURL(url).catch(() => {});
    const t0 = Date.now();
    while (!closed && Date.now() - t0 < 180000) {
      await new Promise((r) => setTimeout(r, 900));
      if (closed) break;
      let ch = true, ready = false;
      try { ready = (await w.webContents.executeJavaScript('document.readyState', true)) === 'complete'; ch = await w.webContents.executeJavaScript(CF_PROBE, true); } catch (e) { continue; }
      if (ready && !ch) { try { w.close(); } catch (e) {} try { if (!wc.isDestroyed()) wc.reload(); } catch (e) {} return; }
    }
    try { if (!closed) w.close(); } catch (e) {}
  } catch (e) { cfWin = null; }
}

/* Al apretar «Descargar» en una página con skin (SteamRIP/FitGirl) y abrirse la página del host, se aprieta sola su propio botón Descargar */
const AUTO_SKIN = /(^|\.)(steamrip\.com|fitgirl-repacks\.site)$/i, AUTO_HOST = /(^|\.)(buzzheavier\.com|bzzheavier\.com|bzzhr\.(co|to)|flashbang\.sh|megadb\.net|gofile\.io|datanodes\.to|pixeldrain\.com|mediafire\.com|1fichier\.com|qiwi\.gg|vikingfile\.com|workupload\.com|send\.cm|ddownload\.com)$/i, AUTO = new Map();
const BUZZ = /(^|\.)(buzzheavier\.com|bzzheavier\.com|bzzhr\.(co|to)|flashbang\.sh)$/i;
function autoMark(url, ref) { try { const rh = new URL(ref).hostname, h = new URL(url).hostname; if (AUTO_SKIN.test(rh) && AUTO_HOST.test(h)) AUTO.set(h, Date.now()); } catch (e) {} }
function autoTake(url) { try { const h = new URL(url).hostname; if (!AUTO_HOST.test(h)) return false; const t = AUTO.get(h); if (!BUZZ.test(h)) return !!(t && Date.now() - t < 150000); /* servidores de varios pasos: cada página nueva vuelve a apretar */ if (t && Date.now() - t < 90000) { AUTO.delete(h); return true; } } catch (e) {} return false; }
/* aprieta hasta 3 veces (cada 2,5 s): el primer toque suele abrir solo publicidad. Si la descarga arranca, WINTER cierra la página antes */
const AUTO_JS = "(()=>{let n=0,c=0,last=0;const t=setInterval(()=>{if(++n>45||c>=3){clearInterval(t);return}if(Date.now()-last<2500)return;const l=[...document.querySelectorAll('a,button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&/^\\s*(download|descargar)\\s*$/i.test(e.textContent||'')});if(l[0]){c++;last=Date.now();l[0].click()}},400)})()";
/* otros servidores: espera las cuentas regresivas y aprieta el botón de descarga de cada paso. Si aparece una verificación no toca nada: la resuelve el usuario */
const HOST_JS = `(()=>{let n=0,c=0,last=0;const vis=(e)=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled};
const t=setInterval(()=>{if(++n>300||c>=8){clearInterval(t);return}if(Date.now()-last<3000)return;
if([...document.querySelectorAll('iframe[src*="recaptcha"],iframe[src*="hcaptcha"],iframe[src*="challenges.cloudflare"],.g-recaptcha,.h-captcha,.cf-turnstile')].some(vis))return;
if([...document.querySelectorAll('[id*=count],[class*=count],[id*=second],[class*=second],[id*=timer],[class*=timer]')].some((e)=>vis(e)&&/^\\s*\\d+\\s*$/.test(e.textContent||'')&&+e.textContent>0))return;
let b=[...document.querySelectorAll('#downloadButton')].find(vis);
if(!b)for(const f of document.querySelectorAll('form')){if(!f.querySelector('input[name=op][value^=download]'))continue;b=[...f.querySelectorAll('button,input[type=submit],input[type=button]')].find(vis);if(b)break}
if(!b)b=[...document.querySelectorAll('a,button')].find((e)=>vis(e)&&/^(download|descargar)( file| now)?( *\\(.*\\))?$|^(direct download|click here to download|free download|slow download)/i.test((e.textContent||'').trim()));
if(b){last=Date.now();c++;try{b.click()}catch(e){}}},400)})()`;
function webInit() {
  if (webOk) return; webOk = true;
  const tmpDir = path.join(app.getPath('userData'), 'dl-tmp');
  try { fs.mkdirSync(tmpDir, { recursive: true }); for (const f of fs.readdirSync(tmpDir)) { try { fs.unlinkSync(path.join(tmpDir, f)); } catch (e) {} } } catch (e) {}
  const ses = session.fromPartition(WEB_PART);
  try { ses.setUserAgent(ses.getUserAgent().replace(/\s(Electron|winteer)\/[\d.]+/ig, '')); } catch (e) {}
  try { ses.setPermissionRequestHandler((_wc, _p, cb) => cb(false)); } catch (e) {}
  // Cloudflare mira las pistas de cliente (sec-ch-ua): se saca la marca «Electron» para que el navegador integrado se vea como Chrome común.
  try { ses.webRequest.onBeforeSendHeaders((d, cb) => { try { const h = d.requestHeaders; for (const k of Object.keys(h)) if (/^sec-ch-ua$/i.test(k)) h[k] = String(h[k]).replace(/(^|,\s*)"(Electron|winteer)";v="[^"]*"/ig, '').replace(/^\s*,\s*/, ''); cb({ requestHeaders: h }); } catch (e) { cb({}); } }); } catch (e) {}
  const dlHandler = (VT) => (_e, item) => {
    try {
      const fn = String(item.getFilename() || ''), mt = String(item.getMimeType() || '');
      if (!VT && (/\.torrent$/i.test(fn) || /x-bittorrent/i.test(mt))) {
        const td = path.join(app.getPath('userData'), 'torrents'); fs.mkdirSync(td, { recursive: true });
        const tp = path.join(td, Date.now() + '-' + wdlSafe(fn || 'archivo.torrent').replace(/\.torrent$/i, '') + '.torrent'); item.setSavePath(tp);
        item.once('done', (_ev, st) => { if (st === 'completed') webTorrent(pathToFileURL(tp).href, fn); });
        return;
      }
    } catch (e) {}
    /* descarga pedida de nuevo después de que el usuario terminó de elegir disco y nombre: se adopta con lo que eligió */
    while (WDL_RE.length && Date.now() - WDL_RE[0].t > 60000) WDL_RE.shift();
    let u0 = ''; try { const ch = item.getURLChain(); u0 = ch[0] || item.getURL(); } catch (e) {}
    const ri = WDL_RE.findIndex((x) => !!x.d.vt === !!VT && x.d.url0 === u0), re = ri >= 0 ? WDL_RE.splice(ri, 1)[0] : null;
    let d, id, tmp;
    if (re) { d = re.d; id = d.id; tmp = d.tmp; clearTimeout(re.tm); d.item = item; item.setSavePath(tmp); }
    else {
    let base = tmpDir; if (wdlHint) { try { fs.mkdirSync(wdlHint, { recursive: true }); fs.accessSync(wdlHint, fs.constants.W_OK); base = wdlHint; } catch (e) {} }
    id = ++wdlN; tmp = path.join(base, id + '-' + Date.now() + '.part');
    item.setSavePath(tmp);
    d = { id, item, tmp, vt: !!VT, name: wdlSafe(item.getFilename()), state: 'ask', last: 0, lastT: Date.now(), speed: 0, final: '', askT: Date.now() };
    try { const ch = item.getURLChain(); d.url0 = ch[0] || item.getURL(); } catch (e) { d.url0 = item.getURL(); }
    WDL.set(id, d); d.size0 = item.getTotalBytes();
    /* no se descarga nada todavía: el usuario elige disco, nombre y opciones con calma, y recién al confirmar se pide la descarga */
    item.pause();
    let host = ''; try { host = new URL(item.getURL()).hostname.replace(/^www\./, ''); } catch (e) {}
    wsend({ id, st: 'ask', name: d.name, size: d.size0, host, vt: VT ? 1 : 0 });
    if (d.url0 && /^https?:/i.test(d.url0)) { d.item = null; try { item.cancel(); } catch (e) {} }
    }
    item.on('updated', (_ev, st) => {
      if (d.item !== item || d.state !== 'run' || d.seg) return;
      const now = Date.now(); if (now - d.lastT < 250) return;
      const got = item.getReceivedBytes(), dt = (now - d.lastT) / 1000, inst = dt > 0 ? (got - d.last) / dt : 0;
      d.speed = d.speed ? d.speed * 0.7 + inst * 0.3 : inst; d.last = got; d.lastT = now;
      wsend({ id, st: item.isPaused() ? 'pause' : 'prog', got, size: item.getTotalBytes(), speed: d.speed });
    });
    const fin = async (st) => {
      if (d.stall) { try { fs.unlinkSync(tmp); } catch (e) {} return; }
      if (d.state === 'cancel' || st === 'cancelled') { try { fs.unlinkSync(tmp); } catch (e) {} WDL.delete(id); wsend({ id, st: 'cancel' }); return; }
      if (st !== 'completed' || !d.final) { try { fs.unlinkSync(tmp); } catch (e) {} WDL.delete(id); wsend({ id, st: 'err', msg: 'La descarga se cortó' }); return; }
      d.state = 'move'; wsend({ id, st: 'moving', p: 0 });
      try { await wdlMove(d); } catch (e) { WDL.delete(id); wsend({ id, st: 'err', msg: 'No se pudo guardar el archivo en esa carpeta' }); return; }
      let size = 0; try { size = fs.statSync(d.final).size; } catch (e) {}
      let outPath = d.final, unz = 0, unzErr = '';
      if (d.unz && UNZ_RE.test(d.final)) {
        d.state = 'unz'; wsend({ id, st: 'unz', p: 0 });
        const r = await wdlUnz(d, (p) => wsend({ id, st: 'unz', p }));
        if (r.ok) { outPath = r.dest; unz = 1; if (d.del) { try { fs.unlinkSync(d.final); } catch (e) {} } } else unzErr = r.err || 'No se pudo descomprimir';
      }
      let ex = { exes: [], pick: '' };
      if (unz && d.lib) { try { ex = wdlExes(outPath); } catch (e) {} }
      WDL.delete(id);
      wsend({ id, st: 'done', path: outPath, size, unz, unzErr, exes: ex.exes, pick: ex.pick, lib: !!d.lib, vt: VT ? 1 : 0 });
      try { if (!VT && (!win || win.isDestroyed() || !win.isVisible() || !win.isFocused())) shotToast(null, d.name, 'dl', unz ? (ex.pick ? 'Descomprimido y agregado a tu Biblioteca' : ex.exes.length ? 'Descomprimido · falta elegir el .exe' : 'Descomprimido y listo') : unzErr ? 'Descargado, pero no se pudo descomprimir' : 'Descarga completa'); } catch (e) {}
    };
    d.fin = fin;
    item.once('done', (_ev, st) => { if (d.seg || d.item !== item) return; fin(st); });
    if (re) wdlStart(d, wsend);
  };
  ses.on('will-download', dlHandler(false));
  try { session.fromPartition('persist:wt-vault').on('will-download', dlHandler(true)); } catch (e) {}
  ipcMain.handle('webDl', async (_e, m, a) => {
    a = a || {};
    try {
      if (m === 'def') return app.getPath('downloads');
      if (m === 'tmp') { const d = String(a.dir || '').trim(); if (!d || !path.isAbsolute(d)) { wdlHint = ''; return 1; } const h = path.join(d, '.winteer-parts'); wdlHint = h; try { fs.mkdirSync(h, { recursive: true }); for (const f of fs.readdirSync(h)) { try { const fp = path.join(h, f); if (/\.part$/.test(f) && Date.now() - fs.statSync(fp).mtimeMs > 2 * 864e5) fs.unlinkSync(fp); } catch (e) {} } } catch (e) { wdlHint = ''; } return 1; }
      if (m === 'ads') return await adSet(!!a.on);
      if (m === 'adstat') return { on: adOn, n: adHosts.size, blocked: adBlocked };
      if (m === 'drives') {
        const out = [];
        for (const L of 'CDEFGHIJKLMNOPQRSTUVWXYZ') { const root = L + ':\\'; try { if (!fs.existsSync(root)) continue; const s = fs.statfsSync(root); const total = s.bsize * s.blocks, free = s.bsize * s.bavail; if (total > 0) out.push({ root, free, total }); } catch (e) {} }
        return out;
      }
      if (m === 'free') { try { let p = String(a.dir || ''); while (p && !fs.existsSync(p)) { const up = path.dirname(p); if (up === p) break; p = up; } const s = fs.statfsSync(p); return s.bsize * s.bavail; } catch (e) { return -1; } }
      if (m === 'pick') { const r = await dialog.showOpenDialog(win, { title: 'Elegí dónde guardar', defaultPath: a.dir || undefined, properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? '' : r.filePaths[0]; }
      if (m === 'go') {
        const d = WDL.get(a.id); if (!d || d.state !== 'ask') return { err: 'La descarga ya no está disponible' };
        const dir = String(a.dir || '').trim(); if (!dir) return { err: 'Elegí una carpeta' };
        try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return { err: 'No se puede usar esa carpeta' }; }
        const sz = d.item ? d.item.getTotalBytes() : (d.size0 || 0);
        if (sz > 0) { try { const s = fs.statfsSync(dir); if (s.bsize * s.bavail < sz + 5e7) return { err: 'No hay lugar suficiente en ese disco' }; } catch (e) {} }
        d.final = wdlUniq(dir, wdlSafe(a.name || d.name)); d.unz = !!a.unz; d.del = !!(a.unz && a.del); d.lib = !!(a.unz && a.lib); d.state = 'run'; d.lastT = Date.now(); d.last = 0;
        /* recién ahora se pide la descarga, con lo que eligió el usuario */
        if (!d.item && d.url0) {
          const ent = { d, t: Date.now() }; WDL_RE.push(ent);
          ent.tm = setTimeout(() => { const i = WDL_RE.indexOf(ent); if (i < 0) return; WDL_RE.splice(i, 1); WDL.delete(d.id); wsend({ id: d.id, st: 'err', msg: 'El enlace no respondió (puede haber vencido). Volvé a tocar Descargar para generar uno nuevo.' }); }, 45000);
          let ref = ''; try { ref = new URL(d.url0).origin + '/'; } catch (e) {}
          try { session.fromPartition(d.vt ? 'persist:wt-vault' : WEB_PART).downloadURL(d.url0, ref ? { headers: { Referer: ref } } : undefined); } catch (e) { clearTimeout(ent.tm); WDL_RE.splice(WDL_RE.indexOf(ent), 1); return { err: 'No se pudo iniciar la descarga' }; }
          return { ok: 1, name: path.basename(d.final), path: d.final, seg: false };
        }
        const seg = await wdlStart(d, wsend);
        return { ok: 1, name: path.basename(d.final), path: d.final, seg };
      }
      if (m === 'pause') { const d = WDL.get(a.id); if (d && d.state === 'run' && d.seg) { d.stop(false); wsend({ id: a.id, st: 'pause', got: d.got, size: d.total || 0, speed: 0 }); } else if (d && d.state === 'run') { d.item.pause(); wsend({ id: a.id, st: 'pause', got: d.item.getReceivedBytes(), size: d.item.getTotalBytes(), speed: 0 }); } return 1; }
      if (m === 'resume') { const d = WDL.get(a.id); if (d && d.state === 'run' && d.seg) { d.paused = false; wsend({ id: a.id, st: 'prog', got: d.got, size: 0, speed: 0 }); } else if (d && d.state === 'run') { d.lastT = Date.now(); d.last = d.item.getReceivedBytes(); d.item.resume(); wsend({ id: a.id, st: 'prog', got: d.last, size: d.item.getTotalBytes(), speed: 0 }); } return 1; }
      if (m === 'cancel') { const d = WDL.get(a.id); if (d) { d.state = 'cancel'; try { clearInterval(d.wd); } catch (e) {} if (d.seg) d.stop(true); try { d.item.cancel(); } catch (e) {} setTimeout(() => { if (WDL.get(a.id) === d) { try { fs.unlinkSync(d.tmp); } catch (e) {} WDL.delete(a.id); wsend({ id: a.id, st: 'cancel' }); } }, 2500); } else wsend({ id: a.id, st: 'cancel' }); return 1; }
      if (m === 'show') { if (a.path && fs.existsSync(a.path)) shell.showItemInFolder(a.path); return 1; }
      if (m === 'open') { if (a.path && fs.existsSync(a.path)) await shell.openPath(a.path); return 1; }
      if (m === 'exists') return !!(a.path && fs.existsSync(a.path));
    } catch (e) { return { err: String(e && e.message || e) }; }
    return 0;
  });
}

/* ---------- ventana ---------- */
function createWindow() {
  webInit();
  win = new BrowserWindow({
    width: 1600, height: 940, minWidth: 1100, minHeight: 700, backgroundColor: '#09090a', show: false, autoHideMenuBar: true, frame: false, title: 'WINTER',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false, webviewTag: true },
  });
  /* si la interfaz se cae (falta de memoria de la placa, un error del motor gráfico), se recarga sola en vez de quedar la ventana en blanco */
  let rgN = 0, rgT = 0;
  win.webContents.on('render-process-gone', (_e, d) => {
    trkLog('interfaz caída: ' + (d && d.reason) + ' ' + (d && d.exitCode));
    if (!d || d.reason === 'clean-exit' || quitting) return;
    const n = Date.now(); if (n - rgT > 120000) rgN = 0; rgT = n; if (++rgN > 3) return; /* si se cae una y otra vez no entra en bucle */
    setTimeout(() => { try { if (win && !win.isDestroyed()) win.webContents.reload(); } catch (e) {} }, 1200);
  });
  /* si la ventana queda colgada más de 60 s, se reinicia sola (los datos se guardan cada pocos instantes) en vez de quedar congelada hasta cerrar WINTER */
  let unrT = null;
  win.webContents.on('unresponsive', () => { trkLog('interfaz sin responder'); clearTimeout(unrT); unrT = setTimeout(() => { unrT = null; try { if (win && !win.isDestroyed() && !quitting) { trkLog('interfaz colgada 60 s: se reinicia'); win.webContents.forcefullyCrashRenderer(); } } catch (e) {} }, 60000); });
  win.webContents.on('responsive', () => { clearTimeout(unrT); unrT = null; trkLog('interfaz respondió de nuevo'); });
  win.webContents.on('will-attach-webview', (_e, wp, params) => { delete wp.preload; delete wp.preloadURL; wp.nodeIntegration = false; wp.contextIsolation = true; wp.sandbox = true; params.partition = params.partition === 'persist:wt-vault' ? 'persist:wt-vault' : WEB_PART; });
  win.webContents.on('did-attach-webview', (_e, wc) => {
    try {
      try { if (!liteSet && wc.session === session.fromPartition(WEB_PART)) webReqSet(); } catch (e) {}
      try { wc.setBackgroundColor('#00000000'); } catch (e) {}
      try { if (wc.session === session.fromPartition('persist:wt-vault')) { wc.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(String(url)) && !adUrlHit(url)) wc.loadURL(url).catch(() => {}); return { action: 'deny' }; }); return; } } catch (e) {}
      const note = (m) => wsend({ st: 'note', msg: m }), own = (u) => /^https?:/i.test(String(u));
      wc.setWindowOpenHandler(({ url, disposition, referrer }) => {
        try { if (/(^|\.)megadb\.net$/i.test(new URL(wc.getURL()).hostname) && !/^magnet:/i.test(String(url))) { let uh = ''; try { uh = new URL(url).hostname; } catch (e) {} if (/(^|\.)megadb\.net$/i.test(uh) && !adUrlHit(url)) { wc.loadURL(url).catch(() => {}); return { action: 'deny' }; } adBlocked++; note('Bloqueé una ventana extra de MegaDB'); return { action: 'deny' }; } } catch (e) {}
        if (/^magnet:/i.test(String(url))) { webTorrent(url); return { action: 'deny' }; }
        if (own(url) && adUrlHit(url)) { adBlocked++; note('Bloqueé una ventana de anuncios (' + (() => { try { return new URL(url).hostname; } catch (e) { return ''; } })() + ')'); return { action: 'deny' }; }
        if (own(url)) { let ref = ''; try { ref = (referrer && referrer.url) || wc.getURL(); } catch (e) {} autoMark(url, ref); wsend({ st: 'newtab', url, fg: disposition !== 'background-tab', ref }); return { action: 'deny' }; }
        if (!url || url === 'about:blank') return { action: 'allow', overrideBrowserWindowOptions: { show: false, width: 520, height: 420, skipTaskbar: true, autoHideMenuBar: true } };
        note('La página quiso abrir algo que no es una web (' + String(url).split(':')[0] + ':) y lo bloqueé'); return { action: 'deny' };
      });
      wc.on('did-create-window', (cw) => {
        const t = cw.webContents; let done = false;
        const take = (u) => { if (done || !own(u)) return; done = true; if (adUrlHit(u)) { adBlocked++; note('Bloqueé una ventana de anuncios'); try { cw.destroy(); } catch (e) {} return; } let ref = ''; try { ref = wc.getURL(); } catch (e) {} autoMark(u, ref); wsend({ st: 'newtab', url: u, fg: true, ref }); try { cw.destroy(); } catch (e) {} };
        t.on('did-start-navigation', (_ev, u, _ip, main) => { if (main) take(u); });
        t.on('will-redirect', (_ev, u) => take(u));
        setTimeout(() => { try { if (!cw.isDestroyed()) cw.destroy(); } catch (e) {} }, 20000);
      });
      // Estilo WINTER para ciertos sitios (webskin.js): fondo neutro y colores sin tinte de marca.
      wc.on('dom-ready', () => { webCfCheck(wc); });
      // Oculta la página original apenas se confirma la navegación, para que no se vea "el cambio de golpe" al aplicar el skin.
      let preP = null, preT = 0;
      const unhide = () => { clearTimeout(preT); if (preP) { const p = preP; preP = null; p.then((k) => wc.removeInsertedCSS(k)).catch(() => {}); } };
      wc.on('load-commit', (_ev, url, isMain) => { if (!isMain) return; try { const sk = require('./webskin.js'), s = sk.skinFor(url); if (!s || !sk.CONSOLE_JS[s.name]) return; unhide(); preP = wc.insertCSS('html{background:transparent!important}body{visibility:hidden!important}body>*:not(#wt-console){opacity:0!important;visibility:hidden!important}'); preP.catch(() => {}); preT = setTimeout(unhide, 7000); } catch (e) {} });
      wc.on('dom-ready', () => { try { const u = wc.getURL(); if (autoTake(u)) wc.executeJavaScript(BUZZ.test(new URL(u).hostname) ? AUTO_JS : HOST_JS).catch(() => {}); } catch (e) {} });
      wc.on('dom-ready', async () => { try { const sk = require('./webskin.js'), s = sk.skinFor(wc.getURL()); if (!s) return; if (await wc.executeJavaScript("!!(document.querySelector('#challenge-form,#challenge-running,#challenge-stage,.cf-turnstile,[id^=cf-chl],iframe[src*=\"challenges.cloudflare\"]')||/just a moment|un momento|attention required|checking if you are human/i.test(document.title+' '+((document.body&&document.body.innerText)||'').slice(0,300)))").catch(() => false)){ unhide(); return; } if (s.css) wc.insertCSS(s.css).catch(() => {}); if (s.mono) wc.executeJavaScript(sk.MONO_JS).catch(() => {}); if (sk.CONSOLE_JS[s.name]) { try { const acc = await win.webContents.executeJavaScript("(()=>{const c=getComputedStyle(document.body),g=(n)=>c.getPropertyValue(n).trim();return{argb:g('--argb'),icergb:g('--icergb'),a3rgb:g('--a3rgb')}})()"); await wc.executeJavaScript('window.__wtAcc=' + JSON.stringify(acc)).catch(() => {}); } catch (e) {} try { await wc.executeJavaScript('window.__wtAdult=false').catch(() => {}); } catch (e) {} if (['buzz', 'megadb', 'gofile'].includes(s.name)) { try { const ga = await win.webContents.executeJavaScript("(()=>{try{const a=WBR&&WBR.art;return a&&Date.now()-a.ts<15*6e4?{t:a.t||'',c:a.c||'',b:a.b||''}:null}catch(e){return null}})()"); await wc.executeJavaScript('window.__wtGame=' + JSON.stringify(ga || null)).catch(() => {}); } catch (e) {} } if (s.name === 'steamrip') { try { const own = await win.webContents.executeJavaScript("(()=>{try{return G.filter(g=>!(typeof vIs==='function'&&vIs(g))&&g.name).map(g=>String(g.name)).slice(0,6000)}catch(e){return []}})()"); await wc.executeJavaScript('window.__wtOwn=' + JSON.stringify(Array.isArray(own) ? own : [])).catch(() => {}); } catch (e) {} } await wc.executeJavaScript(sk.CONSOLE_JS[s.name]).catch(() => {}); } try { if (false && sk.SW_JS && !['buzz', 'megadb', 'gofile'].includes(s.name)) wc.executeJavaScript(sk.SW_JS(s.name)).catch(() => {}); } catch (e) {} } catch (e) {} finally { let n = 0; const poll = async () => { try { if (wc.isDestroyed()) return; const ok = await wc.executeJavaScript("!!document.getElementById('wt-console')").catch(() => true); if (ok || ++n > 30) setTimeout(unhide, 120); else setTimeout(poll, 150); } catch (e) { unhide(); } }; poll(); } });
      const blockProto = (ev, u) => { if (/^magnet:/i.test(String(u))) { ev.preventDefault(); webTorrent(u); return; } if (!/^(https?|about|blob|data):/i.test(String(u))) { ev.preventDefault(); note('La página quiso abrir algo que no es una web (' + String(u).split(':')[0] + ':) y lo bloqueé'); } };
      wc.on('will-navigate', blockProto); wc.on('will-redirect', blockProto);
      wc.on('did-fail-load', (_ev, code, desc, _u, main) => { if (main && code === -20) note('Bloqueé una página de anuncios'); else if (main && code !== -3 && code !== 0) note('No se pudo abrir la página (' + String(desc || code) + ')'); });
    } catch (e) {}
  });
  try {
    win.webContents.session.setDisplayMediaRequestHandler((_req, cb) => {
      desktopCapturer.getSources({ types: ['screen', 'window'] }).then(srcs => {
        const s = srcs.find(x => x.id === scrPickId) || srcs.find(x => /^screen/.test(x.id)) || srcs[0];
        const au = scrPickAudio; scrPickId = null; scrPickAudio = false;
        if (!s) { cb({}); return; }
        scrShare = /^screen/.test(s.id) ? { disp: s.display_id || '' } : null;
        cb(au && process.platform === 'win32' ? { video: s, audio: 'loopback' } : { video: s });
      }).catch(() => cb({}));
    });
  } catch (e) {}
  Menu.setApplicationMenu(null);
  const wst = () => send({ type: 'wst', max: win.isMaximized(), fs: win.isFullScreen() });
  ['maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen', 'restore'].forEach(e => win.on(e, wst));
  win.webContents.on('did-finish-load', wst);
  const wvis = () => { try { send({ type: 'vis', hid: !win || win.isMinimized() || !win.isVisible() }); } catch (e) {} };
  ['minimize', 'restore', 'show', 'hide'].forEach(e => win.on(e, wvis));
  try { win.setIcon(path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png')); } catch (e) {}
  win.loadFile(betaPage() || path.join(__dirname, 'index.html'));
  if (startHidden && cfg.bg) win.webContents.once('did-finish-load', () => { if (!win.isVisible()) send({ type: 'bgini' }); });
  win.once('ready-to-show', () => { if (!(startHidden && cfg.bg && !win.__shown)) { win.maximize(); win.show(); } win.__shown = true; if (process.env.WINTER_TEST) win.webContents.openDevTools({ mode: 'detach' }); });
  for (const ev of ['show', 'restore', 'focus', 'maximize', 'unmaximize']) win.on(ev, () => { try { win.webContents.setBackgroundThrottling(false); win.webContents.invalidate(); } catch (x) {} });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^(https?|steam|com\.epicgames\.launcher|ms-windows-store):/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^(https?|steam|com\.epicgames\.launcher|ms-windows-store):/i.test(url)) shell.openExternal(url); } });
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.key === 'F5' || (i.control && i.key.toLowerCase() === 'r')) { win.webContents.reload(); e.preventDefault(); }
    else if (i.control && i.shift && i.key.toLowerCase() === 'i') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });
  win.on('close', (e) => { const dl = !quitting && !updatingNow && dlBusy(); if ((cfg.bg && !quitting) || dl) { e.preventDefault(); win.setFullScreen(false); if (dl) dlHoldOn(); hideWin(); } });
  win.on('closed', () => { win = null; });
}


/* ---------- actualizaciones automáticas (GitHub Releases) ---------- */
let autoUpdater = null, updState = { s: 'idle', v: '', p: 0, e: '' };
/* canal Beta: solo si el usuario lo activa (se desbloquea tocando 5 veces la versión en Ajustes). Las betas se publican en un release fijo "beta" que la versión normal nunca mira. */
const BETA_URL = 'https://github.com/elwinteer/static-assets/releases/download/beta';
function updFeed(on) { try { if (!autoUpdater) return; autoUpdater.setFeedURL(on ? { provider: 'generic', url: BETA_URL, channel: 'latest' } : { provider: 'github', owner: 'elwinteer', repo: 'static-assets', releaseType: 'release' }); } catch (e) {} }
const updSend = (o) => { updState = Object.assign(updState, o); send(Object.assign({ type: 'upd' }, updState)); };
/* con un juego abierto no se busca ni se baja una actualización (podría dar lag en partidas online): se hace un minuto después de cerrarlo */
let updLater = false;
const gameOpen = () => { try { for (const t of track.values()) if (t && t.started) return true; } catch (e) {} return false; };
function updCheck() { try { if (gameOpen()) { updLater = true; return; } if (autoUpdater && !pendingInstall) { updAt = Date.now(); autoUpdater.checkForUpdates().catch(() => {}); } } catch (e) {} }
function setupUpdater() {
  if (!app.isPackaged) return;
  try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { return; }
  autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true; autoUpdater.logger = null;
  autoUpdater.channel = 'latest'; autoUpdater.allowPrerelease = false; autoUpdater.allowDowngrade = false;
  if (cfg.beta) updFeed(true);
  autoUpdater.on('checking-for-update', () => updSend({ s: 'checking', e: '' }));
  autoUpdater.on('update-available', (i) => updSend({ s: 'downloading', v: i.version, p: 0 }));
  autoUpdater.on('update-not-available', () => updSend({ s: 'none' }));
  autoUpdater.on('download-progress', (p) => updSend({ s: 'downloading', p: Math.round(p.percent || 0) }));
  autoUpdater.on('update-downloaded', (i) => { pendingInstall = true; updSend({ s: 'ready', v: i.version }); });
  autoUpdater.on('error', (e) => updSend({ s: 'error', e: String((e && e.message) || e).slice(0, 140) }));
  setInterval(updCheck, 30 * 60e3); setInterval(updQuiet, 30e3);
  /* si la búsqueda falla (al prender la PC internet suele tardar), se reintenta enseguida y cada vez más espaciado; y también al despertar la PC */
  let updRetry = null, updFail = 0; autoUpdater.on('error', () => { if (!updRetry) updRetry = setTimeout(() => { updRetry = null; updCheck(); }, updSil.reintento(updFail++)); });
  for (const e of ['update-available', 'update-not-available']) autoUpdater.on(e, () => { updFail = 0; });
  try { require('electron').powerMonitor.on('resume', () => setTimeout(updCheck, 90e3)); } catch (e) {}
  /* PC suspendida con un juego abierto: ese tiempo no cuenta como horas jugadas */
  /* apagado o cierre de sesión de Windows: se avisa a la ventana para cortar una llamada en curso al instante (el amigo no queda esperando la reconexión) */
  try { win.on('session-end', () => { send({ type: 'pcoff' }); }); } catch (e) {}
  try { const pm = require('electron').powerMonitor; let susAt = 0; pm.on('suspend', () => { susAt = Date.now(); send({ type: 'pcsleep' }); }); pm.on('resume', () => { if (susAt) { const ms = Date.now() - susAt; susAt = 0; if (ms > 60e3) { trkLog('PC suspendida ' + Math.round(ms / 60e3) + ' min'); for (const t of track.values()) { if (t.started) t.started += ms; if (t.seen) t.seen = Date.now(); } send({ type: 'slept', ms }); } } }); } catch (e) {}
}
/* con la ventana escondida y nada en curso, la actualización descargada se instala sola y WINTER vuelve a quedar en la bandeja */
let updQB = false;
async function updQuiet() {
  if (updQB || !pendingInstall || !win || win.isDestroyed()) return;
  const est = () => ({ lista: pendingInstall, version: updState.v, ahora: Date.now(), ocultoDesde: hidAt, visible: win.isVisible(), juego: gameOpen(), descarga: dlBusy() || !!(dlEng && dlEng.list().some((d) => /^(queue|down|extract|install|verif)/i.test(d.status || d.state || ''))), grabando: !!obsRec, instalando: updatingNow, intento: cfg.updTry });
  if (!updSil.puedeInstalar(est())) return;
  updQB = true;
  try {
    const oc = await win.webContents.executeJavaScript("(()=>{try{const o=!!(CL||CLIN||S.playing||S.vplay||document.body.classList.contains('bpon'));if(!o)save();return o}catch(e){return true}})()");
    if (oc || !updSil.puedeInstalar(est())) return;
    const t = cfg.updTry; cfg.updTry = { v: updState.v, n: t && t.v === updState.v ? t.n + 1 : 1 }; saveCfg();
    fs.writeFileSync(UPDMK, String(Date.now())); trkLog('actualización ' + updState.v + ' instalada en segundo plano'); installNow();
  } catch (e) {} finally { updQB = false; }
}
ipcMain.handle('updInfo', () => Object.assign({ ver: app.getVersion(), packaged: app.isPackaged, beta: !!cfg.beta }, updState));
ipcMain.handle('betaSet', (_e, on) => { cfg.beta = !!on; saveCfg(); updFeed(cfg.beta); updSend({ s: 'idle', e: '' }); updCheck(); return cfg.beta; });
ipcMain.handle('updCheck', () => { updCheck(); return true; });
ipcMain.handle('updInstall', () => { installNow(); });


/* ---------- arranque con actualización (estilo Discord) ---------- */
let splashWin = null, pendingInstall = false;
function splashHtml() {
  const arms = [0, 60, 120, 180, 240, 300].map((d) => `<g transform="rotate(${d})"><path d="M0 -7V-30M0 -17L-7.5 -24.5M0 -17L7.5 -24.5M0 -23.5L-4.5 -28M0 -23.5L4.5 -28"/></g>`).join('');
  const flake = `<svg viewBox="-34 -34 68 68" class="fk"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="-26" y1="-30" x2="26" y2="30"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#d6d6dc"/><stop offset="1" stop-color="#8f8f9b"/></linearGradient></defs><g fill="none" stroke="url(#g)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${arms}<path d="M0 -7L6 -3.5V3.5L0 7L-6 3.5V-3.5Z" stroke-width="1.8"/></g></svg>`;
  const dots = Array.from({ length: 22 }, (_, i) => `<u style="left:${(i * 47 + 9) % 100}%;--d:${6 + (i * 7) % 9}s;--s:${(i * 13) % 7 - 3}s;--z:${1 + (i % 3)}px"></u>`).join('');
  return `<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:transparent;font-family:'Segoe UI',system-ui,sans-serif;-webkit-user-select:none}
.c{position:absolute;inset:6px;border-radius:28px;overflow:hidden;-webkit-app-region:drag;background:radial-gradient(380px 240px at 50% 0%,rgba(255,255,255,.09),transparent 70%),linear-gradient(180deg,#121214,#08080a);box-shadow:0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.2);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;animation:in .7s cubic-bezier(.2,1,.3,1)}
@keyframes in{from{opacity:0;transform:scale(.96)}}
u{position:absolute;top:-6px;width:var(--z);height:var(--z);border-radius:50%;background:rgba(255,255,255,.55);animation:sn var(--d) linear infinite;animation-delay:var(--s);opacity:.0}
@keyframes sn{0%{transform:translateY(0);opacity:0}10%{opacity:.7}100%{transform:translateY(340px);opacity:0}}
.mk{position:relative;width:104px;height:104px;display:grid;place-items:center;margin-bottom:14px}
.mk::before{content:"";position:absolute;inset:-14px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.2),transparent 68%);animation:pu 3.2s ease-in-out infinite alternate}
@keyframes pu{from{opacity:.45;transform:scale(.92)}to{opacity:1;transform:scale(1.06)}}
.rg{position:absolute;inset:0;width:100%;height:100%;animation:sp 9s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
.rg circle{fill:none;stroke:rgba(255,255,255,.14);stroke-width:1;stroke-dasharray:2 5}
.fk{position:relative;width:70px;height:70px;filter:drop-shadow(0 0 10px rgba(255,255,255,.35));animation:fl 3.4s ease-in-out infinite alternate}@keyframes fl{to{transform:translateY(-4px) rotate(8deg)}}
h1{margin:0;font-size:19px;letter-spacing:.5em;font-weight:300;padding-left:.5em;background:linear-gradient(180deg,#fff,#b4b4bc);-webkit-background-clip:text;color:transparent}
.ln{width:120px;height:1px;margin:14px 0 12px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent)}
p{margin:0;font-size:12.5px;color:#9a9aa3;height:18px;letter-spacing:.02em}
.b{width:220px;height:3px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:14px}
.b i{display:block;height:100%;width:34%;border-radius:9px;background:linear-gradient(90deg,rgba(255,255,255,.2),#fff);animation:ind 1.5s ease-in-out infinite}
.b.d i{animation:none;width:var(--w,0%);transition:width .35s cubic-bezier(.2,.8,.2,1);background:linear-gradient(90deg,#8f8f9b,#fff)}
@keyframes ind{0%{margin-left:-34%}100%{margin-left:100%}}
</style></head><body><div class="c">${dots}<div class="mk"><svg viewBox="0 0 100 100" class="rg"><circle cx="50" cy="50" r="48"/></svg>${flake}</div><h1>WINTER</h1><div class="ln"></div><p id="t">Buscando actualizaciones…</p><div class="b" id="b"><i id="i"></i></div></div></body></html>`;
}
function splashSet(txt, pct) {
  if (!splashWin || splashWin.isDestroyed()) return;
  const js = `document.getElementById('t').textContent=${JSON.stringify(txt)};` + (pct == null ? '' : `var b=document.getElementById('b');b.className='b d';b.style.setProperty('--w','${pct}%');`);
  splashWin.webContents.executeJavaScript(js).catch(() => {});
}
function splashClose() { try { if (splashWin && !splashWin.isDestroyed()) splashWin.destroy(); } catch (e) {} splashWin = null; }
function installNow() { updatingNow = true; quitting = true; try { autoUpdater.quitAndInstall(true, true); } catch (e) { quitting = false; } }
function splashUpdate() {
  return new Promise((resolve) => {
    let done = false, gotUpdate = false;
    const finish = (restart) => { if (done) return; done = true; clearTimeout(t0); autoUpdater.removeListener('update-available', onAvail); autoUpdater.removeListener('update-not-available', onNone); autoUpdater.removeListener('download-progress', onProg); autoUpdater.removeListener('update-downloaded', onDown); autoUpdater.removeListener('error', onErr); if (!restart) setTimeout(splashClose, 250); resolve(restart); };
    const onAvail = () => { gotUpdate = true; clearTimeout(t0); splashSet('Descargando actualización…', 0); };
    const onNone = () => { splashSet('Todo al día', 100); setTimeout(() => finish(false), 700); };
    const onProg = (p) => splashSet('Descargando actualización · ' + Math.round(p.percent || 0) + '%', Math.round(p.percent || 0));
    const onDown = () => { splashSet('Instalando…', 100); setTimeout(() => { finish(true); installNow(); }, 900); };
    const onErr = () => finish(false);
    const t0 = setTimeout(() => { if (!gotUpdate) finish(false); }, 15000);
    try {
      splashWin = new BrowserWindow({ width: 440, height: 330, frame: false, transparent: true, resizable: false, show: false, skipTaskbar: false, hasShadow: false, alwaysOnTop: true, center: true, title: 'WINTER', webPreferences: { sandbox: true } });
      splashWin.once('ready-to-show', () => { try { splashWin.show(); } catch (e) {} });
      splashWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(splashHtml()));
    } catch (e) { return finish(false); }
    autoUpdater.on('update-available', onAvail); autoUpdater.on('update-not-available', onNone); autoUpdater.on('download-progress', onProg); autoUpdater.on('update-downloaded', onDown); autoUpdater.on('error', onErr);
    setTimeout(() => { try { autoUpdater.checkForUpdates().catch(() => finish(false)); } catch (e) { finish(false); } }, 600);
  });
}
async function startApp() {
  if (!autoUpdater) { createWindow(); applyBg(); return; }
  if (startHidden && cfg.bg) {
    createWindow(); applyBg();
    setTimeout(updCheck, 12000);
    return;
  }
  const restarting = await splashUpdate();
  if (restarting) return;
  createWindow(); applyBg();
}

/* ===== Maquina del tiempo de partidas: copias con versiones de los saves (no Steam) ===== */
const tmSan = id => String(id).replace(/[^\w.-]/g, '_');
const tmRoot = d => (d && String(d).trim()) ? String(d) : path.join(app.getPath('userData'), 'partidas');
const tmStamp = (d) => { const p = n => String(n).padStart(2, '0'); d = d || new Date(); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + '-' + p(d.getMinutes()) + '-' + p(d.getSeconds()); };
function tmWalk(p, base, out, lim) {
  let st; try { st = fs.lstatSync(p); } catch (e) { return out; }
  if (st.isSymbolicLink()) return out;
  if (st.isFile()) { out.push({ rel: base || path.basename(p), size: st.size, m: st.mtimeMs }); return out; }
  if (!st.isDirectory()) return out;
  let ls = []; try { ls = fs.readdirSync(p); } catch (e) { return out; }
  for (const f of ls) { if (out.length > lim) break; tmWalk(path.join(p, f), (base ? base + '/' : '') + f, out, lim); }
  return out;
}
function tmEnv(o) {
  const e = process.env, home = e.USERPROFILE || os.homedir();
  return Object.assign({ appdata: e.APPDATA || path.join(home, 'AppData', 'Roaming'), local: e.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), docs: (() => { try { return app.getPath('documents'); } catch (x) { return path.join(home, 'Documents'); } })(), home, user: e.USERNAME || os.userInfo().username, pub: e.PUBLIC || 'C:\\Users\\Public', pdata: e.ProgramData || 'C:\\ProgramData' }, o || {});
}
const tmNorm = s => String(s || '').toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^a-z0-9]/g, '');
function tmGlob(p) {
  const parts = p.replace(/\\/g, '/').split('/'); let cur = [parts[0] === '' ? '/' : parts[0]];
  if (/^[A-Za-z]:$/.test(parts[0])) cur = [parts[0] + '/'];
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i]; if (seg === '') continue; const next = [];
    if (/[*?]/.test(seg)) {
      const re = new RegExp('^' + seg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
      for (const b of cur) { let ls = []; try { ls = fs.readdirSync(b); } catch (e) {} for (const f of ls) if (re.test(f)) next.push(path.join(b, f)); }
    } else for (const b of cur) { const q = path.join(b, seg); if (fs.existsSync(q)) next.push(q); }
    cur = next.slice(0, 40); if (!cur.length) break;
  }
  return cur;
}
/* lector minimo del manifiesto de Ludusavi (YAML): solo toma lo de los juegos pedidos */
function lsParse(text, wanted, stores) {
  const out = []; let cur = null, sec = '', ent = null, wb = null;
  const unq = s => { s = s.trim(); if (s[0] === '"') { const m = s.match(/^"((?:[^"\\]|\\.)*)"/); return m ? m[1].replace(/\\(.)/g, '$1') : s; } if (s[0] === "'") { const m = s.match(/^'([^']*)'/); return m ? m[1] : s; } return s.replace(/:\s*(\{\}|)$/, '').trim(); };
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i].replace(/\r$/, ''); if (!ln || ln[0] === '#') continue;
    const ind = ln.length - ln.trimStart().length, t = ln.trim();
    if (ind === 0) { const k = unq(t.replace(/:\s*$/, '')); const nk = tmNorm(k); cur = wanted.has(nk) ? { name: k, files: [], install: [] } : null; if (cur) out.push(cur); sec = ''; ent = null; continue; }
    if (!cur) continue;
    if (ind === 2) { sec = t.startsWith('files:') ? 'files' : t.startsWith('installDir:') ? 'install' : ''; ent = null; continue; }
    if (sec === 'install' && ind === 4) { cur.install.push(unq(t)); continue; }
    if (sec !== 'files') continue;
    if (ind === 4) { ent = { p: unq(t.replace(/:\s*$/, '')), tags: [], when: [] }; cur.files.push(ent); wb = null; continue; }
    if (!ent) continue;
    if (ind === 6) { wb = t.startsWith('tags:') ? 'tags' : t.startsWith('when:') ? 'when' : ''; continue; }
    if (wb === 'tags' && t.startsWith('- ')) ent.tags.push(t.slice(2).trim());
    else if (wb === 'when') { if (t.startsWith('- ')) { ent.when.push({}); const kv = t.slice(2).match(/^(\w+):\s*(.*)$/); if (kv) ent.when[ent.when.length - 1][kv[1]] = kv[2].trim(); } else { const kv = t.match(/^(\w+):\s*(.*)$/); if (kv && ent.when.length) ent.when[ent.when.length - 1][kv[1]] = kv[2].trim(); } }
  }
  return out.map(g => { g.files = g.files.filter(f => (!f.tags.length || f.tags.includes('save')) && (!f.when.length || f.when.some(w => (!w.os || w.os === 'windows') && (!w.store || stores.includes(w.store))))); return g; });
}
function lsExpand(pat, env, base, game) {
  let p = pat; const map = { '<winAppData>': env.appdata, '<winLocalAppData>': env.local, '<winDocuments>': env.docs, '<winPublic>': env.pub, '<winProgramData>': env.pdata, '<home>': env.home, '<osUserName>': env.user, '<storeUserId>': '*', '<storeGameId>': '*', '<winLocalAppDataLow>': path.join(env.local, '..', 'LocalLow') };
  if (base) { map['<base>'] = base; map['<root>'] = path.dirname(base); }
  if (game) map['<game>'] = game;
  for (const k of Object.keys(map)) p = p.split(k).join(map[k]);
  return /<\w+>/.test(p) ? '' : p;
}
const tmDirSize = (p) => tmWalk(p, '', [], 60000).reduce((a, f) => a + f.size, 0);
function tmFindHeur(o, env) {
  const nm = String(o.name || ''), exe = String(o.exe || ''), base = exe ? path.dirname(exe) : '';
  const names = [...new Set([nm, nm.replace(/[:™®©]/g, ''), nm.replace(/[^\w ]/g, '').trim(), exe ? path.basename(exe, path.extname(exe)).replace(/[-_ ]?(Win64|Win32|Shipping|x64|x86)/gi, '') : ''].filter(x => x && x.length > 2))];
  const roots = [[path.join(env.docs, 'My Games'), 'Documentos/My Games'], [env.docs, 'Documentos'], [path.join(env.home, 'Saved Games'), 'Saved Games'], [env.local, 'AppData Local'], [env.appdata, 'AppData Roaming'], [path.join(env.local, '..', 'LocalLow'), 'AppData LocalLow']];
  const out = [], seen = new Set(), add = (p, why) => { const k = p.toLowerCase(); if (seen.has(k)) return; try { if (!fs.existsSync(p)) return; } catch (e) { return; } seen.add(k); out.push({ p, why }); };
  for (const [r, w] of roots) for (const n of names) {
    add(path.join(r, n), w);
    add(path.join(r, n, 'Saved', 'SaveGames'), w + ' (Unreal)'); add(path.join(r, n, 'Saved'), w + ' (Unreal)');
  }
  if (base) for (const s of ['Saves', 'Save', 'SaveGames', 'savegames', 'savedata', 'saves', 'Savegame']) add(path.join(base, s), 'Carpeta del juego');
  return out;
}
async function tmFind(o) {
  const env = tmEnv(), out = tmFindHeur(o, env);
  const base = o.exe ? path.dirname(o.exe) : '';
  try {
    const mf = path.join(app.getPath('userData'), 'ludusavi.yaml'); let st = null; try { st = fs.statSync(mf); } catch (e) {}
    if (o.online && (!st || Date.now() - st.mtimeMs > 30 * 864e5)) {
      try { const r = await nfetch('https://raw.githubusercontent.com/mtkennerly/ludusavi-manifest/master/data/manifest.yaml', { headers: { 'user-agent': UA } }); if (r.ok) { fs.writeFileSync(mf, await r.text()); st = fs.statSync(mf); } } catch (e) {}
    }
    if (st) {
      const g = lsParse(fs.readFileSync(mf, 'utf8'), new Set([tmNorm(o.name)]), ['epic', 'microsoft', 'other']);
      const seen = new Set(out.map(x => x.p.toLowerCase()));
      for (const e of g) for (const f of e.files) for (const gm of (e.install.length ? e.install : [''])) {
        const ex = lsExpand(f.p, env, base, gm); if (!ex) continue;
        for (const q of tmGlob(ex)) { if (!seen.has(q.toLowerCase())) { seen.add(q.toLowerCase()); out.push({ p: q, why: 'Base de datos de partidas' }); } }
      }
    }
  } catch (e) {}
  return out.slice(0, 12).map(x => { const w = tmWalk(x.p, '', [], 5000); return Object.assign(x, { size: w.reduce((a, f) => a + f.size, 0), files: w.length, m: w.reduce((a, f) => Math.max(a, f.m), 0) }); }).filter(x => x.files > 0);
}
function tmVers(id, dir) {
  const gd = path.join(tmRoot(dir), tmSan(id)), out = [];
  let ls = []; try { ls = fs.readdirSync(gd); } catch (e) { return out; }
  for (const v of ls) { if (!/^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d/.test(v)) continue; try { const m = JSON.parse(fs.readFileSync(path.join(gd, v, 'meta.json'), 'utf8')); out.push(Object.assign({ v }, m)); } catch (e) {} }
  return out.sort((a, b) => b.t - a.t);
}
function tmSnap(o) {
  const id = o.id, paths = (o.paths || []).map(String).filter(Boolean).slice(0, 8);
  if (!id || !paths.length) return { ok: false, err: 'No hay carpetas de partidas elegidas' };
  const lists = paths.map(p => tmWalk(p, '', [], 50000));
  const tot = lists.flat(); if (!tot.length) return { ok: false, err: 'No se encontraron archivos en la carpeta de partidas' };
  const size = tot.reduce((a, f) => a + f.size, 0); if (size > 2e9 || tot.length > 50000) return { ok: false, err: 'La carpeta es demasiado grande para copiarla (más de 2 GB)' };
  const sig = crypto.createHash('sha1').update(lists.map((l, i) => l.map(f => i + '|' + f.rel + '|' + f.size + '|' + Math.floor(f.m / 1000)).sort().join('\n')).join('##')).digest('hex');
  const vers = tmVers(id, o.dir);
  if (!o.force && vers[0] && vers[0].sig === sig) return { ok: true, skipped: true };
  const root = tmRoot(o.dir), gd = path.join(root, tmSan(id)); let v = tmStamp(), n = 1; while (fs.existsSync(path.join(gd, v))) v = tmStamp() + '-' + (n++);
  const vd = path.join(gd, v);
  try {
    fs.mkdirSync(vd, { recursive: true });
    paths.forEach((p, i) => { let st; try { st = fs.statSync(p); } catch (e) { return; } if (st.isDirectory()) fs.cpSync(p, path.join(vd, 'p' + i), { recursive: true }); else { fs.mkdirSync(path.join(vd, 'p' + i), { recursive: true }); fs.copyFileSync(p, path.join(vd, 'p' + i, path.basename(p))); } });
    fs.writeFileSync(path.join(vd, 'meta.json'), JSON.stringify({ t: Date.now(), label: String(o.label || 'Manual').slice(0, 40), paths, sig, size, files: tot.length, pin: false, kinds: paths.map(p => { try { return fs.statSync(p).isDirectory() ? 'd' : 'f'; } catch (e) { return 'd'; } }), name: String(o.name || '').slice(0, 80) }));
  } catch (e) { try { fs.rmSync(vd, { recursive: true, force: true }); } catch (x) {} return { ok: false, err: /ENOSPC/.test(String(e.message)) ? 'El disco de destino está lleno' : /EPERM|EACCES/.test(String(e.message)) ? 'No hay permiso para escribir en la carpeta de destino' : String(e.message || e) }; }
  const keep = Math.max(3, Math.min(100, +o.keep || 15)), all = tmVers(id, o.dir).filter(x => !x.pin);
  all.slice(keep).forEach(x => { try { fs.rmSync(path.join(gd, x.v), { recursive: true, force: true }); } catch (e) {} });
  return { ok: true, v };
}
function tmCheck(o) {
  const paths = (o.paths || []).map(String).filter(Boolean).slice(0, 8), id = o.id;
  if (!id || !paths.length) return { ok: true };
  const tot = paths.map(p => tmWalk(p, '', [], 50000)).flat(), size = tot.reduce((a, f) => a + f.size, 0);
  const vers = tmVers(id, o.dir).filter(v => v.label !== 'Antes de restaurar').slice(0, 5);
  let ref = null; for (const v of vers) if (!ref || (v.size || 0) > (ref.size || 0)) ref = v;
  if (!ref || (ref.size || 0) < 2048) return { ok: true };
  if (tot.length === 0 || size < ref.size * 0.3) return { ok: true, bad: true, v: ref.v, t: ref.t, cur: size, last: ref.size, files: tot.length };
  return { ok: true };
}
function tmRestore(o) {
  if (track.has(o.id)) return { ok: false, err: 'Cerrá el juego antes de restaurar' };
  const vd = path.join(tmRoot(o.dir), tmSan(o.id), String(o.v || '').replace(/[^\w.-]/g, '_'));
  let meta; try { meta = JSON.parse(fs.readFileSync(path.join(vd, 'meta.json'), 'utf8')); } catch (e) { return { ok: false, err: 'No se encontró esa versión' }; }
  const safe = tmSnap({ id: o.id, paths: meta.paths, dir: o.dir, label: 'Antes de restaurar', force: true, keep: o.keep, name: meta.name });
  if (!safe.ok && !/No se encontraron archivos|No encuentro archivos|No hay carpetas/.test(safe.err || '')) return { ok: false, err: 'No se pudo guardar una copia de seguridad antes: ' + safe.err };
  try {
    meta.paths.forEach((p, i) => {
      const src = path.join(vd, 'p' + i); if (!fs.existsSync(src)) return;
      const isDir = (meta.kinds || [])[i] !== 'f';
      if (isDir) { fs.mkdirSync(p, { recursive: true }); for (const f of fs.readdirSync(p)) fs.rmSync(path.join(p, f), { recursive: true, force: true }); fs.cpSync(src, p, { recursive: true }); }
      else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(src, fs.readdirSync(src)[0]), p); }
    });
  } catch (e) { return { ok: false, err: 'No se pudo restaurar: ' + String(e.message || e) + '. Tu copia de seguridad previa quedó guardada.' }; }
  return { ok: true };
}
function tmDel(o) { const vd = path.join(tmRoot(o.dir), tmSan(o.id), String(o.v || '').replace(/[^\w.-]/g, '_')); if (!/\d{4}-\d\d-\d\dT/.test(path.basename(vd))) return { ok: false }; try { fs.rmSync(vd, { recursive: true, force: true }); return { ok: true }; } catch (e) { return { ok: false }; } }
function tmPin(o) { const f = path.join(tmRoot(o.dir), tmSan(o.id), String(o.v || '').replace(/[^\w.-]/g, '_'), 'meta.json'); try { const m = JSON.parse(fs.readFileSync(f, 'utf8')); m.pin = !!o.pin; fs.writeFileSync(f, JSON.stringify(m)); return { ok: true }; } catch (e) { return { ok: false }; } }

/* ===== Pasarle el mundo: empaqueta una carpeta de partida, la recibe del otro lado y la desempaqueta ===== */
const WTX = new Map(), WTR = new Map();
const wtSan = s => String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^\.+/, '').trim().slice(0, 80) || 'mundo';
function wtRoots() { const e = tmEnv(); return { pz: path.join(e.home, 'Zomboid', 'Saves'), mc: path.join(e.appdata, '.minecraft', 'saves') }; }
function worldList() {
  const R = wtRoots(), out = [], dirs = p => { try { return fs.readdirSync(p, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name); } catch (e) { return []; } };
  const add = (o) => { const w = tmWalk(o.dir, '', [], 4000); if (!w.length) return; out.push(Object.assign(o, { size: w.reduce((a, f) => a + f.size, 0), m: w.reduce((a, f) => Math.max(a, f.m), 0) })); };
  for (const mode of dirs(R.pz)) for (const w of dirs(path.join(R.pz, mode))) add({ game: 'Project Zomboid', kind: 'pz', mode, name: w, dir: path.join(R.pz, mode, w) });
  for (const w of dirs(R.mc)) add({ game: 'Minecraft', kind: 'mc', mode: '', name: w, dir: path.join(R.mc, w) });
  return out.sort((a, b) => b.m - a.m).slice(0, 60);
}
async function worldPack(o) {
  if (track.size > 0) return { ok: false, err: 'Cerrá el juego antes de empaquetar el mundo' };
  const dir = String(o.dir || ''); let st; try { st = fs.statSync(dir); } catch (e) { return { ok: false, err: 'No se encontró esa carpeta' }; }
  if (!st.isDirectory()) return { ok: false, err: 'Elegí una carpeta' };
  const files = tmWalk(dir, '', [], 100000); if (!files.length) return { ok: false, err: 'La carpeta está vacía' };
  const raw = files.reduce((a, f) => a + f.size, 0); if (raw > 1.5e9) return { ok: false, err: 'El mundo pesa más de 1,5 GB: es demasiado para mandarlo así' };
  const id = crypto.randomBytes(6).toString('hex'), tmp = path.join(app.getPath('temp'), 'wt-' + id + '.gz');
  const hdr = Buffer.from(JSON.stringify({ v: 1, name: wtSan(o.name || path.basename(dir)), kind: ['pz', 'mc'].includes(o.kind) ? o.kind : '', mode: wtSan(o.mode || ''), files: files.map(f => ({ p: f.rel, s: f.size })) })), len = Buffer.alloc(4); len.writeUInt32BE(hdr.length);
  const gz = zlib.createGzip({ level: 3 }), out = fs.createWriteStream(tmp), hash = crypto.createHash('sha1');
  gz.on('data', d => hash.update(d)); gz.pipe(out);
  const done = new Promise((res, rej) => { out.on('finish', res); out.on('error', rej); gz.on('error', rej); });
  try {
    gz.write(len); gz.write(hdr);
    for (const f of files) {
      let n = 0; const fp = path.join(dir, ...f.rel.split('/'));
      if (f.size > 0) await new Promise((res, rej) => { const rs = fs.createReadStream(fp, { start: 0, end: f.size - 1 }); rs.on('data', d => { n += d.length; }); rs.on('error', rej); rs.on('end', res); rs.pipe(gz, { end: false }); });
      if (n !== f.size) throw new Error('El mundo cambió mientras lo empaquetaba. Cerrá el juego y probá de nuevo');
    }
    gz.end(); await done;
  } catch (e) { try { gz.destroy(); out.destroy(); fs.unlinkSync(tmp); } catch (x) {} return { ok: false, err: String(e.message || e) }; }
  const size = fs.statSync(tmp).size, sha = hash.digest('hex');
  WTX.set(id, { file: tmp, size }); return { ok: true, id, size, raw, files: files.length, sha, name: wtSan(o.name || path.basename(dir)) };
}
function worldRead(o) { const x = WTX.get(o.id); if (!x) return null; const fd = fs.openSync(x.file, 'r'); try { const b = Buffer.alloc(Math.min(1 << 20, Math.max(0, +o.len || 0))); const n = fs.readSync(fd, b, 0, b.length, +o.off || 0); return b.subarray(0, n); } finally { fs.closeSync(fd); } }
function worldDrop(id) { const x = WTX.get(id); if (x) { try { fs.unlinkSync(x.file); } catch (e) {} WTX.delete(id); } const r = WTR.get(id); if (r) { try { fs.closeSync(r.fd); } catch (e) {} try { fs.unlinkSync(r.file); } catch (e) {} WTR.delete(id); } return true; }
function worldRecvOpen(o) { const id = String(o.id || '').replace(/[^\w]/g, ''); if (!id) return false; const file = path.join(app.getPath('temp'), 'wtr-' + id + '.gz'); WTR.set(id, { file, fd: fs.openSync(file, 'w'), n: 0 }); return true; }
function worldRecvChunk(o) { const r = WTR.get(String(o.id)); if (!r) return false; const b = Buffer.from(o.buf); fs.writeSync(r.fd, b, 0, b.length); r.n += b.length; return true; }
function worldUnpack(file, root) {
  return new Promise((resolve) => {
    let buf = Buffer.alloc(0), st = 0, hdr = null, fi = 0, left = 0, ws = null, dest = null, fail = '', total = 0;
    const gu = zlib.createGunzip(), rs = fs.createReadStream(file);
    const bail = (m) => { if (fail) return; fail = m; try { rs.destroy(); gu.destroy(); if (ws) ws.destroy(); } catch (e) {} resolve({ ok: false, err: m }); };
    const next = () => { // abre el archivo siguiente (los vacios se crean aca)
      while (hdr && fi < hdr.files.length) {
        const f = hdr.files[fi], parts = String(f.p).split('/'); if (parts.some(p => !p || p === '..' || /[:\\]/.test(p) || path.isAbsolute(p))) { bail('Archivo con ruta inválida'); return false; }
        const t = path.join(dest, ...parts); if (!t.startsWith(dest + path.sep)) { bail('Archivo con ruta inválida'); return false; }
        fs.mkdirSync(path.dirname(t), { recursive: true });
        if (f.s === 0) { fs.writeFileSync(t, ''); fi++; continue; }
        ws = fs.createWriteStream(t); left = f.s; return true;
      }
      return false;
    };
    gu.on('data', chunk => {
      if (fail) return; buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
      for (;;) {
        if (st === 0) { if (buf.length < 4) return; const n = buf.readUInt32BE(0); if (n > 8e6) return bail('Archivo dañado'); st = 1; hdr = { n }; buf = buf.subarray(4); }
        if (st === 1) {
          if (buf.length < hdr.n) return; let h; try { h = JSON.parse(buf.subarray(0, hdr.n).toString('utf8')); } catch (e) { return bail('Archivo dañado'); }
          buf = buf.subarray(hdr.n); hdr = h; if (!Array.isArray(hdr.files) || hdr.files.length > 200000) return bail('Archivo dañado');
          const R = wtRoots(), base = hdr.kind === 'pz' ? path.join(R.pz, wtSan(hdr.mode || 'Sandbox')) : hdr.kind === 'mc' ? R.mc : path.join(tmEnv().docs, 'WINTER mundos');
          fs.mkdirSync(base, { recursive: true }); let d = path.join(base, wtSan(hdr.name)), k = 0; while (fs.existsSync(d)) d = path.join(base, wtSan(hdr.name) + (k++ ? ' (recibido ' + k + ')' : ' (recibido)'));
          fs.mkdirSync(d, { recursive: true }); dest = d; st = 2; if (!next()) { st = 3; }
        }
        if (st === 2) {
          while (buf.length && ws) {
            const take = Math.min(left, buf.length); ws.write(buf.subarray(0, take)); buf = buf.subarray(take); left -= take; total += take;
            if (left === 0) { ws.end(); ws = null; fi++; if (!next()) { st = 3; } }
          }
          if (st === 2) return;
        }
        if (st === 3) return;
      }
    });
    gu.on('end', () => { if (fail) return; const fin = () => resolve(hdr && fi >= hdr.files.length ? { ok: true, dest, files: hdr.files.length, kind: hdr.kind, name: hdr.name } : { ok: false, err: 'El archivo llegó incompleto' }); if (ws) { ws.on('finish', fin); } else fin(); });
    gu.on('error', () => bail('Archivo dañado')); rs.on('error', () => bail('No se pudo leer lo recibido')); rs.pipe(gu);
  });
}
async function worldRecvClose(o) {
  const id = String(o.id || '').replace(/[^\w]/g, ''), r = WTR.get(id); if (!r) return { ok: false, err: 'No hay nada recibido' };
  try { fs.closeSync(r.fd); } catch (e) {}
  const finish = (x) => { try { fs.unlinkSync(r.file); } catch (e) {} WTR.delete(id); return x; };
  if (r.n !== +o.size) return finish({ ok: false, err: 'Llegó incompleto (' + r.n + ' de ' + (+o.size) + ' bytes)' });
  const h = crypto.createHash('sha1'); await new Promise((res) => fs.createReadStream(r.file).on('data', d => h.update(d)).on('end', res).on('error', res));
  if (h.digest('hex') !== o.sha) return finish({ ok: false, err: 'Llegó dañado (no coincide la verificación)' });
  return finish(await worldUnpack(r.file, null));
}

/* ===== Estacion de emulacion: detectar emuladores, escanear ROMs, estados guardados y RetroAchievements ===== */
const EMROM = new Set(['nes', 'sfc', 'smc', 'gb', 'gbc', 'gba', 'n64', 'z64', 'v64', 'nds', 'gcm', 'gcz', 'rvz', 'wbfs', 'wad', 'md', 'gen', 'smd', 'sms', 'gg', 'pce', 'cso', 'iso', 'cue', 'chd', 'pbp', 'zip', 'a26', '32x']);
function emScan(o) {
  const out = [], seen = new Set(); let n = 0;
  const walk = (d, rel, depth) => {
    if (depth > 6 || n > 30000) return; let ls = []; try { ls = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ls) {
      if (++n > 30000) return; const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/^(\$|\.|System Volume)/.test(e.name)) walk(p, rel + '/' + e.name, depth + 1); continue; }
      const ext = path.extname(e.name).slice(1).toLowerCase(); if (!EMROM.has(ext)) continue;
      let st; try { st = fs.statSync(p); } catch (x) { continue; }
      if (st.size < 8 * 1024 && ext !== 'cue') continue;
      const k = p.toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push({ p, ext, size: st.size, hint: rel });
    }
  };
  for (const d of (o.dirs || []).slice(0, 8)) { try { if (fs.statSync(d).isDirectory()) walk(d, path.basename(d), 0); } catch (e) {} }
  const cues = new Set(out.filter(x => x.ext === 'cue').map(x => x.p.slice(0, -4).toLowerCase()));
  return out.filter(x => !(x.ext === 'bin' && cues.has(x.p.slice(0, -4).toLowerCase()))).slice(0, 5000);
}

/* instalación de emuladores desde su página oficial */
const EMSRC = {
  dolphin: { page: 'https://dolphin-emu.org/download/', re: /https:\/\/dl\.dolphin-emu\.org\/(?:releases|builds)\/[^"'\s<>]+?x64\.7z/g, exe: /^dolphin\.exe$/i },
  pcsx2: { gh: 'PCSX2/pcsx2', a: /windows-x64-Qt.*\.7z$/i, bad: /symbols|arm/i, exe: /^pcsx2.*\.exe$/i },
  duck: { gh: 'stenzek/duckstation', a: /windows-x64.*\.zip$/i, bad: /symbols|arm|debug/i, exe: /^duckstation.*\.exe$/i },
  ppsspp: { page: 'https://www.ppsspp.org/download/', re: /(?:https?:\/\/[^"'\s<>]*)?\/files\/[^"'\s<>]*ppsspp_win\.zip/g, exe: /^ppsspp.*\.exe$/i },
  melon: { gh: 'melonDS-emu/melonDS', a: /windows-(x86_64|x64)\.zip$/i, bad: /arm/i, exe: /^melonds\.exe$/i },
  mgba: { gh: 'mgba-emu/mgba', a: /win64\.(zip|7z)$/i, bad: /arm|psp|wii/i, exe: /^mgba(-qt)?\.exe$/i },
  mesen: { gh: 'SourMesen/Mesen2', a: /windows\.zip$/i, bad: /aot|linux|mac/i, exe: /^mesen2?\.exe$/i },
  ludusavi: { gh: 'mtkennerly/ludusavi', a: /win64\.zip$/i, bad: /portable|arm/i, exe: /^ludusavi\.exe$/i },
  snes9x: { gh: 'snes9x/snes9x', a: /win32-x64\.zip$/i, bad: /arm|debug/i, exe: /^snes9x.*\.exe$/i },
};
const EM_HOSTS = /^(github\.com|api\.github\.com|objects\.githubusercontent\.com|release-assets\.githubusercontent\.com|dolphin-emu\.org|dl\.dolphin-emu\.org|www\.ppsspp\.org|ppsspp\.org)$/i;
function emOk(u) { try { const x = new URL(u); return x.protocol === 'https:' && EM_HOSTS.test(x.hostname); } catch (e) { return false; } }
function emFindExe(dir, re) {
  let hit = ''; const walk = (d, depth) => {
    if (hit || depth > 3) return; let ls = []; try { ls = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; }
    for (const f of ls) if (!f.isDirectory() && re.test(f.name)) { hit = path.join(d, f.name); return; }
    for (const f of ls) if (f.isDirectory()) walk(path.join(d, f.name), depth + 1);
  }; walk(dir, 0); return hit;
}
let emBusy = false;
async function emInstall(id) {
  const S = EMSRC[id]; if (!S) return { ok: false, err: 'src' };
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  if (emBusy) return { ok: false, err: 'busy' }; emBusy = true;
  const prog = (p, t) => { try { if (win && !win.isDestroyed()) win.webContents.send('emprog', { id, p, t }); } catch (e) {} };
  const H = { 'User-Agent': 'WINTEER/' + app.getVersion(), Accept: 'application/vnd.github+json' };
  try {
    prog(0, 'Buscando la última versión');
    let url = '';
    if (S.gh) {
      const r = await nfetch('https://api.github.com/repos/' + S.gh + '/releases/latest', { headers: H }); if (!r.ok) return { ok: false, err: 'net' };
      const j = await r.json(); const as = (j.assets || []).filter(a => S.a.test(a.name) && !(S.bad && S.bad.test(a.name)));
      as.sort((a, b) => (/\.zip$/i.test(a.name) ? 0 : 1) - (/\.zip$/i.test(b.name) ? 0 : 1));
      url = as[0] && as[0].browser_download_url;
    } else {
      const r = await nfetch(S.page, { headers: { 'User-Agent': 'Mozilla/5.0 WINTEER' } }); if (!r.ok) return { ok: false, err: 'net' };
      const t = await r.text(); const ms = t.match(S.re) || []; let u = ms.find(x => /releases/.test(x)) || ms[0];
      if (u && u.startsWith('/')) u = new URL(S.page).origin + u; url = u;
    }
    if (!url || !emOk(url)) return { ok: false, err: 'src' };
    const ext = /\.7z($|\?)/i.test(url) ? '7z' : 'zip';
    const base = path.join(app.getPath('userData'), 'emulators'), dir = path.join(base, id), tmpf = path.join(base, id + '.' + ext);
    fs.mkdirSync(base, { recursive: true });
    const r = await nfetch(url, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, redirect: 'follow' });
    if (!r.ok || !r.body) return { ok: false, err: 'net' };
    const tot = Number(r.headers.get('content-length')) || 0; if (tot > 700 * 1024 * 1024) return { ok: false, err: 'big' };
    const ws = fs.createWriteStream(tmpf); let got = 0, last = 0; const rd = r.body.getReader();
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; got += value.length; if (got > 700 * 1024 * 1024) { ws.destroy(); return { ok: false, err: 'big' }; }
      if (!ws.write(Buffer.from(value))) await new Promise(res => ws.once('drain', res));
      const now = Date.now(); if (now - last > 400) { last = now; prog(tot ? Math.round(got / tot * 90) : 50, 'Descargando'); }
    }
    await new Promise(res => ws.end(res));
    prog(92, 'Descomprimiendo'); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} fs.mkdirSync(dir, { recursive: true });
    const run = (cmd, args, env) => new Promise(res => execFile(cmd, args, { windowsHide: true, timeout: 300000, env: Object.assign({}, process.env, env || {}) }, err => res(!err)));
    if (ext === 'zip') await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Expand-Archive -LiteralPath $env:WT_Z -DestinationPath $env:WT_D -Force'], { WT_Z: tmpf, WT_D: dir });
    else {
      await run(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', tmpf, '-C', dir]);
      if (!emFindExe(dir, S.exe)) for (const z of [path.join(process.env.ProgramFiles || '', '7-Zip', '7z.exe'), path.join(process.env['ProgramFiles(x86)'] || '', '7-Zip', '7z.exe')]) { if (fs.existsSync(z) && await run(z, ['x', '-y', '-o' + dir, tmpf])) break; }
    }
    try { fs.unlinkSync(tmpf); } catch (e) {}
    const exe = emFindExe(dir, S.exe); if (!exe) return { ok: false, err: ext === '7z' ? 'x7z' : 'unzip', url };
    prog(100, 'Listo'); return { ok: true, exe };
  } catch (e) { return { ok: false, err: 'net' }; }
  finally { emBusy = false; }
}


/* Ludusavi: detecta dónde guarda cada juego instalado (se baja solo, en silencio) */
let lsvCache = { t: 0, v: null };
function lsvPaths(files) {
  const GEN = /^(documents|my games|mis documentos|saved games|appdata|roaming|local|locallow|users|desktop|downloads|onedrive|program files|program files \(x86\)|steam|steamapps|common)$/i, out = [];
  for (const f0 of files) {
    const f = String(f0).replace(/\//g, path.sep), dir = path.dirname(f), parts = dir.split(path.sep).filter(Boolean);
    out.push((parts.length < 4 || GEN.test(path.basename(dir))) ? f : dir);
  }
  const u = [...new Set(out)].sort((a, b) => a.length - b.length), keep = [];
  for (const p of u) if (!keep.some(k => p === k || p.startsWith(k + path.sep))) keep.push(p);
  return keep.slice(0, 40);
}
async function lsvScan(o) {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  if (lsvCache.v && !(o && o.force) && Date.now() - lsvCache.t < 10 * 60000) return lsvCache.v;
  const dir = path.join(app.getPath('userData'), 'emulators', 'ludusavi');
  let exe = emFindExe(dir, /^ludusavi\.exe$/i);
  if (!exe) { const r = await emInstall('ludusavi'); if (!r || !r.ok) return { ok: false, err: (r && r.err) || 'net' }; exe = r.exe; }
  const cd = path.join(app.getPath('userData'), 'ludusavi-cfg'); fs.mkdirSync(cd, { recursive: true });
  const cf = path.join(cd, 'config.yaml');
  try {
    const roots = steamLibs('').filter(l => { try { return fs.statSync(path.join(l, 'steamapps')).isDirectory(); } catch (e) { return false; } });
    const y = ['manifest:', '  enable: true'].concat(roots.length ? ['roots:'].concat(roots.flatMap(l => ['  - path: "' + l.replace(/\\/g, '/') + '"', '    store: steam'])) : ['roots: []']);
    fs.writeFileSync(cf, y.join('\n') + '\n', 'utf8');
  } catch (e) {}
  const out = await new Promise(res => execFile(exe, ['--config', cd, 'backup', '--preview', '--api', '--try-update'], { windowsHide: true, timeout: 180000, maxBuffer: 64 * 1024 * 1024 }, (err, so) => res(so ? String(so) : '')));
  let j; try { j = JSON.parse(out); } catch (e) { return { ok: false, err: 'parse' }; }
  const games = []; for (const k of Object.keys(j.games || {})) {
    const g = j.games[k], fl = Object.keys((g && g.files) || {}); if (!fl.length) continue;
    games.push({ name: k, paths: lsvPaths(fl) });
  }
  lsvCache = { t: Date.now(), v: { ok: true, games } }; return lsvCache.v;
}
function driveFind() {
  const home = os.homedir(), c = [path.join(home, 'Google Drive'), path.join(home, 'Google Drive', 'Mi unidad'), path.join(home, 'Google Drive', 'My Drive')];
  for (let i = 71; i <= 90; i++) { const L = String.fromCharCode(i) + ':\\'; for (const n of ['Mi unidad', 'My Drive']) c.push(L + n); }
  for (const d of c) { try { if (fs.statSync(d).isDirectory()) return d; } catch (e) {} }
  return '';
}
function emDetect(cat) {
  const e = tmEnv(), pf = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], path.join(e.local, 'Programs'), path.join(e.home, 'Desktop'), path.join(e.home, 'Downloads'), e.docs, path.join(e.home, 'scoop', 'apps'), 'C:\\Emulators', 'D:\\Emulators', 'C:\\Emuladores', 'D:\\Emuladores', 'C:\\Games', 'D:\\Games', 'C:\\RetroArch', 'D:\\RetroArch'].filter(Boolean);
  const res = {}, rx = (cat || []).map(c => ({ id: c.id, re: new RegExp(c.re, 'i') })); let budget = 9000;
  const walk = (d, depth) => {
    if (depth > 3 || budget <= 0) return; let ls = []; try { ls = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; }
    for (const f of ls) {
      if (--budget <= 0) return; const p = path.join(d, f.name);
      if (f.isDirectory()) { if (!/^(\.|node_modules|Windows|\$)/.test(f.name)) walk(p, depth + 1); }
      else if (/\.exe$/i.test(f.name)) for (const r of rx) if (!res[r.id] && r.re.test(f.name)) res[r.id] = p;
    }
  };
  for (const d of pf) walk(d, 0);
  return res;
}
function emStates(o) {
  const exe = String(o.exe || ''), rom = String(o.rom || ''), base = tmNorm(path.basename(rom, path.extname(rom)));
  if (!base) return [];
  const e = tmEnv(), roots = new Set([path.dirname(rom)]);
  if (exe) { roots.add(path.dirname(exe)); const nm = path.basename(path.dirname(exe)); roots.add(path.join(e.appdata, nm)); roots.add(path.join(e.docs, nm)); roots.add(path.join(e.local, nm)); }
  for (const x of ['Dolphin Emulator', 'PCSX2', 'DuckStation', 'PPSSPP', 'mGBA', 'Snes9x', 'melonDS', 'Mesen2', 'Mesen', 'RetroArch']) { roots.add(path.join(e.appdata, x)); roots.add(path.join(e.docs, x)); roots.add(path.join(e.docs, x, 'PSP')); }
  const ST_RE = /^(state\d*|ss\d|mss|ml\d|\d{3}|p2s|ppst|s\d\d|savestate|sst|zst|st\d)$/i, SV_RE = /^(sav|srm|dsv|sa1|eep|fla|mcr|mc)$/i;
  const out = [], seen = new Set(); let n = 0;
  const walk = (d, depth) => {
    if (depth > 3 || n > 8000) return; let ls = []; try { ls = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; }
    for (const f of ls) {
      if (++n > 8000) return; const p = path.join(d, f.name);
      if (f.isDirectory()) { walk(p, depth + 1); continue; }
      const ext = path.extname(f.name).slice(1), nb = tmNorm(f.name.slice(0, f.name.length - ext.length - 1));
      if (!nb.includes(base) && !tmNorm(f.name).includes(base)) continue;
      const kind = ST_RE.test(ext) ? 'state' : SV_RE.test(ext) ? 'save' : ''; if (!kind) continue;
      const k = p.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
      let st; try { st = fs.statSync(p); } catch (x) { continue; }
      let thumb = ''; for (const t of [p + '.png', p.slice(0, p.length - ext.length - 1) + '.png']) { try { if (fs.existsSync(t)) { thumb = pathToFileURL(t).href; break; } } catch (x) {} }
      out.push({ p, n: f.name, kind, size: st.size, m: st.mtimeMs, thumb });
    }
  };
  for (const r of roots) walk(r, 0);
  return out.sort((a, b) => b.m - a.m).slice(0, 60);
}
/* RetroAchievements: usuario y clave quedan solo en main */
const RAC = { list: {}, game: {} };
async function raApi(ep, q) {
  const u = cfg.raUser, k = cfg.raKey; if (!u || !k) return { err: 'nocred' };
  const url = 'https://retroachievements.org/API/' + ep + '.php?' + new URLSearchParams(Object.assign({ z: u, y: k }, q)).toString();
  try { const r = await nfetch(url, { headers: { 'user-agent': UA } }); if (r.status === 401 || r.status === 403) return { err: 'auth' }; if (!r.ok) return { err: 'http' }; return { data: await r.json() }; } catch (e) { return { err: 'net' }; }
}
const raNorm = s => String(s || '').toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/~.*?~/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/[^a-z0-9]/g, '');
async function raGame(o) {
  const con = +o.console; if (!con) return { ok: false, err: 'nosys' };
  if (!cfg.raUser || !cfg.raKey) return { ok: false, err: 'nocred' };
  const ck = con + ':' + raNorm(o.name), hit = RAC.game[ck]; if (hit && !o.force && Date.now() - hit.t < 10 * 6e4) return hit.r;
  let L = RAC.list[con]; const lf = path.join(app.getPath('userData'), 'ra-list-' + con + '.json');
  if (!L) { try { const st = fs.statSync(lf); if (Date.now() - st.mtimeMs < 7 * 864e5) L = JSON.parse(fs.readFileSync(lf, 'utf8')); } catch (e) {} }
  if (!L) { const r = await raApi('API_GetGameList', { i: con, f: 1, h: 0 }); if (r.err) return { ok: false, err: r.err }; L = (Array.isArray(r.data) ? r.data : []).map(x => ({ id: x.ID, t: x.Title, n: x.NumAchievements || 0 })); try { fs.writeFileSync(lf, JSON.stringify(L)); } catch (e) {} }
  RAC.list[con] = L;
  const nm = raNorm(o.name); let g = L.find(x => raNorm(x.t) === nm && x.n > 0) || L.find(x => raNorm(x.t) === nm);
  if (!g) { const c = L.filter(x => x.n > 0 && raNorm(x.t).startsWith(nm) && nm.length > 6); if (c.length === 1) g = c[0]; }
  if (!g) return { ok: false, err: 'nomatch' };
  const r = await raApi('API_GetGameInfoAndUserProgress', { g: g.id, u: cfg.raUser }); if (r.err) return { ok: false, err: r.err };
  const d = r.data || {}, A = Object.values(d.Achievements || {}), list = A.map(a => ({ id: String(a.ID), t: a.Title, d: a.Description, p: +a.Points || 0, e: a.DateEarnedHardcore || a.DateEarned || '', b: a.BadgeName })).sort((a, b) => (b.e ? 1 : 0) - (a.e ? 1 : 0) || String(b.e).localeCompare(String(a.e)));
  const res = { ok: true, gid: g.id, title: d.Title || g.t, total: list.length, earned: list.filter(x => x.e).length, pts: list.filter(x => x.e).reduce((s, x) => s + x.p, 0), list: list.slice(0, 200) };
  RAC.game[ck] = { t: Date.now(), r: res }; return res;
}

/* ===== IA local con Ollama: usa lo que ya esta instalado, placa de video por defecto, se descarga de memoria al terminar y se bloquea con un juego abierto ===== */
function ollamaReq(method, p, body, ms, ctl) {
  return new Promise((resolve) => {
    const http = require('http'); let done = false;
    const fin = (r) => { if (!done) { done = true; resolve(r); } };
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = http.request({ host: '127.0.0.1', port: 11434, path: p, method, headers: data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {} }, (res) => {
      let t = ''; res.setEncoding('utf8'); res.on('data', d => { t += d; if (t.length > 2e6) req.destroy(); }); res.on('end', () => fin({ status: res.statusCode, text: t }));
    });
    req.setTimeout(ms || 4000, () => { req.destroy(); fin({ status: 0, text: '', timeout: true }); });
    req.on('error', () => fin({ status: 0, text: '' }));
    if (ctl) ctl.kill = () => { try { req.destroy(); } catch (e) {} fin({ status: 0, text: '', aborted: true }); };
    if (data) req.write(data); req.end();
  });
}
async function aiStatus() {
  const busy = track.size > 0;
  const r = await ollamaReq('GET', '/api/tags', null, 2500);
  if (r.status !== 200) return { ok: false, busy, models: [] };
  let m = []; try { m = (JSON.parse(r.text).models || []).map(x => x.name).filter(Boolean); } catch (e) {}
  return { ok: true, busy, models: m };
}
async function aiAsk(o) {
  if (track.size > 0) return { ok: false, busy: true };
  const model = String(o && o.model || '').slice(0, 80); if (!model) return { ok: false, err: 'Sin modelo' };
  const ctl = {}, watch = setInterval(() => { if (track.size > 0 && ctl.kill) ctl.kill(); }, 1200);
  const threads = Math.max(2, Math.floor(os.cpus().length / 2));
  const opts = (cpu) => Object.assign({ num_thread: threads, num_ctx: 4096, temperature: 0.7, num_predict: 200 }, cpu ? { num_gpu: 0 } : {});
  const msgs = Array.isArray(o.messages) ? o.messages.slice(-30).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 1500) })) : null;
  const go = (cpu) => msgs
    ? ollamaReq('POST', '/api/chat', { model, messages: [{ role: 'system', content: String(o.system || '').slice(0, 4000) }].concat(msgs), stream: false, keep_alive: 0, options: opts(cpu) }, 180000, ctl)
    : ollamaReq('POST', '/api/generate', { model, prompt: String(o.prompt || '').slice(0, 8000), system: String(o.system || '').slice(0, 2000), stream: false, keep_alive: 0, options: opts(cpu) }, 180000, ctl);
  /* por defecto usa la placa de video (no hay juego abierto, asi que no compite); si falla (poca memoria de video) reintenta con el procesador */
  let r = await go(!!o.cpu);
  if (!o.cpu && !r.aborted && r.status === 500 && track.size === 0) r = await go(true);
  clearInterval(watch);
  if (r.aborted || track.size > 0) return { ok: false, busy: true };
  if (r.status !== 200) return { ok: false, err: r.timeout ? 'Tardó demasiado. Probá con un modelo más chico' : 'Ollama no respondió' };
  try { const j = JSON.parse(r.text); return { ok: true, text: String(j.response || (j.message && j.message.content) || '').trim() }; } catch (e) { return { ok: false, err: 'Respuesta inválida' }; }
}

/* ===== reconocimiento de voz de Windows (sin internet) para hablarle a la mascota ===== */
let aiLis = false;
function aiListen() {
  if (process.platform !== 'win32') return Promise.resolve({ ok: false, err: 'os' });
  if (aiLis) return Promise.resolve({ ok: false, err: 'busy' }); aiLis = true;
  const ps = `
[Console]::OutputEncoding=[Text.Encoding]::UTF8
try{Add-Type -AssemblyName System.Speech}catch{Write-Output 'ERR:norec';exit}
$rec=$null
foreach($r in [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()){if($r.Culture.TwoLetterISOLanguageName -eq 'es'){$rec=$r;break}}
if($rec -eq $null){Write-Output 'ERR:norec';exit}
try{
  $e=New-Object System.Speech.Recognition.SpeechRecognitionEngine($rec)
  $e.SetInputToDefaultAudioDevice()
  $e.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
  $e.InitialSilenceTimeout=[TimeSpan]::FromSeconds(6)
  $e.EndSilenceTimeout=[TimeSpan]::FromSeconds(1)
  $e.EndSilenceTimeoutAmbiguous=[TimeSpan]::FromSeconds(1.5)
  $res=$e.Recognize([TimeSpan]::FromSeconds(14))
  if($res -ne $null){Write-Output ('OK:'+$res.Text)}else{Write-Output 'OK:'}
}catch{Write-Output 'ERR:mic'}`;
  return new Promise((resolve) => {
    try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true, timeout: 25000 }, (err, out) => {
      aiLis = false; const t = String(out || '').trim().split(/\r?\n/).pop() || '';
      if (/^OK:/.test(t)) resolve({ ok: true, text: t.slice(3).trim() }); else if (/^ERR:/.test(t)) resolve({ ok: false, err: t.slice(4) }); else resolve({ ok: false, err: 'x' });
    }); } catch (e) { aiLis = false; resolve({ ok: false, err: 'x' }); }
  });
}

/* ===== IA local: instalacion automatica de Ollama + modelo (solo desde la pagina oficial) ===== */
const OLL_HOSTS = /^(ollama\.com|www\.ollama\.com|github\.com|objects\.githubusercontent\.com|release-assets\.githubusercontent\.com)$/i;
let aiBusy = false;
function ollamaExe() { const c = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Ollama', 'ollama.exe'); return fs.existsSync(c) ? c : ''; }
function ollamaPull(model, prog) {
  return new Promise((resolve) => {
    const http = require('http'); let done = false, buf = '';
    const fin = (r) => { if (!done) { done = true; resolve(r); } };
    const data = Buffer.from(JSON.stringify({ name: model, stream: true }));
    const req = http.request({ host: '127.0.0.1', port: 11434, path: '/api/pull', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': data.length } }, (res) => {
      if (res.statusCode !== 200) { fin({ ok: false }); return; }
      res.setEncoding('utf8');
      res.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { const j = JSON.parse(l); if (j.error) { fin({ ok: false }); } else if (j.total && j.completed) prog(Math.round(j.completed / j.total * 100)); } catch (e) {} } });
      res.on('end', () => fin({ ok: true }));
    });
    req.setTimeout(120000, () => { req.destroy(); fin({ ok: false }); });
    req.on('error', () => fin({ ok: false }));
    req.write(data); req.end();
  });
}
async function aiSetup(model, force) {
  if (process.platform !== 'win32') return { ok: false, err: 'os' };
  if (aiBusy) return { ok: false, err: 'busy' }; aiBusy = true;
  const send = (p, t) => { try { if (win && !win.isDestroyed()) win.webContents.send('aiprog', { p, t }); } catch (e) {} };
  try {
    let st = await aiStatus();
    if (!st.ok) {
      let exe = ollamaExe();
      if (!exe) {
        send(0, 'Descargando Ollama');
        const dir = path.join(app.getPath('userData'), 'ollama'), setup = path.join(dir, 'OllamaSetup.exe'); fs.mkdirSync(dir, { recursive: true });
        let r = null, why = '';
        for (const u of ['https://ollama.com/download/OllamaSetup.exe', 'https://github.com/ollama/ollama/releases/latest/download/OllamaSetup.exe']) {
          try {
            const x = await nfetch(u, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() }, redirect: 'follow' });
            let host = ''; try { host = new URL(x.url || u).hostname; } catch (e) {}
            if (x.ok && x.body && OLL_HOSTS.test(host)) { r = x; break; }
            why = 'http ' + x.status + ' ' + host;
          } catch (e) { why = String(e && e.message || e).slice(0, 80); }
        }
        if (!r) return { ok: false, err: 'net', d: why };
        const tot = Number(r.headers.get('content-length')) || 0; if (tot > 3 * 1024 * 1024 * 1024) return { ok: false, err: 'big' };
        const ws = fs.createWriteStream(setup); let got = 0, last = 0; const rd = r.body.getReader();
        for (;;) {
          const { done, value } = await rd.read(); if (done) break; got += value.length; if (got > 3 * 1024 * 1024 * 1024) { ws.destroy(); return { ok: false, err: 'big' }; }
          if (!ws.write(Buffer.from(value))) await new Promise(res => ws.once('drain', res));
          const now = Date.now(); if (now - last > 500) { last = now; send(tot ? Math.round(got / tot * 40) : 20, 'Descargando Ollama'); }
        }
        await new Promise(res => ws.end(res));
        if (got < 20 * 1024 * 1024) return { ok: false, err: 'net' };
        send(41, 'Revisando que sea el instalador oficial');
        const sig = await new Promise((res) => { try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '$s=Get-AuthenticodeSignature -LiteralPath $env:WT_F;Write-Output ($s.Status.ToString()+"|"+$s.SignerCertificate.Subject)'], { windowsHide: true, timeout: 30000, env: Object.assign({}, process.env, { WT_F: setup }) }, (e, o) => res(String(o || ''))); } catch (e) { res(''); } });
        if (/^HashMismatch|^NotTrusted/i.test(sig) || (/^Valid/i.test(sig) && !/ollama/i.test(sig))) { try { fs.unlinkSync(setup); } catch (e) {} return { ok: false, err: 'sig' }; }
        send(45, 'Instalando Ollama');
        await new Promise((res) => { try { execFile(setup, ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-'], { windowsHide: true, timeout: 15 * 60000 }, () => res()); } catch (e) { res(); } });
        try { fs.unlinkSync(setup); } catch (e) {}
        exe = ollamaExe(); if (!exe) return { ok: false, err: 'inst' };
      }
      send(70, 'Iniciando Ollama');
      for (let i = 0; i < 20 && !(st = await aiStatus()).ok; i++) await new Promise(r => setTimeout(r, 1500));
      if (!st.ok) { try { spawn(exe, ['serve'], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch (e) {} for (let i = 0; i < 25 && !(st = await aiStatus()).ok; i++) await new Promise(r => setTimeout(r, 1500)); }
      if (!st.ok) return { ok: false, err: 'start' };
    }
    if (!st.models.length || (force && model && !st.models.some(x => x.startsWith(String(model))))) {
      const m = String(model || (os.totalmem() < 12 * 1024 * 1024 * 1024 ? 'dolphin-phi' : 'huihui_ai/dolphin3-abliterated')).slice(0, 60);
      send(75, 'Bajando el modelo ' + m);
      const r = await ollamaPull(m, (p) => send(75 + Math.round(p * 0.24), 'Bajando el modelo ' + m));
      if (!r.ok) return { ok: false, err: 'pull' };
      if (force) { for (const x of st.models.filter(n => /^(dolphin-mistral|dolphin3(:|$))/.test(n))) { try { await ollamaReq('DELETE', '/api/delete', { name: x }, 20000); } catch (e) {} } }
    }
    send(100, 'Listo');
    return { ok: true };
  } catch (e) { return { ok: false, err: 'x', d: String(e && e.message || e).slice(0, 80) }; }
  finally { aiBusy = false; }
}



/* ---- Cuenta de WINTER (Google + Firebase): datos atados a la cuenta ---- */
const ACCT_F = () => path.join(app.getPath('userData'), 'account.json');
const ACCT_OAUTH = { cid: '349625187003-944ufa13bn0frrnr268267sap6sjn6gs.apps.googleusercontent.com', csec: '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' }; /* cliente OAuth tipo "Escritorio" de Google (no es un secreto real) */
let ACCT_TK = { id: '', exp: 0 };
function acctCfg() {
  let c = { cid: ACCT_OAUTH.cid, csec: ACCT_OAUTH.csec };
  try { const j = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'account-oauth.json'), 'utf8')); if (j.cid) c = { cid: String(j.cid).trim(), csec: String(j.csec || '').trim() }; } catch (e) {}
  return c;
}
function acctRead() {
  try {
    const j = JSON.parse(fs.readFileSync(ACCT_F(), 'utf8'));
    let rt = '';
    if (j.rt) { try { if (j.enc) { const { safeStorage } = require('electron'); rt = safeStorage.decryptString(Buffer.from(j.rt, 'base64')); } else rt = Buffer.from(j.rt, 'base64').toString('utf8'); } catch (e) { rt = ''; } }
    return { rt, uid: j.uid || '', email: j.email || '', name: j.name || '', last: j.last || 0 };
  } catch (e) { return { rt: '', uid: '', email: '', name: '', last: 0 }; }
}
function acctWrite(o) {
  let rt = '', enc = false;
  try { const { safeStorage } = require('electron'); if (safeStorage.isEncryptionAvailable()) { rt = safeStorage.encryptString(o.rt || '').toString('base64'); enc = true; } } catch (e) {}
  if (!rt) rt = Buffer.from(o.rt || '', 'utf8').toString('base64');
  fs.writeFileSync(ACCT_F(), JSON.stringify({ rt, enc, uid: o.uid || '', email: o.email || '', name: o.name || '', last: o.last || 0 }));
}
async function acctJson(url, opt) {
  const r = await nfetch(url, opt); let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, j };
}
async function acctToken(fbk) {
  if (ACCT_TK.id && Date.now() < ACCT_TK.exp - 60000) return ACCT_TK.id;
  const a = acctRead(); if (!a.rt) return '';
  const r = await acctJson('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(fbk), { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
  if (r.status !== 200 || !r.j || !r.j.id_token) { try { trkLog('cuenta refresco falló ' + r.status); } catch (e) {} return ''; }
  ACCT_TK = { id: r.j.id_token, exp: Date.now() + (parseInt(r.j.expires_in, 10) || 3600) * 1000 };
  if (r.j.refresh_token && r.j.refresh_token !== a.rt) acctWrite(Object.assign(a, { rt: r.j.refresh_token }));
  return ACCT_TK.id;
}
function acctStatus() {
  const a = acctRead(), c = acctCfg();
  return { signed: !!(a.rt && a.uid), email: a.email, name: a.name, uid: a.uid, last: a.last, cfg: !!c.cid };
}
async function acctLogin(fbk) {
  const c = acctCfg();
  if (!c.cid) return { ok: false, err: 'Falta configurar el acceso con Google (ver la guía).' };
  const http = require('http');
  const verifier = crypto.randomBytes(32).toString('base64url'), challenge = crypto.createHash('sha256').update(verifier).digest('base64url'), state = crypto.randomBytes(12).toString('hex');
  return await new Promise(resolve => {
    let done = false, srv = null;
    const fin = r => { if (done) return; done = true; try { srv && srv.close(); } catch (e) {} resolve(r); };
    srv = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url, 'http://127.0.0.1');
        if (u.pathname !== '/') { res.writeHead(404); res.end(); return; }
        const code = u.searchParams.get('code'), err = u.searchParams.get('error');
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end('<!doctype html><meta charset="utf-8"><title>WINTER</title><body style="background:#0b0b0b;color:#fff;font-family:system-ui;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><h2>' + (code && u.searchParams.get('state') === state ? 'Listo, ya podés volver a WINTER' : 'No se pudo iniciar sesión') + '</h2><p style="color:#999">Podés cerrar esta pestaña.</p></div>');
        if (!code || u.searchParams.get('state') !== state) { fin({ ok: false, err: err === 'access_denied' ? 'Cancelaste el inicio de sesión.' : 'No se pudo iniciar sesión.' }); return; }
        const redirect = 'http://127.0.0.1:' + srv.address().port;
        const t = await acctJson('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'code=' + encodeURIComponent(code) + '&client_id=' + encodeURIComponent(c.cid) + '&client_secret=' + encodeURIComponent(c.csec) + '&redirect_uri=' + encodeURIComponent(redirect) + '&grant_type=authorization_code&code_verifier=' + encodeURIComponent(verifier) });
        if (t.status !== 200 || !t.j || !t.j.id_token) { try { trkLog('cuenta google token ' + t.status + ' ' + JSON.stringify(t.j || {}).slice(0, 200)); } catch (e) {} fin({ ok: false, err: 'Google rechazó el inicio de sesión (' + ((t.j && (t.j.error_description || t.j.error)) || t.status) + ').' }); return; }
        const f = await acctJson('https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=' + encodeURIComponent(fbk), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ postBody: 'id_token=' + t.j.id_token + '&providerId=google.com', requestUri: 'http://localhost', returnIdpCredential: true, returnSecureToken: true }) });
        if (f.status !== 200 || !f.j || !f.j.idToken) { try { trkLog('cuenta firebase ' + f.status + ' ' + JSON.stringify(f.j || {}).slice(0, 300)); } catch (e) {} fin({ ok: false, err: 'Firebase no aceptó la cuenta (' + ((f.j && f.j.error && f.j.error.message) || f.status) + '). Revisá que el acceso con Google esté activado en Firebase.' }); return; }
        ACCT_TK = { id: f.j.idToken, exp: Date.now() + (parseInt(f.j.expiresIn, 10) || 3600) * 1000 };
        acctWrite({ rt: f.j.refreshToken, uid: f.j.localId, email: f.j.email || '', name: f.j.displayName || '', last: 0 });
        try { if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } } catch (e) {}
        fin({ ok: true, email: f.j.email || '', name: f.j.displayName || '', uid: f.j.localId });
      } catch (e) { try { trkLog('cuenta login error ' + (e && e.message)); } catch (_) {} fin({ ok: false, err: 'Error al iniciar sesión.' }); }
    });
    srv.on('error', () => fin({ ok: false, err: 'No se pudo abrir el puerto local para el inicio de sesión.' }));
    srv.listen(0, '127.0.0.1', () => {
      const redirect = 'http://127.0.0.1:' + srv.address().port;
      shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?client_id=' + encodeURIComponent(c.cid) + '&redirect_uri=' + encodeURIComponent(redirect) + '&response_type=code&scope=' + encodeURIComponent('openid email profile') + '&code_challenge=' + challenge + '&code_challenge_method=S256&state=' + state + '&prompt=select_account');
      setTimeout(() => fin({ ok: false, err: 'Se agotó el tiempo para iniciar sesión.' }), 180000);
    });
  });
}
async function acctFs(method, rel, body, fbk, fbp) {
  const tk = await acctToken(fbk); if (!tk) return { status: 401, j: null };
  const url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(fbp) + '/databases/(default)/documents/' + rel;
  return await acctJson(url, { method, headers: { authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
}

app.whenReady().then(() => {
  /* limpieza unica: restos de LaunchBox y manuales de una version beta anterior */
  try { for (const n of ['lb', 'manuals']) { const d = path.join(app.getPath('userData'), n); if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); } } catch (e) {}
  setupUpdater();
  CACHE = path.join(app.getPath('userData'), 'imgcache'); idx.clear(); loadIdxA();
  /* temporales propios que quedaron a medio camino (WINTER se cerró en medio de una operación): se borran los de más de un día */
  setTimeout(async () => { try { const T = app.getPath('temp'), now = Date.now(); let n = 0; for (const f of await fs.promises.readdir(T)) { if (!/^(wt-call-\d+\.webm|wt-film-\d+\.jpg|wt-pack-\d+\.mrpack|wtr?-\w+\.gz|moonlight-setup\.exe|tailscale-setup\.exe)$/i.test(f)) continue; const p = path.join(T, f); try { if (now - (await fs.promises.stat(p)).mtimeMs > 864e5) { await fs.promises.unlink(p); n++; } } catch (e) {} } if (n) trkLog('temporales viejos borrados: ' + n); } catch (e) {} }, 90e3);
  /* caché de imágenes con tope de 1,5 GB (una revisión por día, a los 2 min de abrir): se borran las menos usadas y se vuelven a bajar si hacen falta */
  /* (se recorre de a tandas y sin bloquear: con miles de imágenes la ventana no se traba) */
  setTimeout(async () => { try { if (Date.now() - (cfg.icPr || 0) < 864e5) return; cfg.icPr = Date.now(); saveCfg(); const L = []; let tot = 0;
    const ls = await fs.promises.readdir(CACHE);
    for (let k = 0; k < ls.length; k += 64) { const part = await Promise.all(ls.slice(k, k + 64).map((f) => { const p = path.join(CACHE, f); return fs.promises.stat(p).then((s) => ({ p, f, z: s.size, t: Math.max(s.atimeMs, s.mtimeMs) }), () => null); })); for (const x of part) if (x) { tot += x.z; L.push(x); } }
    if (tot <= 1.5e9) return; L.sort((a, b) => a.t - b.t); let n = 0; for (const x of L) { if (tot <= 1.2e9) break; try { await fs.promises.unlink(x.p); tot -= x.z; n++; const m = x.f.match(/^([0-9a-f]{40})\./); if (m) idx.delete(m[1]); } catch (e) {} }
    trkLog('caché de imágenes: se liberaron ' + n + ' archivos'); } catch (e) {} }, 120e3);
  protocol.handle('wimg', imgHandler);
  ipcMain.handle('launch', async (_e, o) => {
    const flN = String(o.name || '') + ' ' + (o.exe ? path.basename(String(o.exe)) : ''); if (flIs(flN)) flFix();
    const isScr = !!(o.exe && /\.(bat|cmd|lnk|url|ps1)$/i.test(String(o.exe)));
    /* el archivo del juego ya no está (se movió o se borró): se avisa al instante en vez de quedar "jugando" sin abrir nada */
    try { if (o.exe && /^[a-z]:[\\/]|^\\\\/i.test(String(o.exe)) && !fs.existsSync(String(o.exe))) { trkLog('no existe el archivo del juego: ' + o.exe); return { ok: false, fail: 1, err: 'missing' }; } } catch (e) {}
    /* ports que abren con .bat/.cmd/acceso directo: sigo los programas que corren desde la carpeta del juego para contar las horas */
    let tracking = false;
    if (!o.sw) {
      if (!isScr) tracking = watch(o);
      else { let sd = ''; try { const x = String(o.exe), ex = path.extname(x).toLowerCase(); if (ex === '.lnk') { const t = shell.readShortcutLink(x); sd = path.dirname(String(t.target || '')); if (!/[\\/]/.test(sd) || /[\\/](windows|system32|syswow64)$/i.test(sd)) sd = ''; } else if (ex !== '.url') sd = path.dirname(x); } catch (e) {} if (sd && sd.length > 3) tracking = watch(Object.assign({}, o, { exe: '', xdir: sd })); }
    } trkLog('launch ' + o.id + ' (' + String(o.name || '').slice(0, 40) + ') app=' + (o.app || 0) + ' exe=' + (o.exe ? path.win32.basename(String(o.exe)) : '-') + ' uri=' + (o.uri ? 'si' : 'no') + ' tracking=' + tracking); /* software (Lossless Scaling, Wallpaper Engine): se abre sin seguirlo, sin OBS ni horas */
    try {
      if (o.uri) await shell.openExternal(o.uri);
      else if (o.shellApp) { const c = spawn('explorer.exe', [o.shellApp], { detached: true, stdio: 'ignore' }); c.unref(); }
      else if (o.exe && isScr) {
        const x = String(o.exe), ext = path.extname(x).toLowerCase();
        if (ext === '.bat' || ext === '.cmd') { const c = spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'call', path.basename(x)], { cwd: path.dirname(x), detached: true, stdio: 'ignore' }); c.on('error', () => (track.delete(o.id), send({ type: 'never', id: o.id, fail: 1, err: 'No se pudo abrir el juego. Verificá que siga en su carpeta' }))); c.unref(); }
        else if (ext === '.ps1') { const c = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', x], { cwd: path.dirname(x), detached: true, stdio: 'ignore' }); c.on('error', () => (track.delete(o.id), send({ type: 'never', id: o.id, fail: 1, err: 'No se pudo abrir el juego. Verificá que siga en su carpeta' }))); c.unref(); }
        else { const er = await shell.openPath(x); if (er) { track.delete(o.id); return { ok: false, fail: 1, err: er }; } }
      }
      else if (o.exe) {
        const fl = flIs(String(o.name || '') + ' ' + path.basename(String(o.exe))), env = fl ? Object.assign({}, process.env, { __COMPAT_LAYER: 'RunAsInvoker' }) : process.env;
        if (fl) { try { const sp = flSider(o.exe); if (sp) { const ps = await listProcs(); if (!ps.some((q) => /[\\/]sider\.exe$/i.test(String(q)))) { const sc = spawn(sp, [], { cwd: path.dirname(sp), detached: true, stdio: 'ignore', env }); sc.on('error', () => {}); sc.unref(); await new Promise((r) => setTimeout(r, 2500)); } } } catch (e) {} }
        const c = spawn(o.exe, cueFix(o.exe, Array.isArray(o.args) ? o.args.map(String).slice(0, 12) : []), { cwd: path.dirname(o.exe), detached: true, stdio: 'ignore', env }); c.on('error', () => (track.delete(o.id), send({ type: 'never', id: o.id, fail: 1, err: 'No se pudo abrir el juego. Verificá que siga en su carpeta' }))); c.unref();
      }
      else if (o.app) await shell.openExternal('steam://rungameid/' + o.app);
    } catch (e) { track.delete(o.id); return { ok: false, fail: 1, err: String(e) }; }
    return { ok: true, tracking };
  });
  /* programas de la biblioteca: estado, horas propias, ícono real y apertura en un clic */
  const PRG = require('./progs.js'), prg = PRG.make({ fs, file: path.join(app.getPath('userData'), 'programas.json'), names: listNamesN, emit: send });
  let prgT = null, prgSt = ''; const prgIco = {};
  const prgExe = (it) => { try { if (it.pg) return it.exe && fs.existsSync(it.exe) ? it.exe : ''; if (it.app) { const k = PRG.info(it), d = k && installDir(it.app, prgSt); if (d) for (const n of k.exe) { const f = path.join(d, n); if (fs.existsSync(f)) return f; } return ''; } return it.exe && fs.existsSync(String(it.exe)) ? String(it.exe) : ''; } catch (e) { return ''; } };
  /* programas instalados que se reconocen solos; las rutas quedan acá y a la ventana van solo los nombres */
  let prgF = new Map(), prgFT = 0, prgFP = null;
  const prgReg = () => Promise.all(['HKLM\\SOFTWARE', 'HKLM\\SOFTWARE\\WOW6432Node', 'HKCU\\Software'].map((h) => new Promise((res) => execFile('reg', ['query', h + '\\Microsoft\\Windows\\CurrentVersion\\Uninstall', '/s'], { windowsHide: true, timeout: 15000, maxBuffer: 3e7 }, (_x, so) => res(String(so || ''))))));
  ipcMain.handle('progsFind', async () => {
    if (process.platform !== 'win32') return { ok: false };
    try {
      if (!prgFP && (!prgFT || Date.now() - prgFT > 120000)) prgFP = (async () => {
        const pub = process.env.PUBLIC || 'C:\\Users\\Public', pd = process.env.ProgramData || 'C:\\ProgramData', sm = ['Microsoft', 'Windows', 'Start Menu', 'Programs'];
        const l = await require('./progfind.js').find({ fs, path, dirs: [path.join(app.getPath('appData'), ...sm), path.join(pd, ...sm), app.getPath('desktop'), path.join(pub, 'Desktop')], link: (f) => shell.readShortcutLink(f), reg: prgReg, libs: [...steamLibs(prgSt)] });
        prgF = new Map(l.map((x) => [x.k, x])); prgFT = Date.now();
      })().finally(() => { prgFP = null; });
      if (prgFP) await prgFP; return { ok: true, list: [...prgF.values()].map((x) => ({ k: x.k, name: x.name, app: x.app || 0, cat: (require('./proglist.js').byKey(x.k) || {}).cat, desc: require('./progdesc.js').of(x.name) })) };
    } catch (e) { return { ok: false }; }
  });
  const prgFill = (it) => {
    if (it && it.pg) { const f = prgF.get(it.pg); return f ? { id: it.id, pg: it.pg, exe: f.exe || '', lnk: f.lnk || '', stm: f.app || 0, run: f.run } : null; }
    const p = it && it.name && require('./proglist.js').byName(it.name); return p && !it.exe ? { ...it, run: p.run } : it;
  };
  ipcMain.handle('progsSet', async (_e, o) => {
    try {
      prgSt = String((o && o.steamDir) || ''); const r = prg.set(((o && o.list) || []).map(prgFill).filter(Boolean)), ico = {};
      for (const it of prg.items()) { if (prgIco[it.id] === undefined) { const f = prgExe(it); if (f) { try { prgIco[it.id] = await require('./exeico.js').read(fs, f); if (/^data:image\/png/.test(prgIco[it.id])) { try { const im = nativeImage.createFromDataURL(prgIco[it.id]); if (im.getSize().width > 128) prgIco[it.id] = im.resize({ width: 128, quality: 'best' }).toDataURL(); } catch (e) {} } if (!prgIco[it.id]) { const im = await app.getFileIcon(f, { size: 'large' }); prgIco[it.id] = im && !im.isEmpty() ? im.toDataURL() : ''; } } catch (e) { prgIco[it.id] = ''; } } } if (prgIco[it.id]) ico[it.id] = prgIco[it.id]; }
      if (prg.items().length && !prgT && process.platform === 'win32') { prgT = setInterval(() => prg.scan().catch(() => {}), 60000); setTimeout(() => prg.scan().catch(() => {}), 1500); }
      if (!prg.items().length && prgT) { clearInterval(prgT); prgT = null; }
      const cat = {}, desc = {}; for (const it of (o && o.list) || []) if (it && it.name) { const p = require('./proglist.js').byName(it.name); if (p) { cat[it.id] = p.cat; desc[it.id] = require('./progdesc.js').of(p.name); } }
      return { ok: true, ico, cat, desc, cats: require('./proglist.js').CATS, ...r };
    } catch (e) { return { ok: false }; }
  });
  ipcMain.handle('progsOpen', async (_e, id) => {
    try {
      const it = prg.items().find((x) => x.id === id); if (!it) return { ok: false }; const k = PRG.info(it), f = prgExe(it); await prg.scan().catch(() => {});
      const open = !!prg.state().on[id];
      if (open && k) { const r = await new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', PRG.front(k.win)], { windowsHide: true, timeout: 8000 }, (_x, out) => res(String(out || '').trim() === '1'))); if (r) return { ok: true, front: 1 }; }
      if (it.pg) { if (it.stm && !it.lnk) await shell.openExternal('steam://rungameid/' + (+it.stm)); else if (await shell.openPath(it.lnk || it.exe)) return { ok: false }; }
      /* ya abierto pero sin ventana (en la bandeja): al ejecutarlo de nuevo, muestra la suya */
      else if ((open || !it.app) && f) { const c = spawn(f, [], { cwd: path.dirname(f), detached: true, stdio: 'ignore' }); c.on('error', () => {}); c.unref(); }
      else if (it.app) await shell.openExternal('steam://rungameid/' + (+it.app)); else return { ok: false };
      for (const t of [2500, 7000, 15000, 30000]) setTimeout(() => prg.scan().catch(() => {}), t);
      return { ok: true };
    } catch (e) { return { ok: false }; }
  });
  ipcMain.handle('exportFile', async (_e, o) => {
    try { const f = path.join(app.getPath('desktop'), String(o.name).replace(/[^\w.-]/g, '_')); fs.writeFileSync(f, o.json, 'utf8'); return { ok: true, file: f }; }
    catch (e) { return { ok: false, err: String(e) }; }
  });
  ipcMain.handle('artTint', async (_e, u0) => { try { let u = String(u0 || ''); if (/^wimg:/i.test(u)) u = new URL(u).searchParams.get('u') || ''; if (!/^(https?|file):/i.test(u)) return null; const im = nativeImage.createFromBuffer(await srcBuffer(u)); if (im.isEmpty()) return null; return im.resize({ width: 96, height: 54, quality: 'good' }).toBitmap(); } catch (e) { return null; } });
  ipcMain.handle('artFocus', async (_e, u0) => { try { let u = String(u0 || ''); if (/^wimg:/i.test(u)) u = new URL(u).searchParams.get('u') || ''; if (!/^https?:/i.test(u)) return null; const im = nativeImage.createFromBuffer(await srcBuffer(u)); if (im.isEmpty()) return null; const q = im.resize({ width: 160, quality: 'good' }), z = q.getSize(); return require('./foco').foco(q.toBitmap(), z.width, z.height); } catch (e) { return null; } });
  ipcMain.handle('httpImg', async (_e, u0) => {
    try {
      const u = new URL(u0);
      if (!/(^|\.)steamgriddb\.com$/.test(u.hostname)) return null;
      const r = await nfetch(u0, { headers: { 'user-agent': UA } });
      if (!r.ok) return null;
      const buf = Buffer.from(await r.arrayBuffer());
      return { mime: r.headers.get('content-type') || 'image/png', b64: buf.toString('base64') };
    } catch (e) { return null; }
  });
  ipcMain.handle('fbsdk', async () => {
    try {
      const V = '11.0.0', d = path.join(app.getPath('userData'), 'fbsdk', V); fs.mkdirSync(d, { recursive: true });
      const get = async (n) => { const f = path.join(d, n); try { const t = fs.readFileSync(f, 'utf8'); if (t.length > 1000) return t; } catch (e) {}
        const r = await nfetch('https://www.gstatic.com/firebasejs/' + V + '/' + n, { headers: { 'User-Agent': 'WINTEER/' + app.getVersion() } }); if (!r.ok) return '';
        const t = await r.text(); if (t.length < 1000 || t.length > 3e6) return ''; fs.writeFileSync(f, t); return t; };
      const a = await get('firebase-app.js'), s = await get('firebase-firestore.js'); if (!a || !s) return null;
      const sp = (t) => [...t.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)].map(m => m[1]).filter(x => /^(\.|https?:)/.test(x));
      const sa = sp(a), ss = sp(s); if (sa.length || ss.some(x => !/firebase-app\.js$/.test(x))) return null;
      return { a, s, specs: ss };
    } catch (e) { return null; }
  });
  ipcMain.handle('http', async (_e, o) => {
    try {
      const u = new URL(o.url);
      if (!/(^|\.)(steamgriddb\.com|howlongtobeat\.com|translate\.googleapis\.com|firestore\.googleapis\.com|api\.steampowered\.com|store\.steampowered\.com|www\.reddit\.com|www\.eurogamer\.net|www\.pcgamer\.com|www\.rockpapershotgun\.com|www\.gamespot\.com|store-site-backend-static\.ak\.epicgames\.com|catalog\.gog\.com)$/.test(u.hostname)) return { status: 0, text: '' };
      const r = await nfetch(o.url, { method: o.method || 'GET', headers: { 'user-agent': UA, ...(o.headers || {}) }, body: o.body });
      return { status: r.status, text: await r.text(), date: r.headers.get('date') || '' };
    } catch (e) { return { status: 0, text: '' }; }
  });
  ipcMain.handle('docScan', async (_e, o) => {
    if (process.platform !== 'win32') return { ok: true, list: [] };
    const since = Math.max(Date.now() - 14 * 864e5, +o.since || 0) - 5000;
    const ps = "$ErrorActionPreference='SilentlyContinue';$s=[DateTimeOffset]::FromUnixTimeMilliseconds([int64]$env:WT_S).LocalDateTime;$ev=Get-WinEvent -FilterHashtable @{LogName='Application';Id=1000,1002,1026;StartTime=$s} -MaxEvents 120;$ev | ForEach-Object { [pscustomobject]@{t=[int64]([DateTimeOffset]$_.TimeCreated).ToUnixTimeMilliseconds();id=$_.Id;m=$_.Message} } | ConvertTo-Json -Compress";
    const out = await new Promise((res) => { try { execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true, maxBuffer: 8e6, timeout: 25000, env: Object.assign({}, process.env, { WT_S: String(since) }) }, (err, so) => res(err ? '' : String(so))); } catch (e) { res(''); } });
    let arr = []; try { const j = JSON.parse(out || '[]'); arr = Array.isArray(j) ? j : [j]; } catch (e) {}
    const g1 = (re, s) => { const x = re.exec(s); return x ? x[1].trim() : ''; };
    const exe = String(o.exe || '').split(/[\\/]/).pop().toLowerCase(), list = [];
    for (const ev of arr) {
      const msg = String(ev.m || '');
      let app = g1(/(?:Faulting application name|Nombre de la aplicaci[oó]n con errores):\s*([^,\r\n]+)/i, msg), pth = g1(/(?:Faulting application path|Ruta de acceso de la aplicaci[oó]n con errores):\s*([^\r\n]+)/i, msg);
      const mod = g1(/(?:Faulting module name|Nombre del m[oó]dulo con errores):\s*([^,\r\n]+)/i, msg), code = g1(/(?:Exception code|C[oó]digo de excepci[oó]n):\s*(0x[0-9a-f]+)/i, msg);
      let net = '';
      if (ev.id === 1026) { app = g1(/(?:Application|Aplicaci[oó]n):\s*([^\r\n]+)/i, msg); net = g1(/Exception Info:\s*([^\r\n]+)/i, msg); }
      if (!app || /winteer|electron/i.test(app + pth)) continue;
      const hit = (exe && app.toLowerCase() === exe) || (o.steam && /steamapps[\\/]common/i.test(pth)) || (!exe && !o.steam && ev.t >= (+o.since || 0) - 5000);
      if (!hit) continue;
      list.push({ t: ev.t, id: ev.id, app, mod, code: code.toLowerCase(), net: net.slice(0, 160), path: pth });
      if (list.length >= 5) break;
    }
    return { ok: true, list };
  });
  ipcMain.handle('playniteHltb', async () => { try { return playniteHltb(); } catch (e) { return { found: false, list: [] }; } });
  ipcMain.handle('igdbMonth', async (_e, o) => { try {
    const from = Math.floor(o.from / 1000), to = Math.floor(o.to / 1000);
    const rows = await igq(o.id, o.secret, 'games', 'fields name,slug,url,first_release_date,hypes,platforms.abbreviation,artworks.image_id,screenshots.image_id,cover.image_id; where first_release_date >= ' + from + ' & first_release_date < ' + to + ' & hypes != null & parent_game = null & version_parent = null; sort hypes desc; limit 30;');
    return { items: (rows || []).map(g => ({ id: g.id, n: g.name, ts: g.first_release_date * 1000, hy: g.hypes || 0, u: g.url || ('https://www.igdb.com/games/' + g.slug), pl: ((g.platforms || []).map(p => p.abbreviation).filter(Boolean)).slice(0, 5).join(' · '), img: (g.artworks && g.artworks[0] && g.artworks[0].image_id) || (g.screenshots && g.screenshots[0] && g.screenshots[0].image_id) || '', cv: (g.cover && g.cover.image_id) || '' })) };
  } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('igdbSagas', async (_e, o) => { try {
    const { id, secret } = o, out = { apps: {}, names: {} };
    const F = 'name,first_release_date,collection.id,collection.name,collections.id,collections.name';
    const pick = (g) => { const c = g.collection || (g.collections && g.collections[0]); const ts = g.first_release_date ? g.first_release_date * 1000 : 0; return c ? { gi: g.id, cid: c.id, cn: c.name, ts } : { gi: g.id, x: 1 }; };
    const nrm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const apps = o.apps || [];
    for (let i = 0; i < apps.length; i += 100) {
      const ch = apps.slice(i, i + 100).filter((x) => /^\d+$/.test(x)), list = ch.map((x) => '"' + x + '"').join(',');
      if (!ch.length) continue;
      let ex;
      try { ex = await igq(id, secret, 'external_games', `fields game,uid; where uid = (${list}) & external_game_source = 1; limit 500;`); }
      catch (e) { if (String(e.message) === 'auth') throw e; ex = await igq(id, secret, 'external_games', `fields game,uid; where uid = (${list}) & category = 1; limit 500;`); }
      const ids = [...new Set((ex || []).filter((x) => x.game).map((x) => x.game))];
      for (let j = 0; j < ids.length; j += 100) {
        const gs = await igq(id, secret, 'games', `fields ${F}; where id = (${ids.slice(j, j + 100).join(',')}); limit 100;`), by = {};
        (gs || []).forEach((g) => { by[g.id] = g; });
        (ex || []).forEach((x) => { if (by[x.game]) { const p = pick(by[x.game]); if (!out.apps[x.uid] || p.cid) out.apps[x.uid] = p; } });
      }
    }
    for (const it of (o.names || []).slice(0, 60)) {
      const n = String(it.n || '').replace(/[™®©]/g, '').replace(/"/g, '').trim(); if (!n) continue;
      try {
        const r = await igq(id, secret, 'games', `search "${n}"; fields ${F}; limit 6;`), n0 = nrm(n);
        const g = (r || []).find((x) => nrm(x.name) === n0) || (r || []).find((x) => nrm(x.name).startsWith(n0) || n0.startsWith(nrm(x.name)));
        out.names[it.k] = g ? pick(g) : { x: 1 };
      } catch (e) { if (String(e.message) === 'auth') throw e; }
    }
    return out;
  } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('igdbSagaGames', async (_e, o) => { try {
    const out = {};
    for (const cid of (o.cids || []).slice(0, 12)) {
      if (!/^\d+$/.test(String(cid))) continue;
      const rows = await igq(o.id, o.secret, 'games', `fields name,first_release_date,cover.image_id,platforms; where collections = (${cid}) & parent_game = null & version_parent = null; sort first_release_date asc; limit 60;`);
      out[cid] = (rows || []).map((g) => ({ id: g.id, n: g.name, ts: g.first_release_date ? g.first_release_date * 1000 : 0, cv: (g.cover && g.cover.image_id) || '', pc: !(g.platforms && g.platforms.length) || g.platforms.some((p) => [6, 14, 3].includes(p)) }));
    }
    return { sagas: out };
  } catch (e) { return { error: String(e.message || e) }; } });
  /* sagas propias (sin id de coleccion de IGDB): busca la coleccion/franquicia por nombre y trae sus juegos */
  ipcMain.handle('igdbSagaNames', async (_e, o) => { try {
    const out = {}, nk = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const it of (o.items || []).slice(0, 10)) {
      const nm = String(it.n || '').replace(/["\\]/g, ''); if (!nm) continue;
      const ids = { collections: [], franchises: [] };
      for (const ep of ['collections', 'franchises']) {
        const r = await igq(o.id, o.secret, ep, `fields name; search "${nm}"; limit 6;`);
        (r || []).forEach((x) => { const a2 = nk(x.name), b2 = nk(nm); if (a2 === b2 || a2.startsWith(b2) || b2.startsWith(a2)) ids[ep].push(x.id); });
      }
      const w = []; if (ids.collections.length) w.push(`collections = (${ids.collections.join(',')})`); if (ids.franchises.length) w.push(`franchises = (${ids.franchises.join(',')})`);
      if (!w.length) continue;
      const rows = await igq(o.id, o.secret, 'games', `fields name,first_release_date,cover.image_id,platforms; where (${w.join(' | ')}) & parent_game = null & version_parent = null; sort first_release_date asc; limit 100;`);
      out[it.k] = (rows || []).map((g) => ({ id: g.id, n: g.name, ts: g.first_release_date ? g.first_release_date * 1000 : 0, cv: (g.cover && g.cover.image_id) || '', pc: !(g.platforms && g.platforms.length) || g.platforms.some((p) => [6, 14, 3].includes(p)) }));
    }
    return { sagas: out };
  } catch (e) { return { error: String(e.message || e) }; } });
  /* exporta las portadas/logos de sagas que el usuario puso a mano, a Documentos\WINTER\sagas-export */
  ipcMain.handle('sgExport', async (_e, o) => { try {
    const d = path.join(app.getPath('documents'), 'WINTER', 'sagas-export'); fs.mkdirSync(d, { recursive: true });
    let n = 0; for (const f of (o.files || []).slice(0, 600)) { const k = String(f.k || ''); if (!/^(cv|lg)_[\w.-]+$/.test(k)) continue; const ext = /webp/.test(f.t) ? 'webp' : /png/.test(f.t) ? 'png' : 'jpg'; fs.writeFileSync(path.join(d, k + '.' + ext), Buffer.from(String(f.d || ''), 'base64')); n++; }
    return { ok: true, n, dir: d };
  } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('igdbChars', async (_e, o) => { try { return await igdbChars(o); } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('igdbImg', async (_e, i) => { try { if (!/^[a-z0-9]{3,40}$/i.test(String(i))) return ''; const r = await nfetch('https://images.igdb.com/igdb/image/upload/t_720p/' + i + '.jpg'); if (!r.ok) return ''; return 'data:image/jpeg;base64,' + Buffer.from(await r.arrayBuffer()).toString('base64'); } catch (e) { return ''; } });
  ipcMain.handle('igdbVid', async (_e, o) => { try { return await igdbVid(o); } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('igdb', async (_e, o) => { try { return await igdb(o); } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('hltb', async (_e, o) => { try { return await hltb(o); } catch (e) { return { error: String(e.message || e) }; } });
  ipcMain.handle('trailer', async (_e, appid) => {
    try {
      const r = await nfetch('https://store.steampowered.com/api/appdetails?appids=' + encodeURIComponent(appid) + '&filters=movies,basic&l=spanish');
      const j = await r.json(), d = j && j[appid] && j[appid].data;
      const mv = d && d.movies && d.movies[0];
      const u = mv ? ((mv.mp4 && (mv.mp4.max || mv.mp4['480'])) || (mv.webm && (mv.webm.max || mv.webm['480'])) || '') : '';
      return { url: u || '', thumb: mv ? (mv.thumbnail || '') : '' };
    } catch (e) { return { url: '', err: String(e.message || e) }; }
  });
  const TRL = path.join(app.getPath('userData'), 'trailers'), YTX = path.join(TRL, 'yt-dlp.exe'), YLOG = path.join(TRL, '_log.txt');
  const tlog = (m) => { try { logAppend(YLOG, new Date().toISOString() + ' ' + m + '\n'); } catch (e) {} };
  /* lista de trailers sin trabar la ventana al abrir */
  ipcMain.handle('trlList', async () => { const FP = fs.promises, ex = (f) => FP.access(f).then(() => true, () => false); try { await FP.mkdir(TRL, { recursive: true }); await nmFix(); const HDK = hdDone(); const o = {}; const QF = path.join(TRL, '_q1080'); if (!(await ex(QF))) { for (const f of (await FP.readdir(TRL))) { const mm = f.match(/^(\w+)\.(mp4|webm|nx)$/); if (mm && !(await ex(path.join(TRL, mm[1] + '.cu')))) { try { await FP.unlink(path.join(TRL, f)); } catch (e) {} } } await FP.writeFile(QF, '1'); } for (const f of (await FP.readdir(TRL))) { if (/\.none$/.test(f)) { try { await FP.unlink(path.join(TRL, f)); } catch (e) {} continue; } const m = f.match(/^(\w+)\.(mp4|webm|nx)$/); if (m) o[m[1]] = m[2] === 'nx' ? '' : pathToFileURL(path.join(TRL, f)).href + (HDK[m[1]] ? '?hd' + HDK[m[1]] : ''); if (/^\w+\.(m4a|na)$/.test(f)) { try { await FP.unlink(path.join(TRL, f)); } catch (e) {} continue; } const ma = f.match(/^(\w+)\.mu\.(m4a|mp3|ogg|wav|opus|aac)$/); if (ma) o['a:' + ma[1]] = pathToFileURL(path.join(TRL, f)).href; const mk = f.match(/^(\w+)\.nm$/); if (mk) o['s:' + mk[1]] = ''; } return o; } catch (e) { return {}; } });
  /* tráilers en 1080p: se mira el tamaño real de cada archivo y los que están por debajo se vuelven a bajar.
     El viejo se borra recién cuando el nuevo ya está completo y comprobado */
  const HDF = path.join(TRL, '_hd.json'); let HDJ = null;
  const hdJ = () => { if (!HDJ) { try { HDJ = JSON.parse(fs.readFileSync(HDF, 'utf8')) || {}; } catch (e) { HDJ = {}; } } return HDJ; };
  const hdSave = () => { try { fs.writeFileSync(HDF + '.t', JSON.stringify(hdJ())); fs.renameSync(HDF + '.t', HDF); } catch (e) {} };
  const hdDone = () => { const o = {}, j = hdJ(); for (const k in j) if (j[k].n) o[k] = j[k].n; return o; };
  /* dirección del archivo con una marca que cambia cada vez que se reemplaza */
  const hdUrl = (key, fin) => { const n = Date.now().toString(36); hdJ()[key] = { n }; hdSave(); return pathToFileURL(fin).href + '?hd' + n; };
  const hdFile = (key) => { for (const x of ['mp4', 'webm']) { const f = path.join(TRL, key + '.' + x); if (fs.existsSync(f)) return f; } return ''; };
  const hdSwap = (key) => {
    const nw = path.join(TRL, key + '.hd.mp4'), fin = path.join(TRL, key + '.mp4'), bak = path.join(TRL, key + '.old.mp4'); if (!fs.existsSync(nw)) return '';
    const old = hdFile(key);
    try { if (old) fs.renameSync(old, bak); } catch (e) { return ''; }
    try { fs.renameSync(nw, fin); } catch (e) { try { if (old) fs.renameSync(bak, old); } catch (e2) {} return ''; }
    try { fs.unlinkSync(bak); } catch (e) {}
    const n = Date.now().toString(36); hdJ()[key] = { t: Date.now(), hd: 1, n }; hdSave(); return pathToFileURL(fin).href + '?hd' + n;
  };
  /* al abrir: si un cambio quedó por la mitad, se termina o se deshace */
  try { for (const f of fs.existsSync(TRL) ? fs.readdirSync(TRL) : []) { const q = f.match(/^(\w+)\.old\.mp4$/); if (q) { try { if (hdFile(q[1])) fs.unlinkSync(path.join(TRL, f)); else fs.renameSync(path.join(TRL, f), path.join(TRL, q[1] + '.mp4')); } catch (e) {} } } for (const f of fs.existsSync(TRL) ? fs.readdirSync(TRL) : []) { const q = f.match(/^(\w+)\.hd\.mp4$/); if (q) { const s = vidSize(path.join(TRL, f)); if (s && vidHd(s)) hdSwap(q[1]); else try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} } } } catch (e) {}
  /* cuáles están ya en 1080p; { clave: 1 } listo, { clave: 0 } para mejorar, { clave: 2 } no hay versión en 1080p */
  ipcMain.handle('trlHdList', async () => { const o = {}, j = hdJ(); let ch = 0; try { const ls = await fs.promises.readdir(TRL); let i = 0; for (const f of ls) { const q = f.match(/^(\w+)\.(mp4|webm)$/); if (!q) continue; const k = q[1], e = j[k] || {}; if (e.hd) { o[k] = 1; continue; } if (e.no && Date.now() - e.no < 30 * 864e5) { o[k] = 2; continue; } const s = vidSize(path.join(TRL, f)); if (s && vidHd(s)) { j[k] = Object.assign(e, { hd: 1 }); ch = 1; o[k] = 1; } else o[k] = 0; if (++i % 12 === 0) await new Promise((r) => setTimeout(r, 8)); } } catch (e) {} if (ch) hdSave(); return o; });
  ipcMain.handle('trlHd', async (_e, o) => {
    try {
      const key = String((o && o.key) || '').replace(/\W/g, ''), name = String((o && o.name) || '').replace(/[™®©"]/g, '').trim(); if (!key || !name || !hdFile(key)) return { skip: 1 };
      if (!trlRoom()) return { err: 'Poco espacio en el disco', full: 1 };
      await ytEnsure(); const tmp = path.join(TRL, key + '.dl.mp4'), nw = path.join(TRL, key + '.hd.mp4'); try { fs.unlinkSync(tmp); } catch (e) {}
      const w = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^A-Za-z0-9]+/).filter((x) => x.length > 2 && !/^(the|and|edition|deluxe|remastered|game|year|goty|definitive|complete|enhanced|standard|edicion|juego|ano|del)$/i.test(x)).sort((a, b) => b.length - a.length)[0];
      const flt = 'duration>20 & duration<420' + (w ? " & title~='(?i)" + w + "'" : '') + " & title!~='(?i)reaction|review|walkthrough|fan.?made|analysis|breakdown'";
      const args = ['ytsearch6:' + name + ' official trailer 1080p', '--max-downloads', '1', '--no-playlist', '--no-warnings', '--match-filter', flt, '-f', 'bv[height=1080][vcodec^=avc1]/bv[width=1920][height<1080][vcodec^=avc1]', '--max-filesize', '260M', '--socket-timeout', '20', '-o', tmp];
      const res = await ytRun(args, tmp);
      if (fs.existsSync(tmp)) { const s = vidSize(tmp); if (!s || !vidHd(s)) { try { fs.unlinkSync(tmp); } catch (e) {} return { err: 'archivo incompleto' }; } try { fs.unlinkSync(nw); } catch (e) {} fs.renameSync(tmp, nw); return { ready: 1 }; }
      for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.dl.')) { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} }
      const all = res.so + res.se;
      if (/not a bot|Sign in|HTTP Error (403|429)|timed out|getaddrinfo|resolve host/i.test(all) || (res.err && res.err.killed)) return { err: res.se.slice(-120) || 'sin respuesta' };
      const e = hdJ()[key] = hdJ()[key] || {}; e.no = Date.now(); hdSave(); tlog('sin 1080p ' + name + ' :: ' + res.se.slice(-160).replace(/\s+/g, ' ')); return { none: 1 };
    } catch (e) { tlog('error 1080p ' + String(e.message || e)); return { err: String(e.message || e) }; }
  });
  ipcMain.handle('trlHdUse', (_e, key) => { try { return hdSwap(String(key || '').replace(/\W/g, '')); } catch (e) { return ''; } });
  let ytReady = null;
  const ytEnsure = () => ytReady || (ytReady = (async () => {
    if (process.platform !== 'win32') throw new Error('solo Windows');
    fs.mkdirSync(TRL, { recursive: true });
    let age = Infinity; try { age = Date.now() - fs.statSync(YTX).mtimeMs; } catch (e) {}
    if (age < 7 * 864e5) return;
    if (age !== Infinity) { try { await new Promise((res) => require('child_process').execFile(YTX, ['-U'], { timeout: 60000, windowsHide: true }, () => res())); const t = new Date(); fs.utimesSync(YTX, t, t); if (Date.now() - fs.statSync(YTX).mtimeMs < 7 * 864e5) return; } catch (e) {} }
    const r = await nfetch('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe'); if (!r.ok) throw new Error('descarga yt-dlp http' + r.status);
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 5e6) throw new Error('yt-dlp incompleto');
    fs.writeFileSync(YTX + '.part', buf); fs.renameSync(YTX + '.part', YTX);
  })().catch((e) => { ytReady = null; throw e; }));
  /* los tráileres y las canciones nunca se borran solos. Lo único automático es no bajar más si al disco le quedan menos de 5 GB */
  const trlRoom = () => { try { const f = fs.statfsSync(TRL); return Number(f.bavail) * Number(f.bsize) > 5e9; } catch (e) { return true; } };
  /* un rechazo de YouTube es pasajero: no quiere decir que el juego no tenga música o tráiler */
  const ytFail = (t) => /HTTP Error|ERROR:|timed out|Sign in/i.test(String(t || ''));
  const ytRun = async (args, tmp) => {
    const go = (a) => new Promise((resolve) => require('child_process').execFile(YTX, a, { timeout: 120000, windowsHide: true, maxBuffer: 4e6 }, (err, so, se) => resolve({ err, so: String(so || ''), se: String(se || '') })));
    let r = await go(args);
    if (!fs.existsSync(tmp) && /HTTP Error (403|416)/.test(r.se)) {
      for (const f of fs.readdirSync(TRL)) if (f.startsWith(path.basename(tmp))) { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} }
      const r2 = await go(args.concat(['--extractor-args', 'youtube:player_client=android_vr,web_safari'])); if (fs.existsSync(tmp) || r2.se) r = r2;
    }
    return r;
  };
  /* una sola vez: saca la marca "sin música" que quedó puesta por error cuando YouTube rechazó la descarga (desde el 25/12/2026) */
  const nmFix = async () => { const M = path.join(TRL, '_nmfix'); try { if (fs.existsSync(M)) return; const t0 = Date.UTC(2026, 11, 25, 3); for (const f of await fs.promises.readdir(TRL)) if (/^\w+\.nm$/.test(f)) { const q = path.join(TRL, f), st = await fs.promises.stat(q); if (st.mtimeMs >= t0 && st.size === 0) await fs.promises.unlink(q).catch(() => {}); } fs.writeFileSync(M, '1'); } catch (e) {} };
  ipcMain.handle('trlGet', async (_e, o) => {
    try {
      const key = String((o && o.key) || '').replace(/\W/g, ''), name = String((o && o.name) || '').replace(/[™®©"]/g, '').trim(), appid = String((o && o.app) || '').replace(/\D/g, '');
      if (!key || !name) return { none: true };
      fs.mkdirSync(TRL, { recursive: true });
      if (!trlRoom()) return { err: 'Poco espacio en el disco', full: 1 };
      if (o && o.aud) {
        /* música del Modo consola: la canción más conocida del juego (tema principal), se guarda aparte de los trailers */
        await ytEnsure();
        const tmpA = path.join(TRL, key + '.dl.m4a'), finA = path.join(TRL, key + '.mu.m4a');
        try { fs.unlinkSync(tmpA); } catch (e) {}
        const argsA = ['ytsearch5:' + name + ' main theme soundtrack', '--max-downloads', '1', '--no-playlist', '--no-warnings', '--match-filter', 'duration>60 & duration<480', '-f', 'ba[ext=m4a]/ba[acodec^=mp4a]', '--max-filesize', '25M', '--socket-timeout', '20', '-o', tmpA];
        const resA = await ytRun(argsA, tmpA);
        if (fs.existsSync(tmpA)) { fs.renameSync(tmpA, finA); return { aurl: pathToFileURL(finA).href }; }
        tlog('sin musica ' + name + ' :: ' + resA.se.slice(-200).replace(/\s+/g, ' '));
        if (ytFail(resA.se) || (resA.err && resA.err.killed)) return { err: resA.se.slice(-120) || 'sin respuesta' };
        try { fs.writeFileSync(path.join(TRL, key + '.nm'), ''); } catch (e) {}
        return { noaud: true };
      }
      /* 1) Steam: mp4/webm directo si lo ofrece */
      if (appid) {
        try {
          const r = await nfetch('https://store.steampowered.com/api/appdetails?appids=' + appid + '&filters=movies&l=english');
          const j = await r.json(), d = j && j[appid] && j[appid].data, mv = d && d.movies;
          if (mv && mv[0] && !o.probed) { o.probed = 1; tlog('steam movie keys ' + Object.keys(mv[0]).join(',')); }
          const pick = (mv || []).map(m => ({ u: (m.mp4 && (m.mp4.max || m.mp4['480'])) || (m.webm && (m.webm.max || m.webm['480'])) || '' })).find(x => x.u);
          if (pick) {
            const u = new URL(pick.u);
            if (/(^|\.)steamstatic\.com$|(^|\.)akamaihd\.net$|(^|\.)steamcontent\.com$/.test(u.hostname)) {
              const ext = /\.webm/i.test(u.pathname) ? 'webm' : 'mp4', fin = path.join(TRL, key + '.' + ext), tmp = fin + '.part';
              const rr = await nfetch(pick.u);
              if (rr.ok) { fs.writeFileSync(tmp, Buffer.from(await rr.arrayBuffer())); fs.renameSync(tmp, fin); return { url: hdUrl(key, fin) }; }
            }
          }
        } catch (e) {}
      }
      /* 2) yt-dlp: busca el trailer oficial y baja solo el video (sin audio) */
      await ytEnsure();
      const fin = path.join(TRL, key + '.mp4'), tmp = path.join(TRL, key + '.dl.mp4');
      try { fs.unlinkSync(tmp); } catch (e) {}
      const args = ['ytsearch3:' + name + ' official game trailer', '--max-downloads', '1', '--no-playlist', '--no-warnings', '--match-filter', 'duration<420', '-f', 'bv[height<=1080][vcodec^=avc1][filesize<160M]/bv[height<=1080][vcodec^=avc1][filesize_approx<160M]/bv[height<=720][vcodec^=avc1]/bv[height<=720][ext=mp4]', '--max-filesize', '200M', '--socket-timeout', '20', '-o', tmp];
      const res = await ytRun(args, tmp);
      if (fs.existsSync(tmp)) { fs.renameSync(tmp, fin); return { url: hdUrl(key, fin) }; }
      for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.dl.')) { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} }
      tlog('sin archivo ' + name + ' :: ' + (res.err ? String(res.err.message).slice(0, 160) : 'ok') + ' :: ' + res.se.slice(-300).replace(/\s+/g, ' '));
      if (!res.err && /does not pass filter|no video/i.test(res.so + res.se)) { fs.writeFileSync(path.join(TRL, key + '.nx'), ''); return { none: true }; }
      return { err: res.se.slice(-120) || 'sin resultado' };
    } catch (e) { tlog('error ' + String(e.message || e)); return { err: String(e.message || e) }; }
  });
  /* canción propia del Modo consola */
  const musClean = (key) => { try { for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.mu.') || f === key + '.nm') { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} } } catch (e) {} };
  ipcMain.handle('musRead', async (_e, u) => { try { const f = require('url').fileURLToPath(String(u)); if (path.dirname(f) !== path.resolve(TRL) && !f.startsWith(path.resolve(TRL))) return null; return await fs.promises.readFile(f); } catch (e) { return null; } });
  ipcMain.handle('musPick', async (_e, key) => {
    try {
      key = String(key || '').replace(/\W/g, ''); if (!key) return { err: 'sin clave' };
      const r = await dialog.showOpenDialog(win, { title: 'Elegí la canción', properties: ['openFile'], filters: [{ name: 'Audio', extensions: ['mp3', 'm4a', 'aac', 'ogg', 'wav', 'opus'] }] });
      if (r.canceled || !r.filePaths[0]) return { cancel: true };
      fs.mkdirSync(TRL, { recursive: true }); musClean(key);
      const ext = path.extname(r.filePaths[0]).slice(1).toLowerCase(), fin = path.join(TRL, key + '.mu.' + ext);
      fs.copyFileSync(r.filePaths[0], fin);
      return { url: pathToFileURL(fin).href };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  ipcMain.handle('musUrl', async (_e, key, url) => {
    try {
      key = String(key || '').replace(/\W/g, ''); url = String(url || '').trim();
      if (!key || !/^https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(url)) return { err: 'Pegá un link de YouTube' };
      fs.mkdirSync(TRL, { recursive: true }); await ytEnsure();
      const tmpA = path.join(TRL, key + '.dl.m4a'); try { fs.unlinkSync(tmpA); } catch (e) {}
      await new Promise((resolve) => require('child_process').execFile(YTX, [url, '--no-playlist', '--no-warnings', '-f', 'ba[ext=m4a]/ba[acodec^=mp4a]', '--max-filesize', '40M', '--socket-timeout', '20', '-o', tmpA], { timeout: 150000, windowsHide: true, maxBuffer: 4e6 }, () => resolve()));
      if (!fs.existsSync(tmpA)) return { err: 'No se pudo bajar ese link' };
      musClean(key);
      const fin = path.join(TRL, key + '.mu.m4a'); fs.renameSync(tmpA, fin);
      return { url: pathToFileURL(fin).href };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  /* trailer propio por link: baja a un archivo de vista previa; recién con "Usar" reemplaza al trailer del juego */
  ipcMain.handle('trlUrl', async (_e, key, url) => {
    try {
      key = String(key || '').replace(/\W/g, ''); url = String(url || '').trim();
      if (!key || !/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url)) return { err: 'Pegá un link de YouTube' };
      fs.mkdirSync(TRL, { recursive: true }); await ytEnsure();
      const tmp = path.join(TRL, key + '.pv.mp4'); try { fs.unlinkSync(tmp); } catch (e) {}
      await new Promise((resolve) => require('child_process').execFile(YTX, [url, '--no-playlist', '--no-warnings', '--match-filter', 'duration<900', '-f', 'bv[height<=1080][vcodec^=avc1][filesize<160M]/bv[height<=1080][vcodec^=avc1][filesize_approx<160M]/bv[height<=720][vcodec^=avc1]/bv[height<=720][ext=mp4]', '--max-filesize', '200M', '--socket-timeout', '20', '-o', tmp], { timeout: 180000, windowsHide: true, maxBuffer: 4e6 }, () => resolve()));
      if (!fs.existsSync(tmp)) return { err: 'No se pudo bajar ese link' };
      return { url: pathToFileURL(tmp).href };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  ipcMain.handle('trlUse', (_e, key) => {
    try {
      key = String(key || '').replace(/\W/g, ''); const pv = path.join(TRL, key + '.pv.mp4'); if (!key || !fs.existsSync(pv)) return { err: 'sin vista previa' };
      for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.') && f !== key + '.pv.mp4' && !/\.(mu\.\w+|nm)$/.test(f)) { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} }
      const fin = path.join(TRL, key + '.mp4'); try { fs.renameSync(pv, fin); } catch (e) { fs.copyFileSync(pv, fin); try { fs.unlinkSync(pv); } catch (e2) {} } fs.writeFileSync(path.join(TRL, key + '.cu'), '');
      return { url: hdUrl(key, fin) };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  /* fondos de video del Modo consola: carpeta "fondos" dentro de la carpeta de datos */
  const FONDOS = () => { const d = path.join(app.getPath('userData'), 'fondos'); try { fs.mkdirSync(d, { recursive: true }); } catch (e) {} return d; };
  const FOFI = () => app.isPackaged ? path.join(process.resourcesPath, 'fondos') : path.join(__dirname, 'fondos');
  const FVID = /\.(mp4|webm|mkv|mov)$/i;
  function fondosAll() {
    const out = [], sizes = new Set();
    try { for (const f of fs.readdirSync(FOFI()).filter(x => FVID.test(x)).sort()) { const p = path.join(FOFI(), f); const sz = szOf(p, -1); if (sz < 0) continue; sizes.add(sz); const pj = p.replace(/\.[^.]+$/, '.jpg'); out.push({ n: f.replace(/\.[^.]+$/, ''), f, k: 'o:' + f, o: 1, u: pathToFileURL(p).href, p: fs.existsSync(pj) ? pathToFileURL(pj).href : '' }); } } catch (e) {}
    try { for (const f of fs.readdirSync(FONDOS()).filter(x => FVID.test(x)).sort()) { const p = path.join(FONDOS(), f); const sz = szOf(p, -1); if (sz < 0 || sizes.has(sz)) continue; out.push({ n: f.replace(/\.[^.]+$/, ''), f, k: 'u:' + f, o: 0, u: pathToFileURL(p).href }); } } catch (e) {}
    return out;
  }
  ipcMain.handle('setZoom', (_e, z) => { try { z = Math.min(1.5, Math.max(0.5, +z || 1)); if (win && !win.isDestroyed()) win.webContents.setZoomFactor(z); } catch (e) {} return true; });
  ipcMain.handle('fondosList', () => fondosAll());
  ipcMain.handle('fondosOpen', async () => { try { await shell.openPath(FONDOS()); } catch (e) {} return true; });
  ipcMain.handle('fondosAdd', async () => {
    try {
      const r = await dialog.showOpenDialog(win, { title: 'Elegí un video para el fondo', properties: ['openFile'], filters: [{ name: 'Video', extensions: ['mp4', 'webm', 'mkv', 'mov'] }] });
      if (r.canceled || !r.filePaths[0]) return { list: fondosAll() };
      const src = r.filePaths[0]; let name = path.basename(src).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'), dst = path.join(FONDOS(), name);
      for (let i = 1; fs.existsSync(dst) && i < 99; i++) dst = path.join(FONDOS(), name.replace(/(\.[^.]+)$/, ' (' + i + ')$1'));
      fs.copyFileSync(src, dst);
      return { list: fondosAll(), pick: 'u:' + path.basename(dst) };
    } catch (e) { return { list: fondosAll() }; }
  });
  ipcMain.handle('fondosDel', (_e, k) => { try { k = String(k || ''); if (k.startsWith('u:')) { const f = path.basename(k.slice(2)); fs.unlinkSync(path.join(FONDOS(), f)); } } catch (e) {} return fondosAll(); });
  ipcMain.handle('trlDiscard', (_e, key) => { try { key = String(key || '').replace(/\W/g, ''); fs.unlinkSync(path.join(TRL, key + '.pv.mp4')); } catch (e) {} return true; });
  ipcMain.handle('musDel', (_e, key) => { try { key = String(key || '').replace(/\W/g, ''); musClean(key); fs.writeFileSync(path.join(TRL, key + '.nm'), 'u'); return true; } catch (e) { return false; } });
  /* mantenimiento: mover un juego a otro disco (copia, verifica y recién después ofrece borrar el original) */
  const dirBytes = (d, lim) => { let n = 0, t = Date.now(); const st = [d]; while (st.length) { const x = st.pop(); let es; try { es = fs.readdirSync(x, { withFileTypes: true }); } catch (e) { continue; } for (const e of es) { const p = path.join(x, e.name); if (e.isDirectory()) st.push(p); else { try { n += fs.statSync(p).size; } catch (e2) {} } } if (Date.now() - t > (lim || 20000)) return -1; } return n; };
  ipcMain.handle('gmInfo', (_e, exe) => { try { const dir = path.dirname(String(exe || '')); if (!exe || !fs.existsSync(dir) || dir.length < 6 || /^[a-z]:\\?$/i.test(dir) || /windowsapps/i.test(dir)) return { none: true }; return { dir, bytes: dirBytes(dir, 25000) }; } catch (e) { return { none: true }; } });
  ipcMain.handle('gmMove', async (_e, o) => {
    try {
      const from = String((o && o.from) || ''); if (!from || !fs.existsSync(from)) return { err: 'No se encontró la carpeta del juego' };
      const r = await dialog.showOpenDialog(win, { title: 'Elegí el disco o carpeta de destino', properties: ['openDirectory', 'createDirectory'] });
      if (r.canceled || !r.filePaths[0]) return { cancel: true };
      const to = path.join(r.filePaths[0], path.basename(from));
      if (path.resolve(to).toLowerCase().startsWith(path.resolve(from).toLowerCase())) return { err: 'El destino no puede estar dentro del juego' };
      if (fs.existsSync(to)) return { err: 'Ya existe una carpeta con ese nombre en el destino' };
      const need = dirBytes(from, 25000); try { const fsx = fs.statfsSync(r.filePaths[0]); if (need > 0 && fsx.bavail * fsx.bsize < need * 1.05) return { err: 'No hay espacio suficiente en ese disco' }; } catch (e) {}
      await fs.promises.cp(from, to, { recursive: true });
      const a = dirBytes(from, 60000), b = dirBytes(to, 60000);
      if (a >= 0 && b >= 0 && a !== b) { try { await fs.promises.rm(to, { recursive: true, force: true }); } catch (e) {} return { err: 'La copia no quedó igual al original; no se cambió nada' }; }
      return { from, to };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  ipcMain.handle('gmRm', async (_e, dir) => { try { dir = String(dir || ''); if (dir.length < 8 || /^[a-z]:\\?$/i.test(dir) || /windows|program files$|system32/i.test(dir)) return false; await fs.promises.rm(dir, { recursive: true, force: true }); return true; } catch (e) { return false; } });
  ipcMain.handle('gmOpen', (_e, p) => { try { shell.showItemInFolder(String(p || '')); return true; } catch (e) { return false; } });
  ipcMain.handle('trlPick', async (_e, key) => {
    try {
      key = String(key || '').replace(/\W/g, ''); if (!key) return { err: 'sin clave' };
      const r = await dialog.showOpenDialog(win, { title: 'Elegí el trailer', properties: ['openFile'], filters: [{ name: 'Video', extensions: ['mp4', 'webm', 'mov', 'm4v'] }] });
      if (r.canceled || !r.filePaths[0]) return { cancel: true };
      fs.mkdirSync(TRL, { recursive: true });
      for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.') && !/\.(mu\.\w+|nm)$/.test(f)) { try { fs.unlinkSync(path.join(TRL, f)); } catch (e) {} }
      const ext = (path.extname(r.filePaths[0]).slice(1).toLowerCase() === 'webm') ? 'webm' : 'mp4', fin = path.join(TRL, key + '.' + ext);
      fs.copyFileSync(r.filePaths[0], fin); fs.writeFileSync(path.join(TRL, key + '.cu'), '');
      return { url: hdUrl(key, fin) };
    } catch (e) { return { err: String(e.message || e) }; }
  });
  ipcMain.handle('flInfo', () => { const f = flFiles(); return { found: f.length > 0, good: f.some((x) => fs.existsSync(path.join(app.getPath('userData'), x.g))) }; });
  ipcMain.handle('flSave', () => { try { let n = 0; for (const x of flFiles()) { const b = fs.readFileSync(x.f); if (!flOk(b)) continue; fs.copyFileSync(x.f, path.join(app.getPath('userData'), x.g)); n++; } return { ok: n > 0, n }; } catch (e) { return { ok: false }; } });
  /* tamaños de los trailers sin trabar la ventana */
  ipcMain.handle('trlSizes', async () => { const o = {}; let ls = []; try { ls = await fs.promises.readdir(TRL); } catch (e) { return o; } const L = ls.map((f) => [f, f.match(/^(\w+)\.(mp4|webm)$/)]).filter((x) => x[1]); for (let k = 0; k < L.length; k += 64) { const part = await Promise.all(L.slice(k, k + 64).map(([f, m]) => fs.promises.stat(path.join(TRL, f)).then((s) => [m[1], s.size], () => null))); for (const x of part) if (x) o[x[0]] = (o[x[0]] || 0) + x[1]; } return o; });
  ipcMain.handle('trlUnmark', (_e, key) => { try { key = String(key || '').replace(/\W/g, ''); for (const x of ['.nx', '.none']) { try { fs.unlinkSync(path.join(TRL, key + x)); } catch (e) {} } return true; } catch (e) { return false; } });
  /* notas en segundo plano: Metacritic que trae Steam y, si falta, el porcentaje de reseñas positivas de Steam */
  const scLog = (a, m) => { try { const f = path.join(app.getPath('userData'), 'score.log'); logAppend(f, new Date().toISOString() + ' ' + a + ' ' + m + '\n'); } catch (e) {} };
  ipcMain.handle('scoreGet', async (_e, o) => {
    try {
      let app_ = String((o && o.app) || '').replace(/\D/g, '');
      if (!app_ && o && o.name) { /* juegos de otras tiendas: se busca el mismo título en Steam, solo si el nombre coincide exacto */
        const k = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[™®©'’]/g, '').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|(game of the year|goty|definitive|enhanced|complete|special|deluxe|gold|ultimate|anniversary|premium|standard|digital)( edition)?|edition|windows|pc)\b/g, ' ').replace(/\s+/g, '');
        const nm = k(o.name); if (nm.length < 2) return { none: 1 };
        const q0 = await nfetch('https://store.steampowered.com/api/storesearch/?l=english&cc=us&term=' + encodeURIComponent(String(o.name).replace(/[™®©]/g, '').replace(/\(.*?\)/g, ' ').trim()));
        if (!q0.ok) return { err: 'http' + q0.status };
        const it = (((await q0.json()) || {}).items || []).find((x) => x.type === 'app' && k(x.name) === nm); if (!it) return { none: 1 };
        app_ = String(it.id);
      }
      if (!app_) return { none: 1 };
      const r = await nfetch('https://store.steampowered.com/api/appdetails?appids=' + app_ + '&filters=metacritic');
      if (!r.ok) { scLog(app_, 'appdetails ' + r.status); return { err: 'http' + r.status }; }
      const j = await r.json(), d = j && j[app_] && j[app_].data, ms = d && d.metacritic && Number(d.metacritic.score);
      if (ms > 0) return { s: Math.round(ms), src: 'm' };
      const r2 = await nfetch('https://store.steampowered.com/appreviews/' + app_ + '?json=1&language=all&purchase_type=all&num_per_page=0');
      if (!r2.ok) { scLog(app_, 'appreviews ' + r2.status); return { err: 'http' + r2.status }; }
      const j2 = await r2.json(), q = j2 && j2.query_summary, tp = q ? q.total_positive : 0, tn = q ? q.total_negative : 0;
      if (tp + tn >= 25) return { s: Math.round(tp / (tp + tn) * 100), src: 'u' };
      return { none: 1 };
    } catch (e) { scLog('-', String(e.message || e)); return { err: String(e.message || e) }; }
  });
  /* el Inicio revisa cada trailer una vez (barras negras, logos y avisos): se lo pasa entero en memoria */
  ipcMain.handle('trlRead', async (_e, key) => { try { key = String(key || '').replace(/\W/g, ''); for (const x of ['mp4', 'webm']) { const f = path.join(TRL, key + '.' + x); const st = await fs.promises.stat(f).catch(() => null); if (st && st.size && st.size < 260e6) return await fs.promises.readFile(f); } } catch (e) {} return null; });
  ipcMain.handle('trlDel', (_e, key) => { try { key = String(key || '').replace(/\W/g, ''); for (const f of fs.readdirSync(TRL)) if (f.startsWith(key + '.') && !/\.(mu\.\w+|nm)$/.test(f)) fs.unlinkSync(path.join(TRL, f)); fs.writeFileSync(path.join(TRL, key + '.nx'), ''); delete hdJ()[key]; hdSave(); return true; } catch (e) { return false; } });
  ipcMain.handle('trlClear', () => { try { for (const f of fs.readdirSync(TRL)) if (f !== 'yt-dlp.exe') fs.unlinkSync(path.join(TRL, f)); } catch (e) {} return true; });
  ipcMain.handle('pickVideo', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Elegí el tráiler', properties: ['openFile'], filters: [{ name: 'Video', extensions: ['mp4', 'webm', 'mkv', 'mov'] }] });
    return r.canceled ? '' : pathToFileURL(r.filePaths[0]).href;
  });
  /* Detecta solo los juegos fuera de Steam: busca su carpeta en las ubicaciones habituales y elige el ejecutable; también avisa si el ejecutable guardado ya no existe */
  ipcMain.handle('findGames', async (_e, d) => {
    const out = [];
    try {
      const nrm = (x) => String(x || '').toLowerCase().replace(/\b(free download|steamrip|repack|deluxe|edition|goty|definitive|complete|remastered|v?\d+(\.\d+)+)\b/g, '').replace(/[^a-z0-9]/g, '');
      const roots = new Set([path.join(os.homedir(), 'Games', 'WINTER'), path.join(os.homedir(), 'Games'), path.join(app.getPath('downloads'), 'WINTER')]);
      try { const cr = cfg && cfg.installDir; if (cr) roots.add(cr); } catch (x) {}
      for (let c = 67; c <= 90; c++) { const L = String.fromCharCode(c) + ':\\'; try { if (!fs.existsSync(L)) continue; for (const n of ['Games', 'Juegos', 'Game', 'SteamRip', 'WINTER', 'Games\\WINTER']) roots.add(path.join(L, n)); } catch (x) {} }
      const dirs = [];
      for (const r of roots) { let ents; try { ents = fs.readdirSync(r, { withFileTypes: true }); } catch (x) { continue; } for (const e of ents) if (e.isDirectory() && !e.name.startsWith('.')) dirs.push({ p: path.join(r, e.name), n: nrm(e.name) }); }
      for (const g of (d && d.games) || []) {
        const r = { id: g.id };
        if (g.exe) { let ex = false, drv = true; try { ex = fs.existsSync(g.exe); if (!ex) drv = fs.existsSync(path.parse(g.exe).root); } catch (x) {} if (ex) { r.ok = true; } else if (drv) { r.gone = true; } else r.ok = true; out.push(r); if (ex || !drv) continue; }
        const t = nrm(g.t); if (t.length < 4) { if (!g.exe) out.push(r); continue; }
        const m = dirs.filter((x) => x.n.length >= 4 && (x.n === t || (Math.min(x.n.length, t.length) >= 6 && (x.n.includes(t) || t.includes(x.n))))).sort((a, b) => Math.abs(a.n.length - t.length) - Math.abs(b.n.length - t.length))[0];
        if (m) { const w = wdlExes(m.p); if (w && w.pick) { r.exe = w.pick; r.dir = m.p; r.gone = false; r.ok = true; } }
        if (!g.exe) out.push(r); else { const i = out.findIndex((x) => x.id === g.id); if (i >= 0) out[i] = r; }
      }
    } catch (e) {}
    return out;
  });
  ipcMain.handle('pickExe', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Elegí el juego', properties: ['openFile'], filters: [{ name: 'Juegos y accesos', extensions: ['exe', 'bat', 'cmd', 'lnk', 'url', 'ps1'] }, { name: 'Todos los archivos', extensions: ['*'] }] });
    return r.canceled ? '' : r.filePaths[0];
  });
  /* espacio de las cachés: se mide sin trabar WINTER (antes revisaba miles de archivos de una, con la ventana congelada) y se recuerda 30 s */
  let ciMemo = null;
  const dirSum = async (d, re) => { let n = 0, b = 0; let ls = []; try { ls = await fs.promises.readdir(d); } catch (e) { return { n, b }; } ls = ls.filter((f) => !re || re.test(f)); for (let k = 0; k < ls.length; k += 64) { const part = await Promise.all(ls.slice(k, k + 64).map((f) => fs.promises.stat(path.join(d, f)).then((s) => s.size, () => 0))); n += part.length; for (const s of part) b += s; } return { n, b }; };
  ipcMain.handle('cacheInfo', async () => { if (ciMemo && Date.now() - ciMemo.t < 30000) return ciMemo.r; const td = path.join(app.getPath('userData'), 'trailers'); const [c, t, m] = await Promise.all([dirSum(CACHE), dirSum(td, /\.(mp4|webm)$/), dirSum(td, /\.mu\.(m4a|mp3|ogg|wav|opus|aac)$/)]); const r = { n: c.n, mb: Math.round(c.b / 1048576), dir: CACHE, tn: t.n, tmb: Math.round(t.b / 1048576), mn: m.n, mmb: Math.round(m.b / 1048576) }; ciMemo = { t: Date.now(), r }; return r; });
  ipcMain.handle('clearCache', async () => { ciMemo = null; try { const ls = await fs.promises.readdir(CACHE); for (let k = 0; k < ls.length; k += 64) await Promise.all(ls.slice(k, k + 64).map((f) => fs.promises.unlink(path.join(CACHE, f)).catch(() => {}))); } catch (e) {} /* un archivo en uso ya no corta el borrado del resto */ idx.clear(); await loadIdxA(); bad.clear(); ciMemo = null; return true; });
  ipcMain.handle('scanGog', async () => { try { return await scanGog(); } catch (e) { return { found: false, list: [] }; } });
  ipcMain.handle('scanEpic', async () => { try { return scanEpic(); } catch (e) { return { found: false, list: [] }; } });
  ipcMain.handle('epicImport', async (_e, o) => { try { return await epicImport(o); } catch (e) { return { ok: false, err: 'Error inesperado con Epic', diag: String(e && e.message || e) }; } });
  ipcMain.handle('steamImport', async (_e, o) => { try { return await steamImport(o || {}); } catch (e) { return { ok: false, err: 'Error inesperado con Steam', diag: String(e && e.message || e) }; } });
  ipcMain.handle('achSync', async (_e, l) => { try { return await achSync(Array.isArray(l) ? l.slice(0, 3000) : []); } catch (e) { return { ok: false }; } });
  ipcMain.handle('achCached', async () => { try { return achCached(); } catch (e) { return { ok: false }; } });
  ipcMain.handle('achFind', async (_e, id, app, name) => { try { return await achFind(id == null ? '' : String(id), String(+app || ''), String(name || '')); } catch (e) { return { ok: false }; } });
  ipcMain.handle('achGet', async (_e, id) => { try { const e = achLoad().g[String(id)]; if (e && e.src === 'ra' && await raEs(e, 6000)) achSave(); return e ? { ok: true, e } : { ok: false }; } catch (e) { return { ok: false }; } });
  ipcMain.handle('achConnect', async (_e, k) => { try { const r = k === 'xb' ? await xbAuth(true) : k === 'ep' ? await epAuth(true) : k === 'gog' ? await gogAuth(true) : null; return { ok: !!r }; } catch (e) { return { ok: false }; } });
  ipcMain.handle('xboxImport', async (_e, o) => { try { return await xboxImport(o || {}); } catch (e) { return { ok: false, err: 'Error inesperado con Xbox', diag: String(e && e.message || e) }; } });
  ipcMain.handle('scanXbox', async () => { try { return await scanXbox(); } catch (e) { return { found: false, list: [] }; } });
  ipcMain.handle('pickDir', async () => { const r = await dialog.showOpenDialog(win, { title: 'Elegí la carpeta para las copias', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? '' : r.filePaths[0]; });
  /* ===== Descargas e instalación (dl.js) ===== */
  try {
    const { Dl } = require('./dl.js');
    const { Bt } = require('./bt.js');
    const btExe = [path.join(process.resourcesPath || '', 'bt', 'winteer-bt.exe'), path.join(__dirname, 'bt', 'bin', 'winteer-bt.exe')].find((p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }) || '';
    const btEng = process.platform === 'win32' ? new Bt({ exe: btExe, stateDir: path.join(app.getPath('userData'), 'bt') }) : null;
    dlEng = new Dl({
      bt: btEng,
      file: path.join(app.getPath('userData'), 'downloads.json'),
      defaults: { dlDir: path.join(app.getPath('downloads'), 'WINTER'), installDir: path.join(os.homedir(), 'Games', 'WINTER') },
      extract: z7Run, archiveSize: z7Size, findExes: wdlExes,
      // Para hosts que bloquean con 403: misma identidad y cookies (captcha ya resuelto) que usa la sesión de fuentes.
      // Descarga con la red de Chromium (misma huella TLS que un navegador real): los hosts con Cloudflare rechazan la de Node con 403.
      chromiumGet: (url, headers, cb) => {
        const { PassThrough } = require('stream'); const EE = require('events');
        const ses = session.fromPartition('persist:winteer-src'), out = new EE(); let rq = null, pt = null;
        out.setTimeout = () => {}; out.destroy = (e) => { try { rq && rq.abort(); } catch (x) {} try { pt && pt.destroy(); } catch (x) {} };
        try {
          rq = net.request({ url, session: ses, useSessionCookies: true, redirect: 'follow' });
          for (const [k, v] of Object.entries(headers || {})) { if (/^(host|content-length|connection|accept-encoding)$/i.test(k)) continue; try { rq.setHeader(k, v); } catch (x) {} }
          rq.on('response', (r) => {
            pt = new PassThrough(); const h = {}; for (const [k, v] of Object.entries(r.headers || {})) h[k.toLowerCase()] = Array.isArray(v) ? v[0] : v;
            pt.statusCode = r.statusCode; pt.headers = h; pt.complete = false; pt.setTimeout = () => {};
            r.on('data', (c) => { if (!pt.write(c)) { try { r.pause(); } catch (x) {} pt.once('drain', () => { try { r.resume(); } catch (x) {} }); } });
            r.on('end', () => { pt.complete = true; pt.end(); }); r.on('error', (e) => pt.destroy(e)); r.on('aborted', () => pt.destroy(new Error('aborted')));
            cb(pt);
          });
          rq.on('error', (e) => out.emit('error', e)); rq.end();
        } catch (e) { setImmediate(() => out.emit('error', e)); }
        return out;
      },
      // Enlaces que abren una página del host (MegaDB, etc.): ventana propia; el usuario aprieta "descargar" y se captura el archivo.
      webFetch: Object.assign((url, dest, onProgress) => new Promise((resolve, reject) => {
        const ses = session.fromPartition('persist:winteer-src'); let started = false, settled = false, w = null, tm = null;
        const end = (e, r) => { if (settled) return; settled = true; clearTimeout(tm); try { ses.removeListener('will-download', onDl); } catch (x) {} try { w && !w.isDestroyed() && w.destroy(); } catch (x) {} e ? reject(e) : resolve(r); };
        const onDl = (ev, item, wc) => {
          if (!w || wc !== w.webContents) return; started = true; clearTimeout(tm);
          try { fs.mkdirSync(path.dirname(dest), { recursive: true }); } catch (x) {} item.setSavePath(dest);
          try { w.hide(); } catch (x) {}
          item.on('updated', () => onProgress(item.getReceivedBytes(), item.getTotalBytes()));
          item.once('done', (e2, st) => st === 'completed' ? end(null, { size: item.getReceivedBytes(), name: item.getFilename() }) : end(new Error(st === 'cancelled' ? 'Descarga cancelada' : 'La descarga desde la página falló')));
        };
        ses.on('will-download', onDl);
        w = new BrowserWindow({ width: 1000, height: 720, title: 'WINTER · Descargar — apretá el botón de descarga de la página', autoHideMenuBar: true, backgroundColor: '#0b0b10', webPreferences: { session: ses, sandbox: true, contextIsolation: true } });
        w.setMenuBarVisibility(false);
        w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
        w.on('closed', () => { if (!started) end(new Error('Cerraste la ventana antes de empezar la descarga')); });
        tm = setTimeout(() => end(new Error('No se inició ninguna descarga en 10 minutos')), 600000);
        webFetchCancel = () => end(new Error('Descarga cancelada'));
        w.loadURL(url).catch(() => {});
      }), { cancel: () => { try { webFetchCancel && webFetchCancel(); } catch (e) {} } }),
      httpIdentity: async (url) => {
        const ses = session.fromPartition('persist:winteer-src');
        const ua = String(session.defaultSession.getUserAgent() || '').replace(/ (?!Chrome\/|Safari\/|AppleWebKit\/)[A-Za-z][\w.-]*\/[\w.+-]+/g, '');
        let cookie = ''; try { cookie = (await ses.cookies.get({ url })).map((c) => c.name + '=' + c.value).join('; '); } catch (e) {}
        return { ua, cookie };
      },
    });
    dlEng.load();
    const dlSend = (ch, d) => { try { if (win && !win.isDestroyed()) win.webContents.send('dl:ev', { t: ch, d }); } catch (e) {} };
    for (const ev of ['update', 'installed', 'uninstalled', 'removed', 'downloaded']) dlEng.on(ev, (d) => dlSend(ev, d));
    dlEng.start();
    /* mientras se descarga o instala algo, Windows no suspende la PC (la pantalla sí se puede apagar); al terminar se libera */
    let dlAwake = -1; setInterval(() => { try { const on = [...dlEng.items.values()].some((it) => it && ['downloading', 'verifying', 'extracting', 'installing'].includes(it.status)); if (on && dlAwake < 0) dlAwake = powerSaveBlocker.start('prevent-app-suspension'); else if (!on && dlAwake >= 0) { powerSaveBlocker.stop(dlAwake); dlAwake = -1; } } catch (e) {} }, 15000);
    const dlWrap = (f) => async (_e, a) => { try { return { ok: true, r: await f(a || {}) }; } catch (e) { return { ok: false, code: e.code || 'error', err: String(e.message || e) }; } };
    ipcMain.handle('dlAdd', dlWrap((a) => dlEng.add(a)));
    ipcMain.handle('dlList', dlWrap(() => dlEng.list()));
    ipcMain.handle('dlPause', dlWrap((a) => dlEng.pause(a.id)));
    ipcMain.handle('dlResume', dlWrap((a) => dlEng.resume(a.id)));
    ipcMain.handle('dlRetry', dlWrap((a) => dlEng.retry(a.id)));
    ipcMain.handle('dlCancel', dlWrap((a) => dlEng.cancel(a.id)));
    ipcMain.handle('dlForget', dlWrap((a) => dlEng.forget(a.id)));
    ipcMain.handle('dlUninstall', dlWrap((a) => dlEng.uninstall(a)));
    ipcMain.handle('dlMarkSynced', dlWrap((a) => dlEng.markSynced(a.id)));
    ipcMain.handle('dlGetCfg', dlWrap(() => dlEng.getCfg()));
    ipcMain.handle('dlSetCfg', dlWrap((a) => dlEng.setCfg(a)));
    ipcMain.handle('dlDisk', dlWrap((a) => dlEng.disk(a.path)));
    const { Sources } = require('./src.js');
    srcEng = new Sources({ file: path.join(app.getPath('userData'), 'sources.json'), dir: path.join(app.getPath('userData'), 'sources'),
      // Primer intento: la red de Chromium (net.fetch) con User-Agent de Chrome, igual que un navegador; si falla, se usa Node.
      netFetch: async (url, o) => {
        // Identidad real de navegador: el Chromium que trae Electron, sin las marcas "Electron/…" ni el nombre de la app.
        // Nunca inventar otra versión de Chrome: Cloudflare compara el texto con el navegador real y, si no coincide, repite el captcha sin fin.
        const ses = session.fromPartition('persist:winteer-src');
        const UAC = String(session.defaultSession.getUserAgent() || '').replace(/ (?!Chrome\/|Safari\/|AppleWebKit\/)[A-Za-z][\w.-]*\/[\w.+-]+/g, '');
        ses.setUserAgent(UAC);
        const lim = (o && o.maxBytes) || 12e6, bad = (m, c, x) => Object.assign(new Error(m), { code: c }, x || {});
        const h = { accept: 'application/json,text/plain,*/*', 'accept-language': 'es-AR,es;q=0.9,en;q=0.8' }; if (o && o.etag) h['if-none-match'] = o.etag;
        const CH = /just a moment|un momento|checking your browser|verify you are human|verific(a|á) que (eres|sos) humano|attention required|cf-chl|challenge-platform/i;
        const fetchOnce = async () => {
          const r = await ses.fetch(url, { headers: h, redirect: 'follow' });
          if (r.status === 304) return { done: { notModified: true } };
          const t = await r.text();
          if (r.status === 403 || r.status === 503 || r.status === 429 || (/html/i.test(r.headers.get('content-type') || '') && CH.test(t.slice(0, 6000)))) return { challenge: true };
          if (!r.ok) throw bad('La fuente respondió HTTP ' + r.status, 'http', { challenge: true });
          if (t.length > lim) throw bad('El manifiesto es demasiado grande', 'size');
          return { done: { text: t, etag: r.headers.get('etag') || '', url: r.url || url } };
        };
        let x = await fetchOnce(); // con la verificación ya guardada de una vez anterior, esto alcanza
        if (x.done) return x.done;
        // Hace falta verificar: ventana de navegador real con la misma sesión. Se muestra para que resuelvas el captcha y se cierra sola.
        const w = new BrowserWindow({ show: false, center: true, width: 560, height: 700, title: 'WINTER · verificá la fuente', autoHideMenuBar: true, backgroundColor: '#111', webPreferences: { session: ses, sandbox: true, contextIsolation: true } });
        let closed = false; w.on('closed', () => { closed = true; });
        const probe = `(()=>{const d=document,b=d.body?d.body.innerText.slice(0,400):'';const ch=${CH}.test((d.title||'')+' '+b)||!!d.querySelector('#challenge-form,#challenge-stage,#cf-challenge-running,[name="cf-turnstile-response"],iframe[src*="challenges.cloudflare.com"]');const pre=d.querySelector('body>pre');return {ch,ready:d.readyState,ct:d.contentType||'',len:(pre?pre.textContent:(d.body?d.body.innerText:'')).length}})()`;
        try {
          w.webContents.setUserAgent(UAC);
          w.loadURL(url).catch(() => {});
          const t0 = Date.now();
          while (true) {
            if (closed) throw bad('Cerraste la ventana de verificación antes de terminar. Volvé a intentar y resolvé el captcha', 'http', { challenge: true });
            if (Date.now() - t0 > 180000) throw bad('La verificación de la fuente no se completó en 3 minutos', 'http', { challenge: true });
            await new Promise((r) => setTimeout(r, 700));
            if (closed) continue;
            let st = null; try { st = await w.webContents.executeJavaScript(probe, true); } catch (e) {}
            if (!st || st.ready !== 'complete') continue;
            if (st.ch) { if (!w.isVisible()) { w.show(); w.focus(); } continue; }
            // Pasó la verificación.
            if (/json|text\/plain/i.test(st.ct)) {
              const text = await w.webContents.executeJavaScript(`(()=>{const p=document.querySelector('body>pre');return p?p.textContent:document.body.innerText})()`, true);
              if (text.length > lim) throw bad('El manifiesto es demasiado grande', 'size');
              return { text, etag: '', url: w.webContents.getURL() || url };
            }
            const y = await fetchOnce().catch((e) => ({ err: e })); // por si la página final es HTML pero la cookie ya sirve
            if (y.done) return y.done;
            throw bad('La fuente abrió una página web en vez de la lista de juegos: puede pedir iniciar sesión, o el enlace no apunta al .json', 'http', { challenge: true });
          }
        } finally { try { if (!w.isDestroyed()) w.destroy(); } catch (e) {} }
      } }).load();
    setTimeout(() => { try { if (srcEng.list().length) srcEng.refresh(); } catch (e) {} }, 8000);
    ipcMain.handle('srcList', dlWrap(() => srcEng.list()));
    ipcMain.handle('srcAdd', dlWrap((a) => srcEng.add(a.url, a.name)));
    ipcMain.handle('srcAddFile', async (_e, a) => { try { const r = await dialog.showOpenDialog(win, { title: 'Elegí el archivo de la fuente (.json)', properties: ['openFile'], filters: [{ name: 'Manifiesto JSON', extensions: ['json'] }] }); if (r.canceled || !r.filePaths[0]) return { ok: true, r: null }; return { ok: true, r: await srcEng.addFile(r.filePaths[0], a && a.name) }; } catch (e) { return { ok: false, code: e.code || 'error', err: String(e.message || e) }; } });
    ipcMain.handle('srcRemove', dlWrap((a) => srcEng.remove(a.id)));
    ipcMain.handle('srcToggle', dlWrap((a) => srcEng.setEnabled(a.id, a.on)));
    ipcMain.handle('srcRename', dlWrap((a) => srcEng.rename(a.id, a.name)));
    ipcMain.handle('srcRefresh', dlWrap((a) => srcEng.refresh(a.id)));
    ipcMain.handle('srcLookup', dlWrap((a) => srcEng.lookup(a.gid)));
    ipcMain.handle('srcGames', dlWrap((a) => srcEng.games(a.q, 200)));
    ipcMain.handle('srcDl', dlWrap((a) => dlEng.add(srcEng.spec(String(a.sourceId), String(a.ref || a.gid), a.version | 0, { gid: String(a.gid).toLowerCase(), cover: a.cover || undefined, installDir: a.installDir || undefined, torrentOk: dlEng.btAvailable() }))));
    ipcMain.handle('btInfo', dlWrap(() => ({ available: dlEng.btAvailable() })));
    ipcMain.handle('dlPassword', dlWrap((a) => dlEng.setPassword(a.id, a.pw)));
    ipcMain.handle('dlPickDir', async (_e, t) => { const r = await dialog.showOpenDialog(win, { title: String(t || 'Elegí una carpeta'), properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? '' : r.filePaths[0]; });
  } catch (e) { console.error('dl init', e); }
  ipcMain.handle('bkCheck', async (_e, o) => bkCheck(o || {}));
  /* copia automática diaria en la carpeta interna (las últimas 7), aunque no se haya elegido una carpeta de copias */
  const ABK = () => path.join(app.getPath('userData'), 'copias-automaticas');
  ipcMain.handle('autoBk', (_e, json) => { try { const d = ABK(); fs.mkdirSync(d, { recursive: true }); const s = String(json || ''); JSON.parse(s); const f = path.join(d, 'copia-' + new Date().toISOString().slice(0, 10) + '.json'); wSafe(f, s);
    const L = fs.readdirSync(d).filter((x) => /^copia-\d{4}-\d\d-\d\d\.json$/.test(x)).sort(); while (L.length > 7) { try { fs.unlinkSync(path.join(d, L.shift())); } catch (e) {} } return { ok: true }; } catch (e) { trkLog('copia automática: ' + (e && e.message)); return { ok: false }; } });
  ipcMain.handle('autoBkLast', () => { try { const d = ABK(); const L = fs.readdirSync(d).filter((x) => /^copia-\d{4}-\d\d-\d\d\.json$/.test(x)).sort().reverse(); for (const x of L) { try { const s = fs.readFileSync(path.join(d, x), 'utf8'); const j = JSON.parse(s); if (j && j.winteer2) return { ok: true, json: s, day: x.slice(6, 16) }; } catch (e) {} } } catch (e) {} return { ok: false }; });
  ipcMain.handle('writeBackup', async (_e, o) => { try { return { ok: true, file: writeBackup(o) }; } catch (e) { return { ok: false, err: String(e.message || e) }; } });
  ipcMain.handle('fullscreen', (_e, on) => { if (win) win.setFullScreen(!!on); return win ? win.isFullScreen() : false; });
  ipcMain.handle('installed', (_e, d) => { try { return installedApps(d); } catch (e) { return { ok: false, apps: [] }; } });
  ipcMain.handle('shots', (_e, id) => listShotsA(id));
  ipcMain.handle('steamPath', async () => STEAM_REG || (await steamRegLoad()) || '');
  ipcMain.handle('tmFind', (_e, o) => tmFind({ name: String(o.name || ''), exe: String(o.exe || ''), online: !!o.online }));
  ipcMain.handle('tmSnap', (_e, o) => { try { return tmSnap(o || {}); } catch (e) { return { ok: false, err: String(e.message || e) }; } });
  ipcMain.handle('tmList', (_e, o) => { try { return tmVers(o.id, o.dir); } catch (e) { return []; } });
  ipcMain.handle('tmRestore', (_e, o) => { try { return tmRestore(o || {}); } catch (e) { return { ok: false, err: String(e.message || e) }; } });
  ipcMain.handle('tmCheck', (_e, o) => { try { return tmCheck(o || {}); } catch (e) { return { ok: true }; } });
  ipcMain.handle('tmDel', (_e, o) => tmDel(o || {}));
  ipcMain.handle('tmPin', (_e, o) => tmPin(o || {}));
  ipcMain.handle('tmOpen', (_e, o) => { const d = path.join(tmRoot(o.dir), o.id ? tmSan(o.id) : ''); try { fs.mkdirSync(d, { recursive: true }); } catch (e) {} shell.openPath(d); return d; });
  ipcMain.handle('tmPick', async (_e, t) => { const r = await dialog.showOpenDialog(win, { title: String(t || 'Elegí la carpeta'), properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? '' : r.filePaths[0]; });
  ipcMain.handle('worldList', () => { try { return worldList(); } catch (e) { return []; } });
  ipcMain.handle('worldPack', (_e, o) => worldPack(o || {}));
  ipcMain.handle('worldRead', (_e, o) => worldRead(o || {}));
  ipcMain.handle('worldDrop', (_e, id) => worldDrop(String(id)));
  ipcMain.handle('worldRecvOpen', (_e, o) => { try { return worldRecvOpen(o || {}); } catch (e) { return false; } });
  ipcMain.handle('worldRecvChunk', (_e, o) => { try { return worldRecvChunk(o || {}); } catch (e) { return false; } });
  ipcMain.handle('worldRecvClose', (_e, o) => worldRecvClose(o || {}));
  ipcMain.handle('worldOpen', (_e, p) => { try { if (fs.existsSync(p)) shell.showItemInFolder(path.join(p, '..', path.basename(p))); } catch (e) {} return true; });
  ipcMain.handle('emScan', (_e, o) => { try { return emScan(o || {}); } catch (e) { return []; } });
  ipcMain.handle('emInstall', async (_e, id) => { try { return await emInstall(String(id)); } catch (e) { return { ok: false, err: 'net' }; } });
  ipcMain.handle('bkRead', (_e, d) => { try { return bkRead(d); } catch (e) { return { ok: false, err: 'bad' }; } });
  ipcMain.handle('lsvScan', async (_e, o) => { try { return await lsvScan(o || {}); } catch (e) { return { ok: false, err: 'net' }; } });
  ipcMain.handle('driveFind', () => { try { return driveFind(); } catch (e) { return ''; } });
  ipcMain.handle('emDetect', (_e, c) => { try { return emDetect(Array.isArray(c) ? c.slice(0, 30) : []); } catch (e) { return {}; } });
  ipcMain.handle('emStates', (_e, o) => { try { return emStates(o || {}); } catch (e) { return []; } });
  ipcMain.handle('emPick', async (_e, t) => { const r = await dialog.showOpenDialog(win, { title: String(t || 'Elegí el emulador'), properties: ['openFile'], filters: [{ name: 'Programa', extensions: ['exe'] }] }); return r.canceled ? '' : r.filePaths[0]; });
  ipcMain.handle('raSet', (_e, o) => { if (o && typeof o.u === 'string') { cfg.raUser = o.u.trim().slice(0, 40); if (o.k) cfg.raKey = String(o.k).trim().slice(0, 80); if (!cfg.raUser) { delete cfg.raKey; } saveCfg(); RAC.game = {}; } return { u: cfg.raUser || '', has: !!cfg.raKey }; });
  ipcMain.handle('raGame', async (_e, o) => { const r = await raGame(o || {}); if (!r || !r.ok) return r; try { const T = raTr(); await T.need(r.list.map((a) => [a.t, a.d]), 8000); return Object.assign({}, r, { list: r.list.map((a) => Object.assign({}, a, { t: T.es(a.t), d: T.es(a.d) })) }); } catch (e) { return r; } });
  ipcMain.handle('aiStatus', () => aiStatus());
  ipcMain.handle('aiListen', () => aiListen());
  ipcMain.handle('aiSetup', (_e, m, f) => aiSetup(m, f));
  ipcMain.handle('aiAsk', (_e, o) => aiAsk(o));
  ipcMain.handle('shotScores', (_e, id) => { try { return shotScores(id); } catch (e) { return {}; } });
  ipcMain.handle('shotsMerge', (_e, o) => { try { return shotsMerge(o.from, o.to); } catch (e) { return { ok: false, err: String(e.message || e) }; } });
  ipcMain.handle('achWatch', async (_e, g) => { try { return await achWatch(g); } catch (e) { return { ok: false }; } });
  ipcMain.handle('achWatchEnd', (_e, id) => { achWatchEnd(String(id)); return true; });
  ipcMain.handle('rgirls', async (_e, o) => { try { const u = (f) => (/^(rpa|rpgm):/.test(f) ? f : pathToFileURL(f).href), r = await require('./renlogros.js').girls(fs, path, path.join(app.getPath('userData'), 'logros-r'), String(o.exe || ''), String(o.name || ''), path.join(app.getPath('appData'), 'RenPy')); /* sin registro de lo visto (no es de Ren'Py) se suman las capturas hechas mientras jugaba */ if (r && r.loose && o.id) r.imgs = (await listShotsA(o.id)).filter((s) => !s.clip).map((s) => fileURLToPath(s.file)).concat(r.imgs); return r && !r.blocked ? { ok: true, loose: !!r.loose, imgs: (r.imgs || []).slice(0, 3000).map(u), vids: (r.vids || []).slice(0, 1500).map(u), list: r.list.map((c) => ({ k: c.k, auto: !!c.auto, n: c.n, d: c.d, hero: c.hero.slice(0, 60).map(u), all: c.all.slice(0, 600).map(u), vid: c.vid.slice(0, 80).map(u), ac: c.ac || null })) } : { ok: false, blocked: !!(r && r.blocked) }; } catch (e) { return { ok: false }; } });
  /* tipo de cada escena según lo que se habla en ella: cuánto hay de cada cosa por persona */
  ipcMain.handle('rgsc', async (_e, o) => { try { const r = await vwScan(o); const u = (f) => (/^(rpa|rpgm):/.test(f) ? f : pathToFileURL(f).href); /* z: el juego no anota lo visto; la pantalla de Escenas usa solo las que se contaron jugando */ return { ok: !r.blocked, ac: r.ac, sc: r.sc.filter((s) => s.sn && s.v.length).map((s) => ({ id: s.id, k: s.k, o: s.o, a: s.a, f: s.v.slice(0, 80).map(u), ...(r.loose ? { z: 1 } : {}) })) }; } catch (e) { return { ok: false }; } });
  ipcMain.handle('rgbuf', async (_e, o) => { try { return await vwBuf(String(o.exe || ''), String(o.f || '')); } catch (e) { return null; } });
  /* ¿hay huellas sin contar? Devuelve qué escenas todavía no tienen la suya */
  ipcMain.handle('vwst', async (_e, o) => { try { const id = String(o.id); if (VW.has(id) || !fs.existsSync(vwFile('v', id))) return { n: 0 }; const r = await vwScan(o); if (r.blocked || !r.sc.length) { try { fs.unlinkSync(vwFile('v', id)); } catch (e) {} return { n: 0 }; } VWR[id] = r.sc; const G = vwRefs(id), need = []; for (const s of r.sc.slice().sort((a, b) => b.sn - a.sn)) for (const f of s.f) if (!G[f] && need.length < 3000) need.push(f); return { n: 1, need: [...new Set(need)] }; } catch (e) { return { n: 0 }; } });
  ipcMain.handle('vwref', async (_e, o) => { try { const id = String(o.id), G = vwRefs(id); for (const f in o.g) G[f] = o.g[f].map((h) => Buffer.from(h).toString('base64')); await fs.promises.writeFile(vwFile('g', id), require('./renlogros.js').pack(G)); return true; } catch (e) { return false; } });
  ipcMain.handle('vwgo', async (_e, o) => { try { const id = String(o.id), V = require('./renvistas.js'), sc = VWR[id]; if (!sc || VW.has(id)) return null; const G = vwRefs(id), by = {}, refs = []; for (const s of sc) { by[s.id] = s; for (const f of s.f) if (G[f] && G[f].length) refs.push({ s: s.id, f, v: /\.(webm|mp4|ogv|rpgmvm|webm_)$/i.test(f), h: G[f].map((x) => Buffer.from(x, 'base64')) }); } const L = await V.contar(V.leer(await fs.promises.readFile(vwFile('v', id))), refs), u = (f) => (/^(rpa|rpgm):/.test(f) ? f : pathToFileURL(f).href); return L.map((x) => ({ s: x.s, t: x.t, d: x.d, f: u(x.f), k: by[x.s].k, o: by[x.s].o, a: by[x.s].a })); } catch (e) { return null; } });
  ipcMain.handle('vwok', (_e, o) => { try { fs.unlinkSync(vwFile('v', String(o.id))); } catch (e) {} delete VWR[String(o.id)]; return true; });
  ipcMain.handle('rgpick', async (e) => { try { const r = await require('electron').dialog.showOpenDialog(require('electron').BrowserWindow.fromWebContents(e.sender), { properties: ['openFile', 'multiSelections'], filters: [{ name: 'Imágenes y videos', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'ogv'] }] }); return r.canceled ? [] : r.filePaths.map((f) => pathToFileURL(f).href); } catch (err) { return []; } });
  /* imagen suelta del juego como datos, para poder mirarla por dentro, y las caras que hay en ella */
  ipcMain.handle('rgraw', async (_e, o) => { try { const f = String(o.f || ''); if (!/^file:/i.test(f) || !/\.(jpe?g|png|webp|gif)$/i.test(f)) return ''; const p = fileURLToPath(f), st = await fs.promises.stat(p); if (st.size > 25 * 1024 * 1024) return ''; const x = p.split('.').pop().toLowerCase(); return 'data:image/' + (x === 'jpg' ? 'jpeg' : x) + ';base64,' + (await fs.promises.readFile(p)).toString('base64'); } catch (e) { return ''; } });
  ipcMain.handle('rgface', async (_e, o) => { try { const w = o.w | 0, h = o.h | 0; if (w < 40 || h < 40 || w * h > 4e5) return []; return await require('./caras.js').hilo(o.px, w, h, String(o.m || '')); } catch (e) { return []; } });
  ipcMain.handle('rgimg', (_e, o) => { try { if (String(o.f || '').startsWith('rpgm:')) { const x = require('./renlogros.js').rpgm(fs, path, String(o.exe), String(o.f).slice(5)); return x ? 'data:' + x.mime + ';base64,' + x.buf.toString('base64') : ''; } const m = /^rpa:([^|\\/]+\.rpa)\|(.+)$/i.exec(String(o.f || '')); if (!m) return ''; const b = require('./renlogros.js').rpaRead(fs, path.join(path.dirname(String(o.exe)), 'game', m[1]), [m[2]])[m[2]]; return b ? 'data:' + (/\.(webm|mp4|ogv)$/i.test(m[2]) ? 'video/' + m[2].slice(-4).replace('.', '').toLowerCase().replace('ogv', 'ogg') : 'image/' + (/\.webp$/i.test(m[2]) ? 'webp' : /\.png$/i.test(m[2]) ? 'png' : 'jpeg')) + ';base64,' + b.toString('base64') : ''; } catch (e) { return ''; } });
  ipcMain.handle('rlog', async (_e, exe) => { try { return await rlog(String(exe || '')); } catch (e) { return { ok: false }; } });
  ipcMain.handle('achToast', (_e, o) => { if (o) achSetVol(o.v); achToast(o); return true; });
  ipcMain.handle('clipSrc', async () => { try { const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } }); const d = screen.getPrimaryDisplay(); const x = srcs.find((q) => String(q.display_id) === String(d.id)) || srcs[0]; return x ? x.id : ''; } catch (e) { return ''; } });
  ipcMain.handle('ovData', (_e, o) => { try { o = o || {}; ovOpen({ id: String(o.id || ''), name: String(o.name || ''), img: String(o.img || ''), items: Array.isArray(o.items) ? o.items : [], t: +o.t || 0, th: o.th || {} }); } catch (e) {} return true; });
  ipcMain.handle('ovState', (_e, o) => { try { if (ovWin && !ovWin.isDestroyed()) ovWin.webContents.send('ov', 'st', o); } catch (e) {} return true; });
  ipcMain.handle('ovAct', (_e, a) => { try {
    a = typeof a === 'string' ? { a } : (a || {});
    if (a.a === 'close') { ovClose(true); return; }
    if (a.a === 'shot') { ovClose(); setTimeout(takeShot, 140); }
    if (a.a === 'clip') { ovClose(); setTimeout(takeClip, 350); }
    if (a.a === 'set' && ['ach', 'shots', 'chat', 'perf'].includes(a.k)) { cfg.ovPanes = Object.assign({}, cfg.ovPanes || {}, { [a.k]: !!a.v }); saveCfg(); }
    if (a.a === 'sel') send({ type: 'ovfr', op: 'sel', c: String(a.c || '').slice(0, 40) });
    if (a.a === 'send') send({ type: 'ovfr', op: 'send', c: String(a.c || '').slice(0, 40), x: String(a.x || '').slice(0, 500) });
  } catch (e) {} });
  try { if (cfg.sp && cfg.sp.r && !SPM) SPM = require('./spotify.js').create({ cfg, saveCfg, shell }); } catch (e) {}
  ipcMain.handle('ovSp', async (e, op, a) => { try { if (!ovWin || ovWin.isDestroyed() || e.sender !== ovWin.webContents) return { ok: false }; if (!SPM) SPM = require('./spotify.js').create({ cfg, saveCfg, shell }); return await SPM.call(String(op || ''), a && typeof a === 'object' ? a : {}); } catch (x) { return { ok: false }; } });
  ipcMain.handle('ovOpen', (_e, n) => { try { ovGrabOff = Date.now() + 8000; const cur = curNonSteam(); if (!cur || !/^c?[\d-T]+\.(jpg|png|webm|mp4)$/.test(String(n))) return; shell.openPath(path.join(SHOTS, String(cur.id).replace(/[^\w.-]/g, '_'), String(n))); } catch (e) {} });
  ipcMain.handle('pzScan', (_e, sd) => { try { return pzScan(String(sd || '')); } catch (e) { return { ok: false, mods: [], active: [] }; } });
  ipcMain.handle('pzApply', (_e, ids, sd) => pzApply(Array.isArray(ids) ? ids.slice(0, 600) : [], String(sd || '')));
  ipcMain.handle('pzSearch', (_e, q, p, so, tg, app) => pzSearch(q, p, String(so || ''), !!tg, app));
  ipcMain.handle('mcInfo', (_e, r) => mcInfo(r));
  ipcMain.handle('mcState', () => ({ cf: !!cfg.cfKey }));
  ipcMain.handle('mcKeySet', (_e, k) => { k = String(k || '').trim(); if (k && !/^\S{20,120}$/.test(k)) return { ok: false }; cfg.cfKey = k; saveCfg(); return { ok: true, key: !!k }; });
  ipcMain.handle('mcReq', (_e, o) => mcReq(o));
  ipcMain.handle('mcGet', (_e, o) => mcGet(o));
  ipcMain.handle('mcList', (_e, r, k) => mcList(r, String(k || 'mod')));
  ipcMain.handle('mcFile', (_e, o) => mcFileOp(o || {}));
  ipcMain.handle('mcPick', async () => { const r = await dialog.showOpenDialog(win, { title: 'Elegí la carpeta de Minecraft (la que tiene «mods»)', properties: ['openDirectory'] }); return r.canceled || !r.filePaths[0] ? '' : r.filePaths[0]; });
  ipcMain.handle('mcOpen', (_e, r, k) => { const d = mcDirOf(r, String(k || 'mod')); if (d) { try { fs.mkdirSync(d, { recursive: true }); } catch (e) {} shell.openPath(d); } });
  ipcMain.handle('nxState', () => ({ key: !!cfg.nxKey, prem: !!cfg.nxPrem, user: cfg.nxUser || '' }));
  ipcMain.handle('nxKeySet', async (_e, k) => {
    k = String(k || '').trim(); if (!k) { cfg.nxKey = ''; cfg.nxPrem = false; cfg.nxUser = ''; saveCfg(); return { ok: true, key: false }; }
    if (!/^[A-Za-z0-9+/=_-]{20,200}$/.test(k)) return { ok: false };
    cfg.nxKey = k; const r = await nxReq({ p: '/users/validate.json' });
    if (!r.ok || !r.d || !r.d.name) { cfg.nxKey = ''; saveCfg(); return { ok: false, err: r.err || 'bad' }; }
    cfg.nxPrem = !!r.d.is_premium; cfg.nxUser = String(r.d.name); saveCfg(); return { ok: true, key: true, prem: cfg.nxPrem, user: cfg.nxUser };
  });
  ipcMain.handle('nxReq', (_e, o) => nxReq(o));
  ipcMain.handle('nxGet', (_e, o) => nxGet(o));
  ipcMain.handle('nxOpenDir', (_e, d) => { d = String(d || ''); if (d && path.isAbsolute(d)) shell.openPath(d); });
  ipcMain.handle('mcScan', (_e, r) => { try { return mcScan(r); } catch (e) { return []; } });
  ipcMain.handle('mcPack', (_e, o) => mcPackInstall(o || {}));
  ipcMain.handle('mcNewRoot', (_e, n) => mcNewRoot(n));
  ipcMain.handle('nxmSet', (_e, on) => { on = !!on; cfg.nxm = on; saveCfg(); try { if (on) app.setAsDefaultProtocolClient('nxm'); else app.removeAsDefaultProtocolClient('nxm'); } catch (e) {} return { ok: true, on }; });
  ipcMain.handle('nxmState', () => !!cfg.nxm);
  ipcMain.handle('nxmReady', () => { setTimeout(nxmFlush, 200); return true; });
  ipcMain.handle('mioState', () => ({ key: !!cfg.mioKey, tok: !!cfg.mioTok }));
  ipcMain.handle('mioKeySet', (_e, k) => { k = String(k || '').trim(); if (k && !/^[a-f0-9]{32}$/i.test(k)) return { ok: false }; cfg.mioKey = k; if (!k) cfg.mioTok = ''; saveCfg(); return { ok: true, key: !!k }; });
  ipcMain.handle('mioReq', (_e, o) => mioReq(o));
  ipcMain.handle('mioLogin', async (_e, o) => {
    try {
      o = o || {}; if (!cfg.mioKey) return { ok: false, err: 'key' };
      if (o.step === 1) { const r = await nfetch('https://api.mod.io/v1/oauth/emailrequest?api_key=' + cfg.mioKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: new URLSearchParams({ email: String(o.email || '').slice(0, 120) }).toString() }); return { ok: r.ok }; }
      if (o.step === 2) { const r = await nfetch('https://api.mod.io/v1/oauth/emailexchange?api_key=' + cfg.mioKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: new URLSearchParams({ security_code: String(o.code || '').trim().slice(0, 10) }).toString() }); const j = await r.json().catch(() => null); if (r.ok && j && j.access_token) { cfg.mioTok = String(j.access_token); saveCfg(); return { ok: true }; } return { ok: false }; }
    } catch (e) {}
    return { ok: false };
  });
  ipcMain.handle('mioLogout', () => { cfg.mioTok = ''; saveCfg(); return true; });
  ipcMain.handle('pzDeps', (_e, w) => pzDeps(w));
  ipcMain.handle('wsList', (_e, app, sd) => wsList(app, String(sd || '')));
  ipcMain.handle('wsUnsub', (_e, wid, app) => wsUnsub(wid, app));
  ipcMain.handle('pzSub', (_e, wid, app) => pzSub(wid, false, app));
  ipcMain.handle('pzOpen', (_e, wid) => { try { if (/^\d{5,12}$/.test(String(wid))) shell.openExternal('steam://url/CommunityFilePage/' + wid); } catch (e) {} return true; });
  ipcMain.handle('clipDone', () => { clipBusy = false; recIcon(false); return true; });
  /* salida rápida de la Bóveda: minimiza todo, baja el volumen y abre YouTube */
  let panicVol = 0;
  const volKeys = (vk, n) => { if (process.platform !== 'win32') return; try { require('child_process').execFile('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class WK{[DllImport(\"user32.dll\")]public static extern void keybd_event(byte b,byte s,uint f,UIntPtr e);}'; 1.." + n + " | ForEach-Object { [WK]::keybd_event(" + vk + ",0,0,[UIntPtr]::Zero); [WK]::keybd_event(" + vk + ",0,2,[UIntPtr]::Zero) }"], { windowsHide: true, timeout: 15000 }, () => {}); } catch (e) {} };
  const panicDo = () => {
    try {
      if (process.platform === 'win32') {
        require('child_process').execFile('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', '(New-Object -ComObject Shell.Application).MinimizeAll()'], { windowsHide: true, timeout: 10000 }, () => {});
        if (!panicVol) { panicVol = 20; volKeys(174, 20); }
      }
      setTimeout(() => { try { shell.openExternal('https://www.youtube.com'); } catch (e) {} }, 450);
    } catch (e) {}
  };
  const panicBack = () => { if (panicVol) { const n = panicVol; panicVol = 0; volKeys(175, n); } };
  /* doble toque de Ctrl (solo mientras corre un juego de la Bóveda): un proceso mínimo lee el estado de la tecla */
  let panicProc = null, panicLast = 0;
  const panicStop = () => { if (panicProc) { try { panicProc.kill(); } catch (e) {} panicProc = null; } };
  const panicStart = () => {
    if (panicProc || process.platform !== 'win32') return;
    const script = "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class WG{[DllImport(\"user32.dll\")]public static extern short GetAsyncKeyState(int k);}'; $p=$false; while($true){ $d=([WG]::GetAsyncKeyState(0x11) -band 0x8000) -ne 0; if($d -and -not $p){ [Console]::Out.WriteLine('C'); [Console]::Out.Flush() }; $p=$d; Start-Sleep -Milliseconds 25 }";
    try {
      panicProc = require('child_process').spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', script], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
      panicProc.stdout.on('data', (d) => { const n = String(d).split('C').length - 1; for (let i = 0; i < n; i++) { const t = Date.now(); if (t - panicLast < 450) { panicLast = 0; panicDo(); } else panicLast = t; } });
      panicProc.on('exit', () => { panicProc = null; });
    } catch (e) { panicProc = null; }
  };
  app.on('will-quit', panicStop);
  app.on('will-quit', () => { try { obsStopAll(true); } catch (e) {} });
  ipcMain.handle('vpanicArm', (_e, on) => { try { if (on) panicStart(); else { panicStop(); panicBack(); } } catch (e) {} return { on: !!panicProc }; });
  ipcMain.handle('vpanicNow', () => { panicDo(); return true; });
  ipcMain.handle('vfind', async (_e, name) => {
    try {
      const q = String(name || '').trim(); if (!q) return [];
      const r = await session.fromPartition('persist:wt-vault').fetch('https://f95zone.to/sam/latest_alpha/latest_data.php?cmd=list&cat=games&page=1&sort=date&rows=30&search=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'en', 'X-Requested-With': 'XMLHttpRequest' } });
      const j = JSON.parse(await r.text()); const d = (j && j.msg && j.msg.data) || [];
      return d.slice(0, 12).map((x) => ({ id: String(x.thread_id), title: String(x.title || ''), version: String(x.version || ''), creator: String(x.creator || '') })).filter((x) => x.id && x.title);
    } catch (e) { return []; }
  });
  ipcMain.handle('vimg', async (_e, q) => {
    const safe = !!(q && q.safe); if (safe) q = q.q;
    q = String(q || '').trim().slice(0, 120); if (!q) return [];
    const ses = session.fromPartition('persist:wt-vault'), H = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', 'Accept-Language': 'en' };
    const ddg = async (qq) => { try {
      const r1 = await ses.fetch('https://duckduckgo.com/?q=' + encodeURIComponent(qq) + '&iax=images&ia=images&kp=' + (safe ? '1' : '-2'), { headers: H }); const t1 = await r1.text();
      const vq = (t1.match(/vqd=["']?([\d-]+)/) || [])[1]; if (!vq) return [];
      const r2 = await ses.fetch('https://duckduckgo.com/i.js?l=us-en&o=json&q=' + encodeURIComponent(qq) + '&vqd=' + vq + '&f=,,,,,&p=' + (safe ? '1' : '-1'), { headers: Object.assign({ Referer: 'https://duckduckgo.com/' }, H) });
      const j = JSON.parse(await r2.text());
      return ((j && j.results) || []).slice(0, 36).map((x) => String(x.image || x.thumbnail || '')).filter((u) => /^https:\/\//.test(u));
    } catch (e) { return []; } };
    const bing = async (qq) => { try {
      const r = await ses.fetch('https://www.bing.com/images/search?q=' + encodeURIComponent(qq) + '&form=HDRSC2&first=1&mkt=en-US' + (safe ? '&adlt=strict&safeSearch=strict' : '&adlt=off&safeSearch=off'), { headers: Object.assign({ Cookie: 'SRCHHPGUSR=ADLT=' + (safe ? 'STRICT' : 'OFF') + '&SRCHLANG=en; _EDGE_S=mkt=en-us&ui=en-us' }, H) }); const t = await r.text();
      const out = [], re = /murl&quot;:&quot;(https?:[^&]+?)&quot;/g; let m;
      while ((m = re.exec(t)) && out.length < 36) { const u = m[1].replace(/\\u0026/g, '&'); if (/^https:\/\//.test(u) && out.indexOf(u) < 0) out.push(u); }
      return out;
    } catch (e) { return []; } };
    const yan = async (qq) => { try {
      const r = await ses.fetch('https://yandex.com/images/search?text=' + encodeURIComponent(qq) + '&family=' + (safe ? 'yes' : 'no') + '&isize=large', { headers: H }); const t = (await r.text()).replace(/&quot;/g, '"');
      const out = [], re = /"img_href":"(https?:[^"]+)"/g; let m;
      while ((m = re.exec(t)) && out.length < 36) { const u = m[1].replace(/\\u002F/g, '/').replace(/\\\//g, '/'); if (/^https:\/\//.test(u) && out.indexOf(u) < 0) out.push(u); }
      return out;
    } catch (e) { return []; } };
    /* si la búsqueda larga no da nada, se prueba con menos palabras */
    const w = q.split(/\s+/), tries = [q]; if (w.length > 4) tries.push(w.slice(0, 4).join(' ')); if (w.length > 2) tries.push(w.slice(0, 2).join(' '));
    for (const t of tries) { let l = await ddg(t); if (l.length) return l; l = await bing(t); if (l.length) return l; l = await yan(t); if (l.length) return l; }
    return [];
  });
  ipcMain.handle('vget', async (_e, url) => {
    try {
      const ses = session.fromPartition('persist:wt-vault'), H = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36' };
      let u = String(url || '').trim(); if (!/^https?:\/\//i.test(u)) return { ok: false };
      for (let k = 0; k < 2; k++) {
        const r = await ses.fetch(u, { headers: Object.assign({ Referer: u }, H) }); const ty = (r.headers.get('content-type') || '').split(';')[0].toLowerCase();
        if (/^(image|video)\//.test(ty)) { const ab = await r.arrayBuffer(); if (ab.byteLength > 80 * 1048576 || ab.byteLength < 300) return { ok: false }; return { ok: true, type: ty, buf: Buffer.from(ab) }; }
        if (!/html/.test(ty)) return { ok: false };
        const tx = await r.text(), mm = tx.match(/<meta[^>]+property=["']og:(?:video|image)["'][^>]+content=["']([^"']+)["']/i) || tx.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:(?:video|image)["']/i);
        if (!mm) return { ok: false }; u = new URL(mm[1].replace(/&amp;/g, '&'), u).toString();
      }
      return { ok: false };
    } catch (e) { return { ok: false }; }
  });
  ipcMain.handle('vthr', async (_e, url) => {
    try {
      if (!/^https:\/\/f95zone\.to\/threads\//i.test(String(url))) return { d: '' };
      const r = await session.fromPartition('persist:wt-vault').fetch(String(url), { headers: { 'Accept-Language': 'en' } }); const tx = await r.text();
      const bb = tx.match(/<div class="bbWrapper">([\s\S]*?)<\/article>/); let h = bb ? bb[1] : '';
      h = h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const ov = h.match(/Overview:\s*([\s\S]*?)(?=\n\s*(?:Spoiler|Thread Updated|Release Date|Developer|Version|Censored|OS|Language|Genre|Installation|Changelog|Download|Recent changes)\b|$)/i);
      const im = tx.match(/<div class="bbWrapper">[\s\S]*?(?:data-src|src)="(https:\/\/attachments\.f95zone\.to\/[^"]+)"/i);
      const gn = h.match(/Genre:\s*([^\n]+)/i);
      return { img: im ? im[1] : '', d: ov ? ov[1].replace(/\n{2,}/g, '\n\n').trim().slice(0, 1400) : '', gen: gn ? gn[1].split(/,|\//).map((x) => x.trim()).filter((x) => x && x.length < 30).slice(0, 8) : [] };
    } catch (e) { return { d: '' }; }
  });
  ipcMain.handle('vver', async (_e, url) => { try { if (!/^https:\/\/f95zone\.to\/threads\//i.test(String(url))) return { t: '' }; const r = await session.fromPartition('persist:wt-vault').fetch(String(url), { headers: { 'Accept-Language': 'en' } }); const tx = await r.text(); const mt = tx.match(/<title>([^<]*)<\/title>/i); return { t: mt ? mt[1] : '' }; } catch (e) { return { t: '' }; } });
  ipcMain.handle('ffReady', () => ({ ok: !!ffExe() }));
  ipcMain.handle('ffEnsure', async () => ({ ok: !!(await ffInstall(ffSend)) }));
  ipcMain.handle('shotRead', async (_e, id, n) => { try { const f = shFile(id, n); if (!f || !/\.(jpg|png)$/.test(f)) return ''; const st = await fs.promises.stat(f); if (st.size > 40 * 1024 * 1024) return ''; const b = await fs.promises.readFile(f); if (b.length > 40 * 1024 * 1024) return ''; return 'data:image/' + (/\.png$/.test(f) ? 'png' : 'jpeg') + ';base64,' + b.toString('base64'); } catch (e) { return ''; } });
  ipcMain.handle('shotSaveImg', (_e, o) => { try {
    o = o || {}; const m = /^data:image\/(png|jpeg);base64,(.+)$/.exec(o.data || ''); if (!m) return { ok: false };
    const dir = path.join(SHOTS, shSafe(o.id)); fs.mkdirSync(dir, { recursive: true });
    const s = shStamp(dir, '', 'png'), f = path.join(dir, s + '.png'); fs.writeFileSync(f, Buffer.from(m[2], 'base64')); shMkThumb(f, path.join(dir, s + '.t.jpg'));
    return { ok: true, n: s + '.png' }; } catch (e) { return { ok: false }; } });
  ipcMain.handle('imgCopy', (_e, data) => { try { const im = nativeImage.createFromDataURL(String(data || '')); if (im.isEmpty()) return false; clipboard.writeImage(im); return true; } catch (e) { return false; } });
  let edFr = null;
  ipcMain.handle('ffFrames', async (e, o) => { try {
    if (edFr) { edFr.stop(); edFr = null; } o = o || {}; const src = shFile(o.id, o.n), d = Number(o.dur) || 0; if (!o.on || !src || !/\.(webm|mp4)$/.test(src) || !ffExe() || !(d > 0)) return { ok: false };
    const wc = e.sender, k = String(o.k), me = edFr = require('./clips.js').frames(spawn, ffExe(), src, d, (x) => { if (edFr === me || x.end && !edFr) { if (!wc.isDestroyed()) wc.send('edframes', { k, ...x }); } });
    return { ok: true, fps: me.fps }; } catch (x) { return { ok: false }; } });
  ipcMain.handle('ffFilm', async (_e, o) => { try {
    o = o || {}; const src = shFile(o.id, o.n); if (!src || !/\.(webm|mp4)$/.test(src) || !ffExe()) return '';
    const cnt = Math.max(4, Math.min(40, Math.round(Number(o.count)) || 14)); let d = Number(o.dur) || 0; if (!(d > 0)) d = (await ffProbe(src)).dur; if (!(d > 0)) return '';
    const out = path.join(app.getPath('temp'), 'wt-film-' + Date.now() + '.jpg');
    const r = await ffRun([...(d > cnt * 4 ? ['-skip_frame', 'nokey'] : []), '-i', src, '-an', '-vf', 'fps=' + (cnt / d * 1.03).toFixed(4) + ',scale=-2:90,tile=' + cnt + 'x1:padding=0', '-frames:v', '1', '-q:v', '5', out]);
    if (!r.ok || !fs.existsSync(out)) return ''; const b = fs.readFileSync(out); try { fs.unlinkSync(out); } catch (e) {} return 'data:image/jpeg;base64,' + b.toString('base64'); } catch (e) { return ''; } });
  ipcMain.handle('ffTrim', async (_e, o) => { try {
    o = o || {}; const src = shFile(o.id, o.n); if (!src || !/\.(webm|mp4)$/.test(src)) return { ok: false };
    const s = ffNum(o.s), e = ffNum(o.e); if (e - s < 0.3) return { ok: false, err: 'short' };
    const C = require('./clips.js'), dir = path.dirname(src), st = shStamp(dir, 'c', 'mp4'), out = path.join(dir, st + '.mp4'), tmp = path.join(app.getPath('temp'), 'wt-rec-' + Date.now() + '.mp4');
    ffSend(2, 'Recortando'); let r = { ok: false };
    for (const hw of C.trimHw(e - s)) { r = await ffRun(C.trimArgs(src, tmp, s, e - s, hw), e - s, (p) => ffSend(p, 'Recortando')); if (r.ok) break; }
    /* la lista recién ve el clip cuando está entero */
    if (r.ok) { try { await fs.promises.copyFile(tmp, out); } catch (x) { r.ok = false; } } try { fs.unlinkSync(tmp); } catch (x) {}
    if (!r.ok || !fs.existsSync(out)) { try { fs.unlinkSync(out); } catch (x) {} ffSend(100, ''); return { ok: false, err: 'ff' }; }
    await ffRun(['-ss', String(Math.min(1, (e - s) / 2)), '-i', out, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '3', path.join(dir, st + '.t.jpg')]);
    ffSend(100, ''); return { ok: true, n: st + '.mp4' }; } catch (e) { ffSend(100, ''); return { ok: false }; } });
  ipcMain.handle('ffFrame', async (_e, o) => { try {
    o = o || {}; const src = shFile(o.id, o.n); if (!src || !/\.(webm|mp4)$/.test(src)) return { ok: false };
    const dir = path.dirname(src), st = shStamp(dir, '', 'png'), out = path.join(dir, st + '.png');
    const r = await ffRun(['-ss', String(ffNum(o.t)), '-i', src, '-frames:v', '1', out]);
    if (!r.ok || !fs.existsSync(out)) return { ok: false }; shMkThumb(out, path.join(dir, st + '.t.jpg')); return { ok: true, n: st + '.png' }; } catch (e) { return { ok: false }; } });
  ipcMain.handle('ffCompress', async (_e, o) => { try {
    o = o || {}; const src = shFile(o.id, o.n); if (!src || !/\.(webm|mp4)$/.test(src)) return { ok: false };
    const mb = Math.max(2, Math.min(200, Number(o.mb) || 10)), pr = await ffProbe(src); if (!pr.dur) return { ok: false, err: 'dur' };
    const vb = Math.max(150, Math.floor(mb * 8192 * 0.9 / pr.dur - 128)), h = mb <= 12 ? 720 : 1080;
    const out = path.join(outDir(), 'WINTER-clip-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '-' + mb + 'MB.mp4');
    const args = ['-i', src, '-c:v', 'libx264', '-preset', 'veryfast', '-b:v', vb + 'k', '-maxrate', Math.round(vb * 1.3) + 'k', '-bufsize', vb * 2 + 'k', '-vf', "scale=-2:'min(" + h + ",ih)'", '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
    if (pr.audio) args.push('-c:a', 'aac', '-b:a', '128k'); else args.push('-an');
    args.push(out); ffSend(2, 'Comprimiendo');
    const r = await ffRun(args, pr.dur, (p) => ffSend(p, 'Comprimiendo')); ffSend(100, '');
    if (!r.ok || !fs.existsSync(out)) return { ok: false, err: 'ff' }; shell.showItemInFolder(out);
    return { ok: true, mb: Math.round(fs.statSync(out).size / 1048576 * 10) / 10 }; } catch (e) { ffSend(100, ''); return { ok: false }; } });
  ipcMain.handle('ffGif', async (_e, o) => { try {
    o = o || {}; const src = shFile(o.id, o.n); if (!src || !/\.(webm|mp4)$/.test(src)) return { ok: false };
    const s = ffNum(o.s), d = Math.max(0.5, Math.min(20, ffNum(o.e) - s || 8));
    const out = path.join(outDir(), 'WINTER-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '.gif'); ffSend(3, 'Armando el GIF');
    const r = await ffRun(['-ss', String(s), '-t', String(d), '-i', src, '-vf', 'fps=15,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', out], d, (p) => ffSend(p, 'Armando el GIF')); ffSend(100, '');
    if (!r.ok || !fs.existsSync(out)) return { ok: false, err: 'ff' }; shell.showItemInFolder(out);
    return { ok: true, mb: Math.round(fs.statSync(out).size / 1048576 * 10) / 10 }; } catch (e) { ffSend(100, ''); return { ok: false }; } });
  ipcMain.handle('ffHighlight', async (_e, o) => { try {
    o = o || {}; const items = (Array.isArray(o.items) ? o.items : []).slice(0, 24).map(x => ({ f: shFile(x && x.id, x && x.n) })).filter(x => x.f && /\.(webm|mp4)$/.test(x.f));
    if (!items.length) return { ok: false, err: 'none' };
    const MAXC = 20; let tot = 0; const inp = [], fl = [], lab = [];
    for (let i = 0; i < items.length; i++) { const pr = await ffProbe(items[i].f), d = Math.max(1, Math.min(MAXC, pr.dur || MAXC)); items[i].d = d; items[i].a = pr.audio; tot += d; }
    let k = 0;
    items.forEach((x, i) => {
      inp.push('-t', String(x.d), '-i', x.f); const vi = k++;
      fl.push('[' + vi + ':v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1,format=yuv420p[v' + i + ']');
      if (x.a) fl.push('[' + vi + ':a]aresample=48000,aformat=channel_layouts=stereo[a' + i + ']');
      else { inp.push('-f', 'lavfi', '-t', String(x.d), '-i', 'anullsrc=r=48000:cl=stereo'); fl.push('[' + (k++) + ':a]aformat=channel_layouts=stereo[a' + i + ']'); }
      lab.push('[v' + i + '][a' + i + ']');
    });
    fl.push(lab.join('') + 'concat=n=' + items.length + ':v=1:a=1[v][a]');
    const out = path.join(outDir(), String(o.name || 'WINTER resumen').replace(/[^\w .-]/g, '').slice(0, 40) + '.mp4'); ffSend(2, 'Armando el resumen');
    const r = await ffRun([...inp, '-filter_complex', fl.join(';'), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], tot, (p) => ffSend(p, 'Armando el resumen')); ffSend(100, '');
    if (!r.ok || !fs.existsSync(out)) return { ok: false, err: 'ff' }; shell.showItemInFolder(out); return { ok: true, n: items.length }; } catch (e) { ffSend(100, ''); return { ok: false }; } });
  ipcMain.handle('obsState', () => ({ ok: process.platform === 'win32', inst: !!obsDir(), on: obsOn() }));
  ipcMain.handle('obsSetup', () => obsSetup());
  ipcMain.handle('obsSet', (_e, on) => { cfg.obs = !!on; saveCfg(); if (!on) obsStopAll(true); return { on: obsOn() }; });
  ipcMain.handle('clipRec', (_e, on) => { recIcon(!!on); return true; });
  ipcMain.handle('clipSave', (_e, o) => {
    try {
      o = o || {}; const dir = path.join(SHOTS, String(o.id).replace(/[^\w.-]/g, '_')); fs.mkdirSync(dir, { recursive: true });
      const buf = Buffer.from(o.data); if (!buf.length || buf.length > 200 * 1024 * 1024) { clipBusy = false; return { ok: false }; }
      const stamp = 'c' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), file = path.join(dir, stamp + '.webm');
      fs.writeFileSync(file, buf);
      let th = null; try { const m = /^data:image\/jpeg;base64,(.+)$/.exec(o.thumb || ''); if (m) { th = Buffer.from(m[1], 'base64'); fs.writeFileSync(path.join(dir, stamp + '.t.jpg'), th); } } catch (e) {}
      clipBusy = false; shotToast(th, 'Clip guardado', 'clip', String(o.info || '').slice(0, 60));
      if (ffExe()) { const tmp = path.join(app.getPath('temp'), 'wt-idx-' + Date.now() + '.webm'); ffRun(['-i', file, '-c', 'copy', tmp]).then(async (r) => { try { if (r.ok && fs.statSync(tmp).size > buf.length * 0.8) { const s = fs.statSync(file); await fs.promises.copyFile(tmp, file + '.n'); await fs.promises.rename(file + '.n', file); await fs.promises.utimes(file, s.atime, s.mtime); } } catch (e) { try { fs.unlinkSync(file + '.n'); } catch (x) {} } try { fs.unlinkSync(tmp); } catch (e) {} }); }
      return { ok: true, file: pathToFileURL(file).href };
    } catch (e) { clipBusy = false; return { ok: false }; }
  });
  setTimeout(() => { try { borr().run().catch(() => {}); } catch (e) {} }, 9000);
  ipcMain.handle('shotDel', async (_e, id, n) => {
    try {
      const dir = path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_')); if (!/^c?[\d-T]+\.(jpg|png|webm|mp4)$/.test(n)) return false;
      /* se saca de la lista en el momento; el archivo se borra de fondo apenas Windows lo suelta */
      borr().del([path.join(dir, n), path.join(dir, n.replace(/\.(jpg|png|webm|mp4)$/, '.t.jpg'))]).catch(() => {});
      return true;
    } catch (e) { return false; }
  });
  ipcMain.handle('shotFolder', (_e, id) => { const dir = id ? path.join(SHOTS, String(id).replace(/[^\w.-]/g, '_')) : SHOTS; try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {} shell.openPath(dir); return dir; });
  ipcMain.handle('shotCfg', (_e, o) => { if (o && typeof o.shots === 'boolean') cfg.shots = o.shots; if (o && typeof o.key === 'string' && /^[\w+]+$/.test(o.key)) cfg.shotKey = o.key; if (o && typeof o.clipKey === 'string' && /^[\w+]+$/.test(o.clipKey)) cfg.clipKey = o.clipKey; if (o && typeof o.stCap === 'boolean') cfg.stCap = o.stCap; if (o && typeof o.ovPause === 'boolean') cfg.ovPause = o.ovPause; saveCfg(); syncShot(); return { shots: cfg.shots, shotKey: cfg.shotKey, clipKey: cfg.clipKey, stCap: !!cfg.stCap, ovPause: cfg.ovPause !== false }; });
  ipcMain.handle('friendToast', (_e, o) => { friendToast(o); return true; })
  /* llamada entrante: el ícono de WINTER en la barra de tareas parpadea hasta que se atiende o se corta */
  ipcMain.handle('flash', (_e, on) => { try { if (win && !win.isDestroyed()) win.flashFrame(!!on && !win.isFocused()); } catch (e) {} return true; });
  ipcMain.handle('friendToastClose', () => { try { if (ftWin && !ftWin.isDestroyed()) ftWin.destroy(); } catch (e) {} ftWin = null; return true; });
  ipcMain.handle('scrSources', async () => {
    const srcs = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 }, fetchWindowIcons: false });
    return srcs.filter(s => !s.thumbnail.isEmpty() && s.name !== 'WINTER').map(s => ({ id: s.id, name: s.name, th: s.thumbnail.toDataURL() }));
  });
  ipcMain.handle('cft', () => { try { const j = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'cloudflare-turn.json'), 'utf8')); return { acct: String(j.acct || ''), keyId: String(j.keyId || ''), turnToken: String(j.turnToken || ''), analyticsToken: String(j.analyticsToken || '') }; } catch (e) { return null; } });
  /* audio del sistema para compartir pantalla, sin la voz de la llamada (ver sysaud.js) */
  const sysAu = require('./sysaud.js').make({ spawn, metrics: () => app.getAppMetrics(), rel: require('os').release(), plat: process.platform, pid: process.pid, log: (t) => trkLog('audio compartido: ' + t), onPcm: (b) => { try { if (win && !win.isDestroyed()) win.webContents.send('scrau', b); } catch (e) {} } });
  ipcMain.handle('scrAu', (_e, on) => { if (on) return sysAu.start(); sysAu.stop(); return true; });
  app.on('before-quit', () => { try { sysAu.stop(); } catch (e) {} });
  ipcMain.handle('scrPick', (_e, id, audio) => { scrPickId = String(id || ''); scrPickAudio = !!audio; return true; });
  ipcMain.handle('clKeys', (_e, o) => clkSet(o));
  /* durante una llamada la PC no se suspende (la pantalla sí puede apagarse) */
  let clAwakeId = -1;
  ipcMain.handle('clAwake', (_e, on) => { try { if (on && clAwakeId < 0) clAwakeId = powerSaveBlocker.start('prevent-app-suspension'); else if (!on && clAwakeId >= 0) { powerSaveBlocker.stop(clAwakeId); clAwakeId = -1; } } catch (e) {} return clAwakeId >= 0; });
  ipcMain.handle('clDuck', (_e, o) => {
    if (process.platform !== 'win32') return false;
    if (!o || !o.on) { whSend('u'); return true; }
    const v = Math.max(0.05, Math.min(1, +o.v || 0.35)), p = duckPrefixes();
    if (!p.length) return false;
    return whSend('d ' + v.toFixed(2) + ' ' + p.join('|'));
  });
  ipcMain.handle('clDuckEnd', () => { if (!rcOn) whStop(); else whSend('u'); return true; });
  ipcMain.handle('rcInfo', () => ({ ok: process.platform === 'win32', screen: !!scrShare }));
  ipcMain.handle('rcBegin', () => { if (process.platform !== 'win32' || !scrShare) return false; rcOn = true; whSend('x'); return true; });
  ipcMain.handle('rcEnd', () => { rcOn = false; whSend('x'); return true; });
  ipcMain.on('rcIn', (_e, m) => { try { rcIn(m); } catch (e) {} });
  ipcMain.handle('scrShareEnd', () => { sysAu.stop(); scrShare = null; rcOn = false; whSend('x'); return true; });

  ipcMain.handle('winCtl', (_e, a) => { if (!win) return; if (a === 'min') win.minimize(); else if (a === 'max') { if (win.isMaximized()) win.unmaximize(); else win.maximize(); } else if (a === 'close') win.close(); });
  ipcMain.handle('quit', () => { quitting = true; app.quit(); });
  ipcMain.handle('cfgGet', () => { const c = Object.assign({ win: process.platform === 'win32' }, cfg); delete c.mioKey; delete c.mioTok; delete c.cfKey; delete c.nxKey; delete c.raKey; return c; });
  ipcMain.handle('cfgSet', (_e, o) => { if (o && ['bg', 'auto', 'pad'].includes(o.k)) { cfg[o.k] = !!o.v; if (o.k === 'bg' && !cfg.bg) cfg.auto = false; saveCfg(); applyBg(); } return cfg; });
  ipcMain.handle('toBg', () => { if (!win) return; fromBg = false; bgForGame = true; win.setFullScreen(false); if (cfg.bg) hideWin(); else win.minimize(); });
  ipcMain.handle('bpClosed', () => { if (fromBg && cfg.bg && win) { fromBg = false; win.setFullScreen(false); hideWin(); } fromBg = false; });
  ipcMain.handle('rmStatus', () => rmStatus().catch(() => ({ win: false })));
  ipcMain.handle('rmInstall', () => rmInstall());
  ipcMain.handle('rmSetup', (_e, g) => rmSetup(g));
  ipcMain.handle('rmApps', async (_e, g) => { try { return await rmApps(g); } catch (e) { return 0; } });
  ipcMain.handle('rmPin', (_e, p) => rmPin(p));
  ipcMain.handle('rmTsInstall', () => rmTsInstall());
  ipcMain.handle('rmPadInstall', () => rmPadInstall());
  ipcMain.handle('acctStatus', () => acctStatus());
  ipcMain.handle('acctCfgSet', (e, cid, csec) => { try { cid = String(cid || '').trim(); csec = String(csec || '').trim(); if (!/\.apps\.googleusercontent\.com$/.test(cid)) return { ok: false, err: 'El ID de cliente tiene que terminar en .apps.googleusercontent.com' }; fs.writeFileSync(path.join(app.getPath('userData'), 'account-oauth.json'), JSON.stringify({ cid, csec })); return { ok: true }; } catch (x) { return { ok: false, err: 'No se pudo guardar.' }; } });
  ipcMain.handle('acctLogin', (e, fbk) => acctLogin(String(fbk || '')).catch(() => ({ ok: false, err: 'Error al iniciar sesión.' })));
  ipcMain.handle('acctLogout', () => { try { fs.unlinkSync(ACCT_F()); } catch (e) {} ACCT_TK = { id: '', exp: 0 }; return { ok: true }; });
  ipcMain.handle('acctFs', (e, m, rel, body, fbk, fbp) => acctFs(String(m), String(rel), body, String(fbk), String(fbp)).catch(() => ({ status: 0, j: null })));
  ipcMain.handle('acctMark', () => { const a = acctRead(); a.last = Date.now(); try { acctWrite(a); } catch (e) {} return a.last; });
  ipcMain.handle('acctOpen', (e, u) => { if (/^https:\/\/(console\.firebase\.google\.com|console\.cloud\.google\.com)\//.test(String(u))) shell.openExternal(String(u)); return true; });
  ipcMain.handle('rmTsLogin', () => rmTsLogin());
  ipcMain.handle('jjHost', (_e, o) => jjHost(o));
  ipcMain.handle('jjShare', () => jjShare());
  ipcMain.handle('jjGuest', (_e, o) => jjGuest(o));
  ipcMain.handle('jjInv', (_e, u) => jjInv(u));
  ipcMain.handle('jjPin', (_e, p, n) => rmPin(p, n));
  ipcMain.handle('jjEnd', (_e, r) => jjEnd(r));
  ipcMain.handle('jjFw', () => jjFw());
  ipcMain.on('uiErr', (_e, s) => { try { trkLog('error interfaz: ' + String(s || '').slice(0, 500)); } catch (e) {} });
  /* si WINTER se cerró en medio de Jugar juntos, devuelve teclado y mouse remotos a como estaban */
  setTimeout(() => { try { if (process.platform === 'win32' && rmCfg().jjBak) jjInput(false); } catch (e) {} }, 15000);
  startApp();
  try { if (cfg.nxm) { app.removeAsDefaultProtocolClient('nxm'); cfg.nxm = false; saveCfg(); } } catch (e) {}
  nxmArgv(process.argv); rpArgv(process.argv);
});
app.on('second-instance', (_e, argv) => { if (!argv.some(a => /^--remote-play=/.test(String(a)))) showWin(); nxmArgv(argv); rpArgv(argv); });
/* al salir de verdad (no al minimizar a la bandeja) se avisa a los amigos que te desconectaste; espera como máximo 1,5 s y no interfiere con la instalación de una actualización */
let preQuitDone = false, updatingNow = false;
app.on('before-quit', (e) => {
  /* si se cierra WINTER con "Jugar juntos" activo, se le devuelven a Sunshine el teclado y el mouse (antes quedaban bloqueados hasta volver a abrir WINTER, y el Modo remoto desde el celular no tenía teclado) */
  try { if (!jjQuitDone && process.platform === 'win32' && rmCfg().jjBak) { jjQuitDone = true; jjInput(false).catch(() => {}); } } catch (x) {}
  if (!preQuitDone && !updatingNow && win && !win.isDestroyed()) { e.preventDefault(); preQuitDone = true; let done = false; const fin = () => { if (done) return; done = true; app.quit(); }; ipcMain.once('preQuitDone', fin); setTimeout(fin, 1500); try { win.webContents.send('prequit'); } catch (x) { fin(); } return; }
  quitting = true; try { ovResume(); } catch (e) {} try { whStop(); } catch (e) {} try { dlEng && dlEng.shutdown(); } catch (e) {} stopPad(); try { globalShortcut.unregisterAll(); } catch (e) {} });
app.on('window-all-closed', () => { if (!cfg.bg || quitting) app.quit(); });
