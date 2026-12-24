'use strict';
/* Crash of the Titans: lee la partida guardada (solo lectura) y calcula los logros.
   Las condiciones siguen a los logros originales del juego; el archivo es big-endian, de 1509 bytes y sin cifrar. */
const { syncWith } = require('./flsave.js');
const SIZE = 1509, u = (b, o) => b.readUInt32BE(o), list = (b, o, n) => { const s = new Set(); for (let i = 0; i < n; i++) { const v = b.readInt32BE(o + i * 4); if (v !== -1) s.add(v); } return s; };
const STRONG = [30, 31, 32, 33, 34], HEAVY = [35, 36], SHOT = [37, 38, 39], CAP = [40, 41], MINION = [50, 51, 52, 53, 54, 55], ALL = [...STRONG, ...HEAVY, ...SHOT, ...CAP, 42, 43, 44];
function facts(b) {
  if (!Buffer.isBuffer(b) || b.length !== SIZE || u(b, 0) !== SIZE) return null;
  const eps = list(b, 0x94, 20), art = list(b, 0xe4, 20), bio = list(b, 0x134, 20), rooms = list(b, 0x184, 20), mv = list(b, 0x1d4, 27), sk = list(b, 0x290, 20);
  if ([...eps].some((x) => x < 0 || x > 19)) return null;
  const st = (n) => u(b, 0x46c + 4 * n), sum = (a) => a.reduce((t, n) => t + st(n), 0), F = {};
  const has = (a, z) => { for (let i = a; i <= z; i++) if (!eps.has(i)) return 0; return 1; };
  F.eps = eps.size; F.isla = has(0, 3); F.templo = has(3, 3); F.aserradero = has(4, 6); F.lava = has(6, 6); F.playa = has(7, 9); F.fabrica = has(10, 12); F.arbol = has(13, 16); F.fin = has(19, 19);
  let g = 0, si = 0, me = 0, pts = 0; for (let i = 0; i < 20; i++) { const m = Math.min(4, u(b, 0x3c4 + 8 * i)); pts += m; if (m >= 4) g++; if (m >= 3) si++; if (m >= 1) me++; }
  F.oro = g; F.plata = si; F.med = me;
  let id = 0; for (let i = 0; i < 20; i++) if (b[0x3c8 + 8 * i] & 0x80) id++;
  F.idolos = id; F.salas = rooms.size; F.bios = bio.size;
  sk.delete(21); F.trajes = sk.size; F.halloween = sk.has(24) ? 1 : 0; F.enamorados = sk.has(23) ? 1 : 0;
  F.salud = mv.has(12) ? 1 : 0; F.patada = mv.has(2) ? 1 : 0; const m2 = mv.size - F.patada; F.mov = m2;
  F.fuertes = sum(STRONG); F.dom = sum([...STRONG, ...HEAVY, ...SHOT]); F.tiro = sum(SHOT); F.cap = sum(CAP); F.todas = sum(ALL);
  F.esp = ALL.filter((n) => st(n) > 0).length; F.esp5 = ALL.filter((n) => st(n) >= 5).length; F.maxc = Math.max(...ALL.map(st));
  F.yuk = st(42) ? 1 : 0; F.uka = st(43) ? 1 : 0; F.nina = st(44) ? 1 : 0;
  F.min = sum(MINION); F.cajas = st(45); F.vidas = st(81); F.gracias = st(79); F.charlas = st(80); F.mojo = st(21);
  const t = b.readFloatBE(0x468); F.horas = t > 0 && t < 1e8 ? t / 3600 : 0;
  /* mismo cálculo que hace el juego: 187 puntos en total */
  F.pct = Math.floor((art.size + bio.size + rooms.size + sk.size + 1 + m2 + 1 + pts) / 187 * 100);
  return F;
}
/* id, nombre, descripción, dato, meta, ícono */
const LIST = [
  /* aventura */
  ['e1', 'Primer salto', 'Completa el primer episodio.', 'eps', 1, 'huella'],
  ['isla', 'Guardián de la isla', 'Completa los episodios de la isla Wumpa.', 'isla', 1, 'palmera'],
  ['templo', 'Secretos del templo', 'Completa el episodio del templo.', 'templo', 1, 'templo'],
  ['e5', 'En marcha', 'Completa 5 episodios.', 'eps', 5, 'huella'],
  ['aserradero', 'Árbol caído', 'Completa los episodios del aserradero.', 'aserradero', 1, 'tronco'],
  ['lava', 'Desvío ardiente', 'Completa el episodio de la lava.', 'lava', 1, 'volcan'],
  ['playa', 'Desembarco', 'Completa los episodios de la playa.', 'playa', 1, 'sombrilla'],
  ['e10', 'Mitad del camino', 'Completa 10 episodios.', 'eps', 10, 'huella'],
  ['fabrica', 'Fin de la producción', 'Completa los episodios de la fábrica.', 'fabrica', 1, 'fabrica'],
  ['e15', 'Sin mirar atrás', 'Completa 15 episodios.', 'eps', 15, 'huella'],
  ['arbol', 'Hasta la copa', 'Completa los episodios del árbol gigante.', 'arbol', 1, 'arbol'],
  ['fin', 'Venganza cumplida', 'Completa el último episodio de la historia.', 'fin', 1, 'trofeo'],
  /* criaturas */
  ['d1', 'A la carga', 'Domina una criatura.', 'todas', 1, 'garra'],
  ['d10', 'Buen jinete', 'Domina 10 criaturas.', 'todas', 10, 'garra'],
  ['d50', 'Domador', 'Domina 50 criaturas.', 'todas', 50, 'garra'],
  ['d150', 'Señor de las bestias', 'Domina 150 criaturas.', 'todas', 150, 'garra'],
  ['d300', 'Titán entre titanes', 'Domina 300 criaturas.', 'todas', 300, 'garra'],
  ['d500', 'La isla te obedece', 'Domina 500 criaturas.', 'todas', 500, 'garra'],
  ['f13', 'Docena de fraile', 'Domina 13 criaturas fuertes.', 'fuertes', 13, 'puno'],
  ['f75', 'Encantador de monstruos', 'Domina 75 criaturas fuertes o de ataque a distancia.', 'dom', 75, 'puno'],
  ['t20', 'Puntería fina', 'Domina 20 criaturas de ataque a distancia.', 'tiro', 20, 'diana'],
  ['t60', 'Francotirador', 'Domina 60 criaturas de ataque a distancia.', 'tiro', 60, 'diana'],
  ['c1', 'Peso pesado', 'Domina a un capitán.', 'cap', 1, 'yunque'],
  ['c10', 'El más grande del lugar', 'Domina 10 capitanes.', 'cap', 10, 'yunque'],
  ['c30', 'Cazador de colosos', 'Domina 30 capitanes.', 'cap', 30, 'yunque'],
  ['s3', 'Variedad', 'Domina 3 especies distintas.', 'esp', 3, 'pata'],
  ['s8', 'Naturalista', 'Domina 8 especies distintas.', 'esp', 8, 'pata'],
  ['s15', 'Menú de degustación', 'Domina al menos una vez a cada una de las 15 criaturas.', 'esp', 15, 'pata'],
  ['s15x5', 'Banquete brutal', 'Domina 5 veces a cada una de las 15 criaturas.', 'esp5', 15, 'corona'],
  ['m25', 'Favorita de la casa', 'Domina 25 veces a la misma criatura.', 'maxc', 25, 'corazon'],
  ['m75', 'Inseparables', 'Domina 75 veces a la misma criatura.', 'maxc', 75, 'corazon'],
  ['yuk', 'Pato, pato, pulpo', 'Domina al Yuktopus.', 'yuk', 1, 'tentaculo'],
  ['uka', 'Mucho ruido', 'Domina a Uka Uka.', 'uka', 1, 'tiki'],
  ['nina', 'Manos pegajosas', 'Domina a la Arachnina.', 'nina', 1, 'arana'],
  /* combate y exploración */
  ['x50', 'Limpieza general', 'Derrota a 50 esbirros.', 'min', 50, 'golpe'],
  ['x200', 'Maestro del daño', 'Derrota a 200 esbirros.', 'min', 200, 'golpe'],
  ['x600', 'Uno contra todos', 'Derrota a 600 esbirros.', 'min', 600, 'golpe'],
  ['x1500', 'Ejército vencido', 'Derrota a 1500 esbirros.', 'min', 1500, 'golpe'],
  ['b25', 'Frágil', 'Rompe 25 cajas.', 'cajas', 25, 'caja'],
  ['b100', 'Locura por las cajas', 'Rompe 100 cajas.', 'cajas', 100, 'caja'],
  ['b300', 'Ni una en pie', 'Rompe 300 cajas.', 'cajas', 300, 'caja'],
  ['v5', 'Cinco de cinco', 'Consigue 5 vidas extra.', 'vidas', 5, 'vida'],
  ['v9', 'Como un gato', 'Consigue 9 vidas extra.', 'vidas', 9, 'vida'],
  ['v15', 'Sigue con vida', 'Consigue 15 vidas extra.', 'vidas', 15, 'vida'],
  ['v40', 'Inmortal', 'Consigue 40 vidas extra.', 'vidas', 40, 'vida'],
  /* mojo y mejoras */
  ['j100', 'Energía ancestral', 'Reúne 100.000 de mojo.', 'mojo', 1e5, 'gema'],
  ['j500', 'Fuente inagotable', 'Reúne 500.000 de mojo.', 'mojo', 5e5, 'gema'],
  ['j1m', 'Millonario en mojo', 'Reúne 1.000.000 de mojo.', 'mojo', 1e6, 'gema'],
  ['r1', 'Magia pura', 'Supera el desafío de una sala de mojo.', 'salas', 1, 'portal'],
  ['r10', 'Fiebre de mojo', 'Supera 10 desafíos de salas de mojo.', 'salas', 10, 'portal'],
  ['r20', 'Euforia de mojo', 'Supera los 20 desafíos de las salas de mojo.', 'salas', 20, 'portal'],
  ['h5', 'Aprendiz', 'Desbloquea 5 mejoras.', 'mov', 5, 'rayo'],
  ['h15', 'Técnica avanzada', 'Desbloquea 15 mejoras.', 'mov', 15, 'rayo'],
  ['h26', 'Poder absoluto', 'Desbloquea todas las mejoras.', 'mov', 26, 'rayo'],
  ['salud', 'Salud de hierro', 'Mejora la salud al máximo.', 'salud', 1, 'corazon'],
  ['patada', 'Patada libre', 'Desbloquea la patada libre.', 'patada', 1, 'bota'],
  /* colección */
  ['i1', 'Algo brilla ahí', 'Encuentra un ídolo oculto.', 'idolos', 1, 'idolo'],
  ['i5', 'Botín fácil', 'Encuentra 5 ídolos ocultos.', 'idolos', 5, 'idolo'],
  ['i10', 'Ojo de arqueólogo', 'Encuentra 10 ídolos ocultos.', 'idolos', 10, 'idolo'],
  ['i20', 'Cazador de tesoros', 'Encuentra los 20 ídolos ocultos.', 'idolos', 20, 'idolo'],
  ['k1', 'Como un guante', 'Consigue un traje.', 'trajes', 1, 'traje'],
  ['k5', 'Guardarropa', 'Consigue 5 trajes.', 'trajes', 5, 'traje'],
  ['k10', 'Alta costura', 'Consigue 10 trajes.', 'trajes', 10, 'traje'],
  ['k19', 'Maestro del disfraz', 'Consigue todos los trajes.', 'trajes', 19, 'traje'],
  ['hal', 'Noche de brujas', 'Consigue el traje de Halloween.', 'halloween', 1, 'calabaza'],
  ['n5', 'Cuaderno de campo', 'Desbloquea 5 fichas de criaturas.', 'bios', 5, 'libro'],
  ['n12', 'Biólogo mutante', 'Desbloquea 12 fichas de criaturas.', 'bios', 12, 'libro'],
  /* medallas */
  ['o1', 'Fiebre del oro', 'Consigue el oro en un episodio.', 'oro', 1, 'medalla'],
  ['o5', 'Coleccionista de oro', 'Consigue el oro en 5 episodios.', 'oro', 5, 'medalla'],
  ['o10', 'El toque de Midas', 'Consigue el oro en 10 episodios.', 'oro', 10, 'medalla'],
  ['o15', 'Reserva dorada', 'Consigue el oro en 15 episodios.', 'oro', 15, 'medalla'],
  ['o20', 'Oro macizo', 'Consigue el oro en los 20 episodios.', 'oro', 20, 'medalla'],
  ['p10', 'Rendimiento sólido', 'Consigue plata u oro en 10 episodios.', 'plata', 10, 'medalla2'],
  /* curiosidades y progreso */
  ['g10', 'Manos ociosas', 'Deja que Crash haga 10 gracias mientras espera.', 'gracias', 10, 'nota'],
  ['ch5', 'Oído indiscreto', 'Escucha 5 conversaciones entre criaturas.', 'charlas', 5, 'globo'],
  ['q25', 'Buen comienzo', 'Alcanza el 25 % del juego.', 'pct', 25, 'brujula'],
  ['q50', 'A medio completar', 'Alcanza el 50 % del juego.', 'pct', 50, 'brujula'],
  ['q75', 'Recta final', 'Alcanza el 75 % del juego.', 'pct', 75, 'brujula'],
  ['q100', 'Rey de la isla', 'Completa el juego al 100 %.', 'pct', 100, 'corona'],
  ['z5', 'Vida de marsupial', 'Juega 5 horas en los episodios.', 'horas', 5, 'reloj'],
  ['z15', 'Isleño por adopción', 'Juega 15 horas en los episodios.', 'horas', 15, 'reloj']
];
const icon = (x) => x[5] + (x[4] > 1 ? '-' + x[4] : '') + '.svg';
const match = (nm) => /crash\s*of\s*the\s*titans|\bcrashottde\.exe/i.test(String(nm || ''));
/* partidas: <juego>/userdata/content/<perfil>/565507E4/00000001/CrashOTT GameSlot N/CrashOTT GameSlot N */
function files(fs, path, dir) {
  const out = [], root = path.join(dir, 'userdata', 'content'), ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
  for (const p of ls(root)) { const d = path.join(root, p, '565507E4', '00000001'); for (const s of ls(d)) if (/^CrashOTT GameSlot \d+$/i.test(s)) { const f = path.join(d, s, s); try { if (fs.statSync(f).size === SIZE) out.push(f); } catch (e) {} } }
  return out;
}
const sync = (fs, path, dir, stFile) => syncWith(fs, files(fs, path, dir), stFile, LIST, facts, (x) => 'img/crash/' + icon(x));
module.exports = { facts, files, sync, match, icon, LIST, SIZE };
