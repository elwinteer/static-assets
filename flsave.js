'use strict';
/* Lee (nunca escribe) las partidas de Football Life / PES 2021. El archivo va cifrado con un flujo basado en
   Mersenne Twister; el algoritmo y la clave salen de pesXdecrypter (dominio público, the4chancup). */
const KEYS = ['cef798b8718231b5325dfbc7301ba4adf84fd4d85c4b0e6b4f3eac61f22815c90c43105597c13f00d3674f3b63731f9d28e479b733331366b87109925e902c05', /* Football Life 2027, publicada por SmokePatch */
  '9061d866437724f892bab87121c76063f0919a7ded4780de51f5ddd108fe3284f5099200b23e889feb244305587600229bfeecf6500029d3427550b9ecd2f675' /* PES 2021 y Football Life 2026 */].map((x) => Buffer.from(x, 'hex'));
function mt(key) {
  const N = 624, m = new Uint32Array(N); let i, j, k;
  m[0] = 19650218; for (i = 1; i < N; i++) m[i] = Math.imul(1812433253, m[i - 1] ^ (m[i - 1] >>> 30)) + i;
  i = 1; j = 0;
  for (k = N; k; k--) { m[i] = (m[i] ^ Math.imul(m[i - 1] ^ (m[i - 1] >>> 30), 1664525)) + key[j] + j; i++; j++; if (i >= N) { m[0] = m[N - 1]; i = 1; } if (j >= key.length) j = 0; }
  for (k = N - 1; k; k--) { m[i] = (m[i] ^ Math.imul(m[i - 1] ^ (m[i - 1] >>> 30), 1566083941)) - i; i++; if (i >= N) { m[0] = m[N - 1]; i = 1; } }
  m[0] = 0x80000000;
  let p = N;
  return () => {
    if (p >= N) {
      for (let q = 0; q < N; q++) { const y = (m[q] & 0x80000000) | (m[(q + 1) % N] & 0x7fffffff); m[q] = m[(q + 397) % N] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0); }
      p = 0;
    }
    let y = m[p++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18; return y | 0;
  };
}
function stream(key, inp) {
  const kw = new Uint32Array(16); for (let i = 0; i < 16; i++) kw[i] = key.readUInt32LE(i * 4);
  const r = mt(kw), len = inp.length, n = len >>> 2, pad = Buffer.alloc((len + 3) & ~3); inp.copy(pad);
  const w = new Int32Array(pad.buffer, pad.byteOffset, pad.length >>> 2);
  let a = r(), b = r(), c = r(), d = r();
  for (let i = 0; i < n; i++) { const e = r(); w[i] ^= e ^ d ^ c ^ b ^ a; a = (b >>> 15) | (b << 17); b = (c << 11) | (c >>> 21); c = (d << 7) | (d >>> 25); d = (e >>> 13) | (e << 19); }
  if (len & 3) w[n] ^= r() ^ d ^ c ^ b ^ a;
  return pad.slice(0, len);
}
const xl = (k, v) => { const o = Buffer.from(k); for (let i = 0; i < 64; i += 8) o.writeUInt32LE((o.readUInt32LE(i) ^ v) >>> 0, i); return o; };
function decrypt(buf) { for (const k of KEYS) { const r = tryKey(buf, k); if (r) return r; } return null; }
function tryKey(buf, KEY) {
  const HS = 64 + 16 + 64 + 64;
  if (!buf || buf.length < 320 + HS) return null;
  const hk = Buffer.from(buf.slice(256, 320));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) hk[i * 8 + j] ^= KEY[i * 8 + 7 - j];
  const eh = stream(hk, buf.slice(0, 320)); buf.copy(eh, 256, 256, 320);
  const rk = Buffer.from(eh.slice(0, 64)); for (let i = 0; i < 256; i++) rk[i & 63] ^= eh[64 + i];
  let o = 320; const h = stream(xl(rk, HS), buf.slice(o, o + HS)); o += HS;
  const dataSize = h.readUInt32LE(64), logo = h.readUInt32LE(68), desc = h.readUInt32LE(72), ser = h.readUInt32LE(76) * 2;
  if (o + dataSize + logo + desc + ser !== buf.length) return null;
  const str = (a, b) => h.slice(a, b).toString('latin1').replace(/\0.*$/s, '');
  const description = stream(xl(rk, 0), buf.slice(o, o + desc)); o += desc + logo;
  return { type: str(144, 176), ver: str(176, 208), description, data: stream(xl(rk, 2), buf.slice(o, o + dataSize)) };
}

