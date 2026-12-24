const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), M = require('../mc3save.js'), W = require('../wolfsave.js');
/* partida armada a mano con la misma estructura que la del juego */
function save({ flags = [], co = 0, tags = [], done = [] }) {
  const u = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b; }, h = Buffer.alloc(300); h.write('MHS\0', 0, 'latin1'); h.write('XJ97', 40, 'latin1');
  const fl = Buffer.alloc(40); flags.forEach((k) => { fl[M.R[k]] = 1; }); const t = Buffer.alloc(48); t[0] = co;
  const T = [['LOCc', 0, 0]].concat(tags).map(([k, ix, v, f]) => { const b = Buffer.alloc(12); b.write(k, 0, 'latin1'); b.writeUInt16LE(ix, 4); b[6] = f ? 0 : 1; if (f) b.writeFloatLE(v, 8); else b.writeUInt32LE(v, 8); return b; });
  return Buffer.concat([h, u(40), fl, t, u(T.length), ...T, Buffer.alloc(54), u(done.length), Buffer.from(done.map((x) => x.split('.').join('\0') + '\0').join(''), 'latin1'), Buffer.alloc(40)]);
}
const got = (o) => { const f = M.facts(save(o)); return M.LIST.filter((x) => (f[x[3]] || 0) >= x[4]).map((x) => x[0]); };
test('Midnight Club 3: lista completa y sin repetidos', () => { assert.equal(M.LIST.length, 120); for (const i of [0, 1, 5]) assert.equal(new Set(M.LIST.map((x) => x[i])).size, 120); const F = M.facts(save({ done: ['Movie.CareerIntro'] })); for (const x of M.LIST) assert.ok(x[3] in F, x[0]); });
test('Midnight Club 3: rivales, torneos, clubes y estadísticas', () => {
  assert.deepEqual(got({ done: ['Movie.CareerIntro'] }), []);
  const a = got({ flags: ['vanessa', 'roy2', 'cheng'], co: 105, tags: [['NIWk', 0, 9], ['STvg', 0, 251.5, 1], ['TAsg', 0, 3.9, 1], ['LOCg', 0, 24], ['GA%k', 0, 25.4, 1], ['EC$k', 0, 6e5], ['QS%k', 0, 23], ['QS%k', 4, 20], ['IT:r', 62, 0]], done: ['Movie.CareerIntro', 'Tournament.SDBalboa', 'TokyoTournament.TKDClass1', 'Movie.SQChopperEnd'] });
  for (const k of ['rito', 'vanessa', 'roy2', 'polAtl', 'tBalboa', 'kImp', 'd105', 'd50', 'vel', 'l24', 'p25', 'm2', 'usr3', 'arcc3', 'autox', 'coa15', 'mot8']) assert.ok(a.includes(k), k);
  for (const k of ['vanessa2', 'camp', 'aire', 'l36', 'p50', 'm3', 'usr6', 'arcc5', 'd115', 'motT', 'kGin']) assert.ok(!a.includes(k), k);
});
test('Midnight Club 3: usa la partida más nueva y descarta archivos ajenos o cortados', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mc3-')), A = path.join(d, 'SaveData', 'MC', 'UserData', 'AA'), B = path.join(d, 'SaveData', 'MC', 'VIP', 'UserData', 'AA'), sf = path.join(d, 's.json');
  assert.equal(M.sync(fs, path, d, sf).filter((x) => x.u).length, 0);
  for (const x of [A, B]) fs.mkdirSync(x, { recursive: true }); const f = path.join(A, 'ts.mc3Remix'), g = path.join(B, 'ts.mc3Remix');
  fs.writeFileSync(f, save({ flags: ['vanessa'], done: ['Movie.CareerIntro'] })); fs.writeFileSync(g, save({ done: ['Movie.CareerIntro'] })); fs.writeFileSync(path.join(B, 'ts.mc3Remix.vip3'), 'x'); fs.utimesSync(g, 1e9, 1e9);
  const l = M.sync(fs, path, d, sf, { next: '123' }); assert.deepEqual(l.filter((x) => x.u).map((x) => x.id), ['vanessa']); assert.match(l.find((x) => x.id === 'vanessa').ic, /Badge\/123\.png$/); assert.equal(l[0].ic, '@');
  assert.equal(M.facts(Buffer.from('nada')), null); const s = save({ done: ['Movie.CareerIntro'], tags: [['NIWk', 0, 3]] }); for (let i = 0; i < s.length; i += 7) assert.doesNotThrow(() => M.facts(s.slice(0, i)));
  assert.ok(M.match('Midnight Club 3 Midnight Club 3 DUB Edition Remix.exe')); assert.ok(!M.match('Midnight Club 3 DUB Edition Remix pcsx2-qt.exe')); assert.ok(!M.match('Midnight Club 2 mc2.exe'));
});
test('The Wolf Among Us: 35 logros oficiales, ninguno por ganado sin confirmar', () => {
  const l = W.list({ sisters: 'https://x/y.jpg' }); assert.equal(l.length, 35); for (const i of [0, 1, 3]) assert.equal(new Set(W.LIST.map((x) => x[i])).size, 35); assert.ok(l.every((x) => !x.u)); assert.equal(l.find((x) => x.id === 'e2c3').ic, 'https://x/y.jpg');
  assert.ok(W.match('The Wolf Among Us Fables.exe')); assert.ok(!W.match('The Wolf Among Us Remastered Wolf.exe'));
});
