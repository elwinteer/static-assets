'use strict';
/* Crash of the Titans: lee la partida guardada (solo lectura) y calcula los logros.
   Son los 40 logros originales que se pueden saber por la partida, más el oro en todos los episodios (sin extras a largo plazo: es un juego de historia); el archivo es big-endian, de 1509 bytes y sin cifrar. */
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
  ['isla', 'Guardián de la isla', 'Completa los episodios de la isla Wumpa.', 'isla', 1, 'palmera'],
  ['templo', 'Secretos del templo', 'Completa el episodio del templo.', 'templo', 1, 'templo'],
  ['aserradero', 'Árbol caído', 'Completa los episodios del aserradero.', 'aserradero', 1, 'tronco'],
  ['lava', 'Desvío ardiente', 'Completa el episodio de la lava.', 'lava', 1, 'volcan'],
  ['playa', 'Desembarco', 'Completa los episodios de la playa.', 'playa', 1, 'sombrilla'],
  ['fabrica', 'Fin de la producción', 'Completa los episodios de la fábrica.', 'fabrica', 1, 'fabrica'],
  ['arbol', 'Hasta la copa', 'Completa los episodios del árbol gigante.', 'arbol', 1, 'arbol'],
  ['fin', 'Venganza cumplida', 'Completa el último episodio de la historia.', 'fin', 1, 'trofeo'],
  /* criaturas */
  ['f13', 'Docena de fraile', 'Domina 13 criaturas fuertes.', 'fuertes', 13, 'puno'],
  ['f75', 'Encantador de monstruos', 'Domina 75 criaturas fuertes o de ataque a distancia.', 'dom', 75, 'puno'],
  ['t20', 'Puntería fina', 'Domina 20 criaturas de ataque a distancia.', 'tiro', 20, 'diana'],
  ['c10', 'El más grande del lugar', 'Domina 10 capitanes.', 'cap', 10, 'yunque'],
  ['s15', 'Menú de degustación', 'Domina al menos una vez a cada una de las 15 criaturas.', 'esp', 15, 'pata'],
  ['s15x5', 'Banquete brutal', 'Domina 5 veces a cada una de las 15 criaturas.', 'esp5', 15, 'corona'],
  ['yuk', 'Pato, pato, pulpo', 'Domina al Yuktopus.', 'yuk', 1, 'tentaculo'],
  ['uka', 'Mucho ruido', 'Domina a Uka Uka.', 'uka', 1, 'tiki'],
  ['nina', 'Manos pegajosas', 'Domina a la Arachnina.', 'nina', 1, 'arana'],
  /* combate y exploración */
  ['x200', 'Maestro del daño', 'Derrota a 200 esbirros.', 'min', 200, 'golpe'],
  ['b100', 'Locura por las cajas', 'Rompe 100 cajas.', 'cajas', 100, 'caja'],
  ['v5', 'Cinco de cinco', 'Consigue 5 vidas extra.', 'vidas', 5, 'vida'],
  ['v9', 'Como un gato', 'Consigue 9 vidas extra.', 'vidas', 9, 'vida'],
  ['v15', 'Sigue con vida', 'Consigue 15 vidas extra.', 'vidas', 15, 'vida'],
  /* mojo y mejoras */
  ['r1', 'Magia pura', 'Supera el desafío de una sala de mojo.', 'salas', 1, 'portal'],
  ['r10', 'Fiebre de mojo', 'Supera 10 desafíos de salas de mojo.', 'salas', 10, 'portal'],
  ['r20', 'Euforia de mojo', 'Supera los 20 desafíos de las salas de mojo.', 'salas', 20, 'portal'],
  ['h26', 'Poder absoluto', 'Desbloquea todas las mejoras.', 'mov', 26, 'rayo'],
  ['salud', 'Salud de hierro', 'Mejora la salud al máximo.', 'salud', 1, 'corazon'],
  ['patada', 'Patada libre', 'Desbloquea la patada libre.', 'patada', 1, 'bota'],
  /* colección */
  ['i5', 'Botín fácil', 'Encuentra 5 ídolos ocultos.', 'idolos', 5, 'idolo'],
  ['i20', 'Cazador de tesoros', 'Encuentra los 20 ídolos ocultos.', 'idolos', 20, 'idolo'],
  ['k1', 'Como un guante', 'Consigue un traje.', 'trajes', 1, 'traje'],
  ['k5', 'Guardarropa', 'Consigue 5 trajes.', 'trajes', 5, 'traje'],
  ['k10', 'Alta costura', 'Consigue 10 trajes.', 'trajes', 10, 'traje'],
  ['k19', 'Maestro del disfraz', 'Consigue todos los trajes.', 'trajes', 19, 'traje'],
  /* medallas */
  ['o1', 'Fiebre del oro', 'Consigue el oro en un episodio.', 'oro', 1, 'medalla'],
  ['o5', 'Coleccionista de oro', 'Consigue el oro en 5 episodios.', 'oro', 5, 'medalla'],
  ['o10', 'El toque de Midas', 'Consigue el oro en 10 episodios.', 'oro', 10, 'medalla'],
  ['o20', 'Oro macizo', 'Consigue el oro en los 20 episodios.', 'oro', 20, 'medalla'],
  /* curiosidades y progreso */
  ['g10', 'Manos ociosas', 'Deja que Crash haga 10 gracias mientras espera.', 'gracias', 10, 'nota'],
  ['ch5', 'Oído indiscreto', 'Escucha 5 conversaciones entre criaturas.', 'charlas', 5, 'globo'],
  ['q100', 'Rey de la isla', 'Completa el juego al 100 %.', 'pct', 100, 'corona']
];
/* ícono original de cada logro en Xbox 360 (se muestra desde la web, como los de Steam); el dibujo local queda de respaldo si no carga */
const PIC = {
  isla: '2/26/Crash_of_the_Titans_Whumpa_Warrior',
  yuk: '6/6d/Crash_of_the_Titans_Goose_Goose_Duck%21',
  templo: '3/3b/Crash_of_the_Titans_Temple_Of_Boom',
  aserradero: '4/45/Crash_of_the_Titans_Harder_They_Fall',
  lava: '9/92/Crash_of_the_Titans_Tiny_Detour',
  playa: '9/95/Crash_of_the_Titans_Beach_Blanket_Bombardment',
  fabrica: 'd/d0/Crash_of_the_Titans_Facts_of_Strife',
  uka: '1/16/Crash_of_the_Titans_All_Bark%2C_No_Might',
  arbol: 'c/cd/Crash_of_the_Titans_Barking_Up_The_Wronged_Tree',
  nina: '1/11/Crash_of_the_Titans_Sticky_Fingers',
  fin: '3/30/Crash_of_the_Titans_Courting_Catastrophe',
  o1: 'e/ec/Crash_of_the_Titans_Gold_Digger',
  r1: 'c/ce/Crash_of_the_Titans_Mojo_Magic',
  v5: '3/3e/Crash_of_the_Titans_Five_By_Five',
  i5: 'f/f0/Crash_of_the_Titans_Easy_Pickings',
  o5: 'a/a9/Crash_of_the_Titans_Ringer',
  k5: 'f/fd/Crash_of_the_Titans_Soaking_In_It',
  v9: '3/37/Crash_of_the_Titans_Like_A_Cat',
  r10: 'b/b6/Crash_of_the_Titans_Mojo_Mania',
  v15: '2/2d/Crash_of_the_Titans_Stayin%27_Alive',
  b100: '2/22/Crash_of_the_Titans_Crate_Crazy',
  t20: 'd/df/Crash_of_the_Titans_Aiming_To_Please',
  s15x5: '2/22/Crash_of_the_Titans_Brutal_Buffet',
  f13: '1/18/Crash_of_the_Titans_Baker%27s_Dozen',
  c10: '2/28/Crash_of_the_Titans_Carry_A_Bigger_Stick',
  k1: 'c/c1/Crash_of_the_Titans_Fits_Like_A_Glove',
  k10: '3/34/Crash_of_the_Titans_Gimme_Some_Skin',
  o10: 'a/a9/Crash_of_the_Titans_Ringer',
  x200: 'b/bd/Crash_of_the_Titans_Master_At_Harms',
  r20: '4/4c/Crash_of_the_Titans_Mojophoria%21',
  i20: '2/2e/Crash_of_the_Titans_Treasure_Hunter',
  s15: '1/1a/Crash_of_the_Titans_Sampler_Pack',
  f75: 'c/c6/Crash_of_the_Titans_Monster_Whisperer',
  salud: '3/34/Crash_of_the_Titans_Self-Help_Guru',
  h26: 'a/a2/Crash_of_the_Titans_Mojofied',
  k19: '4/48/Crash_of_the_Titans_Master_Of_Disguise',
  q100: 'c/c2/Crash_of_the_Titans_JACK_KING',
  patada: 'f/f3/Crash_of_the_Titans_Alive_%26_Kicking',
  o20: '1/1f/Crash_of_the_Titans_Hard_Knocks',
  g10: '3/30/Crash_of_the_Titans_Idle_Hands',
  ch5: '3/3a/Crash_of_the_Titans_Eavesdropper'
};
const pic = (id) => (PIC[id] ? 'https://cdn.wikimg.net/en/strategywiki/images/' + PIC[id] + '_achievement.jpg' : '');
const icon = (x) => x[5] + (x[4] > 1 ? '-' + x[4] : '') + '.svg';
const match = (nm) => /crash\s*of\s*the\s*titans|\bcrashottde\.exe/i.test(String(nm || ''));
/* partidas: <juego>/userdata/content/<perfil>/565507E4/00000001/CrashOTT GameSlot N/CrashOTT GameSlot N */
function files(fs, path, dir) {
  const out = [], root = path.join(dir, 'userdata', 'content'), ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
  for (const p of ls(root)) { const d = path.join(root, p, '565507E4', '00000001'); for (const s of ls(d)) if (/^CrashOTT GameSlot \d+$/i.test(s)) { const f = path.join(d, s, s); try { if (fs.statSync(f).size === SIZE) out.push(f); } catch (e) {} } }
  return out;
}
const sync = (fs, path, dir, stFile) => {
  const l = syncWith(fs, files(fs, path, dir), stFile, LIST, facts, (x) => 'img/crash/' + icon(x));
  return l && l.map((a) => ({ ...a, ic: pic(a.id) || a.ic, fb: a.ic }));
};
module.exports = { facts, files, sync, match, icon, pic, LIST, SIZE };
