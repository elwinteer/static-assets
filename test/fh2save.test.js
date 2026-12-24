const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), F = require('../fh2save.js');
const DB = Buffer.concat([Buffer.from('ssmc\0\0\0\0', 'latin1'), zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname, 'fh2-mini.b64'), 'utf8'), 'base64'))]);
const u = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, nd = (n, t, v) => Buffer.concat([u(n.length), Buffer.from(n), Buffer.from([32, 0, 0, 0, 0]), u(t), v]);
const PR = (xp) => Buffer.concat([Buffer.from('ssmc'), u(0), u(1), nd('Main', 15, Buffer.concat([u(2), nd('Nombre', 12, Buffer.concat([u(2), Buffer.alloc(4)])), nd('XP', 3, u(xp))]))]);
const ST = '<ObjectDictionary><Object Id="CareerState" Type="CareerState"><Property Name="WonFirstFinal" Value="false"/></Object><Object Id="iestate" Type="IESaveState"><Property Name="IntroducedFestival" Value="true"/></Object><Object Id="discount_board_xp_a_001" Type="DiscountBoardSaveState"><Property Name="State" Value="Collected"/></Object><Object Id="island_discount_board_upgrades_001" Type="DiscountBoardSaveState"><Property Name="State" Value="Collected"/></Object></ObjectDictionary>';
test('Forza Horizon 2: datos de la partida', () => {
  const x = F.facts({ PlayerDatabase: DB, ProfileData: PR(210000), SaveState: Buffer.from(ST) });
  assert.deepEqual([x.camps, x.campsG, x.campeon, x.tren, x.lista, x.listaI, x.fotos, x.autos, x.compra, x.xp, x.vFestival, x.vNice, x.carteles, x.cartelesI, x.lluvia], [30, 15, 0, 1, 2, 1, 7, 3, 1, 210000, 1, 0, 1, 1, 1]);
  assert.equal(F.sqlite(DB.slice(8))('Career_EventResults').length, 404); assert.equal(F.sqlite(DB.slice(8))('Career_Garage')[1].Nota.length, 5000);
});
test('Forza Horizon 2: usa la última partida completa y suma Storm Island si está instalada', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fh2-')), R = path.join(d, 'data', 'titles', '1A96545B', 'saves', 'player-1', 'User_9000', 'revisions'), sf = path.join(d, 's.json');
  const put = (n, xp, mal) => { const p = path.join(R, n.padStart(16, '0')), f = { PlayerDatabase: DB, ProfileData: PR(xp), SaveState: Buffer.from(ST) }; fs.mkdirSync(path.join(p, 'data'), { recursive: true }); let c = 'Azimuth complete save revision v2\nblobs 3\n'; for (const k in f) { fs.writeFileSync(path.join(p, 'data', k), f[k]); c += (mal ? '0'.repeat(64) : crypto.createHash('sha256').update(f[k]).digest('hex')) + ' ' + f[k].length + ' ' + k + '\n'; } fs.writeFileSync(path.join(p, 'commit'), c); };
  try {
    fs.mkdirSync(path.join(d, 'data'), { recursive: true }); assert.equal(F.sync(fs, path, d, sf).length, 35);
    fs.writeFileSync(path.join(d, 'data', 'azimuth.ini'), '\ufeffcontent=D:\\StormIsland_1.0', 'utf16le'); put('1a', 1000);
    let l = F.sync(fs, path, d, sf); assert.equal(l.length, 48); const on = (id) => l.find((a) => a.id === id).u; assert.deepEqual([on('festival'), on('c25'), on('pVer'), on('iL1'), on('nice')], [1, 1, 0, 1, 0]);
    put('1b', 300000, true); fs.utimesSync(path.join(R, '000000000000001b', 'commit'), 2e9, 2e9); l = F.sync(fs, path, d, sf); assert.deepEqual([on('pVer'), on('c25')], [0, 1]);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test('Forza Horizon 2: listas y programa', () => {
  assert.ok(F.match('Forza Horizon 2 azimuth.exe')); assert.ok(!F.match('Forza Horizon 5 x.exe')); assert.equal(F.TYPES.length, 28);
  const ids = [...F.LIST, ...F.ISLAND].map((x) => x[0]); assert.equal(new Set(ids).size, 48);
});
