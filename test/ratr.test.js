const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), R = require('../ratr.js');
const D = { 'No Place Like Wumpa': 'No hay lugar como Wumpa', 'Collect 5 dolls.': 'Recolecte 5 muñecos.', 'Boss Rush': 'Jefes sin pausa', '[Arcade] Complete the track.': '[Arcade] Complete la pista.' };
const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ra-')), 'es.json');
test('RetroAchievements: traduce por tandas, pasa a «tú», guarda y no repite pedidos', async () => {
  const f = tmp(); let n = 0; const get = async (t) => { n++; return t.split('\n').map((x) => D[x]).join('\n'); }, P = [['No Place Like Wumpa', 'Collect 5 dolls.'], ['Boss Rush', '[Arcade] Complete the track.'], ['100%', '']];
  let T = R.make(fs, f, get); assert.equal(await T.need(P, 2000), true); T.flush();
  assert.deepEqual([T.es('Collect 5 dolls.'), T.es('[Arcade] Complete the track.'), T.es('100%'), T.es('Otro')], ['Recolecta 5 muñecos.', '[Arcade] Completa la pista.', '100%', 'Otro']); assert.equal(n, 1);
  T = R.make(fs, f, async () => { throw new Error('no'); }); assert.equal(await T.need(P, 100), true); assert.equal(T.es('Boss Rush'), 'Jefes sin pausa');
});
test('RetroAchievements: sin servicio queda en inglés; si se mezclan las líneas, pide de a menos', async () => {
  let n = 0, T = R.make(fs, tmp(), async () => { n++; return null; }); assert.equal(await T.need([['Boss Rush', 'x y']], 500), false); await T.wait(); await T.need([['Boss Rush', '']], 50); assert.equal(n, 1); assert.equal(T.es('Boss Rush'), 'Boss Rush');
  T = R.make(fs, tmp(), async (t) => { const l = t.split('\n'); return l.length > 1 ? 'todo junto' : D[t] || 'Z ' + t; }); assert.equal(await T.need([['Boss Rush', 'Collect 5 dolls.'], ['Uno', 'Dos']], 2000), true); assert.deepEqual([T.es('Boss Rush'), T.es('Collect 5 dolls.'), T.es('Dos')], ['Jefes sin pausa', 'Recolecta 5 muñecos.', 'Z Dos']); T.flush();
  assert.ok(R.chunks(Array(100).fill('x'.repeat(50))).every((c) => c.join('\n').length <= 1500));
});
