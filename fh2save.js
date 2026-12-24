'use strict';
/* Forza Horizon 2 en PC (Azimuth): el port no tiene logros, así que se calculan con la partida guardada (solo lectura).
   Qué dato de la partida corresponde a cada logro se sabe gracias a github.com/Trinculo54/fh2-achievements; este código es propio.
   Quedan afuera los que piden jugar en línea y los que la partida no registra. */
const crypto = require('crypto');
const { syncWith } = require('./flsave.js');

/* ---------- lector mínimo de SQLite: recorre una tabla entera ---------- */
function sqlite(b) {
  if (b.toString('latin1', 0, 15) !== 'SQLite format 3') return null;
  let ps = b.readUInt16BE(16); if (ps === 1) ps = 65536; const us = ps - b[20];
  const vi = (o) => { let v = 0; for (let i = 0; i < 8; i++) { const c = b[o + i]; v = v * 128 + (c & 127); if (c < 128) return [v, o + i + 1]; } return [v * 256 + b[o + 8], o + 9]; };
  const rec = (p) => {
    let [hl, o] = vi0(p, 0); const t = []; while (o < hl) { let x; [x, o] = vi0(p, o); t.push(x); }
    let d = hl; return t.map((x) => {
      if (x === 0) return null; if (x === 8) return 0; if (x === 9) return 1;
      if (x >= 12) { const n = (x - (x % 2 ? 13 : 12)) / 2, v = x % 2 ? p.toString('utf8', d, d + n) : p.slice(d, d + n); d += n; return v; }
      const n = [0, 1, 2, 3, 4, 6, 8, 8][x]; if (d + n > p.length) throw new Error('registro'); const v = x === 7 ? p.readDoubleBE(d) : x === 6 ? Number(p.readBigInt64BE(d)) : p.readIntBE(d, n); d += n; return v;
    });
  };
  const vi0 = (p, o) => { let v = 0; for (let i = 0; i < 8; i++) { const c = p[o + i]; if (c === undefined) throw new Error('fin'); v = v * 128 + (c & 127); if (c < 128) return [v, o + i + 1]; } return [v * 256 + p[o + 8], o + 9]; };
  const walk = (pg, f, deep) => {
    if (deep > 20 || pg < 1 || pg * ps > b.length) throw new Error('página');
    const s = (pg - 1) * ps, h = s + (pg === 1 ? 100 : 0), ty = b[h], n = b.readUInt16BE(h + 3);
    if (ty === 5) { for (let i = 0; i < n; i++) walk(b.readUInt32BE(s + b.readUInt16BE(h + 12 + i * 2)), f, deep + 1); return walk(b.readUInt32BE(h + 8), f, deep + 1); }
    if (ty !== 13) throw new Error('tipo');
    for (let i = 0; i < n; i++) {
      let o = s + b.readUInt16BE(h + 8 + i * 2), len, id; [len, o] = vi(o); [id, o] = vi(o);
      const mx = us - 35, mn = Math.floor((us - 12) * 32 / 255) - 23; let loc = len;
      if (len > mx) { const k = mn + (len - mn) % (us - 4); loc = k <= mx ? k : mn; }
      const parts = [b.slice(o, o + loc)]; let got = loc, nx = len > loc ? b.readUInt32BE(o + loc) : 0;
      for (let g = 0; nx && got < len && g < 1e5; g++) { const q = (nx - 1) * ps; nx = b.readUInt32BE(q); const m = Math.min(us - 4, len - got); parts.push(b.slice(q + 4, q + 4 + m)); got += m; }
      f(id, rec(parts.length > 1 ? Buffer.concat(parts) : parts[0]));
    }
  };
  const T = {}; walk(1, (_id, r) => { if (r[0] === 'table') T[r[1]] = { root: r[3], sql: String(r[4]) }; }, 0);
  /* filas como objetos; la clave entera de la tabla viaja aparte del registro */
  return (name) => {
    const t = T[name]; if (!t) return []; const cols = [];
    for (const l of t.sql.slice(t.sql.indexOf('(') + 1, t.sql.lastIndexOf(')')).split(/,(?![^(]*\))/)) { const m = /^\s*[["]?(\w+)[\]"]?\s*([^]*)$/.exec(l); if (m && !/^(primary|unique|check|foreign|constraint)$/i.test(m[1])) cols.push([m[1], /integer\s+primary\s+key/i.test(m[2])]); }
    const out = []; walk(t.root, (id, r) => { const o = {}; cols.forEach(([c, pk], i) => { o[c] = pk ? id : r[i]; }); out.push(o); }, 0); return out;
  };
}
/* ---------- los otros dos archivos ---------- */
/* ProfileData: árbol de estadísticas -> { 'Main/XP': 1234 } */
function profile(b) {
  const out = {}; if (b.toString('latin1', 0, 4) !== 'ssmc') return out; let o = 8;
  const node = (up, deep) => {
    if (deep > 16) throw new Error('hondo'); const n = b.readUInt32LE(o); if (n > 256) throw new Error('nombre');
    const k = (up ? up + '/' : '') + b.toString('latin1', o + 4, o + 4 + n); o += 4 + n + 5; const t = b.readUInt32LE(o); o += 4;
    if (t === 15) { const c = b.readUInt32LE(o); o += 4; for (let i = 0; i < c; i++) node(k, deep + 1); } else if (t < 2) out[k] = b[o++];
    else if (t === 3 || t === 7) { out[k] = b.readInt32LE(o); o += 4; } else if (t === 4) { out[k] = Number(b.readBigUInt64LE(o)); o += 8; } else if (t === 9) { out[k] = b.readFloatLE(o); o += 4; } else if (t === 12) o += 4 + 2 * b.readUInt32LE(o); else throw new Error('tipo ' + t);
  };
  try { const c = b.readUInt32LE(o); o += 4; for (let i = 0; i < c; i++) node('', 0); } catch (e) {}
  return out;
}
/* SaveState: XML plano de objetos con propiedades */
function state(t) {
  const out = {}; let cur = null;
  for (const m of String(t).matchAll(/<Object Id="([^"]*)" Type="([^"]*)"|<Property Name="([^"]*)" Value="([^"]*)"/g)) { if (m[1] !== undefined) cur = out[m[1]] = { _t: m[2] }; else if (cur) cur[m[3]] = m[4]; }
  return out;
}
/* ---------- datos fijos del juego ---------- */
const set = (s) => { const o = new Set(); for (const p of s.split(',')) { const [a, z] = p.split('-').map(Number); for (let i = a; i <= (z || a); i++) o.add(i); } return o; };
const RAIN = set('223,235,248,264,272,276-277,286,290,295,302,346,357,359,362,370,382,387,391,397-398,404,407,412,435,449-450,455,463,476,482-483,489,501,509,512,518,526,528,560,568,601,607,609,614-615,617,625,638,642,650,654,657,664,678,689,694,701-702,707,726,735,738,745,747,754,764-766,770-771,773,778,787,791,811,813,824,826,832,862,865-866,878,883,887,890,915,917,921-923,933,936,938-942,946,948,950,964-965,967,970-971,973,975-976,979-980,987-989,992-993,995,999-1000,1005-1006');
const STORM = set('223,235,248,264,272,276-277,286,290,295,302,346,357,359,362,370,382,387,391,397-398,404,407,412,435,449-450,455,463,476,483,489,501,509,512,518,526,528,560,602,607,614-615,625,638,642,654,657,664,678,689,694,701,707,726,735,738,745,747,754,764-766,770-771,773,778,787,791,801,811,813,824,826,832,862,866,878,883,887,890,915,917,921-923,933,936,938-942,946,948,950,964-965,967,970,973,975-976,979-980,987-989,992-993,995,999-1000,1005-1006');
/* carreras de campeonato agrupadas por tipo de auto (28) */
const TYPES = '273-276,390-393,503-506,635-638,748-751,861-864|277-280,398-401,511-514,643-646,756-759,869-872|281-284,374-377,487-490,619-622,732-735,845-848|265-268,342-345,455-458,587-590,700-703,813-816|302-305,423-426,536-539,668-671,781-784,894-897|269-272,378-381,491-494,623-626,736-739,849-852|257-260,403-406,516-519,648-651,761-764,874-877|261-264,415-418,528-531,660-663,773-776,886-889|310-313,334-337,447-450,579-582,692-695,805-808|314-317,346-349,459-462,591-594,704-707,817-820|306-309,394-397,507-510,639-642,752-755,865-868|221-224,370-373,483-486,615-618,728-731,841-844|229-232,330-333,443-446,575-578,688-691,801-804|225-228,411-414,524-527,656-659,769-772,882-885|298-301,358-361,471-474,603-606,716-719,829-832|1-4,326-329,439-442,571-574,684-687,797-800|5-6,211-212,350-353,463-466,595-598,708-711,821-824|249-252,318-321,431-434,563-566,676-679,789-792|253-256,382-385,495-498,627-630,740-743,853-856|245-248,322-325,435-438,567-570,680-683,793-796|241-244,338-341,451-454,583-586,696-699,809-812|237-240,362-365,475-478,607-610,720-723,833-836|233-236,386-389,499-502,631-634,744-747,857-860|217-220,366-369,479-482,611-614,724-727,837-840|213-216,407-410,520-523,652-655,765-768,878-881|288-291,354-357,467-470,599-602,712-715,825-828|285-287,293,419-422,532-535,664-667,777-780,890-893|294-297,427-430,540-543,672-675,785-788,898-901'.split('|').map(set);
const BL12 = set('1-19,31-41'), BL45 = set('59-66'), GAUNT = set('220-225');
function facts(d) {
  const db = sqlite(d.PlayerDatabase.slice(d.PlayerDatabase.indexOf('SQLite format 3'))), P = profile(d.ProfileData), S = state(d.SaveState.toString('utf8')); if (!db || !S.CareerState) return null;
  const tb = (n) => { try { return db(n); } catch (e) { return []; } }, st = (k) => +P[k] || 0, yes = (o, k) => S[o] && S[o][k] === 'true' ? 1 : 0, ids = (l, k) => new Set(l.map((r) => r[k])), F = {};
  const cc = tb('Career_ChampionshipsCompleted'), won = new Set([...ids(cc.filter((r) => r.Won), 'CampaignId'), ...ids(tb('Career_ChampionshipsWon'), 'CampaignId')]);
  const ic = tb('IslandCareer_ChampionshipsCompleted'), iwon = new Set([...ids(ic.filter((r) => r.Won), 'CampaignId'), ...ids(tb('IslandCareer_ChampionshipsWon'), 'CampaignId')]), idone = ids(ic, 'CampaignId');
  const ev = tb('Career_EventResults').filter((r) => r.Place > 0), w = ids(ev.filter((r) => r.Place === 1), 'EventId');
  for (const c of ['Festival', 'Sisteron', 'Nice', 'SaintMartin', 'Castelletto', 'Montellino', 'SanGimignano']) F['v' + c] = yes('iestate', 'Introduced' + c);
  F.xp = st('Main/XP'); F.pulsera = F.vFestival || F.xp > 0 ? 1 : 0; F.viajes = st('CompareStats/RoadTripEventsCompleted');
  F.carreras = st('CompareStats/CarChampionshipEventsWon'); F.camps = new Set(ids(cc, 'CampaignId')).size; F.campsG = Math.max(won.size, st('CompareStats/CarChampionshipsWon'));
  F.campeon = yes('CareerState', 'WonFirstFinal') || w.has(201) ? 1 : 0;
  const ok = (id) => S[id] && /^(Collected|Restored)$/.test(S[id].State) ? 1 : 0; F.granerosI = ok('pdlc_barn_find_01'); F.graneros = 0; for (let i = 1; i <= 10; i++) F.graneros += ok('barn_find_' + String(i).padStart(2, '0'));
  const gar = tb('Career_Garage').length; F.autos = Math.max(gar, st('CompareStats/CarsInGarage')); F.compra = gar > F.graneros + F.granerosI + 1 ? 1 : 0;
  F.habil = st('Main/NumSkillTokens'); F.calles = st('CompareStats/RoadsDiscovered'); F.fotos = Math.max(tb('PhotoCaptures').length, st('CompareStats/PhotoChallengesCompleted'));
  F.carteles = 0; F.cartelesI = 0; for (const k in S) if (S[k]._t === 'DiscountBoardSaveState' && S[k].State === 'Collected') { if (/^discount_board_(travel|xp)_/.test(k)) F.carteles++; else if (/^island_/.test(k)) F.cartelesI++; }
  const bl = tb('BucketListProgress').filter((r) => r.Completed); F.lista = bl.filter((r) => BL12.has(r.ChallengeId)).length; F.listaI = bl.filter((r) => BL45.has(r.ChallengeId)).length;
  F.lluvia = ev.some((r) => RAIN.has(r.EventId)) ? 1 : 0; F.tren = w.has(92) ? 1 : 0; F.tipos = TYPES.filter((t) => [...t].some((e) => w.has(e))).length;
  F.isla = S.islandiestate && S.islandiestate.IEState === 'Complete' || yes('islandiestate', 'HasAwardedInitialCar') ? 1 : 0;
  F.campsI = idone.size; F.campsIG = iwon.size; F.campeonI = yes('CareerState', 'WonFirstIslandFinal') || w.has(937) ? 1 : 0;
  F.gaunt = Math.max([...idone].filter((c) => GAUNT.has(c)).length, st('Island/IronManEventsEntered')); F.gauntG = [...iwon].filter((c) => GAUNT.has(c)).length;
  F.callesI = st('Island/RoadsDiscovered'); F.tormenta = [...w].filter((e) => STORM.has(e)).length;
  return F;
}
/* id, nombre, descripción, dato, meta */
const LIST = [
  ['festival', 'Bienvenido a Horizon Europa', 'Llega al festival Horizon.', 'vFestival', 1],
  ['sisteron', 'Bienvenido a Sisteron', 'Llega a Sisteron por primera vez.', 'vSisteron', 1],
  ['nice', 'Bienvenido a Niza', 'Llega a Niza por primera vez.', 'vNice', 1],
  ['smartin', 'Bienvenido a Saint-Martin', 'Llega a Saint-Martin por primera vez.', 'vSaintMartin', 1],
  ['castel', 'Bienvenido a Castelletto', 'Llega a Castelletto por primera vez.', 'vCastelletto', 1],
  ['monte', 'Bienvenido a Montellino', 'Llega a Montellino por primera vez.', 'vMontellino', 1],
  ['sgio', 'Bienvenido a San Giovanni', 'Llega a San Giovanni por primera vez.', 'vSanGimignano', 1],
  ['viaje', 'Espíritu viajero', 'Completa un viaje por carretera.', 'viajes', 1],
  ['pAma', 'Pulsera amarilla', 'Obtén la pulsera amarilla.', 'pulsera', 1],
  ['pVer', 'Pulsera verde', 'Obtén la pulsera verde.', 'xp', 210000],
  ['pRos', 'Pulsera rosa', 'Obtén la pulsera rosa.', 'xp', 810000],
  ['pVio', 'Pulsera violeta', 'Obtén la pulsera violeta.', 'xp', 1410000],
  ['pOro', 'Pulsera dorada', 'Obtén la pulsera dorada.', 'xp', 2910000],
  ['c1', 'La primera de muchas', 'Gana tu primera carrera de campeonato.', 'carreras', 1],
  ['n1', 'Número uno', 'Gana un campeonato.', 'campsG', 1],
  ['c25', 'Fanático de Horizon', 'Completa 25 campeonatos.', 'camps', 25],
  ['c100', 'Entusiasta de Horizon', 'Completa 100 campeonatos.', 'camps', 100],
  ['c168', 'Todas tus carreras son nuestras 2.0', 'Completa los 168 campeonatos.', 'camps', 168],
  ['campeon', 'Campeón de Horizon', 'Conviértete en el campeón de Horizon.', 'campeon', 1],
  ['nuevo', 'Olor a auto nuevo', 'Compra tu primer auto.', 'compra', 1],
  ['a50', 'Amante de los autos', 'Reúne 50 autos en tu garaje.', 'autos', 50],
  ['a175', 'Digno de un sultán', 'Reúne 175 autos en tu garaje.', 'autos', 175],
  ['h5', 'Licencia para la destreza', 'Gana 5 puntos de habilidad.', 'habil', 5],
  ['h65', 'Destreza a sangre fría', 'Gana 65 puntos de habilidad.', 'habil', 65],
  ['b25', 'Rebajas de verano', 'Rompe 25 carteles de recompensa.', 'carteles', 25],
  ['b150', 'Rompe todo', 'Rompe todos los carteles de recompensa.', 'carteles', 150],
  ['calles', 'GPS humano', 'Recorre todas las calles del juego.', 'calles', 315],
  ['gran', 'Cazador de reliquias', 'Restaura 10 autos hallados en graneros.', 'graneros', 10],
  ['foto', 'Fotógrafo', 'Fotografía 100 autos distintos para Horizon Promo.', 'fotos', 100],
  ['l1', '¡Uno menos!', 'Completa un desafío individual de las dos primeras listas de deseos.', 'lista', 1],
  ['l15', 'Lista en marcha', 'Completa 15 desafíos de las dos primeras listas de deseos.', 'lista', 15],
  ['l30', 'Descansa en paz', 'Completa los 30 desafíos individuales de las dos primeras listas de deseos.', 'lista', 30],
  ['lluvia', 'Maestro de la lluvia', 'Completa tu primera carrera bajo la lluvia.', 'lluvia', 1],
  ['tren', 'El tren va en vano', 'Vence al tren en un evento de exhibición.', 'tren', 1],
  ['multi', 'Multidisciplinario', 'Gana un evento con cada tipo de auto.', 'tipos', 28]
];
const ISLAND = [
  ['iLlega', 'Bienvenido a Storm Island', 'Llega a Storm Island.', 'isla', 1],
  ['i1', 'Hacia la jungla', 'Gana tu primer campeonato en Storm Island.', 'campsIG', 1],
  ['i5', 'Choca esos cinco', 'Gana 5 campeonatos en Storm Island.', 'campsIG', 5],
  ['i30', '¡Tenemos que volver!', 'Completa todos los campeonatos de Storm Island.', 'campsI', 30],
  ['iCam', 'Campeón de Storm Island', 'Gana la final de Storm Island.', 'campeonI', 1],
  ['iG1', 'Sobrevive al Gauntlet', 'Completa tu primer evento Gauntlet.', 'gaunt', 1],
  ['iG6', 'Maestro del Gauntlet', 'Gana todos los eventos Gauntlet.', 'gauntG', 6],
  ['iCal', 'Explorador de la isla', 'Recorre todas las calles de Storm Island.', 'callesI', 50],
  ['iCar', '¡A romperlos todos!', 'Rompe todos los carteles de bonificación de Storm Island.', 'cartelesI', 25],
  ['iL1', '¡Hecho!', 'Completa tu primer desafío de la lista de deseos de Storm Island.', 'listaI', 1],
  ['iL8', '¡Nos vemos en otra vida!', 'Completa todos los desafíos de la lista de deseos de Storm Island.', 'listaI', 8],
  ['iGra', 'Tesoro tropical', 'Encuentra y restaura el auto escondido en Storm Island.', 'granerosI', 1],
  ['iTor', 'Rompetormentas', 'Gana 5 eventos en plena tormenta.', 'tormenta', 5]
];
/* la partida más reciente: data/titles/1A96545B/saves/player-1/User_<id>/revisions/<número>/ con su lista de archivos y firmas (commit) */
function newest(fs, path, dir) {
  const root = path.join(dir, 'data', 'titles', '1A96545B', 'saves', 'player-1'), ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } }; let best = null;
  for (const u of ls(root)) if (/^User_[0-9a-f]+$/i.test(u)) {
    const d = path.join(root, u, 'revisions');
    for (const r of ls(d).filter((x) => /^[0-9a-f]{16}$/i.test(x)).sort().slice(-2)) { const f = path.join(d, r, 'commit'); try { const m = fs.statSync(f).mtimeMs; if (!best || m > best.m) best = { f, m }; } catch (e) {} }
  }
  return best && best.f;
}
function load(fs, path, commit) {
  const o = {}; for (const m of fs.readFileSync(commit, 'utf8').matchAll(/^([0-9a-f]{64}) (\d+) (PlayerDatabase|ProfileData|SaveState)\s*$/gm)) { const b = fs.readFileSync(path.join(path.dirname(commit), 'data', m[3])); if (b.length !== +m[2] || crypto.createHash('sha256').update(b).digest('hex') !== m[1]) return null; o[m[3]] = b; }
  return o.PlayerDatabase && o.ProfileData && o.SaveState ? o : null;
}
const match = (nm) => /\bazimuth\.exe\b/i.test(String(nm || '')) && /horizon\s*2|\bfh2\b/i.test(nm);
function sync(fs, path, dir, stFile) {
  let isl = false; try { isl = /StormIsland/i.test(fs.readFileSync(path.join(dir, 'data', 'azimuth.ini'), 'latin1').replace(/\0/g, '')); } catch (e) {}
  const L = isl ? LIST.concat(ISLAND) : LIST, c = newest(fs, path, dir);
  return syncWith(fs, c ? [c] : [], stFile, L, () => { const d = load(fs, path, c); return d && facts(d); }, () => '@') || L.map(([id, n, d]) => ({ id, n, d, h: 0, ic: '@', icg: '', u: 0, t: 0, pr: 0 }));
}
module.exports = { sqlite, profile, state, facts, newest, load, sync, match, LIST, ISLAND, TYPES, RAIN, STORM };
