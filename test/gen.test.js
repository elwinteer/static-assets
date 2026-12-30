const test = require('node:test'), assert = require('node:assert');
global.window = {}; require('../sagas/gen.js');
const D = window.GENDB, k = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
test('base de géneros: sin juegos ni apps repetidos', () => {
  const n = new Set(), a = new Set();
  for (const g in D) for (const [nm, app] of D[g].l) { assert.ok(nm && !n.has(k(nm)), nm); n.add(k(nm)); if (app) { assert.ok(!a.has(app), nm); a.add(app); } }
  assert.ok(Object.keys(D).length >= 14);
});
test('base de géneros: cada uno tiene de dónde sacar imagen', () => { for (const g in D) assert.ok(D[g].l.filter((x) => x[1]).length >= 3, g); });
