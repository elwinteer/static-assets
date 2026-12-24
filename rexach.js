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
function sync(fs, path, docs, g, stFile) {
  let st = {}, U = null; try { st = JSON.parse(fs.readFileSync(stFile, 'utf8')) || {}; } catch (e) {}
  for (const d of g.dirs) { try { U = parse(fs.readFileSync(path.join(docs, d, 'achievements', g.title + '.toml'), 'utf8')); break; } catch (e) {} }
  if (!U && !Object.keys(st).length) return null;
  let dirty = false; for (const k in U || {}) if (st[k] === undefined) { st[k] = U[k]; dirty = true; }
  if (dirty) { try { const t = stFile + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, stFile); } catch (e) {} }
  return g.L.filter(([id]) => !(g.online || []).includes(id) || st[id] !== undefined).map(([id, n, d, ic]) => ({ id: String(id), n, d, h: 0, ic: 'img/' + g.img + '/' + ic + '.svg', icg: '', u: st[id] !== undefined ? 1 : 0, t: st[id] || 0 }));
}
module.exports = { GAMES, find, parse, sync };
