'use strict';
/* busca caras en una imagen chica en grises. Método y clasificador: pico (Nenad Markuš, licencia MIT, github.com/nenadmarkus/pico) */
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
  if (!K) K = load(require('fs').readFileSync(require('path').join(__dirname, 'caras.dat')));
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
module.exports = { caras };