/* ---------- lectura de la carrera (Liga Máster) ---------- */
const O = { names: 0x1fdfea - 89 * 0x314, nameStep: 0x314, match: 0x329b00, matchStep: 596, jobs: 0xb7f5a4, jobEnd: 0xb7f7f0, season: 0xb7f7fc, seasonStep: 0x7e4 };
const dateAt = (b, o) => { const y = b.readUInt16LE(o), m = b[o + 2], d = b[o + 3]; return y >= 2010 && y <= 2150 && m >= 1 && m <= 12 && d >= 1 && d <= 31 ? y * 10000 + m * 100 + d : 0; };
const teamAt = (b, o) => { const t = b.readUInt32LE(o) >>> 14; return t && t < 0x3ffff ? t : 0; };
const FRIEND = new Set([0x38, 0x39, 0x3a, 0x3b, 0x67, 0x69, 0x6a, 0x6b, 0x6c]);
function career(b) {
  if (!b || b.length < 0x1000000) return null;
  /* temporadas dirigidas: fechas, club y títulos */
  const seasons = [];
  for (let k = 0; k < 60; k++) {
    const o = O.season + k * O.seasonStep; if (o + 0xc0 > b.length) break;
    const a = dateAt(b, o), z = dateAt(b, o + 4), t = teamAt(b, o + 8);
    if (!a || !z || z <= a || z - a > 20000) break;
    const won = [];
    for (let i = 0; i < 14; i++) { const q = o + 0x18 + i * 12, c = b.readUInt16LE(q + 4); if (c !== 0xffff && b[q + 6] === 1 && !FRIEND.has(c)) won.push(c & 0xff); }
    seasons.push({ from: a, to: z, team: t, won: [...new Set(won)] });
  }
  if (!seasons.length) return null;
  let P = 0, W = 0, D = 0; const clubs = new Set();
  for (let o = O.jobs; o + 20 <= O.jobEnd; o += 20) {
    const t = teamAt(b, o); if (!t || !dateAt(b, o + 4)) continue;
    const p = b.readUInt32LE(o + 12), w = b.readUInt16LE(o + 16), d = b.readUInt16LE(o + 18);
    if (p > 20000 || w + d > p) continue;
    P += p; W += w; D += d; if (p > 0) clubs.add(t);
  }
  /* partidos de la temporada en curso */
  const cur = seasons[seasons.length - 1], T = cur.team, M = [];
  const side = (o) => { const l = []; for (let i = 0; i < 17; i++) { const q = o + i * 16, pid = b.readUInt32LE(q + 4); if (b.readUInt32LE(q) !== 0xffff && pid) l.push([pid, b[q + 8], b[q + 9]]); } return l; };
  for (let i = 0; T && i < 20000; i++) {
    const o = O.match + i * O.matchStep; if (o + O.matchStep > b.length || b.readUInt32LE(o) !== i) break;
    const h = teamAt(b, o + 20), a = teamAt(b, o + 24); if (h !== T && a !== T) continue;
    const dt = dateAt(b, o + 8); if (!dt || dt < cur.from || dt > cur.to) continue;
    const c = b.readUInt16LE(o + 4), H = side(o + 36), played = H.length > 0;
    const s = b.slice(o + 28, o + 34), me = h === T, q = me ? [s[0], s[1], s[2], s[3], s[4], s[5]] : [s[3], s[4], s[5], s[0], s[1], s[2]];
    const gf = q[0] + q[1], ga = q[3] + q[4];
    M.push({ i, c: c & 0xff, dt, played, gf, ga, reg: q[0] - q[3], pen: q[2] - q[5], r: gf > ga ? 1 : gf < ga ? -1 : q[2] > q[5] ? 1 : q[2] < q[5] ? -1 : 0, pl: played ? (me ? H : side(o + 36 + 272)) : [] });
  }
  M.sort((x, y) => x.dt - y.dt || x.i - y.i);
  return { seasons, P, W, D, clubs: clubs.size, matches: M };
}

