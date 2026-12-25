'use strict';
/* ícono de un .exe en su tamaño más grande (Windows solo entrega 32 px). Devuelve una URL data: o '' */
function head(b) {
  if (b.length < 256 || b.readUInt16LE(0) !== 0x5a4d) return null;
  const pe = b.readUInt32LE(0x3c); if (b.readUInt32LE(pe) !== 0x4550) return null;
  const ns = b.readUInt16LE(pe + 6), oh = b.readUInt16LE(pe + 20), op = pe + 24, dd = op + (b.readUInt16LE(op) === 0x20b ? 112 : 96), rv = b.readUInt32LE(dd + 16); if (!rv) return null;
  const sec = []; for (let i = 0; i < ns; i++) { const s = op + oh + i * 40; sec.push([b.readUInt32LE(s + 12), Math.max(b.readUInt32LE(s + 8), b.readUInt32LE(s + 16)), b.readUInt32LE(s + 20), b.readUInt32LE(s + 16)]); }
  const s = sec.find((q) => rv >= q[0] && rv < q[0] + q[1]); return s ? { sec, rv, at: s[2], size: s[3] } : null;
}
/* b: el archivo entero, o solo su sección de recursos (rs) junto con la cabecera (hd) */
function best(b, hd) {
  try {
    const x = head(hd || b); if (!x) return ''; const base = hd ? x.at : 0;
    const off = (v) => { const s = x.sec.find((q) => v >= q[0] && v < q[0] + q[1]); if (!s) throw new Error('rva'); return v - s[0] + s[2] - base; }, R = off(x.rv);
    const dir = (o) => { const n = b.readUInt16LE(o + 12) + b.readUInt16LE(o + 14), l = []; for (let i = 0; i < n && i < 4096; i++) { const v = b.readUInt32LE(o + 20 + i * 8); l.push({ id: b.readUInt32LE(o + 16 + i * 8), sub: v >>> 31 ? R + (v & 0x7fffffff) : 0, at: R + v }); } return l; };
    const leaf = (e) => { for (let i = 0; e && e.sub && i < 4; i++) e = dir(e.sub)[0]; if (!e) return null; const p = off(b.readUInt32LE(e.at)); return b.subarray(p, p + b.readUInt32LE(e.at + 4)); };
    const top = dir(R), gr = top.find((x) => x.id === 14), ic = top.find((x) => x.id === 3); if (!gr || !ic) return '';
    const g = leaf(dir(gr.sub)[0]), all = dir(ic.sub); let w = null;
    for (let i = 0, n = g.readUInt16LE(4); i < n; i++) { const o = 6 + i * 14, s = g[o] || 256, bp = g.readUInt16LE(o + 6), id = g.readUInt16LE(o + 12); if (all.some((x) => x.id === id) && (!w || s > w.s || (s === w.s && bp > w.bp))) w = { s, bp, id, o }; }
    if (!w) return ''; const d = leaf(all.find((x) => x.id === w.id)); if (!d || !d.length) return '';
    if (d.length > 8 && d.readUInt32BE(0) === 0x89504e47) return 'data:image/png;base64,' + d.toString('base64');
    const h = Buffer.alloc(22); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); g.copy(h, 6, w.o, w.o + 8); h.writeUInt32LE(d.length, 14); h.writeUInt32LE(22, 18);
    return 'data:image/x-icon;base64,' + Buffer.concat([h, d]).toString('base64');
  } catch (e) { return ''; }
}
/* lee solo la cabecera y los recursos: un .exe de cientos de MB no se carga entero */
async function read(fs, f) {
  let h = null;
  try {
    h = await fs.promises.open(f, 'r'); const hd = Buffer.alloc(8192), n = (await h.read(hd, 0, 8192, 0)).bytesRead, x = head(hd.subarray(0, n)); if (!x || x.size > 6e7) return '';
    const b = Buffer.alloc(x.size), m = (await h.read(b, 0, x.size, x.at)).bytesRead; return best(b.subarray(0, m), hd.subarray(0, n));
  } catch (e) { return ''; } finally { if (h) await h.close().catch(() => {}); }
}
module.exports = { best, read };
