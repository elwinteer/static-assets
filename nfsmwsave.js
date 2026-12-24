'use strict';
/* Need for Speed: Most Wanted (2005) en PC: no trae logros, así que se usan los 15 oficiales de Xbox 360 (uno por rival de la Lista Negra),
   calculados con la partida guardada (solo lectura). La estructura se conoce por github.com/dbalatoni13/nfsmw; este código es propio.
   La partida termina con una firma MD5: si no coincide, el archivo no se interpreta. */
const crypto = require('crypto');
const { syncWith } = require('./flsave.js');
const BEATEN = 1 << 14; /* marca de «carrera terminada» */
/* devuelve dónde empieza el perfil, o -1 */
function find(b) {
  for (let k = 0; k <= 64; k += 4) {
    const e = b.length - 16 - k, sig = b.slice(e, e + 16); if (e < 0x6000) return -1; if (sig.every((x) => x === sig[0])) continue;
    for (let s = 0; s <= 0x200; s += 4) if (crypto.createHash('md5').update(b.slice(s + 16, e)).digest().equals(sig)) return s;
  }
  return -1;
}
function facts(b) {
  if (b.length < 0x6000 || b.length > 1 << 20) return null; const s = find(b); if (s < 0) return null;
  const o = s + 16 + 0x4000, bin = b[o + 4], fl = b.readUInt32LE(o + 11); if (bin < 1 || bin > 16) return null;
  const F = {}, end = fl & BEATEN; for (let i = 1; i <= 15; i++) F['r' + i] = i > bin || end ? 1 : 0; return F;
}
const LIST = [[15, 'Sonny', 'Ho Seun «Sonny»'], [14, 'Taz', 'Vince Kilic «Taz»'], [13, 'Vic', 'Victor Vasquez «Vic»'], [12, 'Izzy', 'Isabel Diaz «Izzy»'], [11, 'Big Lou', 'Lou Park «Big Lou»'], [10, 'Baron', 'Karl Smit «Baron»'], [9, 'Earl', 'Eugene James «Earl»'], [8, 'Jewels', 'Jade Barrett «Jewels»'], [7, 'Kaze', 'Kira Nakazato «Kaze»'], [6, 'Ming', 'Hector Domingo «Ming»'], [5, 'Webster', 'Wes Allen «Webster»'], [4, 'JV', 'Joe Vega «JV»'], [3, 'Ronnie', 'Ronald McCrea «Ronnie»'], [2, 'Bull', 'Toru Sato «Bull»'], [1, 'Razor', 'Clarence Callahan «Razor»']]
  .map(([n, a, q]) => ['r' + n, `Derrota a ${a}`, n === 1 ? `Vence a ${q} y conviértete en el número 1 de la Lista Negra.` : `Vence a ${q} y ocupa el puesto ${n} de la Lista Negra.`, 'r' + n, 1]);
const match = (nm) => /\bspeed\.exe$/i.test(String(nm || '')) && /most\s*wanted|nfs\s*mw/i.test(nm);
/* Documentos\NFS Most Wanted\<perfil>\<perfil>, sin extensión */
function files(fs, path, docs) {
  const r = path.join(docs, 'NFS Most Wanted'), out = []; let l = []; try { l = fs.readdirSync(r, { withFileTypes: true }); } catch (e) { return out; }
  const add = (p) => { try { const s = fs.statSync(p); if (s.isFile() && s.size >= 0x6000 && s.size <= 1 << 20) out.push(p); } catch (e) {} };
  for (const x of l) if (x.isDirectory()) add(path.join(r, x.name, x.name)); else if (!path.extname(x.name)) add(path.join(r, x.name));
  return out;
}
function sync(fs, path, docs, stFile) { return syncWith(fs, files(fs, path, docs), stFile, LIST, facts, () => '@') || LIST.map(([id, n, d]) => ({ id, n, d, h: 0, ic: '@', icg: '', u: 0, t: 0, pr: 0 })); }
module.exports = { find, facts, files, sync, match, LIST, BEATEN };
