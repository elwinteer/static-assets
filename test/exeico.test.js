const test = require('node:test'), assert = require('node:assert'), X = require('../exeico.js');
/* .exe mínimo con dos íconos: 32 px (mapa de bits) y el que se pida */
function exe(big, sz) {
  const b = Buffer.alloc(4096), R = 0x400, V = 0x2000; b.writeUInt16LE(0x5a4d, 0); b.writeUInt32LE(0x80, 0x3c); b.writeUInt32LE(0x4550, 0x80); b.writeUInt16LE(1, 0x86); b.writeUInt16LE(240, 0x94); const op = 0x98; b.writeUInt16LE(0x20b, op); b.writeUInt32LE(V, op + 128);
  const s = op + 240; b.writeUInt32LE(0xc00, s + 8); b.writeUInt32LE(V, s + 12); b.writeUInt32LE(0xc00, s + 16); b.writeUInt32LE(R, s + 20);
  const dir = (o, l) => { b.writeUInt16LE(l.length, R + o + 14); l.forEach(([id, t, sub], i) => { b.writeUInt32LE(id, R + o + 16 + i * 8); b.writeUInt32LE((t | (sub ? 0x80000000 : 0)) >>> 0, R + o + 20 + i * 8); }); };
  dir(0, [[3, 64, 1], [14, 128, 1]]); dir(64, [[1, 192, 1], [2, 256, 1]]); dir(128, [[1, 320, 1]]); dir(192, [[1033, 400, 0]]); dir(256, [[1033, 416, 0]]); dir(320, [[1033, 432, 0]]);
  const put = (e, at, d) => { b.writeUInt32LE(V + at, R + e); b.writeUInt32LE(d.length, R + e + 4); d.copy(b, R + at); };
  const g = Buffer.alloc(34); g.writeUInt16LE(1, 2); g.writeUInt16LE(2, 4); [[32, 1], [sz, 2]].forEach(([n, id], i) => { const o = 6 + i * 14; g[o] = g[o + 1] = n & 255; g.writeUInt16LE(32, o + 6); g.writeUInt16LE(id, o + 12); });
  put(400, 600, Buffer.from('chico')); put(416, 700, big); put(432, 800, g); return b;
}
test('ícono del programa: elige el más grande, en PNG o en formato clásico', () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), Buffer.from('grande')]); assert.equal(X.best(exe(png, 256)), 'data:image/png;base64,' + png.toString('base64'));
  const m = Buffer.from('mapa de bits'), r = X.best(exe(m, 48)); assert.match(r, /^data:image\/x-icon/); const d = Buffer.from(r.split(',')[1], 'base64'); assert.equal(d[6], 48); assert.equal(d.subarray(d.readUInt32LE(18)).toString(), 'mapa de bits');
});
test('ícono del programa: archivo dañado o sin ícono no rompe nada', async () => { assert.equal(X.best(Buffer.alloc(4000)), ''); const e = exe(Buffer.from('x'), 48); for (let n = 0; n < e.length; n += 37) X.best(e.subarray(0, n)); assert.equal(await X.read(require('fs'), '/no/existe.exe'), ''); });
