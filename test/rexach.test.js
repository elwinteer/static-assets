'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), R = require('../rexach.js');
test('ReXGlue: lee los logros oficiales con su fecha y no los pierde', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rex-')), f = path.join(d, 'fifastreet', 'achievements', '4541097B.toml'), st = path.join(d, 's.json'), g = R.find('FIFA STREET FifaStreetLauncher.exe');
  try {
    assert.equal(R.sync(fs, path, d, g, st), null);
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '# estado\r\n[unlocked.12]\r\nfiletime = 134408497610131623\r\n\r\n[unlocked.1]\r\nfiletime = 0\r\n');
    const u = () => R.sync(fs, path, d, g, st).filter((a) => a.u).map((a) => [a.id, a.t]);
    assert.deepEqual(u(), [['1', 0], ['12', 1796376161]]); fs.writeFileSync(f, ''); assert.equal(u().length, 2);
    /* los de jugar en línea quedan ocultos salvo que el juego los dé */
    assert.equal(R.sync(fs, path, d, g, st).length, 26); fs.writeFileSync(f, '[unlocked.29]\nfiletime = 0\n'); assert.equal(R.sync(fs, path, d, g, st).length, 27);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test('ReXGlue: tablas completas', () => {
  assert.equal(R.find('FIFA 16 fifa16.exe'), null);
  for (const g of R.GAMES) { assert.equal(new Set(g.L.map((x) => x[1])).size, g.L.length); for (const x of g.L) assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', g.img, x[3] + '.svg')), x[1]); assert.ok(g.L.some((x) => String(x[0]) === g.story)); }
});
