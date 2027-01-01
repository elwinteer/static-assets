'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const G = require('../renguion.js'), R = require('../renlogros.js'), V = require('../renvistas.js'), F = require('./guion-mini.json');
function juego() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'wtg-')), g = path.join(d, 'Juego', 'game'); fs.mkdirSync(path.join(g, 'saves'), { recursive: true }); fs.mkdirSync(path.join(g, 'images'));
  fs.writeFileSync(path.join(g, 'script.rpyc'), Buffer.from(F.rpyc, 'base64')); fs.writeFileSync(path.join(g, 'saves', 'persistent'), Buffer.from(F.persistent, 'base64'));
  const N = ['casa.jpg', 'clip77.webm']; for (const p of ['charla', 's12_', 's13_', 's14_', 's15_', 'ana cita ', 'eva cita ']) for (let i = 1; i < 7; i++) N.push(p + i + '.jpg'); N.forEach((n) => fs.writeFileSync(path.join(g, 'images', n), 'x')); return { d, exe: path.join(d, 'Juego', 'Juego.exe'), g };
}
test('guion: reconoce escenas por lo que se habla y descarta las dudosas', async () => {
  const j = juego(), r = await G.leer(fs, path, j.g, path.join(j.d, 'c.dat'));
  assert.deepStrictEqual(r.sc.map((s) => [s.id, s.o, s.a]), [['script:n1#0', 1, 0], ['script:n2#0', 0, 1]]); assert.strictEqual(r.img['mv one'], 'clip77'); assert.ok(fs.existsSync(path.join(j.d, 'c.dat')));
  assert.deepStrictEqual(await G.leer(fs, path, j.g, path.join(j.d, 'c.dat')), r);
});
test('guion: cuenta solo lo ya visto y sabe de quién es', async () => {
  const j = juego(), e = await R.escenas(fs, path, path.join(j.d, 'no'), j.exe, 'Juego', path.join(j.d, 'no'), (root) => G.leer(fs, path, root, path.join(j.d, 'c.dat')));
  assert.deepStrictEqual(e.ac, { ana: { o: 1, a: 0 }, eva: { o: 0, a: 0 } }); const s = e.sc.find((x) => /n1/.test(x.id)), t = e.sc.find((x) => /n2/.test(x.id));
  assert.deepStrictEqual([s.k, s.sn, s.f.length, t.k, t.sn], ['ana', 1, 4, 'ana', 0]); assert.ok(t.f.some((f) => /clip77\.webm$/.test(f)));
  /* solo se muestran las tomas ya vistas de una escena */
  assert.strictEqual(s.v.length, 2); assert.strictEqual(t.v.length, 0);
});
test('vistas: cuenta repeticiones y tiempo aunque haya texto encima', async () => {
  let z = 7; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, im = () => { const c = Array.from({ length: 40 }, () => rnd() * 255), b = Buffer.alloc(V.N); for (let y = 0; y < V.H; y++) for (let x = 0; x < V.W; x++) b[y * V.W + x] = c[Math.floor(y / 4) * 8 + Math.floor(x / 4)] | 0; return b; };
  const ruido = (b, texto) => { const o = Buffer.from(b); for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, o[i] * 0.85 + rnd() * 12)); if (texto) o.fill(10, V.W * 14); return o; };
  const A = im(), B = im(), otras = [im(), im(), im()], f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wtv-')), 'v.dat'), w = V.anotador(fs, f); let t = 1e9; const ver = (b, n) => { for (let i = 0; i < n; i++, t += 3) w.add(t, ruido(b, i % 2)); };
  ver(otras[0], 5); ver(A, 10); ver(otras[1], 30); ver(A, 4); ver(B, 6); ver(otras[2], 30); ver(B, 1); w.end();
  const L = await V.contar(V.leer(fs.readFileSync(f)), [{ s: 'a', f: '1', h: [A] }, { s: 'b', f: '2', h: [B] }]);
  assert.deepStrictEqual(L.map((x) => x.s), ['a', 'a', 'b']); assert.ok(Math.abs(L[0].d - 30) <= 3, String(L[0].d)); assert.strictEqual(V.vec(Buffer.alloc(V.N, 9)), null);
});
test('escenas partidas: se juntan las partes y no las que son otra cosa', () => {
  const s = (id, k, f) => ({ id, k, o: 0, a: 0, f, v: [], sn: 0 });
  const r = R.juntar([s('cita_1#0', 'ana', ['a/cita 1.jpg', 'a/cita 2.jpg']), s('cita_2#0', 'ana', ['a/cita 3.jpg']), s('playa#0', 'ana', ['a/mar 1.jpg']), s('cita_3#0', 'eva', ['a/cita 4.jpg']), s('dia_1#0', 'ana', ['a/sala 1.jpg']), s('dia_2#0', 'ana', ['a/baño 1.jpg'])]);
  assert.deepStrictEqual(r.map((x) => [x.id, x.f.length]), [['cita_1#0', 3], ['playa#0', 1], ['cita_3#0', 1], ['dia_1#0', 1], ['dia_2#0', 1]]); assert.deepStrictEqual(r[0].al, ['cita_2#0']);
});
