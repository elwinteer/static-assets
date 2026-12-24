'use strict';
/* CycloManiacs 2 (port propio): el juego guarda la partida en el almacenamiento local de su ventana (WebView2, formato LevelDB).
   Acá solo se lee: se busca la versión más nueva de la partida y se muestran los logros del juego más los de avance. */
const { syncWith } = require('./flsave.js');
const KEY = 'cyclomaniacs2_port_save';
const vi = (b, p) => { let r = 0, m = 1; for (let i = 0; i < 9; i++) { const c = b[p.o++]; if (c === undefined) throw new Error('fin'); r += (c & 127) * m; if (c < 128) return r; m *= 128; } throw new Error('número'); };
function snappy(b) {
  const p = { o: 0 }, n = vi(b, p); if (n > 5e7) throw new Error('tamaño'); const out = Buffer.alloc(n); let w = 0;
  while (p.o < b.length) {
    const t = b[p.o++], k = t & 3; let len, off;
    if (k === 0) { len = t >> 2; if (len > 59) { const q = len - 59; len = b.readUIntLE(p.o, q); p.o += q; } len++; if (p.o + len > b.length || w + len > n) throw new Error('copia'); b.copy(out, w, p.o, p.o + len); p.o += len; w += len; continue; }
    if (k === 1) { len = ((t >> 2) & 7) + 4; off = ((t >> 5) << 8) | b[p.o++]; } else if (k === 2) { len = (t >> 2) + 1; off = b.readUInt16LE(p.o); p.o += 2; } else { len = (t >> 2) + 1; off = b.readUInt32LE(p.o); p.o += 4; }
    if (!off || off > w || w + len > n) throw new Error('copia'); for (let i = 0; i < len; i++, w++) out[w] = out[w - off];
  }
  if (w !== n) throw new Error('largo'); return out;
}
/* f(clave, secuencia, tipo, valor) */
function sst(b, f) {
  if (b.length < 48 || b.readUInt32LE(b.length - 8) !== 0x8b80fb57 || b.readUInt32LE(b.length - 4) !== 0xdb477524) return;
  const block = (o, s) => { const t = b[o + s], d = b.slice(o, o + s); if (t === 0) return d; if (t === 1) return snappy(d); throw new Error('compresión'); };
  const each = (d, g) => { const end = d.length - 4 - d.readUInt32LE(d.length - 4) * 4, p = { o: 0 }; let k = Buffer.alloc(0); while (p.o < end) { const sh = vi(d, p), ns = vi(d, p), vl = vi(d, p); k = Buffer.concat([k.slice(0, sh), d.slice(p.o, p.o + ns)]); p.o += ns; g(k, d.slice(p.o, p.o + vl)); p.o += vl; } };
  const p = { o: b.length - 48 }; vi(b, p); vi(b, p); const io = vi(b, p), is = vi(b, p);
  each(block(io, is), (_k, h) => { const q = { o: 0 }, o = vi(h, q), s = vi(h, q); try { each(block(o, s), (k, v) => { const n = k.length - 8; if (n >= 0) f(k.slice(0, n), k.readUIntLE(n + 1, 6), k[n], v); }); } catch (e) {} });
}
function wal(b, f) {
  let o = 0, cur = [];
  const batch = (d) => { try { let s = d.readUIntLE(0, 6); const n = d.readUInt32LE(8), p = { o: 12 }; for (let i = 0; i < n; i++, s++) { const t = d[p.o++], kl = vi(d, p), k = d.slice(p.o, p.o + kl); p.o += kl; let v = null; if (t === 1) { const vl = vi(d, p); if (p.o + vl > d.length) return; v = d.slice(p.o, p.o + vl); p.o += vl; } f(k, s, t, v); } } catch (e) {} };
  while (o + 7 <= b.length) {
    const left = 32768 - o % 32768; if (left < 7) { o += left; continue; }
    const l = b.readUInt16LE(o + 4), t = b[o + 6]; if (!t && !l) { o += left; continue; } if (o + 7 + l > b.length) break;
    const d = b.slice(o + 7, o + 7 + l); o += 7 + l;
    if (t === 1) { cur = []; batch(d); } else if (t === 2) cur = [d]; else if (t === 3) cur.push(d); else if (t === 4) { cur.push(d); batch(Buffer.concat(cur)); cur = []; }
  }
}
const text = (v) => (v[0] === 1 ? v.toString('latin1', 1) : v.toString('utf16le', 1));
/* última partida escrita, mirando todos los archivos de la carpeta */
function read(fs, path, dir) {
  let best = -1, val = null; const K = Buffer.from(KEY, 'latin1');
  const f = (k, s, t, v) => { if (s > best && k[0] === 95 && k.length > K.length && k.slice(-K.length).equals(K) && k[k.length - K.length - 1] === 1) { best = s; val = t === 1 ? v : null; } };
  for (const n of fs.readdirSync(dir)) if (/^\d+\.(ldb|sst|log)$/i.test(n)) { try { const b = fs.readFileSync(path.join(dir, n)); /\.log$/i.test(n) ? wal(b, f) : sst(b, f); } catch (e) {} }
  if (!val) return null; try { const s = JSON.parse(text(val)); return s && s.stats && s.items ? s : null; } catch (e) { return null; }
}
/* pistas donde se corre solo: ahí llegar primero no es ganarle a nadie */
const SOLO = new Set('asteroid_bottom bird_chase fire_rain half_pipe infinity_race lost_world machines machines1 unblocked_drains winnie_chase'.split(' '));
function facts(s) {
  const own = (n) => !!(s.items[n] && s.items[n].o), T = s.totals || {}, tk = Object.keys(s.tasks || {}).filter((k) => s.tasks[k] && k.includes('|')), lv = Object.values(s.levels || {});
  const F = { carreras: T.races || 0, trucos: T.stunts || 0, zombis: T.zombies || 0, retos: tk.length, plata: s.cash || 0, pizza: own('pizza') ? 1 : 0, codigo: own('self_destruct_code') ? 1 : 0, villanos: own('beat_baddies_badge') ? 1 : 0,
    mini: tk.filter((k) => /^minigame_/.test(k)).length, corredores: Object.keys(s.items).filter((k) => /^bike_/.test(k) && own(k)).length, pistas: lv.filter((l) => l && l.bestTime < 1e8).length, oros: Object.entries(s.levels || {}).filter(([k, l]) => l && l.bestPlace === 0 && !SOLO.has(k)).length };
  for (const k in s.ach || {}) if (s.ach[k]) F['a_' + k] = 1;
  return F;
}
/* id, nombre, descripción, dato, meta. Los que empiezan con a_ los otorga el propio juego; el resto se calcula con la partida */
const LIST = [
  ['first', 'Primera carrera', 'Termina una carrera.', 'a_first', 1],
  ['win', 'A lo ganador', 'Gana una carrera.', 'a_win', 1],
  ['clean', 'Sin raspones', 'Gana una carrera sin chocar.', 'a_clean', 1],
  ['hard', 'Desafío aceptado', 'Gana una carrera con rivales difíciles.', 'a_hard', 1],
  ['back3', 'Voltereta', 'Haz 3 mortales atrás seguidos.', 'a_back3', 1],
  ['front3', 'Tirabuzón', 'Haz 3 mortales adelante seguidos.', 'a_front3', 1],
  ['air', 'Pájaro', 'Permanece 3 segundos en el aire.', 'a_air', 1],
  ['wheelie', 'Caballito', 'Mantente 3 segundos en una rueda.', 'a_wheelie', 1],
  ['boost', 'A fondo', 'Mantén el turbo al máximo durante 2 segundos.', 'a_boost', 1],
  ['zombie', 'Carnicero', 'Revienta un zombi.', 'a_zombie', 1],
  ['zombie20', 'Apocalipsis', 'Revienta 20 zombis.', 'zombis', 20],
  ['stunts100', 'Acróbata', 'Haz 100 trucos en total.', 'trucos', 100],
  ['stunts1000', 'Estrella del circo', 'Haz 1000 trucos en total.', 'trucos', 1000],
  ['races10', 'Habitué', 'Corre 10 carreras.', 'carreras', 10],
  ['races50', 'Veterano', 'Corre 50 carreras.', 'carreras', 50],
  ['rich', 'Plata dulce', 'Reúne $5000.', 'a_rich', 1],
  ['corr10', 'Buen elenco', 'Desbloquea 10 corredores.', 'corredores', 10],
  ['corr25', 'Medio pelotón', 'Desbloquea 25 corredores.', 'corredores', 25],
  ['corr50', 'Pelotón completo', 'Desbloquea los 50 corredores.', 'corredores', 50],
  ['pista10', 'De gira', 'Termina una carrera en 10 pistas distintas.', 'pistas', 10],
  ['oro10', 'Lo más alto del podio', 'Gana en 10 pistas con rivales.', 'oros', 10],
  ['oro25', 'Rey del pedal', 'Gana en 25 pistas con rivales.', 'oros', 25],
  ['mini1', 'Hora del recreo', 'Supera el objetivo de un minijuego.', 'mini', 1],
  ['mini6', 'Maestro de los minijuegos', 'Supera el objetivo de los 6 minijuegos.', 'mini', 6],
  ['pizza', 'El mapa era una pizza', 'Junta las 4 porciones de la pizza.', 'pizza', 1],
  ['codigo', 'Cuenta regresiva cancelada', 'Junta las 4 partes del código de autodestrucción.', 'codigo', 1],
  ['villanos', 'Adiós a los villanos', 'Derrota a los villanos en la carrera final.', 'villanos', 1],
  ['tasks10', 'Coleccionista', 'Cumple 10 desafíos.', 'a_tasks10', 1],
  ['tasks40', 'Perfeccionista', 'Cumple 40 desafíos.', 'a_tasks40', 1],
  ['tasks77', 'Maníaco del ciclismo', 'Cumple los 77 desafíos.', 'retos', 77]
];
const DIR = ['CycloManiacs2', 'webview', 'EBWebView', 'Default', 'Local Storage', 'leveldb'];
const match = (nm) => /\bcyclomaniacs\s*2\.exe$/i.test(String(nm || ''));
function sync(fs, path, local, stFile) {
  const d = path.join(local, ...DIR); let c = null, m = 0;
  try { for (const n of fs.readdirSync(d)) if (/^\d+\.(ldb|log)$/i.test(n)) { const t = fs.statSync(path.join(d, n)).mtimeMs; if (t > m) { m = t; c = path.join(d, n); } } } catch (e) {}
  return syncWith(fs, c ? [c] : [], stFile, LIST, () => { const s = read(fs, path, d); return s && facts(s); }, () => '@') || LIST.map(([id, n, x]) => ({ id, n, d: x, h: 0, ic: '@', icg: '', u: 0, t: 0, pr: 0 }));
}
module.exports = { read, sst, wal, snappy, facts, sync, match, LIST, DIR, KEY };
