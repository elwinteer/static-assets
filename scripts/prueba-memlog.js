/* Se corre en Windows al armar la beta: comprueba que el lector compila y encuentra un dato conocido */
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { spawnSync } = require('child_process'), assert = require('assert');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-')), f = path.join(d, 'ml.ps1'), out = path.join(d, 'o');
fs.writeFileSync(f, require('../memlog.js').PS);
const run = (a) => spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', f, ...a], { encoding: 'utf8', timeout: 240000 });
const show = (o) => { for (const n of ['log.txt', 'error.txt']) try { console.log(n + ':\n' + fs.readFileSync(path.join(o, n)).toString(n === 'error.txt' ? 'utf16le' : 'utf8').slice(0, 5000)); } catch (e) {} };
const r = run(['-dir', out, '-test', '1']); console.log(r.status, r.stdout, r.stderr); show(out);
assert.equal(r.status, 0);
const E = []; for (const n of fs.readdirSync(out).filter((x) => x.startsWith('ev-')).sort()) { const b = zlib.gunzipSync(fs.readFileSync(path.join(out, n))); for (let o = 0; o + 9 <= b.length; o += 9) if (b.readUInt32LE(o) === 0x30001234) E.push([b.readUInt16LE(o + 4), b[o + 6], b[o + 7], b[o + 8]]); }
assert.deepEqual(E, [[2, 0, 0, 1], [4, 0, 1, 2], [5, 4, 2, 0]]);
const s = zlib.gunzipSync(fs.readFileSync(path.join(out, 'snap-00005.gz'))); let o = 0, ok = false;
while (s[o]) { const t = s[o], ba = s.readUInt32LE(o + 1), n = t === 1 ? 65536 : s.readUInt32LE(o + 5); if (t === 2 && ba === 0x30000000) for (let q = o + 9; q < o + 9 + n; q += 6) if (s.readUInt16LE(q) * 4 === 0x40 && s.readUInt32LE(q + 2) === 0x30001234) ok = true; o += 9 + n; }
assert.ok(ok, 'puntero');
/* y contra otro programa abierto de 32 bits, de punta a punta */
const { spawn } = require('child_process'); const src = path.join(process.env.SystemRoot || 'C:\\Windows', 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), out2 = path.join(d, 'o2');
const c = spawn(src, ['-NoProfile', '-Command', 'Start-Sleep 25'], { stdio: 'ignore' }); let pid = c.pid;
const f2 = path.join(d, 'ml2.ps1'); fs.writeFileSync(f2, fs.readFileSync(f, 'utf8').replace('Process p = Find(name);', 'Process p = null; try { p = Process.GetProcessById(' + pid + '); if (p.HasExited) p = null; } catch (Exception) { p = null; }').replace('TotalSeconds > 90) break', 'TotalSeconds > 5) break').replace('> 150000', '> 3000'));
const r2 = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', f2, '-name', 'x', '-dir', out2, '-every', '1000'], { encoding: 'utf8', timeout: 240000 });
console.log(r2.status, r2.stdout, r2.stderr); show(out2); console.log(fs.readdirSync(out2));
assert.equal(r2.status, 0); const lg = fs.readFileSync(path.join(out2, 'log.txt'), 'utf8'); assert.match(lg, /t=5 paginas=[1-9]/); assert.match(lg, /cerrado/); assert.doesNotMatch(lg, /snap /); assert.ok(fs.readdirSync(out2).some((x) => x.startsWith('snap-')));
console.log('lector de memoria: ok');