/* ---------- logros ---------- */
const LEAGUE = new Set([0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x1d, 0x1e, 0x32, 0x33, 0x34, 0x43, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x85, 0x8d, 0xa2]);
const CUP = new Set([0x17, 0x18, 0x19, 0x1a, 0x1b, 0x1c, 0x1f, 0x35, 0x36, 0x37, 0x3b, 0x44, 0x7a, 0x7b, 0x7c, 0x7d, 0x7e, 0x7f, 0x89, 0x8e, 0xa4]);
const SUPER = new Set([0x56, 0x57, 0x58, 0x59, 0x5a, 0x5b, 0x5c, 0x5f, 0x61, 0x80, 0x81, 0x82, 0x83, 0x84, 0xa5]);
const TOP = new Set([2, 3, 4, 8, 9, 0xa, 0xf, 0x10]), SECOND = new Set([5, 6]);
const has = (s, K) => s.won.some((c) => K.has(c));
const most = (l, f) => { let c = 0, m = 0; for (const x of l) { c = f(x) ? c + 1 : 0; if (c > m) m = c; } return m; };
function facts(c) {
  const S = c.seasons, of = c.matches.filter((m) => m.played && !FRIEND.has(m.c)), top = (f) => of.reduce((m, x) => Math.max(m, f(x)), 0);
  const scor = {}; of.forEach((m) => m.pl.forEach(([p, g]) => { scor[p] = (scor[p] || 0) + g; }));
  const cur = S[S.length - 1], lg = c.matches.filter((m) => LEAGUE.has(m.c)), done = lg.length >= 20 && lg.every((m) => m.played) && has(cur, LEAGUE);
  return {
    P: c.P, W: c.W, clubs: c.clubs, seas: S.length - 1, titles: S.reduce((n, s) => n + s.won.length, 0), best: Math.max(...S.map((s) => s.won.length)),
    liga: S.filter((s) => has(s, LEAGUE)).length, lrow: most(S, (s) => has(s, LEAGUE)), copa: S.filter((s) => has(s, CUP)).length, sup: S.filter((s) => has(s, SUPER)).length,
    top: S.filter((s) => has(s, TOP)).length, trow: most(S, (s) => has(s, TOP)), sec: S.filter((s) => has(s, SECOND)).length, usc: S.filter((s) => s.won.includes(7)).length, cwc: S.filter((s) => s.won.includes(1)).length,
    paises: new Set(S.flatMap((s) => s.won.filter((x) => LEAGUE.has(x)))).size,
    dbl: S.some((s) => has(s, LEAGUE) && has(s, CUP)) ? 1 : 0, tri: S.some((s) => has(s, LEAGUE) && has(s, CUP) && (has(s, TOP) || has(s, SECOND))) ? 1 : 0, trih: S.some((s) => has(s, LEAGUE) && has(s, CUP) && has(s, TOP)) ? 1 : 0,
    dif: top((m) => m.gf - m.ga), lluvia: top((m) => m.gf + m.ga), hat: top((m) => Math.max(0, ...m.pl.map((p) => p[1]))), asis: top((m) => Math.max(0, ...m.pl.map((p) => p[2]))),
    gol: Math.max(0, ...Object.values(scor)), unb: most(of, (m) => m.r >= 0), wrow: most(of, (m) => m.r > 0), cs: most(of, (m) => m.ga === 0),
    et: of.some((m) => m.reg === 0 && m.gf > m.ga) ? 1 : 0, pen: of.some((m) => m.gf === m.ga && m.pen > 0) ? 1 : 0,
    gfs: of.reduce((n, m) => n + m.gf, 0), inv: done && lg.every((m) => m.r >= 0) ? 1 : 0, pts: done ? lg.reduce((n, m) => n + (m.r > 0 ? 3 : m.r === 0 ? 1 : 0), 0) : 0
  };
}
/* id, nombre, descripción, dato, meta, ícono */
const LIST = [
  ['p1', 'Primer día en el banco', 'Dirige tu primer partido en la Liga Máster.', 'P', 1, 'banco'],
  ['w1', 'Tres puntos', 'Gana tu primer partido como técnico.', 'W', 1, 'balon'],
  ['w25', 'Manos a la obra', 'Gana 25 partidos.', 'W', 25, 'balon'],
  ['w50', 'Técnico ganador', 'Gana 50 partidos.', 'W', 50, 'balon'],
  ['w100', 'Centenario', 'Gana 100 partidos.', 'W', 100, 'balon'],
  ['w250', 'Leyenda del banco', 'Gana 250 partidos.', 'W', 250, 'balon'],
  ['p100', 'Cien partidos', 'Dirige 100 partidos.', 'P', 100, 'banco'],
  ['p300', 'Toda una vida', 'Dirige 300 partidos.', 'P', 300, 'banco'],
  ['s1', 'Temporada cumplida', 'Completa tu primera temporada.', 'seas', 1, 'calendario'],
  ['s3', 'Proyecto a largo plazo', 'Completa 3 temporadas.', 'seas', 3, 'calendario'],
  ['s5', 'Un lustro en el banco', 'Completa 5 temporadas.', 'seas', 5, 'calendario'],
  ['s10', 'Una década', 'Completa 10 temporadas.', 'seas', 10, 'calendario'],
  ['c2', 'Nuevos aires', 'Dirige a dos clubes distintos.', 'clubs', 2, 'escudo'],
  ['t1', 'Primer título', 'Gana tu primer título oficial.', 'titles', 1, 'copa'],
  ['t5', 'Vitrina llena', 'Gana 5 títulos oficiales.', 'titles', 5, 'copa'],
  ['t10', 'Hambre de gloria', 'Gana 10 títulos oficiales.', 'titles', 10, 'copa'],
  ['t25', 'Dinastía', 'Gana 25 títulos oficiales.', 'titles', 25, 'corona'],
  ['liga', 'Campeón de liga', 'Gana una liga nacional.', 'liga', 1, 'corona'],
  ['liga2', 'Bicampeón', 'Gana la liga dos temporadas seguidas.', 'lrow', 2, 'corona'],
  ['liga3', 'Hegemonía', 'Gana la liga tres temporadas seguidas.', 'lrow', 3, 'corona'],
  ['pais2', 'Sin fronteras', 'Gana la liga en dos países distintos.', 'paises', 2, 'globo'],
  ['copa', 'Rey de copas', 'Gana una copa nacional.', 'copa', 1, 'copa'],
  ['sup', 'Supercampeón', 'Gana una supercopa nacional.', 'sup', 1, 'estrella'],
  ['sec', 'Noche europea', 'Gana la Europa League.', 'sec', 1, 'estrella'],
  ['top', 'La máxima gloria', 'Gana la Champions League o el máximo torneo de tu continente.', 'top', 1, 'estrella'],
  ['top2', 'Dueño del continente', 'Gana el máximo torneo de tu continente dos temporadas seguidas.', 'trow', 2, 'estrella'],
  ['usc', 'Supercopa de Europa', 'Gana la Supercopa de Europa.', 'usc', 1, 'estrella'],
  ['cwc', 'En la cima del mundo', 'Gana el Mundial de Clubes.', 'cwc', 1, 'globo'],
  ['dbl', 'Doblete', 'Gana la liga y la copa en la misma temporada.', 'dbl', 1, 'medalla'],
  ['tri', 'Triplete', 'Gana la liga, la copa y un torneo continental en la misma temporada.', 'tri', 1, 'medalla'],
  ['trih', 'Triplete histórico', 'Gana la liga, la copa y el máximo torneo continental en la misma temporada.', 'trih', 1, 'medalla'],
  ['best5', 'Temporada soñada', 'Gana 5 títulos en una sola temporada.', 'best', 5, 'medalla'],
  ['inv', 'Invencibles', 'Gana la liga sin perder ningún partido.', 'inv', 1, 'escudo'],
  ['pts', 'Cien puntos', 'Gana la liga con 100 puntos o más.', 'pts', 100, 'corona'],
  ['dif5', 'Goleada', 'Gana un partido oficial por 5 goles o más de diferencia.', 'dif', 5, 'red'],
  ['dif7', 'Sin piedad', 'Gana un partido oficial por 7 goles o más de diferencia.', 'dif', 7, 'red'],
  ['lluvia', 'Lluvia de goles', 'Juega un partido oficial con 8 goles o más.', 'lluvia', 8, 'red'],
  ['hat', 'Hat-trick', 'Un jugador de tu equipo marca 3 goles en un partido oficial.', 'hat', 3, 'botin'],
  ['pok', 'Póker', 'Un jugador de tu equipo marca 4 goles en un partido oficial.', 'hat', 4, 'botin'],
  ['asi', 'Repartidor de juego', 'Un jugador de tu equipo da 3 asistencias en un partido oficial.', 'asis', 3, 'botin'],
  ['gol20', 'Goleador', 'Un jugador de tu equipo marca 20 goles en una temporada.', 'gol', 20, 'botin'],
  ['gol40', 'Bota de oro', 'Un jugador de tu equipo marca 40 goles en una temporada.', 'gol', 40, 'botin'],
  ['gf100', 'Máquina ofensiva', 'Marca 100 goles oficiales en una temporada.', 'gfs', 100, 'red'],
  ['wr5', 'En racha', 'Gana 5 partidos oficiales seguidos en una temporada.', 'wrow', 5, 'fuego'],
  ['wr10', 'Imparables', 'Gana 10 partidos oficiales seguidos en una temporada.', 'wrow', 10, 'fuego'],
  ['un15', 'Difíciles de vencer', 'Suma 15 partidos oficiales seguidos sin perder en una temporada.', 'unb', 15, 'fuego'],
  ['cs5', 'Muralla', 'Suma 5 partidos oficiales seguidos sin recibir goles.', 'cs', 5, 'guante'],
  ['et', 'Hasta el final', 'Gana un partido oficial en la prórroga.', 'et', 1, 'reloj'],
  ['pen', 'Nervios de acero', 'Gana una definición por penales.', 'pen', 1, 'guante']
];

