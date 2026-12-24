'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const F = require('../fifasave.js');
/* arma una base "DB" como la del juego: campos enteros de 32 bits */
function db(tabs) {
  const names = Object.keys(tabs), bodies = names.map((n) => {
    const { f, r } = tabs[n], h = Buffer.alloc(36 + f.length * 16), rs = f.length * 4; h.writeUInt32LE(rs, 4); h.writeUInt16LE(r.length, 16); h.writeUInt16LE(r.length, 18); h[24] = f.length;
    f.forEach(([c], i) => { const o = 36 + i * 16; h.writeUInt32LE(3, o); h.writeUInt32LE(i * 32, o + 4); h.write(c, o + 8, 'latin1'); h.writeUInt32LE(32, o + 12); });
    return Buffer.concat([h, ...r.map((x) => { const b = Buffer.alloc(rs); f.forEach(([, k, min], i) => b.writeUInt32LE((x[k] || 0) - (min || 0), i * 4)); return b; })]);
  });
  const hd = Buffer.alloc(24 + names.length * 8 + 4); Buffer.from([0x44, 0x42, 0, 8]).copy(hd); hd.writeUInt32LE(names.length, 16);
  let off = 0; names.forEach((n, i) => { hd.write(n, 24 + i * 8, 'latin1'); hd.writeUInt32LE(off, 28 + i * 8); off += bodies[i].length; });
  return Buffer.concat([hd, ...bodies]);
}
const HF = [['vojK', 's'], ['mCXg', 'team'], ['aQrQ', 'lg'], ['NJUU', 'P'], ['zjtP', 'W'], ['EBvI', 'D'], ['cxMK', 'L'], ['EwYk', 'gf'], ['IoBz', 'ga'], ['npBO', 'liga'], ['uQOP', 'copa'], ['jpwC', 'cont'], ['XBwS', 'buy', -1], ['tyaM', 'sell', -1]];
function save(o) {
  return Buffer.concat([Buffer.from('SaveType_Career\0'), Buffer.alloc(120000, 1), db({
    mPrV: { f: [['Hwev', 'type', -1], ['CXJt', 'seas'], ['daeI', 'nat', -1]], r: [{ type: o.type === undefined ? 1 : o.type, seas: o.seas, nat: o.nat === undefined ? -1 : o.nat }] }, zgrE: { f: HF, r: o.H },
    NgwF: { f: [['vojK', 's'], ['OvfW', 'c'], ['SDel', 'won']], r: o.C || [] }, ShPa: { f: [['vojK', 's'], ['OvfW', 'c']], r: o.A || [] },
    biWl: { f: [['dpNU', 'gf'], ['NtPP', 'ga'], ['RNQE', 'dt', 20080101], ['CcXR', 'lu'], ['OmXJ', 'lo'], ['cFQO', 'ld', 20080101], ['UFeS', 'earn'], ['cmGX', 'wage']], r: [{ dt: 20080101, ld: 20080101, ...o.big }] }, TtHG: { f: [['Xxmh', 'r', -1], ['Amxm', 'm', -1], ['HBfc', 'd', 0]], r: o.R || [] } }),
  db({ onMQ: { f: [['aQrQ', 'id', 1], ['paPI', 'lv', 1]], r: [{ id: 13, lv: 1 }, { id: 14, lv: 2 }] } })]);
}
const fx = (o) => F.facts(F.career(save(o)));

