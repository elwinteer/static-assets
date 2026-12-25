'use strict';
/* Busca en Windows los programas de proglist.js que están instalados: accesos directos, lista de desinstalación y Steam.
   o: { fs, path, dirs[], link(f), reg(): Promise<string[]>, libs[] } */
const PL = require('./proglist.js');
const BAD = /uninst|unins\d|desinst|setup|crash|report|helper|update/i;
async function lnks(o, dir, out, dep) {
  let l = []; try { l = await o.fs.promises.readdir(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const d of l) { const f = o.path.join(dir, d.name); if (d.isDirectory()) { if (dep < 4) await lnks(o, f, out, dep + 1); } else if (/\.lnk$/i.test(d.name) && out.length < 3000) out.push(f); }
}
/* salida de "reg query … /s": un bloque por programa */
function regParse(t) {
  const l = []; let c = null;
  for (const x of String(t || '').split(/\r?\n/)) {
    if (/^HKEY_/.test(x)) { c = {}; l.push(c); continue; } const m = c && /^\s+(DisplayName|DisplayIcon|InstallLocation)\s+REG_(?:EXPAND_)?SZ\s+(.*?)\s*$/.exec(x); if (m) c[m[1]] = m[2];
  } return l.filter((x) => x.DisplayName);
}
async function find(o) {
  const got = new Map(), P = o.path, ok = async (f) => { try { return (await o.fs.promises.stat(f)).isFile(); } catch (e) { return false; } };
  const inDir = async (d, p) => { for (const s of ['', 'bin', 'bin/64bit', 'bin/win64', 'app', 'x64']) for (const e of p.run) { const f = P.join(d, s, e); if (await ok(f)) return f; } return ''; };
  /* los que se actualizan solos (Discord y parecidos) guardan el programa en app-<versión> */
  const real = async (f, p) => {
    if (!/^update\.exe$/i.test(P.basename(f))) return f; const d = P.dirname(f); let l = []; try { l = (await o.fs.promises.readdir(d)).filter((x) => /^app-\d/.test(x)); } catch (e) {}
    l.sort((a, b) => b.localeCompare(a, undefined, { numeric: true })); for (const x of l) { const r = await inDir(P.join(d, x), p); if (r) return r; } return f;
  };
  const add = (p, v) => { if (!got.has(p.k)) got.set(p.k, { k: p.k, name: p.name, ...v }); };
  const fl = []; for (const d of o.dirs) await lnks(o, d, fl, 0);
  let n = 0;
  for (const f of fl) {
    const nm = P.basename(f).replace(/\.lnk$/i, ''); if (BAD.test(nm)) continue; if (++n % 25 === 0) await new Promise((r) => setImmediate(r));
    let t = null; try { t = o.link(f); } catch (e) {} const x = String((t && t.target) || ''); if (!/\.exe$/i.test(x)) continue;
    const p = PL.byExe(P.basename(x)) || PL.byName(nm); if (!p || got.has(p.k) || !(await ok(x))) continue; add(p, { lnk: f, exe: await real(x, p) });
  }
  for (const t of await o.reg()) for (const r of regParse(t)) {
    const p = PL.byName(r.DisplayName); if (!p || got.has(p.k)) continue;
    const ic = String(r.DisplayIcon || '').replace(/,\s*-?\d+$/, '').replace(/^"|"$/g, ''), d = String(r.InstallLocation || '').replace(/^"|"$/g, '');
    let e = d ? await inDir(d, p) : ''; if (!e && ic) e = await inDir(P.dirname(ic), p); if (!e && /\.exe$/i.test(ic) && !BAD.test(P.basename(ic)) && await ok(ic)) e = ic; if (e) add(p, { exe: e });
  }
  for (const l of o.libs) {
    let a = []; const sa = P.join(l, 'steamapps'); try { a = (await o.fs.promises.readdir(sa)).filter((x) => /^appmanifest_\d+\.acf$/.test(x)); } catch (e) { continue; }
    for (const f of a) { let t = ''; try { t = await o.fs.promises.readFile(P.join(sa, f), 'utf8'); } catch (e) { continue; } const g = (k) => (new RegExp('"' + k + '"\\s+"([^"]*)"').exec(t) || [])[1] || '', nm = PL.norm(g('name')); if (!PL.STEAM.has(nm)) continue; const p = PL.byName(nm); if (p) add(p, { app: +g('appid') || 0, exe: await inDir(P.join(sa, 'common', g('installdir')), p) }); }
  }
  return [...got.values()].map((x) => { const p = PL.byKey(x.k), b = String(x.exe || '').split(/[\\/]/).pop().toLowerCase(); return { ...x, run: [...new Set([...p.run, ...(b && !BAD.test(b) ? [b] : [])])] }; });
}
module.exports = { find, regParse };
