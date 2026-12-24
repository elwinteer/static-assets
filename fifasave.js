'use strict';
/* FIFA 16: lee (nunca escribe) las carreras de técnico. El archivo trae bases de datos de EA ("DB\0\x08") con sus propias
   descripciones de campos; las tablas y los campos se identifican por códigos de 4 letras. */
const { syncWith } = require('./flsave.js');
const SIG = Buffer.from([0x44, 0x42, 0, 8, 0, 0, 0, 0]);
function openDb(b, o) {
  const n = b.readUInt32LE(o + 16), T = {}; if (n < 1 || n > 500) return null;
  const base = o + 24 + n * 8 + 4;
  for (let i = 0; i < n; i++) {
    const e = o + 24 + i * 8, q = base + b.readUInt32LE(e + 4); if (q + 36 > b.length) return null;
    const fc = b[q + 24], F = {}; for (let k = 0; k < fc; k++) { const f = q + 36 + k * 16; F[b.toString('latin1', f + 8, f + 12)] = { ty: b.readUInt32LE(f), o: b.readUInt32LE(f + 4), w: b.readUInt32LE(f + 12) }; }
    T[b.toString('latin1', e, e + 4)] = { rs: b.readUInt32LE(q + 4), n: b.readUInt16LE(q + 18), F, rec: q + 36 + fc * 16 };
  }
  return T;
}
/* want: { nombre: [código, valor mínimo del campo] } */
function rows(b, t, want) {
  const out = []; if (!t) return out;
  for (let i = 0; i < t.n; i++) {
    const r = t.rec + i * t.rs; if (r + t.rs > b.length) break; const d = {};
    for (const k in want) { const f = t.F[want[k][0]]; if (!f || f.ty !== 3) { d[k] = undefined; continue; } let v = 0; for (let j = 0; j < f.w; j++) { const x = f.o + j; if (b[r + (x >> 3)] & (1 << (x & 7))) v += 2 ** j; } d[k] = v + want[k][1]; }
    out.push(d);
  }
  return out;
}
function career(b) {
  if (!b || b.length < 100000 || b.indexOf('SaveType_Career') < 0) return null;
  const dbs = []; for (let o = b.indexOf(SIG); o >= 0 && dbs.length < 6; o = b.indexOf(SIG, o + 8)) { const t = openDb(b, o); if (t) dbs.push(t); }
  const T = Object.assign({}, ...dbs), U = rows(b, T.mPrV, { type: ['Hwev', -1], seas: ['CXJt', 0], nat: ['daeI', -1] })[0];
  if (!U || U.type !== 1 || !T.zgrE) return null; /* solo carrera de técnico */
  const H = rows(b, T.zgrE, { s: ['vojK', 0], team: ['mCXg', 0], lg: ['aQrQ', 0], P: ['NJUU', 0], W: ['zjtP', 0], D: ['EBvI', 0], L: ['cxMK', 0], gf: ['EwYk', 0], ga: ['IoBz', 0], liga: ['npBO', 0], copa: ['uQOP', 0], cont: ['jpwC', 0], buy: ['XBwS', -1], sell: ['tyaM', -1] }).filter((x) => x.s > 0 && x.P >= 0).sort((x, y) => x.s - y.s);
  const C = rows(b, T.NgwF, { s: ['vojK', 0], c: ['OvfW', 0], won: ['SDel', 0] }), A = rows(b, T.ShPa, { s: ['vojK', 0], c: ['OvfW', 0] });
  /* el juego suma en "copas" también el torneo de pretemporada: copa nacional es solo la que figura en la lista de copas de la temporada */
  const cups = (s) => new Set(C.filter((x) => x.s === s && (x.won === 1 || A.some((a) => a.s === s && a.c === x.c))).map((x) => x.c)).size;
  const left = {}; H.forEach((h) => { if (left[h.s] === undefined) left[h.s] = cups(h.s); h.nac = Math.min(h.copa, left[h.s]); left[h.s] -= h.nac; h.men = h.copa - h.nac; });
  const I = rows(b, T.biWl, { gf: ['dpNU', 0], ga: ['NtPP', 0], dt: ['RNQE', 20080101], lu: ['CcXR', 0], lo: ['OmXJ', 0], ld: ['cFQO', 20080101], earn: ['UFeS', 0], wage: ['cmGX', 0] })[0] || {};
  const lv = {}; rows(b, T.onMQ, { id: ['aQrQ', 1], lv: ['paPI', 1] }).forEach((x) => { lv[x.id] = x.lv; });
  const R = rows(b, T.TtHG, { r: ['Xxmh', -1], m: ['Amxm', -1], d: ['HBfc', 20080101] }).filter((x) => x.m > 0 && x.r <= 10), day = {}; R.forEach((x) => { if (x.r >= 8) day[x.d] = (day[x.d] || 0) + 1; });
  return { earn: I.earn || 0, wage: I.wage || 0, olv: I.ld > 20080101 ? I.lo - I.lu : 0, scout: T.zlrC ? T.zlrC.n : 0, youth: T.IOmq ? T.IOmq.n : 0, r9n: R.filter((x) => x.r >= 9).length, r8d: Math.max(0, ...Object.values(day)), seas: U.seas, nat: U.nat > 0 ? 1 : 0, H, big: I.dt > 20080101 ? I.gf - I.ga : 0, lv, rate: R.reduce((m, x) => x.m > 0 && x.r <= 10 && x.r > m ? x.r : m, 0) };
}
function facts(c) {
  const H = c.H, sum = (k) => H.reduce((n, h) => n + (h[k] || 0), 0), max = (k) => H.reduce((m, h) => Math.max(m, h[k] || 0), 0);
  const by = {}; H.forEach((h) => { const s = by[h.s] = by[h.s] || { liga: 0, nac: 0, cont: 0, W: 0, L: 0, P: 0, gf: 0, ga: 0 }; for (const k in s) s[k] += h[k] || 0; });
  const S = Object.keys(by).map(Number).sort((a, b) => a - b), row = (k) => { let m = 0, n = 0, p = -9; for (const s of S) { n = by[s][k] ? (s === p + 1 ? n + 1 : 1) : 0; p = s; if (n > m) m = n; } return m; };
  const any = (f) => S.some((s) => f(by[s])) ? 1 : 0;
  let up = 0; for (let i = 1; i < H.length; i++) if (H[i].team === H[i - 1].team && H[i].s === H[i - 1].s + 1 && c.lv[H[i].lg] > 0 && c.lv[H[i].lg] < c.lv[H[i - 1].lg]) up = 1;
  const done = S.filter((s) => s < c.seas && by[s].P >= 40).map((s) => by[s]), T = (s) => s.liga + s.nac + s.cont, big = [13, 16, 19, 31, 53];
  let fid = 0, run = 0; H.forEach((h, i) => { if (h.s >= c.seas) return; run = i && H[i - 1].team === h.team && H[i - 1].s === h.s - 1 ? run + 1 : 1; fid = Math.max(fid, run); });
  const won = H.filter((h) => h.liga), cl = {}, tm = H.map((h) => h.team).filter((t, i, a) => t !== a[i - 1]), P = sum('P'); H.forEach((h) => { const x = cl[h.team] = cl[h.team] || [0, 0]; x[0] += h.P; x[1] += h.liga + h.nac + h.cont; });
  let up2 = 0, upl = 0; for (let i = 1; i < H.length; i++) if (H[i].team === H[i - 1].team && H[i].s === H[i - 1].s + 1 && c.lv[H[i].lg] > 0 && c.lv[H[i].lg] < c.lv[H[i - 1].lg]) { up2++; if (H.slice(i).some((h) => h.team === H[i].team && h.liga && c.lv[h.lg] === 1)) upl = 1; }
  const one = { eng: 13, esp: 53, ita: 31, ale: 19, fra: 16, hol: 10, por: 308, bra: 7, mex: 341 };
  return {
    ...Object.fromEntries(Object.entries(one).map(([k, x]) => [k, won.some((h) => h.lg === x) ? 1 : 0])), earn: c.earn, wage: c.wage, olv: c.olv, scout: c.scout, youth: c.youth, r9n: c.r9n, r8d: c.r8d, up2, upl,
    psc: Math.max(0, ...Object.values(cl).map((x) => x[0])), tsc: Math.max(0, ...Object.values(cl).map((x) => x[1])), ret: new Set(tm).size < tm.length ? 1 : 0, wr: P >= 200 && sum('W') / P >= 0.7 ? 1 : 0, dg: S.reduce((m, s) => Math.max(m, by[s].gf - by[s].ga), 0), avg: done.some((s) => s.gf / s.P >= 2.5) ? 1 : 0,
    gT: sum('gf'), fid, best: S.reduce((m, s) => Math.max(m, T(by[s])), 0), sr: (() => { let m = 0, n = 0; for (const s of S) { n = T(by[s]) ? n + 1 : 0; if (n > m) m = n; } return m; })(), tcl: new Set(H.filter((h) => h.liga + h.nac + h.cont > 0).map((h) => h.team)).size, lcl: new Set(won.map((h) => h.team)).size,
    dbls: S.filter((s) => by[s].liga && by[s].nac).length, tris: S.filter((s) => by[s].liga && by[s].nac && by[s].cont).length, nac2: S.reduce((m, s) => Math.max(m, by[s].nac), 0), nrow: row('nac'), big: big.filter((x) => won.some((h) => h.lg === x)).length, arg: won.some((h) => h.lg === 353) ? 1 : 0,
    def: done.some((s) => s.ga <= 30) ? 1 : 0, few: done.some((s) => s.L <= 3) ? 1 : 0, pct: done.some((s) => s.W / s.P >= 0.8) ? 1 : 0, zero: done.some((s) => s.L === 0) ? 1 : 0,
    P: sum('P'), W: sum('W'), seas: Math.max(0, c.seas - 1), clubs: new Set(H.filter((h) => h.P > 0).map((h) => h.team)).size, nat: c.nat,
    titles: sum('liga') + sum('nac') + sum('cont'), men: sum('men'), liga: sum('liga'), lrow: row('liga'), paises: new Set(H.filter((h) => h.liga).map((h) => h.lg)).size, up,
    copa: sum('nac'), cont: sum('cont'), crow: row('cont'), dbl: any((s) => s.liga && s.nac), tri: any((s) => s.liga && s.nac && s.cont),
    inv: any((s) => s.liga && s.L === 0 && s.P >= 30), ini: S.reduce((m, s) => by[s].L === 0 ? Math.max(m, by[s].P) : m, 0),
    dif: c.big, gf: S.reduce((m, s) => Math.max(m, by[s].gf), 0), ws: S.reduce((m, s) => Math.max(m, by[s].W), 0), rate: c.rate, buy: max('buy'), sell: max('sell')
  };
}
const LIST = [
  ['p1', 'El primer silbatazo', 'Dirige tu primer partido en el modo Carrera.', 'P', 1],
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
  ['nat', 'Orgullo nacional', 'Dirige a una selección nacional.', 'nat', 1],
  ['men', 'Con el pie derecho', 'Gana un torneo de pretemporada o una supercopa.', 'men', 1],
  ['t1', 'Primer título', 'Gana una liga, una copa nacional o un torneo continental.', 'titles', 1],
  ['t5', 'Vitrina llena', 'Gana 5 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 5],
  ['t10', 'Hambre de gloria', 'Gana 10 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 10],
  ['t25', 'Dinastía', 'Gana 25 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 25],
  ['liga', 'Campeón de liga', 'Gana una liga.', 'liga', 1],
  ['liga2', 'Bicampeón', 'Gana la liga dos temporadas seguidas.', 'lrow', 2],
  ['liga3', 'Hegemonía', 'Gana la liga tres temporadas seguidas.', 'lrow', 3],
  ['lig2', 'Sin fronteras', 'Gana dos ligas distintas.', 'paises', 2],
  ['up', 'Ascenso', 'Asciende de división con tu club.', 'up', 1],
  ['copa', 'Rey de copas', 'Gana una copa nacional.', 'copa', 1],
  ['cont', 'Gloria continental', 'Gana un torneo continental.', 'cont', 1],
  ['cont2', 'Dueño del continente', 'Gana un torneo continental dos temporadas seguidas.', 'crow', 2],
  ['dbl', 'Doblete', 'Gana la liga y una copa nacional en la misma temporada.', 'dbl', 1],
  ['tri', 'Triplete', 'Gana la liga, una copa nacional y un torneo continental en la misma temporada.', 'tri', 1],
  ['ini', 'Paso firme', 'Juega los primeros 20 partidos de una temporada sin perder.', 'ini', 20],
  ['inv', 'Invencibles', 'Gana la liga sin perder ningún partido en toda la temporada.', 'inv', 1],
  ['ws30', 'Imparables', 'Gana 30 partidos en una temporada.', 'ws', 30],
  ['dif5', 'Goleada', 'Gana un partido por 5 goles o más de diferencia.', 'dif', 5],
  ['dif7', 'Sin piedad', 'Gana un partido por 7 goles o más de diferencia.', 'dif', 7],
  ['gf100', 'Máquina ofensiva', 'Marca 100 goles en una temporada.', 'gf', 100],
  ['r9', 'Figura del partido', 'Un jugador de tu equipo alcanza una valoración de 9 en un partido.', 'rate', 9],
  ['r10', 'Partido perfecto', 'Un jugador de tu equipo alcanza una valoración de 10 en un partido.', 'rate', 10],
  ['buy', 'Fichaje estrella', 'Ficha a un jugador por 50 millones o más.', 'buy', 5e7],
  ['sell', 'Gran negocio', 'Vende a un jugador por 50 millones o más.', 'sell', 5e7],
  /* a largo plazo (una carrera de FIFA 16 dura hasta 15 temporadas) */
  ['w400', 'Cuatrocientas alegrías', 'Gana 400 partidos.', 'W', 400],
  ['w600', 'Máquina de ganar', 'Gana 600 partidos.', 'W', 600],
  ['p500', 'Medio millar', 'Dirige 500 partidos.', 'P', 500],
  ['p750', 'Noches de fútbol', 'Dirige 750 partidos.', 'P', 750],
  ['s14', 'Hasta el último día', 'Completa 14 temporadas.', 'seas', 14],
  ['fid5', 'Hombre de la casa', 'Completa 5 temporadas seguidas en el mismo club.', 'fid', 5],
  ['fid10', 'Una vida, un club', 'Completa 10 temporadas seguidas en el mismo club.', 'fid', 10],
  ['c3', 'Trotamundos', 'Dirige a 3 clubes distintos.', 'clubs', 3],
  ['c5', 'Pasaporte lleno', 'Dirige a 5 clubes distintos.', 'clubs', 5],
  ['t40', 'El más grande', 'Gana 40 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 40],
  ['sr3', 'Costumbre de ganar', 'Gana al menos un título en 3 temporadas seguidas.', 'sr', 3],
  ['sr10', 'Era dorada', 'Gana al menos un título en 10 temporadas seguidas.', 'sr', 10],
  ['tcl2', 'Ganador en todas partes', 'Gana títulos con 2 clubes distintos.', 'tcl', 2],
  ['tcl4', 'Sello propio', 'Gana títulos con 4 clubes distintos.', 'tcl', 4],
  ['l5', 'Cinco ligas', 'Gana 5 ligas.', 'liga', 5],
  ['l10', 'Diez ligas', 'Gana 10 ligas.', 'liga', 10],
  ['lr5', 'Pentacampeón', 'Gana la liga cinco temporadas seguidas.', 'lrow', 5],
  ['lcl3', 'Campeón itinerante', 'Gana la liga con 3 clubes distintos.', 'lcl', 3],
  ['lig4', 'Ciudadano del mundo', 'Gana 4 ligas distintas.', 'paises', 4],
  ['big5', 'Las cinco grandes', 'Gana las ligas de Inglaterra, España, Italia, Alemania y Francia en una misma carrera.', 'big', 5],
  ['arg', 'Campeón argentino', 'Gana la primera división de Argentina.', 'arg', 1],
  ['cp3', 'Especialista en copas', 'Gana 3 copas nacionales.', 'copa', 3],
  ['cp10', 'Copero', 'Gana 10 copas nacionales.', 'copa', 10],
  ['cpr3', 'La copa es nuestra', 'Gana una copa nacional tres temporadas seguidas.', 'nrow', 3],
  ['nac2', 'Doble copa', 'Gana dos copas nacionales en la misma temporada.', 'nac2', 2],
  ['ct3', 'Tricampeón continental', 'Gana 3 torneos continentales.', 'cont', 3],
  ['ct7', 'Realeza continental', 'Gana 7 torneos continentales.', 'cont', 7],
  ['cr3', 'Trono intocable', 'Gana un torneo continental tres temporadas seguidas.', 'crow', 3],
  ['db3', 'Doblete habitual', 'Gana la liga y una copa nacional en 3 temporadas.', 'dbls', 3],
  ['tri2', 'La historia se repite', 'Consigue el triplete en 2 temporadas.', 'tris', 2],
  ['b4', 'Temporada perfecta', 'Gana 4 títulos en una sola temporada.', 'best', 4],
  ['ini40', 'Imbatibles', 'Juega los primeros 40 partidos de una temporada sin perder.', 'ini', 40],
  ['zero', 'Temporada invicta', 'Completa una temporada de 40 partidos o más sin perder ninguno.', 'zero', 1],
  ['few', 'Difíciles de vencer', 'Completa una temporada de 40 partidos o más con 3 derrotas como máximo.', 'few', 1],
  ['pct', 'Dominio total', 'Gana el 80 % de los partidos en una temporada completa de 40 o más.', 'pct', 1],
  ['def', 'Muralla', 'Completa una temporada de 40 partidos o más con 30 goles recibidos como máximo.', 'def', 1],
  ['ws45', 'Cuarenta y cinco victorias', 'Gana 45 partidos en una temporada.', 'ws', 45],
  ['dif10', 'Paliza histórica', 'Gana un partido por 10 goles o más de diferencia.', 'dif', 10],
  ['gf150', 'Vendaval', 'Marca 150 goles en una temporada.', 'gf', 150],
  ['gT250', 'Olfato de gol', 'Marca 250 goles a lo largo de la carrera.', 'gT', 250],
  ['gT500', 'Quinientos goles', 'Marca 500 goles a lo largo de la carrera.', 'gT', 500],
  ['gT1000', 'Mil goles', 'Marca 1000 goles a lo largo de la carrera.', 'gT', 1000],
  ['buy100', 'Fichaje galáctico', 'Ficha a un jugador por 100 millones o más.', 'buy', 1e8],
  ['sell100', 'Venta récord', 'Vende a un jugador por 100 millones o más.', 'sell', 1e8],
  /* países */
  ['eng', 'Rey de Inglaterra', 'Gana la Premier League.', 'eng', 1],
  ['esp', 'Rey de España', 'Gana LaLiga.', 'esp', 1],
  ['ita', 'Rey de Italia', 'Gana la Serie A italiana.', 'ita', 1],
  ['ale', 'Rey de Alemania', 'Gana la Bundesliga.', 'ale', 1],
  ['fra', 'Rey de Francia', 'Gana la Ligue 1.', 'fra', 1],
  ['hol', 'Rey de Países Bajos', 'Gana la Eredivisie.', 'hol', 1],
  ['por', 'Rey de Portugal', 'Gana la liga de Portugal.', 'por', 1],
  ['bra', 'Rey de Brasil', 'Gana la liga de Brasil.', 'bra', 1],
  ['mex', 'Rey de México', 'Gana la Liga MX.', 'mex', 1],
  /* escalones de carrera */
  ['p200', 'Doscientos partidos', 'Dirige 200 partidos.', 'P', 200],
  ['w150', 'Mentalidad ganadora', 'Gana 150 partidos.', 'W', 150],
  ['w300', 'Trescientas batallas', 'Gana 300 partidos.', 'W', 300],
  ['w500', 'Quinientas alegrías', 'Gana 500 partidos.', 'W', 500],
  ['s7', 'Siete temporadas', 'Completa 7 temporadas.', 'seas', 7],
  ['s12', 'Doce temporadas', 'Completa 12 temporadas.', 'seas', 12],
  ['t15', 'Quince títulos', 'Gana 15 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 15],
  ['t30', 'Leyenda viva', 'Gana 30 títulos entre ligas, copas nacionales y torneos continentales.', 'titles', 30],
  ['sr5', 'Lustro de gloria', 'Gana al menos un título en 5 temporadas seguidas.', 'sr', 5],
  ['l3', 'Tres ligas', 'Gana 3 ligas.', 'liga', 3],
  ['l7', 'Siete ligas', 'Gana 7 ligas.', 'liga', 7],
  ['lr4', 'Tetracampeón', 'Gana la liga cuatro temporadas seguidas.', 'lrow', 4],
  ['lcl2', 'Corona doble', 'Gana la liga con 2 clubes distintos.', 'lcl', 2],
  ['lig3', 'Embajador del fútbol', 'Gana 3 ligas distintas.', 'paises', 3],
  ['cp5', 'Cinco copas', 'Gana 5 copas nacionales.', 'copa', 5],
  ['ct5', 'Cinco coronas', 'Gana 5 torneos continentales.', 'cont', 5],
  ['db5', 'Doblete de oro', 'Gana la liga y una copa nacional en 5 temporadas.', 'dbls', 5],
  ['tri4', 'Maestro del triplete', 'Consigue el triplete en 4 temporadas.', 'tris', 4],
  ['tcl3', 'Triunfador nómada', 'Gana títulos con 3 clubes distintos.', 'tcl', 3],
  /* historia con los clubes */
  ['ps100', 'Cien veces en el banco', 'Dirige 100 partidos en un mismo club.', 'psc', 100],
  ['ps300', 'Parte del escudo', 'Dirige 300 partidos en un mismo club.', 'psc', 300],
  ['ps600', 'Más que un técnico', 'Dirige 600 partidos en un mismo club.', 'psc', 600],
  ['ts5', 'Ídolo del club', 'Gana 5 títulos con un mismo club.', 'tsc', 5],
  ['ts12', 'Estatua en la puerta', 'Gana 12 títulos con un mismo club.', 'tsc', 12],
  ['ts25', 'El estadio lleva tu nombre', 'Gana 25 títulos con un mismo club.', 'tsc', 25],
  ['ret', 'Segunda etapa', 'Vuelve a dirigir a un club en el que ya estuviste.', 'ret', 1],
  ['up2', 'Especialista en ascensos', 'Asciende de división 2 veces en una misma carrera.', 'up2', 2],
  ['upl', 'De abajo hacia la cima', 'Asciende con un club y más adelante gana con él la primera división.', 'upl', 1],
  /* gestión */
  ['ea5', 'Contrato soñado', 'Gana 5 millones en sueldos a lo largo de la carrera.', 'earn', 5e6],
  ['ea20', 'Técnico millonario', 'Gana 20 millones en sueldos a lo largo de la carrera.', 'earn', 2e7],
  ['wa100', 'El mejor pago', 'Alcanza un sueldo semanal de 100.000.', 'wage', 1e5],
  ['sc1', 'Buen ojo', 'Contrata a un ojeador.', 'scout', 1],
  ['sc3', 'Red de ojeadores', 'Ten 3 ojeadores contratados al mismo tiempo.', 'scout', 3],
  ['yo1', 'Semillero', 'Suma un juvenil a la cantera.', 'youth', 1],
  ['yo10', 'Fábrica de talentos', 'Ten 10 juveniles en la cantera al mismo tiempo.', 'youth', 10],
  ['buy75', 'Bombazo del mercado', 'Ficha a un jugador por 75 millones o más.', 'buy', 7.5e7],
  ['sell75', 'Negocio redondo', 'Vende a un jugador por 75 millones o más.', 'sell', 7.5e7],
  /* rendimiento */
  ['r9n10', 'Jugadores de selección', 'Tus jugadores suman 10 valoraciones de 9 o más en una temporada.', 'r9n', 10],
  ['r8d6', 'Noche de figuras', 'Seis jugadores de tu equipo alcanzan una valoración de 8 en un mismo partido.', 'r8d', 6],
  ['wr', 'Efectividad de élite', 'Mantén un 70 % de victorias con 200 partidos dirigidos o más.', 'wr', 1],
  ['avg', 'Ataque total', 'Completa una temporada de 40 partidos o más con 2,5 goles por partido.', 'avg', 1],
  ['dg50', 'Diferencia abismal', 'Alcanza una diferencia de 50 goles a favor en una temporada.', 'dg', 50],
  ['dg100', 'Otra categoría', 'Alcanza una diferencia de 100 goles a favor en una temporada.', 'dg', 100],
  ['ini30', 'Paso de campeón', 'Juega los primeros 30 partidos de una temporada sin perder.', 'ini', 30],
  ['ws38', 'Temporada de récord', 'Gana 38 partidos en una temporada.', 'ws', 38],
  ['gf125', 'Fútbol total', 'Marca 125 goles en una temporada.', 'gf', 125],
  ['gT750', 'Setecientos cincuenta gritos', 'Marca 750 goles a lo largo de la carrera.', 'gT', 750],
  ['gT1500', 'Historia del gol', 'Marca 1500 goles a lo largo de la carrera.', 'gT', 1500],
  ['olv', 'Noche para olvidar', 'Pierde un partido por 4 goles o más de diferencia.', 'olv', 4]
];
function files(fs, path, docs) {
  const out = [], root = path.join(docs, 'FIFA 16'), ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
  for (const a of ls(root)) if (/^\d+$/.test(a)) for (const c of ls(path.join(root, a, 'FIFA16'))) { const f = path.join(root, a, 'FIFA16', c, 'DATA'); try { if (fs.statSync(f).size > 1e6) out.push(f); } catch (e) {} }
  return out;
}
const sync = (fs, path, docs, stFile) => syncWith(fs, files(fs, path, docs), stFile, LIST, (b) => { const c = career(b); return c && facts(c); });
module.exports = { career, facts, sync, files, LIST };
