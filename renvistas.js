'use strict';
/* Cuántas veces se ve cada escena. Mientras se juega se guarda cada pocos segundos una huella de la pantalla: 32 x 18 puntos de gris, solo en esta PC.
   Después, con el juego cerrado, esas huellas se comparan con las escenas del propio juego, se suman las vistas y las huellas se borran.
   No toca el juego ni su carpeta. */
const W = 32, H = 18, N = W * H, REC = 6 + N, TOP = 13 * W; /* se compara sin la parte de abajo, donde va el texto */
/* mapa de color (4 bytes por punto) a huella; r y b: posición del rojo y del azul */
function huella(px, w, h, r = 2, b = 0) {
  const o = Buffer.alloc(N); for (let y = 0; y < H; y++) { const y0 = Math.floor(y * h / H), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / H)); for (let x = 0; x < W; x++) { const x0 = Math.floor(x * w / W), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / W)); let t = 0, n = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = (j * w + i) * 4; t += px[q + r] * 0.299 + px[q + 1] * 0.587 + px[q + b] * 0.114; n++; } o[y * W + x] = Math.round(t / n); } }
  return o;
}
/* sin brillo ni contraste, para que un fundido no la cambie. Una pantalla casi lisa no sirve para comparar */
function vec(b, p = 0) { let m = 0; for (let i = 0; i < TOP; i++) m += b[p + i]; m /= TOP; let s = 0; const v = new Float32Array(TOP); for (let i = 0; i < TOP; i++) { v[i] = b[p + i] - m; s += v[i] * v[i]; } if (s < TOP * 64) return null; s = Math.sqrt(s); for (let i = 0; i < TOP; i++) v[i] /= s; return v; }
const dot = (a, b) => { let s = 0; for (let i = 0; i < TOP; i++) s += a[i] * b[i]; return s; };
const dif = (a, b) => { let s = 0; for (let i = 0; i < N; i++) s += Math.abs(a[i] - b[i]); return s / N; };

/* el juego puede estar en ventana o en un monitor de otra proporción: se toma el 16:9 del centro */
function marco(r) { let { x, y, width: w, height: h } = r; if (w / h > 16 / 9 * 1.02) { const q = Math.round(h * 16 / 9); x += Math.round((w - q) / 2); w = q; } else if (w / h < 16 / 9 / 1.02) { const q = Math.round(w * 9 / 16); y += Math.round((h - q) / 2); h = q; } return { x, y, width: w, height: h }; }

/* anotador: junta huellas iguales seguidas en un solo renglón con su duración */
function anotador(fs, file, max = 12e6) {
  let cur = null, buf = [], full = false; const flush = () => { if (!buf.length) return; const b = Buffer.concat(buf); buf = []; try { let s = 0; try { s = fs.statSync(file).size; } catch (e) {} if (s + b.length > max) { full = true; return; } fs.appendFileSync(file, b); } catch (e) {} };
  const put = () => { if (!cur) return; const b = Buffer.alloc(REC); b.writeUInt32LE(cur.t, 0); b.writeUInt16LE(Math.min(65535, Math.max(1, Math.round(cur.e - cur.t))), 4); cur.h.copy(b, 6); buf.push(b); cur = null; if (buf.length >= 20) flush(); };
  return { add(t, h, st = 3) { if (full) return; if (cur && t - cur.e < st * 2.5 && t - cur.t < 60000 && dif(cur.h, h) < 2.5) { cur.e = t + st; return; } put(); cur = { t: Math.floor(t), e: t + st, h }; }, end() { put(); flush(); } };
}
const leer = (b) => { const o = []; for (let p = 0; p + REC <= b.length; p += REC) o.push({ t: b.readUInt32LE(p), d: b.readUInt16LE(p + 4), v: vec(b, p + 6) }); return o; };

/* un parecido alto alcanza; uno mediano vale solo si ninguna otra escena se le acerca */
/* refs: [{ s: escena, f: archivo, v: video, h: [huellas] }]. Devuelve cada vista: { s, t, d, f } */
const LIM = { i: 0.93, v: 0.88 }, SEG = 0.955, PAUSA = 45, TOPE = 300, MINV = 5;
async function contar(rec, refs) {
  const R = []; for (const r of refs) for (const h of r.h) { const v = vec(h); if (v) R.push({ s: r.s, f: r.f, l: r.v ? LIM.v : LIM.i, v }); }
  const open = new Map(), out = []; const end = (o) => { if (o.d >= MINV) { let f = '', m = 0; for (const [k, n] of o.f) if (n > m) { m = n; f = k; } out.push({ s: o.s, t: o.t, d: Math.round(o.d), f }); } };
  let k = 0; for (const q of rec) {
    if (++k % 40 === 0) await new Promise((r) => setImmediate(r)); if (!q.v) continue;
    let b = null, bs = 0, os = 0; for (const r of R) { const s = dot(q.v, r.v); if (s > bs) { if (b && b.s !== r.s) os = bs; bs = s; b = r; } else if (b && r.s !== b.s && s > os) os = s; } if (b && (bs < b.l || (bs < SEG && bs - os < 0.05))) b = null;
    for (const [s, o] of open) if (q.t - o.e > PAUSA) { end(o); open.delete(s); }
    if (!b) continue; const d = Math.min(q.d, TOPE), o = open.get(b.s) || { s: b.s, t: q.t, d: 0, f: new Map() }; o.d += d; o.e = q.t + q.d; o.f.set(b.f, (o.f.get(b.f) || 0) + d); open.set(b.s, o);
  }
  for (const o of open.values()) end(o); return out.sort((a, b) => a.t - b.t);
}

