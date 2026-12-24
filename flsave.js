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
    M.push({ i, home: me ? 1 : 0, c: c & 0xff, dt, played, gf, ga, reg: q[0] - q[3], pen: q[2] - q[5], r: gf > ga ? 1 : gf < ga ? -1 : q[2] > q[5] ? 1 : q[2] < q[5] ? -1 : 0, pl: played ? (me ? H : side(o + 36 + 272)) : [] });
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
const SECDIV = new Set([0x4f, 0x50, 0x51, 0x52, 0xa3]), BIG5 = [0x11, 0x12, 0x13, 0x14, 0x32], UCL = new Set([2, 3, 4]), LIB = new Set([8, 9, 0xa]), ARG = new Set([0x1e]);
/* Totales de la carrera: el juego borra los partidos al cambiar de temporada, así que se guarda el total de cada una. */
function tally(c, prev) {
  const id = c.seasons[0].from + ':' + c.seasons[0].team, a = prev && prev.id === id && c.P >= prev.P ? { id, P: c.P, s: Object.assign({}, prev.s) } : { id, P: c.P, s: {} };
  const of = c.matches.filter((m) => m.played && !FRIEND.has(m.c)), t = [0, 0, 0, 0, 0];
  of.forEach((m) => { t[0] += m.gf; t[1] += m.pl.filter((p) => p[1] >= 3).length; if (m.ga === 0) t[2]++; if (m.gf === m.ga && m.pen > 0) t[3]++; if (m.gf - m.ga >= 5) t[4]++; });
  a.s[c.seasons[c.seasons.length - 1].from] = t; return a;
}
function facts(c, acc) {
  acc = acc || tally(c); const T = (i) => Object.values(acc.s).reduce((n, x) => n + (x[i] || 0), 0);
  const S = c.seasons, of = c.matches.filter((m) => m.played && !FRIEND.has(m.c)), top = (f) => of.reduce((m, x) => Math.max(m, f(x)), 0);
  const scor = {}, asi = {}; of.forEach((m) => m.pl.forEach(([p, g, a]) => { scor[p] = (scor[p] || 0) + g; asi[p] = (asi[p] || 0) + a; }));
  const all = new Set(S.flatMap((s) => s.won)), an = (K) => [...K].some((x) => all.has(x)), clubsWith = (K) => new Set(S.filter((s) => has(s, K)).map((s) => s.team)).size;
  let fid = 0, run = 0; S.slice(0, -1).forEach((s, i) => { run = i && S[i - 1].team === s.team ? run + 1 : 1; fid = Math.max(fid, run); });
  const tre = (s) => has(s, LEAGUE) && has(s, CUP) && (has(s, TOP) || has(s, SECOND));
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
    sr: most(S, (s) => s.won.length > 0), dist: all.size, cprow: most(S, (s) => has(s, CUP)), dbls: S.filter((s) => has(s, LEAGUE) && has(s, CUP)).length, tris: S.filter(tre).length, tcl: new Set(S.filter((s) => s.won.length).map((s) => s.team)).size, topc: clubsWith(TOP),
    seg: S.some((s) => has(s, SECDIV)) ? 1 : 0, big: BIG5.filter((x) => all.has(x)).length, ucl: an(UCL) ? 1 : 0, lib: an(LIB) ? 1 : 0, two: an(UCL) && an(LIB) ? 1 : 0, arg: an(ARG) ? 1 : 0, fid,
    col: [LEAGUE, CUP, SUPER, TOP, SECOND, new Set([1])].filter(an).length, asg: Math.max(0, ...Object.values(asi)), vis: top((m) => m.home ? 0 : m.gf - m.ga), gls: top((m) => m.gf), mar: top((m) => m.pl.filter((p) => p[1] > 0).length),
    gT: T(0), hT: T(1), cT: T(2), pT: T(3), mT: T(4), wS: of.filter((m) => m.r > 0).length,
    gfs: of.reduce((n, m) => n + m.gf, 0), inv: done && lg.every((m) => m.r >= 0) ? 1 : 0, pts: done ? lg.reduce((n, m) => n + (m.r > 0 ? 3 : m.r === 0 ? 1 : 0), 0) : 0
  };
}
/* ícono de cada dato (los dibuja scripts/iconos-futbol.js); si la meta es más de 1, lleva el número */
const ICO = { P: 'tactica', W: 'balon', wS: 'balon', ws: 'balon', seas: 'calendario', clubs: 'avion', vis: 'avion', nat: 'bandera', titles: 'copa', men: 'copa2', tcl: 'copa', best: 'podio', liga: 'plato', lcl: 'plato', pts: 'plato', lrow: 'corona', paises: 'globo', big: 'globo', two: 'globo',
  copa: 'copa2', nrow: 'copa2', cprow: 'copa2', sup: 'supercopa', usc: 'supercopa', top: 'orejona', trow: 'orejona', topc: 'orejona', ucl: 'orejona', cont: 'orejona', crow: 'orejona', lib: 'libertadores', sec: 'europa', cwc: 'mundo', dbl: 'doblete', dbls: 'doblete', nac2: 'doblete', tri: 'triplete', trih: 'triplete', tris: 'triplete',
  inv: 'invicto', unb: 'invicto', ini: 'invicto', zero: 'invicto', few: 'invicto', dif: 'arco', mT: 'arco', lluvia: 'arco', gf: 'arco', gfs: 'arco', gT: 'arco', hat: 'sombrero', hT: 'sombrero', asis: 'pase', asg: 'pase', gol: 'botin', wrow: 'fuego', sr: 'fuego', pct: 'fuego', cs: 'guante', cT: 'guante', def: 'guante', et: 'reloj', pen: 'penal', pT: 'penal',
  up: 'flecha', seg: 'flecha', fid: 'corazon', dist: 'vitrina', col: 'vitrina', arg: 'argentina', mar: 'equipo', rate: 'camiseta', buy: 'maletin', sell: 'venta' };