test('FIFA 16: descarta lo que no es carrera de técnico', () => {
  assert.equal(F.career(Buffer.alloc(200000)), null); assert.equal(F.career(Buffer.alloc(3)), null);
  assert.equal(F.career(save({ seas: 1, type: 2, H: [] })), null); assert.ok(F.career(save({ seas: 1, H: [] })));
});
test('FIFA 16: el torneo de pretemporada no cuenta como copa nacional', () => {
  const H = [{ s: 1, team: 5, lg: 13, P: 22, W: 16, D: 6, gf: 42, ga: 14, copa: 1, buy: 8e7, sell: 46e6 }];
  const a = fx({ seas: 1, H, C: [{ s: 1, c: 483 }, { s: 1, c: 546 }], A: [{ s: 1, c: 99 }], big: { gf: 4, ga: 0, dt: 20250830 }, R: [{ r: 9, m: 90 }] });
  assert.deepEqual([a.men, a.copa, a.titles, a.ini, a.dif, a.rate, a.buy, a.seas, a.inv], [1, 0, 0, 22, 4, 9, 8e7, 0, 0]);
  const b = fx({ seas: 2, H: [{ ...H[0], copa: 2, liga: 1, cont: 1, P: 55 }], C: [{ s: 1, c: 483, won: 1 }] });
  assert.deepEqual([b.men, b.copa, b.titles, b.dbl, b.tri, b.inv, b.seas], [1, 1, 3, 1, 1, 1, 1]);
});
test('FIFA 16: ascenso, bicampeonato y cambio de club', () => {
  const a = fx({ seas: 4, nat: 1335, H: [{ s: 1, team: 9, lg: 14, P: 50, L: 9 }, { s: 2, team: 9, lg: 13, P: 50, L: 3, liga: 1 }, { s: 3, team: 9, lg: 13, P: 50, L: 3, liga: 1 }] });
  assert.deepEqual([a.up, a.lrow, a.clubs, a.nat, a.seas, a.inv, a.P], [1, 2, 1, 1, 3, 0, 150]);
  const b = fx({ seas: 3, H: [{ s: 1, team: 9, lg: 14, P: 50, liga: 1 }, { s: 2, team: 8, lg: 13, P: 50 }, { s: 3, team: 8, lg: 13, P: 5, liga: 1 }] });
  assert.deepEqual([b.up, b.lrow, b.clubs, b.paises], [0, 1, 2, 2]);
});
test('FIFA 16: guarda lo ganado aunque se borre la carrera', () => {
  const doc = fs.mkdtempSync(path.join(os.tmpdir(), 'f16-')), d = path.join(doc, 'FIFA 16', '0', 'FIFA16', 'abc'), st = path.join(doc, 'st.json'), go = () => { const o = {}; F.sync(fs, path, doc, st).forEach((a) => { o[a.id] = a; }); return o; };
  assert.equal(F.sync(fs, path, doc, st), null); fs.mkdirSync(d, { recursive: true });
  const w = (o) => fs.writeFileSync(path.join(d, 'DATA'), Buffer.concat([save(o), Buffer.alloc(1e6)]));
  w({ seas: 1, H: [{ s: 1, team: 5, lg: 13, P: 1, W: 1 }] }); let r = go(); assert.deepEqual([r.w1.u, r.w1.t, r.liga.u], [1, 0, 0]);
  w({ seas: 2, H: [{ s: 1, team: 5, lg: 13, P: 60, W: 30, L: 2, liga: 1 }] }); fs.utimesSync(path.join(d, 'DATA'), 1900000000, 1900000000); r = go(); assert.deepEqual([r.liga.u, r.liga.t, r.w50.pr], [1, 1900000000, 60]);
  fs.rmSync(d, { recursive: true }); r = go(); assert.deepEqual([r.liga.u, r.w50.pr], [1, 0]);
  assert.equal(new Set(F.LIST.map((x) => x[0])).size, F.LIST.length); F.LIST.forEach((x) => assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', 'fl', require('../flsave.js').icon(x)))));
});
test('FIFA 16: metas largas', () => {
  const h = (s, team, lg, o) => ({ s, team, lg, P: 50, W: 41, D: 9, gf: 120, ga: 25, liga: 1, ...o });
  const a = fx({ seas: 4, H: [h(1, 5, 13), h(2, 5, 13, { L: 2 }), h(3, 7, 353, { copa: 2, cont: 1 }), h(4, 7, 353, { P: 10, liga: 0 })], C: [{ s: 3, c: 1, won: 1 }, { s: 3, c: 2, won: 1 }] });
  assert.deepEqual([a.gT, a.fid, a.best, a.sr, a.tcl, a.lcl, a.nac2, a.arg, a.def, a.few, a.pct, a.zero, a.big, a.titles], [480, 2, 4, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 6]);
});
test('FIFA 16: clubes, países, sueldo y valoraciones', () => {
  const h = (s, team, lg, o) => ({ s, team, lg, P: 60, W: 45, D: 9, L: 6, gf: 160, ga: 50, ...o }), Q = Array.from({ length: 6 }, () => ({ r: 9, m: 90 }));
  const a = fx({ seas: 6, H: [h(1, 9, 14), h(2, 9, 13), h(3, 9, 13, { liga: 1 }), h(4, 5, 53, { liga: 1 }), h(5, 9, 14)], R: Q, big: { dt: 20250830, gf: 3, lu: 0, lo: 5, ld: 20250901, earn: 6e6, wage: 1e5 } });
  assert.deepEqual([a.eng, a.esp, a.ita, a.upl, a.up2, a.ret, a.psc, a.tsc, a.wr, a.avg, a.dg, a.r9n, a.r8d, a.olv, a.earn, a.wage], [1, 1, 0, 1, 1, 1, 240, 1, 1, 1, 110, 6, 6, 5, 6e6, 1e5]);
});
