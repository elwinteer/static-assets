'use strict';
/* Midnight Club 3: DUB Edition Remix (versión de PC que usa la partida de Xbox): el juego no tiene logros propios, así que se muestran
   los del conjunto original de RetroAchievements (3113), calculados con la partida guardada (solo lectura).
   Quedan afuera los seis que dependen de cómo se corrió una carrera puntual, porque la partida no lo registra. */
const { syncWith } = require('./flsave.js');
const RA = 3113;
/* rivales: el juego guarda 10 casilleros por ciudad, en el orden de sus propios archivos de carrera */
const R = { vanessa: 0, vanessa2: 1, bishop: 2, carlos: 3, phil: 4, wVanessa: 5, wSpider: 6, dre: 10, roy: 11, vito: 12, cheng: 13, naomi: 14, lamont: 15, roy2: 16, wLamont: 17, wAngel: 18, leo: 20, spider: 21, roy3: 22, ceasar: 23, ceasar2: 24, angel: 25, kioshi: 26, wRoy: 27, wKioshi: 28, wCeasar: 29 };
/* clubes: orden del ejecutable, cantidad de carreras y nombre en las tareas */
const CLUB = [['usr', 13, 'Culture'], ['bp', 15, 'SUV'], ['bio', 16, 'Performance'], ['lux', 14, 'Luxury'], ['arcc', 15, 'Muscle'], ['coa', 15, 'Chopper'], ['ori', 14, 'Sportbike']];
const TOUR = ['SDCompound', 'SDAutoX', 'SDBalboa', 'AtlDubOne', 'AtlDubTwo', 'DetMuscle', 'DetAutoX', 'SDDub', 'TKAClass1', 'TKBClass1', 'TKCClass1', 'TKDClass1', 'TKChopperClub', 'TKExoticClub', 'TKLuxuryClub', 'TKMuscleClub', 'TKSportsBikeClub', 'TKSuvClub', 'TKTunerClub'];
const AUTOX = new Set([62, 63, 64, 65, 0x1036, 0x1037, 0x1038, 0x1039, 0x2032, 0x2033, 0x2034, 0x2035]);
function facts(b) {
  if (b.toString('latin1', 0, 4) !== 'MHS\0') return null;
  const c = b.indexOf('XJ97', 0, 'latin1'), j = c < 0 ? -1 : b.indexOf('LOCc', c, 'latin1'); if (j < c + 100 || b.readUInt32LE(j - 96) !== 40) return null;
  const fl = b.slice(j - 92, j - 52); if (fl.some((x) => x > 1)) return null;
  const n = b.readUInt32LE(j - 4), S = {}, races = []; let o = j; if (!n || n > 4000 || j + n * 12 > b.length) return null;
  for (let i = 0; i < n; i++, o += 12) {
    const t = b.toString('latin1', o, o + 4), ix = b.readUInt16LE(o + 4), f = b[o + 6]; if (!/^[\x20-\x7e]{4}$/.test(t)) return null;
    if (t === 'IT:r') races.push(ix); else S[t + ix] = f === 0 ? b.readFloatLE(o + 8) : b.readUInt32LE(o + 8);
  }
  /* tareas terminadas: una cantidad y esa cantidad de pares «tipo, nombre» */
  let done = null;
  for (let p = o; p < Math.min(o + 200, b.length - 8) && !done; p++) {
    const k = b.readUInt32LE(p); if (!k || k > 200) continue; const s = new Set(); let q = p + 4, ok = true;
    for (let i = 0; i < k && ok; i++) { const w = []; for (let h = 0; h < 2; h++) { const e = b.indexOf(0, q); w.push(e < 0 ? '' : b.toString('latin1', q, e)); q = e + 1; if (!/^\w{3,40}$/.test(w[h])) { ok = false; break; } } s.add(w.join('.')); }
    if (ok) done = s;
  }
  if (!done && S.NIWk0) return null; done = done || new Set();
  const F = { gano: S.NIWk0 || 0, logos: S.LOCg0 || 0, vel: S.STvg0 || 0, aire: S.TAsg0 || 0, sst: S.TSSg0 || 0, plata: S.EC$k0 || 0, pct: S['GA%k0'] || 0, orden: b[j - 52], autox: races.some((x) => AUTOX.has(x)) ? 1 : 0 };
  for (const k in R) F[k] = fl[R[k]];
  for (const t of TOUR) F[t] = done.has((/^TK/.test(t) ? 'TokyoTournament.' : 'Tournament.') + t) ? 1 : 0;
  CLUB.forEach(([k, m, w], i) => { F[k] = done.has(`Movie.SQ${w}End`) ? m : Math.max(Math.min(m, Math.round((S['QS%k' + i] || 0) * m / 100)), done.has(`Movie.${w}Ability`) ? 3 : 0); });
  F.motos = Math.max(F.coa, F.ori); F.motosT = F.coa + F.ori;
  F.polAtl = F.roy2 && (F.cheng || F.naomi) ? 1 : 0; F.polDet = F.ceasar2 && F.angel ? 1 : 0;
  F.camp = ['wVanessa', 'wSpider', 'wLamont', 'wAngel', 'wRoy', 'wKioshi', 'wCeasar'].reduce((a, k) => a + F[k], 0);
  return F;
}
const riv = (id, n, q, donde, k, orig) => [id, n, `Derrota a ${q} en ${donde}.`, k, 1, orig];
const ser = (id, n, q, donde, k, orig) => [id, n, `Derrota a ${q} en la Serie del Campeonato de EE. UU. en ${donde}.`, k, 1, orig];
const tor = (id, n, t, k, orig, extra) => [id, n, `Gana el torneo ${t}${extra ? ` y desbloquea ${extra}` : ''}.`, k, 1, orig];
const club = (k, nom, L) => L.map(([m, n, orig]) => [k + m, n, m === 1 ? `Gana una carrera de ${nom}.` : m === CLUB.find((c) => c[0] === k)[1] ? `Gana las ${m} carreras de ${nom}.` : `Gana ${m} carreras de ${nom}.`, k, m, orig]);
/* id, nombre, descripción, dato, meta, nombre original */
const LIST = [
  ['rito', 'Entrar para ganar', 'Gana la carrera Rites of Passage en San Diego.', 'gano', 1, 'In It to Win It'],
  riv('vanessa', 'El siguiente', 'Vanessa', 'San Diego', 'vanessa', 'Next'),
  riv('bishop', 'Jaque mate', 'Bishop', 'San Diego', 'bishop', 'Check Mate'),
  riv('carlos', 'Hasta la vista', 'Carlos', 'San Diego', 'carlos', 'Hasta La Vista'),
  riv('phil', 'Tanque lleno', 'Phil', 'San Diego', 'phil', "Phil 'er Up"),
  ['vanessa2', 'A caminar', 'Derrota a Vanessa por segunda vez en San Diego.', 'vanessa2', 1, 'Take a Hike'],
  tor('tStage', 'A puro músculo', 'Stage de San Diego', 'SDCompound', 'Muscle Up', 'el Chevrolet Bel Air 1957'),
  tor('tCity', '¡Altezza!', 'City de San Diego', 'SDAutoX', 'Altezza!', 'el Lexus IS300'),
  tor('tBalboa', 'Señor Tremendo', 'Balboa de San Diego', 'SDBalboa', 'Mr. Tremendous', 'el Chrysler 300C DUB Edition'),
  riv('dre', 'Déjame conducir', 'Dre', 'Atlanta', 'dre', 'Let Me Ride'),
  riv('roy', 'Roy a la parrilla', 'Roy', 'Atlanta', 'roy', 'Roasted Roy'),
  riv('vito', 'Olvídalo', 'Vito', 'Atlanta', 'vito', 'Fugeddaboutit'),
  riv('cheng', 'Niño salvaje', 'Cheng', 'Atlanta', 'cheng', 'Wild Child'),
  riv('naomi', 'A golpe de chopper', 'Naomi', 'Atlanta', 'naomi', "Chop Chop 'Em"),
  riv('lamont', 'Jinete rudo', 'Lamont', 'Atlanta', 'lamont', 'Rough Rider'),
  ['roy2', 'Doble derrota', 'Derrota a Roy por segunda vez en Atlanta.', 'roy2', 1, 'Doubled Down'],
  tor('tHot', 'Cayó una Ducati', 'Hotlanta', 'AtlDubTwo', 'Dropped a Duc', 'la Ducati SS1000'),
  tor('tAtl', 'El sur sucio', 'DUB de Atlanta', 'AtlDubOne', 'The Dirty South', 'la Cadillac Escalade EXT DUB Edition'),
  ['polAtl', 'La policía en la cuadra', 'Desbloquea el auto de policía de Atlanta.', 'polAtl', 1, '5-0s Running Up on the Block'],
  riv('spider', 'Aracnicidio', 'Spider', 'Detroit', 'spider', 'Arachnocide'),
  riv('leo', 'Ningún Da Vinci', 'Leo', 'Detroit', 'leo', 'No Da Vinci'),
  riv('roy3', 'Puro brillo', 'Roy', 'Detroit', 'roy3', 'Bling Bling'),
  riv('ceasar', '¿Tú también, Bruto?', 'Ceasar', 'Detroit', 'ceasar', 'Et Tu, Brute?'),
  riv('kioshi', 'Adiós, Kioshi', 'Kioshi', 'Detroit', 'kioshi', 'Kio-See Ya'),
  ['ceasar2', 'Cesárea', 'Derrota a Ceasar por segunda vez en Detroit.', 'ceasar2', 1, 'Caesarian Section'],
  riv('angel', 'Caída en desgracia', 'Angel', 'Detroit', 'angel', 'Fall From Grace'),
  tor('tBad', 'Pieza de museo', 'Bad Boyz de Detroit', 'DetMuscle', 'Antiqued', 'el Chevrolet Fleetline 1949'),
  tor('tDet', 'Jungla de cemento', 'City de Detroit', 'DetAutoX', 'Concrete Jungle', 'el Cadillac Cien'),
  tor('tSD', 'De vuelta en casa', 'DUB de San Diego', 'SDDub', "I'm Back, Baby", 'el Mercedes-Benz SL55 AMG'),
  ['polDet', 'La ley de Detroit', 'Desbloquea el auto de policía de Detroit.', 'polDet', 1, 'Baconator'],
  ser('wVan', 'Lamborghini caliente', 'Vanessa', 'San Diego', 'wVanessa', 'Hot Lambo'),
  ser('wSpi', 'Calavera antigua', 'Spider', 'San Diego', 'wSpider', 'Old Skull'),
  ser('wLam', 'Auto insignia', 'Lamont', 'Atlanta', 'wLamont', 'Halo Car'),
  ser('wAng', 'Sigilo', 'Angel', 'Atlanta', 'wAngel', 'Stealth'),
  ser('wRoy', 'Adiós, Mopar', 'Roy', 'Detroit', 'wRoy', 'Bye Mopar'),
  ser('wKio', 'Banzai', 'Kioshi', 'Detroit', 'wKioshi', 'Banzai'),
  ser('wCea', 'Cinco estrellas', 'Ceasar', 'Detroit', 'wCeasar', 'Five Star'),
  ['camp', 'Campeón DUB', 'Gana la Serie del Campeonato de EE. UU. y desbloquea el Lamborghini Murciélago.', 'camp', 7, 'DUB Champion'],
  ['p25', 'Vivo la vida de a cuarto de carrera', 'Completa el 25 % de la carrera.', 'pct', 25, 'I Live My Life a Quarter Career at a Time'],
  ['p50', 'A mitad de camino', 'Completa el 50 % de la carrera.', 'pct', 50, 'Half Way Home'],
  ['p100', 'Rey de las calles', 'Completa el 100 % de la carrera.', 'pct', 100, 'King of the Streets'],
  ['d70', 'Desde atrás', 'Desbloquea las piezas de rendimiento de nivel 2 para la Clase D.', 'orden', 70, 'Bringing Up the Rear'],
  ['d50', 'Subiendo de categoría', 'Desbloquea los vehículos de Clase C.', 'orden', 50, 'Moving Up in the World'],
  ['d80', 'Ahora sí avanzas', 'Desbloquea las piezas de rendimiento de nivel 1 para la Clase C.', 'orden', 80, "Now You're Getting Somewhere"],
  ['d88', 'Buen agarre', 'Desbloquea los neumáticos de nivel 3 para la Clase D.', 'orden', 88, 'Gripped'],
  ['d105', 'Vida en el carril rápido', 'Desbloquea los vehículos de Clase B.', 'orden', 105, 'Life in the Fast Lane'],
  ['d115', 'Retardo del turbo', 'Desbloquea las piezas de rendimiento de nivel 2 para la Clase C.', 'orden', 115, 'Turbo Lag'],
  ['d135', 'Kit completo', 'Desbloquea las piezas de rendimiento de nivel 1 para la Clase B.', 'orden', 135, 'Kitted Up'],
  ['d140', 'Bajo perfil', 'Desbloquea los neumáticos de nivel 3 para la Clase C.', 'orden', 140, 'Sleeper'],
  ['d165', 'Motor preparado', 'Desbloquea las piezas de rendimiento de nivel 2 para la Clase B.', 'orden', 165, 'Souped Up'],
  ['d175', 'Salvaje', 'Desbloquea los vehículos de Clase A.', 'orden', 175, 'Savage'],
  ['d180', 'Control de largada', 'Desbloquea los neumáticos de nivel 3 para la Clase B.', 'orden', 180, 'Launch Control'],
  ['d185', 'Adelantamiento limpio', 'Desbloquea las piezas de rendimiento de nivel 1 para la Clase A.', 'orden', 185, 'Clean Pass'],
  ['d198', 'A fondo', 'Desbloquea las piezas de rendimiento de nivel 2 para la Clase A.', 'orden', 198, 'Top-End Pull'],
  ['m1', 'Seis cifras', 'Acumula $100.000 en ganancias.', 'plata', 1e5, 'Six Figures'],
  ['m2', 'Medio millonario', 'Acumula $500.000 en ganancias.', 'plata', 5e5, 'Half Millionaire'],
  ['m3', 'Bolsillos profundos', 'Acumula $2.000.000 en ganancias.', 'plata', 2e6, 'Deep Pockets'],
  ['m4', 'Multimillonario', 'Acumula $4.000.000 en ganancias.', 'plata', 4e6, 'Multi Millionaire'],
  ['l12', 'Conocedor de vinilos', 'Reúne 12 logos de Rockstar.', 'logos', 12, 'Vinyl Connoisseur'],
  ['l24', 'Con matrícula propia', 'Reúne 24 logos de Rockstar.', 'logos', 24, 'Plated Up'],
  ['l36', 'Al margen de la ley', 'Reúne los 36 logos de Rockstar.', 'logos', 36, 'Riding Dirty'],
  ['vel', 'Pie a fondo', 'Supera las 250 mph.', 'vel', 250.01, 'Pedal to the Metal'],
  ['aire', 'Todo lo que sube, baja', 'Permanece en el aire durante 4 segundos o más.', 'aire', 4, 'What Goes Up Must Come Down'],
  ['sst', 'Efecto rebufo', 'Realiza un turbo de rebufo.', 'sst', 1, 'Slingshot'],
  ['autox', 'Corto y directo', 'Completa una vuelta en una carrera de Autocross.', 'autox', 1, 'Short and Sweet'],
  ...club('usr', 'Unbeatable Street Racers', [[1, 'Zumbido', 'Bzzzzzzz'], [2, 'Prueba de frenos', 'Brake Check'], [3, 'En la zona', 'In the Zone'], [6, 'Autos chocadores', 'Bumper Cars'], [7, 'Protege tus flancos', 'Protect Your Flanks'], [8, 'Golpe por detrás', 'Rear Ended'], [9, 'Lienzo del artista callejero', "Street Artist's Canvas"], [10, 'Carga aerodinámica', 'Down Force'], [13, 'Godzilla', 'Godzilla']]),
  ...club('arcc', 'American Royalty Car Club', [[1, 'Ruidoso y orgulloso', 'Loud and Proud'], [3, 'Escúchame rugir', 'Hear Me Roar'], [5, 'Levantamiento de potencia', 'Power Lifting'], [7, 'Carga frontal', 'Charging Forward'], [9, 'La vista al frente', 'Eyes Forward'], [11, 'Cuida tu espalda', 'Watch Your Back'], [13, 'Toma de aire', 'Scoop Dress'], [15, 'Hércules', 'Hercules']]),
  ...club('bp', 'Big Playas', [[1, 'Zumbido grande', "Big Buzzin'"], [2, 'Muro rojo', 'Wall of Red'], [3, 'Paliza', 'Beat Down'], [5, 'Abran paso', 'Coming Through'], [6, 'Perfil elegante', 'Slick Profile'], [7, 'Atrás', 'Back Off'], [10, 'Lienzo callejero', 'Street Canvas'], [11, 'A todo volumen', "Bumpin'"], [12, 'Cubierto de brillo', 'Blinged Out'], [15, 'Fuera del camino', 'Move Out the Way']]),
  ...club('lux', 'Luxury Rollers Car Club', [[1, 'Huella de carbono', 'Carbon Footprint'], [3, 'Paso a un pez gordo', 'Big Shot Coming Through'], [5, 'De frente', 'Full Frontal'], [7, 'Flancos de platino', 'Platinum Flanks'], [9, 'Retaguardia de diamante', 'Diamond Derriere'], [11, 'Las cosas finas de la vida', 'The Finer Things in Life'], [14, 'Disculpe, ¿tiene mostaza fina?', 'Pardon Me, Do You Have Any Grey Poupon?']]),
  ['bio3', 'La cima de la cadena', 'Gana 3 carreras de By Invitation Only.', 'bio', 3, 'Top of the Food Chain'],
  ['bio16', 'Cosas más extrañas', 'Gana las 16 carreras de By Invitation Only.', 'bio', 16, 'Stranger Things'],
  ['mot1', 'Vestido de cuero', 'Gana una carrera de Choppers of America u Original Riders.', 'motos', 1, 'Leathered Up'],
  ['coa3', 'Artillero de cola', 'Gana 3 carreras de Choppers of America.', 'coa', 3, 'Tail-Gunner'],
  ['mot8', 'Capitán de ruta', 'Gana 8 carreras de Choppers of America u Original Riders.', 'motos', 8, 'Road Captain'],
  ['coa12', 'Sargento de armas', 'Gana 12 carreras de Choppers of America.', 'coa', 12, 'Sergeant at Arms'],
  ['coa15', 'Presidente', 'Gana las 15 carreras de Choppers of America.', 'coa', 15, 'President'],
  ['ori3', 'Conduce como Neo', 'Gana 3 carreras de Original Riders.', 'ori', 3, 'Ride Like Neo'],
  ['ori14', 'Ninjutsu callejero', 'Gana las 14 carreras de Original Riders.', 'ori', 14, 'Street Ninjitsu'],
  ['motT', 'Patrullero moderno', 'Gana todas las carreras de Choppers of America y Original Riders.', 'motosT', 29, 'Modern Day Ponch'],
  tor('kInv', 'Yonaguni', 'By Invitation Only de Tokio', 'TKExoticClub', 'Yonaguni', 'el Ferrari F355'),
  tor('kGin', 'La gran vida', 'Ginza de Tokio', 'TKAClass1', 'The High Life', 'el Dodge Magnum RT DUB Edition'),
  tor('kWha', 'Junto al río', 'Wharf de Tokio', 'TKCClass1', 'Down By the River', 'el Dodge Charger SRT8 DUB Edition'),
  tor('kUsr', 'Derrape en Tokio', 'Unbeatable Street Racers de Tokio', 'TKTunerClub', 'Tokyo Drifter', 'el Chevrolet Cobalt'),
  tor('kCoa', 'Bully americano XL', 'Choppers of America de Tokio', 'TKChopperClub', 'American Bully XL', 'una nueva chopper'),
  tor('kAsa', 'Concepción', 'Asakusa de Tokio', 'TKBClass1', 'Conception', 'el Nissan Sport Concept'),
  tor('kArc', 'Rojo, blanco y azul', 'American Royalty Car Club de Tokio', 'TKMuscleClub', 'Red, White and Blue', 'el Cadillac DeVille 1966'),
  tor('kLux', 'Al Infiniti y más allá', 'Luxury Rollers de Tokio', 'TKLuxuryClub', 'To Infiniti and Beyond', 'el Infiniti G35'),
  tor('kBig', 'Tamaño sumo', 'Big Playas de Tokio', 'TKSuvClub', 'Sumo Sized', 'el Hummer H3T'),
  tor('kOri', 'Terror de Tokio', 'Original Riders de Tokio', 'TKSportsBikeClub', 'Terror of Tokyo', 'la Ducati Paul Smart 1000'),
  tor('kImp', 'Shogun de las calles', 'Imperial Palace de Tokio', 'TKDClass1', 'Shogun of the Streets', 'el Pagani Zonda C12 S')
];
/* la partida más reciente: …\UserData\<usuario>\ts.mc3Remix (las versiones con parche la guardan en su propia subcarpeta) */
function newest(fs, path, dir) {
  let best = null;
  const walk = (d, n) => { let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    for (const x of l) { const p = path.join(d, x.name); if (x.isDirectory()) { if (n < 5) walk(p, n + 1); } else if (/^ts\.mc3\w*$/i.test(x.name) && /[\\/]UserData[\\/]/i.test(p)) { try { const m = fs.statSync(p).mtimeMs; if (!best || m > best.m) best = { f: p, m }; } catch (e) {} } } };
  walk(path.join(dir, 'SaveData'), 0); return best && best.f;
}
const match = (nm) => /midnight\s*club\s*(3|iii)\b/i.test(String(nm || '')) && /remix/i.test(nm) && /\.exe/i.test(nm) && !/pcsx2|ppsspp|xemu|cxbx/i.test(nm);
const key = (s) => String(s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '');
function sync(fs, path, dir, stFile, ico) {
  const c = newest(fs, path, dir), pic = (x) => { const b = ico && (ico[key(x[5])] || ico[x[5]]); return b ? `https://media.retroachievements.org/Badge/${b}.png` : '@'; };
  return (syncWith(fs, c ? [c] : [], stFile, LIST, facts, pic) || LIST.map((x) => ({ id: x[0], n: x[1], d: x[2], h: 0, ic: pic(x), icg: '', u: 0, t: 0, pr: 0 }))).map((a) => (/^http/.test(a.ic) ? Object.assign(a, { fb: '@' }) : a));
}
module.exports = { facts, newest, sync, match, LIST, RA, R, CLUB };
