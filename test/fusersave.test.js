const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), F = require('../fusersave.js');
/* arma una partida mínima con el mismo formato que la real */
const i = (n) => { const b = Buffer.alloc(4); b.writeInt32LE(n); return b; }, s = (t) => Buffer.concat([i(t.length + 1), Buffer.from(t + '\0', 'latin1')]), J = (...a) => Buffer.concat(a);
const tag = (n, t, ex, v) => J(s(n), s(t), i(v.length), i(0), ex, Buffer.from([0]), v), fin = s('None');
const st = (n, ...p) => tag(n, 'StructProperty', J(s('X'), Buffer.alloc(16)), J(...p, fin));
const bool = (n) => J(s(n), s('BoolProperty'), i(0), i(0), Buffer.from([1, 0])), byte = (n, v) => tag(n, 'ByteProperty', s('None'), Buffer.from([v]));
const fl = (n, v) => { const b = Buffer.alloc(4); b.writeFloatLE(v); return tag(n, 'FloatProperty', Buffer.alloc(0), b); }, en = (n, v) => tag(n, 'EnumProperty', s('E'), s(v));
const map = (n, l) => tag(n, 'MapProperty', J(s('NameProperty'), s('StructProperty')), J(i(0), i(l.length), ...l.flatMap(([k, ...p]) => [s(k), ...p, fin])));
const mk = (ach, mis, ins) => J(Buffer.from('basura'), st('_profile'), st('_achievementSaveData', ...ach), map('_missionSaveData', mis.map(([k, e]) => [k, fl('MaxStars', e), bool('IsComplete')])), map('_instrumentUnlockProgression', ins.map(([k, c]) => [k, en('unlockCategory', 'EUnlockCategory::' + c), en('unlockState', 'EUnlockState::Unlocked')])), fin, i(0));
test('FUSER: contadores, actos y desbloqueos', () => {
  const x = F.facts(mk([bool('HasCalibrated'), byte('PerfectTimedSolos', 100), byte('Transitions', 40)], [['M_0010', 5], ['m_0090', 3.5], ['m_0800', 5]], [['a', 'EventReward'], ['b', 'ProgressionReward']]));
  assert.deepEqual([x.calib, x.caja, x.solos, x.trans, x.cinco, x.esc1, x.esc2, x.ins, x.insT, x.intro], [1, 0, 100, 40, 1, 1, 0, 1, 1, 0]);
  assert.equal(F.facts(Buffer.alloc(200)), null); assert.equal(F.facts(Buffer.from('\x09\0\0\0_profile\0\xff\xff', 'latin1')), null);
});
test('FUSER: lista sin partida, desbloqueo e íconos', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fus-')), sf = path.join(d, 'st.json');
  try {
    let l = F.sync(fs, path, d, sf); assert.equal(l.length, 35); assert.equal(l.filter((a) => a.u).length, 0);
    const p = path.join(d, 'Fuser', 'Epic', 'abc'); fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'FuserSave.sav'), mk([bool('HasCalibrated')], [], []));
    l = F.sync(fs, path, d, sf, { [F.norm('Synergize!')]: 'https://x/y.jpg' }); assert.deepEqual(l.filter((a) => a.u).map((a) => [a.id, a.ic, a.fb]), [['calib', 'https://x/y.jpg', '@']]); assert.equal(l[1].ic, '@');
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test('FUSER: reconoce el programa y no repite ids', () => {
  assert.ok(F.match('Fuser FuserEOS.exe')); assert.ok(!F.match('Fuser otra.exe')); assert.equal(new Set(F.LIST.map((x) => x[0])).size, 35);
});
