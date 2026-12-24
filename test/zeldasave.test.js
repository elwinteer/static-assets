'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const Z = require('../zeldasave.js');
/* arma una partida: cabecera de 32 bytes y pares (hash, valor); lo que no se indica queda en 0 */
function save(set) {
  const V = new Map([[Z.H.spider, 0], [Z.G.bosque, 0]]); for (const [h, v] of set || []) V.set(h, v);
  let i = 1; while (V.size < 600) V.set(i++, 0);
  const b = Buffer.alloc(0x20 + V.size * 8 + 64); b.writeUInt32LE(0x01020304, 0); b.writeUInt32LE(0x20 + V.size * 8, 8);
  let o = 0x20; for (const [h, v] of V) { b.writeUInt32LE(h, o); b.writeInt32LE(v | 0, o + 4); o += 8; } return b;
}
const g = (x) => [Z.got(x), 1];
test('Zelda OoT: descarta lo que no es una partida y no regala logros', () => {
  assert.equal(Z.facts(Buffer.alloc(10)), null); assert.equal(Z.facts(Buffer.alloc(9000)), null);
  const F = Z.facts(save()); assert.deepEqual(Z.LIST.filter((x) => F[x[3]] >= x[4]), []);
});
test('Zelda OoT: el hash coincide con el del juego', () => { assert.equal(Z.mm3('IsGet.Item_Hookshot'), 4288212312); assert.equal(Z.DONE, 1275749364); });
test('Zelda OoT: objetos, mejoras, corazones y valores vacíos (-1)', () => {
  const F = Z.facts(save([g('Item_Stone_Fire'), g('Item_Quiver_Medium'), g('Item_BombBag_Large'), [Z.H.spider, 34], [Z.H.life[0], 10], [Z.H.life[1], 48], [Z.H.bottles[0], 1], [Z.H.bottles[1], -1], [Z.H.epona, Z.DONE], [Z.H.ganon, 398436934], g('Item_Melody_SunSong')]));
  assert.deepEqual([F.fuego, F.aljaba, F.bombas, F.aranas, F.corazones, F.botellas, F.epona, F.ganon, F.canciones], [1, 1, 2, 34, 12, 1, 1, 0, 1]);
});
test('Zelda OoT: una partida completa desbloquea todo', () => {
  const all = Object.values(Z.G).map((h) => [h, 1]).concat(['NutBag', 'StickBag', 'Quiver', 'BulletBag', 'BombBag'].map((x) => g('Item_' + x + '_Large')), ['ZeldaLullaby', 'EponaSong', 'SariaSong', 'SunSong', 'TimeSong', 'StormSong', 'ForestMinuet', 'FireBolero', 'WaterSerenade', 'ShadowNocturne', 'SpiritRequiem', 'LightPrelude'].map((x) => g('Item_Melody_' + x)),
    [[Z.H.spider, 100], [Z.H.poe, 10], [Z.H.life[1], 80], [Z.H.epona, Z.DONE], [Z.H.masks, Z.DONE], [Z.H.ganon, Z.DONE], [Z.ev('Dm_HrlCastle_0020'), 1], [Z.ev('HyruleCastle_FoundBySecurity'), 1]], Z.H.bottles.slice(0, 4).map((h) => [h, 1]));
  const F = Z.facts(save(all)); assert.deepEqual(Z.LIST.filter((x) => !(F[x[3]] >= x[4])).map((x) => x[0]), []);
});
test('Zelda OoT: ranuras, íconos y respaldo', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'zel-')), p = path.join(d, 'user', 'save', 'abc', 'slot_00');
  try {
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'progress.sav'), save([g('Item_ZeldaLetter')]));
    const l = Z.sync(fs, path, d, path.join(d, 's.json'), { [Z.norm('A Royal Autograph')]: '158120' }), a = l.find((x) => x.id === 'zelda');
    assert.deepEqual([a.u, a.ic, a.fb], [1, 'https://media.retroachievements.org/Badge/158120.png', 'img/zelda/carta.svg']); assert.equal(l.filter((x) => x.u).length, 1);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
  assert.ok(Z.match('Zelda hookshot.exe') && !Z.match('Zelda Ocarina of Time retroarch.exe'));
  for (const x of Z.LIST) assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', 'zelda', Z.icon(x))), x[0]);
  for (const k of [0, 1, 6]) assert.equal(new Set(Z.LIST.map((x) => x[k])).size, Z.LIST.length);
});