const icon = ([, , , k, meta]) => (k === 'hat' && meta > 3 ? 'naipes' : ICO[k] || 'copa') + (meta > 1 ? '-' + meta : '') + '.svg';
/* id, nombre, descripción, dato, meta */
const LIST = [
  ['p1', 'Primer día en el banco', 'Dirige tu primer partido en la Liga Máster.', 'P', 1],
  ['w1', 'Tres puntos', 'Gana tu primer partido como técnico.', 'W', 1],
  ['w25', 'Manos a la obra', 'Gana 25 partidos.', 'W', 25],
  ['w50', 'Técnico ganador', 'Gana 50 partidos.', 'W', 50],
  ['w100', 'Centenario', 'Gana 100 partidos.', 'W', 100],
  ['w250', 'Leyenda del banco', 'Gana 250 partidos.', 'W', 250],
  ['p100', 'Cien partidos', 'Dirige 100 partidos.', 'P', 100],
  ['p300', 'Toda una vida', 'Dirige 300 partidos.', 'P', 300],
  ['s1', 'Temporada cumplida', 'Completa tu primera temporada.', 'seas', 1],
  ['s3', 'Proyecto a largo plazo', 'Completa 3 temporadas.', 'seas', 3],
  ['s5', 'Un lustro en el banco', 'Completa 5 temporadas.', 'seas', 5],
  ['s10', 'Una década', 'Completa 10 temporadas.', 'seas', 10],
  ['c2', 'Nuevos aires', 'Dirige a dos clubes distintos.', 'clubs', 2],
  ['t1', 'Primer título', 'Gana tu primer título oficial.', 'titles', 1],
  ['t5', 'Vitrina llena', 'Gana 5 títulos oficiales.', 'titles', 5],
  ['t10', 'Hambre de gloria', 'Gana 10 títulos oficiales.', 'titles', 10],
  ['t25', 'Dinastía', 'Gana 25 títulos oficiales.', 'titles', 25],
  ['liga', 'Campeón de liga', 'Gana una liga nacional.', 'liga', 1],
  ['liga2', 'Bicampeón', 'Gana la liga dos temporadas seguidas.', 'lrow', 2],
  ['liga3', 'Hegemonía', 'Gana la liga tres temporadas seguidas.', 'lrow', 3],
  ['pais2', 'Sin fronteras', 'Gana la liga en dos países distintos.', 'paises', 2],
  ['copa', 'Rey de copas', 'Gana una copa nacional.', 'copa', 1],
  ['sup', 'Supercampeón', 'Gana una supercopa nacional.', 'sup', 1],
  ['sec', 'Noche europea', 'Gana la Europa League.', 'sec', 1],
  ['top', 'La máxima gloria', 'Gana la Champions League o el máximo torneo de tu continente.', 'top', 1],
  ['top2', 'Dueño del continente', 'Gana el máximo torneo de tu continente dos temporadas seguidas.', 'trow', 2],
  ['usc', 'Supercopa de Europa', 'Gana la Supercopa de Europa.', 'usc', 1],
  ['cwc', 'En la cima del mundo', 'Gana el Mundial de Clubes.', 'cwc', 1],
  ['dbl', 'Doblete', 'Gana la liga y la copa en la misma temporada.', 'dbl', 1],
  ['tri', 'Triplete', 'Gana la liga, la copa y un torneo continental en la misma temporada.', 'tri', 1],
  ['trih', 'Triplete histórico', 'Gana la liga, la copa y el máximo torneo continental en la misma temporada.', 'trih', 1],
  ['best5', 'Temporada soñada', 'Gana 5 títulos en una sola temporada.', 'best', 5],
  ['inv', 'Invencibles', 'Gana la liga sin perder ningún partido.', 'inv', 1],
  ['pts', 'Cien puntos', 'Gana la liga con 100 puntos o más.', 'pts', 100],
  ['dif5', 'Goleada', 'Gana un partido oficial por 5 goles o más de diferencia.', 'dif', 5],
  ['dif7', 'Sin piedad', 'Gana un partido oficial por 7 goles o más de diferencia.', 'dif', 7],
  ['lluvia', 'Lluvia de goles', 'Juega un partido oficial con 8 goles o más.', 'lluvia', 8],
  ['hat', 'Hat-trick', 'Un jugador de tu equipo marca 3 goles en un partido oficial.', 'hat', 3],
  ['pok', 'Póker', 'Un jugador de tu equipo marca 4 goles en un partido oficial.', 'hat', 4],
  ['asi', 'Repartidor de juego', 'Un jugador de tu equipo da 3 asistencias en un partido oficial.', 'asis', 3],
  ['gol20', 'Goleador', 'Un jugador de tu equipo marca 20 goles en una temporada.', 'gol', 20],
  ['gol40', 'Bota de oro', 'Un jugador de tu equipo marca 40 goles en una temporada.', 'gol', 40],
  ['gf100', 'Máquina ofensiva', 'Marca 100 goles oficiales en una temporada.', 'gfs', 100],
  ['wr5', 'En racha', 'Gana 5 partidos oficiales seguidos en una temporada.', 'wrow', 5],
  ['wr10', 'Imparables', 'Gana 10 partidos oficiales seguidos en una temporada.', 'wrow', 10],
  ['un15', 'Difíciles de vencer', 'Suma 15 partidos oficiales seguidos sin perder en una temporada.', 'unb', 15],
  ['cs5', 'Muralla', 'Suma 5 partidos oficiales seguidos sin recibir goles.', 'cs', 5],
  ['et', 'Hasta el final', 'Gana un partido oficial en la prórroga.', 'et', 1],
  ['pen', 'Nervios de acero', 'Gana una definición por penales.', 'pen', 1],
  /* a largo plazo */
  ['w500', 'Quinientas alegrías', 'Gana 500 partidos.', 'W', 500],
  ['w1000', 'Mil victorias', 'Gana 1000 partidos.', 'W', 1000],
  ['p500', 'Medio millar', 'Dirige 500 partidos.', 'P', 500],
  ['p1000', 'Mil noches de fútbol', 'Dirige 1000 partidos.', 'P', 1000],
  ['s15', 'Quince años de oficio', 'Completa 15 temporadas.', 'seas', 15],
  ['s20', 'Dos décadas', 'Completa 20 temporadas.', 'seas', 20],
  ['s25', 'Eterno', 'Completa 25 temporadas.', 'seas', 25],
  ['fid5', 'Hombre de la casa', 'Completa 5 temporadas seguidas en el mismo club.', 'fid', 5],
  ['fid10', 'Una vida, un club', 'Completa 10 temporadas seguidas en el mismo club.', 'fid', 10],
  ['c3', 'Trotamundos', 'Dirige a 3 clubes distintos.', 'clubs', 3],
  ['c5', 'Pasaporte lleno', 'Dirige a 5 clubes distintos.', 'clubs', 5],
  ['t50', 'Medio siglo de títulos', 'Gana 50 títulos oficiales.', 'titles', 50],
  ['t100', 'El más grande', 'Gana 100 títulos oficiales.', 'titles', 100],
  ['sr3', 'Costumbre de ganar', 'Gana al menos un título en 3 temporadas seguidas.', 'sr', 3],
  ['sr10', 'Era dorada', 'Gana al menos un título en 10 temporadas seguidas.', 'sr', 10],
  ['tcl2', 'Ganador en todas partes', 'Gana títulos con 2 clubes distintos.', 'tcl', 2],
  ['tcl4', 'Sello propio', 'Gana títulos con 4 clubes distintos.', 'tcl', 4],
  ['d5', 'Coleccionista', 'Gana 5 competiciones distintas.', 'dist', 5],
  ['d10', 'Museo personal', 'Gana 10 competiciones distintas.', 'dist', 10],
  ['d20', 'Sala de trofeos', 'Gana 20 competiciones distintas.', 'dist', 20],
  ['col', 'Colección completa', 'Gana la liga, la copa, la supercopa, los dos torneos continentales y el Mundial de Clubes en una misma carrera.', 'col', 6],
  ['l5', 'Cinco ligas', 'Gana 5 ligas.', 'liga', 5],
  ['l10', 'Diez ligas', 'Gana 10 ligas.', 'liga', 10],
  ['l20', 'Veinte ligas', 'Gana 20 ligas.', 'liga', 20],
  ['lr5', 'Pentacampeón', 'Gana la liga cinco temporadas seguidas.', 'lrow', 5],
  ['pais3', 'Embajador del fútbol', 'Gana la liga en 3 países distintos.', 'paises', 3],
  ['pais5', 'Ciudadano del mundo', 'Gana la liga en 5 países distintos.', 'paises', 5],
  ['big5', 'Las cinco grandes', 'Gana las ligas de Inglaterra, España, Italia, Alemania y Francia en una misma carrera.', 'big', 5],
  ['arg', 'Campeón argentino', 'Gana la Liga Profesional de Fútbol argentina.', 'arg', 1],
  ['seg', 'Desde abajo', 'Gana un torneo de segunda división.', 'seg', 1],
  ['cp3', 'Especialista en copas', 'Gana 3 copas nacionales.', 'copa', 3],
  ['cp10', 'Copero', 'Gana 10 copas nacionales.', 'copa', 10],
  ['cpr3', 'La copa es nuestra', 'Gana una copa nacional tres temporadas seguidas.', 'cprow', 3],
  ['sp5', 'Superdominio', 'Gana 5 supercopas nacionales.', 'sup', 5],
  ['ucl', 'La Orejona', 'Gana la Champions League.', 'ucl', 1],
  ['lib', 'La gloria eterna', 'Gana la Copa Libertadores.', 'lib', 1],
  ['two', 'De América a Europa', 'Gana la Libertadores y la Champions League en una misma carrera.', 'two', 1],
  ['top3', 'Tricampeón continental', 'Gana 3 veces el máximo torneo continental.', 'top', 3],
  ['top7', 'Realeza continental', 'Gana 7 veces el máximo torneo continental.', 'top', 7],
  ['tr3', 'Trono intocable', 'Gana el máximo torneo de tu continente tres temporadas seguidas.', 'trow', 3],
  ['topc2', 'La gloria se muda', 'Gana el máximo torneo continental con 2 clubes distintos.', 'topc', 2],
  ['cwc3', 'Dueño del mundo', 'Gana 3 Mundiales de Clubes.', 'cwc', 3],
  ['db3', 'Doblete habitual', 'Gana liga y copa en 3 temporadas.', 'dbls', 3],
  ['tri2', 'La historia se repite', 'Consigue el triplete en 2 temporadas.', 'tris', 2],
  ['b6', 'Sextete', 'Gana 6 títulos en una sola temporada.', 'best', 6],
  ['dif10', 'Paliza histórica', 'Gana un partido oficial por 10 goles o más de diferencia.', 'dif', 10],
  ['vis4', 'Conquista ajena', 'Gana un partido oficial de visitante por 4 goles o más de diferencia.', 'vis', 4],
  ['mar5', 'Fiesta de todos', 'Cinco jugadores distintos de tu equipo marcan en un mismo partido oficial.', 'mar', 5],
  ['h5', 'Repóker', 'Un jugador de tu equipo marca 5 goles en un partido oficial.', 'hat', 5],
  ['gol30', 'Artillero', 'Un jugador de tu equipo marca 30 goles en una temporada.', 'gol', 30],
  ['gol60', 'Fuera de serie', 'Un jugador de tu equipo marca 60 goles en una temporada.', 'gol', 60],
  ['as15', 'Cerebro del equipo', 'Un jugador de tu equipo da 15 asistencias en una temporada.', 'asg', 15],
  ['as30', 'Rey del último pase', 'Un jugador de tu equipo da 30 asistencias en una temporada.', 'asg', 30],
  ['gf150', 'Vendaval', 'Marca 150 goles oficiales en una temporada.', 'gfs', 150],
  ['ws40', 'Cuarenta victorias', 'Gana 40 partidos oficiales en una temporada.', 'wS', 40],
  ['wr20', 'Máquina perfecta', 'Gana 20 partidos oficiales seguidos en una temporada.', 'wrow', 20],
  ['un30', 'Imbatibles', 'Suma 30 partidos oficiales seguidos sin perder en una temporada.', 'unb', 30],
  ['un50', 'Récord eterno', 'Suma 50 partidos oficiales seguidos sin perder en una temporada.', 'unb', 50],
  ['cs10', 'Candado', 'Suma 10 partidos oficiales seguidos sin recibir goles.', 'cs', 10],
  ['gT500', 'Quinientos goles', 'Marca 500 goles oficiales a lo largo de la carrera.', 'gT', 500],
  ['gT1000', 'Mil goles', 'Marca 1000 goles oficiales a lo largo de la carrera.', 'gT', 1000],
  ['hT10', 'Fábrica de hat-tricks', 'Tus jugadores suman 10 hat-tricks oficiales a lo largo de la carrera.', 'hT', 10],
  ['hT50', 'Llévate la pelota', 'Tus jugadores suman 50 hat-tricks oficiales a lo largo de la carrera.', 'hT', 50],
  ['cT50', 'Arco cerrado', 'Termina 50 partidos oficiales sin recibir goles a lo largo de la carrera.', 'cT', 50],
  ['cT200', 'Fortaleza', 'Termina 200 partidos oficiales sin recibir goles a lo largo de la carrera.', 'cT', 200],
  ['pT5', 'Doce pasos', 'Gana 5 definiciones por penales a lo largo de la carrera.', 'pT', 5],
  ['mT25', 'Goleador serial', 'Gana 25 partidos oficiales por 5 goles o más a lo largo de la carrera.', 'mT', 25]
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
      const F = read(fs.readFileSync(f), old && old.acc), s2 = fs.statSync(f);
      if (Math.round(s2.mtimeMs) !== m || s2.size !== s.size) continue; /* el juego lo estaba escribiendo */
      const pr = F ? {} : (old && old.pr) || {};
      if (F) { for (const [id, , , k, meta] of L) { const v = F[k] || 0; if (v >= meta) { if (st.u[id] === undefined) st.u[id] = st.init && !(old && old.m === m) ? Math.floor(m / 1000) : 0; } else if (meta > 1 && v > 0) pr[id] = Math.min(99, Math.floor(v / meta * 100)); } st.init = 1; }
      st.f[f] = { m, s: s.size, v: L.length, pr }; const ac = F ? F._acc : old && old.acc; if (ac) st.f[f].acc = ac; dirty = true;
    } catch (e) {}
  }
  if (!seen.size && !Object.keys(st.u).length) return null;
  for (const f in st.f) if (!seen.has(f)) { delete st.f[f]; dirty = true; }
  if (dirty) { try { const t = stFile + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, stFile); } catch (e) {} }
  const P = Object.values(st.f).map((x) => x.pr || {});
  return L.map((x0) => { const [id, n, d] = x0; const u = st.u[id] !== undefined; return { id, n, d, h: 0, ic: 'img/fl/' + icon(x0), icg: '', u: u ? 1 : 0, t: u ? st.u[id] : 0, pr: u ? 0 : Math.max(0, ...P.map((x) => x[id] || 0)) }; });
}
function sync(fs, path, dirs, stFile) {
  const files = [];
  for (const d of dirs) { try { fs.readdirSync(d).forEach((n) => { if (/^ML\d{8}$/i.test(n)) files.push(path.join(d, n)); }); } catch (e) {} }
  return syncWith(fs, files, stFile, LIST, (b, prev) => { const r = decrypt(b), c = r && r.type === 'ML' ? career(r.data) : null; if (!c) return null; const a = tally(c, prev); return Object.assign(facts(c, a), { _acc: a }); });
}
/* carpetas de partidas de cada juego */
function saveDirs(fs, path, docs, name) {
  const roots = /football\s*life|\bfl_?\d{4}/i.test(name || '') ? [path.join(docs, 'SPGAME', 'Football Life'), path.join(docs, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE')] : [path.join(docs, 'KONAMI', 'eFootball PES 2021 SEASON UPDATE')];
  /* todas las ediciones instaladas (2026, 2027, las que vengan), cada una en su carpeta */
  const out = [];
  for (const r of roots) { let l = []; try { l = fs.readdirSync(r); } catch (e) { continue; } for (const x of l) { const d = path.join(r, x, 'save'); try { if (fs.statSync(d).isDirectory()) out.push(d); } catch (e) {} } }
  return out;
}
module.exports = { icon, decrypt, career, facts, tally, sync, syncWith, saveDirs, LIST, _t: { stream, xl, KEYS, O } };
