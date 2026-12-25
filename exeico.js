'use strict';
/* ícono de un .exe en su tamaño más grande (Windows solo entrega 32 px). Devuelve una URL data: o '' */
function best(b) {
  try {
    if (b.length < 256 || b.readUInt16LE(0) !== 0x5a4d) return '';
    const pe = b.readUInt32LE(0x3c); if (b.readUInt32LE(pe) !== 0x4550) return '';
    const ns = b.readUInt16LE(pe + 6), oh = b.readUInt16LE(pe + 20), op = pe + 24, dd = op + (b.readUInt16LE(op) === 0x20b ? 112 : 96), rv = b.readUInt32LE(dd + 16); if (!rv) return '';
    const sec = []; for (let i = 0; i < ns; i++) { const s = op + oh + i * 40; sec.push([b.readUInt32LE(s + 12), Math.max(b.readUInt32LE(s + 8), b.readUInt32LE(s + 16)), b.readUInt32LE(s + 20)]); }
    const off = (v) => { const s = sec.find((x) => v >= x[0] && v < x[0] + x[1]); if (!s) throw new Error('rva'); return v - s[0] + s[2]; }, R = off(rv);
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
async function read(fs, f) { try { const s = await fs.promises.stat(f); return s.size > 12e7 ? '' : best(await fs.promises.readFile(f)); } catch (e) { return ''; } }
module.exports = { best, read };