/* ventana que está adelante: programa y dónde está su contenido, cada 3 segundos. Solo lee */
const PS = `$ErrorActionPreference='SilentlyContinue'
Add-Type 'using System;using System.Runtime.InteropServices;public struct RC{public int l,t,r,b;} public struct PT{public int x,y;} public class FW{[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll")]public static extern bool GetClientRect(IntPtr h,out RC r);[DllImport("user32.dll")]public static extern bool ClientToScreen(IntPtr h,ref PT p);}'
[void][FW]::SetProcessDPIAware(); [Console]::OutputEncoding=[Text.Encoding]::UTF8; $par=[int]$env:WT_PAR; $lp=0; $pa=''
while(Get-Process -Id $par){ $h=[FW]::GetForegroundWindow(); [uint32]$p=0; [void][FW]::GetWindowThreadProcessId($h,[ref]$p); if($p -ne $lp){ $pa=(Get-Process -Id $p).Path; $lp=$p }
$r=New-Object RC; $o=New-Object PT; [void][FW]::GetClientRect($h,[ref]$r); [void][FW]::ClientToScreen($h,[ref]$o); [Console]::Out.WriteLine(('{0}|{1}|{2}|{3}|{4}' -f $o.x,$o.y,$r.r,$r.b,$pa)); [Console]::Out.Flush(); Start-Sleep -Milliseconds 3000 }`;
/* D: { spawn, desktopCapturer, screen, fs, env } · own(ruta): si esa ventana es la del juego */
function mirar(D, file, own) {
  let p = null, off = false, busy = false, tail = ''; const A = anotador(D.fs, file);
  try { p = D.spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(PS, 'utf16le').toString('base64')], { windowsHide: true, env: Object.assign({}, process.env, { WT_PAR: String(process.pid) }), stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return { stop() {} }; }
  p.on('error', () => {});
  const shot = async (L) => {
    const m = /^(-?\d+)\|(-?\d+)\|(\d+)\|(\d+)\|(.*)$/.exec(L.trim()); if (!m || off || busy || !own(m[5].toLowerCase())) return; const r = { x: +m[1], y: +m[2], width: +m[3], height: +m[4] }; if (r.width < 320 || r.height < 180) return; busy = true;
    try {
      /* las medidas de Windows vienen en puntos reales; las de Electron, escaladas */
      const c = D.screen.screenToDipPoint ? D.screen.screenToDipPoint({ x: r.x + r.width / 2, y: r.y + r.height / 2 }) : { x: 0, y: 0 }, d = D.screen.getDisplayNearestPoint({ x: Math.round(c.x), y: Math.round(c.y) }), k = d.scaleFactor || 1, o = D.screen.dipToScreenPoint ? D.screen.dipToScreenPoint({ x: d.bounds.x, y: d.bounds.y }) : { x: d.bounds.x * k, y: d.bounds.y * k };
      const S = await D.desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 640, height: Math.round(640 * d.bounds.height / d.bounds.width) } }), s = S.find((q) => String(q.display_id) === String(d.id)) || (S.length === 1 ? S[0] : null); if (!s || off) return;
      const z = s.thumbnail.getSize(), f = z.width / (d.bounds.width * k), g = marco(r), x = Math.max(0, Math.round((g.x - o.x) * f)), y = Math.max(0, Math.round((g.y - o.y) * f)), cr = { x, y, width: Math.min(z.width - x, Math.round(g.width * f)), height: Math.min(z.height - y, Math.round(g.height * f)) }; if (cr.width < 64 || cr.height < 36) return;
      const b = s.thumbnail.crop(cr), q = b.getSize(); A.add(Date.now() / 1000, huella(b.toBitmap(), q.width, q.height));
    } catch (e) {} finally { busy = false; }
  };
  p.stdout.setEncoding('utf8'); p.stdout.on('data', (t) => { tail += t; const L = tail.split('\n'); tail = L.pop(); if (L.length) shot(L[L.length - 1]); });
  return { stop() { if (off) return; off = true; A.end(); try { p.kill(); } catch (e) {} } };
}
module.exports = { W, H, N, REC, huella, vec, marco, anotador, leer, contar, mirar };
