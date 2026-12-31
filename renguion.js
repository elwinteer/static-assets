'use strict';
/* Lee el guion de un juego de Ren'Py (solo lectura) para saber qué pasa en cada escena: qué imágenes se muestran y qué se dice mientras tanto.
   Corre en un hilo aparte. Ante la duda no clasifica: una escena sin pruebas claras queda sin tipo. */
const zlib = require('zlib');
const WT = require('worker_threads'), WD = !WT.isMainThread && WT.workerData && WT.workerData.guion ? WT.workerData : null;
/* en el hilo aparte los módulos llegan como texto: desde el paquete instalado no siempre se pueden cargar por ruta */
const R = WD ? (() => { const m = { exports: {} }; new Function('module', 'exports', 'require', WD.ren)(m, m.exports, require); return m.exports; })() : require('./renlogros.js');

const kid = (o) => String((o && o.k) || '').split('.').pop();
const fld = (o) => { let s = o && o.st; if (Array.isArray(s)) s = s.find((x) => x instanceof Map); return s instanceof Map ? s : new Map(); };
/* los textos con posición (PyExpr) llegan como objeto: el texto es el primer argumento */
const tx = (v) => (typeof v === 'string' ? v : v && Array.isArray(v.a) && typeof v.a[0] === 'string' ? v.a[0] : '');
const src = (c) => { let s = c && c.st; if (s instanceof Map) s = s.get('source'); if (Array.isArray(s)) for (const x of s) { if (x instanceof Map && x.has('source')) return tx(x.get('source')); const t = tx(x); if (t) return t; } return tx(s); };

