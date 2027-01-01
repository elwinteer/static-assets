'use strict';
/* capturas y clips: borrado que nunca se pierde y recorte exacto */

/* Windows no deja borrar un archivo que alguien tiene abierto (el reproductor recién cerrado, el antivirus, una copia en la nube).
   Lo borrado se anota y deja de mostrarse en el momento; el archivo se sigue intentando de fondo, también en el próximo arranque */
function borrador(fs, file, wait = setTimeout) {
  let L = new Set(), tm = null, n = 0;
  try { const a = JSON.parse(fs.readFileSync(file, 'utf8')); if (Array.isArray(a)) L = new Set(a.filter((x) => typeof x === 'string')); } catch (e) {}
  const save = () => { try { if (L.size) fs.writeFileSync(file, JSON.stringify([...L])); else fs.unlinkSync(file); } catch (e) {} };
  const one = async (f) => { try { await fs.promises.unlink(f); } catch (e) { if (e.code !== 'ENOENT') return false; } return true; };
  async function run() {
    tm = null; const k = L.size; for (const f of [...L]) if (await one(f)) L.delete(f);
    if (L.size !== k) { save(); n = 0; }
    if (L.size && n < 40) { n++; tm = wait(run, Math.min(60000, 300 * Math.pow(1.5, n))); if (tm && tm.unref) tm.unref(); }
  }
  return {
    has: (f) => L.has(f),
    run,
    del(files) { for (const f of files) L.add(f); save(); n = 0; if (tm) { clearTimeout(tm); tm = null; } return run(); }
  };
}

/* copiar sin convertir solo puede cortar en un cuadro completo, que puede estar varios segundos antes: por eso el recorte se convierte.
   hw: placa de video (AMD o NVIDIA) para tramos largos; si no está, procesador */
function trimArgs(src, out, s, d, hw) {
  const v = hw === 'amf' ? ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'cqp', '-qp_i', '19', '-qp_p', '21']
    : hw === 'nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '20', '-b:v', '0']
      : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18'];
  return ['-ss', s.toFixed(3), '-i', src, '-t', d.toFixed(3), '-fps_mode', 'vfr', ...v, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-pix_fmt', 'yuv420p', '-g', '60', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out];
}
const trimHw = (d) => (d > 45 ? ['amf', 'nvenc', ''] : ['']);

module.exports = { borrador, trimArgs, trimHw };
