'use strict';
/* DriveClub en PC (driveclub-recomp): trofeos oficiales. El juego los desbloquea; hasta la 0.3 el port solo los anota en su registro (logs) y desde la 0.4 los
   guarda en data/user/trophies. Acá se leen los dos. Las imágenes son las del propio juego (trophy00.trp), copiadas una sola vez. */
const { pathToFileURL } = require('url');
const T = {
  1: ['La primera vez es única', 'Completa tu primer evento.'], 2: ['Miembro del club', 'Únete a un club o haz que alguien se una a uno creado por ti.'], 3: ['El primero de muchos', 'Supera tu primer duelo.'],
  4: ['Este es mío', 'Personaliza un vehículo.'], 5: ['Contendiente', 'Termina un desafío de piloto en lo más alto de la clasificación.'], 6: ['¡Y así comienza!', 'Envía un desafío a otro jugador.'],
  7: ['¡Subida de nivel!', 'Alcanza el nivel 2 de piloto.'], 8: ['5 y contando', 'Alcanza el nivel 5 de piloto.'], 9: ['Progreso', 'Alcanza el nivel 2 en un reconocimiento.'],
  10: ['A toda máquina', 'Completa un evento de punto a punto con una velocidad media de 161 km/h.'], 11: ['Cara a cara', 'Completa 50 duelos.'], 12: ['En el podio', 'Termina entre los 3 primeros en una carrera de 12 participantes.'],
  13: ['Pegado al de adelante', 'Aprovecha el rebufo de otro vehículo durante al menos 2000 metros en un solo evento.'], 14: ['Trabajo en equipo', 'Forma parte de un club de nivel 10 o superior.'], 15: ['Uno tras otro', 'Supera 3 tiempos objetivo en una sola contrarreloj.'],
  16: ['Larga distancia', 'Conduce al menos 483 km.'], 17: ['Dando que hablar', 'Alcanza el nivel 15 de piloto.'], 18: ['La vida empieza aquí', 'Alcanza el nivel 30 de piloto.'],
  19: ['Colección completa', 'Gana una carrera con cada clase de vehículo: Hot Hatch, Performance, Sports, Super e Hyper.'], 20: ['Imbatible', 'Gana 5 de tus propios desafíos individuales tras enviarlos a otro jugador.'], 21: ['Maestría', 'Alcanza el nivel 6 en un reconocimiento.'],
  22: ['Adicto al derrape', 'Acumula 1 millón de puntos de derrape.'], 23: ['Carrera limpia', 'Sube al podio en una carrera de 12 participantes sin perder fama por choques con otros pilotos.'], 24: ['De por vida', 'Conduce al menos 1610 km como miembro de un club.'],
  25: ['Bienvenido al límite', 'Alcanza el nivel 50 de piloto.'], 26: ['Al César lo que es del César', 'Alcanza el nivel 6 en un reconocimiento de cada tipo: juego, modo, vehículo y evento.']
};
/* recorridos: primer número, nombre y qué etapas tiene */
const CUPS = [[27, 'The Rookie Trophy'], [28, 'The Amateur Trophy'], [29, 'The Semi-Pro Trophy'], [30, 'The Professional Trophy'], [31, 'The Legend Trophy']];
const TOURS = [[32, 'Ignition'], [37, 'Photo-Finish'], [42, 'Redline'], [47, 'Elements'], [52, 'Apex'], [57, 'Sakura'], [62, 'Downforce'], [67, 'Midnight'], [72, 'Lamborghini'], [77, 'Pacesetter'], [82, 'Turbocharged'], [87, 'Evolution'], [92, 'Lamborghini Icons'], [97, 'Torque'], [102, 'RPM'], [107, 'Velocity'], [112, 'Horsepower'], [117, 'Unite In Speed']];
const SHORT = [[122, 'All Stars'], [125, 'AMG']];
const ST = { a: (n) => ['Principiante de ' + n, 'Gana una estrella en cualquier evento de «' + n + '».'], b: (n) => ['Promesa de ' + n, 'Desbloquea eventos adicionales en «' + n + '».'], c: (n) => ['Aspirante de ' + n, 'Desbloquea el evento de trofeo de «' + n + '».'], d: (n) => ['Campeón de ' + n, 'Gana el evento de trofeo de «' + n + '» en dificultad de estrella dorada.'], e: (n) => ['Experto de ' + n, 'Gana todas las estrellas de «' + n + '».'] };
for (const [i, n] of CUPS) T[i] = [n, 'Gana el evento «' + n + '» del recorrido en dificultad de estrella dorada.'];
for (const [i, n] of TOURS) [...'abcde'].forEach((k, j) => { T[i + j] = ST[k](n); });
for (const [i, n] of SHORT) [...'ade'].forEach((k, j) => { T[i + j] = ST[k](n); });
/* piden clubes o rivales en línea: solo se muestran si el juego llega a darlos */
const ONLINE = new Set([2, 5, 6, 14, 20, 24]);