function rpyc(b) {
  let d = b; if (b.toString('latin1', 0, 10) === 'RENPY RPC2') { d = null; for (let p = 10; p + 12 <= b.length; p += 12) { const n = b.readUInt32LE(p); if (!n) break; if (n === 1) { const s = b.readUInt32LE(p + 4); d = b.subarray(s, s + b.readUInt32LE(p + 8)); break; } } if (!d) return []; }
  const o = R.unpickle(zlib.inflateSync(d, { maxOutputLength: 200e6 })); return Array.isArray(o) && Array.isArray(o[1]) ? o[1] : [];
}
/* aplana el guion: por cada bloque, la lista de imágenes y frases en orden */
function flat(stmts, file, O) {
  const media = (s) => { const m = /["']([^"']+\.(?:webm|mp4|ogv|webp|jpe?g|png|gif|avi|mkv))["']/i.exec(s); return m ? m[1].split('/').pop().replace(/\.\w+$/, '').toLowerCase() : ''; };
  const walk = (L, ev, dp) => {
    if (!Array.isArray(L) || dp > 60) return;
    for (const n of L) {
      const k = kid(n); if (!k) continue; const f = fld(n);
      if (k === 'Label') { const e = []; O.lab.push({ n: file + ':' + (Array.isArray(f.get('name')) ? f.get('name').join('.') : tx(f.get('name')) || tx(f.get('_name'))), e }); walk(f.get('block'), e, dp + 1); }
      else if (k === 'Say' || k === 'TranslateSay') { if (k === 'TranslateSay' && f.get('language')) continue; ev.push([1, tx(f.get('who')), tx(f.get('what'))]); }
      else if (k === 'Show' || k === 'Scene') { const i = f.get('imspec'); if (!Array.isArray(i)) continue; const nm = Array.isArray(i[0]) ? i[0].filter((x) => typeof x === 'string').join(' ').toLowerCase() : '', x = tx(i[1]); const v = media(x) || nm; if (v) ev.push([0, v]); }
      else if (k === 'If') (f.get('entries') || []).forEach((q) => Array.isArray(q) && walk(q[1], ev, dp + 1));
      else if (k === 'Menu') (f.get('items') || []).forEach((q) => Array.isArray(q) && walk(q[2], ev, dp + 1));
      else if (k === 'While' || k === 'Init') walk(f.get('block'), ev, dp + 1);
      else if (k === 'Translate') { if (!f.get('language')) walk(f.get('block'), ev, dp + 1); }
      else if (k === 'Image') { const i = f.get('imgname'), m = media(src(f.get('code'))); if (Array.isArray(i) && m) O.img[i.join(' ').toLowerCase()] = m; }
      else if (k === 'Define' || k === 'Default') { const m = /Character\s*\(\s*_?\(?\s*[ur]?["']([^"']{1,40})["']/.exec(src(f.get('code'))), v = tx(f.get('varname')); if (m && v) O.who[v] = m[1].replace(/\{[^}]*\}/g, '').trim(); }
    }
  };
  const e = []; O.lab.push({ n: file + ':', e }); walk(stmts, e, 0);
}

/* ---- qué se dice ---- */
const HARD = /\b(cum|cums|cumm?ing|pussy|cock|dick|blow ?job|deep ?throat|fuck(ing)? (me|you|her|him)|creampie|orgasm|clit|coño|polla|verga|pija|concha|mamada|corr(iendo|erme|erte)|acab(ando|ar adentro))\b/;
const SOFT = /\b(mm+h*|a+h+n*|o+h+|ngh+|un?gh+|h?mmph+|harder|deeper|faster|so (tight|wet|deep|big|hard)|moan\w*|thrust\w*|slurp\w*|glu+c?k|más (fuerte|duro|adentro|rápido))\b/;
const ORAL = [
  [3, /\b(blow ?job|deep ?throat|face ?fuck\w*|mamada|petes?)\b/], [3, /\bsuck(s|ing|ed)?\b.{0,14}\b(cock|dick|shaft|tip|balls|you off|me off|him off)\b/],
  [3, /\b(cock|dick|shaft)\b.{0,24}\b(mouth|throat|lips|tongue)\b/], [3, /\b(mouth|throat|lips|tongue)\b.{0,24}\b(cock|dick|shaft)\b/], [3, /\bchup\w*\b.{0,16}\b(polla|verga|pija)\b/],
  [2, /\bsuck(ing)? (it|me)\b(?! (up|dry|in))/], [2, /\b(slu+rp\w*|glu+c?k|gulp|gag(s|ging)?|mmph+|mph+)\b/], [2, /\bswallow (it|all|my|every)\b/],
];
const ANAL = [
  [3, /\b(anal|ass ?fuck\w*|butt ?fuck\w*)\b/], [3, /\bfuck(s|ing|ed)?( me in)? (my|your|her|the) (\w+ )?(ass|asshole|ass hole|butt|butthole)\b/],
  [3, /\b(in|inside|into|up) (my|your|her) (\w+ )?(ass|asshole|butt|butthole|anus)\b/], [3, /\b(en|por|adentro del?) (el|mi|tu|su) (culo|orto)\b/], [1, /\b(asshole|butthole|anus)\b/],
];
/* frases hechas que no hablan de sexo, y chupar otra cosa */
const FIG = /\b(pain in (the|my|your)|kick(ed|ing)?|up your ass\b.*\b(stick|shove)|stick up|head up|thumb|finger|lollipop|straw|anal[- ]retentive|this sucks|that sucks|you suck)\b/;
/* cualquier mención de una menor deja la escena entera afuera */
const YNG = /\b(underage|minor|loli|shota|high ?school(er)?|middle ?school(er)?|pre-?teen|child|kiddo|little girl|(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|1[0-7]) ?-?(years?|yo\b)|menor de edad|nena|colegiala|secundaria)\b/;
const pts = (L, s) => { let m = 0; for (const [w, r] of L) if (w > m && r.test(s)) m = w; return m; };
function read(s) { s = String(s || '').toLowerCase().replace(/\{[^}]*\}|\[[^\]]*\]/g, ' ').replace(/[*~_"“”]/g, ' ').replace(/[’]/g, "'").replace(/\s+/g, ' '); const g = FIG.test(s); return { h: HARD.test(s), s: SOFT.test(s), o: g ? 0 : pts(ORAL, s), a: g ? 0 : pts(ANAL, s), y: YNG.test(s) }; }

/* una escena es un tramo seguido donde se habla de eso, con al menos dos imágenes distintas */
const GAP = 9, MIN = 6;
function scenes(lab) {
  const out = []; const E = lab.e, S = []; let n = 0; E.forEach((e, i) => { if (e[0]) { const r = read(e[2]); S.push({ i, n: n++, w: e[1], ...r, x: r.h || r.s || r.o || r.a }); } });
  let run = null; const end = () => {
    const q = run; run = null; if (!q) return; const hit = q.filter((l) => l.x), hard = hit.filter((l) => l.h || l.o > 2 || l.a > 2); if (hit.length < MIN || hard.length < 2) return;
    const a = q[0], b = hit[hit.length - 1], L = q.filter((l) => l.n <= b.n); if (S.slice(Math.max(0, a.n - 12), b.n + 6).some((l) => l.y)) return;
    /* la imagen que ya estaba en pantalla al empezar también cuenta */
    let f = a.i; while (f > 0 && E[f][0]) f--; const im = []; for (let i = f; i <= b.i; i++) if (!E[i][0] && !im.includes(E[i][1])) im.push(E[i][1]); if (im.length < 2) return;
    const sum = (k) => { const h = L.filter((l) => l[k]); return h.length > 1 && h.some((l) => l[k] > 2) && h.reduce((t, l) => t + l[k], 0) >= 5; }, w = {}; L.forEach((l) => { if (l.w) w[l.w] = (w[l.w] || 0) + 1; });
    out.push({ id: lab.n + '#' + out.length, im, w, o: sum('o') ? 1 : 0, a: sum('a') ? 1 : 0 });
  };
  let last = -99; for (const l of S) { if (l.x) { if (l.n - last > GAP) { end(); run = []; } last = l.n; } if (run) run.push(l); } end(); return out;
}

/* recorre el juego: archivos sueltos y paquetes */
function files(fs, path, root) {
  const L = [], w = (d, k) => { let D = []; try { D = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; } for (const x of D) { const f = path.join(d, x.name); if (x.isDirectory()) { if (k < 8 && !/^(tl|saves|cache|images|audio)$/i.test(x.name)) w(f, k + 1); } else if (/\.rpyc$/i.test(x.name) || (!k && /\.rpa$/i.test(x.name))) { try { const s = fs.statSync(f); L.push({ f, s: s.size, m: Math.round(s.mtimeMs) }); } catch (e) {} } } };
  w(root, 0); return L.sort((a, b) => (a.f < b.f ? -1 : 1));
}
const stamp = (L) => 'v1|' + require('crypto').createHash('sha1').update(L.map((x) => x.f + x.s + x.m).join('|')).digest('hex');
function script(fs, path, root) {
  const L = files(fs, path, root), O = { lab: [], img: {}, who: {} }, done = new Set(); let bad = 0;
  const one = (n, b) => { const k = n.split(/[\\/]/).join('/').toLowerCase(); if (done.has(k)) return; done.add(k); if (b.length > 40e6) return; try { flat(rpyc(b), k.replace(/\.rpyc$/, ''), O); } catch (e) { bad++; } };
  for (const x of L) if (/\.rpyc$/i.test(x.f)) try { one(path.relative(root, x.f), fs.readFileSync(x.f)); } catch (e) { bad++; }
  for (const x of L) if (/\.rpa$/i.test(x.f)) try { const N = R.rpaNames(fs, x.f).filter((n) => /\.rpyc$/i.test(n) && !/(^|\/)tl\//i.test(n)); if (N.length) { const B = R.rpaRead(fs, x.f, N, 40e6); for (const n in B) one(n, B[n]); } } catch (e) { bad++; }
  const sc = []; for (const l of O.lab) for (const s of scenes(l)) { const w = {}; for (const k in s.w) { const n = O.who[k] || k; w[n] = (w[n] || 0) + s.w[k]; } s.w = w; sc.push(s); }
  return { sc, img: O.img, bad, n: done.size };
}
/* { f: archivo donde queda guardado, root: carpeta game } */
const RUN = {};
function leer(fs, path, root, cache) {
  if (RUN[root]) return RUN[root]; return (RUN[root] = new Promise((ok) => {
    let w; const end = (r) => { delete RUN[root]; clearTimeout(t); ok(r || { sc: [], img: {} }); try { w && w.terminate(); } catch (e) {} }, t = setTimeout(() => end(null), 240000);
    try { w = new WT.Worker(require('fs').readFileSync(__filename, 'utf8'), { eval: true, workerData: { guion: 1, root, cache, ren: require('fs').readFileSync(path.join(__dirname, 'renlogros.js'), 'utf8') }, resourceLimits: { maxOldGenerationSizeMb: 1500 } }); w.on('message', end); w.on('error', () => end(null)); w.on('exit', () => end(null)); } catch (e) { end(null); }
  }));
}
if (WD) {
  const fs = require('fs'), path = require('path'), { root, cache } = WD; let r = null; const k = stamp(files(fs, path, root));
  try { const c = R.unpack(fs.readFileSync(cache)); if (c.k === k) r = c.r; } catch (e) {}
  if (!r) { r = script(fs, path, root); try { fs.mkdirSync(path.dirname(cache), { recursive: true }); fs.writeFileSync(cache, R.pack({ k, r })); } catch (e) {} }
  WT.parentPort.postMessage(r);
} else module.exports = { rpyc, flat, scenes, script, leer, read };
