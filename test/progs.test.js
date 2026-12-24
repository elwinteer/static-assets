const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), P = require('../progs.js');
const mk = (f) => { const x = { t: 1e6, nm: new Set(), ev: [] }; x.p = P.make({ fs, file: f, now: () => x.t, names: async () => x.nm, emit: (e) => x.ev.push(e) }); x.go = async (s) => { x.t += s * 1000; await x.p.scan(); }; return x; };
const L = [{ id: 'a', app: 993090 }, { id: 'b', app: 431960 }, { id: 'c', exe: 'C:\\X\\Otro.exe' }];
test('programas: cuenta solo el tiempo abierto y avisa al abrir y cerrar', async () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pr-')), 'p.json'), x = mk(f); x.p.set(L); await x.go(0); assert.equal(x.ev.length, 0);
  x.nm = new Set(['losslessscaling.exe']); await x.go(60); assert.deepEqual(x.ev[0].on, { a: 1 }); assert.deepEqual(x.ev[0].add, {});
  for (let i = 0; i < 4; i++) await x.go(60); assert.equal(x.ev.length, 1); await x.go(60); assert.equal(x.ev[1].add.a, 3e5);
  await x.go(60); x.nm = new Set(['otro.exe', 'wallpaper32.exe']); await x.go(60); const e = x.ev[2]; assert.deepEqual(e.on, { b: 1, c: 1 }); assert.equal(e.add.a, 6e4);
});
test('programas: la suspensión de la PC no suma de más y lo pendiente no se pierde', async () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pr-')), 'p.json'), x = mk(f); x.p.set(L); x.nm = new Set(['losslessscaling.exe']); await x.go(0); await x.go(60); await x.go(8 * 3600); assert.equal(x.p.state().acc.a, 6e4 + 15e4);
  const y = mk(f); assert.equal(y.p.set(L).add.a, 21e4); y.nm = null; await y.go(60); assert.equal(y.ev.length, 0);
});
test('programas: datos conocidos y orden para traer la ventana al frente', () => { assert.equal(P.info({ id: 'x', app: 5 }), null); assert.deepEqual(P.info(L[2]).run, ['otro.exe']); const s = P.front(["Lossless'Scaling", 'ui32']); assert.match(s, /^\$n='LosslessScaling','ui32';/); });