/* Estado guardado aparte: los partidos se borran del juego al cambiar de temporada, los logros no.
   read(buffer) devuelve los datos de la carrera o null si el archivo no es una carrera. */
function syncWith(fs, files, stFile, L, read) {
  let st = null, dirty = false; try { st = JSON.parse(fs.readFileSync(stFile, 'utf8')); } catch (e) {}
  if (!st || !st.f || !st.u) st = { v: 1, f: {}, u: {}, init: 0 };
  const seen = new Set();
  for (const f of files) {
    try {
      const s = fs.statSync(f), old = st.f[f], m = Math.round(s.mtimeMs); seen.add(f);
      if (old && old.m === m && old.s === s.size && old.v === L.length) continue;
      const F = read(fs.readFileSync(f)), s2 = fs.statSync(f);
      if (Math.round(s2.mtimeMs) !== m || s2.size !== s.size) continue; /* el juego lo estaba escribiendo */
      const pr = F ? {} : (old && old.pr) || {};
      if (F) { for (const [id, , , k, meta] of L) { const v = F[k] || 0; if (v >= meta) { if (st.u[id] === undefined) st.u[id] = st.init ? Math.floor(m / 1000) : 0; } else if (meta > 1 && v > 0) pr[id] = Math.min(99, Math.floor(v / meta * 100)); } st.init = 1; }
      st.f[f] = { m, s: s.size, v: L.length, pr }; dirty = true;
    } catch (e) {}
  }
  if (!seen.size && !Object.keys(st.u).length) return null;
  for (const f in st.f) if (!seen.has(f)) { delete st.f[f]; dirty = true; }
  if (dirty) { try { const t = stFile + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, stFile); } catch (e) {} }
  const P = Object.values(st.f).map((x) => x.pr || {});
  return L.map(([id, n, d, , , ic]) => { const u = st.u[id] !== undefined; return { id, n, d, h: 0, ic: 'img/fl/' + ic + '.png', icg: 'img/fl/' + ic + '-g.png', u: u ? 1 : 0, t: u ? st.u[id] : 0, pr: u ? 0 : Math.max(0, ...P.map((x) => x[id] || 0)) }; });
}
function sync(fs, path, dirs, stFile) {
  const files = [];
  for (const d of dirs) { try { fs.readdirSync(d).forEach((n) => { if (/^ML\d{8}$/i.test(n)) files.push(path.join(d, n)); }); } catch (e) {} }
  return syncWith(fs, files, stFile, LIST, (b) => { const r = decrypt(b), c = r && r.type === 'ML' ? career(r.data) : null; return c && facts(c); });
}
/* carpetas de partidas de cada juego */
function saveDirs(fs, path, docs, name) {
  const roots = /football\s*life|\bfl_?\d{4}/i.test(name || '') ? [path.join(docs, 'SPGAME', 'Football Life'), path.join(docs, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE')] : [path.join(docs, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE')];
  /* todas las ediciones instaladas (2026, 2027, las que vengan), cada una en su carpeta */
  const out = [];
  for (const r of roots) { let l = []; try { l = fs.readdirSync(r); } catch (e) { continue; } for (const x of l) { const d = path.join(r, x, 'save'); try { if (fs.statSync(d).isDirectory()) out.push(d); } catch (e) {} } }
  return out;
}
module.exports = { decrypt, career, facts, sync, syncWith, saveDirs, LIST, _t: { stream, xl, KEYS, O } };
