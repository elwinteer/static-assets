'use strict';
/* busca caras en una imagen chica en grises. Método y clasificador: pico (Nenad Markuš, licencia MIT, github.com/nenadmarkus/pico) */
const wt = require('worker_threads'), WD = !wt.isMainThread && wt.workerData && wt.workerData.caras ? wt.workerData : null;
const leer = (n) => WD ? Buffer.from(WD[n]) : require('fs').readFileSync(require('path').join(__dirname, n));
let K = null;
function load(b) {
  const D = b.readInt32LE(8), N = b.readInt32LE(12), n = 1 << D, codes = new Int8Array(N * 4 * n), preds = new Float32Array(N * n), th = new Float32Array(N); let p = 16;
  for (let t = 0; t < N; t++) { for (let i = 0; i < 4 * n - 4; i++) codes[t * 4 * n + 4 + i] = b.readInt8(p + i); p += 4 * n - 4; for (let i = 0; i < n; i++, p += 4) preds[t * n + i] = b.readFloatLE(p); th[t] = b.readFloatLE(p); p += 4; }
  return { D, N, n, codes, preds, th };
}
function score(k, r, c, s, px, w) {
  r *= 256; c *= 256; let root = 0, o = 0;
  for (let i = 0; i < k.N; i++) {
    let x = 1; for (let j = 0; j < k.D; j++) { const q = root + 4 * x; x = 2 * x + (px[((r + k.codes[q] * s) >> 8) * w + ((c + k.codes[q + 1] * s) >> 8)] <= px[((r + k.codes[q + 2] * s) >> 8) * w + ((c + k.codes[q + 3] * s) >> 8)] ? 1 : 0); }
    o += k.preds[k.n * i + x - k.n]; if (o <= k.th[i]) return -1; root += 4 * k.n;
  }
  return o - k.th[k.N - 1];
}
/* devuelve [{x,y,s,q}] en fracciones del alto y del ancho, de la más segura a la menos segura */
function caras(px, w, h, min = 14) {
  if (!K) K = load(leer('caras.dat'));
  const d = []; if (!px || px.length < w * h) return d;
  for (let s = Math.max(20, Math.round(h * 0.09)); s <= Math.min(w, h) * 0.95; s = Math.max(s + 1, Math.round(s * 1.1))) {
    const st = Math.max(1, Math.floor(s * 0.09)), o = (s >> 1) + 1;
    for (let r = o; r <= h - o; r += st) for (let c = o; c <= w - o; c += st) { const q = score(K, r, c, s, px, w); if (q > 0) d.push([r, c, s, q]); }
  }
  d.sort((a, b) => b[3] - a[3]); const used = new Uint8Array(d.length), out = [];
  const iou = (a, b) => { const y = Math.max(0, Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2)), x = Math.max(0, Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2)); return x * y / (a[2] * a[2] + b[2] * b[2] - x * y); };
  for (let i = 0; i < d.length; i++) { if (used[i]) continue; let r = 0, c = 0, s = 0, q = 0, n = 0; for (let j = i; j < d.length; j++) if (!used[j] && iou(d[i], d[j]) > 0.2) { used[j] = 1; r += d[j][0]; c += d[j][1]; s += d[j][2]; q += d[j][3]; n++; } if (q > min) out.push({ x: c / n / w, y: r / n / h, s: s / n / h, q: Math.round(q) }); }
  return out.sort((a, b) => b.q - a.q).slice(0, 6);
}
/* dibujos 2D: clasificador lbpcascade_animeface (nagadomi, licencia MIT, github.com/nagadomi/lbpcascade_animeface). Compara bloques de luz de 3 x 3 en una ventana de 24 */
let A = null;
function dibujo(px, w, h) {
  if (!A) { const d = JSON.parse(require('zlib').inflateSync(leer('caras2d.dat')).toString('utf8')); A = { s: d.s.map(([t, W]) => [t, W.map((q) => [d.f[q[0]], Int32Array.from(q.slice(1, 9)), q[9], q[10]])]) }; }
  const d = []; if (!px || px.length < w * h) return [];
  for (let z = h * 0.08 / 24; 24 * z <= Math.min(w, h) * 0.95; z *= 1.13) {
    const W = Math.floor(w / z), H = Math.floor(h / z); if (z <= 0 || W > 900) continue; if (W < 26 || H < 26) break;
    /* achicar por promedio y emparejar la luz */
    const g = new Uint8Array(W * H), hi = new Float64Array(256); for (let y = 0; y < H; y++) { const y0 = Math.floor(y * z), y1 = Math.max(y0 + 1, Math.min(h, Math.floor((y + 1) * z))); for (let x = 0; x < W; x++) { const x0 = Math.floor(x * z), x1 = Math.max(x0 + 1, Math.min(w, Math.floor((x + 1) * z))); let t = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) t += px[j * w + i]; hi[g[y * W + x] = t / ((y1 - y0) * (x1 - x0))]++; } }
    for (let i = 1; i < 256; i++) hi[i] += hi[i - 1]; for (let i = 0; i < g.length; i++) g[i] = hi[g[i]] / g.length * 255;
    const Q = W + 1, I = new Float64Array(Q * (H + 1)); for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += g[y * W + x]; I[(y + 1) * Q + x + 1] = I[y * Q + x + 1] + r; } }
    const st = z < 2 ? 2 : 1;
    for (let y = 0; y + 24 <= H; y += st) for (let x = 0; x + 24 <= W; x += st) {
      let ok = 1;
      for (const [t, L] of A.s) {
        let o = 0;
        for (const [f, b, l0, l1] of L) {
          const fw = f[2], fh = f[3], p = (y + f[1]) * Q + x + f[0], B = (i, j) => { const q = p + j * fh * Q + i * fw; return I[q + fh * Q + fw] - I[q + fh * Q] - I[q + fw] + I[q]; }, c = B(1, 1);
          const k = (B(0, 0) >= c ? 128 : 0) | (B(1, 0) >= c ? 64 : 0) | (B(2, 0) >= c ? 32 : 0) | (B(2, 1) >= c ? 16 : 0) | (B(2, 2) >= c ? 8 : 0) | (B(1, 2) >= c ? 4 : 0) | (B(0, 2) >= c ? 2 : 0) | (B(0, 1) >= c ? 1 : 0);
          o += b[k >> 5] & (1 << (k & 31)) ? l0 : l1;
        }
        if (o < t) { ok = 0; break; }
      }
      if (ok) d.push([(x + 12) * z, (y + 12) * z, 24 * z]);
    }
  }
  /* junta las que caen en el mismo lugar: cuantas más coinciden, más segura */
  const G = []; for (const q of d) { const e = G.find((v) => Math.abs(v[0] / v[3] - q[0]) < q[2] * 0.3 && Math.abs(v[1] / v[3] - q[1]) < q[2] * 0.3 && Math.abs(v[2] / v[3] - q[2]) < q[2] * 0.4); if (e) { e[0] += q[0]; e[1] += q[1]; e[2] += q[2]; e[3]++; } else G.push([...q, 1]); }
  return G.filter((v) => v[3] >= 3).map((v) => ({ x: v[0] / v[3] / w, y: v[1] / v[3] / h, s: v[2] / v[3] / h, q: v[3] * 12, d: 1 })).sort((a, b) => b.q - a.q).slice(0, 6);
}
/* foto o render primero; si no hay nada claro, dibujo. m: 'r' o 'd' cuando ya se sabe el estilo del juego */
function buscar(px, w, h, m) {
  const r = m === 'd' ? [] : caras(px, w, h); if (m === 'r' || (r[0] && r[0].q >= 40)) return r;
  const d = dibujo(px, w, h); return d.length ? d : r;
}
/* en un hilo aparte, así el launcher no se traba mientras mira imágenes */
let H = null, N = 0, Q = new Map(), T = 0;
function hilo(px, w, h, m) {
  return new Promise((ok) => {
    try {
      if (!H) {
        H = new wt.Worker(require('fs').readFileSync(__filename, 'utf8'), { eval: true, workerData: { caras: 1, 'caras.dat': leer('caras.dat'), 'caras2d.dat': leer('caras2d.dat') } }); H.unref();
        H.on('message', (x) => { const f = Q.get(x.id); Q.delete(x.id); if (f) f(x.r); }); const fin = () => { H = null; for (const f of Q.values()) f([]); Q.clear(); }; H.on('error', fin); H.on('exit', fin);
      }
      const id = ++N; Q.set(id, ok); H.postMessage({ id, px, w, h, m }); clearTimeout(T); T = setTimeout(() => { if (H && !Q.size) H.terminate(); }, 60000); if (T.unref) T.unref();
    } catch (e) { ok(buscar(px, w, h, m)); }
  });
}
if (WD) wt.parentPort.on('message', (x) => { let r = []; try { r = buscar(x.px, x.w, x.h, x.m); } catch (e) {} wt.parentPort.postMessage({ id: x.id, r }); });
else module.exports = { caras, dibujo, buscar, hilo };
