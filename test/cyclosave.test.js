const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), C = require('../cyclosave.js');
const v = (n) => { const o = []; while (n > 127) { o.push(n % 128 | 128); n = Math.floor(n / 128); } o.push(n); return Buffer.from(o); }, u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const KEY = Buffer.from('_https://juego\0\x01' + C.KEY, 'latin1');
function log(list, seq) { /* un registro partido en varios bloques de 32 KB, como lo escribe LevelDB */
  const h = Buffer.alloc(12); h.writeUIntLE(seq, 0, 6); h.writeUInt32LE(list.length, 8); let d = Buffer.concat([h, ...list.map((x) => (x === null ? Buffer.concat([Buffer.from([0]), v(KEY.length), KEY]) : Buffer.concat([Buffer.from([1]), v(KEY.length), KEY, v(x.length + 1), Buffer.from([1]), Buffer.from(x, 'latin1')])))]);
  const out = []; let o = 0, first = true; while (d.length || first) { const n = Math.min(d.length, 32768 - o % 32768 - 7), last = n === d.length, r = Buffer.alloc(7); r.writeUInt16LE(n, 4); r[6] = first && last ? 1 : first ? 2 : last ? 4 : 3; out.push(r, d.slice(0, n)); d = d.slice(n); o += 7 + n; first = false; } return Buffer.concat(out);
}
const block = (list) => Buffer.concat([...list.map(([k, x]) => Buffer.concat([v(0), v(k.length), v(x.length), k, x])), u32(0), u32(1)]);
function table(x, seq) { const t = Buffer.alloc(8); t[0] = 1; t.writeUIntLE(seq, 1, 6); const d = block([[Buffer.concat([KEY, t]), Buffer.concat([Buffer.from([1]), Buffer.from(x, 'latin1')])]]), i = block([[Buffer.from('z'), Buffer.concat([v(0), v(d.length)])]]), z = Buffer.alloc(5), f = Buffer.alloc(48); Buffer.concat([v(0), v(0), v(d.length + 5), v(i.length)]).copy(f); f.writeUInt32LE(0x8b80fb57, 40); f.writeUInt32LE(0xdb477524, 44); return Buffer.concat([d, z, i, z, f]); }
const S = (o) => JSON.stringify(Object.assign({ cash: 0, stats: {}, items: {}, tasks: {}, levels: {}, totals: { races: 0, stunts: 0 }, ach: {} }, o));
test('CycloManiacs 2: toma la última partida entre tablas y registro, también partida en bloques', () => {
  const l = fs.mkdtempSync(path.join(os.tmpdir(), 'cyc-')), d = path.join(l, ...C.DIR), sf = path.join(l, 's.json'); assert.equal(C.sync(fs, path, l, sf).filter((x) => x.u).length, 0); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, '000005.ldb'), table(S({ cash: 1 }), 5)); assert.equal(C.read(fs, path, d).cash, 1);
  fs.writeFileSync(path.join(d, '000006.log'), log([S({ cash: 2 }), S({ cash: 3, ach: { first: 1 }, relleno: 'x'.repeat(70000) })], 9)); assert.equal(C.read(fs, path, d).cash, 3);
  assert.deepEqual(C.sync(fs, path, l, sf).filter((x) => x.u).map((x) => x.id), ['first']);
  fs.writeFileSync(path.join(d, '000007.log'), log([null], 20)); assert.equal(C.read(fs, path, d), null); assert.deepEqual(C.sync(fs, path, l, sf).filter((x) => x.u).map((x) => x.id), ['first']);
  const b = log([S({ cash: 2 })], 1); for (let i = 0; i < b.length; i += 5) assert.doesNotThrow(() => C.wal(b.slice(0, i), () => {}));
});
test('CycloManiacs 2: datos de avance', () => {
  const f = C.facts(JSON.parse(S({ items: { bike_a: { o: 1 }, bike_b: { o: 0 }, pizza: { o: 1 } }, tasks: { 'wall|place=5': 1, 'minigame_nineball|minigame_complete': 1, minigame_extra_x: 1 }, levels: { wall: { bestTime: 900, bestPlace: 0 }, winnie_chase: { bestTime: 900, bestPlace: 0 }, dunes: { bestTime: 1e9, bestPlace: 99 } } })));
  assert.deepEqual([f.corredores, f.pizza, f.retos, f.mini, f.pistas, f.oros, f.villanos], [1, 1, 2, 1, 2, 1, 0]);
});
test('CycloManiacs 2: lista y programa', () => { assert.equal(C.LIST.length, 30); for (const i of [0, 1]) assert.equal(new Set(C.LIST.map((x) => x[i])).size, 30); assert.ok(C.match('CycloManiacs 2 CycloManiacs2.exe')); assert.ok(!C.match('Flashpoint Flashpoint.exe')); assert.equal(C.snappy(Buffer.from([8, 4, 97, 98, 22, 2, 0])).toString(), 'abababab'); });
