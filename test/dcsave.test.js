const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), D = require('../dcsave.js');
test('DriveClub: lista completa, sin huecos', () => { for (let i = 1; i < 128; i++) assert.ok(D.T[i] && D.T[i][0] && D.T[i][1], String(i)); assert.equal(Object.keys(D.T).length, 127); assert.ok(D.match('x DriveClub.exe')); });
test('DriveClub: registro (0.2), archivo propio (0.4) e imágenes', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-')), g = path.join(d, 'driveclub-recomp'), sf = path.join(d, 's.json'), ic = path.join(d, 'ic');
  try {
    fs.mkdirSync(path.join(g, 'logs'), { recursive: true }); fs.writeFileSync(path.join(g, 'logs', 'driveclub_20261029_221906.log'), 'Runtime: trophy 3 unlocked\nRuntime: trophy 3 unlocked\r\nxRuntime: trophy 9 unlocked\nRuntime: trophy 200 unlocked\n');
    const on = (l) => l.filter((a) => a.u).map((a) => +a.id); let l = D.sync(fs, path, g, sf, ic); assert.deepEqual([l.length, on(l), l[0].ic], [121, [3], '@']);
    fs.rmSync(path.join(g, 'logs'), { recursive: true }); assert.deepEqual(on(D.sync(fs, path, g, sf, ic)), [3]);
    const b = Buffer.alloc(1032); b.write('DCTRPHY1'); b.writeBigUInt64LE(0xdcbffeff2bc000n + 1790000000n * 1000000n, 8 + 24 * 8); const t = path.join(g, 'data', 'user', 'trophies', '1', 'CUSA00003'); fs.mkdirSync(t, { recursive: true }); fs.writeFileSync(path.join(t, '0.bin'), b);
    const p = Buffer.alloc(200), png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2]); p.writeUInt32BE(0xdca24d00, 0); p.writeUInt32BE(3, 4); p.writeUInt32BE(1, 16); p.writeUInt32BE(64, 20); p.write('TROP001.PNG', 96); p.writeBigUInt64BE(160n, 128); p.writeBigUInt64BE(6n, 136); png.copy(p, 160);
    fs.mkdirSync(path.join(d, 'update', 'sce_sys', 'trophy'), { recursive: true }); fs.writeFileSync(path.join(d, 'update', 'sce_sys', 'trophy', 'trophy00.trp'), p);
    l = D.sync(fs, path, g, sf, ic); assert.equal(l.length, 122); assert.deepEqual(on(l), [3, 24]); assert.equal(l.find((a) => a.id === '24').t, 1790000000); assert.match(l[0].ic, /^file:.*1\.png$/); assert.deepEqual(fs.readFileSync(path.join(ic, '1.png')), png);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
