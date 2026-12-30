'use strict';
/* dónde está lo importante de una imagen ancha (el personaje o el logo de la escena), para centrar un recorte angosto ahí.
   Se mira por columnas: detalle, contraste con el fondo y tono de piel. Entra un mapa BGRA chico; sale el centro en 0..1 y cuánta luz hay ahí */
function foco(b, w, h, fr) {
  const L = new Float32Array(w * h), N = w * h; let mr = 0, mg = 0, mb = 0;
  for (let i = 0; i < N; i++) { const B = b[i * 4], G = b[i * 4 + 1], R = b[i * 4 + 2]; L[i] = (R * 0.299 + G * 0.587 + B * 0.114) / 255; mr += R; mg += G; mb += B; }
  mr /= N; mg /= N; mb /= N;
  const S = new Float32Array(N);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, gx = L[i + 1] - L[i - 1], gy = L[i + w] - L[i - w], e = Math.min(0.5, Math.hypot(gx, gy));
    const B = b[i * 4], G = b[i * 4 + 1], R = b[i * 4 + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    const d = Math.hypot(R - mr, G - mg, B - mb) / 255;
    /* piel: rojo sobre verde sobre azul, sin ser un rojo o un naranja puro */
    const sk = R > 70 && R > G && G >= B * 0.92 && R - B > 14 && (mx - mn) / mx < 0.62 && (mx - mn) / mx > 0.12 ? 1 : 0;
    /* la mitad de arriba pesa más: ahí están las caras */
    S[i] = (e * 2 + d * 0.22 + sk * (0.1 + e)) * (y < h * 0.62 ? 1 : 0.55);
  }
  const C = new Float32Array(w); for (let x = 0; x < w; x++) { let s = 0; for (let y = 0; y < h; y++) s += S[y * w + x]; C[x] = s; }
  /* ventana del ancho del recorte, con más peso al centro de la ventana y un poco al centro de la imagen */
  const r = Math.max(2, Math.round(w * (fr || 0.25) / 2)); let bx = w / 2, bs = -1;
  for (let c = r; c < w - r; c++) { let s = 0, t = 0; for (let k = -r; k <= r; k++) { const q = Math.pow(Math.cos((k / r) * Math.PI / 2), 1.2) + 0.12; s += C[c + k] * q; t += q; } s = (s / t) * (1 - 0.22 * Math.abs(c / w - 0.5) * 2); if (s > bs) { bs = s; bx = c; } }
  let sy = 0, st = 0; for (let y = 0; y < h; y++) for (let x = Math.max(0, bx - r); x < Math.min(w, bx + r); x++) { const v = S[y * w + x]; sy += v * y; st += v; }
  let lu = 0, ln = 0; for (let y = 0; y < h; y++) for (let x = Math.max(0, bx - r); x < Math.min(w, bx + r); x++) { lu += L[y * w + x]; ln++; }
  return { l: ln ? Math.round((lu / ln) * 1000) / 1000 : 0.3, x: Math.round((bx / w) * 1000) / 1000, y: st ? Math.round((sy / st / h) * 1000) / 1000 : 0.4 };
}
module.exports = { foco };
