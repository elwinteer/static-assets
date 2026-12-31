'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const R = require('../renlogros.js');
/* escritor mínimo de pickle para armar partidas inventadas */
const u4 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, S = (s) => { const b = Buffer.from(s); return Buffer.concat([Buffer.from('X'), u4(b.length), b]); };
const P = (v) => v === true ? Buffer.from([0x88]) : v === false ? Buffer.from([0x89]) : typeof v === 'number' ? Buffer.concat([Buffer.from('J'), u4(v)]) : typeof v === 'string' ? S(v) : Array.isArray(v) ? Buffer.concat([Buffer.from('('), ...v.map(P), Buffer.from('t')]) : Buffer.concat([Buffer.from('}('), ...Object.entries(v).flatMap(([k, x]) => [S(k), P(x)]), Buffer.from('u')]);
const pick = (b) => Buffer.concat([Buffer.from([0x80, 2]), b, Buffer.from('.')]);
const pers = (o) => zlib.deflateSync(pick(Buffer.concat([Buffer.from('crenpy.persistent\nPersistent\n)\x81', 'latin1'), P(o), Buffer.from('b')])));
const zip = (name, d) => { const n = Buffer.from(name), z = zlib.deflateRawSync(d), l = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(n.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt16LE(n.length, 28); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 10); e.writeUInt32LE(30 + n.length + z.length, 16); return Buffer.concat([l, n, z, c, n, e]); };
const sav = (o) => zip('log', pick(P([Object.fromEntries(Object.entries(o).map(([k, v]) => ['store.' + k, v])), 0])));

test('lee partidas, guarda lo ganado y no toca los archivos del juego', async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'rl-')), dir = path.join(T, 'l'), sd = path.join(T, 's', 'juego'); fs.mkdirSync(dir); fs.mkdirSync(sd, { recursive: true });
  fs.writeFileSync(path.join(dir, 'f1.dat'), R.pack({ exe: ['demo.exe'], sav: 'juego', l: [['a', 'A', '', '', ['p', 'fin']], ['b', 'B', '', '', ['v', 'plata', '>', 20]], ['c', 'C', '', '', ['pc', '^carta\\d$', 2]], ['d', 'D', '', '', ['pl', 'logros', 'x']], ['e', 'E', '', '', ['all', [['l', 'escena'], ['no', ['l', 'trampa']]]]]] }));
  const wp = (o) => fs.writeFileSync(path.join(sd, 'persistent'), pers(o)), go = async () => (await R.sync(fs, path, dir, 'C:\\juegos\\DEMO.exe', path.join(T, 's'))).list, won = (l) => l.filter((x) => x.u).map((x) => x.id).join('');
  assert.strictEqual(won(await go()), '');
  wp({ fin: false, carta1: true, carta2: false, logros: { x: true }, _seen_ever: { escena: true, trampa: true } }); fs.writeFileSync(path.join(sd, '1.save'), sav({ plata: 5 }));
  let l = await go(); assert.strictEqual(won(l), ''); assert.strictEqual(l[2].pr, 50); assert.strictEqual(l[1].pr, 25);
  wp({ fin: true, carta1: true, carta2: true, logros: { x: false }, _seen_ever: { escena: true } }); fs.writeFileSync(path.join(sd, '2.save'), sav({ plata: 30 }));
  l = await go(); assert.strictEqual(won(l), 'abcde'); assert.ok(l[0].t > 1e9);
  wp({ fin: false }); fs.writeFileSync(path.join(sd, '3.save'), sav({ plata: 0 })); assert.strictEqual(won(await go()), 'abcde');
  fs.writeFileSync(path.join(sd, 'persistent'), 'roto'); assert.strictEqual(won(await go()), 'abcde');
  assert.deepStrictEqual(fs.readdirSync(sd).sort(), ['1.save', '2.save', '3.save', 'persistent']);
  assert.strictEqual(await R.sync(fs, path, dir, 'otro.exe', T), null);
});
test('saca imágenes de un paquete .rpa', () => {
  const key = 0x42424242, img = Buffer.from('IMAGEN'), head = Buffer.alloc(40, 32), ix = (o, l) => zlib.deflateSync(pick(Buffer.concat([Buffer.from('}('), S('images/a/b.png'), Buffer.from('('), P([o ^ key, l ^ key, '']), Buffer.from('t'), Buffer.from('u')])));
  Buffer.from('RPA-3.0 ' + (46).toString(16).padStart(16, '0') + ' 42424242\n').copy(head); const f = path.join(os.tmpdir(), 'x' + process.pid + '.rpa'); fs.writeFileSync(f, Buffer.concat([head, img, ix(40, 6)]));
  assert.strictEqual(String(R.rpaRead(fs, f, ['a/b.png', 'no.png'])['a/b.png']), 'IMAGEN'); fs.unlinkSync(f);
});

