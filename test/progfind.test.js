const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), L = require('../proglist.js'), F = require('../progfind.js');
test('lista de programas: sin repetidos y sin confundir nombres parecidos', () => {
  assert.ok(L.LIST.length > 250); assert.equal(new Set(L.LIST.map((x) => x.k)).size, L.LIST.length); for (const p of L.LIST) { assert.ok(p.run.length); for (const e of p.run) assert.match(e, /^[^,;|]+\.exe$/); assert.equal(e2(p), p); }
  function e2(p) { return L.byName(p.name); }
  for (const n of L.STEAM) assert.ok(L.byName(n), n);
  for (const [a, b] of [['HWiNFO64', 'HWiNFO'], ['PPSSPP 1.17 (64-bit)', 'PPSSPP'], ['NVIDIA App 11.0.1.189', 'NVIDIA App'], ['CPUID CPU-Z 2.10', 'CPU-Z']]) assert.equal(L.byName(a).name, b);
  for (const n of ['Vortex Attack', 'Uninstall OBS Studio', 'Discord Bot Maker', '']) assert.equal(L.byName(n), null); assert.equal(L.byExe('dolphin.exe'), null);
});
test('programas instalados: accesos directos, lista de Windows y Steam', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-')), w = (p, t) => { const f = path.join(d, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t || 'x'); return f; }, ln = {};
  const lk = (n, t) => { ln[w('menu/' + n + '.lnk')] = { target: t }; };
  lk('Discord Inc/Discord', w('dc/Update.exe')); w('dc/app-1.0.9/discord.exe'); w('dc/app-1.0.10/discord.exe'); lk('MSI/MSI Afterburner', w('ab/msiafterburner.exe')); lk('Uninstall OBS Studio', w('obs/bin/64bit/obs64.exe')); lk('Borrado', path.join(d, 'no/rtss.exe')); lk('Dolphin', w('dol/dolphin.exe')); lk('Juego', w('j/juego.exe')); lk('Mi juego', w('j/dolphin.exe'));
  const reg = `HKEY_LOCAL_MACHINE\\X\\OBS\r\n    DisplayName    REG_SZ    OBS Studio\r\n    DisplayIcon    REG_SZ    ${path.join(d, 'obs/uninstall.exe')},0\r\n    InstallLocation    REG_SZ    ${path.join(d, 'obs')}\r\n\r\nHKEY_LOCAL_MACHINE\\X\\Otro\r\n    DisplayName    REG_SZ    Otro programa\r\n`;
  w('st/steamapps/appmanifest_1.acf', '"appid" "1118310"\n"name" "RetroArch"\n"installdir" "RetroArch"'); w('st/steamapps/common/RetroArch/retroarch.exe'); w('st/steamapps/appmanifest_2.acf', '"appid" "2"\n"name" "Vortex"\n"installdir" "V"');
  const r = await F.find({ fs, path, dirs: [path.join(d, 'menu'), path.join(d, 'nada')], link: (f) => ln[f], reg: async () => [reg], libs: [path.join(d, 'st')] }), m = Object.fromEntries(r.map((x) => [x.k, x]));
  assert.deepEqual(Object.keys(m).sort(), ['discord', 'dolphin', 'msiafterburner', 'obsstudio', 'retroarch']); assert.match(m.discord.exe, /app-1\.0\.10/); assert.ok(m.discord.lnk); assert.match(m.obsstudio.exe, /obs64\.exe$/); assert.equal(m.retroarch.app, 1118310); assert.ok(!m.discord.run.includes('update.exe'));
});
test('la ventana usa la misma lista de programas de Steam', () => { const m = /const SWNM=new Set\(\[(.*?)\]\)/.exec(fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')); assert.deepEqual([...m[1].matchAll(/'([^']+)'/g)].map((q) => q[1]).sort(), [...L.STEAM].sort()); });
test('cada programa tiene su zona', () => { const c = {}; for (const p of L.LIST) { assert.ok(p.cat); (c[p.cat] = c[p.cat] || []).push(p.name); } assert.equal(L.CATS.length, 12); assert.deepEqual(Object.keys(c), L.CATS); for (const [n, z] of [['Lossless Scaling', 'Imagen'], ['Wallpaper Engine', 'Personalización'], ['Discord', 'Chat'], ['MSI Afterburner', 'Rendimiento'], ['SteamVR', 'Realidad virtual'], ['PCSX2', 'Emuladores'], ['Vortex', 'Mods'], ['Medal', 'Grabación y streaming']]) assert.equal(L.byName(n).cat, z); });
test('todos los programas tienen descripción propia', () => { const D = require('../progdesc.js'); assert.equal(D.DESC.size, L.LIST.length); for (const p of L.LIST) { const d = D.of(p.name); assert.ok(d.length > 20 && d.length < 170 && d.endsWith('.'), p.name + ': ' + d.length); } });
