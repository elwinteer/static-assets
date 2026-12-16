/* Antes de armar el instalador: los caracteres fuera de Latin-1 (…, —, ★, emojis) dentro de los <script> de index.html
   se escriben como \uXXXX. Mismo programa, pero el navegador puede guardar el código en 1 byte por letra en vez de 2
   (unos 3 MB menos de memoria). Es seguro en cualquier lugar del código: en textos y expresiones regulares el escape
   vale lo mismo que el carácter, y en comentarios es solo texto. En los .js se aplica a todo el archivo; en los .html, solo dentro de <script>.
   Uso: node scripts/latin1.js index.html main.js ... */
const fs = require('fs');
const esc = (body) => { let o = '', n = 0; for (let i = 0; i < body.length; i++) { const k = body.charCodeAt(i); if (k > 255) { if (body[i - 1] === '\\') throw new Error('carácter escapado en posición ' + i); o += '\\u' + k.toString(16).padStart(4, '0'); n++; } else o += body[i]; } return [o, n]; };
let tot = 0;
for (const f of process.argv.slice(2).length ? process.argv.slice(2) : ['index.html']) {
  const h = fs.readFileSync(f, 'utf8'); let out;
  if (/\.js$/.test(f)) { const [o, n] = esc(h); out = o; tot += n; }
  else out = h.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, body, c) => { const [o, n] = esc(body); tot += n; return a + o + c; });
  if (/String\.raw/.test(out)) throw new Error('String.raw presente en ' + f + ': revisar');
  fs.writeFileSync(f, out);
}
console.log('latin1: ' + tot + ' caracteres escapados');
