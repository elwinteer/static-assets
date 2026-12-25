const test = require('node:test'), assert = require('node:assert/strict'), { fresh } = require('../achnew.js');
const NOW = 1.8e12, L = (u, o = {}) => ({ partial: o.partial, list: Array.from({ length: o.n || 5 }, (_, i) => ({ id: (o.up ? 'L' : 'l') + i, u: u.includes(i) ? 1 : 0, t: u.includes(i) ? o.t || 0 : 0 })) });
const run = (...S) => { const W = { ids: null, t0: NOW }; return S.map((e) => fresh(W, e, null, NOW).map((x) => x.a.id + ' ' + x.cur + '/' + x.tot + (x.all ? ' todos' : ''))); };
test('avisa cada logro nuevo una sola vez y el total al final', () => {
  assert.deepEqual(run(L([0]), L([0, 1, 2]), L([0, 1, 2]), L([0, 1, 2, 3, 4])), [[], ['l1 2/5', 'l2 3/5'], [], ['l3 4/5', 'l4 5/5 todos']]);
});
test('una lectura a medias no vuelve a avisar lo viejo', () => { assert.deepEqual(run(L([0, 1, 2]), L([]), { list: null }, L([0, 1, 2]), L([0, 1, 2, 3])), [[], [], [], [], ['l3 4/5']]); });
test('primera lectura fallida: se usa lo que ya estaba guardado', () => { const W = { ids: null, t0: NOW }; fresh(W, L([]), L([0, 1]), NOW); assert.equal(fresh(W, L([0, 1]), null, NOW).length, 0); });
test('mismo logro con otras mayúsculas, o de hace meses, no se avisa', () => { assert.deepEqual(run(L([0, 1]), L([0, 1], { up: 1 }))[1], []); assert.deepEqual(run(L([]), L([0, 1], { t: 1.78e9 }))[1], []); assert.equal(run(L([]), L([0], { t: 1.8e9 }))[1].length, 1); });
test('sin la lista completa no inventa el total ni "todos"', () => { assert.deepEqual(run(L([0], { n: 1, partial: 1 }), L([0, 1], { n: 2, partial: 1 }))[1], ['l1 0/0']); });
