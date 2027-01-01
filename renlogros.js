'use strict';
/* Logros leídos de las partidas de juegos hechos con Ren'Py. Solo lee: nunca escribe en la carpeta del juego ni en sus partidas.
   Qué logros tiene cada juego y cómo se reconocen sale de fichas guardadas en la PC (userData/logros-r/*.dat), no de acá. */
const zlib = require('zlib');

/* ---- lector de pickle sin ejecutar nada: las clases quedan como objetos simples { k, a, st, l, m } ---- */
const LST = /(?:^|\.)(RevertableList|list)$/, DIC = /(?:^|\.)(RevertableDict|dict|OrderedDict|defaultdict)$/, SET = /(?:^|\.)(RevertableSet|set|frozenset)$/;
function mk(c, a) {
  const k = (c && c.g) || '';
  if (/_reconstructor$/.test(k)) { const o = mk(a[0], []); const b = a[2]; if (Array.isArray(o) && Array.isArray(b)) o.push(...b); else if (o instanceof Map && b instanceof Map) for (const [x, y] of b) o.set(x, y); return o; }
  if (LST.test(k)) return Array.isArray(a[0]) ? a[0].slice() : [];
  if (DIC.test(k)) return a[0] instanceof Map ? new Map(a[0]) : new Map();
  if (SET.test(k)) return new Set(Array.isArray(a[0]) || a[0] instanceof Set ? a[0] : []);
  return { k, a };
}
function unpickle(b) {
  let i = 0; const S = [], M = [], memo = new Map(), top = () => S[S.length - 1];
  const u4 = () => { const n = b.readUInt32LE(i); i += 4; return n; }, str = (n, e) => { const s = b.toString(e, i, i + n); i += n; return s; };
  const line = () => { const j = b.indexOf(10, i), s = b.toString('utf8', i, j); i = j + 1; return s; };
  const long = (n) => { if (!n) return 0; if (n <= 6) { const v = b.readIntLE(i, n); i += n; return v; } let v = 0n; for (let q = n - 1; q >= 0; q--) v = (v << 8n) | BigInt(b[i + q]); if (b[i + n - 1] & 128) v -= 1n << BigInt(8 * n); i += n; return Number(v); };
  const mark = () => S.splice(M.pop());
  const put = (n) => memo.set(n, top());
  const seti = (o, l) => { const m = o instanceof Map ? o : (o && typeof o === 'object' ? (o.m = o.m || new Map()) : null); if (m) for (let q = 0; q + 1 < l.length; q += 2) m.set(l[q], l[q + 1]); };
  const app = (o, l) => { const a = Array.isArray(o) ? o : (o && typeof o === 'object' ? (o.l = o.l || []) : []); for (const x of l) a.push(x); };
  while (i < b.length) {
    const c = b[i++];
    switch (c) {
      case 0x80: i++; break; case 0x95: i += 8; break; case 0x2e: return S.pop();
      case 0x28: M.push(S.length); break; case 0x30: S.pop(); break; case 0x31: mark(); break; case 0x32: S.push(top()); break;
      case 0x4e: S.push(null); break; case 0x88: S.push(true); break; case 0x89: S.push(false); break;
      case 0x4b: S.push(b[i++]); break; case 0x4d: S.push(b.readUInt16LE(i)); i += 2; break; case 0x4a: S.push(b.readInt32LE(i)); i += 4; break;
      case 0x8a: S.push(long(b[i++])); break; case 0x8b: S.push(long(u4())); break;
      case 0x49: { const s = line(); S.push(s === '01' ? true : s === '00' ? false : +s); break; } case 0x4c: S.push(+line().replace(/L$/, '')); break; case 0x46: S.push(+line()); break;
      case 0x47: S.push(b.readDoubleBE(i)); i += 8; break;
      case 0x55: S.push(str(b[i++], 'latin1')); break; case 0x54: S.push(str(u4(), 'latin1')); break;
      case 0x58: S.push(str(u4(), 'utf8')); break; case 0x8c: S.push(str(b[i++], 'utf8')); break; case 0x8d: { const n = Number(b.readBigUInt64LE(i)); i += 8; S.push(str(n, 'utf8')); break; }
      case 0x53: case 0x56: S.push(line().replace(/^['"]|['"]$/g, '')); break;
      case 0x42: S.push(str(u4(), 'latin1')); break; case 0x43: S.push(str(b[i++], 'latin1')); break; case 0x8e: { const n = Number(b.readBigUInt64LE(i)); i += 8; S.push(str(n, 'latin1')); break; }
      case 0x5d: S.push([]); break; case 0x29: S.push([]); break; case 0x7d: S.push(new Map()); break; case 0x8f: S.push(new Set()); break;
      case 0x6c: case 0x74: S.push(mark()); break; case 0x91: S.push(new Set(mark())); break; case 0x64: { const l = mark(), m = new Map(); seti(m, l); S.push(m); break; }
      case 0x85: S.push([S.pop()]); break; case 0x86: S.push(S.splice(-2)); break; case 0x87: S.push(S.splice(-3)); break;
      case 0x61: { const v = S.pop(); app(top(), [v]); break; } case 0x65: { const l = mark(); app(top(), l); break; }
      case 0x73: { const l = S.splice(-2); seti(top(), l); break; } case 0x75: { const l = mark(); seti(top(), l); break; }
      case 0x90: { const l = mark(), o = top(); if (o instanceof Set) l.forEach((x) => o.add(x)); break; }
      case 0x63: { const m = line(), n = line(); S.push({ g: m + '.' + n }); break; } case 0x93: { const [m, n] = S.splice(-2); S.push({ g: m + '.' + n }); break; }
      case 0x52: case 0x81: { const a = S.pop(), f = S.pop(); S.push(mk(f, a || [])); break; } case 0x92: { S.pop(); const a = S.pop(), f = S.pop(); S.push(mk(f, a || [])); break; }
      case 0x69: { const m = line(), n = line(); S.push(mk({ g: m + '.' + n }, mark())); break; } case 0x6f: { const l = mark(); S.push(mk(l[0], l.slice(1))); break; }
      case 0x62: { const st = S.pop(), o = top(); if (o && typeof o === 'object') o.st = st; break; }
      case 0x71: put(b[i++]); break; case 0x72: put(u4()); break; case 0x70: put(+line()); break; case 0x94: put(memo.size); break;
      case 0x68: S.push(memo.get(b[i++])); break; case 0x6a: S.push(memo.get(u4())); break; case 0x67: S.push(memo.get(+line())); break;
      case 0x50: line(); S.push(null); break; case 0x51: S.pop(); S.push(null); break;
      default: throw new Error('pickle ' + c.toString(16) + ' @' + i);
    }
  }
  throw new Error('pickle incompleto');
}
/* datos que el juego comparte entre todas las partidas */
function persistent(buf) { const o = unpickle(zlib.inflateSync(buf)); let s = o && o.st; if (Array.isArray(s)) s = s[0]; return s instanceof Map ? s : new Map(); }
/* un archivo dentro de una partida (es un zip) */
function unzip(buf, name) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error('zip');
  let p = buf.readUInt32LE(e + 16);
  for (let n = buf.readUInt16LE(e + 10); n > 0; n--) {
    const nl = buf.readUInt16LE(p + 28), nm = buf.toString('utf8', p + 46, p + 46 + nl);
    if (nm === name) { const m = buf.readUInt16LE(p + 10), z = buf.readUInt32LE(p + 20), h = buf.readUInt32LE(p + 42), d = h + 30 + buf.readUInt16LE(h + 26) + buf.readUInt16LE(h + 28), x = buf.subarray(d, d + z); return m === 8 ? zlib.inflateRawSync(x) : x; }
    p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  throw new Error('sin ' + name);
}
function save(buf) { const r = unpickle(unzip(buf, 'log')); return r && r[0] instanceof Map ? r[0] : new Map(); }

/* ---- imágenes dentro de los paquetes .rpa del juego ---- */
function rpaIx(fs, fd) { const h = Buffer.alloc(80); fs.readSync(fd, h, 0, 80, 0); const m = /^RPA-3\.[0-9] ([0-9a-f]+) ([0-9a-f]+)/.exec(h.toString('latin1')); if (!m) return null; const off = parseInt(m[1], 16), sz = fs.fstatSync(fd).size - off; if (sz <= 0 || sz > 64e6) return null; const ib = Buffer.alloc(sz); fs.readSync(fd, ib, 0, sz, off); return { ix: unpickle(zlib.inflateSync(ib)), key: parseInt(m[2], 16) }; }
const rpaNames = (fs, file) => { const fd = fs.openSync(file, 'r'); try { const r = rpaIx(fs, fd); return r ? [...r.ix.keys()].map(String) : []; } finally { fs.closeSync(fd); } };
/* el índice de cada paquete se lee una vez y se reusa mientras el archivo no cambie */
const RIX = new Map();
function rpaIxC(fs, fd, file) { const s = fs.fstatSync(fd), k = s.size + '|' + s.mtimeMs, c = RIX.get(file); if (c && c.k === k) return c.r; const r = rpaIx(fs, fd); if (RIX.size > 11) RIX.delete(RIX.keys().next().value); RIX.set(file, { k, r }); return r; }
function rpaRead(fs, file, names, max = 4e6) {
  const fd = fs.openSync(file, 'r'), out = {};
  try {
    const r = rpaIxC(fs, fd, file); if (!r) return out; const ix = r.ix, key = r.key, X = (a) => Number(BigInt(a) ^ BigInt(key));
    for (const n of names) { let v = ix.get(n) || ix.get('images/' + n); if (!v) for (const [k, x] of ix) if (typeof k === 'string' && k.endsWith('/' + n)) { v = x; break; } if (!v || !v[0]) continue; const o = X(v[0][0]), l = X(v[0][1]), pre = Buffer.from(String(v[0][2] || ''), 'latin1'); if (l <= 0 || l > max) continue; const b = Buffer.alloc(l); fs.readSync(fd, b, 0, l, o); out[n] = Buffer.concat([pre, b]); }
  } finally { fs.closeSync(fd); }
  return out;
}

/* ---- reglas: cada una devuelve cuánto lleva y cuánto hace falta ---- */
const num = (v) => (v === true ? 1 : typeof v === 'number' ? v : 0);
const cmp = (a, op, b) => (op === 's' ? String(a) === b : op === '=' ? num(a) === b : op === '<' ? num(a) < b : num(a) >= b);
/* C: { p: Map compartido, s: Map de la partida o null, img:Set } */
function ev(r, C) {
  const [t, a, b, c] = r, ok = (x) => [x ? 1 : 0, 1];
  if (t === 'all') { let n = 0; for (const x of a) { const q = ev(x, C); if (q[0] >= q[1]) n++; } return a.length === 1 ? ev(a[0], C) : [n === a.length ? 1 : 0, 1]; }
  if (t === 'any') { let m = [0, 1]; for (const x of a) { const q = ev(x, C); if (q[0] >= q[1]) return [1, 1]; if (q[0] / q[1] > m[0] / m[1]) m = q; } return m; }
  if (t === 'no') { const q = ev(a, C); return ok(q[0] < q[1]); }
  if (t === 'p') return ok(b ? cmp(C.p.get(a), b, c) : C.p.get(a) === true);
  if (t === 'pl') { const m = C.p.get(a); return ok(m instanceof Map && m.get(b) === false); } /* el juego anota false cuando ya no está bloqueado */
  if (t === 'pc') { const re = new RegExp(a); let n = 0; for (const [k, v] of C.p) if (typeof k === 'string' && re.test(k)) n += Array.isArray(v) ? v.filter((x) => x === true).length : v === true ? 1 : 0; return [Math.min(n, b), b]; }
  if (t === 'l') { const m = C.p.get('_seen_ever'); return ok(m instanceof Map && m.get(a) === true); }
  if (t === 'i') { if (!C.img) { C.img = new Set(); const m = C.p.get('_seen_images'); if (m instanceof Map) for (const k of m.keys()) C.img.add(Array.isArray(k) ? k.join(' ') : String(k)); } return ok(C.img.has(a)); }
  if (t === 'c') { if (!C.ch) { C.ch = []; const m = C.p.get('_chosen'); if (m instanceof Map) for (const k of m.keys()) if (Array.isArray(k)) C.ch.push(String(Array.isArray(k[0]) ? k[0][0] : k[0]) + '|' + k[1]); } return ok(C.ch.some((x) => x.includes(a) && x.includes(b || ''))); }
  if (t === 'v') { if (!C.s || !C.s.has('store.' + a)) return [0, b === '>' && c > 1 ? c : 1]; const v = C.s.get('store.' + a); if (b === '>' && c > 1) return [Math.max(0, Math.min(num(v), c)), c]; return ok(b ? cmp(v, b, c) : v === true); }
  /* número (o cantidad de cosas) guardado adentro de un objeto de la partida: 'game.timer.gameday' */
  if (t === 'o') { let o = C.s && C.s.get('store.' + a.split('.')[0]); for (const k of a.split('.').slice(1)) { let s = o && o.st; if (Array.isArray(s)) s = s.find((x) => x instanceof Map); o = o instanceof Map ? o.get(k) : s instanceof Map ? s.get(k) : null; } const n = Array.isArray(o) ? o.length : o && Array.isArray(o.l) ? o.l.length : o instanceof Set ? o.size : num(o); return [Math.max(0, Math.min(n, b)), b]; }
  return [0, 1];
}

/* registro para el resumen anual: qué se vio y cuándo (el juego guarda la fecha de cada cosa), puntos y contadores */
function reg(W, C, old) {
  const o = Object.assign({}, old), ch = C.p.get('_changed'), t = (k) => (ch instanceof Map && +ch.get(k)) || 0;
  if (W.who) { o.ev = []; o.who = W.who.map(([n, re]) => { const r = new RegExp(re); let c = 0, all = 0; for (const [k, v] of C.p) if (typeof k === 'string' && r.test(k)) { all++; if (v === true) { c++; o.ev.push([Math.round(t(k)), n, k]); } } return [n, c, all]; }); o.ev.sort((a, b) => a[0] - b[0]); }
  if (C.s) { if (W.rel) o.rel = W.rel.map(([n, k]) => [n, num(C.s.get('store.' + k))]); if (W.v) { o.v = {}; for (const k in W.v) { const x = C.s.get('store.' + W.v[k]); if (typeof x === 'number' || typeof x === 'string') o.v[k] = x; } } if (W.o) { o.o = {}; for (const k in W.o) o.o[k] = ev(['o', W.o[k], 1e9], C)[0]; } }
  if (W.s) o.s = 1; return o;
}

const pack = (o) => zlib.deflateSync(Buffer.from(JSON.stringify(o))), unpack = (b) => JSON.parse(zlib.inflateSync(b).toString('utf8'));
/* fichas de la PC: { exe:[nombres], sav:'carpeta en AppData\\Roaming\\RenPy', steam:app, rpa:'archivo', l:[[clave,nombre,descripción,imagen,regla,oculto,propio]] } */
function cards(fs, path, dir) { const o = []; let L = []; try { L = fs.readdirSync(dir); } catch (e) {} for (const f of L) if (/^f\d+\.dat$/.test(f)) try { o.push(Object.assign(unpack(fs.readFileSync(path.join(dir, f))), { f })); } catch (e) {} return o; }
function find(fs, path, dir, exe) { const n = String(exe || '').split(/[\\/]/).pop().toLowerCase(); return n ? cards(fs, path, dir).find((c) => (c.exe || []).includes(n)) || null : null; }
/* lee lo que cambió desde la última vez. Un logro ganado queda ganado aunque después se cargue una partida vieja */
async function sync(fs, path, dir, exe, base) {
  const F = find(fs, path, dir, exe); if (!F) return null;
  const sf = path.join(dir, F.f.replace(/^f/, 'e')), sd = path.join(base, F.sav); let st = { u: {}, m: {}, g: {} }; let first = true;
  try { st = Object.assign(st, unpack(fs.readFileSync(sf))); first = false; } catch (e) {}
  let P = null, pm = 0; try { const f = path.join(sd, 'persistent'); pm = fs.statSync(f).mtimeMs; P = persistent(fs.readFileSync(f)); } catch (e) {}
  if (P) {
    let L = []; try { L = fs.readdirSync(sd).filter((x) => /\.save$/i.test(x)).map((x) => ({ x, m: fs.statSync(path.join(sd, x)).mtimeMs })).filter((q) => st.m[q.x] !== q.m).sort((a, b) => b.m - a.m).slice(0, 40); } catch (e) {}
    const C = { p: P, s: null }, look = (t) => { for (const d of F.l) { if (st.u[d[0]]) continue; let q; try { q = ev(d[4], C); } catch (e) { continue; } if (q[0] >= q[1]) st.u[d[0]] = first ? 1 : Math.round((t || Date.now()) / 1000); else if (q[1] > 1) st.g[d[0]] = Math.floor(q[0] / q[1] * 100); } };
    const rg = () => { if (F.w) try { st.w = reg(F.w, C, st.w); } catch (e) {} };
    if (!L.length) { look(pm); rg(); }
    for (const q of L.reverse()) { try { C.s = save(fs.readFileSync(path.join(sd, q.x))); st.m[q.x] = q.m; look(q.m); rg(); } catch (e) { C.s = null; look(pm); } await new Promise((r) => setImmediate(r)); }
    if (first || L.length || pm !== st.pm) { st.pm = pm; try { fs.writeFileSync(sf, pack(st)); } catch (e) {} }
  }
  return { F, w: st.w || (F.w && F.w.s ? { s: 1 } : null), played: !!P, list: F.l.map((d) => ({ id: d[0], n: d[1], d: d[2], im: d[3] || '', u: !!st.u[d[0]], t: st.u[d[0]] > 1 ? st.u[d[0]] : 0, pr: st.u[d[0]] ? 0 : st.g[d[0]] || 0, h: !!d[5], x: d[6] ? 1 : 0 })) };
}
/* ---- personajes: fichas de la PC (logros-r/c.dat) + imágenes que el juego ya mostró, sin adelantar nada que no se haya visto ---- */
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const IDX = {}, NOI = /(^|_)(bg|report|freeroam|hover|idle|card|money|blink[12]|mask)(\d|_|$)/;
async function index(fs, path, root) {
  if (IDX[root]) return IDX[root]; const m = new Map(), P = fs.promises;
  const walk = async (d, k) => { let L = []; try { L = await P.readdir(d, { withFileTypes: true }); } catch (e) { return; } for (const x of L) { if (x.isDirectory()) { if (k < 8) await walk(path.join(d, x.name), k + 1); } else if (/\.(jpe?g|png|webp|webm|mp4|ogv)$/i.test(x.name)) { const n = x.name.replace(/\.\w+$/, '').toLowerCase(); if (!m.has(n)) m.set(n, path.join(d, x.name)); } } };
  await walk(path.join(root, 'images'), 0);
  let R = []; try { R = (await P.readdir(root)).filter((x) => /\.rpa$/i.test(x)); } catch (e) {}
  for (const f of R) { try { for (const n of rpaNames(fs, path.join(root, f))) { if (!/\.(jpe?g|png|webp|webm|mp4|ogv)$/i.test(n)) continue; const b = n.split('/').pop().replace(/\.\w+$/, '').toLowerCase(); if (!m.has(b)) m.set(b, 'rpa:' + f + '|' + n); } } catch (e) {} }
  return m.size ? (IDX[root] = m) : m;
}
function girlGame(fs, path, dir, exe, nm) {
  let D; try { D = unpack(fs.readFileSync(path.join(dir, 'c.dat'))); } catch (e) { return null; }
  const e = String(exe || '').split(/[\\/]/).pop().toLowerCase().replace(/(-32)?\.exe$/, ''), n = norm(nm), en = e.replace(/[^a-z0-9]/g, '');
  return D.g.find((g) => g.t.some((t) => n === t || n.startsWith(t + ' ') || en === t.replace(/ /g, ''))) || null;
}
/* personajes que quedan afuera (solo su huella, sin nombres en el repositorio) */
const OUT = new Set(['f0d346c1b2aeb2b8', '1032bccbb879cc01', '68f1800641f1cfaf']);
const out = (n) => n.split(/[^a-z]+/).some((w) => w && OUT.has(require('crypto').createHash('sha1').update('wt:' + w).digest('hex').slice(0, 16)));
/* detección por nombre de archivo: la primera palabra de la imagen suele ser el personaje */
const STOP = new Set('bg cg ui gui fx sfx anim animation scene scenes event events img image images black white menu main map icon icons button phone text title logo end intro room day night kitchen bedroom bathroom house school college office street park bar club car bus beach pool city outside inside hall door window the and movie video transition effect overlay screen side sprite sprites body face eyes mouth hair hand item items inventory quest shop game new old all mc player you guy guys man men boy dad father splash loading note mail msg chat cursor mask layer frame border blank temp test'.split(' '));
function detect(seen, at, known) {
  const G = new Map();
  for (const n of seen) {
    if (NOI.test(n) || out(n) || known.some((r) => r.test(n))) continue;
    const t = (n.split(/[ _]/)[0] || '').replace(/\d+$/, ''); if (!/^[a-z]{3,16}$/.test(t) || STOP.has(t)) continue;
    const f = at(n); if (!f) continue; if (!G.has(t)) G.set(t, { all: [], vid: [] });
    G.get(t)[/\.(webm|mp4|ogv)$/i.test(f) ? 'vid' : 'all'].push(f);
  }
  return [...G].map(([k, v]) => ({ k, n: k[0].toUpperCase() + k.slice(1), d: '', auto: true, all: [...new Set(v.all)], vid: [...new Set(v.vid)] }))
    .filter((c) => c.all.length >= 5).sort((a, b) => b.all.length - a.all.length).slice(0, 40).map((c) => Object.assign(c, { hero: c.all.slice(0, 60) }));
}
/* juegos que no son de Ren'Py: no dejan registro de lo visto, así que se leen los archivos sueltos de la carpeta del juego */
const MEDIA = /\.(jpe?g|png|webp|gif|webm|mp4|ogv|rpgmvp|rpgmvm|png_|webm_)$/i, VIDEO = /\.(webm|mp4|ogv|rpgmvm|webm_)$/i, ENC = /\.(rpgmvp|rpgmvm|png_|webm_)$/i;
const SKIP = /^(ui|gui|icons?|system|fonts?|plugins?|node_modules|locales|swiftshader|renpy|lib|engine|tiles?|tilesets?|parallaxes|animations|characters|faces|enemies|sv_actors|sv_enemies|battlebacks?\d?|titles\d?|save|saves|_commonredist|redist|directx)$/i;
const SHARED = /^(desktop|escritorio|downloads|descargas|documents|documentos|my documents|pictures|im[aá]genes|videos|music|m[uú]sica|games|juegos|users|program files.*|onedrive)$/i;
function isRenpy(fs, path, exe) { const d = path.dirname(exe), g = path.join(d, 'game'); if (fs.existsSync(path.join(d, 'renpy')) || fs.existsSync(path.join(g, 'saves', 'persistent'))) return true; try { return fs.readdirSync(g).some((f) => /\.(rpa|rpyc?)$/i.test(f)); } catch (e) { return false; } }
async function loose(fs, path, exe, max = 4000) {
  const empty = { list: [], imgs: [], vids: [], loose: true }, dir = path.dirname(exe);
  /* solo dentro de la carpeta propia del juego: nunca en Descargas, el Escritorio o la raíz de un disco */
  if (!/\.(exe|html?)$/i.test(exe) || path.dirname(dir) === dir || SHARED.test(path.basename(dir))) return empty;
  let base = dir, only = null;
  for (const b of [path.join(dir, 'www'), dir]) if (fs.existsSync(path.join(b, 'data', 'System.json')) && fs.existsSync(path.join(b, 'img'))) { base = b; only = [path.join(b, 'img', 'pictures'), path.join(b, 'movies')]; break; }
  const files = [], P = fs.promises; let n = 0;
  const walk = async (d, k) => { let L = []; try { L = await P.readdir(d, { withFileTypes: true }); } catch (e) { return; } for (const x of L) { if (files.length >= max || ++n > 40000) return; const f = path.join(d, x.name); if (x.isDirectory()) { if (k < 5 && !SKIP.test(x.name)) await walk(f, k + 1); } else if (MEDIA.test(x.name)) { if (!only && !VIDEO.test(x.name)) { try { if ((await P.stat(f)).size < 30720) continue; } catch (e) { continue; } } files.push(f); } } };
  for (const d of only || [base]) await walk(d, 0);
  const M = new Map(), imgs = [], vids = [];
  for (const f of files) {
    const rel = path.relative(dir, f).split(path.sep).join('/'), low = rel.toLowerCase(); if (out(low)) continue;
    const name = low.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-.]+/g, ' '); if (NOI.test(name)) continue;
    const ref = ENC.test(f) ? 'rpgm:' + rel : f; (VIDEO.test(f) ? vids : imgs).push(ref);
    let key = name; for (let i = 2; M.has(key); i++) key = name + ' ' + i; M.set(key, ref);
  }
  /* los archivos cifrados de RPG Maker se reconocen como video por su extensión original */
  const G = detect([...M.keys()], (k) => M.get(k), []);
  for (const c of G) { c.vid = c.vid.concat(c.all.filter((f) => VIDEO.test(f))); c.all = c.all.filter((f) => !VIDEO.test(f)); c.hero = c.all.slice(0, 60); }
  return { list: G.filter((c) => c.all.length), imgs: imgs.sort(), vids: vids.sort(), loose: true };
}
/* lee un archivo cifrado de RPG Maker con la clave que trae el propio juego */
function rpgm(fs, path, exe, rel) {
  const dir = path.resolve(path.dirname(exe)), f = path.resolve(dir, rel); if (!f.startsWith(dir + path.sep) || !ENC.test(f)) return null;
  let key = ''; for (const b of [path.join(dir, 'www'), dir]) if (!key) try { key = JSON.parse(fs.readFileSync(path.join(b, 'data', 'System.json'), 'utf8').replace(/^\ufeff/, '')).encryptionKey || ''; } catch (e) {}
  const k = (key.match(/../g) || []).map((h) => parseInt(h, 16)), buf = fs.readFileSync(f); if (k.length < 16 || buf.length < 32) return null;
  const body = Buffer.from(buf.subarray(16)); for (let i = 0; i < 16; i++) body[i] ^= k[i];
  return { buf: body, mime: VIDEO.test(f) ? 'video/webm' : 'image/png' };
}
/* juegos que quedan afuera del todo (huella y largo) */
const OUTG = [[14, '31bfc10186dd0a3d'], [13, 'bfafb05bcbe07f54']];
const blocked = (...names) => names.some((s) => { const c = norm(s).replace(/ /g, ''); return OUTG.some(([l, h]) => require('crypto').createHash('sha1').update('wt:' + c.slice(0, l)).digest('hex').slice(0, 16) === h); });
/* qué pasó en cada escena ya vista, según cómo la nombró el propio juego. Las tomas numeradas de una misma escena cuentan como una */
const ACT = { o: /blow_?job|deep_?throat|face_?fuck|fellat|(^|[^a-z])(bj|oral|suck|sucking)(?![a-z])/, a: /butt_?fuck|ass_?fuck|(^|[^a-z])anal(?![a-z])/ };
const YNG = /(^|[^a-z])(lolis?|shotas?|kids?|child\w*|teen\w*|young\w*|little|school\w*|student\w*|minors?)(?![a-z])/;
function acts(names, keys) {
  const o = {}; for (const n of names) {
    if (out(n) || YNG.test(n)) continue; const k = keys.find((x) => x[1].test(n)); if (!k) continue;
    for (const t in ACT) if (ACT[t].test(n)) { const q = o[k[0]] = o[k[0]] || {}; (q[t] = q[t] || new Set()).add(n.replace(/[ _-]*\d+[a-z]?([ _-]+\d*[a-z]?)*$/, '')); }
  }
  for (const k in o) for (const t in o[k]) o[k][t] = o[k][t].size; return o;
}
async function girls(fs, path, dir, exe, nm, base) {
  /* el juego se reconoce por sus propios archivos, no por el nombre que se le ponga en el launcher */
  let own = []; try { own = fs.readdirSync(path.dirname(String(exe || ''))).filter((f) => /\.(exe|py|sh)$/i.test(f)).map((f) => f.replace(/\.[a-z]+$/i, '')); } catch (e) {}
  if (blocked(String(exe || '').split(/[\\/]/).pop().replace(/\.exe$/i, ''), path.basename(path.dirname(String(exe || ''))), ...own)) return { blocked: true, list: [] };
  if (!exe) return null; if (!isRenpy(fs, path, exe)) return loose(fs, path, exe); const G = girlGame(fs, path, dir, exe, nm) || { c: [] };
  const root = path.join(path.dirname(exe), 'game'); let P = null; for (const f of [G.sav && path.join(base, G.sav, 'persistent'), path.join(root, 'saves', 'persistent')]) if (f && !P) try { P = persistent(fs.readFileSync(f)); } catch (e) {}
  const S = P && P.get('_seen_images'); if (!(S instanceof Map)) return { list: [], imgs: [], vids: [] };
  const M = await index(fs, path, root), seen = new Set(); for (const k of S.keys()) if (Array.isArray(k) && k.every((x) => typeof x === 'string')) seen.add(k.join(' ').toLowerCase());
  const at = (n) => M.get(n) || M.get(n + '_blink0') || '', list = [];
  const known = [];
  for (const c of G.c) {
    const key = new RegExp('(^|[^a-z])' + (c.k || c.n.toLowerCase()) + '([^a-z]|$)'), by = new Set(c.by || []), all = [], h = [], vid = [];
    for (const n of seen) { const own = key.test(n), said = by.has(n); if ((!own && !said) || NOI.test(n)) continue; const f = at(n); if (!f) continue; if (/\.(webm|mp4|ogv)$/i.test(f)) { if (own && !/[\\/]report[\\/]/i.test(f)) vid.push(f); continue; } all.push(f); if (own && said) h.push(f); }
    const best = (c.best || []).filter((n) => seen.has(n)).map(at).filter(Boolean); const hero = best.length ? best.concat(h.filter((f) => !best.includes(f) && !/[\\/]ep1[\\/]/.test(f))) : h.length ? h : by.size ? [] : all;
    known.push(key);
    if (hero.length) list.push({ k: c.k || c.n.toLowerCase(), n: c.n, d: c.d, hero, all: hero.concat(all.filter((f) => !hero.includes(f))), vid: [...new Set(vid)] });
  }
  const imgs = [], vids = []; for (const n of seen) { if (NOI.test(n) || out(n)) continue; const f = at(n); if (f) (/\.(webm|mp4|ogv)$/i.test(f) ? vids : imgs).push(f); }
  const L = list.concat(detect(seen, at, known)), rx = (k) => new RegExp('(^|[^a-z])' + String(k).replace(/[^a-z0-9|()?:_ -]/g, '') + '([^a-z]|$)'), ks = L.map((c) => [c.k, rx(c.k)]), E = P.get('_seen_ever');
  const A = acts(seen, ks), B = E instanceof Map ? acts([...E.keys()].filter((k) => typeof k === 'string').map((k) => k.toLowerCase()), ks) : {};
  for (const c of L) { const a = A[c.k] || {}, b = B[c.k] || {}; c.ac = { o: a.o || b.o || 0, a: a.a || b.a || 0 }; }
  return { list: L, imgs: [...new Set(imgs)].sort(), vids: [...new Set(vids)].sort() };
}
/* escenas del juego con sus imágenes y su tipo. El tipo sale del nombre del archivo y, si el nombre no dice nada, de lo que se habla en ese momento.
   sc incluye las que todavía no se vieron (sn: 0): sirven solo para reconocerlas en pantalla y nunca se muestran */
const SEXN = /(^|[^a-z])(sex\d*|fuck\w*|cum\w*|creampie|missionary|doggy\w*|cowgirl|hand_?job|tit_?job|foot_?job|cunni\w*|69|threesome|orgasm|finger(ing)?|riding)(?![a-z])/, VX = /\.(webm|mp4|ogv|rpgmvm|webm_)$/i;
const stem = (n) => n.replace(/[ _-]*\d+[a-z]?([ _-]+\d*[a-z]?)*$/, '') || n;
/* una escena que el juego parte en pedazos se junta en una: misma mujer y o comparten buena parte de lo que muestran,
   o son partes seguidas (parte 1, parte 2) con imágenes que se llaman igual. al[] guarda los nombres anteriores */
const parte = (id) => id.replace(/#\d+$/, '').replace(/([_ -]?(part|pt|p)[_ -]?\d+|[_ -]\d+[a-z]?|[_ -][ab])$/i, '');
function juntar(L) {
  const R = L.map((_, i) => i), raiz = (i) => (R[i] === i ? i : (R[i] = raiz(R[i])));
  const I = L.map((s) => ({ f: new Set(s.f), n: new Set(s.f.map((x) => stem(x.split(/[\\/:]/).pop().replace(/\.[^.]+$/, '').toLowerCase()))), p: parte(s.id) }));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (!L[i].k || L[i].k !== L[j].k) continue; let c = 0; for (const x of I[j].f) if (I[i].f.has(x)) c++;
    if ((c >= 2 && c * 2 >= Math.min(I[i].f.size, I[j].f.size)) || (I[i].p === I[j].p && [...I[j].n].some((x) => I[i].n.has(x)))) R[raiz(j)] = raiz(i);
  }
  const out = [], G = new Map();
  L.forEach((s, i) => { const r = raiz(i), o = G.get(r); if (!o) { const n = Object.assign({}, s); G.set(r, n); out.push(n); return; } o.f = [...new Set(o.f.concat(s.f))]; o.v = [...new Set(o.v.concat(s.v))]; o.o |= s.o; o.a |= s.a; o.sn |= s.sn; o.al = (o.al || []).concat(s.id); });
  return out;
}
async function escenas(fs, path, dir, exe, nm, base, guion) {
  const G = await girls(fs, path, dir, exe, nm, base); if (!G || G.blocked) return { blocked: !!(G && G.blocked), ac: {}, sc: [] };
  const rx = (k) => new RegExp('(^|[^a-z])' + String(k).replace(/[^a-z0-9|()?:_ -]/g, '') + '([^a-z]|$)'), L = G.list.map((c) => [c.k, rx(c.k), norm(c.n)]), who = (n) => (L.find((x) => x[1].test(n)) || [''])[0], bad = (n) => NOI.test(n) || out(n) || YNG.test(n);
  const kind = (n) => (ACT.o.test(n) ? 'o' : ACT.a.test(n) ? 'a' : ''), sc = [], used = new Set(), ac = {}; for (const c of G.list) ac[c.k] = Object.assign({ o: 0, a: 0 }, c.ac);
  let seen = null, M = null, img = {};
  if (!G.loose) {
    const root = path.join(path.dirname(exe), 'game'), H = girlGame(fs, path, dir, exe, nm) || {}; let P = null; for (const f of [H.sav && path.join(base, H.sav, 'persistent'), path.join(root, 'saves', 'persistent')]) if (f && !P) try { P = persistent(fs.readFileSync(f)); } catch (e) {}
    seen = new Set(); const S = P && P.get('_seen_images'); if (S instanceof Map) for (const k of S.keys()) if (Array.isArray(k) && k.every((x) => typeof x === 'string')) seen.add(k.join(' ').toLowerCase());
    M = await index(fs, path, root); const g = await guion(root); img = g.img || {}; const at = (n) => M.get(n) || M.get(img[n]) || M.get(n.split(' ').pop()) || '';
    for (const s of g.sc || []) {
      if (s.im.some((n) => out(n) || YNG.test(n)) || Object.keys(s.w).some((n) => out(n.toLowerCase()))) continue;
      const im = s.im.filter((n) => !NOI.test(n)), f = [...new Set(im.map(at).filter(Boolean))]; if (!f.length) continue; im.forEach((n) => used.add(n)); f.forEach((x) => used.add(x));
      /* de quién es: primero el nombre de las imágenes; si no, la que habla casi siempre */
      const c = {}; im.forEach((n) => { const k = who(n); if (k) c[k] = (c[k] || 0) + 1; }); let k = Object.keys(c).sort((a, b) => c[b] - c[a])[0] || '';
      if (!k) { const w = {}; let t = 0; for (const n in s.w) { const q = L.find((x) => x[2] === norm(n) || norm(n).split(' ')[0] === x[2] || x[0] === n.toLowerCase()); if (q) { w[q[0]] = (w[q[0]] || 0) + s.w[n]; t += s.w[n]; } } const b = Object.keys(w).sort((a, z) => w[z] - w[a])[0]; if (b && w[b] >= t * 0.7) k = b; }
      const sn = im.some((n) => seen.has(n)), nk = im.map(kind); if (sn && k) for (const t of ['o', 'a']) if (s[t] && !nk.includes(t) && !ACT[t].test(s.id)) ac[k][t]++;
      sc.push({ id: s.id, k, o: s.o || nk.includes('o') ? 1 : 0, a: s.a || nk.includes('a') ? 1 : 0, f, sn: sn ? 1 : 0, v: [...new Set(im.filter((n) => seen.has(n)).map(at).filter(Boolean))] });
    }
  }
  /* las que no pasan por el guion: videos e imágenes cuyo nombre lo dice */
  const by = new Map(), add = (n, f, sn) => { if (!f || used.has(n) || used.has(f) || bad(n) || !(VX.test(f) || kind(n) || SEXN.test(n))) return; const id = stem(n), s = by.get(id) || { id, k: who(n), o: 0, a: 0, f: [], sn: 0, v: [] }; by.set(id, s); if (!s.f.includes(f)) s.f.push(f); if (sn) { s.sn = 1; if (!s.v.includes(f)) s.v.push(f); } const t = kind(n); if (t) s[t] = 1; };
  if (M) for (const [n, f] of M) add(n, f, seen.has(n)); else for (const f of G.vids.concat(G.imgs)) add(f.replace(/^\w+:/, '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '').toLowerCase(), f, 1);
  for (const s of by.values()) s.v.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return { ac, loose: !!G.loose, sc: juntar(sc).concat([...by.values()]) };
}
module.exports = { juntar, rpaNames, escenas, acts, loose, rpgm, girls, girlGame, unpickle, persistent, save, rpaRead, ev, pack, unpack, find, sync };
