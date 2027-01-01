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

/* cuadros chicos para mover los pilares del recorte sin esperar al video: llegan de a tandas, desde el principio.
   Los clips largos usan menos cuadros por segundo, y los muy largos solo los cuadros completos */
const framesFps = (d) => Math.min(30, 900 / Math.max(1, d));
function frames(spawn, exe, src, d, on) {
  const fps = framesFps(d), c = spawn(exe, ['-v', 'error', ...(d > 600 ? ['-skip_frame', 'nokey'] : []), '-i', src, '-an', '-vf', 'fps=' + fps.toFixed(5) + ',scale=640:-2:flags=fast_bilinear', '-c:v', 'mjpeg', '-q:v', '5', '-f', 'image2pipe', 'pipe:1'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let b = Buffer.alloc(0), from = 0, L = [], i = 0;
  const flush = (end) => { if (L.length || end) { on({ i, l: L, end: !!end }); i += L.length; L = []; } };
  c.stdout.on('data', (x) => {
    b = b.length ? Buffer.concat([b, x]) : x;
    for (;;) { const k = b.indexOf('\xff\xd9', from, 'latin1'); if (k < 0) { from = Math.max(0, b.length - 1); break; } L.push(Buffer.from(b.subarray(0, k + 2))); b = b.subarray(k + 2); from = 0; }
    if (L.length >= (i ? 30 : 6)) flush();
  });
  c.on('error', () => flush(true)); c.on('close', () => flush(true));
  return { fps, stop: () => { try { c.kill(); } catch (e) {} } };
}

module.exports = { borrador, trimArgs, trimHw, frames, framesFps };
