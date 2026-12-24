'use strict';
/* Zelda: Ocarina of Time (versión nativa): lee la partida guardada (solo lectura) y calcula los logros.
   La partida es una lista de pares (hash del dato, valor); el hash es murmur3 del nombre, por eso no depende de posiciones fijas.
   Los logros siguen el set de Ocarina of Time de RetroAchievements, solo los que la partida permite comprobar. */
const { syncWith } = require('./flsave.js');
function mm3(s) {
  const d = Buffer.from(s, 'utf8'), n = d.length, k3 = (k) => { k = Math.imul(k, 0xcc9e2d51); k = (k << 15) | (k >>> 17); return Math.imul(k, 0x1b873593); }; let h = 0, i = 0;
  for (; i + 4 <= n; i += 4) { h ^= k3(d.readInt32LE(i)); h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0xe6546b64) | 0; }
  let k = 0; for (let j = n - 1; j >= i; j--) k = (k << 8) | d[j]; if (n > i) h ^= k3(k);
  h ^= n; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0;
}
const got = (x) => mm3('IsGet.' + x), ev = (x) => mm3('HavePlayedEvent.' + x);
const DONE = mm3('Complete') ; /* valor de una misión terminada */
const H = { spider: 0x4735978, life: [0x31ab5580, 0xfbe01da1], bottles: [3577537447, 4238514692, 2301761185, 1394932179, 3375044286], poe: 1439737762, epona: 0x92431c55, masks: 0xea010310, ganon: 0x746f47c0 };
const SONGS = ['ZeldaLullaby', 'EponaSong', 'SariaSong', 'SunSong', 'TimeSong', 'StormSong', 'ForestMinuet', 'FireBolero', 'WaterSerenade', 'ShadowNocturne', 'SpiritRequiem', 'LightPrelude'].map((x) => got('Item_Melody_' + x));
const G = {
  bosque: 'Item_Stone_Forest', fuego: 'Item_Stone_Fire', agua: 'Item_Stone_Water', mBosque: 'Item_Medal_Forest', mFuego: 'Item_Medal_Fire', mAgua: 'Item_Medal_Water', mSombra: 'Item_Medal_Shadow', mEspiritu: 'Item_Medal_Spirit',
  carta: 'Item_ZeldaLetter', brazal: 'Armor_Child_Gauntlet_Goron', ocarina: 'Item_Ocarina_Time', maestra: 'Weapon_Sword_Master', botas: 'Armor_Adult_HeavyBoot', zora: 'Armor_Adult_Zora', goron: 'Armor_Adult_Goron', rana: 'Item_EyeballFrog',
  plata: 'Armor_Adult_Gauntlet_Silver', din: 'Item_DinFire', nayru: 'Item_NayruLove', farore: 'Item_FaroreWind', giro: 'Item_FairyBless_MP', defensa: 'Item_FairyBless_DefenseDouble', hielo: 'Item_Arrow_Ice', flechaFuego: 'Item_Arrow_Fire', luz: 'Item_Arrow_Light',
  bombchu: 'Item_Bombchu', pierre: 'Item_Melody_ScarecrowSong', gancho: 'Item_Hookshot', escama: 'Item_Scale_Silver', lupa: 'Armor_GlassTruth', biggoron: 'Weapon_Sword_Biggoron', gerudo: 'Item_Token_Gerudo', leche: 'Item_Bottle_Milk', judia: 'Item_MagicBean', gorro: 'Item_Hat_FishingPondOwner'
};
for (const k in G) G[k] = got(G[k]);
const UP = { nueces: 'NutBag', palos: 'StickBag', aljaba: 'Quiver', semillas: 'BulletBag', bombas: 'BombBag' };
function facts(b) {
  if (!Buffer.isBuffer(b) || b.length < 64 || b.readUInt32LE(0) !== 0x01020304) return null;
  const end = b.readUInt32LE(8); if (end > b.length || end < 0x1000 || (end - 0x20) % 8) return null;
  const V = new Map(); for (let o = 0x20; o < end; o += 8) { const h = b.readUInt32LE(o); if (h) V.set(h, b.readUInt32LE(o + 4)); }
  if (!V.has(H.spider) || !V.has(G.bosque)) return null;
  const v = (h) => V.get(h) || 0, n = (h) => { const x = v(h) | 0; return x > 0 ? x : 0; }, F = {};
  for (const k in G) F[k] = v(G[k]) ? 1 : 0;
  for (const k in UP) F[k] = v(got('Item_' + UP[k] + '_Large')) ? 2 : v(got('Item_' + UP[k] + '_Medium')) ? 1 : 0;
  F.aranas = n(H.spider); F.poes = n(H.poe); F.canciones = SONGS.filter(v).length; F.botellas = H.bottles.filter(n).length;
  F.corazones = Math.min(20, Math.floor(Math.max(...H.life.map(n)) / 4));
  F.epona = v(H.epona) === DONE ? 1 : 0; F.mascaras = v(H.masks) === DONE || v(got('Armor_Child_Mask_Truth')) ? 1 : 0;
  F.talon = v(ev('Dm_HrlCastle_0020')) ? 1 : 0; F.guardia = v(ev('HyruleCastle_FoundBySecurity')) ? 1 : 0;
  F.ganon = v(H.ganon) === DONE || v(ev('Dm_Ending_0000')) ? 1 : 0;
  return F;
}
/* id, nombre, descripción, dato, meta, ícono local, título en RetroAchievements (de ahí sale el ícono) */
const LIST = [
  ['s1', 'La misión del Árbol Deku', 'Obtén la Piedra Espiritual del Bosque.', 'bosque', 1, 'gema_v', 'Entrusted Mission'],
  ['talon', 'Arriba, dormilón', 'Ayuda a Malon a encontrar a su padre.', 'talon', 1, 'gallo', 'Rise and Shine!!'],
  ['guardia', 'Alborotador', 'Hazte descubrir por un guardia del castillo.', 'guardia', 1, 'ojo', 'Troublemaker'],
  ['zelda', 'Firma de la realeza', 'Conoce a la princesa Zelda.', 'carta', 1, 'carta', 'A Royal Autograph'],
  ['darunia', 'Baile en el fuego', 'Visita a Darunia en la Ciudad Goron y recibe su regalo.', 'brazal', 1, 'puno', 'Dance Into the Fire'],
  ['s2', 'Hermanos del alma', 'Obtén la Piedra Espiritual del Fuego.', 'fuego', 1, 'gema_r', 'Soul Brothers'],
  ['s3', 'Anillo de compromiso', 'Obtén la Piedra Espiritual del Agua.', 'agua', 1, 'gema_a', 'Wedding Band'],
  ['ocarina', 'Reliquia real', 'Presencia la huida de Zelda y obtén la Ocarina del Tiempo.', 'ocarina', 1, 'nota', 'Damsel in Distress'],
  ['heroe', 'Héroe del Tiempo', 'Empuña la Espada Maestra y despierta como adulto.', 'maestra', 1, 'espada', 'Hero of Time'],
  ['epona', 'La gran fuga', 'Consigue a Epona.', 'epona', 1, 'herradura', 'The Great Escape'],
  ['m1', 'Despertar', 'Obtén el Medallón del Bosque.', 'mBosque', 1, 'medallon_v', 'Awakening'],
  ['m2', 'Hermandad eterna', 'Obtén el Medallón del Fuego.', 'mFuego', 1, 'medallon_r', 'Eternal Brothers'],
  ['m3', 'Futura esposa', 'Obtén el Medallón del Agua.', 'mAgua', 1, 'medallon_a', 'Bride to Be'],
  ['m4', 'La sombra de los hylianos', 'Obtén el Medallón de la Sombra.', 'mSombra', 1, 'medallon_s', 'The Shadow of the Hylians'],
  ['m5', 'Mente liberada', 'Obtén el Medallón del Espíritu.', 'mEspiritu', 1, 'medallon_n', 'Brainwashed'],
  ['luz', 'Al rescate', 'Reencuéntrate con Zelda y recibe las Flechas de Luz.', 'luz', 1, 'arco', 'To the Rescue'],
  ['ganon', 'Hogar, dulce hogar', 'Derrota a Ganon y completa la historia.', 'ganon', 1, 'corona', 'Home Sweet Home'],
  /* equipo */
  ['gancho', 'Bien sujeto', 'Obtén el Gancho.', 'gancho', 1, 'ancla', 'Hook Me Away'],
  ['botas', 'Al fondo del agua', 'Obtén las Botas de Hierro.', 'botas', 1, 'bota', 'Bring Me to the Bottom of the Oceans'],
  ['goron', 'A prueba de calor', 'Obtén la Túnica Goron.', 'goron', 1, 'tunica_r', 'Heat Resistant Tunic'],
  ['zora', 'Bocanada de aire fresco', 'Obtén la Túnica Zora.', 'zora', 1, 'tunica_a', 'A Breath of Fresh Air'],
  ['plata', 'Guantes de leyenda', 'Obtén los Guantes de Plata.', 'plata', 1, 'puno', 'Infamous Silver Gauntlets'],
  ['escama', 'Aprender a bucear', 'Consigue la recompensa del juego de buceo de los zora.', 'escama', 1, 'ola', 'The Way the World Learns to Dive'],
  ['lupa', 'Ver para creer', 'Obtén la Lupa de la Verdad.', 'lupa', 1, 'ojo', 'Seeing Is Believing'],
  ['bombchu', 'Ratones explosivos', 'Obtén bombchus.', 'bombchu', 1, 'golpe', 'Mouse Ka-Boom'],
  ['ffuego', 'Flecha ardiente', 'Obtén la Flecha de Fuego.', 'flechaFuego', 1, 'fuego', 'The Flaming Arrow'],
  ['fhielo', 'Graduado gerudo', 'Supera el Centro de Instrucción Gerudo y obtén la Flecha de Hielo.', 'hielo', 1, 'arco', "Graduate of Gerudo's Training Ground"],
  ['gerudo', 'Una más del grupo', 'Obtén el pase de socio gerudo.', 'gerudo', 1, 'carta', "Gerudo's Fan Club"],
  ['big', 'La espada de Biggoron', 'Obtén la espada de Biggoron.', 'biggoron', 1, 'espada', "Biggoron's Sword"],
  /* magia y grandes hadas */
  ['giro', 'Vueltas y más vueltas', 'Aprende el ataque circular mágico.', 'giro', 1, 'portal', 'You Spin Me Round'],
  ['din', 'En llamas', 'Aprende el Fuego de Din.', 'din', 1, 'fuego', 'On Fire'],
  ['farore', 'Llévame lejos', 'Aprende el Viento de Farore.', 'farore', 1, 'portal', 'Take Me Away'],
  ['nayru', 'El amor de Nayru', 'Aprende el Amor de Nayru.', 'nayru', 1, 'gema_a', "Nayru's Love"],
  ['defensa', 'Duro como la roca', 'Reduce a la mitad el daño recibido.', 'defensa', 1, 'escudo', 'The Rock'],
  /* mejoras */
  ['q1', 'Tirador de élite', 'Amplía el carcaj por primera vez.', 'aljaba', 1, 'diana', 'Sniper Elite'],
  ['q2', 'Maestro de la monta', 'Consigue el carcaj más grande.', 'aljaba', 2, 'diana', 'Ultimate Horse Master'],
  ['b1', 'Furia del tirador', 'Amplía la bolsa de semillas por primera vez.', 'semillas', 1, 'diana', 'Sniper Fury'],
  ['b2', 'En el centro', 'Consigue la bolsa de semillas más grande.', 'semillas', 2, 'diana', 'Bullseye!!'],
  ['z1', 'Rueda sin parar', 'Amplía la bolsa de bombas por primera vez.', 'bombas', 1, 'golpe', 'Roll Roll and Away'],
  ['z2', 'Estrella de los bolos', 'Consigue la bolsa de bombas más grande.', 'bombas', 2, 'golpe', 'Bombchu Bowling Star'],
  ['p1', 'Un montón de ramas', 'Amplía la cantidad de palos deku que puedes llevar.', 'palos', 1, 'tronco', 'Bunches of Twigs'],
  ['p2', 'Una cara bonita', 'Consigue la capacidad máxima de palos deku.', 'palos', 2, 'tronco', 'A Pretty Face'],
  ['u1', 'Provisión de nueces', 'Amplía la cantidad de nueces deku que puedes llevar.', 'nueces', 1, 'semilla', 'Stocking Nuts'],
  ['u2', 'Una cara horrible', 'Consigue la capacidad máxima de nueces deku.', 'nueces', 2, 'semilla', 'A Horrible Face'],
  /* secundarias y coleccionables */
  ['judia', 'Judías mágicas', 'Obtén una judía mágica.', 'judia', 1, 'semilla', 'Magic Beans'],
  ['leche', 'Leche fresca', 'Consigue leche de una vaca.', 'leche', 1, 'botella', 'You Make Me Feel So Good'],
  ['gorro', 'Héroe travieso', 'Haz que el dueño del estanque pierda su gorro.', 'gorro', 1, 'gorro', 'Mischievous Hero'],
  ['pierre', 'Pierre, el errante', 'Consigue la ayuda de Pierre, el espantapájaros.', 'pierre', 1, 'nota', 'Pierre the Wanderer'],
  ['rana', 'Un beso a la rana', 'Consigue la rana de ojos saltones del Rey Zora.', 'rana', 1, 'ola', 'Kiss That Frog'],
  ['mascaras', 'Vendedor de felicidad', 'Completa la misión del vendedor de máscaras.', 'mascaras', 1, 'mascara', 'Happy Mask Salesman'],
  ['botellas', 'Bien surtido', 'Consigue 4 botellas.', 'botellas', 4, 'botella', 'Drunkard'],
  ['poes', 'Coleccionista de poes', 'Derrota a 10 poes grandes.', 'poes', 10, 'fantasma', 'Poe Collector'],
  ['musico', 'Músico', 'Aprende las 12 canciones.', 'canciones', 12, 'nota', 'Musician'],
  ['vida', 'Lleno de corazones', 'Consigue los 20 corazones.', 'corazones', 20, 'corazon', 'Plenty of Hearts'],
  ['a10', 'El mejor amigo del hombre', 'Reúne 10 skulltulas doradas.', 'aranas', 10, 'arana', "A Man's Best Friend"],
  ['a20', 'Detector de secretos', 'Reúne 20 skulltulas doradas.', 'aranas', 20, 'arana', 'Secrets Detector'],
  ['a30', 'La mejor amiga', 'Reúne 30 skulltulas doradas.', 'aranas', 30, 'arana', "A Woman's Best Friend"],
  ['a40', 'Caza explosiva', 'Reúne 40 skulltulas doradas.', 'aranas', 40, 'arana', 'Bombchu'],
  ['a50', 'Corazón roto', 'Reúne 50 skulltulas doradas.', 'aranas', 50, 'arana', 'My Broken Heart'],
  ['a100', 'Reunión familiar', 'Reúne las 100 skulltulas doradas.', 'aranas', 100, 'arana', 'Family Reunion']
];
const icon = (x) => x[5] + (x[4] > 2 ? '-' + x[4] : '') + '.svg', RA = 10113;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
/* partidas: <juego>/user/save/<perfil>/slot_NN/progress.sav */
function files(fs, path, dir) {
  const out = [], root = path.join(dir, 'user', 'save'), ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
  for (const p of ls(root)) for (const s of ls(path.join(root, p))) if (/^slot_\d+$/i.test(s)) { const f = path.join(root, p, s, 'progress.sav'); try { if (fs.statSync(f).isFile()) out.push(f); } catch (e) {} }
  return out;
}
const match = (nm) => /\bhookshot\.exe\b/i.test(String(nm || ''));
/* insignias conocidas; el resto llega con la lista completa de RetroAchievements (bad) */
const BAD = { entrustedmission: 158118, riseandshine: 158119, aroyalautograph: 158120, danceintothefire: 158121, soulbrothers: 158123, weddingband: 158125, damselindistress: 158126, herooftime: 158127, thegreatescape: 158128, awakening: 158130, eternalbrothers: 158132, bringmetothebottomoftheoceans: 158133, abreathoffreshair: 158134, bridetobe: 158136 };
/* bad: { título normalizado: número de insignia } de RetroAchievements, si ya se bajó */
const sync = (fs, path, dir, stFile, bad) => {
  const l = syncWith(fs, files(fs, path, dir), stFile, LIST, facts, (x) => 'img/zelda/' + icon(x)); if (!l) return l;
  return l.map((a, i) => { const k = norm(LIST[i][6]), b = String((bad && bad[k]) || BAD[k] || ''); return b && /^\w+$/.test(b) ? { ...a, ic: 'https://media.retroachievements.org/Badge/' + b + '.png', fb: a.ic } : a; });
};
module.exports = { facts, files, sync, match, icon, norm, mm3, LIST, RA, H, G, DONE, got, ev };
