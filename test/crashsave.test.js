'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const C = require('../crashsave.js');
/* arma una partida con la misma distribución que la del juego */
function save(o) {
  o = o || {}; const b = Buffer.alloc(C.SIZE); b.writeUInt32BE(C.SIZE, 0);
  const put = (off, n, a) => { for (let i = 0; i < n; i++) b.writeInt32BE(a && i < a.length ? a[i] : -1, off + i * 4); };
  put(0x94, 20, o.eps); put(0xe4, 20, o.art); put(0x134, 20, o.bio); put(0x184, 20, o.rooms); put(0x1d4, 27, o.mv); put(0x240, 20); put(0x290, 20, o.sk || [21]);
  (o.med || []).forEach((m, i) => b.writeUInt32BE(m, 0x3c4 + 8 * i)); (o.idol || []).forEach((i) => { b[0x3c8 + 8 * i] = 0xc0; });
  for (const n in o.st || {}) b.writeUInt32BE(o.st[n], 0x46c + 4 * n); b.writeFloatBE(o.t || 0, 0x468); return b;
}
const R = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
test('Crash of the Titans: descarta archivos que no son una partida', () => {
  assert.equal(C.facts(Buffer.alloc(3)), null); assert.equal(C.facts(Buffer.alloc(C.SIZE)), null); assert.equal(C.facts(save({ eps: [900] })), null);
});
test('Crash of the Titans: una partida nueva no desbloquea nada', () => {
  const F = C.facts(save()); assert.deepEqual(C.LIST.filter((x) => F[x[3]] >= x[4]), []);
});
test('Crash of the Titans: una partida completa desbloquea todo', () => {
  const st = {}; R(30, 44).forEach((n) => { st[n] = 100; }); R(50, 55).forEach((n) => { st[n] = 300; }); Object.assign(st, { 45: 300, 81: 40, 79: 10, 80: 5, 21: 1e6 });
  const F = C.facts(save({ eps: R(0, 19), art: R(0, 19), bio: R(0, 19), rooms: R(0, 19), mv: R(0, 26), sk: [21, 0, ...R(2, 17), 23, 24], med: Array(20).fill(4), idol: R(0, 19), st, t: 6e4 }));
  assert.equal(F.pct, 100); assert.deepEqual(C.LIST.filter((x) => !(F[x[3]] >= x[4])).map((x) => x[0]), []);
});
test('Crash of the Titans: zonas, medallas e ídolos', () => {
  const F = C.facts(save({ eps: R(0, 4), med: [4, 3, 1], idol: [2, 4], st: { 30: 5, 37: 2, 40: 1, 50: 9 } }));
  assert.deepEqual([F.isla, F.templo, F.aserradero, F.fin, F.oro, F.plata, F.med, F.idolos, F.fuertes, F.dom, F.cap, F.todas, F.min, F.esp, F.trajes], [1, 1, 0, 0, 1, 2, 3, 2, 5, 7, 1, 8, 9, 3, 0]);
});
test('Crash of the Titans: junta las ranuras y conserva lo desbloqueado', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cot-')), root = path.join(d, 'userdata', 'content', 'B13EBABEBABEBABE', '565507E4', '00000001'), w = (n, o, t) => { const k = 'CrashOTT GameSlot ' + n, f = path.join(root, k); fs.mkdirSync(f, { recursive: true }); fs.writeFileSync(path.join(f, k), save(o)); fs.utimesSync(path.join(f, k), t, t); };
  try {
    const st = path.join(d, 'st.json'), un = () => C.sync(fs, path, d, st).filter((a) => a.u);
    assert.equal(C.sync(fs, path, d, st), null);
    w(1, { mv: [2] }, 1700000000); w(3, { rooms: [2] }, 1700000100); assert.deepEqual(un().map((a) => [a.id, a.t]), [['r1', 0], ['patada', 0]]);
    w(1, { mv: [2], st: { 42: 1 } }, 1700000500); assert.deepEqual(un().map((a) => [a.id, a.t]), [['yuk', 1700000500], ['r1', 0], ['patada', 0]]);
    w(1, {}, 1700000900); assert.equal(un().length, 3);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test('Crash of the Titans: nombres e íconos', () => {
  assert.ok(C.match('Crash of the Titans Definitive Edition CrashLauncher.exe') && C.match('Mi juego CrashOTTDE.exe') && !C.match('Crash Bandicoot N. Sane Trilogy'));
  assert.equal(new Set(C.LIST.map((x) => x[0])).size, C.LIST.length); assert.equal(new Set(C.LIST.map((x) => x[1])).size, C.LIST.length);
  for (const x of C.LIST) assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', 'crash', C.icon(x))) && /^https:\/\/cdn\.wikimg\.net\/.+_achievement\.jpg$/.test(C.pic(x[0])), x[0]);
});