const ls = (fs, d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
const parseLog = (t) => [...new Set([...String(t).matchAll(/^Runtime: trophy (\d{1,3}) unlocked/gm)].map((m) => +m[1]))].filter((i) => T[i]);
/* 8 letras y 128 fechas (microsegundos desde el año 1; 0 = sin desbloquear) */
function parseBin(b) {
  const o = {}; if (b.length !== 1032 || b.toString('latin1', 3, 8) !== 'RPHY1') return o;
  for (let i = 0; i < 128; i++) { const v = b.readBigUInt64LE(8 + i * 8); if (v && T[i]) { const s = Number((v - 0xdcbffeff2bc000n) / 1000000n); o[i] = s > 1e9 && s < 1e10 ? s : 0; } }
  return o;
}
function sync(fs, path, dir, stFile, icoDir) {
  let st = null, dirty = false; try { st = JSON.parse(fs.readFileSync(stFile, 'utf8')); } catch (e) {} if (!st || !st.u || !st.f) st = { u: {}, f: {} };
  const put = (i, t) => { if (st.u[i] === undefined || (t && t < st.u[i])) { st.u[i] = t; dirty = true; } }, ld = path.join(dir, 'logs');
  for (const n of ls(fs, ld).filter((x) => /^driveclub_[\d_]+\.log$/i.test(x)).sort()) {
    try { const f = path.join(ld, n), s = fs.statSync(f); if (st.f[n] === s.size || s.size > 64e6) continue; for (const i of parseLog(fs.readFileSync(f, 'latin1'))) put(i, Math.floor(s.mtimeMs / 1000)); st.f[n] = s.size; dirty = true; } catch (e) {}
  }
  const ud = path.join(dir, 'data', 'user', 'trophies');
  for (const a of ls(fs, ud)) for (const g of ls(fs, path.join(ud, a))) for (const x of ls(fs, path.join(ud, a, g))) if (/^\d+\.bin$/.test(x)) { try { const o = parseBin(fs.readFileSync(path.join(ud, a, g, x))); for (const i in o) put(i, o[i]); } catch (e) {} }
  if (dirty) { try { const t = stFile + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, stFile); } catch (e) {} }
  const ico = icons(fs, path, dir, icoDir);
  return Object.keys(T).map(Number).filter((i) => !ONLINE.has(i) || st.u[i] !== undefined).map((i) => ({ id: String(i), n: T[i][0], d: T[i][1], h: 0, ic: ico.has(i) ? pathToFileURL(path.join(icoDir, i + '.png')).href : '@', fb: '@', icg: '', u: st.u[i] !== undefined ? 1 : 0, t: st.u[i] || 0 }));
}
/* imágenes de los trofeos: van sin cifrar adentro de trophy00.trp */
function icons(fs, path, dir, out) {
  const have = () => new Set(ls(fs, out).map((x) => /^(\d+)\.png$/.exec(x)).filter(Boolean).map((m) => +m[1]));
  let h = have(); if (h.size > 100) return h;
  const c = []; try { const t = fs.readFileSync(path.join(dir, 'launcher.ini'), 'utf8'); for (const k of ['update', 'base']) { const m = new RegExp('^' + k + '=(.+?)\\s*$', 'm').exec(t); if (m) c.push(m[1]); } } catch (e) {}
  c.push(path.join(dir, '..', 'update'), path.join(dir, '..', 'game'));
  for (const d of c) {
    try {
      const b = fs.readFileSync(path.join(d, 'sce_sys', 'trophy', 'trophy00.trp')); if (b.readUInt32BE(0) !== 0xdca24d00) continue;
      const n = Math.min(2000, b.readUInt32BE(16)), es = b.readUInt32BE(20), o0 = b.readUInt32BE(4) >= 3 ? 96 : 64; fs.mkdirSync(out, { recursive: true });
      for (let i = 0; i < n; i++) { const o = o0 + i * es, m = /^TROP(\d{3})\.PNG\0/.exec(b.toString('latin1', o, o + 32)); if (!m || !T[+m[1]]) continue; const at = Number(b.readBigUInt64BE(o + 32)), len = Number(b.readBigUInt64BE(o + 40)); if (len < 2e6 && at + len <= b.length && b.readUInt32BE(at) === 0x89504e47) fs.writeFileSync(path.join(out, +m[1] + '.png'), b.slice(at, at + len)); }
      h = have(); if (h.size) return h;
    } catch (e) {}
  }
  return h;
}
const match = (nm) => /\bdriveclub(game)?\.exe\b/i.test(String(nm || ''));
module.exports = { sync, parseLog, parseBin, icons, match, T, ONLINE };
