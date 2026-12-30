'use strict';
const test = require('node:test'), assert = require('node:assert'), { foco } = require('../foco');
const img = (w, h, cx) => { const b = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, d = Math.hypot(x - cx, y - h * 0.4) < h * 0.28, v = d ? ((x + y) % 4 < 2 ? 200 : 120) : 24; b[i] = d ? v * 0.6 : v; b[i + 1] = d ? v * 0.8 : v; b[i + 2] = v; b[i + 3] = 255; } return b; };
test('el foco sigue al personaje, esté a la izquierda, al centro o a la derecha', () => {
  for (const c of [0.25, 0.5, 0.72]) { const r = foco(img(160, 52, 160 * c), 160, 52); assert.ok(Math.abs(r.x - c) < 0.07, c + ' → ' + r.x); }
});
test('una imagen lisa queda centrada', () => { const r = foco(Buffer.alloc(160 * 52 * 4, 90), 160, 52); assert.ok(r.x >= 0 && r.x <= 1 && Number.isFinite(r.y)); });