test('personajes: solo imágenes ya vistas', async () => {
  const fs = require('fs'), path = require('path'), os = require('os'), R = require('../renlogros.js');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-')), gm = path.join(d, 'juego', 'game'), im = path.join(gm, 'images', 'a');
  fs.mkdirSync(im, { recursive: true }); fs.mkdirSync(path.join(gm, 'saves'), { recursive: true });
  for (const f of ['ana1.jpg', 'ana2_blink0.jpg', 'ana3.jpg', 'banana1.jpg', 'ana_bg.jpg']) fs.writeFileSync(path.join(im, f), '');
  // pickle protocolo 2: objeto con _seen_images = {('ana1',):True, ...}
  const u = (s) => Buffer.concat([Buffer.from([0x58, Buffer.byteLength(s), 0, 0, 0]), Buffer.from(s)]), B = (s) => Buffer.from(s, 'latin1');
  const seen = Buffer.concat([B('}('), ...['ana1', 'ana2', 'banana1', 'ana_bg'].map((n) => Buffer.concat([u(n), B('\x85\x88')])), B('u')]);
  fs.writeFileSync(path.join(gm, 'saves', 'persistent'), require('zlib').deflateSync(Buffer.concat([B('\x80\x02crenpy.persistent\nPersistent\n)\x81}'), u('_seen_images'), seen, B('sb.')])));
  fs.writeFileSync(path.join(d, 'c.dat'), R.pack({ g: [{ t: ['mi juego'], c: [{ n: 'Ana', d: 'x' }, { n: 'Eva', d: 'y' }] }] }));
  const exe = path.join(d, 'juego', 'MiJuego.exe'), r = await R.girls(fs, path, d, exe, 'Mi Juego [v0.2]', d);
  assert.deepStrictEqual(r.list.map((c) => [c.n, c.all.map((f) => path.basename(f)).sort()]), [['Ana', ['ana1.jpg', 'ana2_blink0.jpg']]]);
  assert.deepStrictEqual(await R.girls(fs, path, d, path.join(d, 'otro', 'otro.exe'), 'Otro', d), { list: [], imgs: [], vids: [], loose: true });
});

test('exclusiones: cambiar el nombre en el launcher no bloquea ni desbloquea', async () => {
  const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ex-'));
  const mk = (dir, ...f) => { fs.mkdirSync(path.join(d, dir)); for (const n of f) fs.writeFileSync(path.join(d, dir, n), ''); return path.join(d, dir, f[0]); };
  const otro = mk('otro', 'otro.exe', 'otro.py');
  assert.ok(!(await R.girls(fs, path, d, otro, 'Summertime Saga', d)).blocked);
  const real = mk('cualquiera', 'juego.exe', 'SummertimeSaga.py');
  assert.ok((await R.girls(fs, path, d, real, 'Otro nombre', d)).blocked);
  fs.rmSync(d, { recursive: true, force: true });
});

test('escenas por tipo: por nombre, agrupa tomas y descarta lo que no corresponde', () => {
  const k = [['ana', /(^|[^a-z])ana([^a-z]|$)/], ['eva', /(^|[^a-z])eva([^a-z]|$)/]];
  assert.deepStrictEqual(R.acts(['ana_bj_1', 'ana_bj_2', 'ep5_ana_anal_3', 'eva_canal_1', 'eva_analog', 'eva blowjob 1 2', 'eva_oral', 'ana_school_bj', 'otra_bj'], k), { ana: { o: 1, a: 1 }, eva: { o: 2 } });
});

test('caras: el hilo aparte responde igual que la búsqueda directa', async () => {
  const C = require('../caras.js'), p = new Uint8Array(200 * 120).fill(90); assert.deepStrictEqual(await C.hilo(p, 200, 120, ''), C.buscar(p, 200, 120, ''));
});

test('caras: carga el clasificador y no inventa caras en una imagen lisa', () => {
  const { caras } = require('../caras.js'); assert.deepStrictEqual(caras(new Uint8Array(200 * 120).fill(90), 200, 120), []);
});
