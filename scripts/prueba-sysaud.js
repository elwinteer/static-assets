/* en Windows: compila el capturador de audio y lo pone a andar. Si no compila, la beta no se arma; si la máquina no tiene sonido, solo se informa */
const { spawn } = require('child_process'); const S = require('../sysaud.js');
if (process.platform !== 'win32') { console.log('solo en Windows'); process.exit(0); }
const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(S.script(process.pid, process.pid), 'utf16le').toString('base64')], { stdio: ['ignore', 'pipe', 'pipe'] });
let err = '', n = 0, ok = false; const end = (c, t) => { console.log(t); try { p.kill(); } catch (e) {} process.exit(c); };
p.stdout.on('data', S.splitter(() => { ok = true; console.log('captura en marcha'); setTimeout(() => end(0, 'bytes recibidos: ' + n), 2500); }, (b) => { n += b.length; }));
p.stderr.on('data', (d) => { err += d; });
p.on('exit', (c) => { if (ok) return; const m = /ERR [^\r\n<_]*/.exec(err); if (m) end(0, 'compila; sin captura en esta máquina: ' + m[0]); end(1, 'NO COMPILA (' + c + ')\n' + err.slice(0, 3000)); });
setTimeout(() => end(1, 'sin respuesta\n' + err.slice(0, 3000)), 90000);
