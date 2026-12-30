'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const achSum = new Function(src.slice(src.indexOf('function achSum(e) {'), src.indexOf('\n}', src.indexOf('function achSum(e) {')) + 2) + ';return achSum')();
test('el resumen cuenta los logros raros conseguidos y marca las listas parciales', () => {
  const l = [{ id: 'a', u: 1, p: 0.4 }, { id: 'b', u: 1, p: 3 }, { id: 'c', u: 1, p: 40 }, { id: 'd', u: 0, p: 0.2 }, { id: 'e', u: 1 }];
  const s = achSum({ src: 'steam', list: l });
  assert.deepStrictEqual([s.u, s.t, s.r5, s.r1, s.pt], [4, 5, 2, 1, 0]);
  assert.strictEqual(achSum({ src: 'xbox', partial: 1, list: [{ id: 'a', u: 1, p: 0 }] }).r5, 0);
  assert.strictEqual(achSum({ src: 'xbox', partial: 1, list: l }).pt, 1);
});
