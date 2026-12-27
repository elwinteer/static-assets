/* tráileres y canciones: nada se borra solo y un rechazo de YouTube no marca el juego como "sin música" */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const src = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8'), a = src.indexOf("  const TRL = path.join(app.getPath('userData'), 'trailers')"), b = src.indexOf("  ipcMain.handle('musPick'", a);
const mk = (sh, free) => {
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'trl-')), H = {}, T = path.join(ud, 'trailers'); fs.mkdirSync(T); fs.writeFileSync(path.join(T, '_q1080'), '1');
  fs.writeFileSync(path.join(T, 'yt-dlp.exe'), '#!/bin/bash\necho "$@" >> "' + ud + '/calls"\nout=""; p=""; for x in "$@"; do [ "$p" = "-o" ] && out="$x"; p="$x"; done\n' + sh + '\n', { mode: 0o755 });
  const fs2 = Object.assign({}, fs, { statfsSync: () => ({ bavail: free || 1e6, bsize: 1e5 }) });
  new Function('app', 'path', 'fs', 'ipcMain', 'logAppend', 'pathToFileURL', 'nfetch', 'process', 'require', src.slice(a, b))({ getPath: () => ud }, path, fs2, { handle: (k, f) => { H[k] = f; } }, () => {}, pathToFileURL, async () => { throw new Error('sin red'); }, { platform: 'win32' }, require);
  return { H, T, ls: () => fs.readdirSync(T).sort(), calls: () => { try { return fs.readFileSync(path.join(ud, 'calls'), 'utf8').trim().split('\n').length; } catch (e) { return 0; } } };
};
test('tráileres: con muchos GB guardados no se borra ninguno', async () => {
  const x = mk('echo hola > "$out"'); for (let i = 0; i < 12; i++) { const f = path.join(x.T, 'k' + i + (i % 2 ? '.mp4' : '.mu.m4a')); fs.writeFileSync(f, ''); fs.truncateSync(f, 5e8); fs.utimesSync(f, 1e9, 1e9); }
  const r = await x.H.trlGet(null, { key: 'n1', name: 'Juego', aud: 1 }); assert.ok(r.aurl); assert.equal(x.ls().filter((f) => /^k\d/.test(f)).length, 12);
});
test('canciones: un 403 se reintenta y no deja marca; sin resultados sí', async () => {
  const x = mk('echo "ERROR: unable to download video data: HTTP Error 403: Forbidden" >&2; exit 1'); let r = await x.H.trlGet(null, { key: 'g1', name: 'Juego', aud: 1 }); assert.ok(r.err); assert.equal(x.calls(), 2); assert.ok(!x.ls().includes('g1.nm'));
  const y = mk('if [[ "$*" == *player_client* ]]; then echo ok > "$out"; else echo "HTTP Error 403" >&2; exit 1; fi'); r = await y.H.trlGet(null, { key: 'g1', name: 'Juego', aud: 1 }); assert.ok(r.aurl);
  const z = mk('exit 0'); r = await z.H.trlGet(null, { key: 'g1', name: 'Juego', aud: 1 }); assert.ok(r.noaud); assert.ok(z.ls().includes('g1.nm'));
});
test('disco casi lleno: no baja y tampoco borra', async () => { const x = mk('echo hola > "$out"', 1e4); const r = await x.H.trlGet(null, { key: 'g1', name: 'Juego', aud: 1 }); assert.ok(r.full); assert.equal(x.calls(), 0); });
test('marcas "sin música" puestas por error: se sacan una vez, las viejas quedan', async () => {
  const x = mk(''); const w = (n, d) => { const f = path.join(x.T, n); fs.writeFileSync(f, ''); fs.utimesSync(f, d / 1000, d / 1000); }; w('a.nm', Date.UTC(2026, 11, 26)); w('b.nm', Date.UTC(2026, 10, 11));
  let o = await x.H.trlList(); assert.ok(!('s:a' in o)); assert.ok('s:b' in o); w('c.nm', Date.UTC(2026, 11, 28)); o = await x.H.trlList(); assert.ok('s:c' in o);
});
