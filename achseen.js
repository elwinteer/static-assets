'use strict';
/* ¿La notificación se ve en la captura? En pantalla completa exclusiva Windows no dibuja otras ventanas sobre el juego.
   b: píxeles BGRA de la pantalla, w×h; p: centro del copo { x, y } y puntos del fondo oscuro [[x,y],…], en píxeles de la captura */
function seen(b, w, h, p) {
  const px = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return null; const i = (y * w + x) * 4; return [b[i + 2], b[i + 1], b[i]]; };
  let mx = 0; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const c = px(p.x + x, p.y + y); if (c) mx = Math.max(mx, Math.min(...c)); }
  if (mx < 140) return false; /* el centro del copo es blanco */
  return p.dark.every(([x, y]) => { const c = px(x, y); return !!c && Math.max(...c) < 64; });
}
/* puntos a mirar. win: esquina de la ventana; W: ancho de la tarjeta; PH: su alto; k: escala de la captura */
function points(win, W, PH, h, k) {
  const l = win.x + (680 - W) / 2, cy = win.y + h - 30 - PH / 2;
  return { x: (l + 34) * k, y: cy * k, dark: [[l + 63, cy], [l + 63, cy - 22], [l + 63, cy + 22], [l + W - 9, cy - 12], [l + W - 9, cy], [l + W - 9, cy + 12], [l + W - 15, cy - 20], [l + W - 15, cy + 20]].map(([x, y]) => [x * k, y * k]) };
}
module.exports = { seen, points };
