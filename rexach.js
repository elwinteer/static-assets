'use strict';
/* Juegos de Xbox 360 en versión nativa (ReXGlue): el propio juego anota sus logros oficiales en Documentos/<carpeta>/achievements/<títuloID>.toml
   con el número de logro y la fecha. Acá solo se lee ese archivo y se le pone nombre a cada número. */
const GAMES = [{
  key: 'fifastreet', title: '4541097B', dirs: ['fifastreet'], re: /\bfifa\s*street\b|\bfifastreet(launcher)?\.exe\b/i, story: '13', img: 'street',
  /* piden jugar en línea: solo se muestran si el juego llega a darlos */
  online: [14, 27, 28, 29, 30, 31, 32, 33],
  /* número oficial, nombre, descripción, ícono */
  L: [
    [1, '¿Quieres un caño?', 'Hazle un caño a un rival por primera vez.', 'pase'],
    [2, '¡Portero al ataque!', 'Marca un gol controlando a tu portero.', 'guante'],
    [3, 'Puro espectáculo', 'Suma 1500 puntos de estilo sin perder la posesión.', 'fuego'],
    [4, 'Turista', 'Gana un partido o evento en el 50 % de los escenarios.', 'avion'],
    [5, 'Trotamundos', 'Gana un partido o evento en todos los escenarios.', 'globo'],
    [6, 'La geometría servía para algo', 'Marca un gol haciendo rebotar el balón en una pared.', 'arco'],
    [7, 'Humillación total', 'Marca un gol con un caño.', 'balon'],
    [8, '¿Ya llegamos?', 'Llega por primera vez al mapa del World Tour.', 'bandera'],
    [9, 'Nuevo campeón', 'Gana un torneo del World Tour por primera vez.', 'copa2'],
    [10, 'Campeón regional', 'Gana la etapa 1 del World Tour.', 'podio'],
    [11, 'Campeón nacional', 'Gana la etapa 2 del World Tour.', 'supercopa'],
    [12, 'Campeón de Europa', 'Gana la etapa 3 del World Tour.', 'europa'],
    [13, 'Gran campeón del mundo', 'Gana la etapa 4 del World Tour.', 'mundo'],
    [14, 'La vuelta al mundo', 'Gana en línea un torneo del World Tour.', 'globo'],
    [15, 'Desafío a los profesionales', 'Gana un desafío callejero contra un club real en la etapa 4 del World Tour.', 'invicto'],
    [16, 'Leyenda de la calle', 'Vence a Messi en un desafío callejero.', 'argentina'],
    [17, 'Héroes locales', 'Gana la final nacional con al menos 8 jugadores creados en el equipo.', 'casa'],
    [18, '¿Quién trajo la merienda?', 'Gana un torneo con un compañero en modo cooperativo local.', 'equipo'],
    [19, 'Héroes poderosos', 'Ten un equipo con al menos 8 jugadores creados de nivel 50 o más.', 'camiseta'],
    [20, 'Hito en la carrera', 'Marca 100 goles con tu jugador creado.', 'botin'],
    [21, 'Señor espectáculo', 'Suma 100.000 puntos de estilo con tu jugador creado.', 'fuego'],
    [22, 'Atributo perfecto', 'Mejora al máximo un atributo de un jugador creado.', 'flecha'],
    [23, 'Tiene truco', 'Desbloquea 10 trucos en un jugador creado.', 'naipes'],
    [24, 'Jugador completo', 'Mejora al máximo 5 atributos de un jugador creado.', 'corona'],
    [25, 'Hora de festejar', 'Desbloquea un festejo de un jugador creado y realízalo en un partido.', 'corazon'],
    [26, 'De compras', 'Usa una prenda desbloqueada en cualquier modo de juego.', 'camiseta'],
    [27, 'Subiendo de nivel', 'Asciende de división en una temporada callejera.', 'flecha'],
    [28, 'Entusiasta en línea', 'Gana en línea un partido de 5 contra 5, uno de 6 contra 6 y uno de futsal.', 'rayo'],
    [29, 'Campeón en línea', 'Gana una copa en línea.', 'copa'],
    [30, 'Dominio en línea', 'Gana las 9 copas en línea.', 'vitrina'],
    [31, 'Prueba en video', 'Publica un video guardado.', 'lupa'],
    [32, 'Publicidad amistosa', 'Mira un video publicado por un amigo.', 'corazon'],
    [33, 'Nuevos amigos', 'Agrega un amigo desde las recomendaciones.', 'equipo'],
    [34, 'Sesión de estudio', 'Mira un video tutorial del juego.', 'tactica']
  ]
}, {
  /* WWE SmackDown vs. Raw 2011 (port): anota en UserData, dentro de la carpeta del juego. Nombres oficiales en español.
     El número de cada logro sigue el orden de la lista oficial */
  key: 'svr2011', title: '5451085D', home: 'UserData', re: /\bsvr\s*2011( launcher)?\.exe\b/i, story: '23',
  online: [37, 38, 39],
  L: [
    [1, 'El número mágico', 'Gana un combate con una cuenta de tres.'],
    [2, 'Excelencia en la ejecución', 'Vence a 50 rivales con llaves que terminen en cuenta.'],
    [3, 'A contramano', 'Gana un combate con una inversión de la cuenta.'],
    [4, 'El pin no lo es todo', 'Gana un combate por sumisión.'],
    [5, 'El poder del puño', 'Noquea a un rival con un golpe reforzado.'],
    [6, 'Machacabotones', 'Gana el minijuego del forcejeo.'],
    [7, 'Trepa para ganar', 'Realiza con éxito un remate desde una escalera.'],
    [8, 'Bien visto', 'Revierte el remate de un rival.'],
    [9, 'El hombre de las 1.004 llaves', 'Realiza 1.004 movimientos personales y remates.'],
    [10, 'El azote de las sillas', 'Destruye 50 sillas.'],
    [11, '¡Qué obsesión con la madera!', 'Destruye 50 mesas.'],
    [12, 'Cuidado con las astillas', 'Atraviesa una mesa con un rival desde la cuerda superior de la esquina.'],
    [13, 'No intentes hacer esto en casa', 'Tira a un rival desde una escalera y rompe una mesa.'],
    [14, 'Así no durarás mucho', 'Destruye una pared con un remate en un combate Hell in a Cell.'],
    [15, 'Tortazos entre bastidores', 'Encadena 3 llaves con el escenario en una pelea entre bastidores.'],
    [16, 'Hablando de resistencia...', 'Escapa de la cuenta tras el Tombstone Piledriver de Undertaker en dificultad Leyenda.'],
    [17, 'Por quién doblan las campanas', 'Vence a Undertaker en la arena de WrestleMania en dificultad Leyenda.'],
    [18, 'Gracias, Shawn', 'Vence a Shawn Michaels con Undertaker en la arena de WrestleMania en dificultad Leyenda.'],
    [19, 'Narradores THQ', 'Crea una historia con al menos 2 momentos.'],
    [20, 'Un diseño original', 'Crea un logo con la herramienta de dibujo.'],
    [21, 'Sin caerse del cartel', 'Crea un cartel del público con la herramienta de dibujo.'],
    [22, 'Creativo con las llaves', 'Crea un remate de frente, uno desde la cuerda superior y uno desde la esquina.'],
    [23, 'Romperrachas', 'Completa el Road to WrestleMania contra Undertaker.'],
    [24, 'Randy, ¡estás despedido!', 'Completa el Road to WrestleMania de John Cena.'],
    [25, 'Campeón a la fuga', 'Completa el Road to WrestleMania de Chris Jericho.'],
    [26, 'La pose de 5 segundos', 'Completa el Road to WrestleMania de Christian.'],
    [27, 'Basta de misterios', 'Completa el Road to WrestleMania de Rey Mysterio.'],
    [28, 'Un paso más cerca del oro', 'Conviértete en el primer aspirante a un título con un luchador creado.'],
    [29, 'Campeón de campeones', 'Consigue el título de WWE o el mundial con un luchador creado.'],
    [30, 'Campeón de los EE. UU.', 'Gana el United States Championship con un luchador creado.'],
    [31, 'Campeón intercontinental', 'Gana el Intercontinental Championship con un luchador creado.'],
    [32, 'Campeones del Unified Tag', 'Gana los títulos en parejas con un luchador creado.'],
    [33, 'Mr. Money in the Bank', 'Gana el combate Money in the Bank con un luchador creado.'],
    [34, 'El cobrador sin frac', 'Cobra el Money in the Bank y gana con un luchador creado.'],
    [35, 'Buen estudiante', 'Completa el 50 % de los consejos de la zona de entrenamiento.'],
    [36, 'Magna cum laude', 'Completa todos los consejos de la zona de entrenamiento.'],
    [37, 'Lo importante es participar', 'Llega al final de un Royal Rumble en línea.'],
    [38, 'El último en pie', 'Gana un Royal Rumble en línea.'],
    [39, 'Mi granito de arena', 'Comparte al menos una creación de cada categoría.']
  ]
}];
const find = (nm) => GAMES.find((g) => g.re.test(String(nm || ''))) || null;
/* { número: fecha en segundos } */
function parse(t) {
  const U = {}; let cur = '';
  for (const l of String(t || '').split(/\r?\n/)) {
    const s = /^\s*\[unlocked\.(\d+)\]/.exec(l); if (s) { cur = s[1]; U[cur] = 0; continue; } if (/^\s*\[/.test(l)) { cur = ''; continue; }
    const f = /^\s*filetime\s*=\s*(\d+)/.exec(l); if (f && cur) { const x = Math.floor(Number(f[1]) / 1e7 - 11644473600); U[cur] = x > 1e9 && x < 1e10 ? x : 0; }
  }
  return U;
}
function sync(fs, path, docs, g, stFile, exe) {
  let st = {}, U = null; try { st = JSON.parse(fs.readFileSync(stFile, 'utf8')) || {}; } catch (e) {}
  const roots = g.home ? (exe ? [path.join(path.dirname(exe), g.home)] : []) : g.dirs.map((d) => path.join(docs, d));
  for (const d of roots) { try { U = parse(fs.readFileSync(path.join(d, 'achievements', g.title + '.toml'), 'utf8')); break; } catch (e) {} }
  if (!U && !Object.keys(st).length && !g.home) return null;
  let dirty = false; for (const k in U || {}) if (st[k] === undefined) { st[k] = U[k]; dirty = true; }
  if (dirty) { try { const t = stFile + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, stFile); } catch (e) {} }
  return g.L.filter(([id]) => !(g.online || []).includes(id) || st[id] !== undefined).map(([id, n, d, ic]) => ({ id: String(id), n, d, h: 0, ic: ic ? 'img/' + g.img + '/' + ic + '.svg' : '@', icg: '', u: st[id] !== undefined ? 1 : 0, t: st[id] || 0 }));
}
module.exports = { GAMES, find, parse, sync };
