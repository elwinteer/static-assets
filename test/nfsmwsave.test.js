const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), N = require('../nfsmwsave.js');
function save(bin, flags, head = 0x34) { const b = Buffer.alloc(head + 62000, 7), o = head + 16 + 0x4000; b[o + 4] = bin; b.writeUInt32LE(flags, o + 11); crypto.createHash('md5').update(b.slice(head + 16, b.length - 16)).digest().copy(b, b.length - 16); return b; }
const got = (b) => { const f = N.facts(b); return f && N.LIST.filter((x) => f[x[3]]).length; };
test('NFS Most Wanted: puesto en la Lista Negra y final', () => { assert.deepEqual([16, 15, 14, 8, 1].map((x) => got(save(x, 1))), [0, 0, 1, 7, 14]); assert.equal(got(save(1, 1 | N.BEATEN)), 15); assert.equal(got(save(9, 1, 0x1c)), 6); assert.deepEqual(N.LIST[0].slice(0, 2), ['r15', 'Derrota a Sonny']); assert.equal(N.LIST.length, 15); });
test('NFS Most Wanted: si la firma no coincide no se interpreta', () => { const b = save(3, 1); b[20000] ^= 1; assert.equal(N.facts(b), null); assert.equal(N.facts(Buffer.alloc(70000)), null); assert.equal(N.facts(Buffer.alloc(10)), null); assert.equal(N.facts(save(40, 1)), null); });
test('NFS Most Wanted: encuentra los perfiles', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nfs-')), sf = path.join(d, 's.json'); assert.equal(N.sync(fs, path, d, sf).filter((x) => x.u).length, 0);
  const p = path.join(d, 'NFS Most Wanted', 'TOBI'); fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'TOBI'), save(13, 1)); assert.deepEqual(N.sync(fs, path, d, sf).filter((x) => x.u).map((x) => x.id), ['r15', 'r14']);
  assert.ok(N.match('Need for Speed: Most Wanted speed.exe')); assert.ok(!N.match('Need for Speed: Underground 2 speed2.exe')); assert.ok(!N.match('Need for Speed Carbon speed.exe'));
});
