const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const C = require('../clips.js');
const tick = () => new Promise((r) => setTimeout(r, 5));

test('borrar: un archivo ocupado desaparece de la lista y se borra cuando se suelta', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-')), f = path.join(d, 'c1.mp4'), j = path.join(d, 'b.json'); fs.writeFileSync(f, 'x');
  let busy = true; const fake = { ...fs, promises: { unlink: async (p) => { if (busy) throw Object.assign(new Error('x'), { code: 'EBUSY' }); return fs.promises.unlink(p); } } };
  let next = null; const B = C.borrador(fake, j, (fn) => { next = fn; return 0; });
  await B.del([f]); assert.ok(B.has(f)); assert.ok(fs.existsSync(f)); assert.ok(next);
  assert.ok(C.borrador(fake, j, () => 0).has(f), 'queda anotado para el próximo arranque');
  busy = false; await next(); await tick(); assert.ok(!B.has(f)); assert.ok(!fs.existsSync(f)); assert.ok(!fs.existsSync(j));
});
test('borrar: lo que ya no existe no queda pendiente', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-')), B = C.borrador(fs, path.join(d, 'b.json'), () => 0);
  await B.del([path.join(d, 'nada.jpg')]); assert.ok(!B.has(path.join(d, 'nada.jpg')));
});
let ff = true; try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (e) { ff = false; }
test('recorte: empieza en el cuadro elegido y dura lo elegido', { skip: !ff }, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-')), src = path.join(d, 'a.mp4'), out = path.join(d, 'o.mp4');
  /* un cuadro completo solo cada 10 s, y la luz sube con el tiempo: así se sabe de qué segundo es cada cuadro */
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', "color=black:s=64x64:r=30:d=12,geq=lum='16+T*16':cb=128:cr=128", '-c:v', 'libx264', '-g', '300', '-pix_fmt', 'yuv420p', src]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...C.trimArgs(src, out, 4, 3, '')]);
  const px = execFileSync('ffmpeg', ['-v', 'error', '-i', out, '-vf', 'scale=1:1', '-pix_fmt', 'gray', '-f', 'rawvideo', '-']);
  assert.ok(Math.abs(px.length / 30 - 3) < 0.1, 'dura ' + px.length / 30);
  const full = execFileSync('ffmpeg', ['-v', 'error', '-i', src, '-vf', 'scale=1:1', '-pix_fmt', 'gray', '-f', 'rawvideo', '-']);
  assert.ok(Math.abs(px[0] - full[120]) <= 3, px[0] + ' / ' + full[120]);
});

test('cuadros del recorte: llegan todos, en orden y de a tandas', { skip: !ff }, async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-')), src = path.join(d, 'a.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=60:d=4', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', src]);
  const got = []; let n = 0; await new Promise((res) => C.frames(require('child_process').spawn, 'ffmpeg', src, 4, (x) => { assert.equal(x.i, got.length); got.push(...x.l); n++; if (x.end) res(); }));
  assert.ok(Math.abs(got.length - 120) <= 1, 'son ' + got.length); assert.ok(n > 2); for (const f of got) assert.ok(f[0] === 255 && f[1] === 216 && f[f.length - 1] === 217);
});
