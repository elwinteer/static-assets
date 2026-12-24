'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const F = require('../flsave.js'), { stream, xl, KEYS, O } = F._t;
const T = 121, OTHER = 109, team = (t) => (t << 14) >>> 0;
const date = (b, o, y, m, d) => { b.writeUInt16LE(y, o); b[o + 2] = m; b[o + 3] = d; };
function data(opt) {
  const b = Buffer.alloc(0x1000400);
  b.fill(0xff, O.season + 60, O.season + 0x7e4 * 4);
  opt.seasons.forEach((s, k) => { const o = O.season + k * O.seasonStep; b.fill(0, o, o + 0x18); date(b, o, s.y, 8, 1); date(b, o + 4, s.y + 1, 6, 30); b.writeUInt32LE(team(T), o + 8); for (let i = 0; i < 14; i++) { const q = o + 0x18 + i * 12; b.writeUInt16LE(s.won[i] || 0xffff, q + 4); b[q + 6] = s.won[i] ? (s.res || 1) : 0; } });
  b.writeUInt32LE(team(T), O.jobs); date(b, O.jobs + 4, 2026, 8, 1); b.writeUInt32LE(opt.P, O.jobs + 12); b.writeUInt16LE(opt.W, O.jobs + 16);
  opt.m.forEach((m, i) => { const o = O.match + i * O.matchStep; b.writeUInt32LE(i, o); b.writeUInt16LE(m.c, o + 4); date(b, o + 8, m.y || 2027, m.mo || 9, 1 + i % 28); b.writeUInt32LE(team(m.away ? OTHER : T), o + 20); b.writeUInt32LE(team(m.away ? T : OTHER), o + 24); Buffer.from(m.s).copy(b, o + 28); for (let k = 0; k < 34; k++) b.writeUInt32LE(0xffff, o + 36 + k * 16); if (!m.pend) for (const side of [0, 1]) { const q = o + 36 + side * 272; b.writeUInt32LE(5, q); b.writeUInt32LE(1000 + side, q + 4); b[q + 8] = m.s[side * 3] + m.s[side * 3 + 1]; } });
  b.writeUInt32LE(0xffffffff, O.match + opt.m.length * O.matchStep);
  return b;
}
function enc(d, key) {
  const eh = Buffer.alloc(320, 7), h = Buffer.alloc(208); h.writeUInt32LE(d.length, 64); h.write('ML', 144); h.write('SP Football Life 2027', 176);
  const hk = Buffer.from(eh.slice(256)); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) hk[i * 8 + j] ^= key[i * 8 + 7 - j];
  const rk = Buffer.from(eh.slice(0, 64)); for (let i = 0; i < 256; i++) rk[i & 63] ^= eh[64 + i];
  const c = stream(hk, eh); eh.copy(c, 256, 256);
  return Buffer.concat([c, stream(xl(rk, 208), h), stream(xl(rk, 2), d)]);
}
const A = { seasons: [{ y: 2026, won: [0x18, 6, 0x12] }, { y: 2027, won: [7] }], P: 66, W: 45, m: [{ c: 7, away: 1, s: [4, 1, 0, 4, 2, 0] }, { c: 0x69, s: [9, 0, 0, 0, 0, 0] }, { c: 0x12, pend: 1, s: [0, 0, 0, 0, 0, 0] }] };

