'use strict';
/* FIFA 17, modo historia (El Trayecto): lee la partida guardada (solo lectura). El juego guarda sus variables de historia como
   una lista "strydk", cantidad, y por cada una: nombre terminado en 0 y su valor (double). */
const { syncWith } = require('./flsave.js');
const TAG = Buffer.from('strydk\0', 'latin1');
function vars(b) {
  if (!Buffer.isBuffer(b) || b.length < 1000 || b.toString('latin1', 0, 8) !== 'FBCHUNKS' || b.indexOf('SaveType_Story') < 0) return null;
  for (let o = b.indexOf(TAG); o >= 0; o = b.indexOf(TAG, o + 1)) {
    let p = o + TAG.length; if (p + 4 > b.length) break; const n = b.readUInt32LE(p); p += 4; if (n < 100 || n > 20000) continue;
    const V = {}; let i = 0; for (; i < n; i++) { const e = b.indexOf(0, p); if (e <= p || e - p > 120 || e + 9 > b.length) break; const v = b.readDoubleLE(e + 1); V[b.toString('latin1', p, e)] = Number.isFinite(v) ? v : 0; p = e + 9; }
    if (i === n && V.StoryCurrentCheckpoint !== undefined) return V;
  }
  return null;
}
function facts(b) {
  const V = vars(b); if (!V) return null; const v = (k) => V[k] || 0, on = (...k) => k.some((x) => v(x) > 0) ? 1 : 0, act3 = Object.keys(V).some((k) => /^3_SC_/.test(k) && V[k] > 0);
  const club = v('HeroParentTeamId') > 0, gl = v('HeroPlayerTotalGoalsInEPL');
  return {
    kid: on('HeroScoredPenaltyAsKid'), club: club ? 1 : 0, top: club && v('HeroAcademyRank') === 1 ? 1 : 0, gira: on('PreseasonMatch1') && on('PreseasonMatch2') && on('PreseasonMatch3') ? 1 : 0,
    debut: on('BGMDebut', 'POST_DEBUT_MATCH'), gol: v('HeroSeasonDataGoals'), hat: v('HeroSeasonDataHatTricks'), mvp: on('HERO_MAN_OF_MATCH_AWARD', 'HeroManOfMatchAward'), jefe: on('ManagerRatingAtMax'),
    cedido: on('HeroLoanTeamId', 'HeroOnLoan'), vuelta: on('ALEX_RECALLED') || act3 ? 1 : 0, fans: v('FanFollowship'), valor: v('HeroTransferValue'), marca: on('ChosenSponsorshipBootId'),
    abuelo: v('GrandfatherGoals') > 0 && gl > v('GrandfatherGoals') ? 1 : 0, asis: v('HeroPlayerTotalAssistsInEPL') + v('HeroPlayerTotalAssistsInChamp'), final: on('FACupFinalsOppTeam'), copa: on('WonFACup'), liga: on('HeroDidClinchEPLTitle'), fin: on('3_SC_2500')
  };
}
/* id, nombre, descripción, dato, meta, ícono (los tres con * son los oficiales que se pueden comprobar en la partida) */
const LIST = [
  ['kid', 'Sangre fría', 'Marca el penal en la final infantil.', 'kid', 1, 'penal'],
  ['club', 'Un sueño cumplido', 'Supera la prueba y firma con un club de la Premier League.', 'club', 1, 'maletin'],
  ['top', 'El mejor de la prueba', 'Termina la prueba en el primer puesto.', 'top', 1, 'podio'],
  ['gira', 'Con las valijas listas', 'Completa los tres partidos de la gira de pretemporada.', 'gira', 1, 'avion'],
  ['debut', 'Debut soñado', 'Debuta oficialmente con tu club.', 'debut', 1, 'camiseta'],
  ['gol', 'El primero de muchos', 'Marca tu primer gol de la temporada.', 'gol', 1, 'balon'],
  ['cedido', 'Un paso atrás', 'Sal cedido a otro club.', 'cedido', 1, 'casa'],
  ['hat', 'Tarde de Hunter', 'Marca tres goles en un mismo partido.', 'hat', 1, 'sombrero'],
  ['mvp', 'Figura del partido', 'Gana el premio al jugador del partido.', 'mvp', 1, 'corona'],
  ['jefe', 'Hombre de confianza', 'Lleva al máximo la valoración del entrenador.', 'jefe', 1, 'tactica'],
  ['asis', 'Buen compañero', 'Da 5 asistencias en la liga.', 'asis', 5, 'pase'],
  ['fans', 'Estrella de las redes sociales', 'Llega a los 50.000 seguidores.', 'fans', 50000, 'corazon'], /* * */
  ['valor', 'Difícil de conseguir', 'Alcanza un valor de transferencia de 8 millones.', 'valor', 8e6, 'venta'], /* * */
  ['vuelta', 'De vuelta en casa', 'Regresa a tu club después de la cesión.', 'vuelta', 1, 'flecha'],
  ['marca', 'Cara de la marca', 'Firma tu contrato de botines.', 'marca', 1, 'botin'],
  ['abuelo', 'Orgullo de familia', 'Supera la marca de goles de Jim Hunter en la liga.', 'abuelo', 1, 'fuego'],
  ['final', 'Camino a Wembley', 'Llega a la final de la FA Cup.', 'final', 1, 'bandera'],
  ['copa', 'Gloria en Wembley', 'Gana la FA Cup.', 'copa', 1, 'copa'],
  ['liga', 'Campeón de Inglaterra', 'Gana la Premier League.', 'liga', 1, 'plato'],
  ['fin', 'Lo mejor está por venir', 'Completa El Trayecto.', 'fin', 1, 'supercopa'] /* * */
];
const icon = (x) => x[5] + '.svg';
const match = (nm) => /\bfifa\s*_?17\b|\bfifa17\.exe/i.test(String(nm || ''));
function files(fs, path, docs) { const d = path.join(docs, 'FIFA 17', 'settings'); try { return fs.readdirSync(d).filter((f) => /^Story\d+A?$/i.test(f)).map((f) => path.join(d, f)); } catch (e) { return []; } }
const sync = (fs, path, docs, stFile) => syncWith(fs, files(fs, path, docs), stFile, LIST, facts, (x) => 'img/f17/' + icon(x));
module.exports = { vars, facts, files, sync, match, icon, LIST };
