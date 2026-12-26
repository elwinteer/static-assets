const test = require('node:test'), assert = require('node:assert/strict'), S = require('../achseen.js');
const W = 1920, H = 1080, P = S.points({ x: 620, y: 936 }, 420, 68, 120, 1);
const img = (f) => { const b = Buffer.alloc(W * H * 4); for (let y = 900; y < H; y++) for (let x = 0; x < W; x++) { const c = f(x, y), i = (y * W + x) * 4; b[i] = c[2]; b[i + 1] = c[1]; b[i + 2] = c[0]; } return b; };
const card = (bg) => img((x, y) => (Math.hypot(x - P.x, y - P.y) < 3 ? [255, 255, 255] : x > 750 && x < 1170 && y > 958 && y < 1026 ? [20, 18, 26] : bg));
test('reconoce la notificación en pantalla y cuándo no está', () => {
  assert.equal(S.seen(card([230, 230, 230]), W, H, P), true); assert.equal(S.seen(card([0, 0, 0]), W, H, P), true);
  for (const c of [[0, 0, 0], [230, 230, 230], [20, 18, 26], [90, 140, 60]]) assert.equal(S.seen(img(() => c), W, H, P), false);
  assert.equal(S.seen(Buffer.alloc(16), 2, 2, P), false);
});