test('Football Life: descifra con la clave de cada juego y rechaza lo demás', () => {
  const d = data(A);
  for (const k of KEYS) { const r = F.decrypt(enc(d, k)); assert.equal(r.type, 'ML'); assert.ok(r.data.equals(d)); }
  assert.equal(F.decrypt(Buffer.alloc(5000, 3)), null); assert.equal(F.decrypt(Buffer.alloc(3)), null); assert.equal(F.career(Buffer.alloc(100)), null); assert.equal(F.career(Buffer.alloc(0x1000400)), null);
});
test('Football Life: títulos, prórroga, penales y amistosos', () => {
  const f = F.facts(F.career(data(A)));
  assert.deepEqual([f.titles, f.liga, f.copa, f.sec, f.usc, f.tri, f.trih, f.seas, f.P, f.W], [4, 1, 1, 1, 1, 1, 0, 1, 66, 45]);
  assert.deepEqual([f.et, f.pen, f.lluvia, f.hat, f.dif], [1, 0, 11, 6, 1]); /* el 9-0 amistoso no cuenta */
  const p = F.facts(F.career(data({ ...A, m: [{ c: 4, s: [1, 0, 5, 1, 0, 4] }] }))); assert.deepEqual([p.et, p.pen], [0, 1]);
  const q = F.facts(F.career(data({ ...A, seasons: [{ y: 2026, won: [0x12], res: 2 }] }))); assert.equal(q.titles, 0);
});
test('Football Life: liga invicta y 100 puntos solo con la liga terminada', () => {
  const m = Array.from({ length: 38 }, (_, i) => ({ c: 0x12, away: i % 2, s: i % 2 ? [0, 0, 0, 2, 0, 0] : [2, 0, 0, 0, 0, 0] }));
  const S = [{ y: 2026, won: [0x12] }, { y: 2027, won: [0x12] }];
  const f = F.facts(F.career(data({ seasons: S, P: 1, W: 1, m }))); assert.deepEqual([f.inv, f.pts, f.lrow, f.wrow, f.cs, f.gfs], [1, 114, 2, 38, 38, 76]);
  m[37] = { ...m[37], pend: 1 }; const g = F.facts(F.career(data({ seasons: S, P: 1, W: 1, m }))); assert.deepEqual([g.inv, g.pts], [0, 0]);
});
test('Football Life: lo ganado se conserva al cambiar de temporada', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-')), f = path.join(dir, 'ML00000000'), st = path.join(dir, 'st.json'), go = () => { const o = {}; F.sync(fs, path, [dir], st).forEach((a) => { o[a.id] = a; }); return o; };
  assert.equal(F.sync(fs, path, [dir], st), null);
  fs.writeFileSync(f, enc(data(A), KEYS[0])); let r = go(); assert.deepEqual([r.et.u, r.et.t, r.pen.u], [1, 0, 0]);
  fs.writeFileSync(f, enc(data({ ...A, m: [{ c: 4, s: [1, 0, 5, 1, 0, 4] }] }), KEYS[0])); fs.utimesSync(f, 1900000000, 1900000000); r = go();
  assert.deepEqual([r.et.u, r.pen.u, r.pen.t], [1, 1, 1900000000]);
  fs.writeFileSync(f, 'a medio guardar'); r = go(); assert.equal(r.pen.u, 1);
  assert.equal(new Set(F.LIST.map((x) => x[0])).size, F.LIST.length); F.LIST.forEach((x) => assert.ok(fs.existsSync(path.join(__dirname, '..', 'img', 'fl', require('../flsave.js').icon(x)))));
});
test('Football Life: busca en todas las ediciones, también futuras', () => {
  const doc = fs.mkdtempSync(path.join(os.tmpdir(), 'fld-')), fl = path.join(doc, 'SPGAME', 'Football Life'), kn = path.join(doc, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE');
  for (const d of [path.join(fl, '2027', 'save'), path.join(fl, '2028', 'save'), path.join(kn, '2026', 'save')]) fs.mkdirSync(d, { recursive: true });
  for (const n of ['SP Football Life FL_2027.exe', 'x FL_2028.exe', 'SP Football Life 2026 FL_2026.exe']) assert.equal(F.saveDirs(fs, path, doc, n).length, 3, n);
  assert.equal(F.saveDirs(fs, path, doc, 'eFootball PES 2021 PES2021.exe').length, 1);
});
test('Football Life: totales de carrera que sobreviven al cambio de temporada', () => {
  const S = [{ y: 2026, won: [0x12] }, { y: 2027, won: [0x12, 0x18] }, { y: 2028, won: [] }], m = (y) => [{ c: 0x12, y, s: [6, 0, 0, 0, 0, 0] }, { c: 0x12, y, s: [2, 0, 0, 1, 0, 0] }];
  let a = F.tally(F.career(data({ seasons: S.slice(0, 2), P: 60, W: 1, m: m(2027) }))); assert.deepEqual(Object.values(a.s), [[8, 1, 1, 0, 1, 0, 0, 0, { 1000: 8 }, [109], 0]]);
  a = F.tally(F.career(data({ seasons: S.slice(0, 2), P: 60, W: 1, m: m(2027) })), a); /* releer no duplica */
  const c = F.career(data({ seasons: S, P: 62, W: 1, m: m(2028) })), b = F.tally(c, a), f = F.facts(c, b); assert.deepEqual([f.gT, f.hT, f.cT, f.mT, f.fid, f.dist, f.lrow, f.sr], [16, 2, 2, 2, 2, 2, 2, 2]);
  assert.equal(F.facts(c, F.tally(F.career(data({ seasons: S.slice(0, 1), P: 3, W: 1, m: [] })), b)).gT, 0); /* carrera nueva en el mismo lugar */
});
test('Football Life: rivales, goleadores, visitante y países', () => {
  const S = [{ y: 2026, won: [0x50, 0x1e] }, { y: 2027, won: [0x13] }], w = [1, 0, 0, 0, 0, 0], v = [0, 0, 0, 2, 0, 0];
  const f = F.facts(F.career(data({ seasons: S, P: 9, W: 9, m: [{ c: 0x13, s: w }, { c: 4, away: 1, s: v }, { c: 0x13, s: [0, 0, 0, 5, 0, 0] }, { c: 0x13, s: [4, 0, 0, 0, 0, 0] }, { c: 0x13, s: [0, 0, 0, 0, 0, 0] }] })));
  assert.deepEqual([f.uno, f.aT, f.iT, f.opp, f.ido, f.prow, f.lev, f.cero, f.olv, f.esp, f.eng, f.arg, f.segl, f.tsc, f.ret], [1, 1, 1, 1, 5, 1, 1, 1, 5, 1, 0, 1, 1, 3, 0]);
  const g = F.facts(F.career(data({ seasons: S, P: 9, W: 9, m: [w, w, w, [0, 0, 0, 1, 0, 0], w].map((s) => ({ c: 0x13, s })) }))); assert.deepEqual([g.prow, g.grow, g.hrow, g.ido, g.uno], [3, 3, 3, 4, 4]);
});
require('node:test')('Football Life y PES 2021 sí; los otros PES no', () => {
  const a = require('node:assert/strict'), { is } = require('../flsave.js');
  for (const n of ['SP Football Life FL_2027.exe', 'Football Life 2026 FL_2026.exe', 'eFootball PES 2021 SEASON UPDATE PES2021.exe', 'Juego PES2021.exe', 'Pro Evolution Soccer 2021 x.exe']) a.equal(is(n), true, n);
  for (const n of ['Pro Evolution Soccer 2015 PES2015.exe', 'Pro Evolution Soccer 2006 PES6.exe', 'Pro Evolution Soccer 2013: PS2 ', 'PES 2017 PES2017.exe', 'eFootball PES 2020 PES2020.exe', 'FIFA 17 FIFA17.exe']) a.equal(is(n), false, n);
});
