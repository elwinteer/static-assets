'use strict';
/* Programas (Lossless Scaling, Wallpaper Engine y los que lleven la etiqueta Software): acceso directo y horas de uso propias.
   No pasan por el seguimiento de los juegos: ni overlay, ni OBS, ni sesiones. */
const KNOWN = {
  993090: { run: ['losslessscaling.exe'], win: ['LosslessScaling'], exe: ['LosslessScaling.exe'] },
  431960: { run: ['wallpaper64.exe', 'wallpaper32.exe'], win: ['ui32', 'ui64', 'wallpaperui'], exe: ['launcher.exe', 'wallpaper64.exe', 'wallpaper32.exe'] }
};
const base = (p) => String(p || '').split(/[\\/]/).pop();
function info(it) {
  const k = KNOWN[it.app]; if (k) return k;
  if (it.run && it.run.length) return { run: it.run, win: it.run.map((x) => x.slice(0, -4)), exe: it.run };
  const e = base(it.exe); return /\.exe$/i.test(e) ? { run: [e.toLowerCase()], win: [e.slice(0, -4)], exe: [e] } : null;
}
/* o: { fs, file, names(): Promise<Set|null>, emit(ev), now?, every? } */
function make(o) {
  const now = o.now || Date.now, EV = o.every || 60000, MIN = 5 * 60000;
  let items = [], on = {}, last = 0, acc = {}, busy = null;
  try { const j = JSON.parse(o.fs.readFileSync(o.file, 'utf8')); for (const k in j) if (j[k] > 0) acc[k] = +j[k]; } catch (e) {}
  const keep = () => { try { o.fs.writeFileSync(o.file, JSON.stringify(acc)); } catch (e) {} };
  /* entrega el tiempo juntado; mientras sigue abierto, de a varios minutos para no guardar a cada rato */
  const flush = (all) => { const add = {}; let n = 0; for (const k in acc) if (acc[k] >= 1000 && (all || !on[k] || acc[k] >= MIN)) { add[k] = acc[k]; delete acc[k]; n = 1; } return n ? add : null; };
  async function scan() {
    if (busy) return busy;
    busy = (async () => {
      try {
        if (!items.length) return; const nm = await o.names(); if (!nm) return;
        const t = now(), dt = last ? Math.min(t - last, EV * 2.5) : 0, nx = {}; let ch = 0; last = t;
        for (const it of items) { const k = info(it), r = !!(k && k.run.some((x) => nm.has(x))); if (r) nx[it.id] = 1; if (r && on[it.id] && dt > 0) acc[it.id] = (acc[it.id] || 0) + dt; if (r !== !!on[it.id]) ch = 1; }
        on = nx; const add = flush(false); keep(); if (ch || add) o.emit({ type: 'progs', on: { ...on }, add: add || {} });
      } finally { busy = null; }
    })(); return busy;
  }
  function set(l) { items = (Array.isArray(l) ? l : []).filter((x) => x && x.id).slice(0, 120); for (const k in on) if (!items.some((x) => x.id === k)) delete on[k]; return { on: { ...on }, add: flush(false) || {} }; }
  return { set, scan, state: () => ({ on: { ...on }, acc: { ...acc } }), items: () => items };
}
/* busca una ventana del programa y la trae al frente; escribe 1 si la encontró */
const front = (names) => "$n='" + names.map((x) => x.replace(/[^\w .-]/g, '')).join("','") + "';Add-Type 'using System;using System.Runtime.InteropServices;public class PW{[DllImport(\"user32.dll\")]public static extern bool SetForegroundWindow(IntPtr h);[DllImport(\"user32.dll\")]public static extern bool IsIconic(IntPtr h);[DllImport(\"user32.dll\")]public static extern bool ShowWindowAsync(IntPtr h,int c);}';$p=Get-Process -Name $n -ErrorAction SilentlyContinue|Where-Object{$_.MainWindowHandle -ne 0}|Select-Object -First 1;if($p){$h=$p.MainWindowHandle;if([PW]::IsIconic($h)){[void][PW]::ShowWindowAsync($h,9)};[void][PW]::SetForegroundWindow($h);'1'}else{'0'}";
module.exports = { make, info, front, KNOWN };
