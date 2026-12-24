'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), J = require('../journeysave.js');
function save(o) {
  const V = Object.assign({ StoryCurrentCheckpoint: 0, FACupFinalsOppTeam: -1, GrandfatherGoals: 20 }, o); for (let i = 0; Object.keys(V).length < 150; i++) V['X_' + i] = 0;
  const L = Object.entries(V), n = Buffer.alloc(4); n.writeUInt32LE(L.length);
  return Buffer.concat([Buffer.from('FBCHUNKS\x01\0SaveType_Story1\0strydk\0\0\0\0\0', 'latin1'), Buffer.alloc(1000), Buffer.from('strydk\0', 'latin1'), n, ...L.map(([k, v]) => { const d = Buffer.alloc(8); d.writeDoubleLE(v); return Buffer.concat([Buffer.from(k + '\0', 'latin1'), d]); }), Buffer.from('trnsys\0')]);
}
const on = (o) => { const F = J.facts(save(o)); return J.LIST.filter((x) => F[x[3]] >= x[4]).map((x) => x[0]); };
test('FIFA 17: descarta otros archivos y una historia nueva no desbloquea nada', () => { assert.equal(J.facts(Buffer.alloc(5000)), null); assert.equal(J.facts(Buffer.from('FBCHUNKS SaveType_Career' + 'x'.repeat(2000))), null); assert.deepEqual(on({}), []); });
test('FIFA 17: avance de la historia', () => {
  assert.deepEqual(on({ HeroAcademyRank: 1 }), []); assert.deepEqual(on({ HeroAcademyRank: 1, HeroParentTeamId: 95 }), ['club', 'top']);
  assert.deepEqual(on({ HeroLoanTeamId: 13, HeroOnLoan: 1, '2_SC_2050': 1 }), ['cedido']); assert.deepEqual(on({ '3_SC_0100': 1 }), ['vuelta']);
  assert.deepEqual(on({ FanFollowship: 49999, HeroTransferValue: 8e6 }), ['valor']); assert.deepEqual(on({ HeroPlayerTotalGoalsInEPL: 20 }), []); assert.deepEqual(on({ HeroPlayerTotalGoalsInEPL: 21 }), ['abuelo']);
  assert.deepEqual(on({ '3_SC_2500': 1, WonFACup: 1, FACupFinalsOppTeam: 5 }), ['vuelta', 'final', 'copa', 'fin']);
});
test('FIFA 17: archivos, nombre e íconos', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'j17-')), s = path.join(d, 'FIFA 17', 'settings');
  try { fs.mkdirSync(s, { recursive: true }); for (const f of ['Story120261023025516A', 'Settings2026', 'Career2026']) fs.writeFileSync(path.join(s, f), save({ BGMDebut: 1 })); assert.equal(J.files(fs, path, d).length, 1); assert.deepEqual(J.sync(fs, path, d, path.join(d, 'x.json')).filter((a) => a.u).map((a) => a.id), ['debut']); } finally { fs.rmSync(d, { recursive: true, force: true }); }
  assert.ok(J.match('FIFA 17 FIFA17.exe') && !J.match('FIFA 16') && !J.match('FIFA 18'));
  for (const x of J.LIST) assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', 'f17', J.icon(x))), x[0]);
});
