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
  for (const g of R.GAMES) { assert.equal(new Set(g.L.map((x) => x[1])).size, g.L.length); for (const x of g.L) if (x[3]) assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', g.img, x[3] + '.svg')), x[1]); assert.ok(g.L.some((x) => String(x[0]) === g.story)); }
});
test('ReXGlue: WWE SmackDown vs. Raw 2011 lee la carpeta del juego', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'svr-')), exe = path.join(d, 'SvR2011 Launcher.exe'), st = path.join(d, 's.json'), g = R.find('WWE SVR 2011 SvR2011 Launcher.exe'); assert.equal(g.key, 'svr2011'); assert.equal(g, R.find('WWE svr2011.exe')); assert.equal(R.find('WWE 2K25 WWE2K25_x64.exe'), null);
  assert.equal(R.sync(fs, path, d, g, st, exe).length, 36); const f = path.join(d, 'UserData', 'achievements', '5451085D.toml'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '[unlocked.1]\nfiletime = 0\n');
  const l = R.sync(fs, path, d, g, st, exe).filter((a) => a.u); assert.deepEqual(l.map((a) => [a.n, a.ic]), [['El número mágico', '@']]);
});
