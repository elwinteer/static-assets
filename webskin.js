/* Estilos de WINTER para sitios web del navegador integrado: fondo oscuro neutro y colores en escala de grises (sin tintes de marca).
   Se aplica por sitio (ver SKINS); no toca imágenes ni videos. */
'use strict';
const BZCSS = `
    html,body{background:transparent!important;background-image:none!important}
    html.wt-console-on{overflow:hidden!important}html.wt-console-on body>*:not(#wt-console){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
  `;
const SKINS = [
  { name: 'steamrip', test: /(^|\.)steamrip\.com$/i, css: `
    html{background:transparent!important;background-image:none!important}
    html{background:transparent!important;background-image:none!important}
    body{background:transparent!important;background-image:none!important}
    body:before,body:after,html:before,html:after{background-image:none!important}
    html{animation:wtIn .6s cubic-bezier(.22,1,.36,1) backwards}
    @keyframes wtIn{from{opacity:0}}
    @keyframes wtUp{from{opacity:0;transform:translateY(14px)}}
    .wt-frame{border:1px solid rgba(255,255,255,.09)!important;box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.02)!important;margin-top:18px!important;margin-bottom:24px!important;border-radius:22px;animation:wtUp .7s .05s cubic-bezier(.22,1,.36,1) backwards}
    a,button,input,select,textarea,[role=button]{transition:background-color .25s,color .25s,border-color .25s,opacity .25s,box-shadow .35s,transform .35s cubic-bezier(.22,1,.36,1),filter .3s}
    button:active,[role=button]:active{transform:scale(.97)}
    a:hover>img,a:hover img{transform:scale(1.035);filter:brightness(1.08)}
    a img{transition:transform .5s cubic-bezier(.22,1,.36,1),filter .3s}
    #wt-console>[slot=c]{display:block!important;position:static!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;float:none!important;background:transparent!important;color:#d6d7e2!important;border:0!important;box-shadow:none!important;font-family:"Segoe UI",system-ui,sans-serif!important}
    #wt-console>[slot=c] *{background-color:transparent!important;border-color:rgba(255,255,255,.1)!important;box-shadow:none!important;max-width:100%!important;font-family:inherit!important}
    #wt-console>[slot=c] :is(p,span,div,li,small,time,cite,label,h1,h2,h3,h4,h5){color:#d6d7e2!important}
    #wt-console>[slot=c] :is(h1,h2,h3,h4,h5,.comments-title,.comment-author,.fn,b,strong){color:#fff!important}
    #wt-console>[slot=c] a{color:#fff!important;text-decoration-color:rgba(255,255,255,.3)!important;transition:opacity .25s}
    #wt-console>[slot=c] a:hover{opacity:.75}
    #wt-console>[slot=c] :is(ol,ul){list-style:none!important;margin:0!important;padding:0!important}
    #wt-console>[slot=c] :is(.comment,.wpd-comment,li.comment,.comment-body){background-color:rgba(255,255,255,.035)!important;border:1px solid rgba(255,255,255,.07)!important;border-radius:16px!important;padding:14px 18px!important;margin:10px 0!important;animation:wtUp .5s cubic-bezier(.22,1,.36,1) backwards}
    #wt-console>[slot=c] :is(.children,.wpd-reply){margin-left:22px!important;border-left:2px solid rgba(255,255,255,.08)!important;padding-left:8px!important}
    #wt-console>[slot=c] img.avatar,#wt-console>[slot=c] .avatar{border-radius:50%!important}
    #wt-console>[slot=c] :is(input:not([type=submit]):not([type=checkbox]),textarea,select){background-color:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:12px!important;padding:10px 14px!important;color:#fff!important;outline:none!important;transition:border-color .3s,background-color .3s!important}
    #wt-console>[slot=c] :is(input,textarea):focus{border-color:rgba(255,255,255,.4)!important;background-color:rgba(255,255,255,.09)!important}
    #wt-console>[slot=c] :is(button,input[type=submit],.submit,.wpd-submit){background-color:#f4f4f8!important;color:#0b0b13!important;border:0!important;border-radius:12px!important;font-weight:700!important;padding:10px 20px!important;cursor:pointer!important;transition:transform .35s cubic-bezier(.22,1,.36,1)!important}
    #wt-console>[slot=c] :is(button,input[type=submit]):hover{transform:translateY(-2px)}
    ::selection{background:rgba(255,255,255,.25)!important;color:#fff!important}
    ::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#08080d}::-webkit-scrollbar-thumb{background:#2a2a34;border-radius:10px}::-webkit-scrollbar-thumb:hover{background:#3b3b48}
    html.wt-console-on{overflow:hidden!important}html.wt-console-on body>*:not(#wt-console):not([slot]){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
    @media (prefers-reduced-motion:reduce){html,.wt-frame{animation:none!important}*{transition:none!important}}
  `, mono: true },
  { name: 'buzz', test: /(^|\.)(buzzheavier\.com|bzzheavier\.com|bzzhr\.(co|to)|flashbang\.sh|1fichier\.com|vikingfile\.com|pixeldrain\.com|mediafire\.com|datanodes\.to|ddownload\.com|workupload\.com|send\.cm|uploadhaven\.com|qiwi\.gg)$/i, css: BZCSS, mono: false },
  { name: 'megadb', test: /(^|\.)megadb\.net$/i, css: BZCSS, mono: false },
  { name: 'gofile', test: /(^|\.)gofile\.io$/i, css: BZCSS, mono: false },
  { name: 'fitgirl', test: /(^|\.)fitgirl-repacks\.site$/i, css: `
    html,body{background:transparent!important;color:#d6d7e2!important}
    a{color:#fff}
  `, mono: true },
];
// Recolorea tonos violetas/azulados de marca a grises neutros (fondos oscuros, bordes sutiles, texto claro). Corre dentro de la página.
const MONO_JS = `(() => {
  if (window.__wtMono) return; window.__wtMono = 1;
  const seen = new WeakSet(), RGB = /rgba?\\(\\s*(\\d+)[ ,]+(\\d+)[ ,]+(\\d+)(?:[ ,\\/]+([\\d.]+%?))?\\s*\\)/g;
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; };
  const brand = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return s > 0.12 && h >= 215 && h <= 335 && l > 0.02 && l < 0.97; };
  const gray = (v, a) => 'rgba(' + v + ',' + v + ',' + v + ',' + (a == null ? 1 : a) + ')';
  const mapBg = (r, g, b, a) => { const [, , l] = hsl(r, g, b); const v = Math.round(255 * (l < 0.2 ? l * 0.45 + 0.012 : Math.min(l, 0.2) * 0.6 + 0.02)); return gray(v, a); };
  const mapFg = (r, g, b, a) => { const [, , l] = hsl(r, g, b); return gray(l > 0.35 ? 240 : 150, a); };
  const mapBd = (r, g, b, a) => 'rgba(255,255,255,' + (a == null ? 0.14 : Math.min(0.2, a)) + ')';
  const alpha = (t) => t == null ? 1 : String(t).endsWith('%') ? parseFloat(t) / 100 : parseFloat(t);
  const swap = (s, fn) => s.replace(RGB, (m, r, g, b, a) => brand(+r, +g, +b) ? fn(+r, +g, +b, alpha(a)) : m);
  const PROPS = [['backgroundColor', 'background-color', mapBg], ['color', 'color', mapFg], ['borderTopColor', 'border-top-color', mapBd], ['borderRightColor', 'border-right-color', mapBd], ['borderBottomColor', 'border-bottom-color', mapBd], ['borderLeftColor', 'border-left-color', mapBd], ['outlineColor', 'outline-color', mapBd]];
  const fix = (el) => {
    if (seen.has(el) || el.nodeType !== 1) return; seen.add(el);
    const tg = el.tagName; if (tg === 'IMG' || tg === 'VIDEO' || tg === 'CANVAS' || tg === 'SCRIPT' || tg === 'STYLE' || tg === 'SVG' || tg === 'PATH') return;
    const cs = getComputedStyle(el);
    for (const [js, css, fn] of PROPS) { const v = cs[js]; if (!v || v.indexOf('rgb') < 0) continue; const n = swap(v, fn); if (n !== v) el.style.setProperty(css, n, 'important'); }
    const bi = cs.backgroundImage; if (bi && bi.indexOf('gradient') >= 0 && bi.indexOf('rgb') >= 0) { const n = swap(bi, mapBg); if (n !== bi) el.style.setProperty('background-image', n, 'important'); }
    const sh = cs.boxShadow; if (sh && sh !== 'none' && sh.indexOf('rgb') >= 0) { const n = swap(sh, (r, g, b, a) => gray(0, Math.min(a, 0.5))); if (n !== sh) el.style.setProperty('box-shadow', n, 'important'); }
  };
  const run = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT); let n = w.currentNode, i = 0; const batch = () => { let k = 0; while (n && k++ < 400) { fix(n); n = w.nextNode(); } if (n) setTimeout(batch, 16); }; batch(); };
  run(document.documentElement);
  let pend = [], t = 0;
  new MutationObserver((ms) => { for (const m of ms) for (const a of m.addedNodes) if (a.nodeType === 1) pend.push(a); if (!t) t = setTimeout(() => { t = 0; const l = pend; pend = []; for (const a of l) { fix(a); a.querySelectorAll && a.querySelectorAll('*').forEach(fix); } }, 50); }).observe(document.documentElement, { childList: true, subtree: true });
  // Marco: el contenedor central de la página, igual que un panel del launcher.
  const frame = () => { try { const W = innerWidth; let best = null, ba = 0;
    for (const el of document.body.querySelectorAll('body > *, body > * > *, body > * > * > *')) { const r = el.getBoundingClientRect(); if (r.width < 500 || r.width > W - 40 || r.height < 400) continue; if (Math.abs(r.left - (W - r.right)) > 24) continue; const a = r.width * Math.min(r.height, 4000); if (a > ba) { ba = a; best = el; } }
    if (best) best.classList.add('wt-frame'); } catch (e) {} };
  setTimeout(frame, 700); setTimeout(frame, 2500);
})();`;

// Página de juego de SteamRIP convertida en un menú tipo consola: portada, datos (tamaño, versión), requisitos, enlaces de descarga y comentarios en pestañas.
// Se ejecuta dentro de la página. Si no encuentra título + portada + enlaces, deja la página original intacta.
function steamripConsole() {
  if (window.__wtConsole) return; window.__wtConsole = 1;
  /* pedidos del Catálogo con límite de 25 s: con la página lenta no queda cargando para siempre; un fallo de red no se guarda como "sin portada" y se reintenta después */
  const fetch = (u, o) => { o = Object.assign({}, o); if (o.signal || typeof AbortController === 'undefined') return window.fetch(u, o); const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); o.signal = c.signal; return window.fetch(u, o).finally(() => clearTimeout(t)); };
  const HOSTS = { 'megadb.net': 'MegaDB', 'gofile.io': 'Gofile', '1fichier.com': '1Fichier', 'buzzheavier.com': 'BuzzHeavier', 'bzzhr.co': 'BuzzHeavier', 'bzzhr.to': 'BuzzHeavier', 'bzzheavier.com': 'BuzzHeavier', 'flashbang.sh': 'BuzzHeavier', 'vikingfile.com': 'VikingFile', 'pixeldrain.com': 'Pixeldrain', 'mediafire.com': 'MediaFire', 'filecrypt.cc': 'FileCrypt', 'filecrypt.co': 'FileCrypt', 'datanodes.to': 'DataNodes', 'ddownload.com': 'DDownload', 'rapidgator.net': 'Rapidgator', 'drive.google.com': 'Google Drive', 'mega.nz': 'MEGA', 'qiwi.gg': 'Qiwi', 'workupload.com': 'Workupload', 'send.cm': 'Send.cm', 'uploadhaven.com': 'UploadHaven', 'turbobit.net': 'Turbobit' };
  const BAD = /(discord|facebook|twitter|x\.com|instagram|youtube|youtu\.be|t\.me|telegram|reddit|steampowered|patreon|ko-fi|paypal|store\.epicgames|gog\.com)/i;
  const shortT = (t) => { let o = String(t || ''); for (let k = 0; k < 3; k++) { const n = o.replace(/\s*[(\[][^()\[\]]*(?:v\s?\d|\bbuild\b|\+|dlc|co-?op|multiplayer|update|hotfix|fix|bonus|online|\d+\.\d+)[^()\[\]]*[)\]]\s*$/i, '').replace(/\s+[-–—]\s*v?\d+(?:\.\d+)+\S*\s*$/i, ''); if (n === o) break; o = n; } return o.trim() || String(t || ''); };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').replace(/\s*[-–—|:]?\s*(?:free\s*)?download(?:ed)?(?:\s*(?:free|game|pc|full|now))*\s*$/i, '').replace(/\s*[-–—|:(\[]?\s*free\s*download\w*\)?\]?/ig, ' ').replace(/\s*[-–—|(\[]?\s*\bbuild\s*\d+[^)\]]*[)\]]?/ig, ' ').replace(/\s+[-–—|]\s*v?\d+(\.\d+)+\S*\s*$/i, '').replace(/\s+/g, ' ').replace(/[\s\-–—|:]+$/, '').trim();
  const T = (n) => (n && n.textContent || '').replace(/\s+/g, ' ').trim();
  const host = (u) => { try { return new URL(u, location.href).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  // requisitos: "OS: …  Processor: …" (mínimos / recomendados)
  const KEYS = [[/^(os|operating system|sistema operativo)$/i, 'Sistema'], [/^(processor|cpu)$/i, 'Procesador'], [/^(memory|ram)$/i, 'Memoria'], [/^(graphics|video card|gpu|graphics card)$/i, 'Gráficos'], [/^directx$/i, 'DirectX'], [/^(storage|hard drive|hdd|disk space|available space|hard disk space)$/i, 'Espacio'], [/^(network)$/i, 'Red'], [/^(sound card)$/i, 'Sonido']];
  const SPLIT = /(?=\b(?:OS|Operating System|Processor|CPU|Memory|RAM|Graphics Card|Graphics|Video Card|GPU|DirectX|Storage|Hard Drive|Hard Disk Space|Disk Space|Available Space|Network|Sound Card)\s*:)/i;
  const parseReq = (lines) => {
    const out = { min: {}, rec: {} }; let mode = 'min';
    for (const ln of lines) {
      if (/^recommended\b/i.test(ln)) mode = 'rec'; else if (/^minimum\b/i.test(ln)) mode = 'min';
      for (const part of ln.split(SPLIT)) {
        const m = /^([A-Za-z ]{2,24}?)\s*:\s*(.+)$/.exec(part.trim()); if (!m) continue;
        const k = KEYS.find(([re]) => re.test(m[1].trim())); if (k && !out[mode][k[1]]) out[mode][k[1]] = m[2].replace(/\s+/g, ' ').trim().slice(0, 140);
      }
    }
    return out;
  };
  const AMBCSS = `.base{position:fixed;inset:0;background:transparent}.amb,.au,.bgc,.bg,.vig,.beam{display:none!important}
      .amb{position:fixed;inset:0;overflow:hidden;pointer-events:none}
      .orb{position:absolute;border-radius:50%;filter:blur(80px);background:radial-gradient(circle,rgba(255,255,255,.2),transparent 65%);opacity:.55;animation:orb var(--d) ease-in-out infinite alternate}
      @keyframes orb{from{transform:translate(0,0) scale(1)}to{transform:translate(var(--x),var(--y)) scale(1.3)}}
      .pt{position:absolute;bottom:-12px;left:var(--l);width:var(--s);height:var(--s);border-radius:50%;background:rgba(255,255,255,var(--a));filter:blur(var(--b));animation:fup var(--t) linear var(--dl) infinite}
      @keyframes fup{0%{transform:translate(0,0);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translate(var(--dx),-108vh);opacity:0}}
      .beam{position:absolute;top:-25%;left:-40%;width:55%;height:150%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.04),transparent);transform:rotate(12deg);animation:bm 22s ease-in-out infinite alternate}
      @keyframes bm{from{transform:translateX(0) rotate(12deg)}to{transform:translateX(230%) rotate(12deg)}}
      .vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 38%,transparent 55%,rgba(0,0,0,.5))}
      @keyframes br{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:.7;transform:scale(1.08)}}`;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const AMB = '<div class="amb"><div class="beam"></div>' + [0, 1, 2].map((i) => '<div class="orb" style="left:' + [8, 62, 34][i] + '%;top:' + [12, 55, 78][i] + '%;width:' + [420, 520, 380][i] + 'px;height:' + [420, 520, 380][i] + 'px;--x:' + [120, -160, 90][i] + 'px;--y:' + [90, -70, -110][i] + 'px;--d:' + [19, 26, 22][i] + 's"></div>').join('') + Array.from({ length: 30 }, () => { const sz = rnd(1.5, 4.5); return '<i class="pt" style="--l:' + rnd(0, 100).toFixed(1) + '%;--s:' + sz.toFixed(1) + 'px;--a:' + rnd(.25, .8).toFixed(2) + ';--b:' + (sz > 3.4 ? 1.2 : 0) + 'px;--t:' + rnd(14, 30).toFixed(1) + 's;--dl:-' + rnd(0, 30).toFixed(1) + 's;--dx:' + rnd(-90, 90).toFixed(0) + 'px"></i>'; }).join('') + '<div class="vig"></div></div>';
  const build = (lax) => {
    const h1 = document.querySelector('h1.entry-title, .entry-header h1, article h1, h1'); if (!h1) return 0;
    const raw = T(h1), title = clean(raw); if (!title) return 0;
    const root = document.querySelector('.entry-content, .post-content, .post-entry, article .content, article') || document.body;
    let cover = (document.querySelector('meta[property="og:image"]') || {}).content || '';
    const imgs = [...root.querySelectorAll('img')].filter((i) => (i.naturalWidth || i.width) >= 200 && !/logo|avatar|emoji|icon/i.test(i.src + i.className));
    if (!cover && imgs[0]) cover = imgs[0].currentSrc || imgs[0].src;
    if (!cover && !lax) return 0;
    const seen = new Set(), links = [];
    for (const a of root.querySelectorAll('a[href]')) {
      const href = a.href; if (!href || seen.has(href) || /^javascript:|^#/.test(href) || href === location.href) continue;
      const hn = host(href), tx = T(a), mg = /^magnet:/i.test(href), tor = /\.torrent(\?|$)/i.test(href);
      if (BAD.test(hn)) continue;
      const known = Object.keys(HOSTS).find((k) => hn === k || hn.endsWith('.' + k));
      if (!(known || mg || tor || (/^(download|mirror|direct|link|torrent|magnet|click|here)/i.test(tx) && hn) || (lax && hn && hn !== host(location.href) && /download|mirror|direct|link|here|part|\bgb\b/i.test(tx)))) continue;
      seen.add(href);
      links.push({ href, name: mg || tor ? 'Torrent' : known ? HOSTS[known] : /steamrip/i.test(hn) ? (tx || 'Descarga') : hn.split('.').slice(-2, -1)[0].replace(/^./, (c) => c.toUpperCase()), sub: mg ? 'Enlace magnet' : tor ? 'Archivo .torrent' : (tx && tx.length < 40 ? tx : hn) });
    }
    const pri = (l) => /bzzhr|bzzheavier|buzzheavier/i.test(l.href) ? 0 : 1; links.sort((x, y) => pri(x) - pri(y));
    if (!links.length && lax) links.push({ href: location.href, name: 'Página original', sub: 'Abrir en la web' });
    if (!links.length) return 0;
    const cats = [...document.querySelectorAll('a[rel~=tag], a[rel~=category], .post-cat a, .meta-category a, .post-categories a')].map(T).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 6);
    const tm = document.querySelector('time'), date = tm ? T(tm) : '';
    const blocks = []; let sec = null;
    for (const n of root.querySelectorAll('h2,h3,h4,p,li,div.wp-block-group p')) {
      if (n.closest('a') || n.closest('.wt-skip')) continue; const tx = T(n); if (!tx || tx.length < 2) continue;
      if (/^(h2|h3|h4)$/i.test(n.tagName)) { sec = { h: clean(tx), p: [] }; blocks.push(sec); continue; }
      if (/^(download|mirror|link|click|password|how to install|join discord)/i.test(tx) && tx.length < 90) continue;
      if (n.querySelector('a[href]') && tx.length < 60) continue;
      if (/^(game\s+)?(download\s+)?size\b/i.test(tx) && tx.length < 90) continue;
      if (!sec) { sec = { h: 'Acerca del juego', p: [] }; blocks.push(sec); } if (sec.p.length < 40) sec.p.push(tx);
    }
    const reqB = blocks.filter((b) => /requirement/i.test(b.h)), req = parseReq(reqB.flatMap((b) => b.p));
    // si no hay bloque propio, se buscan las líneas sueltas
    if (!Object.keys(req.min).length && !Object.keys(req.rec).length) { const all = parseReq(blocks.flatMap((b) => b.p)); if (Object.keys(all.min).length) Object.assign(req, all); }
    const full = T(root);
    const szm = /(?:game\s+)?(?:download\s+)?size\s*[:\-]?\s*(?:~|approx\.?\s*)?([\d.,]+\s*(?:GB|MB|TB))/i.exec(full), size = szm ? szm[1].replace(/\s+/g, ' ').toUpperCase() : '';
    const vm = /build\s*(\d{4,8})|\bv\s*(\d+(?:\.\d+)+)/i.exec(raw + ' ' + full.slice(0, 2500)), ver = vm && !vm[1] ? 'v' + vm[2] : '';
    const sp0 = req.min['Espacio'] || req.rec['Espacio'] || '', spm = /([\d.,]+\s*(?:GB|MB|TB))/i.exec(sp0), space = spm ? spm[1].toUpperCase() : sp0;
    const info = blocks.filter((b) => b.p.length && !/requirement/i.test(b.h) && !/^(download|how to|installation|steps)/i.test(b.h)).slice(0, 8);
    const shots = imgs.map((i) => i.currentSrc || i.src).filter((u, i, a) => u && !/^data:/.test(u) && u !== cover && a.indexOf(u) === i).slice(0, 8);
    return { title, cover, links, cats, date, info, shots, req, size, ver, space };
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reqCard = (t, o) => { const ks = Object.keys(o); return ks.length ? '<div class="rq"><h4>' + t + '</h4>' + ks.map((k) => '<div class="rw"><span>' + k + '</span><b>' + esc(o[k]) + '</b></div>').join('') + '</div>' : ''; };
  // pestañas compartidas (portada y página de juego)
  const TABS = () => [{ k: 'hub', t: 'Destacados', sub: 'Todo en un solo lugar', url: '' }, { k: 'fav', t: 'Mi lista', sub: 'Tus juegos guardados', url: '' }, { k: 'all', t: 'Todos los juegos', sub: 'Lista completa', url: navLink(/games?\s*list|all\s*games|a\s*-?\s*z\b/i) || location.origin + '/games-list-page/' }, { k: 'top', t: 'Más populares', sub: 'Los más descargados', url: navLink(/top\s*games/i) }, { k: 'new', t: 'Lanzamientos', sub: 'Agregados recientemente', url: '' }, { k: 'upd', t: 'Actualizados', sub: 'Con versión nueva', url: navLink(/recent\s*updates|updated/i) }].filter((x) => x.k === 'hub' || x.k === 'fav' || x.k === 'new' || x.url);
  const BARCSS = `@keyframes swp{0%,100%{background-position:0 0;opacity:.35}50%{background-position:100% 0;opacity:1}}@keyframes lgp{0%,100%{opacity:.55;transform:scale(.85)}50%{opacity:1;transform:scale(1.15)}}@keyframes xl{from{opacity:0;transform:translateX(46px);filter:blur(7px)}}@keyframes xr{from{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes ol{to{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes or{to{opacity:0;transform:translateX(46px);filter:blur(7px)}}
      .pn.on.fr{animation:xl .55s cubic-bezier(.22,1,.36,1)!important}.pn.on.fl{animation:xr .55s cubic-bezier(.22,1,.36,1)!important}
      @keyframes brt{0%,100%{box-shadow:0 14px 40px rgba(255,255,255,.12)}50%{box-shadow:0 14px 56px rgba(255,255,255,.3)}}
      .bar{position:relative;z-index:8;flex:none;display:flex;align-items:center;justify-content:space-between;gap:18px;margin:12px 28px 0;padding:10px 14px 10px 20px;border-radius:22px;background:linear-gradient(180deg,rgba(22,22,32,.78),rgba(12,12,20,.7));border:1px solid rgba(255,255,255,.09);box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(18px)}
      .bar:after{content:'';position:absolute;left:14%;right:14%;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);background-size:200% 100%;animation:swp 7s ease-in-out infinite;pointer-events:none}
      .lg:before{content:'';display:inline-block;width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 14px #fff;margin-right:12px;vertical-align:1px;animation:lgp 2.6s ease-in-out infinite}
      .lg{font:800 15px "Segoe UI",system-ui;letter-spacing:.28em;color:#fff;cursor:pointer;animation:up .7s backwards}
      .tbw{position:relative;display:flex;gap:4px;padding:5px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);animation:up .7s .08s backwards}
      .tbw button{position:relative;z-index:1;font:600 13.5px "Segoe UI",system-ui;color:#a6a7b8;background:none;border:0;border-radius:99px;padding:9px 18px;cursor:pointer;transition:color .3s,background .3s}.tbw button:hover{color:#fff}.tbw button:active,.ob:active,.tb:active{transform:scale(.94)}.tbw .hv{position:absolute;top:5px;bottom:5px;left:0;width:0;border-radius:99px;background:rgba(255,255,255,.1);opacity:0;transition:left .45s cubic-bezier(.22,1,.36,1),width .45s cubic-bezier(.22,1,.36,1),opacity .3s}.tbw button.on{color:#0b0b13;background:#f4f4f8;box-shadow:0 6px 24px rgba(255,255,255,.2)}
      .ob{font:600 12.5px "Segoe UI",system-ui;color:#c9cad6;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:99px;padding:8px 15px;cursor:pointer;transition:background .3s,color .3s,transform .4s cubic-bezier(.22,1,.36,1)}.ob:hover{background:rgba(255,255,255,.16);color:#fff;transform:translateY(-1px)}`;
  const TBWCSS = BARCSS.split('\n').filter((l) => /^\s*\.tbw/.test(l)).join('\n');
  const FGB = `:host{--p1:#f2f2f5;--p2:#d6d6dc;--p3:#a9a9b3;--r1:242,242,245;--r2:214,214,220;--r3:169,169,179}@keyframes tin{from{opacity:0;transform:translateY(-16px) scale(.9)}}@keyframes acf{to{background-position:100% 100%}}
    .bar.fg .tbw.hubtb button{padding:0 20px 0 16px!important;height:42px!important;font:600 14px "Segoe UI",system-ui!important;gap:9px!important}.bar.fg .tbw.hubtb button svg{width:17px!important;height:17px!important;padding:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:inherit!important;opacity:.85;box-sizing:border-box}
    .hubtb button.on{background:none!important;box-shadow:none!important}.hubtb button{animation:tin .6s calc(var(--j)*65ms + .15s) cubic-bezier(.34,1.28,.64,1) backwards}
    .tbw .ac{position:absolute;top:6px;bottom:6px;left:0;width:0;border-radius:99px;background:#f4f4f8;box-shadow:0 6px 26px rgba(255,255,255,.28);transition:left .55s cubic-bezier(.34,1.28,.64,1),width .55s cubic-bezier(.34,1.28,.64,1)}
      .bar.fg:before{display:none!important}.bar.fg.fg{display:grid;grid-template-columns:1fr auto 1fr;padding-top:14px;transition:transform .8s cubic-bezier(.16,1,.3,1),padding .45s}.bar.fg.gone{transform:translateY(-135%)}
      .bar.fg .tbw{position:relative;overflow:visible;max-width:none;padding:7px;gap:2px;background:linear-gradient(135deg,rgba(32,30,52,.8),rgba(14,14,24,.82));border:1px solid rgba(255,255,255,.13);box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 40px rgba(255,255,255,.05),inset 0 1px 0 rgba(255,255,255,.1)}
      .bar.fg .tbw:before{content:'';position:absolute;inset:-1px;border-radius:99px;padding:1px;background:linear-gradient(90deg,transparent 0,rgba(var(--r2),.95) 18%,rgba(var(--r1),.7) 32%,transparent 50%,transparent 100%);background-size:300% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:bsl 7s linear infinite;pointer-events:none}@keyframes bsl{from{background-position:130% 0}to{background-position:-130% 0}}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw button{height:42px;border-radius:99px;transition:color .35s,transform .45s cubic-bezier(.34,1.28,.64,1)}.bar.fg .tbw button:active{transform:scale(.93)}.bar.fg .tbw button.on svg{animation:wig .7s cubic-bezier(.34,1.28,.64,1)}@keyframes wig{0%{transform:scale(.6) rotate(-30deg)}100%{transform:scale(1.08)}}
      .bar.fg .tbw{padding:6px;gap:3px}.bar.fg .tbw button{--c1:#c9c9d4;--c2:#6366f1;--rgb:167,139,250;gap:9px;padding:0 18px 0 7px;height:44px;font-weight:700;letter-spacing:.005em;color:#a7a8bd}.bar.fg .tbw button:hover{color:#fff}.bar.fg .tbw button.on{color:#0b0b13}
      .bar.fg .tbw button svg{box-sizing:content-box;width:20px;height:20px;padding:6px;border-radius:50%;background:linear-gradient(135deg,rgba(var(--rgb),.3),rgba(var(--rgb),.08));color:var(--c1);box-shadow:inset 0 0 0 1px rgba(var(--rgb),.32),0 4px 12px rgba(var(--rgb),.12);transition:background .45s,color .45s,box-shadow .45s,transform .6s cubic-bezier(.34,1.28,.64,1)}
      .bar.fg .tbw button:hover svg{background:linear-gradient(135deg,rgba(var(--rgb),.5),rgba(var(--rgb),.18));transform:scale(1.12) rotate(-10deg)}.bar.fg .tbw button.on svg{background:rgba(11,11,19,.1);color:#0b0b13;box-shadow:inset 0 0 0 1px rgba(11,11,19,.16)}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw .hv{background:rgba(255,255,255,.07)}`;
  const FGD = ' fill="currentColor" fill-opacity=".24"';
  const FGI = {
    hub: '<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"' + FGD + '/>',
    fav: '<path d="M12 20.500s-7.500-4.600-9.200-9.300C1.700 8 3.500 5 6.600 5c2 0 3.700 1.200 5.400 3.200C13.700 6.200 15.400 5 17.400 5c3.100 0 4.900 3 3.800 6.200-1.700 4.700-9.200 9.300-9.200 9.300z"' + FGD + '/>',
    new: '<path d="M12 2.5C15.2 4.5 17 7.7 17 11.3c0 1.6-.4 3.1-1.1 4.4H8.1C7.4 14.4 7 12.9 7 11.3c0-3.6 1.8-6.8 5-8.8z"' + FGD + '/><circle cx="12" cy="9.3" r="1.7"/><path d="M8.1 15.7 5.5 18.5l.2-3.5 1.6-2.5M15.9 15.7l2.6 2.8-.2-3.5-1.6-2.5M10 18.7c0 1.4.6 2.4 2 3.3 1.4-.9 2-1.9 2-3.3"/>',
    pop: '<path d="M12 2c.7 3.500 6 5.500 6 11.500a6 6 0 0 1-12 0c0-2.200 1-3.800 2.300-5 .4 1.800 1.400 2.600 2.200 2.100.9-2 .3-5.800 1.500-8.600z"' + FGD + '/><path d="M12 19.500a3 3 0 0 1-3-3c0-1.300.9-1.900 1.500-2.700.9.700 4.500 1.200 4.500 2.700a3 3 0 0 1-3 3z" fill="currentColor" fill-opacity=".6"/>',
    up: '<path d="M6 3h12M6 21h12M7 3c0 4.500 5 5.500 5 9s-5 4.500-5 9M17 3c0 4.500-5 5.500-5 9s5 4.500 5 9"/><path d="M8.600 20.500c.5-2.300 2-3.300 3.400-4.400 1.400 1.100 2.900 2.100 3.400 4.400z" fill="currentColor" fill-opacity=".4" stroke="none"/><path d="M10 6.200h4" opacity=".7"/>',
    all: '<path d="M3 10 6 3.500 9 10M4.200 8h3.600M3.200 14.500h5.600l-5.600 6h5.600M16 4v16M12.500 16.500 16 20l3.500-3.500"/><path d="M3 10 6 3.500 9 10z"' + FGD + ' stroke="none"/>',
    upd: '<path d="M20 11a8 8 0 0 0-14.500-4.500L4 8M4 4v4h4M4 13a8 8 0 0 0 14.500 4.500L20 16M20 20v-4h-4"/><circle cx="12" cy="12" r="2.600"' + FGD + '/>'
  };
  const fgTabs = (tabs) => tabs.filter((x) => x.k !== 'all' && x.k !== 'top' && x.k !== 'gen').sort((a, b) => ['hub', 'new', 'upd', 'fav'].indexOf(a.k) - ['hub', 'new', 'upd', 'fav'].indexOf(b.k)).map((x, j) => '<button style="--j:' + j + ';--c1:#eef0fb;--c2:#aeb4d2;--rgb:226,229,248" data-k="' + x.k + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (FGI[x.k === 'top' ? 'pop' : x.k] || '') + '</svg><span>' + x.t + '</span>' + (x.k === 'fav' ? '<i class="fvc" style="display:none"></i>' : '') + '</button>').join('');
  /* al cambiar de página dentro del Catálogo, WINTER congela la imagen actual y la cruza con la nueva cuando está lista: se siente como parte del launcher, no como una web que recarga */
  const bye = (x) => { if (!x || x.classList.contains('bye')) return; x.classList.add('bye'); x.inert = true; try { x.animate({ opacity: [1, 0] }, { duration: 150, easing: 'ease', fill: 'forwards' }); const b = x.querySelector('.fvb') || x; b.animate({ transform: ['none', 'translateY(-4px) scale(.98)'] }, { duration: 150, easing: 'ease', fill: 'forwards' }); } catch (e) {} setTimeout(() => x.remove(), 150); };
  const leave = (cb) => { let done = false; const go = () => { if (done) return; done = true; window.__wtSnapOK = null; cb(); }; window.__wtSnapOK = go; try { console.log('__WT_SNAP__'); } catch (e) {} setTimeout(go, 450); };
  const IC = { new: '<path d="M12 3l2.2 6.3L21 11l-6.8 1.7L12 19l-2.2-6.3L3 11l6.8-1.7z"/>', top: '<path d="M6 20v-9M12 20V4M18 20v-6"/>', upd: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>', all: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', back: '<path d="M15 5l-7 7 7 7"/>' };
  const ic = (k) => '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>';
  const tabBtns = (tabs) => tabs.map((x) => '<button data-k="' + x.k + '">' + ic(x.k) + '<span>' + x.t + '</span></button>').join('');
  const BAR2 = `.bar{display:grid!important;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;margin:14px auto 0!important;max-width:1240px;padding:0 6px!important;background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;border-radius:0!important}.bar:after{display:none!important}
      .bar:before{display:none!important}
      .app .bar{width:100%;max-width:1320px;padding:0 36px!important;position:relative}.app .bar:before{display:none}
      .bar>:first-child{justify-self:start}.bar>:last-child{justify-self:end}
      .bar .tb,.bar .tbw{justify-self:center;padding:6px!important;gap:4px!important;border-radius:99px;background:rgba(16,16,26,.74)!important;border:1px solid rgba(255,255,255,.11)!important;backdrop-filter:blur(22px);box-shadow:0 20px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08)!important}
      .bar .tb button,.bar .tbw button{display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 20px 0 16px!important;font:600 14px "Segoe UI",system-ui!important;white-space:nowrap}
      .bar .tb button svg,.bar .tbw button svg{flex:none;opacity:.85;transition:transform .5s cubic-bezier(.34,1.5,.64,1)}.bar .tb button:hover svg,.bar .tbw button:hover svg{transform:scale(1.18) rotate(-6deg)}.bar .tb button.on svg{opacity:1}
      .bar .pill{top:6px!important;bottom:6px!important}
      .bar .ob{display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 18px!important;font-size:13.5px!important;background:rgba(16,16,26,.74)!important;border:1px solid rgba(255,255,255,.11)!important;backdrop-filter:blur(22px);box-shadow:0 14px 36px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.07)}
      @media (max-width:980px){.bar .tb button span,.bar .tbw button span{display:none}.bar .tb button,.bar .tbw button{padding:0 14px!important}}`;
  const goTab = (k) => leave(() => { location.href = location.origin + '/' + (k === 'new' ? '' : '#wt=' + k); });
  const hoverPill = (sh) => { const g = sh.querySelector('.tbw'); if (!g) return; const p = document.createElement('span'); p.className = 'hv'; g.insertBefore(p, g.firstChild); const mv = (b) => { p.style.opacity = '1'; p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px'; }; g.querySelectorAll('button').forEach((b) => b.addEventListener('mouseenter', () => mv(b))); g.addEventListener('mouseleave', () => { p.style.opacity = '0'; }); };
  const mount = (d) => {
    const hostEl = document.createElement('div'); hostEl.id = 'wt-console';
    hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:block';
    const sh = hostEl.attachShadow({ mode: 'open' }), main = d.links[0], rest = d.links.slice(1), tabs = TABS();
    const stats = [['Tamaño', d.size], ['Espacio en disco', d.space], ['Versión', d.ver], ['Publicado', d.date]].filter((x) => x[1]);
    const reqHTML = reqCard('Mínimos', d.req.min) + reqCard('Recomendados', d.req.rec);
    const panes = [];
    { const shots = d.shots.length ? '<div class="gv"><div class="gm"><img id="gmi" src="' + esc(d.shots[0]) + '" alt=""><span class="gc" id="gcn">1 / ' + Math.min(d.shots.length, 6) + ' · ⤢ ampliar</span></div><div class="gal">' + d.shots.slice(0, 6).map((u, k) => '<img loading="lazy" class="' + (k ? '' : 'on') + '" src="' + esc(u) + '" alt="">').join('') + '</div></div>' : '';
      const info = d.info.slice(0, 2).map((b) => '<div class="sec rv"><h3>' + esc(b.h) + '</h3>' + b.p.slice(0, 2).map((x) => '<p>' + esc(x) + '</p>').join('') + '</div>').join('') + (d.info.length > 2 || d.info.some((b) => b.p.length > 2 || b.p.join(' ').length > 380) ? '<button class="mo" id="more">Ver descripción completa</button>' : '');
      const rq = reqHTML ? '<div class="rqs rv">' + reqHTML + '</div>' : '';
      const body = shots + (info || rq ? '<div class="mix' + (info && rq ? '' : ' one') + '"><div>' + info + '</div>' + (rq ? '<div>' + rq + '</div>' : '') + '</div>' : '');
      panes.push(['i', 'Juego', body || '<div class="empty">Sin información</div>']); }
    panes.push(['c', 'Comentarios', '<div class="cm"><slot name="c"><div class="empty">Cargando comentarios…</div></slot></div>']);
    sh.innerHTML = `<style>
      :host{all:initial}*{box-sizing:border-box}
      ${AMBCSS}
      @keyframes fi{from{opacity:0}}@keyframes up{from{opacity:0;transform:translateY(20px)}}@keyframes pop{from{opacity:0;transform:translateY(26px) scale(.93) rotate(-2deg)}}@keyframes sl{from{opacity:0;transform:translateX(-16px)}}@keyframes dr{0%,100%{transform:scale(1.12) translate(0,0)}50%{transform:scale(1.18) translate(-1.5%,1%)}}@keyframes dn{from{opacity:0;transform:translateY(-120%) scale(.9)}}@keyframes wd{from{opacity:0;transform:translateY(.7em) rotate(2deg);filter:blur(10px)}}@keyframes rev{from{clip-path:inset(100% 0 0 0 round 22px);opacity:.2;transform:scale(1.08) translateY(30px)}}@keyframes tr{from{opacity:0;transform:translateX(34px)}}@keyframes tl{from{opacity:0;transform:translateX(-34px)}}@keyframes rp{from{transform:scale(0);opacity:.5}to{transform:scale(1);opacity:0}}@keyframes sh{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(260%) skewX(-18deg)}}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      ${BARCSS}
      ${BAR2}
      ${TBWCSS}
      ${FGB}
      .app{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;color:#ececf3;font:15px/1.55 "Segoe UI",system-ui,sans-serif;animation:enter .95s cubic-bezier(.22,1,.36,1) backwards}@keyframes enter{from{opacity:0;transform:scale(1.025) translateY(-6px);filter:blur(8px)}}
      .bg{position:fixed;inset:-70px;background:center/cover;filter:blur(64px) brightness(.34) saturate(1.3);opacity:.9;animation:fi 1.4s ease backwards,dr 28s ease-in-out infinite;pointer-events:none}
      .bar{animation:dn .8s .05s cubic-bezier(.22,1,.36,1) backwards}.side{animation:sl .9s .15s cubic-bezier(.22,1,.36,1) backwards}
      .main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(300px,370px) minmax(0,1fr);gap:26px;width:100%;max-width:1320px;margin:0 auto;padding:12px 36px 38px}
      ::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:#2a2a34;border-radius:10px}
      .side{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:14px;padding:4px 8px 24px 4px;-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 28px),transparent)}
      .cvw{position:relative;flex:none;animation:pop .9s .1s cubic-bezier(.22,1,.36,1) backwards,flt2 9s ease-in-out 1.2s infinite}@keyframes flt2{50%{transform:translateY(-6px)}}.cvw:before{content:'';position:absolute;inset:6% 4%;background:var(--cvimg) center/cover;filter:blur(40px) saturate(1.4);opacity:.55;border-radius:30px;animation:br 6s ease-in-out infinite}
      .cv{position:relative;border-radius:20px;overflow:hidden;background:#0d0d14;box-shadow:0 30px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1);transition:transform .7s cubic-bezier(.22,1,.36,1),box-shadow .5s;transform-style:preserve-3d}
      .cv:before{content:'';position:absolute;inset:-20px;background:var(--cvimg) center/cover;filter:blur(26px) brightness(.65) saturate(1.3)}.cv{margin:0 auto}.cv img{position:relative;display:block;width:100%;height:100%;object-fit:cover}.cv i{position:absolute;inset:0;background:radial-gradient(60% 60% at var(--mx,50%) var(--my,30%),rgba(255,255,255,.2),transparent 65%);opacity:0;transition:opacity .4s;pointer-events:none}.cv:hover i{opacity:1}
      h1{margin:2px 0 0;font-size:27px;line-height:1.15;letter-spacing:-.6px;text-shadow:0 4px 30px rgba(0,0,0,.6)}
      .wd{display:inline-block;animation:wd 1s calc(.2s + var(--i) * .05s) cubic-bezier(.22,1,.36,1) backwards;margin-right:.26em}
      .ch{display:flex;flex-wrap:wrap;gap:7px}.ch span{animation:up .7s calc(.3s + var(--j,0) * .06s) cubic-bezier(.34,1.4,.64,1) backwards;font-size:12px;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.08);color:#d4d5e0}
      .st{display:grid;grid-template-columns:1fr 1fr;gap:8px}.st div{animation:up .8s calc(.4s + var(--j,0) * .07s) cubic-bezier(.34,1.3,.64,1) backwards;padding:9px 13px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);transition:transform .45s cubic-bezier(.22,1,.36,1),background .3s}.st div:hover{transform:translateY(-3px);background:rgba(255,255,255,.1)}.st small{display:block;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:#8e90a0;font-weight:700}.st b{font-size:15px}
      .big{position:relative;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;height:54px;padding:0 20px;border-radius:16px;background:#f4f4f8;color:#0b0b13;font:700 16px "Segoe UI",system-ui;text-decoration:none;box-shadow:0 14px 40px rgba(255,255,255,.12);transition:transform .45s cubic-bezier(.22,1,.36,1),box-shadow .45s,background .3s;animation:up .8s .45s cubic-bezier(.22,1,.36,1) backwards}
      .big:after{content:'';position:absolute;top:0;bottom:0;width:38%;left:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);transform:translateX(-120%) skewX(-18deg);pointer-events:none}.big:hover:after{animation:sh .9s cubic-bezier(.22,1,.36,1)}.rp{position:absolute;border-radius:50%;background:rgba(0,0,0,.18);pointer-events:none;animation:rp .7s cubic-bezier(.22,1,.36,1) forwards}
      .big{animation:up .8s .45s cubic-bezier(.22,1,.36,1) backwards,brt 3.6s 1.4s ease-in-out infinite}.big:hover{transform:translateY(-3px);box-shadow:0 22px 50px rgba(255,255,255,.2);background:#fff}.big:active{transform:scale(.98)}.big small{font-weight:600;opacity:.6;font-size:12.5px}
      .lbl{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#8e90a0;font-weight:700;margin:2px 2px -4px}
      .alt{display:grid;gap:7px}.alt a{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:10px 16px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#e8e8f0;text-decoration:none;font-weight:600;font-size:14px;transition:background .3s,transform .5s cubic-bezier(.34,1.4,.64,1),border-color .3s;animation:sl .8s cubic-bezier(.34,1.3,.64,1) backwards}
      .alt a:hover{background:rgba(255,255,255,.13);transform:translateX(6px);border-color:rgba(255,255,255,.2)}.alt a:active{transform:translateX(6px) scale(.97)}.alt small{color:#9a9bad;font-weight:500;font-size:12px}
      .panel{min-height:0;display:flex;flex-direction:column;border-radius:24px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.35);overflow:hidden;animation:up .9s .15s cubic-bezier(.22,1,.36,1) backwards}
      .panel:before{content:'';position:absolute;left:18%;right:18%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);z-index:2;animation:swp 7s ease-in-out infinite;background-size:200% 100%}
      .cv:after{content:'';position:absolute;top:-20%;bottom:-20%;width:30%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);transform:skewX(-16deg);animation:cs 6s 1.6s ease-in-out infinite;pointer-events:none}@keyframes cs{0%,60%{left:-60%}100%{left:140%}}
      h1:after{content:'';display:block;margin-top:10px;height:2px;width:56px;border-radius:2px;background:#fff;box-shadow:0 0 14px rgba(255,255,255,.6);transform-origin:left;animation:ul .9s .6s cubic-bezier(.22,1,.36,1) backwards}@keyframes ul{from{transform:scaleX(0)}}
      .ch span:hover{background:rgba(255,255,255,.16);transform:translateY(-2px);transition:background .3s,transform .4s cubic-bezier(.34,1.4,.64,1)}
      .rw{transition:background .3s,padding .4s cubic-bezier(.22,1,.36,1)}.rw:hover{background:rgba(255,255,255,.04);padding-left:8px}
      .ptb{position:relative;flex:none;display:flex;gap:4px;padding:10px 14px 0;border-bottom:1px solid rgba(255,255,255,.08)}.tb{position:relative;font:600 14px "Segoe UI",system-ui;color:#9d9eb0;background:none;border:0;padding:12px 18px;cursor:pointer;border-radius:12px 12px 0 0;transition:color .3s,background .3s}.tb:hover{color:#fff;background:rgba(255,255,255,.05)}.tb.on{color:#fff}
      .ind{position:absolute;bottom:-1px;height:2px;background:#fff;border-radius:2px;box-shadow:0 0 12px rgba(255,255,255,.7);transition:left .6s cubic-bezier(.34,1.4,.64,1),width .6s cubic-bezier(.34,1.4,.64,1)}
      .pw{position:relative;flex:1;min-height:0}.pn{position:absolute;inset:0;overflow:auto;padding:26px 30px 48px;display:none}.pn.on{display:block;animation:up .6s cubic-bezier(.22,1,.36,1)}.pn::-webkit-scrollbar{width:8px}.pn.on.fr{animation:tr .55s cubic-bezier(.22,1,.36,1)}.pn.on.fl{animation:tl .55s cubic-bezier(.22,1,.36,1)}
      .rv{opacity:0;transform:translateY(22px) scale(.985);filter:blur(5px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1),filter .8s cubic-bezier(.22,1,.36,1)}.rv.in{opacity:1;transform:none;filter:none}
      .sec:nth-child(2){--d:.08s}.sec{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:16px 20px;margin-bottom:12px;transition:border-color .4s,background .4s}.sec:hover{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.055)}.sec h3{margin:0 0 8px;font-size:15.5px;color:#fff}.sec p{margin:0 0 7px;color:#c4c5d2;font-size:14.5px}
      .rqs{display:grid;grid-template-columns:1fr;gap:16px}
      .mix{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:stretch}.mix.one{grid-template-columns:1fr}.mix>div{display:flex;flex-direction:column;gap:16px}.mix .sec,.mix .rq{margin:0}.mix>div>.rqs{display:contents}.mix>div:only-child{grid-column:1/-1}
      .mix .sec h3,.mix .rq h4{margin:0 0 12px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#9a9bad;display:flex;align-items:center;gap:10px}.mix .sec h3:before,.mix .rq h4:before{content:'';width:18px;height:2px;border-radius:2px;background:#fff;box-shadow:0 0 10px rgba(255,255,255,.6)}
      .lab{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#9a9bad;font-weight:700;margin:0 2px 12px;display:flex;align-items:center;gap:10px}.lab:before{content:'';width:18px;height:2px;border-radius:2px;background:#fff;box-shadow:0 0 10px rgba(255,255,255,.6)}
      .gal{margin:0 0 26px!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:20px!important}.gal img{aspect-ratio:16/9;object-fit:cover;border-radius:16px!important;box-shadow:0 14px 36px rgba(0,0,0,.45)}.gal img:first-child:nth-last-child(odd){grid-column:1/-1;aspect-ratio:21/9}
      @media (max-width:1150px){.mix{grid-template-columns:1fr}}.rq{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:16px 20px}.rq h4{margin:0 0 10px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#8e90a0}.rw{display:grid;grid-template-columns:110px 1fr;gap:12px;padding:7px 0;border-top:1px solid rgba(255,255,255,.06);font-size:14px}.rw:first-of-type{border-top:0}.rw span{color:#8e90a0}.rw b{font-weight:600;color:#fff}
      .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:6px}.gal img{width:100%;border-radius:14px;display:block;cursor:zoom-in;transition:transform .55s cubic-bezier(.22,1,.36,1),box-shadow .45s}.gal img:hover{transform:translateY(-4px) scale(1.025);box-shadow:0 22px 44px rgba(0,0,0,.55)}
      .lb{position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:rgba(4,4,8,.88);animation:fi .35s;cursor:zoom-out}.lb img{max-width:92vw;max-height:90vh;border-radius:14px;box-shadow:0 40px 100px rgba(0,0,0,.7);animation:pop .5s cubic-bezier(.22,1,.36,1)}
      .cm{color:#d6d7e2;min-height:120px}.empty{color:#8e90a0;padding:30px;text-align:center}.fb{display:grid;gap:12px;justify-items:center;padding:30px;color:#9d9eb0;text-align:center}.fb button{font:700 14px "Segoe UI",system-ui;background:#f4f4f8;color:#0b0b13;border:0;border-radius:12px;padding:12px 22px;cursor:pointer}
      @media (max-width:980px){.main{grid-template-columns:1fr;overflow:auto}.side{overflow:visible}.panel{min-height:70vh}.tbw{display:none}}
      /* ventana de juego compacta: todo entra sin scroll */
      .main{grid-template-columns:minmax(290px,340px) minmax(0,1fr);gap:20px;padding:8px 28px 22px;max-width:1500px}
      .side{overflow:hidden;gap:10px;padding:2px 4px 0 2px;-webkit-mask-image:none;mask-image:none}
      .cv{}h1{font-size:23px;line-height:1.12;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}h1:after{margin-top:7px}
      .big{height:48px}.st div{padding:7px 12px}.alt a{padding:8px 14px}.alt{gap:6px}.ch span{padding:3px 10px}
      .panel{min-height:0}.pn#p-i{overflow:hidden;padding:16px 20px 18px;display:none;flex-direction:column;gap:14px}.pn#p-i.on{display:flex}
      .pn#p-i .gal{flex:1 1 0;min-height:120px;max-height:240px;margin:0!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:minmax(0,1fr);gap:12px!important}.pn#p-i .gal img,.pn#p-i .gal img:first-child:nth-last-child(n){grid-column:auto!important;grid-row:auto!important;width:100%;height:100%;object-fit:cover;border-radius:14px!important;box-shadow:0 10px 26px rgba(0,0,0,.4)}
      .pn#p-i .mix{flex:1 1 0;min-height:0;align-items:stretch;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px}.pn#p-i .mix>div{min-height:0;gap:12px}.pn#p-i .mix>div:first-child{overflow:hidden}
      .pn#p-i .sec{padding:12px 16px;flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}.pn#p-i .sec h3{margin:0 0 8px}.pn#p-i .sec p{margin:0 0 6px;font-size:13.5px;line-height:1.5;color:#d2d3df;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
      .pn#p-i .rq{padding:12px 16px;flex:1 1 auto;min-height:0;overflow:hidden}.pn#p-i .rq h4{margin:0 0 6px}.pn#p-i .rq .rw{padding:5px 0;font-size:13.5px}
      .mo{all:unset;cursor:pointer;flex:none;align-self:flex-start;margin-top:-2px;padding:9px 18px;border-radius:99px;font:700 13px "Segoe UI",system-ui;color:#0b0b13;background:#f4f4f8;transition:transform .4s cubic-bezier(.16,1,.3,1),box-shadow .4s}.mo:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(255,255,255,.2)}
      .md{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(4,4,8,.82);backdrop-filter:blur(8px);animation:fi .35s}.md>div{width:min(760px,90vw);max-height:84vh;overflow:auto;padding:26px 30px;border-radius:24px;background:#121216;border:1px solid rgba(255,255,255,.12);box-shadow:0 40px 100px rgba(0,0,0,.7);animation:pop .5s cubic-bezier(.22,1,.36,1)}.md h3{margin:18px 0 8px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#9a9bad}.md h3:first-child{margin-top:0}.md p{margin:0 0 10px;color:#d6d7e2;font-size:14.5px;line-height:1.6}
      @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv{opacity:1;transform:none;filter:none}}
      .dd{position:relative;flex:none}.dd .big{width:100%;border:0;cursor:pointer;box-sizing:border-box}.dd .big svg{transition:transform .35s cubic-bezier(.34,1.5,.64,1)}.dd.open .big svg{transform:rotate(180deg)}
      .ddm{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:25;padding:7px;border-radius:18px;background:rgba(18,18,26,.97);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.75);backdrop-filter:blur(20px);opacity:0;pointer-events:none;transform:translateY(-8px) scale(.98);transform-origin:top;transition:opacity .22s,transform .35s cubic-bezier(.22,1,.36,1)}.dd.open .ddm{opacity:1;pointer-events:auto;transform:none}
      .ddh{padding:7px 12px 6px;font:700 10.5px "Segoe UI",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#8b8b9b}.ddm a{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-radius:12px;color:#ececf3;text-decoration:none;font:600 14.5px "Segoe UI",system-ui}.ddm a:hover{background:rgba(255,255,255,.1)}.ddm a small{color:#8e90a0;font-weight:500;font-size:12px}.ddm a.rec{background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.35)}.ddm a em{font-style:normal;color:#4ade80;font-size:12px;font-weight:700}
      #fvb{display:inline-flex;align-items:center;gap:8px;justify-self:end}#fvb svg{width:16px;height:16px}#fvb.on{background:rgba(217,43,85,.35)!important;border-color:rgba(255,120,150,.6)!important;color:#fff}
      .fvm{position:fixed;z-index:50;width:260px;padding:8px;border-radius:20px;background:rgba(18,18,26,.97);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.8)}.fvm .fvh{padding:8px 14px 6px;font:700 10.5px "Segoe UI",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#8b8b9b}.fvm button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;width:100%;padding:12px 14px;border-radius:12px;font:500 14.5px "Segoe UI",system-ui;color:#ececf3}.fvm button:hover{background:rgba(255,255,255,.09)}.fvm button b{margin-left:auto;color:#4ade80}.fvm .rm{color:#ff6b86}
      .panel:before{display:none!important}.app>.bar{margin-top:54px!important}
      /* ---- Página del juego: diseño cine (arte grande + carátula + datos) ---- */
      .bg{animation:fi 1.4s ease backwards!important}.cvw{animation:pop .8s .05s cubic-bezier(.22,1,.36,1) backwards,flt2 9s ease-in-out 1s infinite!important}
      .app>.bar{position:absolute!important;left:0;right:0;top:0;z-index:10;margin-top:20px!important}
      .pg{position:absolute;inset:0;overflow:auto;padding-bottom:70px}.app>.bar{transition:background .35s,backdrop-filter .35s,padding .35s}.app>.bar.sc{margin-top:0!important;padding-top:18px;padding-bottom:12px;background:rgba(9,9,14,.82)!important;backdrop-filter:blur(22px)!important;border-bottom:1px solid rgba(255,255,255,.08)!important}
      .hr{position:relative;display:flex;align-items:flex-end;min-height:min(640px,82vh);padding:132px 56px 40px}.hbg{position:absolute;inset:0 0 -1px;background:center 28%/cover;opacity:0;transition:opacity 1s}.hbg.on{opacity:1}
      .hsh{position:absolute;inset:0 0 -1px;background:linear-gradient(0deg,#09090e 4%,rgba(9,9,14,.6) 42%,rgba(9,9,14,.25) 78%,rgba(9,9,14,.55)),linear-gradient(90deg,rgba(9,9,14,.72),transparent 62%)}
      .hc{position:relative;display:flex;gap:36px;align-items:flex-end;width:100%;max-width:1240px;margin:0 auto}.hc .cvw{flex:none;width:210px}.hc .cv{width:210px!important;aspect-ratio:2/3!important;height:auto;box-shadow:0 30px 80px rgba(0,0,0,.75),0 0 0 1px rgba(255,255,255,.16)}
      .hi{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;padding-bottom:6px;align-items:flex-start}.hi h1{font-size:clamp(34px,4.6vw,62px);line-height:1;letter-spacing:-.03em;margin:0;-webkit-line-clamp:2;text-shadow:0 6px 40px rgba(0,0,0,.7)}.hi h1:after{display:none}.hm{margin:0;color:#aeb0c2;font-size:15px}
      .hi .ch span{background:rgba(255,255,255,.1);backdrop-filter:blur(10px);border-color:rgba(255,255,255,.12);padding:6px 14px;font-size:13px}
      .hi .dd{margin-top:8px;width:min(340px,100%)}.hi .big{height:58px;font-size:18px;border-radius:18px;padding:0 24px}
      .stt{display:flex;gap:14px;max-width:1240px;margin:-4px auto 0;padding:0 56px;position:relative}.stt div{flex:1;padding:16px 20px;border-radius:20px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09);animation:up .7s calc(.3s + var(--j,0) * .06s) backwards}.stt small{display:block;font:700 11px "Segoe UI",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#8b8b9b}.stt b{display:block;margin-top:6px;font-size:22px;letter-spacing:-.3px}
      .app .panel{display:block;max-width:1240px;width:calc(100% - 112px);margin:28px auto 0;overflow:visible;min-height:0;background:transparent;border:0;box-shadow:none}.app .pw{flex:none;position:static}.app .pn,.app .pn#p-i{position:static;overflow:visible;padding:20px 0 0;display:none}.app .pn.on,.app .pn#p-i.on{display:block}.app .pn .rv{opacity:1!important;transform:none!important;filter:none!important}
      .app .ptb{padding:0;gap:22px;border-bottom:1px solid rgba(255,255,255,.09)}.app .tb{font-size:17px;padding:12px 4px}
      .gv{margin-bottom:22px}.gm{position:relative;border-radius:26px;overflow:hidden;aspect-ratio:16/9;max-height:470px;width:100%;background:#0d0d14;box-shadow:0 24px 60px rgba(0,0,0,.5)}.gm img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;display:block}.gc{position:absolute;right:16px;top:16px;padding:7px 14px;border-radius:99px;background:rgba(0,0,0,.6);font-size:12.5px;pointer-events:none}
      .pn#p-i .gal{display:flex!important;flex-wrap:wrap;gap:12px!important;margin:14px 0 0!important;flex:none;max-height:none;grid-template-columns:none!important}.pn#p-i .gal img{width:150px!important;height:84px!important;aspect-ratio:auto!important;grid-column:auto!important;grid-row:auto!important;opacity:.5;border-radius:14px!important;cursor:pointer;box-shadow:none}.pn#p-i .gal img.on{opacity:1;outline:2px solid #fff;outline-offset:2px}.pn#p-i .gal img:hover{opacity:.9;transform:translateY(-3px)}
      .pn#p-i .mix{flex:none;min-height:0}.pn#p-i .sec,.pn#p-i .rq{flex:none;overflow:visible;display:block}.pn#p-i .sec p{display:block;-webkit-line-clamp:unset;font-size:15px;line-height:1.65}.pn#p-i .mix>div:first-child{overflow:visible}.pn#p-i .rq .rw{padding:8px 0;font-size:14px}
      .hi h1{overflow:visible!important;display:block!important}.stt b{font-size:20px;white-space:nowrap}@media (max-width:1180px){#fvb span{display:none}#fvb{padding:0 14px}}
      @media (max-width:900px){.hr{padding:120px 24px 30px}.hc{flex-direction:column;align-items:flex-start}.stt{flex-wrap:wrap;padding:0 24px}.app .panel{width:calc(100% - 48px)}}
      /* página del juego, misma línea limpia que la portada */
      .amb,.pt,.orb,.beam,.base{display:none!important}
      .bar{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;max-width:1240px;margin:18px auto 0!important;padding:0 6px!important}
      #nv button[data-k=all],#nv button[data-k=top],#nv button[data-k=new],#nv button[data-k=upd],#nv .ac,#nv:before,#nv:after{display:none!important}#nv{background:none!important;border:0!important;box-shadow:none!important;gap:10px!important;padding:0!important}
      .bar .ob,#nv button{height:44px!important;padding:0 16px!important;border-radius:14px!important;background:rgba(14,13,17,.5)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;backdrop-filter:blur(14px)!important;font-size:14px!important;font-weight:600!important;color:#e8e8ee!important;transform:none!important;animation:none!important}
      .hr{min-height:0!important;padding:84px 56px 30px!important;max-width:1240px;margin:0 auto!important;background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important;overflow:visible!important}
      .hr{position:relative!important}.hr .hbg{position:absolute!important;left:calc(50% - 50vw)!important;width:100vw!important;right:auto!important;top:-300px!important;height:calc(70vh + 300px)!important;z-index:0;opacity:.45!important;filter:none!important;animation:none!important;transform:none!important;-webkit-mask:linear-gradient(180deg,#000 30%,transparent);mask:linear-gradient(180deg,#000 30%,transparent);border-radius:0!important}
      .hr .hc{position:relative;z-index:2}.hr .hsh{position:absolute!important;left:calc(50% - 50vw)!important;width:100vw!important;right:auto!important;top:-300px!important;height:calc(70vh + 300px)!important;z-index:1;background:linear-gradient(100deg,rgba(20,19,23,.75),rgba(20,19,23,.1) 70%)!important}
      .hc{gap:30px!important;align-items:flex-end!important}.cvw{--cvimg:none!important}.cvw:before,.cvw:after,.cv i{display:none!important}.cv{width:170px!important;border-radius:14px!important;box-shadow:0 14px 34px rgba(0,0,0,.5)!important;transform:none!important;animation:none!important}.cv img{border-radius:14px}
      .hi .ch span{background:transparent!important;border:0!important;padding:0!important;color:#cfcfd6!important;font-weight:500!important;animation:none!important}.hi .ch span+span:before{content:"·";margin:0 8px;color:#8d8c96}.hi .ch{gap:0!important}
      .hi h1{font-size:clamp(38px,4.4vw,58px)!important;text-shadow:none!important;margin:8px 0 18px!important}.hi h1 .wd{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}
      .dd{display:inline-flex!important;align-items:stretch;gap:2px}.dd .big{display:inline-flex!important;align-items:center;gap:9px;width:auto!important;min-width:0!important;padding:0 26px!important;height:50px;border-radius:14px 0 0 14px!important;background:rgb(var(--argb,225,75,99))!important;color:#fff!important;font-weight:700!important;font-size:16px!important;box-shadow:none!important;animation:none!important}
      .dd .bigc{all:unset;cursor:pointer;display:grid;place-items:center;width:46px;height:50px;border-radius:0 14px 14px 0;background:rgb(var(--argb,225,75,99));color:#fff;filter:brightness(.88)}.dd .bigc:hover{filter:brightness(1)}
      .stt{max-width:1240px;margin:0 auto 10px!important;padding:0 56px!important;gap:12px!important}.stt>div{background:rgba(14,13,17,.5)!important;border:1px solid rgba(255,255,255,.08)!important;box-shadow:none!important;border-radius:14px!important;animation:none!important}
      .panel{background:transparent!important;box-shadow:none!important;border:0!important}.gm{border-radius:16px!important;box-shadow:none!important;max-width:640px!important;max-height:none!important}.hc .cvw,.hc .cv{width:170px!important;height:255px!important;min-width:0!important;aspect-ratio:auto!important}.hc .cvw{animation:none!important}.cv img{width:100%!important;height:100%!important;object-fit:cover}.stt,.panel{position:relative;z-index:3}.hi{min-width:0}
      .sec,.rq{background:rgba(14,13,17,.45)!important;border:1px solid rgba(255,255,255,.07)!important;box-shadow:none!important}
      /* barra para moverse rápido: Volver, buscador y secciones; el título con línea de datos prolija */
      .bar{display:flex!important;justify-content:flex-start!important;gap:10px!important}.gsq{display:flex;align-items:center;gap:10px;flex:0 1 420px;min-width:180px;height:44px;padding:0 14px;border-radius:14px;background:rgba(14,13,17,.5);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);color:#9a99a5;box-sizing:border-box}
      .gsq input{all:unset;flex:1;min-width:0;color:#f0f0f4;font:500 14px "Segoe UI",system-ui,sans-serif}.gsq input::placeholder{color:#8d8c96}.gsq:focus-within{border-color:rgba(255,255,255,.28)}
      #nv{margin-left:auto}
      .gkick{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#b9b8c2;font-weight:700;min-height:15px}.hi .ch{display:none!important}
      .hi h1{margin:6px 0 12px!important;line-height:1.02!important;letter-spacing:-.02em}
      .gmeta{display:flex!important;flex-wrap:wrap;gap:8px!important;margin:0 0 18px!important}.gmeta span{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 12px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);font-size:13px!important;font-weight:600;color:#ececf2}.gmeta span svg{opacity:.7}.gmeta .rt{color:#ffd479}
      .dd .big svg{transform:none!important;animation:none!important}.hc .cv:before,.hc .cv:after,.hc .cvw:before,.hc .cvw:after{display:none!important}
      .ddm{min-width:280px!important;padding:8px!important;border-radius:16px!important;background:rgba(22,21,27,.97)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:0 18px 40px rgba(0,0,0,.5)!important;backdrop-filter:blur(16px)}
      .ddm a{border-radius:11px!important;padding:11px 12px!important;white-space:nowrap;background:transparent!important;border:0!important;box-shadow:none!important}.ddm a:hover{background:rgba(255,255,255,.07)!important}.ddm a.rec{background:rgba(255,255,255,.06)!important}
      .ddm a em{font-style:normal!important;font-size:11px!important;font-weight:700!important;padding:3px 8px!important;border-radius:99px!important;background:rgba(var(--argb,225,75,99),.18)!important;color:#ff9aab!important;white-space:nowrap}.ddm .ddh{padding:6px 10px 8px!important}
      .gact{display:flex;align-items:center;gap:10px}.gact .dd{flex:none!important;width:auto!important;margin:0!important}.gact #fvb{height:50px!important;padding:0 18px!important;border-radius:14px!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:none!important;font-size:14.5px!important;font-weight:600!important;color:#fff!important}
      .hc{align-items:center!important}.hc .cv{box-shadow:0 18px 40px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08)!important}
      /* entrada a la página del juego: suave y escalonada */
      @keyframes ge1{from{opacity:0}}@keyframes ge2{from{opacity:0;transform:translateY(10px)}}
      .app.ent .bar{animation:ge1 .45s ease both}.app.ent .hbg,.app.ent .hsh{animation:ge1 1s ease both!important}
      .app.ent .hc .cvw{animation:ge2 .6s .08s cubic-bezier(.22,1,.36,1) both!important}.app.ent .hi{animation:ge2 .6s .16s cubic-bezier(.22,1,.36,1) both}
      .app.ent .car{animation:ge2 .65s .26s cubic-bezier(.22,1,.36,1) both}.app.ent .inf{animation:ge2 .65s .34s cubic-bezier(.22,1,.36,1) both}
      .app.lv{transition:opacity .2s ease,transform .2s ease;opacity:0;transform:translateY(-4px)}
      .app.pre .hr,.app.pre .gx{opacity:0!important}
      .app:not(.ent) .hc,.app:not(.ent) .hi,.app:not(.ent) .hi>*,.app:not(.ent) .cvw,.app:not(.ent) .car,.app:not(.ent) .inf,.app:not(.ent) .bar,.app:not(.ent) .hbg,.app:not(.ent) .hsh,.app:not(.ent) .gx{animation:none!important}
      @keyframes gtr{from{opacity:0;transform:translateY(22px);clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 -20% 0)}}@keyframes gcv{from{opacity:0;transform:translateY(18px) scale(.94)}}@keyframes gbl{from{opacity:0;transform:scale(1.07);filter:blur(6px)}}
      .app.ent .hbg{animation:gbl 1.6s cubic-bezier(.22,1,.36,1) both!important}.app.ent .hc .cvw{animation:gcv .95s .08s cubic-bezier(.22,1,.36,1) both!important}.app.ent .hi h1{animation:gtr .95s .2s cubic-bezier(.22,1,.36,1) both!important}
      .app.ent .car{animation:gcv .95s .42s cubic-bezier(.22,1,.36,1) both!important}.app.ent .inf{animation:gcv .95s .52s cubic-bezier(.22,1,.36,1) both!important}
      .app.ent .hbg{animation:gh 1.5s cubic-bezier(.22,1,.36,1) both!important}@keyframes gh{from{opacity:0;transform:scale(1.05)}}
      .app.ent .hc .cvw{animation:ge2 .85s .1s cubic-bezier(.22,1,.36,1) both!important}.app.ent .hi>*{animation:ge2 .85s cubic-bezier(.22,1,.36,1) both}.app.ent .hi>:nth-child(1){animation-delay:.16s}.app.ent .hi>:nth-child(2){animation-delay:.22s}.app.ent .hi>:nth-child(3){animation-delay:.28s}.app.ent .hi>:nth-child(4),.app.ent .hi>:nth-child(5){animation-delay:.34s}.app.ent .hi{animation:none!important}
      .app.ent .car{animation:ge2 .85s .4s cubic-bezier(.22,1,.36,1) both}.app.ent .inf{animation:ge2 .85s .48s cubic-bezier(.22,1,.36,1) both}
      @keyframes ge2{from{opacity:0;transform:translateY(16px)}}
      :host *{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}:host input,:host textarea,:host .ids,:host code{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}
      /* una sola ventana: sin comentarios ni desplazamiento; galería con flechas a la izquierda e información a la derecha */
      .panel,.stt{display:none!important}.pg{overflow:hidden!important;height:100%;display:flex;flex-direction:column}.app{height:100vh;display:flex;flex-direction:column;overflow:hidden}
      .hr{z-index:6!important;padding:86px 56px 18px!important;flex:none;width:100%!important;box-sizing:border-box!important}.pg{margin-top:0!important;padding-top:0!important}.bar{flex:none}.hc .cvw,.hc .cv{width:140px!important;height:210px!important}.hi h1{margin:6px 0 10px!important;font-size:clamp(34px,3.8vw,52px)!important}
      .gmeta{display:flex;gap:18px;margin:0 0 16px;color:#e8e8ee;font-size:14px;font-weight:600}.gmeta small{display:block;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:#9a99a5;font-weight:700;margin-bottom:3px}
      @media (max-width:1300px){.app .hr,.app .gx{max-width:calc(100vw - 48px)!important}}.app .inf{overflow-y:auto!important;scrollbar-width:none}.app .inf>*{flex-shrink:0!important}@media (max-height:800px){.app .inf .ids{-webkit-line-clamp:3!important}}
      .app>.bar #back,.app>.bar .gsq,.app>.bar .tbw button{height:46px!important}.app #fvb:not(.on) svg{fill:none!important;stroke:currentColor!important;stroke-width:2!important}.app #fvb.on svg{fill:#e14b63!important;color:#e14b63!important}
      .app>.bar{margin-top:26px!important;max-width:min(1240px,calc(100vw - 48px))!important;padding:0 6px!important}.app .hr{padding:98px 6px 18px!important}.app .gx{padding:0 6px 24px!important}
      .gx{position:relative;z-index:3;flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:18px;width:100%;max-width:1240px;margin:0 auto;padding:0 56px 24px;box-sizing:border-box}
      .car{position:relative;min-height:0;border-radius:16px;overflow:hidden;background:rgba(14,13,17,.5);border:1px solid rgba(255,255,255,.07)}.car.none{display:none}.car.none+.inf{grid-column:1/-1}
      .cim img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .45s}.cim img.on{opacity:1}
      .hr .hbg,.hr .hsh{height:calc(100vh + 300px)!important;-webkit-mask:linear-gradient(180deg,#000 45%,transparent 92%)!important;mask:linear-gradient(180deg,#000 45%,transparent 92%)!important}#w:has(#gr.hub){overflow-y:hidden!important}
      .app .tbw{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;gap:10px!important;backdrop-filter:none!important}.app .tbw .ac,.app .tbw:before,.app .tbw:after{display:none!important}
      .gact #dlb,.gact #dlc,.gact #fvb,.gact button,.gact a{transform:none!important;animation:none!important;transition:background .2s,filter .2s,box-shadow .2s!important}.gact #dlb:hover,.gact #dlc:hover,.gact button:hover{transform:none!important}.gact #dlb:active,.gact #dlc:active,.gact button:active{transform:none!important}.gact .big:after,.gact #dlb:after,.gact #dlc:after{display:none!important}.gact #dlb svg,.gact #dlc svg{transition:none!important}
      .car .ccn:empty{display:none!important}
      h1.gt{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      img.bad{visibility:hidden!important}.cv{position:relative}.cv .ph{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:46px;color:rgba(255,255,255,.22);background:linear-gradient(135deg,#1d1d24,#0f0f14);border-radius:inherit}
      .hr .hbg,.hr .hsh{pointer-events:none!important}.gx,.car{position:relative;z-index:3}
      .car .cpv,.car .cnx{width:40px!important;height:40px!important;border-radius:12px!important;background:rgba(14,13,17,.55)!important;border:1px solid rgba(255,255,255,.12)!important;backdrop-filter:blur(14px)!important;color:#ececf1!important;opacity:0;transition:opacity .25s,background .2s!important;z-index:4}
      .car:hover .cpv,.car:hover .cnx{opacity:1}.car .cpv:hover,.car .cnx:hover{background:rgba(255,255,255,.14)!important}.car .cpv{left:16px!important}.car .cnx{right:16px!important}
      .car .ccn{background:rgba(14,13,17,.55)!important;border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(14px);border-radius:10px!important;padding:5px 10px!important;font-size:12px!important;font-weight:600;color:#cfcfd6!important;z-index:4}
      .cpv,.cnx{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:rgba(10,10,14,.55);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:24px;line-height:1;transition:background .2s}.cpv{left:14px}.cnx{right:14px}.cpv:hover,.cnx:hover{background:rgba(255,255,255,.18)}
      .ccn{position:absolute;right:14px;bottom:12px;padding:5px 11px;border-radius:99px;background:rgba(10,10,14,.6);font-size:12px;color:#e8e8ee}
      .inf{min-height:0;overflow:hidden;border-radius:16px;background:rgba(14,13,17,.5);border:1px solid rgba(255,255,255,.07);padding:18px 20px;display:flex;flex-direction:column;gap:10px;color:#e8e8ee}
      .inf h4{margin:0;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#9a99a5}.inf .ids{margin:0;font-size:13.5px;line-height:1.55;color:#cfcfd6;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
      .inf .irs{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}.inf .irs div{min-width:0}.inf .irs small{display:block;font-size:11px;color:#9a99a5}.inf .irs b{display:block;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .inf .ild{flex:1;border-radius:12px;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.08),rgba(255,255,255,.04));background-size:200% 100%;animation:shm 1.4s linear infinite}

      /* Descargar: igual que el botón Jugar de la Biblioteca */
      .app .dd{border-radius:16px;box-shadow:0 0 0 0 rgba(255,255,255,0),0 10px 26px -10px rgba(0,0,0,.6);transition:box-shadow .35s cubic-bezier(.2,.8,.2,1)}.app .dd:hover{box-shadow:0 0 0 5px rgba(255,255,255,.12),0 14px 30px -10px rgba(0,0,0,.65)}
      .app .dd #dlb{background:#f4f4f6!important;color:#0d0d10!important;font-weight:650!important;letter-spacing:-.01em;border-radius:16px 0 0 16px!important}.app .dd #dlb:hover{background:#fff!important}
      .app .dd #dlc{background:#dfdfe4!important;color:#0d0d10!important;filter:none!important;border-radius:0 16px 16px 0!important}.app .dd #dlc:hover{background:#fff!important}
      /* menús y detalles con el mismo movimiento que las listas */
      .fvm{animation:fvin .24s cubic-bezier(.22,1,.36,1)!important}@keyframes fvin{from{opacity:0;transform:translateY(-6px) scale(.97)}}.bye{pointer-events:none!important}
      @keyframes hpop{35%{transform:scale(1.35)}65%{transform:scale(.92)}}#fvb.pop svg{animation:hpop .45s cubic-bezier(.22,1,.36,1)!important}
      .app .inf .ids,.app .inf .irs{animation:ge1 .4s ease both}
    </style>
    <div class="base"></div><div class="bg" style="background-image:url('${esc(d.cover)}')"></div>${AMB}
    <div class="app"><div class="bar fg"><button class="ob" id="back">${ic('back')}Volver</button><label class="gsq"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="gsq" placeholder="Buscar en el Catálogo" spellcheck="false" autocomplete="off"></label><div class="tbw hubtb" id="nv"><span class="ac"></span>${fgTabs(tabs)}</div><button class="ob" id="fvb" type="button"></button></div>
      <div class="pg"><section class="hr"><div class="hbg" id="hbg"></div><div class="hsh"></div><div class="hc"><div class="cvw" style="--cvimg:url('${esc(d.cover)}')"><div class="cv" id="cv"><img src="${esc(d.cover)}" alt=""><i></i></div></div>
          <div class="hi"><div class="gkick" id="gkick">${esc((d.cats || []).slice(0, 3).join(' · '))}</div><div class="ch">${d.cats.slice(0, 4).map((c, i) => '<span style="--j:' + i + '">' + esc(c) + '</span>').join('')}</div>
          <h1>${(d.title.replace(/\s*[\(\[]\s*(v|build|update|dlc)[^\)\]]*[\)\]]\s*$/i, '').trim() || d.title).split(' ').map((x, i) => '<span class="wd" style="--i:' + i + '">' + esc(x) + '</span>').join('')}</h1>
          <div class="gmeta" id="gmeta">${d.size ? '<span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>' + esc(d.size) + '</span>' : ''}${d.ver ? '<span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5"/></svg>' + esc(d.ver) + '</span>' : ''}</div>
          <div class="dd" id="dd"><button class="big" id="dlb" type="button"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span>Descargar</span></button><button class="bigc" id="dlc" type="button" title="Elegir servidor"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="ddm" id="ddm"><div class="ddh">Servidor de descarga</div>${d.links.slice(0, 6).map((l, i) => '<a href="' + esc(l.href) + '" target="_blank" rel="noopener"' + (i ? '' : ' class="rec"') + '><span>' + esc(l.name) + '</span>' + (i ? (l.sub && l.sub !== l.name ? '<small>' + esc(l.sub) + '</small>' : '') : '<em>Recomendado</em>') + '</a>').join('')}</div></div></div></div></section>
        ${stats.length ? '<div class="stt">' + stats.map((x, i) => '<div style="--j:' + i + '"><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>').join('') + '</div>' : ''}
        <div class="gx" id="gx"><div class="car" id="car"><div class="cim" id="cim"></div><button class="cpv" id="cpv" type="button" aria-label="Anterior"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="cnx" id="cnx" type="button" aria-label="Siguiente"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button><span class="ccn" id="ccn"></span></div><div class="inf" id="inf"><div class="ild"></div></div></div>
        <div class="panel"><div class="ptb" id="tabs">${panes.map((p, i) => '<button class="tb' + (i ? '' : ' on') + '" data-t="' + p[0] + '">' + p[1] + '</button>').join('')}<span class="ind" id="ind"></span></div>
          <div class="pw">${panes.map((p, i) => '<div class="pn' + (i ? '' : ' on') + '" id="p-' + p[0] + '">' + p[2] + '</div>').join('')}</div></div></div></div>`;
    const $ = (q) => sh.querySelector(q), ind = $('#ind');
    { const ap = $('.app'); if (ap) { ap.classList.add('pre'); const go = () => { if (!ap.classList.contains('pre')) return; ap.classList.remove('pre'); void ap.offsetWidth; ap.classList.add('ent'); setTimeout(() => ap.classList.remove('ent'), 2600); }; window.__wtGo = go; setTimeout(go, 1200); } }
    /* galería e información: imágenes y datos de IGDB (los pide WINTER); si no hay, se usan los de la página */
    { const ci0 = $('#cv img'); if (ci0) { const bad = () => { ci0.classList.add('bad'); if (!$('#cv .ph')) { const b = document.createElement('b'); b.className = 'ph'; b.textContent = (d.title || '').charAt(0); $('#cv').appendChild(b); } }; if (!d.cover || (ci0.complete && !ci0.naturalWidth)) bad(); ci0.addEventListener('error', bad); ci0.addEventListener('load', () => { ci0.classList.remove('bad'); const b = $('#cv .ph'); if (b) b.remove(); }); } }
    { let IM = [], ci = 0; const cim = $('#cim'), ccn = $('#ccn');
      const show = (i) => { if (!IM.length) return; ci = (i + IM.length) % IM.length; const u = IM[ci]; const im = new Image(); im.onload = () => { const el = document.createElement('img'); el.src = u; el.alt = ''; cim.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); [...cim.querySelectorAll('img')].slice(0, -1).forEach((o) => { o.classList.remove('on'); setTimeout(() => o.remove(), 450); }); }; im.onerror = () => { const k = IM.indexOf(u); if (k < 0) return; const was = k === ci; IM.splice(k, 1); if (!IM.length) { $('#car').classList.add('none'); ccn.textContent = ''; ccn.style.display = $('#cpv').style.display = $('#cnx').style.display = 'none'; } else if (was) show(k % IM.length); else if (k < ci) ci--; }; im.src = u; ccn.textContent = (ci + 1) + ' / ' + IM.length; ccn.style.display = IM.length > 1 ? '' : 'none'; $('#cpv').style.display = $('#cnx').style.display = IM.length > 1 ? '' : 'none'; };
      $('#cpv').onclick = () => show(ci - 1); $('#cnx').onclick = () => show(ci + 1);
      window.addEventListener('keydown', (e) => { if (e.altKey || /INPUT|TEXTAREA/.test(((sh.activeElement || document.activeElement) || {}).tagName || '')) return; if (e.key === 'ArrowLeft') { e.preventDefault(); show(ci - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(ci + 1); } });
      const infoHTML = (g) => { const rows = [['Desarrollador', (g.dev || []).join(', ')], ['Editor', (g.pub || []).join(', ')], ['Géneros', (g.gen || []).slice(0, 4).join(', ')], ['Lanzamiento', g.rel ? String(new Date(g.rel * 1000).getFullYear()) : ''], ['Valoración', g.rt ? Math.round(g.rt) + ' / 100' : '']].filter((x) => x[1]);
        const rq = d.req && (d.req.min || {}); const rqs = ['Procesador', 'Gráficos', 'Memoria'].filter((k) => rq[k]).map((k) => [k, rq[k]]);
        return '<h4>Acerca del juego</h4><p class="ids">' + esc(g.desc || '') + '</p>' + (rows.length ? '<div class="irs">' + rows.map((x) => '<div><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>').join('') + '</div>' : '') + (rqs.length ? '<h4>Requisitos mínimos</h4><div class="irs rq2">' + rqs.map((x) => '<div><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>').join('') + '</div>' : ''); };
      const local = () => ({ desc: ((d.info[0] || {}).p || []).join(' ').slice(0, 600), dev: [], pub: [], gen: d.cats || [] });
      window.__wtArt = { t: (d.title.replace(/\s*[\(\[]\s*(v|build|update|dlc)[^\)\]]*[\)\]]\s*$/i, '').trim() || d.title), c: d.cover, b: (d.shots || [])[0] || '' };
      let done = false; const fin = (g) => { if (done) return; done = true; const L = (g && g.img && g.img.length) ? g.img : d.shots; IM = (L || []).slice(0, 12); if (IM[0]) window.__wtArt.b = IM[0]; { const ok = () => { try { window.__wtGo && window.__wtGo(); } catch (x) {} }; if (IM[0]) { const pi = new Image(); pi.onload = pi.onerror = ok; pi.src = IM[0]; setTimeout(ok, 1500); } else ok(); } $('#car').classList.toggle('none', !IM.length); show(0); $('#inf').innerHTML = infoHTML(g && g.desc ? g : Object.assign(local(), g || {})); if (!(g && g.desc)) { const ld = local().desc; if (ld) { window.__wtTR = (t) => { const p = $('#inf .ids'); if (p && t) p.textContent = t; }; try { console.log('__WT_TR__' + JSON.stringify({ t: ld })); } catch (x) {} } } };
      /* si la información externa tarda, se muestra la de la página y se reemplaza cuando llega */
      setTimeout(() => { if (done) return; $('#inf').innerHTML = infoHTML(local()); if (!IM.length) { IM = (d.shots || []).slice(0, 12); if (IM.length) show(0); else $('#car').classList.add('none'); } }, 5000);
      window.__wtGI = (g) => { if (g) { const nm = (a) => (a || []).map((x) => (x && typeof x === 'object') ? (x.name || '') : String(x || '')).filter(Boolean); g.dev = nm(g.dev); g.pub = nm(g.pub); g.gen = nm(g.gen); } fin(g); if (g) { const kk = [...(g.gen || []).slice(0, 2), g.rel ? String(new Date(g.rel * 1000).getFullYear()) : '', (g.dev || [])[0] || ''].filter(Boolean); const gk = $('#gkick'); if (kk.length && gk.textContent !== kk.join(' · ')) { gk.style.transition = 'opacity .35s'; gk.style.opacity = 0; setTimeout(() => { gk.textContent = kk.join(' · '); gk.style.opacity = 1; }, 180); } if (g.rt && !$('#gmeta .rt')) $('#gmeta').insertAdjacentHTML('beforeend', '<span class="rt" style="animation:ge1 .5s ease both">★ ' + Math.round(g.rt) + '</span>'); } };
      { const gi = $('#gsq'); if (gi) gi.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' && gi.value.trim()) { try { sessionStorage.setItem('wt_sr_q', gi.value.trim()); } catch (x) {} leave(() => { location.href = location.origin + '/'; }); } }; }
      { const fb = $('#fvb'), dd0 = $('#dd'); if (fb && dd0) { const w2 = document.createElement('div'); w2.className = 'gact'; dd0.parentNode.insertBefore(w2, dd0); w2.appendChild(dd0); w2.appendChild(fb); } } setTimeout(() => fin(null), 9000);
      try { console.log('__WT_GI__' + JSON.stringify({ name: (d.title.replace(/\s*[\(\[]\s*(v|build|update|dlc)[^\)\]]*[\)\]]\s*$/i, '').trim() || d.title) })); } catch (e) { fin(null); } }
    const place = (b) => { if (b) { ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; } };
    const reveal = () => { const pn = sh.querySelector('.pn.on'); const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: pn, threshold: 0.05 }) : null; sh.querySelectorAll('.pn.on .rv:not(.in)').forEach((e, i) => { e.style.transitionDelay = Math.min(i, 5) * 70 + 'ms'; io ? io.observe(e) : e.classList.add('in'); }); };
    const order = panes.map((p) => p[0]); let curT = order[0];
    sh.querySelectorAll('.tb').forEach((b) => b.addEventListener('click', () => {
      const dirR = order.indexOf(b.dataset.t) > order.indexOf(curT); curT = b.dataset.t; sh.querySelectorAll('.tb').forEach((x) => x.classList.toggle('on', x === b)); sh.querySelectorAll('.pn').forEach((p) => { p.classList.remove('fr', 'fl'); const on = p.id === 'p-' + b.dataset.t; p.classList.toggle('on', on); if (on) { void p.offsetWidth; p.classList.add(dirR ? 'fr' : 'fl'); } }); place(b); reveal(); if (curT === 'c') wake();
    }));
    sh.querySelectorAll('#nv button').forEach((b) => { b.onclick = () => goTab(b.dataset.k); });
    hoverPill(sh);
    { const chk = () => { const g = $('.gal'); if (g && !g.querySelector('img')) { const l = g.previousElementSibling; if (l && l.classList.contains('lab')) l.remove(); g.remove(); } };
      sh.querySelectorAll('.gal img').forEach((im) => { const bad = () => { im.remove(); chk(); }; im.addEventListener('error', bad); im.addEventListener('load', () => { if (im.naturalWidth < 240) bad(); }); if (im.complete && im.naturalWidth && im.naturalWidth < 240) bad(); });
      setTimeout(() => { sh.querySelectorAll('.gal img').forEach((im) => { if (!im.naturalWidth) im.remove(); }); chk(); }, 7000); }
    const cv = $('#cv'), cim = cv.querySelector('img');
    const fit = () => { const r = Math.min(1.9, Math.max(.62, (cim.naturalWidth || 2) / (cim.naturalHeight || 3))); cv.style.aspectRatio = String(r); cv.style.width = 'min(100%, ' + (29 * r).toFixed(1) + 'vh)'; }; cim.complete ? fit() : cim.addEventListener('load', fit); fit();
    cv.addEventListener('mousemove', (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; cv.style.transition = 'transform .08s linear,box-shadow .5s'; cv.style.transform = 'perspective(900px) rotateY(' + ((x - .5) * 10) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg) scale(1.02)'; cv.style.setProperty('--mx', x * 100 + '%'); cv.style.setProperty('--my', y * 100 + '%'); });
    cv.addEventListener('mouseleave', () => { cv.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1),box-shadow .5s'; cv.style.transform = ''; });
    { const mo = $('#more'); if (mo) mo.onclick = () => { const m = document.createElement('div'); m.className = 'md'; m.innerHTML = '<div>' + d.info.map((b) => '<h3>' + esc(b.h) + '</h3>' + b.p.map((x) => '<p>' + esc(x) + '</p>').join('')).join('') + '</div>'; m.onclick = (e) => { if (e.target === m) m.remove(); }; sh.appendChild(m); }; }
    { const dd = $('#dd'); const artOut = () => { try { console.log('__WT_GA__' + JSON.stringify(window.__wtArt || {})); } catch (x) {} }; dd.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.ddm a')) artOut(); }, true); $('#dlb').addEventListener('click', (e) => { e.stopPropagation(); artOut(); const a = dd.querySelector('.ddm a.rec') || dd.querySelector('.ddm a'); if (a) a.click(); else dd.classList.toggle('open'); }); $('#dlc').addEventListener('click', (e) => { e.stopPropagation(); dd.classList.toggle('open'); }); sh.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('#dd')) dd.classList.remove('open'); if (!e.target.closest || (!e.target.closest('.fvm') && !e.target.closest('#fvb'))) { const m = sh.querySelector('.fvm:not(.bye)'); if (m) bye(m); } }); }
    { const KEY = 'wt_sr_fav_v1', HE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.500-4.600-9.600-9.300C.9 8.300 3 5 6.300 5c2 0 3.600 1.100 5.700 3.200C14.100 6.100 15.700 5 17.700 5 21 5 23.100 8.300 21.600 11.700 19.500 16.400 12 21 12 21z"/></svg>';
      const ld = () => { try { const z = JSON.parse(localStorage.getItem(KEY) || 'null'); if (z && z.i && Array.isArray(z.f)) return z; } catch (e) {} return { i: {}, f: [] }; };
      const href = location.origin + location.pathname, fb = $('#fvb');
      const paint = () => { const on = !!ld().i[href]; fb.classList.toggle('on', on); fb.innerHTML = HE + '<span>' + (on ? 'Guardado' : 'Guardar') + '</span>'; }; paint();
      fb.onclick = (e) => { e.stopPropagation(); const old = sh.querySelector('.fvm:not(.bye)'); if (old) { bye(old); return; } const V = ld(), have = V.i[href], r = fb.getBoundingClientRect(), m = document.createElement('div'); m.className = 'fvm';
        m.innerHTML = '<div class="fvh">Guardar en…</div><button data-f="">♥ &nbsp;Mi lista (sin carpeta)' + (have && !have.f ? '<b>✓</b>' : '') + '</button>' + V.f.map((f) => '<button data-f="' + esc(f.id) + '">' + esc(f.e) + ' &nbsp;' + esc(f.n) + (have && have.f === f.id ? '<b>✓</b>' : '') + '</button>').join('') + (have ? '<button class="rm">Quitar de Mi lista</button>' : '');
        sh.appendChild(m); m.style.top = (r.bottom + 8) + 'px'; m.style.left = Math.max(8, Math.min(r.right - 260, innerWidth - 268)) + 'px';
        m.onclick = (ev) => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const W = ld(); if (b.classList.contains('rm')) delete W.i[href]; else W.i[href] = { t: d.title, im: d.cover, f: b.dataset.f, ts: (W.i[href] || {}).ts || Date.now() }; try { localStorage.setItem(KEY, JSON.stringify(W)); } catch (x) {} bye(m); const had = fb.classList.contains('on'); paint(); if (!had && fb.classList.contains('on')) { fb.classList.add('pop'); setTimeout(() => fb.classList.remove('pop'), 500); } }; }; }
    { const SK = 'wt_sr_sa_v1', h0 = location.origin + location.pathname; let M = {}; try { M = JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) {}
      const hb = $('#hbg'), nm = d.title.replace(/\s*[\(\[].*$/, '').replace(/\s+(free download|v\d.*|build.*)$/i, '').trim();
      const apply = (app) => { if (!app) return; const B = 'https://cdn.cloudflare.steamstatic.com/steam/apps/' + app + '/'; const im = new Image(); im.onload = () => { hb.style.backgroundImage = 'url(\'' + im.src + '\')'; hb.classList.add('on'); }; im.src = B + 'library_hero.jpg'; const cm = new Image(); cm.onload = () => { if (cm.naturalWidth < 300) return; const ci = cv.querySelector('img'); if (ci && ci.src !== cm.src) { const nx = ci.cloneNode(); nx.src = cm.src; nx.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .45s ease'; ci.after(nx); requestAnimationFrame(() => requestAnimationFrame(() => { nx.style.opacity = 1; })); setTimeout(() => { ci.src = cm.src; nx.remove(); }, 520); } cv.style.setProperty('--cvimg', 'url(\'' + cm.src + '\')'); }; cm.src = B + 'library_600x900.jpg'; };
      if (M[h0]) apply(M[h0]); else if (M[h0] === undefined && nm) { try { console.log('__WT_SA__ ' + JSON.stringify({ id: h0, name: nm })); } catch (e) {} }
      window.__wtSA = (r) => { if (!r || !r.id) return; try { const z = JSON.parse(localStorage.getItem(SK) || '{}') || {}; z[r.id] = r.app || 0; localStorage.setItem(SK, JSON.stringify(z)); } catch (e) {} if (r.id === h0) apply(r.app); }; }
    { const pgE = $('.pg'), bE = $('.app > .bar'); pgE.addEventListener('scroll', () => bE.classList.toggle('sc', pgE.scrollTop > 330), { passive: true }); }
    const big = $('.big');
    big.addEventListener('mousemove', (e) => { const r = big.getBoundingClientRect(); big.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .04) + 'px,' + (-3 + (e.clientY - r.top - r.height / 2) * .12) + 'px)'; });
    big.addEventListener('mouseleave', () => { big.style.transform = ''; });
    big.addEventListener('mousedown', (e) => { const r = big.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, sp = document.createElement('span'); sp.className = 'rp'; sp.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'; big.appendChild(sp); setTimeout(() => sp.remove(), 800); });
    sh.addEventListener('click', (e) => { const im = e.target; if (im.matches && im.matches('.gal img')) { const gm = sh.querySelector('#gmi'); if (gm) { gm.src = im.src; sh.querySelectorAll('.gal img').forEach((x) => x.classList.toggle('on', x === im)); const n = [...sh.querySelectorAll('.gal img')].indexOf(im) + 1, c = sh.querySelector('#gcn'); if (c) c.textContent = n + ' / ' + sh.querySelectorAll('.gal img').length + ' · ⤢ ampliar'; return; } } if (im.matches && im.matches('#gmi')) { const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<img src="' + im.src + '" alt="">'; sh.appendChild(lb); const big2 = lb.firstChild, a = im.getBoundingClientRect(); requestAnimationFrame(() => { const b2 = big2.getBoundingClientRect(); if (big2.animate && b2.width) big2.animate([{ transform: 'translate(' + (a.left - b2.left) + 'px,' + (a.top - b2.top) + 'px) scale(' + (a.width / b2.width) + ')', borderRadius: '8px' }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' }); }); big2.style.animation = 'none'; lb.onclick = () => { lb.style.transition = 'opacity .25s'; lb.style.opacity = 0; setTimeout(() => lb.remove(), 260); }; } });
    { const st = document.createElement('style'); st.textContent = '.app{padding-left:var(--wt-side,0px)!important;box-sizing:border-box}'; sh.appendChild(st); }
    if (location.hash === '#wt-dl') setTimeout(() => { const dd = sh.querySelector('#dd'); if (dd) dd.classList.add('open'); }, 1600);
    document.documentElement.classList.add('wt-console-on'); document.body.appendChild(hostEl);
    requestAnimationFrame(() => { place($('.tb.on')); reveal(); });
    $('#back').onclick = () => leave(() => history.length > 1 ? history.back() : (location.href = '/'));
    /* el botón de atrás del mouse y Alt+Izquierda hacen lo mismo que Volver (con el cambio suave de WINTER) */
    window.addEventListener('mouseup', (e) => { if (e.button === 3) { e.preventDefault(); $('#back').click(); } }, true); window.addEventListener('keydown', (e) => { if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); $('#back').click(); } }, true);
    // comentarios: se usa el bloque real de la página; si el sitio los carga recién al verlos, se lo "despierta" y, si sigue vacío, se ofrece abrirlos en la página original
    let cmNode = null;
    const grab = () => { const c = document.querySelector('#comments, .comments-area, #disqus_thread, .wpd-comm, #wpdcom, [id*=comment]:not(script)'); if (c && !hostEl.contains(c)) { cmNode = c; c.setAttribute('slot', 'c'); hostEl.appendChild(c); return true; } return !!cmNode; };
    const count = () => { if (!cmNode) return 0; const n = cmNode.querySelectorAll('.comment, .wpd-comment, li.comment, article').length; const t = sh.querySelector('.tb[data-t=c]'); if (n) t.textContent = 'Comentarios (' + n + ')'; place(sh.querySelector('.tb.on')); return n || (cmNode.textContent || '').trim().length > 60 || cmNode.querySelector('iframe'); };
    let wk = 0;
    const wake = () => {
      if (wk > 2) return; wk++;
      try { window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('resize')); const btn = document.querySelector('.wpd-load-more-submit, #load-comments, .dsq-load-btn, [class*=load-comments], [id*=load-comments]'); if (btn) btn.click(); } catch (e) {}
      setTimeout(() => { if (count()) return; const box = $('.cm'); if (!box || box.querySelector('.fb')) return; const f = document.createElement('div'); f.className = 'fb'; f.innerHTML = '<div>' + (cmNode ? 'Los comentarios no se pudieron cargar.' : 'Este juego todavía no tiene comentarios.') + '</div>'; box.appendChild(f); }, 2800);
    };
    let tries = 0; const iv = setInterval(() => { grab(); count(); if (++tries > 30) clearInterval(iv); }, 600); grab();
    return hostEl;
  };

  // ---------- portada de SteamRIP: biblioteca con destacados, pestañas (lanzamientos / populares / actualizados / lista), búsqueda y vista cuadrícula o lista ----------
  const cardsFrom = (doc, base, mode) => {
    const abs = (u) => { try { return new URL(u, base).href; } catch (e) { return ''; } };
    const all = [...doc.querySelectorAll('a[href*="free-download"]')].filter((a) => !a.closest('nav, header, footer'));
    let scope = doc.body, found = false;
    if (mode === 'new') { const hd = [...doc.querySelectorAll('h1,h2,h3,h4,span,div,p')].find((e) => !e.children.length && /^\s*recently added\s*$/i.test(e.textContent)); if (hd) { let c = hd, n = 0; while (c.parentElement && n++ < 7 && c.querySelectorAll('a[href*="free-download"]').length < 6) c = c.parentElement; if (c.querySelectorAll('a[href*="free-download"]').length >= 6) { scope = c; found = true; } } }
    if (!found && mode !== 'all') { const cnt = new Map(); for (const a of all) { let p = a.parentElement, d = 0; while (p && p !== doc.body && d++ < 6) { cnt.set(p, (cnt.get(p) || 0) + 1); p = p.parentElement; } } let best = null, bc = 0; for (const [el, c] of cnt) if (c > bc || (c === bc && best && best.contains(el))) { best = el; bc = c; } if (best && bc >= 4) scope = best; }
    const out = [], seen = new Set();
    for (const a of scope.querySelectorAll('a[href*="free-download"]')) {
      const href = abs(a.getAttribute('href')); if (!href || seen.has(href) || a.closest('nav, header, footer')) continue;
      const box = a.closest('article, li, [class*=post], [class*=card], [class*=item]') || a.parentElement || a;
      const img = a.querySelector('img') || (box && box.querySelector('img'));
      let src = ''; if (img) src = img.getAttribute('data-lazy-src') || img.getAttribute('data-src') || (img.getAttribute('data-lazy-srcset') || img.getAttribute('srcset') || '').split(/\s+/)[0] || img.getAttribute('src') || '';
      if (/^data:image\/(gif|svg)/.test(src)) src = img.getAttribute('data-lazy-src') || img.getAttribute('data-src') || '';
      const raw = (a.getAttribute('title') || (img && img.getAttribute('alt')) || T(a) || T(box.querySelector && box.querySelector('h1,h2,h3,h4,h5')) || '').trim();
      const title = clean(raw); if (!title || title.length < 2) continue;
      const bm = /build\s*(\d{4,8})/i.exec(T(box) + ' ' + raw);
      seen.add(href); out.push({ href, title, img: src ? abs(src) : '', build: bm ? 'Build ' + bm[1] : '' });
    }
    return out;
  };
  const navLink = (re) => { const a = [...document.querySelectorAll('nav a[href], header a[href]')].find((x) => re.test(T(x)) && !/#$/.test(x.getAttribute('href') || '')); return a ? a.href : ''; };
  const nextOf = (doc, base) => { const na = doc.querySelector('a.next.page-numbers, a[rel=next], .pagination a.next, .nav-links a.next'); try { return na ? new URL(na.getAttribute('href'), base).href : ''; } catch (e) { return ''; } };
  const mountHome = (firstCards) => {
    const hostEl = document.createElement('div'); hostEl.id = 'wt-console'; hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:block';
    const sh = hostEl.attachShadow({ mode: 'open' });
    const tabs = TABS(); tabs.push({ k: 'gen', t: '', sub: '', url: '' });
    const ST = {}, nxt = (k, doc, url, pg) => { const n = nextOf(doc, url); if (n) return n; if (k === 'new') return location.origin + '/page/' + (pg + 1) + '/'; try { const u = new URL(url); u.hash = ''; u.search = ''; u.pathname = u.pathname.replace(/\/page\/\d+\/?$/, '/').replace(/\/?$/, '/') + 'page/' + (pg + 1) + '/'; return u.href; } catch (e) { return ''; } }; tabs.forEach((x) => { ST[x.k] = { items: x.k === 'new' ? firstCards : null, pg: x.k === 'new' ? 1 : 0, pages: {}, cur: 1, total: 0, psize: 0, next: x.k === 'new' ? nxt('new', document, location.href, (/\/page\/(\d+)/.exec(location.pathname) || [0, 1])[1] * 1) : '', busy: 0 }; });
    const PAGED = (k) => k === 'new' || k === 'top';
    const phOf = (doc, base) => { const m = {}; doc.querySelectorAll('a.page-numbers, .pagination a, .nav-links a, .wp-pagenavi a, [class*=pagina] a').forEach((a) => { const t = (a.textContent || '').trim(), n = /^\d{1,4}$/.test(t) ? +t : 0, h = a.getAttribute('href'); if (n && h && !m[n]) { try { m[n] = new URL(h, base).href; } catch (e) {} } }); return m; };
    const totalOf = (doc) => { let m = 0; doc.querySelectorAll('a.page-numbers, .pagination a, .nav-links a, .wp-pagenavi a').forEach((a) => { const t = parseInt((a.textContent || '').replace(/[^\d]/g, ''), 10); if (t > m && t < 5000) m = t; const h = /\/page\/(\d+)/.exec(a.getAttribute('href') || ''); if (h && +h[1] > m && +h[1] < 5000) m = +h[1]; }); return m; };
    let cur = 'hub', view = 'grid', q = '', shown = 0, pgN = 1; const PER = 14; const PAGE = 36;
    let LSV = {}; try { LSV = JSON.parse(localStorage.getItem('wt_sr_ver_v1') || '{}') || {}; } catch (e) {} let uf = 'all';
    const verRec = (c) => { const v = c.m && c.m.ver; if (!v) return LSV[c.href] || {}; let r = LSV[c.href]; if (!r) r = LSV[c.href] = { v }; else if (r.v !== v) r = LSV[c.href] = { p: r.v, v }; return r; };
    const pz = (c, i) => { const m = c.m, r = verRec(c), nv = !!(m && r.p), pill = m && m.ver ? '<span class="pv">' + (nv ? '<u>' + esc(r.p) + '</u><i>→</i>' : '') + '<em>' + esc(m.ver) + '</em></span>' : '', big = i < 2 && uf === 'all' && !q;
      return '<a class="up2 pz rv' + (big ? ' big' : '') + '" data-i="' + i + '" href="' + esc(c.href) + '" style="--i:' + (i % 10) + '">' + fvBtn(c) + '<span class="ucv">' + (c.img ? '<img loading="lazy" src="' + esc(c.img) + '" alt="">' : '<b class="ph">' + esc(c.title.charAt(0)) + '</b>') + '<span class="tg">' + (nv ? 'Nueva versión' : 'Actualizado') + '</span><span class="sh"></span><span class="pin"><b class="ut">' + esc(c.title) + '</b>' + pill + '</span><span class="ov"><span class="od">' + (m && m.desc ? esc(m.desc) : 'Versión más reciente disponible en el Catálogo.') + '</span><span class="ugo">Ver juego<i>›</i></span></span></span><span class="pft"><span>' + (m && m.date ? esc(m.date) : '') + '</span>' + (FV.i[c.href] ? '<span class="lib">En tu lista</span>' : '') + '</span></a>'; };
    const row = (c, i, al) => { if (!al) return pz(c, i); const m = c.m, ch = m ? [m.ver ? '<span class="v">' + esc(m.ver) + '</span>' : '', m.size ? '<span>' + esc(m.size) + '</span>' : '', ...(m.cats || []).map((x) => '<span>' + esc(x) + '</span>')].join('') : '<span class="uw" style="width:70px"></span><span class="uw" style="width:56px"></span>';
      return '<a class="up2 rv" data-i="' + i + '" href="' + esc(c.href) + '" style="--i:' + (i % 10) + '">' + fvBtn(c) + (c.img ? '<span class="ubg" style="background-image:url(\'' + esc(c.img) + '\')"></span>' : '') + '<span class="un">' + String(i + 1).padStart(al ? 3 : 2, '0') + '</span><span class="ucv">' + (c.img ? '<img loading="lazy" src="' + esc(c.img) + '" alt="">' : '<b class="ph">' + esc(c.title.charAt(0)) + '</b>') + '</span><span class="ub"><span class="uk"><i class="dot"></i>' + (al ? 'Disponible' : 'Actualizado') + (m && m.date ? '<em>· ' + esc(m.date) + '</em>' : '') + '</span><b class="ut">' + esc(c.title) + '</b><span class="uc">' + ch + '</span>' + (m ? (m.desc ? '<span class="ud2">' + esc(m.desc) + '</span>' : '') : '<span class="uw" style="width:92%"></span><span class="uw" style="width:68%"></span>') + '<span class="uf"><small>' + (al ? 'Descarga directa' : m && m.ver ? 'Nueva versión disponible' : 'Versión más reciente') + '</small><span class="ugo">Ver juego<i>›</i></span></span></span></a>'; };
    const lrow = (c, i) => { const m = c.m, ch = m ? [m.ver ? '<span class="v">' + esc(m.ver) + '</span>' : '', m.size ? '<span>' + esc(m.size) + '</span>' : '', ...(m.cats || []).map((x) => '<span>' + esc(x) + '</span>')].join('') : '<span class="uw" style="width:64px"></span><span class="uw" style="width:50px"></span>';
      return '<a class="alr rv" data-i="' + i + '" href="' + esc(c.href) + '" style="--i:' + (i % 14) + '">' + fvBtn(c) + (c.img ? '<span class="abg" style="background-image:url(\'' + esc(c.img) + '\')"></span>' : '') + '<span class="aw">' + esc(c.title.trim().charAt(0).toUpperCase()) + '</span><span class="an">' + String(i + 1).padStart(3, '0') + '</span><span class="acv">' + (c.img ? '<img loading="lazy" src="' + esc(c.img) + '" alt="">' : '<b class="ph">' + esc(c.title.charAt(0)) + '</b>') + '</span><span class="ab2"><b class="at">' + esc(c.title) + '</b><span class="cp">' + ch + (m && m.date ? '<em>' + esc(m.date) + '</em>' : '') + '</span>' + (m && m.desc ? '<span class="ax"><span>' + esc(m.desc) + '</span></span>' : '') + '</span><span class="ago">Ver juego<i>›</i></span></a>'; };
    /* paginador de tamaño fijo: anterior · página actual · siguiente (el total no se conoce hasta cargar todo, por eso no se listan casillas) */
    const pager = (pages, pg) => { if (pages < 2) return ''; const ar = (n, off, d, t) => '<button class="pb nv2" data-p="' + n + '"' + (off ? ' disabled' : '') + ' aria-label="' + t + '" title="' + t + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg></button>'; return '<div class="pgs">' + ar(pg - 1, pg < 2, 'M15 5l-7 7 7 7', 'Página anterior') + '<span class="pb on">' + pg + '</span>' + ar(pg + 1, pg >= pages, 'M9 5l7 7-7 7', 'Página siguiente') + '</div>'; };
    /* "Ya lo tenés": el juego ya está en la Biblioteca de WINTER (lista de nombres que pasa el launcher) */
    const ownN = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[™®©]/g, '').replace(/\b(edition|deluxe|ultimate|goty|definitive|complete|remastered|enhanced|director'?s cut|game of the year)\b/g, '').replace(/[^a-z0-9]+/g, '');
    const OWN = new Set((window.__wtOwn || []).map(ownN).filter((x) => x.length > 2));
    const ownTag = (c) => OWN.size && OWN.has(ownN(shortT(clean(c.title)))) ? '<span class="own">Ya lo tenés</span>' : '';
    const card = (c, i) => '<a class="cd rv" href="' + esc(c.href) + '" style="--i:' + (i % 12) + '">' + fvBtn(c) + '<span class="cx">' + ((cur === 'new' && (ST.new.cur || 1) === 1 && i < 6 && !q.trim()) || (cur === 'hub' && c.__hn) ? '<span class="nb"><svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/></svg>NUEVO</span>' : '') + '<span class="dlb"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg></span></span><span class="im">' + ownTag(c) + (c.img ? '<img loading="lazy" decoding="async" src="' + esc(c.img) + '" alt="">' : '<b class="ph">' + esc(c.title.charAt(0)) + '</b>') + '<i class="gl"></i></span>' + (cur === 'top' || (cur === 'hub' && c.__hr) ? (() => { const rk = cur === 'top' && !q ? vpFlat('top').indexOf(c) + 1 : (ST.top.items || []).indexOf(c) + 1 + (ST.top.cur - 1) * (ST.top.psize || (ST.top.items || []).length); return rk ? '<em class="rk r' + Math.min(rk, 4) + '">' + rk + '</em>' : ''; })() : '') + '<span class="nm"><b>' + esc(shortT(c.title)) + '</b><span class="mi"><svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M3 5.5l7-1v7H3zM11 4.4l10-1.4v8.500H11zM3 12.500h7v7l-7-1zM11 12.500h10V21l-10-1.400z"/></svg>PC<i></i><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5"/></svg><em class="dd">Descarga directa</em></span></span></a>';
    sh.innerHTML = `<style>
      :host{all:initial}*{box-sizing:border-box}
      ${AMBCSS}
      @keyframes fi{from{opacity:0}}@keyframes up{from{opacity:0;transform:translateY(22px)}}@keyframes wd{from{opacity:0;transform:translateY(.7em);filter:blur(10px)}}@keyframes shm{from{background-position:200% 0}to{background-position:-200% 0}}@keyframes kb{from{transform:scale(1.04)}to{transform:scale(1.16) translate(-1.5%,-1%)}}@keyframes pg{from{width:0}to{width:100%}}@keyframes swp{0%,100%{background-position:0 0;opacity:.35}50%{background-position:100% 0;opacity:1}}@keyframes lgp{0%,100%{opacity:.55;transform:scale(.85)}50%{opacity:1;transform:scale(1.15)}}@keyframes xl{from{opacity:0;transform:translateX(46px);filter:blur(7px)}}@keyframes xr{from{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes ol{to{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes or{to{opacity:0;transform:translateX(46px);filter:blur(7px)}}
      .gr.ol{animation:ol .22s cubic-bezier(.4,0,1,1) forwards}.gr.or{animation:or .22s cubic-bezier(.4,0,1,1) forwards}.gr.xl{animation:xl .6s cubic-bezier(.22,1,.36,1)}.gr.xr{animation:xr .6s cubic-bezier(.22,1,.36,1)}#hero{transition:opacity .25s,transform .45s cubic-bezier(.22,1,.36,1)}#hero.o{opacity:0;transform:translateY(10px) scale(.985)}
      @keyframes bdr{to{transform:rotate(360deg)}}@keyframes flt{50%{transform:translateY(-10px) rotate(3deg)}}@keyframes pop{from{opacity:0;transform:translateY(14px) scale(.9)}}
      .w{position:absolute;inset:0;overflow:auto;z-index:1;color:#ececf3;font:15px/1.55 "Segoe UI",system-ui,sans-serif;scroll-behavior:smooth;animation:fi .7s cubic-bezier(.22,1,.36,1) backwards}
      .w::-webkit-scrollbar{width:10px}.w::-webkit-scrollbar-thumb{background:#2a2a34;border-radius:10px}
      .bar{position:sticky;top:10px;z-index:8;display:flex;align-items:center;justify-content:space-between;gap:18px;margin:12px auto 0;max-width:1240px;padding:10px 14px 10px 20px;border-radius:22px;background:linear-gradient(180deg,rgba(22,22,32,.78),rgba(12,12,20,.7));border:1px solid rgba(255,255,255,.09);box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(18px)}
      .bar:after{content:'';position:absolute;left:14%;right:14%;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);background-size:200% 100%;animation:swp 7s ease-in-out infinite;pointer-events:none}
      .lg:before{content:'';display:inline-block;width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 14px #fff;margin-right:12px;vertical-align:1px;animation:lgp 2.6s ease-in-out infinite}
      .lg{font:800 15px "Segoe UI",system-ui;letter-spacing:.28em;color:#fff;animation:up .7s backwards}
      .tb{position:relative;display:flex;gap:4px;padding:5px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);animation:up .7s .08s backwards}
      .tb button{position:relative;z-index:1;font:600 13.5px "Segoe UI",system-ui;color:#a6a7b8;background:none;border:0;border-radius:99px;padding:9px 18px;cursor:pointer;transition:color .3s}.tb button:hover{color:#fff}.tb button.on{color:#0b0b13}
      .pill{position:absolute;top:5px;bottom:5px;left:0;width:0;border-radius:99px;background:#f4f4f8;box-shadow:0 6px 24px rgba(255,255,255,.22);transition:left .6s cubic-bezier(.34,1.35,.64,1),width .6s cubic-bezier(.34,1.35,.64,1)}
      .ob{font:600 12.5px "Segoe UI",system-ui;color:#c9cad6;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:99px;padding:8px 15px;cursor:pointer;transition:background .3s,color .3s,transform .4s cubic-bezier(.22,1,.36,1)}.ob:hover{background:rgba(255,255,255,.16);color:#fff;transform:translateY(-1px)}
      .sp{position:fixed;left:0;top:0;height:3px;width:0;z-index:20;background:linear-gradient(90deg,#fff,#9a9ab0);box-shadow:0 0 12px rgba(255,255,255,.6);transition:width .15s}
      .hero:before{content:'';position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(420px 260px at var(--hx,70%) var(--hy,30%),rgba(255,255,255,.12),transparent 70%);opacity:0;transition:opacity .5s}.hero:hover:before{opacity:1}
      .sl.on .ps{animation:psf 7s ease-in-out 1.4s infinite}@keyframes psf{0%,100%{transform:translateY(-50%) rotate(3deg)}50%{transform:translateY(calc(-50% - 10px)) rotate(2deg)}}
      .cd .im{isolation:isolate;will-change:transform}.cd:active .im{transform:scale(.97)!important}
      .cd .im:before{content:'';position:absolute;inset:-60%;z-index:1;background:conic-gradient(from 0deg,transparent 0 70%,rgba(255,255,255,.55) 85%,transparent 100%);opacity:0;transition:opacity .4s;animation:bdr 3.2s linear infinite}.cd:hover .im:before{opacity:1}.cd .im img{position:relative;z-index:1;clip-path:inset(1.5px round 17px)}
      .gr.list .cd .im:before{display:none}
      .up{position:fixed;right:30px;bottom:30px;z-index:9;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(20,20,28,.85);backdrop-filter:blur(10px);color:#fff;font-size:18px;cursor:pointer;opacity:0;transform:translateY(20px) scale(.8);pointer-events:none;transition:opacity .4s,transform .5s cubic-bezier(.34,1.4,.64,1),background .3s,color .3s}.up.on{opacity:1;transform:none;pointer-events:auto}.up:hover{background:#f4f4f8;color:#0b0b13}
      .sr{display:block}.kb{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:11px;color:#8e90a0;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:1px 7px;pointer-events:none}.sr input:focus~.kb{opacity:0}
      .sl h2 span{display:inline-block;opacity:0;transform:translateY(.5em);filter:blur(8px);transition:opacity .7s,transform .8s cubic-bezier(.22,1,.36,1),filter .7s;transition-delay:calc(var(--c)*28ms + .25s)}.sl.on h2 span{opacity:1;transform:none;filter:none}
      .w{overflow-x:hidden!important}
      ${BAR2}
      ${TBWCSS}
      ${FGB}
      .tb:active,.ob:active,.vw button:active{transform:scale(.94)}
      .gr.al{grid-template-columns:1fr;gap:12px;max-width:1000px}
      .azb{display:none;flex-wrap:nowrap;justify-content:space-between;gap:2px;max-width:1000px;margin:18px auto 0;padding:8px;border-radius:20px;background:rgba(16,16,26,.7);border:1px solid rgba(255,255,255,.09);backdrop-filter:blur(16px);position:sticky;top:78px;z-index:6;box-shadow:0 16px 40px rgba(0,0,0,.4)}
      .azb button{min-width:0;flex:1;height:32px;padding:0;border-radius:10px;border:0;background:none;color:#aeb0c0;font:700 13px "Segoe UI",system-ui;cursor:pointer;transition:background .3s,color .3s,transform .4s cubic-bezier(.34,1.5,.64,1)}.azb button:hover:not(:disabled){background:rgba(255,255,255,.14);color:#fff;transform:translateY(-2px) scale(1.12)}.azb button.on{background:#f4f4f8;color:#0b0b13;box-shadow:0 6px 18px rgba(255,255,255,.25)}.azb button:disabled{opacity:.22;cursor:default}
      .alr .abg{position:absolute;inset:-40px;background:center/cover;filter:blur(46px) saturate(1.6) brightness(.5);opacity:.18;transition:opacity .6s,transform 1.2s cubic-bezier(.22,1,.36,1)}.alr:hover .abg{opacity:.55;transform:scale(1.12)}
      .alr .aw{position:absolute;right:190px;top:50%;transform:translateY(-50%);font:900 96px/1 "Segoe UI",system-ui;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.07);pointer-events:none;transition:-webkit-text-stroke-color .4s,transform .7s cubic-bezier(.22,1,.36,1)}.alr:hover .aw{-webkit-text-stroke-color:rgba(255,255,255,.22);transform:translateY(-50%) scale(1.08)}
      .alr>*{z-index:1}.alr .aw,.alr .abg{z-index:0}
      .ax{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.22,1,.36,1)}.ax>span{overflow:hidden;min-height:0;font-size:13px;line-height:1.5;color:#aeb0c0;opacity:0;transition:opacity .5s}.alr:hover .ax{grid-template-rows:1fr}.alr:hover .ax>span{opacity:1}
      .gr.al{perspective:1200px}
      .alr{position:relative;overflow:hidden;display:grid;grid-template-columns:54px 72px minmax(0,1fr) auto;align-items:center;gap:20px;padding:12px 24px 12px 8px;border-radius:22px;text-decoration:none;color:#ececf3;background:#11111a;border:1px solid rgba(255,255,255,.08);transition:transform .55s cubic-bezier(.34,1.3,.64,1),background .35s,border-color .35s,box-shadow .45s}
      .alr:hover{transform:translateX(8px);background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);box-shadow:0 18px 44px rgba(0,0,0,.45)}.alr:active{transform:translateX(8px) scale(.985)}
      .alr:before{content:'';position:absolute;left:0;top:18%;bottom:18%;width:3px;border-radius:3px;background:#fff;box-shadow:0 0 14px rgba(255,255,255,.7);transform:scaleY(0);transition:transform .5s cubic-bezier(.34,1.4,.64,1)}.alr:hover:before{transform:none}
      .alr .an{justify-self:center;font:800 13px "Segoe UI",system-ui;letter-spacing:.08em;color:#6f7183;transition:color .3s}.alr:hover .an{color:#fff}
      .acv{position:relative;display:block;width:72px;aspect-ratio:2/3;border-radius:11px;overflow:hidden;background:#14141c;box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.12);transition:transform .55s cubic-bezier(.34,1.3,.64,1)}.alr:hover .acv{transform:rotate(-3deg) scale(1.07)}.acv img{width:100%;height:100%;object-fit:cover;display:block}.acv .ph{font-size:24px}
      .ab{display:grid;gap:7px;min-width:0}.at{font-size:17px;line-height:1.2;letter-spacing:-.2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .ac{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.ac span{font-size:11.5px;font-weight:600;padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.08);color:#d2d3df}.cp span.v{background:#f4f4f8;color:#0b0b13;border-color:transparent}.ac em{font-style:normal;font-size:11.5px;color:#8e90a0;margin-left:4px}
      .ago{display:flex;align-items:center;gap:10px;font:700 13px "Segoe UI",system-ui;color:#c9cad6;opacity:.55;transform:translateX(-6px);transition:opacity .4s,transform .5s cubic-bezier(.22,1,.36,1)}.alr:hover .ago{opacity:1;transform:none}.ago i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.1);font-style:normal;font-size:18px;line-height:1;transition:background .3s,color .3s,transform .5s cubic-bezier(.34,1.5,.64,1)}.alr:hover .ago i{background:#f4f4f8;color:#0b0b13;transform:translateX(3px)}
      .pgs{display:flex;align-items:center;gap:6px;padding:6px;border-radius:99px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}
      .ft .pgs .pb{min-width:40px;height:40px;padding:0 12px;border-radius:99px;background:none;color:#b6b8c8;font:700 14px "Segoe UI",system-ui;border:0;box-shadow:none;cursor:pointer;transition:background .3s,color .3s,transform .4s cubic-bezier(.34,1.4,.64,1)}.ft .pgs .pb:after{display:none}.ft .pgs .pb:hover:not(:disabled){background:rgba(255,255,255,.12);color:#fff;transform:translateY(-2px)}.ft .pgs .pb.on{background:#f4f4f8;color:#0b0b13;box-shadow:0 6px 20px rgba(255,255,255,.22)}.ft .pgs .pb:disabled{opacity:.3;cursor:default}.pe{color:#6f7183;padding:0 4px}
      .gr.ud{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;max-width:1240px}
      .up2{position:relative;overflow:hidden;display:grid;grid-template-columns:118px minmax(0,1fr);gap:22px;padding:18px;border-radius:26px;text-decoration:none;color:#ececf3;background:#10101a;border:1px solid rgba(255,255,255,.09);box-shadow:0 20px 50px rgba(0,0,0,.4);transition:transform .6s cubic-bezier(.34,1.3,.64,1),border-color .4s,box-shadow .5s;min-height:210px}
      .up2 .ubg{position:absolute;inset:-50px;background:center/cover;filter:blur(50px) saturate(1.6) brightness(.5);opacity:.42;transition:opacity .6s,transform 1.4s cubic-bezier(.22,1,.36,1)}.up2:hover .ubg{opacity:.7;transform:scale(1.15)}
      .up2:after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,rgba(10,10,16,.55),rgba(10,10,16,.1) 60%,transparent);pointer-events:none}
      .up2:hover{transform:translateY(-6px);border-color:rgba(255,255,255,.24);box-shadow:0 30px 70px rgba(0,0,0,.55)}.up2:active{transform:translateY(-3px) scale(.99)}
      .up2>*{position:relative;z-index:1}
      .up2 .un{position:absolute;right:16px;top:-10px;z-index:1;font:900 92px/1 "Segoe UI",system-ui;letter-spacing:-4px;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.12);pointer-events:none;transition:-webkit-text-stroke-color .4s,transform .7s cubic-bezier(.22,1,.36,1)}.up2:hover .un{-webkit-text-stroke-color:rgba(255,255,255,.3);transform:translateY(6px) scale(1.04)}
      .ucv{align-self:start;display:block;width:118px;aspect-ratio:2/3;border-radius:16px;overflow:hidden;background:#14141c;box-shadow:0 18px 40px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.14);transition:transform .7s cubic-bezier(.34,1.3,.64,1)}.up2:hover .ucv{transform:rotate(-3deg) scale(1.05)}.ucv img{width:100%;height:100%;object-fit:cover;display:block}
      .ub{display:flex;flex-direction:column;gap:9px;min-width:0}
      .uk{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:#b6b8c8}.uk .dot{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:lgp 2.6s ease-in-out infinite}.uk em{font-style:normal;letter-spacing:.04em;text-transform:none;font-weight:600;color:#8e90a0;margin-left:2px}
      .ut{margin:0;font-size:21px;line-height:1.2;letter-spacing:-.4px;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 2px 18px rgba(0,0,0,.6);padding-right:60px}
      .uc{display:flex;flex-wrap:wrap;gap:7px}.uc span{font-size:12px;font-weight:600;padding:4px 11px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.09);color:#dcdde8}.uc span.v{background:#f4f4f8;color:#0b0b13;border-color:transparent}
      .ud2{margin:0;color:#aeb0c0;font-size:13.5px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
      .uf{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:4px}.uf small{color:#8e90a0;font-size:12px}
      .ugo{display:inline-flex;align-items:center;gap:10px;height:38px;padding:0 8px 0 16px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);font:700 13px "Segoe UI",system-ui;transition:background .35s,color .35s}.ugo i{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.14);font-style:normal;font-size:16px;line-height:1;transition:background .35s,transform .5s cubic-bezier(.34,1.5,.64,1)}.up2:hover .ugo{background:#f4f4f8;color:#0b0b13}.up2:hover .ugo i{background:#0b0b13;color:#fff;transform:translateX(3px)}
      .sk2{height:210px;border-radius:26px;background:linear-gradient(100deg,#12121a 30%,#1c1c27 50%,#12121a 70%) 0 0/250% 100%;animation:shm 1.5s linear infinite}
      .uw{display:inline-block;height:11px;border-radius:6px;background:linear-gradient(100deg,rgba(255,255,255,.06) 30%,rgba(255,255,255,.14) 50%,rgba(255,255,255,.06) 70%) 0 0/250% 100%;animation:shm 1.4s linear infinite}
      .up2:before{display:none;content:'';position:absolute;top:0;bottom:0;width:26%;left:-40%;z-index:2;background:linear-gradient(100deg,transparent,rgba(255,255,255,.09),transparent);transform:skewX(-16deg);transition:left 1.1s cubic-bezier(.22,1,.36,1);pointer-events:none}.up2:hover:before{left:130%}

      .gr.pzg{grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:18px;max-width:1240px;grid-auto-flow:dense}@media (max-width:1100px){.gr.pzg{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}
      .pzf{grid-column:1/-1;display:flex;gap:8px;margin-bottom:4px}.pzf button{padding:8px 16px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:#bdbdd0;font:700 13px "Segoe UI",system-ui;cursor:pointer;transition:background .25s,color .25s}.pzf button b{margin-left:7px;opacity:.6}.pzf button:hover{background:rgba(255,255,255,.14)}.pzf button.on{background:#f4f4f8;color:#0b0b13}
      .up2.pz{display:flex;flex-direction:column;gap:8px;padding:0;min-height:0;overflow:visible;background:none;border:0;box-shadow:none;border-radius:0}.up2.pz:before,.up2.pz:after{display:none}.up2.pz:hover{transform:none;box-shadow:none;border:0}.up2.pz.big{grid-column:span 2;grid-row:span 2}
      .pz .ucv{position:relative;align-self:stretch;width:auto;aspect-ratio:2/3;border-radius:18px;overflow:hidden;border:1px solid rgba(255,255,255,.1);box-shadow:0 16px 36px rgba(0,0,0,.5);transition:transform .5s cubic-bezier(.34,1.3,.64,1),border-color .3s}.pz:hover .ucv{transform:translateY(-6px);border-color:rgba(255,255,255,.3)}.pz .ucv img{width:100%;height:100%;object-fit:cover;display:block}
      .pz.big .ucv{aspect-ratio:auto;flex:1;min-height:0}.pz.big .ucv img{position:absolute;inset:0}
      .pz .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 28%,transparent 48%,rgba(7,7,13,.96));pointer-events:none}
      .pz .tg{position:absolute;left:10px;top:10px;z-index:2;padding:4px 9px;border-radius:99px;background:rgba(220,38,74,.92);font:800 9.5px "Segoe UI",system-ui;letter-spacing:.8px;text-transform:uppercase;color:#fff}
      .pz .pin{position:absolute;left:12px;right:12px;bottom:12px;z-index:2;display:flex;flex-direction:column;gap:6px;transition:opacity .3s}.pz.big .pin{left:20px;right:20px;bottom:20px;gap:10px}.pz .pin .ut{font:700 14px/1.15 "Segoe UI",system-ui;color:#fff}.pz.big .pin .ut{font-size:24px}
      .pz .pv{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.12);backdrop-filter:blur(8px);font:700 11px "Segoe UI",system-ui}.pz .pv u{color:#aaa;opacity:.85}.pz .pv i{color:#ff6b88;font-style:normal}.pz .pv em{font-style:normal;color:#fff}
      .pz .ov{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:14px;text-align:center;background:rgba(7,7,13,.78);backdrop-filter:blur(6px);opacity:0;transition:opacity .35s;pointer-events:none}.pz:hover .ov{opacity:1}.pz:hover .pin{opacity:0}
      .pz .od{color:#d6d6e4;font:13px/1.35 "Segoe UI",system-ui;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.pz .ugo{background:#f4f4f8;color:#0b0b13;border:0;height:34px;padding:0 8px 0 16px}.pz .ugo i{background:#0b0b13;color:#fff}
      .pz .pft{display:flex;justify-content:space-between;color:#8d8da3;font:12px "Segoe UI",system-ui;padding:0 4px;min-height:16px}.pz .lib{color:#ff8aa0;font-weight:700}
      .up2.pz .fv{right:10px;top:8px;bottom:auto;z-index:6}
      @media (max-width:1100px){.gr.ud:not(.pzg){grid-template-columns:1fr}}
      .rk{position:absolute;z-index:4;left:10px;top:10px;min-width:34px;height:34px;padding:0 9px;display:grid;place-items:center;border-radius:12px;font:800 15px "Segoe UI",system-ui;font-style:normal;background:rgba(8,8,14,.8);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(0,0,0,.5)}
      .rk.r1{background:linear-gradient(135deg,#fff3c4,#e0a93b);color:#2a1d00;border-color:rgba(255,230,150,.9);box-shadow:0 0 22px rgba(255,200,80,.55)}.rk.r2{background:linear-gradient(135deg,#f4f6fa,#a9b0bd);color:#16181d;border-color:rgba(255,255,255,.8);box-shadow:0 0 18px rgba(200,210,230,.4)}.rk.r3{background:linear-gradient(135deg,#f0c9a4,#b0703a);color:#2a1604;border-color:rgba(240,190,140,.8);box-shadow:0 0 18px rgba(200,130,70,.4)}
      .gr.list .cd .rk{position:static;grid-column:2;grid-row:1;justify-self:start;margin-bottom:2px;height:26px;min-width:30px;font-size:13px;border-radius:9px}
      .cd:hover .rk{transform:translateY(-2px) scale(1.06)}.rk{transition:transform .4s cubic-bezier(.34,1.4,.64,1)}
      .hero:after{content:'';position:absolute;inset:-50%;z-index:1;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.35) 0 1px,transparent 1.5px) 0 0/46px 46px,radial-gradient(circle,rgba(255,255,255,.2) 0 1px,transparent 1.5px) 23px 23px/46px 46px;opacity:.35;-webkit-mask-image:radial-gradient(60% 60% at 70% 40%,#000,transparent);mask-image:radial-gradient(60% 60% at 70% 40%,#000,transparent);animation:dots 40s linear infinite}@keyframes dots{to{transform:translate(46px,46px)}}
      .sl .tx:before{content:'';display:block;width:46px;height:3px;border-radius:3px;background:#fff;box-shadow:0 0 16px rgba(255,255,255,.7);transform:scaleX(0);transform-origin:left;transition:transform .9s .1s cubic-bezier(.22,1,.36,1)}.sl.on .tx:before{transform:none}
      .tl h1{position:relative;width:fit-content;margin-bottom:10px!important}.tl h1:after{content:'';position:absolute;left:0;bottom:-6px;height:2px;width:100%;border-radius:2px;background:linear-gradient(90deg,#fff,transparent);transform-origin:left;animation:ul .9s .25s cubic-bezier(.22,1,.36,1) backwards}@keyframes ul{from{transform:scaleX(0)}}
      .cd .nm b{background:linear-gradient(#fff,#fff) 0 100%/0 2px no-repeat;transition:background-size .5s cubic-bezier(.22,1,.36,1);padding-bottom:2px}.cd:hover .nm b{background-size:100% 2px}
      .cd .im .gl:after{display:none;content:'';position:absolute;top:-20%;bottom:-20%;width:34%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-16deg);transition:left .9s cubic-bezier(.22,1,.36,1)}.cd:hover .im .gl:after{left:130%}
      .vw button.on{box-shadow:0 4px 16px rgba(255,255,255,.2)}
      .sr input{box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.sr input:focus{box-shadow:0 0 0 4px rgba(255,255,255,.07)}
      .ft button{position:relative;overflow:hidden}.ft button:after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.7),transparent);transform:skewX(-18deg)}.ft button:hover:after{left:130%;transition:left .8s cubic-bezier(.22,1,.36,1)}
      .hero{position:relative;max-width:1240px;margin:16px auto 0;height:330px;border-radius:28px;overflow:hidden;background:#0f0f16;box-shadow:0 30px 70px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08);animation:up .9s .1s cubic-bezier(.22,1,.36,1) backwards}
      .sl{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 1s cubic-bezier(.22,1,.36,1),visibility 0s 1s}.sl.on{opacity:1;visibility:visible;transition:opacity 1s cubic-bezier(.22,1,.36,1)}
      .sl .bgi{position:absolute;inset:-30px;background:center/cover;filter:blur(30px) brightness(.5) saturate(1.5);transform:scale(1.1)}.sl.on .bgi{animation:kb 9s linear forwards}
      .sl .sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,6,10,.94),rgba(6,6,10,.55) 55%,rgba(6,6,10,.1)),linear-gradient(0deg,rgba(6,6,10,.65),transparent 50%)}
      .sl .tx{position:absolute;left:44px;top:50%;transform:translateY(-50%);width:min(560px,56%);display:grid;gap:13px}
      .sl .tx>*{opacity:0;transform:translateY(18px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1)}.sl.on .tx>*{opacity:1;transform:none}.sl.on .tx>:nth-child(1){transition-delay:.15s}.sl.on .tx>:nth-child(2){transition-delay:.25s}.sl.on .tx>:nth-child(3){transition-delay:.35s}.sl.on .tx>:nth-child(4){transition-delay:.45s}
      .sl small.k{font-size:11.5px;letter-spacing:.22em;text-transform:uppercase;color:#b4b6c4;font-weight:700}.sl h2{margin:0;font-size:40px;line-height:1.14;padding-bottom:.1em;letter-spacing:-1px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 4px 30px rgba(0,0,0,.6)}
      .sl .chp em{font-style:normal;font-size:12.5px;padding:5px 13px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.08);margin-right:8px}
      .sl .go{width:fit-content;display:inline-flex;align-items:center;gap:10px;height:46px;padding:0 24px;border-radius:14px;background:#f4f4f8;color:#0b0b13;font:700 14.5px "Segoe UI",system-ui;text-decoration:none;box-shadow:0 12px 34px rgba(255,255,255,.14);transition:transform .45s cubic-bezier(.34,1.4,.64,1),box-shadow .4s}.sl .go:hover{transform:translateY(-3px);box-shadow:0 18px 44px rgba(255,255,255,.22)}
      .sl .ps{position:absolute;right:60px;top:50%;width:190px;aspect-ratio:2/3;border-radius:18px;overflow:hidden;transform:translateY(-50%) rotate(3deg) scale(.92);opacity:0;box-shadow:0 30px 60px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.14);transition:opacity .9s .2s,transform 1.1s .2s cubic-bezier(.34,1.3,.64,1)}.sl.on .ps{opacity:1;transform:translateY(-50%) rotate(3deg)}.ps img{width:100%;height:100%;object-fit:cover;display:block}
      .dots{position:absolute;left:44px;bottom:20px;display:flex;gap:8px;z-index:2}.dots button{position:relative;width:9px;height:9px;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.28);cursor:pointer;overflow:hidden;transition:width .55s cubic-bezier(.22,1,.36,1),background .3s}.dots button.on{width:38px;background:rgba(255,255,255,.3)}.dots button.on:after{content:'';position:absolute;inset:0;background:#fff;border-radius:99px;animation:pg 6.5s linear forwards}
      .tl{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;max-width:1240px;margin:26px auto 0;padding:0 6px}.tl h1{margin:0;font-size:30px;letter-spacing:-.8px;line-height:1.1}.tl p{margin:4px 0 0;color:#8e90a0;font-size:13.5px}
      .ct{display:flex;gap:10px;align-items:center}
      .sr{position:relative}.sr input{width:260px;height:42px;border-radius:99px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#fff;font:500 14px "Segoe UI",system-ui;padding:0 16px 0 40px;outline:none;transition:width .5s cubic-bezier(.22,1,.36,1),border-color .3s,background .3s}.sr input:focus{width:340px;border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.09)}.sr:before{content:'⌕';position:absolute;left:15px;top:50%;transform:translateY(-52%);font-size:19px;color:#8e90a0}
      .vw{display:flex;padding:4px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09)}.vw button{font:600 12.5px "Segoe UI",system-ui;color:#9d9eb0;background:none;border:0;border-radius:99px;padding:8px 14px;cursor:pointer;transition:background .3s,color .3s}.vw button.on{background:#f4f4f8;color:#0b0b13}
      .gr{max-width:1240px;margin:16px auto 0;padding:0 6px 100px;display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:20px}
      .gr.list{grid-template-columns:1fr;gap:10px;max-width:980px}
      .rv{opacity:0;transform:translateY(26px) scale(.97);filter:blur(5px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1),filter .8s cubic-bezier(.22,1,.36,1)}.rv.in{opacity:1;transform:none;filter:none}
      .cd{position:relative;display:block;color:#ececf3;text-decoration:none;perspective:700px}
      .cd .cx{position:absolute;z-index:5;top:10px;right:10px;display:flex;gap:6px;align-items:center;pointer-events:none}
      .cd .own{display:inline-flex;align-items:center;font:700 9.5px "Segoe UI",system-ui,sans-serif;letter-spacing:.03em;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.92);color:#111;box-shadow:0 4px 12px rgba(0,0,0,.35)}
      .cd .nb{display:inline-flex;align-items:center;gap:5px;font:800 9.5px "Segoe UI",system-ui;letter-spacing:.1em;padding:5px 9px;border-radius:99px;color:#0b0b13;background:linear-gradient(135deg,#fff,#d9dbe8);box-shadow:0 6px 20px rgba(255,255,255,.3);animation:nbp 2.6s ease-in-out infinite}@keyframes nbp{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
      .cd .dlb{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(10,10,18,.72);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);opacity:0;transform:translateY(-8px) scale(.7);transition:opacity .35s,transform .5s cubic-bezier(.34,1.6,.64,1)}.cd:hover .dlb{opacity:1;transform:none}.cd:hover .dlb svg{animation:dlb 1.1s ease-in-out infinite}@keyframes dlb{0%,100%{transform:translateY(-1px)}50%{transform:translateY(2px)}}
      .cd .mi{display:flex;align-items:center;gap:6px;font:600 10.5px "Segoe UI",system-ui;color:#c4c5d4;opacity:.85;margin-top:3px}.cd .mi i{width:3px;height:3px;border-radius:50%;background:#7d7e92}.cd .mi svg{flex:none;opacity:.9}
      .cd .im{position:relative;display:block;aspect-ratio:2/3;border-radius:18px;overflow:hidden;background:#14141c;box-shadow:0 14px 34px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.08);transition:transform .5s cubic-bezier(.22,1,.36,1),box-shadow .5s;transform-style:preserve-3d}
      .cd .im img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.22,1,.36,1)}.cd .im:after{content:'';position:absolute;inset:0;z-index:2;background:linear-gradient(0deg,rgba(5,5,9,.9) 0%,rgba(5,5,9,.2) 38%,transparent 60%)}
      .cd .gl{position:absolute;inset:0;z-index:2;background:radial-gradient(55% 55% at var(--mx,50%) var(--my,30%),rgba(255,255,255,.26),transparent 65%);opacity:0;transition:opacity .35s;pointer-events:none}.cd:hover .gl{opacity:1}
      .cd:hover .im{box-shadow:0 26px 54px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.22)}.cd:hover .im img{transform:scale(1.07)}
      .cd .bd{position:absolute;z-index:3;left:10px;top:10px;font-style:normal;font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(8,8,14,.78);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(6px)}
      .cd .nm{position:absolute;z-index:3;left:12px;right:12px;bottom:12px;display:grid;gap:2px;transition:transform .5s cubic-bezier(.22,1,.36,1)}.cd:hover .nm{transform:translateY(-4px)}.cd .nm b{font-size:14.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 2px 14px rgba(0,0,0,.8)}.cd .nm small{font-size:11.5px;color:#aeb0c0;max-height:0;overflow:hidden;opacity:0;transition:max-height .45s,opacity .45s}.cd:hover .nm small{max-height:20px;opacity:1}
      .gr.list .cd{display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;align-items:center;padding:8px 16px 8px 8px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);transition:background .3s,transform .5s cubic-bezier(.34,1.3,.64,1),border-color .3s}.gr.list .cd:hover{background:rgba(255,255,255,.085);border-color:rgba(255,255,255,.18);transform:translateX(6px)}
      .gr.list .cd .im{width:64px;aspect-ratio:2/3;border-radius:12px}.gr.list .cd .im:after{display:none}.gr.list .cd .bd{position:static;justify-self:start;grid-column:2;grid-row:1}.gr.list .cd .nm{position:static;grid-column:2}.gr.list .cd .nm small{max-height:none;opacity:1}.gr.list .cd .nm b{font-size:17px;text-shadow:none}.gr.list .cd .im{grid-row:1 / span 2;grid-column:1}.gr.list .cd .gl{display:none}
      .ph{position:absolute;inset:0;display:grid;place-items:center;font:800 46px "Segoe UI",system-ui;color:rgba(255,255,255,.22);background:linear-gradient(135deg,#1d1d29,#0f0f16)}
      .bgi.shot{inset:0;filter:brightness(.7) saturate(1.1);transform:scale(1.02);animation:fi 1.2s backwards}.sl.on .bgi.shot{animation:kb 11s linear forwards}
      .sk{aspect-ratio:2/3;border-radius:18px;background:linear-gradient(100deg,#12121a 30%,#1c1c27 50%,#12121a 70%) 0 0/250% 100%;animation:shm 1.5s linear infinite}
      .ft{display:grid;place-items:center;padding:0 0 90px}.ft button{font:700 14px "Segoe UI",system-ui;color:#0b0b13;background:#f4f4f8;border:0;border-radius:14px;padding:14px 30px;cursor:pointer;transition:transform .4s cubic-bezier(.34,1.4,.64,1),box-shadow .4s}.ft button:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(255,255,255,.18)}.ft .er{color:#9d9eb0}
      .em{grid-column:1/-1;text-align:center;color:#8e90a0;padding:60px 0}
      @media (max-width:900px){.sl .ps{display:none}.sl .tx{width:80%}.bar{flex-wrap:wrap}}
      @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv{opacity:1;transform:none;filter:none}}
      .ssb{box-sizing:border-box;max-width:1240px;margin:6px auto 24px;padding:0 6px}@keyframes ssin{from{opacity:0;transform:translateY(-16px) scale(.96);filter:blur(8px)}}@keyframes ssp{to{background-position:-200% 0}}@keyframes ssr{to{transform:rotate(360deg)}}.ssb{order:-1;display:flex;justify-content:center;margin:6px 0 24px;animation:ssin .9s cubic-bezier(.16,1,.3,1) backwards}.ssl{position:relative;display:flex;align-items:center;gap:14px;width:100%;height:56px;padding:0 14px 0 22px;border-radius:99px;background:linear-gradient(180deg,rgba(32,32,46,.82),rgba(14,14,22,.8));border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(26px);box-shadow:0 22px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);color:#8e90a4;cursor:text;transition:width .7s cubic-bezier(.16,1,.3,1),border-color .4s,box-shadow .5s,transform .6s cubic-bezier(.16,1,.3,1),color .3s}.ssl:before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);background-size:200% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .5s;pointer-events:none}.ssl:focus-within:before,.ssl.ld:before{opacity:1;animation:ssp 2.4s linear infinite}.ssl:focus-within{border-color:rgba(255,255,255,.28);box-shadow:0 28px 74px rgba(0,0,0,.62),0 0 70px rgba(255,255,255,.07);transform:translateY(-2px);color:#fff}.ssl svg{flex:none;transition:transform .6s cubic-bezier(.16,1,.3,1)}.ssl:focus-within svg{transform:scale(1.14) rotate(-8deg)}.ssl.ld svg{animation:ssr .9s linear infinite}.ssl input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:500 17px "Segoe UI",system-ui;letter-spacing:.01em}.ssl input::placeholder{color:#76788c;transition:opacity .3s}.ssl:focus-within input::placeholder{opacity:.45}.ssl kbd{flex:none;margin:0 2px 0 auto;font:700 11px "Segoe UI",system-ui;color:#8e90a4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:3px 9px;background:rgba(255,255,255,.05);transition:opacity .3s}.ssl:focus-within kbd,.ssl.has kbd{display:none}.ssl button{all:unset;cursor:pointer;position:absolute;right:14px;top:13px;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font:600 17px/1 "Segoe UI",system-ui;opacity:0;transform:scale(.4) rotate(-120deg);pointer-events:none;transition:opacity .3s,transform .5s cubic-bezier(.16,1,.3,1),background .25s}.bar:not(.ss1) .ssb{display:none}.bar.ss1{grid-template-columns:auto minmax(0,1fr)!important}.bar.ss1>span:first-child{display:none}.bar.ss1 .tb,.bar.ss1 .tbw{justify-self:start!important}.bar.ss1 .ssb{order:0;margin:0!important;max-width:none!important;padding:0!important;width:100%;justify-self:stretch!important}.bar.ss1 .ssl{height:52px}.bar.ss1{top:52px!important}.azb{top:116px!important}.w{-webkit-mask-image:linear-gradient(transparent 0,transparent 16px,#000 50px)}.bar.ss1{margin-top:58px!important;max-width:1240px;width:100%;padding:0 6px!important;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box}.ssl.has button{opacity:1;transform:none;pointer-events:auto}.ssl button:hover{background:rgba(255,255,255,.26);transform:rotate(90deg) scale(1.05)}
      /* ---- animación de carga v2 (todas las pestañas) ---- */
      @keyframes ldBar{from{opacity:0;transform:translateY(-26px) scale(.97);filter:blur(10px)}}
      @keyframes ldTt{from{opacity:0;transform:translateY(22px);filter:blur(9px);letter-spacing:.05em}}
      @keyframes ldSub{from{opacity:0;transform:translateY(12px);filter:blur(5px)}}
      @keyframes ldAz{from{opacity:0;transform:translateY(-14px) scale(.96);filter:blur(6px)}}
      @keyframes ldLt{from{opacity:0;transform:translateY(14px) scale(.4)}}
      @keyframes ldBr{0%{transform:scaleY(0);opacity:1}55%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:0}}
      @keyframes ldSh{from{transform:translateX(-130%)}to{transform:translateX(130%)}}
      @keyframes ldRise{from{opacity:0;transform:perspective(1000px) translateY(36px) rotateX(9deg) scale(.96);filter:blur(9px)}}
      .bar.hb{animation:ldBar .95s cubic-bezier(.16,1,.3,1) backwards}
      .tl h1{animation:ldTt 1s .22s cubic-bezier(.16,1,.3,1) backwards}.tl p{animation:ldSub .8s .42s cubic-bezier(.16,1,.3,1) backwards}
      .azb.ent{animation:ldAz .9s .3s cubic-bezier(.16,1,.3,1) backwards}
      .azb.ent button{animation:ldLt .6s calc(.5s + var(--n,0)*22ms) cubic-bezier(.34,1.5,.64,1) backwards}
      ${Array.from({ length: 27 }, (_, i) => '.azb button:nth-child(' + (i + 1) + '){--n:' + i + '}').join('')}
      .rv{opacity:0;transform:perspective(1000px) translateY(36px) rotateX(9deg) scale(.96);filter:blur(9px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform 1s cubic-bezier(.16,1,.3,1),filter .9s cubic-bezier(.16,1,.3,1)}
      .rv.in{opacity:1;transform:none;filter:none}
      .alr.rv .acv{transform:scale(.78) rotate(-7deg);transition:transform 1.1s .12s cubic-bezier(.34,1.4,.64,1)}.alr.rv.in .acv{transform:none}.alr.rv.in:hover .acv{transform:rotate(-3deg) scale(1.07)}
      .alr.rv .an{opacity:0;transition:opacity .8s .3s}.alr.rv.in .an{opacity:1}
      .alr.rv.in:before{animation:ldBr 1.1s .25s ease-out both}
      .alr.rv.in:after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.13) 50%,transparent 62%);animation:ldSh 1.1s .35s cubic-bezier(.4,0,.2,1) both}

      .up2 .fv,.alr .fv{position:absolute;z-index:7;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(10,10,18,.72);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);opacity:0;transform:scale(.7);transition:opacity .3s,transform .45s cubic-bezier(.34,1.6,.64,1),background .25s;cursor:pointer}.up2 .fv{right:166px;bottom:16px}.alr .fv{right:20px;top:10px}
      .up2:hover .fv,.alr:hover .fv,.up2 .fv.on,.alr .fv.on{opacity:1;transform:none}.up2 .fv:hover,.alr .fv:hover{transform:scale(1.14)}.up2 .fv.on,.alr .fv.on{background:linear-gradient(135deg,#ff5a78,#d92b55);border-color:rgba(255,160,180,.6);box-shadow:0 6px 18px rgba(217,43,85,.5)}.up2 .fv svg,.alr .fv svg{pointer-events:none}
      .hs{content-visibility:auto;contain-intrinsic-size:auto 440px}
      /* ---- Mi lista (guardados y carpetas) ---- */
      .cd .fv{position:absolute;z-index:7;top:46px;right:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(10,10,18,.72);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);opacity:0;transform:scale(.7);transition:opacity .3s,transform .45s cubic-bezier(.34,1.6,.64,1),background .25s;cursor:pointer}
      .cd:hover .fv,.cd .fv.on{opacity:1;transform:none}.cd .fv:hover{transform:scale(1.14)}.cd .fv.on{background:linear-gradient(135deg,#ff5a78,#d92b55);border-color:rgba(255,160,180,.6);box-shadow:0 6px 18px rgba(217,43,85,.5)}.cd .fv svg{pointer-events:none}
      .bar.fg .tbw .fvc{font-style:normal;font:800 10px "Segoe UI",system-ui;margin-left:7px;padding:2px 7px;border-radius:99px;background:rgba(255,90,120,.22);color:#ff8fa5}.bar.fg .tbw button.on .fvc{background:rgba(11,11,19,.12);color:#c2184a}
      .gr.fav{display:block;max-width:1240px;padding-bottom:110px}
      .fvm,.fvm button,.fvd,.fvd *,.fvk,.fvk *,.fvbk,.fvac button,.fvnb{font-family:"Segoe UI",system-ui,-apple-system,sans-serif}
      .fvhd{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 6px 6px}.fvhd h2{margin:0;font-size:32px;letter-spacing:-.9px;line-height:1.1}.fvhd p{margin:5px 0 0;color:#8e90a0;font-size:13.5px}
      .fvl{margin:30px 6px 14px;font:700 11px "Segoe UI",system-ui;letter-spacing:.14em;text-transform:uppercase;color:#8b8b9b}
      .fvf{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;padding:0 6px}
      .fvk{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:12px;padding:16px;border-radius:24px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);transition:transform .45s cubic-bezier(.34,1.4,.64,1),background .3s,border-color .3s}.fvk:hover{transform:translateY(-5px);background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.2)}
      .fvs{height:132px;position:relative;display:block}.fvs img,.fvs b{position:absolute;top:0;left:calc(var(--k) * 46px);width:92px;height:128px;border-radius:14px;object-fit:cover;box-shadow:0 10px 26px rgba(0,0,0,.6);background:#1b1b27;z-index:calc(5 - var(--k));display:grid;place-items:center;font:800 30px "Segoe UI",system-ui;color:#777;transition:transform .5s cubic-bezier(.34,1.4,.64,1)}.fvk:hover .fvs img,.fvk:hover .fvs b{transform:translateY(-4px) rotate(calc(var(--k) * 2deg - 2deg))}.fvs em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;color:#6d6e80;font-size:13px;border:2px dashed rgba(255,255,255,.14);border-radius:14px}
      .fvn2{display:grid;gap:3px}.fvn2 strong{font-size:16px;letter-spacing:-.2px}.fvn2 small{color:#8e90a0;font-size:12.5px}.fvk.nw{place-items:center;align-content:center;min-height:190px;border:2px dashed rgba(255,255,255,.16);background:transparent;text-align:center}.fvp{font-size:30px;color:#9a9aa8;line-height:1}
      .fvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(184px,1fr));gap:20px;padding:6px}.fvt{margin:0 6px 14px}.fvbk,.fvac button,.fvnb{all:unset;box-sizing:border-box;cursor:pointer;padding:10px 16px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font-size:13.5px;color:#e8e9f2;transition:background .25s}.fvbk:hover,.fvac button:hover,.fvnb:hover{background:rgba(255,255,255,.15)}.fvac{display:flex;gap:8px}
      .fve0{text-align:center;padding:90px 20px;color:#9a9aa8}.fve0 .fvi{width:84px;height:84px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;color:#ff6b86;background:rgba(255,90,120,.12);border:1px solid rgba(255,90,120,.3)}.fve0 h3{margin:0 0 8px;font-size:22px;color:#fff}.fve0 p{margin:0 auto 22px;max-width:420px;line-height:1.55;font-size:14px}.fve0 .fvnb{background:#fff;color:#0b0b13;font-weight:700;padding:13px 24px}
      .fvm{position:fixed;z-index:2147483600;width:270px;padding:8px;border-radius:20px;background:rgba(18,18,26,.97);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.8);backdrop-filter:blur(20px);animation:fvin .22s cubic-bezier(.22,1,.36,1)}@keyframes fvin{from{opacity:0;transform:translateY(-6px) scale(.97)}}
      .fvm .fvh{padding:8px 14px 6px;font:700 11px "Segoe UI",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#8b8b9b}.fvm button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;width:100%;padding:12px 14px;border-radius:12px;font-size:14.5px;color:#ececf3}.fvm button:hover{background:rgba(255,255,255,.09)}.fvm button b{margin-left:auto;color:#4ade80}.fvm .nw{border-top:1px solid rgba(255,255,255,.08);border-radius:0 0 12px 12px;margin-top:4px;color:#aeb0c2}.fvm .rm{color:#ff6b86}
      .fvd{position:fixed;inset:0;z-index:2147483601;display:grid;place-items:center;background:rgba(5,5,10,.6);backdrop-filter:blur(6px)}.fvb{width:380px;padding:24px;border-radius:24px;background:#15151f;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px #000}.fvb h4{margin:0 0 14px;font-size:18px}.fvb input{all:unset;box-sizing:border-box;width:100%;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);font-size:15px;color:#fff}.fvb input:focus{border-color:rgba(255,255,255,.4)}
      .fve{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 18px}.fve button{all:unset;cursor:pointer;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:rgba(255,255,255,.06);border:1px solid transparent}.fve button.on{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.5)}.fva{display:flex;justify-content:flex-end;gap:10px}.fva button{all:unset;cursor:pointer;padding:11px 20px;border-radius:12px;font-size:14px;background:rgba(255,255,255,.08)}.fva .ok{background:#fff;color:#0b0b13;font-weight:700}
      /* ---- Catálogo estilo cine: destacado grande con captura real y tira de siguientes ---- */
      .hero{height:clamp(470px,66vh,660px);border-radius:32px;margin-top:14px}
      .sl .sh{background:linear-gradient(90deg,rgba(6,6,10,.88),rgba(6,6,10,.3) 46%,rgba(6,6,10,0) 70%),linear-gradient(0deg,rgba(6,6,10,.9),rgba(6,6,10,0) 42%)}.sl .bgi.shot{filter:brightness(.95) saturate(1.18) contrast(1.04)}
      .sl .tx{left:52px;top:auto;bottom:168px;transform:none;width:min(700px,64%);gap:14px}
      .sl h2{font-size:clamp(36px,4.3vw,58px);line-height:1.06;letter-spacing:-1.6px}
      .sl .ps{display:none}
      .sl .go{height:52px;padding:0 30px;border-radius:16px;font-size:15.5px}
      .dots{left:52px;right:52px;bottom:26px;gap:14px}
      .dots button{width:158px;height:88px;border-radius:16px;background:center/cover no-repeat #14141c;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 10px 26px rgba(0,0,0,.5);opacity:.6;transition:opacity .4s,transform .5s cubic-bezier(.34,1.4,.64,1),box-shadow .3s}
      .dots button:hover{opacity:1;transform:translateY(-4px)}
      .dots button.on{width:158px;opacity:1;background:center/cover no-repeat #14141c;transform:translateY(-4px);box-shadow:inset 0 0 0 2px #fff,0 14px 34px rgba(0,0,0,.6)}
      .dots button:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.78),transparent 68%)}
      .dots button i{position:absolute;left:10px;right:8px;bottom:8px;z-index:1;font:700 11.5px "Segoe UI",system-ui;font-style:normal;color:#fff;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .dots button.on:after{inset:auto auto 0 0;height:3px;width:0;border-radius:0;background:#fff;animation:pgw 6.5s linear forwards}
      @keyframes pgw{from{width:0}to{width:100%}}
      .sl .bgi.st{background-position:center 30%}
      .gr.hub{display:block;max-width:1240px;padding-bottom:110px}
      .gr.hub .rv{opacity:0;transform:translateY(20px) scale(.97);filter:none;transition:opacity .45s,transform .6s cubic-bezier(.16,1,.3,1)}.gr.hub .rv.in{opacity:1;transform:none}
      .hs{margin-top:34px}.hs:first-child{margin-top:8px}
      .hh{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 6px 6px}
      .hh h3{margin:0;font-size:26px;letter-spacing:-.8px;line-height:1.1}.hh p{margin:4px 0 0;color:#8e90a0;font-size:13.5px}
      .hg{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 10px 0 16px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#e8e9f2;font:700 13px "Segoe UI",system-ui;cursor:pointer;transition:background .3s,transform .4s cubic-bezier(.34,1.4,.64,1)}.hg:hover{background:rgba(255,255,255,.16);transform:translateX(3px)}.hg:active{transform:scale(.95)}
      .hr{display:flex;gap:18px;overflow-x:auto;overflow-y:visible;padding:16px 6px 26px;margin:0 -6px;scroll-snap-type:x proximity;scrollbar-width:none;overscroll-behavior-x:contain}.hr::-webkit-scrollbar{display:none}
      .hr>.cd,.hr>.sk{flex:0 0 184px;scroll-snap-align:start}
      .hall{width:100%;display:flex;align-items:center;gap:22px;padding:22px 28px;border-radius:26px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(100deg,rgba(255,255,255,.09),rgba(255,255,255,.03));color:#ececf3;cursor:pointer;text-align:left;transition:transform .5s cubic-bezier(.34,1.4,.64,1),background .3s,border-color .3s}.hall:hover{transform:translateY(-4px);background:linear-gradient(100deg,rgba(255,255,255,.15),rgba(255,255,255,.05));border-color:rgba(255,255,255,.24)}.hall:active{transform:scale(.99)}
      .hall .ha{display:flex;gap:6px}.hall .ha b{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font:900 24px "Segoe UI",system-ui;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
      .hall .ht{flex:1;display:grid;gap:3px}.hall strong{font-size:20px;letter-spacing:-.4px}.hall small{color:#9d9eb0;font-size:13.5px}

      .sl .chp:empty,.sl .dsc:empty{display:none}.sl .chp{display:flex;flex-wrap:wrap;gap:8px}.sl .chp em{margin:0;font-weight:700;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.14);backdrop-filter:blur(6px)}
      .sl .dsc{margin:0;max-width:560px;color:#d0d1dc;font-size:15px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 2px 14px rgba(0,0,0,.7)}
      @media (max-width:900px){.dots button{width:112px;height:64px}.sl .tx{bottom:140px;width:84%}}
      /* rediseño portada (boceto 1): barra limpia, destacado más bajo y filas más compactas para ver más juegos sin desplazarse */
      .hero{height:clamp(360px,48vh,460px)!important}
      .sl .tx{bottom:112px!important;gap:12px!important}.sl .tx h2,.sl .tx .tt{font-size:clamp(34px,4.2vw,56px)!important}
      .dots{bottom:20px!important;gap:10px!important}.dots button{width:104px!important;height:58px!important;border-radius:12px!important}
      .hr{gap:14px!important;padding:10px 6px 18px!important}.hr>.cd,.hr>.sk{flex:0 0 150px!important}
      .hs .hh h3{font-size:20px!important}.hs .hh p{font-size:12.5px!important}
      /* boceto 1, fiel: fondo del destacado a pantalla completa, sin tarjeta; textos y botones sobre el fondo; filas con títulos chicos */
      #w:has(#gr.hub) .hero{height:auto!important;min-height:0!important;max-width:1240px;margin:8px auto 0!important;background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important;overflow:visible!important}
      #w:has(#gr.hub) .sl{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .9s}#w:has(#gr.hub) .sl.on{position:relative;opacity:1;pointer-events:auto}
      #w:has(#gr.hub) .hero{position:relative}#w:has(#gr.hub) .sl .bgi{position:absolute!important;left:calc(50% - 50vw)!important;width:100vw!important;right:auto!important;top:-400px!important;height:calc(72vh + 400px)!important;background-size:cover;background-position:center 30%;opacity:.5;filter:saturate(1.2);-webkit-mask:linear-gradient(180deg,#000 35%,transparent);mask:linear-gradient(180deg,#000 35%,transparent);z-index:0;animation:none!important;transform:none!important}
      #w:has(#gr.hub) .sl .sh{position:absolute!important;left:calc(50% - 50vw)!important;width:100vw!important;right:auto!important;top:-400px!important;height:calc(72vh + 400px)!important;background:linear-gradient(100deg,rgba(20,19,23,.7),rgba(20,19,23,.1) 70%)!important;z-index:0}
      #w:has(#gr.hub) .sl .tx,#w:has(#gr.hub) #gr,#w:has(#gr.hub) .bar{position:relative;z-index:2}#w:has(#gr.hub) .sl .tx{position:relative!important}
      #w .bar{grid-template-columns:minmax(0,1fr) auto!important}#w .bar .ssb{order:-1}#w:has(#gr.hub) #tb button[data-k=hub],#w:has(#gr.hub) #tb .ac{display:none!important}#w:has(#gr.hub) #tb{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}#w #tb button{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:14px!important;color:#fff!important}
      #w:has(#gr.hub) .sl .ps,#w:has(#gr.hub) .dots,#w:has(#gr.hub) .sl .dsc{display:none!important}
      #w:has(#gr.hub) .sl .tx{position:relative!important;left:auto!important;top:auto!important;bottom:auto!important;transform:none!important;width:auto!important;padding:58px 0 8px 6px;gap:12px!important}
      #w:has(#gr.hub) .sl .tx .k{letter-spacing:.2em}#w:has(#gr.hub) .sl .tx:before,#w:has(#gr.hub) .sl .tx:after,#w:has(#gr.hub) .sl .tx .k:before{display:none!important}#w:has(#gr.hub) .sl .tx h2{font-size:clamp(40px,4.6vw,60px)!important;line-height:1.02;margin:0}
      #w:has(#gr.hub) .sl .chp em{background:transparent!important;border:0!important;padding:0!important;color:#cfcfd6;font-weight:500}#w:has(#gr.hub) .sl .chp{gap:0!important}#w:has(#gr.hub) .sl .chp em+em:before{content:"·";margin:0 8px;color:#8d8c96}
      .hbt{display:flex;gap:12px;align-items:center;margin-top:6px}
      .hbt .go{display:inline-flex!important;align-items:center;gap:9px;padding:14px 28px!important;border-radius:14px!important;background:rgb(var(--argb,225,75,99))!important;color:#fff!important;font-weight:700!important;font-size:16px!important;box-shadow:0 8px 24px rgba(var(--argb,225,75,99),.35)!important;text-decoration:none}
      .hbt .hfv{position:static!important;display:inline-flex!important;align-items:center;width:auto!important;height:auto!important;padding:13px 20px;border-radius:14px;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.14);color:#fff;font:600 15px "Segoe UI",system-ui,sans-serif;font-style:normal;cursor:pointer;opacity:1!important;transform:none!important}
      .hbt .hfv.on{background:rgba(255,255,255,.9)!important;color:#111}
      #w:has(#gr.hub) .hs{margin-top:18px!important}#w:has(#gr.hub) .hs .hh h3{font-size:12.5px!important;letter-spacing:.2em;text-transform:uppercase;color:#a8a7b2;font-weight:700}#w:has(#gr.hub) .hs .hh p{display:none}
      #w:has(#gr.hub) .hs .hh .hg{padding:6px 12px!important;font-size:12px!important;background:transparent!important;border:0!important;color:#a8a7b2!important}
      /* portada limpia: sin efectos de más (brillos, partículas, inclinación, puntos), tarjetas solo con carátula y nombre */
      #w:has(#gr.hub) .hero:before,#w:has(#gr.hub) .hero:after,#w:has(#gr.hub) .sl:before,#w:has(#gr.hub) .sl:after,#w:has(#gr.hub) .sl .bgi:after,#w:has(#gr.hub) .sl .bgi:before{display:none!important}
      .amb,.pt,.orb,.beam{display:none!important}
      #w:has(#gr.hub) .sl .tx h2 span{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}#w:has(#gr.hub) .sl .tx h2{text-shadow:none!important}
      #w .bar{max-width:1240px;margin-left:auto;margin-right:auto}#w .bar .ssb{max-width:560px!important}#w .bar{grid-template-columns:minmax(0,560px) auto 1fr!important;justify-content:start}
      #w .cd{perspective:none!important}#w .cd *{transition-property:opacity,transform!important}
      #w .cd .gl,#w .cd .mi,#w .cd .nb svg{display:none!important}
      #w .cd .im{border-radius:14px!important;transform:none!important;border:0!important}
      #w .cd:hover .im{transform:translateY(-3px)!important}#w .cd:hover .im img,#w .cd .im img{filter:none!important}
      #w .cd .nb{animation:none!important;background:rgb(var(--argb,225,75,99))!important;color:#fff!important;box-shadow:none!important;font:700 10px "Segoe UI",system-ui!important;letter-spacing:.02em!important;padding:4px 9px!important;text-transform:none}
      #w .cd .cx{left:10px!important;right:auto!important;top:10px!important;justify-content:flex-start!important}#w .cd .dlb{display:none!important}
      #w .cd .rk{width:26px!important;height:26px!important;font-size:12px!important;border-radius:8px!important;background:rgba(0,0,0,.55)!important;color:#fff!important;box-shadow:none!important;border:1px solid rgba(255,255,255,.15)!important}
      #w .cd .nm b{font-size:14px!important;text-shadow:none!important}
      #w .cd .own{box-shadow:none!important}#w:has(#gr.hub) .hs:has([data-go=new]) .nb{display:none!important}#w:has(#gr.hub) .hs:has([data-go=new]) .own{top:10px!important}#w .cd{outline:0!important;box-shadow:none!important;background-color:transparent!important}#w .cd .im{box-shadow:0 0 0 1px rgba(255,255,255,.07)!important;background-color:#16151a!important}#w .cd:before,#w .cd:after{display:none!important}#w #tb button{backdrop-filter:none!important;background:rgba(20,19,23,.55)!important}#w .cd:has(.nb) .im .own{top:40px}
      /* portada en una sola pantalla, sin desplazamiento: destacado + Lanzamientos + Actualizados; Populares y Todos quedan como botones arriba */
      #w:has(#gr.hub){overflow:hidden!important;--ch:max(128px,calc((100vh - 460px) / 2))}#w:has(#gr.hub) ~ .up,#w:has(#gr.hub) .up{display:none!important}
      #w:has(#gr.hub) .hs:has([data-go=fav]),#w:has(#gr.hub) .hs:has([data-go=top]),#w:has(#gr.hub) .hs:has(.hall),#w:has(#gr.hub) #ft{display:none!important}
#w:has(#gr.hub) #tb{gap:10px!important}
      #w:has(#gr.hub) .sl .tx{padding:30px 0 0 6px!important;gap:10px!important}#w:has(#gr.hub) #hero{margin-top:26px!important}#w .tbw{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}#w:has(#gr.hub) .sl .tx h2{font-size:clamp(36px,4vw,54px)!important}
      #w:has(#gr.hub) .hbt .go{padding:12px 24px!important;font-size:15px!important}#w:has(#gr.hub) .hbt .hfv{padding:11px 18px!important;font-size:14px!important}
      #w:has(#gr.hub) .hs{margin-top:22px!important}#w:has(#gr.hub) .hs+.hs{margin-top:6px!important}#w:has(#gr.hub) .hs .hh{margin-bottom:0!important;min-height:0!important}
      #w:has(#gr.hub) .hr{padding:8px 6px 6px!important}#w:has(#gr.hub) .hr>.cd,#w:has(#gr.hub) .hr>.sk{flex:0 0 calc(var(--ch) * .76)!important;width:calc(var(--ch) * .76)!important}
      #w:has(#gr.hub) .hr .cd .im{height:var(--ch)!important;aspect-ratio:auto!important;padding:0!important}#w:has(#gr.hub) .hr .cd .im img{width:100%;height:100%;object-fit:cover}
      #w:has(#gr.hub) .hr>.sk{height:var(--ch)!important}
      /* barra superior refinada: misma altura, mismo estilo sobrio para buscador y botones */
      #w .bar{margin-top:26px!important;top:0!important;gap:10px!important;align-items:center}
      #w:has(#gr.hub) #hero{margin-top:6px!important}#w #tb:before,#w #tb:after,#w #tb .ac{display:none!important}#w #tb{border:0!important;outline:0!important;box-shadow:none!important;background:none!important}.sp:has(~ #w #gr.hub),.base:has(~ #w #gr.hub){display:none!important}
      #w .ssl{height:46px!important;border-radius:14px!important;background:rgba(14,13,17,.5)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;backdrop-filter:blur(14px)!important;padding:0 16px!important}
      #w .ssl input{font-size:14.5px!important}#w .ssl .kb,#w .ssl kbd,#w .ssl i:last-child{display:none!important}#w .ssl:before,#w .ssl:after,#w .ssb:before,#w .ssb:after{display:none!important}
      #w #tb button{height:46px!important;padding:0 16px!important;border-radius:14px!important;background:rgba(14,13,17,.5)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;backdrop-filter:blur(14px)!important;font-size:14px!important;font-weight:600!important;color:#e8e8ee!important;transform:none!important}
      #w #tb button:hover{background:rgba(255,255,255,.1)!important}#w #tb button svg{width:17px;height:17px;opacity:.85}#w #tb button:before,#w #tb button:after{display:none!important}
      /* filas sin juegos cortados: entran solo carátulas completas, repartidas a lo ancho */
      #w:has(#gr.hub) .hr{display:flex!important;flex-wrap:wrap!important;align-content:flex-start;height:calc(var(--ch) + 16px)!important;column-gap:14px!important;row-gap:40px!important;overflow:hidden!important;margin:0!important;padding:8px 0!important;scroll-snap-type:none!important}
      #w:has(#gr.hub) .hr>.cd,#w:has(#gr.hub) .hr>.sk{width:auto!important;flex:1 1 calc(var(--ch) * .7)!important;min-width:calc(var(--ch) * .7)!important;max-width:calc(var(--ch) * .86)}
      #w:has(#gr.hub) .hs .hh{padding:0!important}
      .tl h1:after,.tl h1:before{display:none!important}.tl h1{text-decoration:none!important}
      #w:not(:has(#gr.hub)):not(:has(#gr.st3)) #hero{display:none!important}
      /* entrada al Catálogo: suave, una sola vez al abrir */
      @keyframes ce1{from{opacity:0}}@keyframes ce2{from{opacity:0;transform:translateY(10px)}}
      #w.ent .bar{animation:ce1 .5s ease both}#w.ent .sl.on .bgi,#w.ent .sl.on .sh{animation:ce1 1.1s ease both!important}
      #w.ent .sl.on .tx{animation:ce2 .7s .12s cubic-bezier(.22,1,.36,1) both!important}
      #w.ent .hs{animation:ce2 .7s cubic-bezier(.22,1,.36,1) both!important}#w.ent .hs:nth-of-type(1),#w.ent .hs:nth-child(1){animation-delay:.25s!important}#w.ent .hs:nth-child(2){animation-delay:.36s!important}#w.ent .hs:nth-child(3){animation-delay:.47s!important}
      /* transiciones entre vistas del Catálogo: fundido corto con un leve desplazamiento, sin desenfoque */
      @keyframes xl{from{opacity:0;transform:translateY(8px)}}@keyframes xr{from{opacity:0;transform:translateY(8px)}}@keyframes ol{to{opacity:0;transform:translateY(-4px)}}@keyframes or{to{opacity:0;transform:translateY(-4px)}}
      .gr.xl,.gr.xr{animation-duration:.45s!important;animation-timing-function:cubic-bezier(.22,1,.36,1)!important}.gr.ol,.gr.or{animation-duration:.18s!important;animation-timing-function:ease!important}
      #w .rv{opacity:0;transform:translateY(8px);filter:none!important;transition:opacity .5s cubic-bezier(.22,1,.36,1),transform .5s cubic-bezier(.22,1,.36,1)!important}#w .rv.in{opacity:1;transform:none}
      #hero{transition:opacity .3s ease,transform .45s cubic-bezier(.22,1,.36,1)!important}#hero.o{opacity:0;transform:translateY(6px)!important}
      .tl{animation:ce2 .5s cubic-bezier(.22,1,.36,1) both}
      #w a,#w .cd,#w .cd *{text-decoration:none!important}
      /* entrada conjunta: todo espera a estar cargado y entra junto, en una sola ola */
      #w.pre #hero,#w.pre #gr{opacity:0!important}#w.pre .sl .bgi,#w.pre .sl .sh{opacity:0!important}
      @keyframes eh{from{opacity:0;transform:scale(1.05)}}@keyframes et{from{opacity:0;transform:translateY(16px)}}@keyframes ef{from{opacity:0}}
      #w.ent .sl.on .bgi{animation:eh 1.5s cubic-bezier(.22,1,.36,1) both!important}#w.ent .sl.on .sh{animation:ef 1s ease both!important}
      #w.ent .sl.on .tx{animation:none!important}#w.ent .sl.on .tx>*{animation:et .85s cubic-bezier(.22,1,.36,1) both}#w.ent .sl.on .tx>:nth-child(1){animation-delay:.12s}#w.ent .sl.on .tx>:nth-child(2){animation-delay:.2s}#w.ent .sl.on .tx>:nth-child(3){animation-delay:.28s}#w.ent .sl.on .tx>:nth-child(4),#w.ent .sl.on .tx>:nth-child(5){animation-delay:.36s}
      #w.ent .hs{animation:none!important}#w.ent .hs .hh{animation:ef .6s .38s ease both}#w.ent .hs+.hs .hh{animation-delay:.5s}
      #w:not(.ent) .hs,#w:not(.ent) .hs .hh,#w:not(.ent) .hr>.cd,#w:not(.ent) .bar,#w:not(.ent) .sl .tx,#w:not(.ent) .sl .tx>*,#w:not(.ent) .sl .bgi,#w:not(.ent) .sl .sh{animation:none!important}
      @keyframes ecd{from{opacity:0;transform:translateY(20px) scale(.95)}}@keyframes ebl{from{opacity:0;transform:scale(1.07);filter:blur(6px)}}@keyframes ett{from{opacity:0;transform:translateY(22px);clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 -20% 0)}}
      #w.ent .sl.on .bgi{animation:ebl 1.6s cubic-bezier(.22,1,.36,1) both!important}#w.ent .sl.on .tx>h2{animation-name:ett!important}
      #w.ent .hs .hr>.cd{animation:ecd .8s cubic-bezier(.22,1,.36,1) both}#w.ent .hs .hr>.cd:nth-child(1){animation-delay:0.465s!important}#w.ent .hs+.hs .hr>.cd:nth-child(1){animation-delay:0.585s!important}#w.ent .hs .hr>.cd:nth-child(2){animation-delay:0.510s!important}#w.ent .hs+.hs .hr>.cd:nth-child(2){animation-delay:0.630s!important}#w.ent .hs .hr>.cd:nth-child(3){animation-delay:0.555s!important}#w.ent .hs+.hs .hr>.cd:nth-child(3){animation-delay:0.675s!important}#w.ent .hs .hr>.cd:nth-child(4){animation-delay:0.600s!important}#w.ent .hs+.hs .hr>.cd:nth-child(4){animation-delay:0.720s!important}#w.ent .hs .hr>.cd:nth-child(5){animation-delay:0.645s!important}#w.ent .hs+.hs .hr>.cd:nth-child(5){animation-delay:0.765s!important}#w.ent .hs .hr>.cd:nth-child(6){animation-delay:0.690s!important}#w.ent .hs+.hs .hr>.cd:nth-child(6){animation-delay:0.810s!important}#w.ent .hs .hr>.cd:nth-child(7){animation-delay:0.735s!important}#w.ent .hs+.hs .hr>.cd:nth-child(7){animation-delay:0.855s!important}#w.ent .hs .hr>.cd:nth-child(8){animation-delay:0.780s!important}#w.ent .hs+.hs .hr>.cd:nth-child(8){animation-delay:0.900s!important}#w.ent .hs .hr>.cd:nth-child(9){animation-delay:0.825s!important}#w.ent .hs+.hs .hr>.cd:nth-child(9){animation-delay:0.945s!important}#w.ent .hs .hr>.cd:nth-child(10){animation-delay:0.870s!important}#w.ent .hs+.hs .hr>.cd:nth-child(10){animation-delay:0.990s!important}#w.ent .hs .hr>.cd:nth-child(11){animation-delay:0.915s!important}#w.ent .hs+.hs .hr>.cd:nth-child(11){animation-delay:1.035s!important}#w.ent .hs .hr>.cd:nth-child(12){animation-delay:0.960s!important}#w.ent .hs+.hs .hr>.cd:nth-child(12){animation-delay:1.080s!important}
      :host *{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}:host input,:host textarea,:host .ids,:host code{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}
      #sp{display:none!important}
      img.bad{visibility:hidden!important}
      #w .hs .hna{display:flex;align-items:center;height:var(--ch);color:#8d8c96;font-size:13.5px}
      .cd .nm b{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:normal;word-break:normal}@media (max-height:720px){#w:has(#gr.hub){overflow-y:auto!important;scrollbar-width:none}}
      .fvb{color:#ececf1!important;background:rgba(18,17,22,.96)!important;border-radius:18px!important;border:1px solid rgba(255,255,255,.1)!important}.fvb h4{color:#ececf1!important;font-weight:700}.fvb .fva .c{color:#cfcfd6!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important}.fvb .fva .c:hover{background:rgba(255,255,255,.12)!important;color:#fff!important}
      #w #gr.noan,#w #gr.noan *{animation:none!important;transition:none!important}#w #gr.noan .cd,#w #gr.noan .rv{opacity:1!important;transform:none!important}
      #w #tb .fvc{background:#e14b63!important;color:#fff!important;min-width:18px;height:18px;padding:0 5px!important;box-sizing:border-box;border-radius:9px!important;display:inline-grid;place-items:center;font-weight:700!important;font-size:10.5px!important;line-height:1!important;margin-left:8px!important}
      /* Mi lista con el estilo nuevo */
      #w:has(#gr.fav){overflow-y:auto!important;scrollbar-width:none}#w .fvac{align-items:center}#w .fvpg{display:flex;gap:6px;margin-left:6px}#w .fvpg .pb{all:unset;cursor:pointer;min-width:36px;height:36px;padding:0 10px;box-sizing:border-box;display:grid;place-items:center;border-radius:11px;background:rgba(14,13,17,.5);border:1px solid rgba(255,255,255,.1);color:#cfcfd6;font-weight:600;font-size:13px;line-height:1}#w .fvpg .pb.on{background:#fff;color:#141317;border-color:#fff}#w .fvpg .pb:disabled{opacity:.35;cursor:default}#w .fvpg .pe{color:#6d6c76}#w #gr.fav{display:block!important;padding-bottom:40px}
      #w .fvhd{align-items:flex-end!important;margin:6px 0 0!important}#w .fvhd h2{font-size:28px!important;font-weight:700;letter-spacing:-.01em!important}#w .fvhd p{font-size:13px!important;color:#8d8c96!important;margin-top:6px!important}
      #w .fvac{display:flex;gap:8px}#w .fvac button,#w .fvbk,#w .fvnb{all:unset;cursor:pointer;height:40px;padding:0 15px;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;border-radius:12px;background:rgba(14,13,17,.55);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);color:#e8e8ee;font-weight:600;font-size:13.5px;line-height:1;transition:background .2s}#w .fvac button:hover,#w .fvbk:hover,#w .fvnb:hover{background:rgba(255,255,255,.1)}
      #w .fvt{margin:0 0 16px}#w .fvl{margin:26px 0 12px!important;font-size:11px!important;font-weight:700;letter-spacing:.2em!important;text-transform:uppercase;color:#8d8c96!important}
      #w .fvf{display:flex!important;flex-wrap:wrap;gap:14px!important}#w .fvk{width:250px!important;min-height:0!important;height:104px!important;border-radius:14px!important;background:rgba(14,13,17,.55)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;transform:none!important}#w .fvk:hover{background:rgba(255,255,255,.08)!important}#w .fvk{display:flex!important;flex-direction:row!important;align-items:center!important;gap:16px!important;padding:12px 16px!important;text-align:left!important;overflow:hidden}#w .fvk .fvs{position:relative!important;flex:none!important;width:84px!important;height:78px!important;margin:0!important;display:block!important}#w .fvk .fvs img,#w .fvk .fvs b{position:absolute!important;top:3px!important;left:calc(var(--k) * 15px)!important;width:52px!important;height:72px!important;border-radius:8px!important;object-fit:cover;transform:none!important;box-shadow:0 6px 14px rgba(0,0,0,.45)!important;display:grid;place-items:center;background:#1d1c22;color:#cfcfd6;font-size:18px}#w .fvk .fvs em{font-size:12px;color:#8d8c96;font-style:normal;position:absolute;top:30px;left:4px}#w .fvk .fvn2{display:block!important;min-width:0;position:static!important}#w .fvk .fvn2 strong{display:block;font-size:15px;font-weight:600;color:#ececf1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#w .fvk .fvn2 small{display:block;margin-top:4px;font-size:12.5px;color:#8d8c96}
      #w .fvg{display:flex!important;flex-wrap:wrap!important;gap:16px!important;margin-top:22px;grid-template-columns:none!important}#w .fvf+.fvl+.fvg{margin-top:0}#w .fvg>a.cd{width:var(--fw,170px)!important;flex:none!important;margin:0!important}#w .fvg>a.cd .im{height:calc(var(--fw,170px) * 1.38)!important;width:100%!important;aspect-ratio:auto!important}
      #w .fve0 .fvnb{margin-top:18px}#w .fve0 .fvi{width:64px;height:64px;border-radius:18px;color:#cfcfd6;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.1)}#w .fve0 .fvi svg{width:28px;height:28px}
      .fvb .fve{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}.fvb .fve button{width:auto;height:40px;border-radius:11px}
      .cd .fv{top:10px!important;right:10px!important;width:30px!important;height:30px!important;border-radius:10px!important;background:rgba(14,13,17,.6)!important;border:1px solid rgba(255,255,255,.14)!important;backdrop-filter:blur(12px)!important;box-shadow:none!important}.cd .fv.on{background:#e14b63!important;border-color:#e14b63!important}.cd .fv svg{width:14px;height:14px}
      #w #tb .ac,#w #tb:before,#w #tb:after{display:none!important}#w #tb{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;backdrop-filter:none!important}
      .cd .nm b,.cd:hover .nm b{background-image:none!important;background-size:0 0!important;text-decoration:none!important}
      #w .ssl button{top:50%!important;right:10px!important;margin-top:-13px;width:26px!important;height:26px!important;border-radius:8px!important;background:transparent!important;color:#9a99a5!important;font-size:0!important}#w .ssl button:before{content:'';width:12px;height:12px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M6 6l12 12M18 6L6 18'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M6 6l12 12M18 6L6 18'/%3E%3C/svg%3E") center/contain no-repeat}#w .ssl button:hover{color:#fff!important;background:rgba(255,255,255,.08)!important;transform:none!important}
      /* movimiento del Catálogo: una sola curva, solo opacidad y posición */
      #w{--ez:cubic-bezier(.22,1,.36,1)}
      #w .cd .im:before{display:none!important;animation:none!important}
      #w .cd .im{transition:transform .45s var(--ez),box-shadow .45s var(--ez)!important}#w .cd:hover .im{transform:translateY(-5px)!important;box-shadow:0 18px 36px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.14)!important}
      #w .cd .im img{transition:transform .8s var(--ez),opacity .4s ease!important}#w .cd:hover .im img{transform:scale(1.045)!important}#w .cd .im img.wl{opacity:0!important}
      #w .cd .nm{transition:transform .45s var(--ez)!important}#w .hr .cd:hover .nm,#w .fvg .cd:hover .nm,#w #gr.fit .cd:hover .nm{transform:translateY(-7px)!important}
      #w .cd:active .im{transform:translateY(-1px) scale(.975)!important;transition-duration:.14s!important}
      #w .cd .fv{transform:translateY(-5px) scale(.9);transition:opacity .25s ease,transform .35s var(--ez),background .2s,border-color .2s!important}#w .cd:hover .fv,#w .cd .fv.on{transform:none}#w .cd .fv:hover{transform:scale(1.08)}#w .cd .fv:active{transform:scale(.9)}
      @keyframes hpop{35%{transform:scale(1.35)}65%{transform:scale(.92)}}#w .fv.pop svg{animation:hpop .45s var(--ez)}
      #w .cd{isolation:isolate}#w .cd.hvc{z-index:6;transform:perspective(800px) translateY(-3px) scale(1.05) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))!important;transition:transform .24s cubic-bezier(.2,.8,.2,1)!important}
      #w .cd.hvc:before{display:block!important;content:'';position:absolute;inset:-7px;z-index:-2;background:none!important;border:0!important;opacity:1!important}
      #w .cd:has(.im):after{display:block!important;content:'';position:absolute;inset:12% -3% -8%;z-index:-1;border-radius:26px;background:var(--cv,none) center/cover!important;filter:blur(22px) saturate(1.5) brightness(1.15);opacity:0;transition:opacity .4s ease!important;pointer-events:none;animation:none!important;border:0!important}#w .cd.hvc:after{opacity:.75}
      #w .cd.hvc .im{transform:none!important;box-shadow:0 8px 16px rgba(0,0,0,.28)!important}#w .cd.hvc:active .im{transform:scale(.97)!important}
      #w .cd.hvc .im img{transform:scale(1.08) translate(var(--px,0),var(--py,0))!important;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .4s ease!important}
      #w .cd .im .gl{display:block!important;position:absolute!important;inset:0!important;width:auto!important;height:auto!important;z-index:3!important;border:0!important;border-radius:inherit;transform:none!important;background:radial-gradient(75% 55% at var(--mx,50%) var(--my,30%),rgba(255,255,255,.17),transparent 72%)!important;opacity:0;transition:opacity .35s ease!important;pointer-events:none;animation:none!important}#w .cd.hvc .im .gl{opacity:1}#w .cd .im .gl:after{display:none!important}
      #w:has(#gr.hub) .hr{overflow:clip!important;overflow-clip-margin:31px}#w:has(#gr.hub) .hs{content-visibility:visible!important}
      #w .pgs .pb{display:inline-grid!important;place-items:center!important;box-sizing:border-box;width:38px!important;min-width:38px!important;height:36px!important;padding:0!important;font-variant-numeric:tabular-nums;transform:none!important}#w .pgs .pb.on{width:52px!important;cursor:default}#w .pgs .nv2:active:not(:disabled){transform:scale(.93)!important}
      /* Descargar: igual que el botón Jugar de la Biblioteca */
      #w .sl .hbt .go{background:#f4f4f6!important;color:#0d0d10!important;font-weight:650!important;letter-spacing:-.01em;border-radius:16px!important;box-shadow:0 0 0 0 rgba(255,255,255,0),0 10px 26px -10px rgba(0,0,0,.6)!important;transform:none!important;transition:background-color .25s ease,box-shadow .35s cubic-bezier(.2,.8,.2,1)!important}
      #w .sl .hbt .go:hover{background:#fff!important;box-shadow:0 0 0 5px rgba(255,255,255,.12),0 14px 30px -10px rgba(0,0,0,.65)!important}
      #w .hs .hg{transition:color .2s!important;transform:none!important}#w .hs .hg:hover{color:#fff!important}#w .hs .hg svg{transition:transform .35s var(--ez)}#w .hs .hg:hover svg{transform:translateX(4px)}
      @keyframes xl{from{opacity:0;transform:translateX(24px)}}@keyframes xr{from{opacity:0;transform:translateX(-24px)}}@keyframes ol{to{opacity:0;transform:translateX(-14px)}}@keyframes or{to{opacity:0;transform:translateX(14px)}}
      .gr.ol,.gr.or{animation-duration:.14s!important;animation-fill-mode:both!important;animation-timing-function:cubic-bezier(.4,0,1,1)!important}
      #hero{transition-duration:.2s,.45s!important}#w .tl,#w .tl *{filter:none!important}#w .tl h1,#w .tl p,#w .tl h1 *{animation:none!important}
      .fvm{animation:fvin .24s cubic-bezier(.22,1,.36,1)!important}.fvd{animation:ef .2s ease}.fvd .fvb{animation:fvbi .32s cubic-bezier(.22,1,.36,1)}@keyframes fvbi{from{opacity:0;transform:translateY(12px) scale(.97)}}
      .bye{pointer-events:none!important}
      /* listas completas (Lanzamientos, Actualizados, Mi lista, resultados): todo entra en la ventana, sin desplazamiento ni juegos cortados; páginas arriba a la derecha */
      #w:not(:has(#gr.hub)){overflow:hidden!important}#w::-webkit-scrollbar{display:none}
      #w #gr.fit{display:flex!important;flex-wrap:wrap!important;gap:var(--fg,16px)!important;align-content:flex-start;grid-template-columns:none!important}#w #gr.fit>a.cd{width:var(--fw)!important;flex:none!important;margin:0!important}#w #gr.fit>.pzf{flex:0 0 100%!important;display:flex!important;gap:8px!important;height:auto!important;margin:0!important}#w #gr.fit>.pzf button{height:34px!important;width:auto!important;border-radius:11px!important;padding:0 14px!important;flex:none!important}#w #gr.fit>a.cd .im{height:calc(var(--fw) * var(--fk,1.38))!important;width:100%!important;aspect-ratio:auto!important}
      #w #gr.fit.scr{max-height:calc(100vh - var(--gt,220px) - 20px);overflow-y:auto;scrollbar-width:none}#w #gr.fit.scr::-webkit-scrollbar{display:none}
      #w .tl:not([style*="none"]){display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:20px}#w .tl .ct{display:none!important}#w .tl h1{font-size:28px!important;letter-spacing:-.01em}#w .tl #ts{font-size:13px;color:#8d8c96}
      #w .tl .ft{margin:0!important;padding:0!important;display:flex!important;gap:6px!important;align-items:center;flex-wrap:nowrap}#w .tl .ft:empty{display:none!important}#w .tl .ft .pe{color:#6d6c76;padding:0 2px}
      #w .tl .ft .pb,#w .tl .ft #mr{all:unset;cursor:pointer;min-width:36px;height:36px;padding:0 10px;box-sizing:border-box;display:grid;place-items:center;border-radius:11px;background:rgba(14,13,17,.5);border:1px solid rgba(255,255,255,.1);color:#cfcfd6;font-weight:600;font-size:13px;line-height:1;transition:background .2s,color .2s}#w .tl .ft .pb:hover:not(:disabled),#w .tl .ft #mr:hover{background:rgba(255,255,255,.1);color:#fff}#w .tl .ft .pb.on{background:#fff;color:#141317;border-color:#fff}#w .tl .ft .pb:disabled{opacity:.35;cursor:default}#w .tl .ft .er{font-size:12px;color:#8d8c96;margin:0!important}
      #w .bar.sc{box-shadow:none!important;background:transparent!important}#w.w{-webkit-mask-image:none!important;mask-image:none!important}
      #w:has(#gr.hub) .sl .sh{-webkit-mask:linear-gradient(180deg,#000 35%,transparent);mask:linear-gradient(180deg,#000 35%,transparent)}
      #w:has(#gr.hub) .sl .bgi:not(.st){filter:blur(26px) saturate(1.3)!important}
      /* repaso visual: nada se mueve al escribir, todo comparte los mismos márgenes */
      #w .ssl,#w .ssl:focus-within{transform:none!important;box-shadow:none!important}#w .ssl:before{display:none!important}#w .ssl:focus-within svg{transform:none!important}#w .ssl:focus-within input::placeholder{opacity:1!important}#w .ssl button#sx,#w .ssl button{margin:-13px 0 0!important;transform:none!important;display:grid;place-items:center;padding:0!important}#w .ssl:not(.has) button#sx{display:none!important}#w .ssl button#sx:before{position:absolute;inset:0;margin:auto}
      #w #tb{gap:10px!important}#w #tb button,#w .ssl{animation:none!important}
      .fvm{background:rgba(22,21,27,.97)!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:16px!important}.fvm button{border-radius:11px!important;font-weight:600!important;font-size:14px!important;color:#ececf1!important}.fvm button.nw{color:#b9b8c2!important;border-radius:0 0 11px 11px!important}.fvm button.rm{color:#f07a8c!important}
      .fvb .fva .c,.fvb .fva .ok{font-weight:600!important;font-size:14px!important}.fvb .fva .ok{background:#e14b63!important;color:#fff!important}.fvb input{background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:12px!important}.fvb input:focus{border-color:rgba(255,255,255,.32)!important}
      #w .fvk .fvs em{position:absolute!important;inset:3px auto auto 0!important;width:52px!important;height:72px!important;margin:0!important;box-sizing:border-box!important;border-radius:8px!important;display:grid!important;place-items:center!important;font-size:0!important;border:1px dashed rgba(255,255,255,.18)!important;background:none!important}
      .sk{background:linear-gradient(100deg,#19181d 30%,#222127 50%,#19181d 70%) 0 0/250% 100%!important}.im .ph,.ph{background:linear-gradient(135deg,#1f1e24,#121116)!important}#w .em,#w .fve0{color:#8d8c96!important}
      #w .pzf button{height:36px!important;border-radius:11px!important}
      #w:has(#gr.hub) #hero{overflow-x:clip!important;overflow-y:visible!important}@media (max-width:1300px){#w:has(#gr.hub) #hero .sl{max-width:none!important;left:0!important;right:0!important;width:100%!important;margin:0!important}}
      @media (max-width:1300px){#w .bar,#w .tl,#w #gr{max-width:calc(100vw - 48px)!important}#w:has(#gr.hub) #hero .tx{padding-left:calc(30px - max(0px,(100vw - 1240px) / 2))!important}}
      @media (max-height:800px){#w #gr.hub .cd .nm b{font-size:12px!important;overflow-wrap:anywhere}#w #gr.hub .cd .fv{width:24px!important;height:24px!important;top:7px!important;right:7px!important;border-radius:8px!important}#w #gr.hub .cd .im .own{font-size:8.5px!important;padding:2px 6px!important;left:7px!important;top:9px!important}}
      #w .hs .hh{margin:10px 0 2px!important;align-items:center!important}#w .hs .hg{margin-right:-14px!important}
      #w #ft .pgs,#w #ft>div,#w .fvpg>div{display:flex!important;gap:6px!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;backdrop-filter:none!important}
      #w #gr.fav{margin-top:26px!important}#w #gr.fav .fvhd{margin:0!important}#w #gr.fav .fvf,#w #gr.fav .fvg{padding:0!important;margin-left:0!important;margin-right:0!important}
      #w:has(#gr.hub) .sl .bgi:not(.st){left:calc(50% - 50vw - 70px)!important;width:calc(100vw + 140px)!important}
      .cd .im{position:relative}.cd .im .own{position:absolute;left:10px;top:10px;z-index:3;white-space:nowrap}.cd:has(.rk) .im .own{left:52px}
      .hr .cd .mi{white-space:nowrap}.hr .cd .mi .dd,.hr .cd .mi i,.hr .cd .mi i+svg{display:none}.cd:has(.nb) .im .own{top:42px}.cd .mi .dd{font-style:normal}
      /* Catálogo: pestañas a la izquierda y buscador a la derecha; espacio para el menú lateral del launcher */

      /* Lanzamientos / Actualizados / Mi lista */
      .tv{height:100%}
      .tvbg,.tvsh{position:fixed;inset:0;pointer-events:none;z-index:-2;overflow:hidden;background:#100f11}
      .tvsh{z-index:-1;background:none}
      .tvbg>div{position:absolute;opacity:0;transition:opacity .6s ease;background-size:cover;background-repeat:no-repeat;background-position:center}.tvbg>div.on{opacity:1}
      .tv-new .tvbg>div,.tv-upd .tvbg>div{inset:-90px;filter:blur(60px)}
      .tv-new .tvsh,.tv-upd .tvsh{background:linear-gradient(rgba(14,13,15,.69),rgba(14,13,15,.94) 70%)}
      .tv-fav .tvbg{--tc:#120d0f;background:#120d0f}.tv-fav .tvbg>div{left:0;right:0;top:0;bottom:25.6vh;background-position:center,center,center,50% 40%}
      .tvst{position:fixed;left:0;top:0;pointer-events:none;color:#fff;font-family:"Segoe UI",system-ui,sans-serif;letter-spacing:-.1px;line-height:1.3;text-align:left}
      .tvleft,.tvpn,.tvupd,.tvfi,.tvrow{pointer-events:auto}
      .tvhr{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:14px;min-height:34px}.tvhr h3{margin:0;font-size:17px;font-weight:700;letter-spacing:-.3px}.tvhl{display:flex;gap:18px;align-items:center;min-width:0}
      .tvpg{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;color:rgba(255,255,255,.65);margin-left:auto;flex:none}.tvpg button{width:34px;height:34px;padding:0;border-radius:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer;transition:background .2s}.tvpg button:hover:not(:disabled){background:rgba(255,255,255,.18)}.tvpg button:disabled{opacity:.4;cursor:default}
      .tvch{display:flex;gap:8px;min-width:0;overflow-x:auto;scrollbar-width:none;padding:2px;margin:-2px}.tvch button{flex:none;height:34px;padding:0 15px;border-radius:11px;display:flex;align-items:center;gap:7px;font:600 13px "Segoe UI",system-ui;background:rgba(255,255,255,.07);color:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:background .2s,color .2s}.tvch button:hover{background:rgba(255,255,255,.16);color:#fff}.tvch button.o{background:#f4f4f6;color:#0c0c0e;border-color:transparent}.tvch em{font-style:normal;opacity:.55}.tvch button.tvadd{width:34px;padding:0;justify-content:center}
      .tvmsg{display:flex;align-items:center;justify-content:center;min-height:246px;color:#a9a8b3;font-size:15px;text-align:center;padding:0 30px}
      .tvc{text-decoration:none;color:#fff;outline:0;min-width:0;cursor:pointer}
      .tvp{position:relative;display:block;border-radius:13px;overflow:hidden;background:#1b181d;box-shadow:inset 0 0 0 1px rgba(255,255,255,.11)}.tvp>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:13px}
      .tvp:after{content:'';position:absolute;inset:0;border-radius:13px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);pointer-events:none}
      .tvc.on>.tvp{outline:3px solid #fff;outline-offset:3px}
      .tvn{display:block;margin-top:9px;white-space:nowrap;overflow:hidden}.tvn b{display:block;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis}.tvn small{display:block;font-size:12px;color:rgba(255,255,255,.58);margin-top:2px;min-height:15px}.tvn small.o{color:#fff}
      .tvleft{position:absolute;left:var(--tl);right:558px;top:96px}.tvg5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:20px 18px}.tvg5 .tvp{height:296px;transition:transform .35s cubic-bezier(.22,1,.36,1)}
      .tvpn{position:absolute;right:32px;top:96px;bottom:46px;width:486px;border-radius:20px;overflow:hidden;background:#0c0c0e;border:1px solid rgba(255,255,255,.1)}.tvpa{position:absolute;left:0;right:0;top:0;height:70%;background:38% 50%/cover no-repeat}.tvpa:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#0c0c0e,transparent 55%)}.tvpn .tvi{position:absolute;left:28px;right:28px;bottom:28px}
      .tvi.in>*{animation:s3in .55s cubic-bezier(.16,1,.3,1) backwards}.tvi.in>:nth-child(2){animation-delay:.05s}.tvi.in>:nth-child(3){animation-delay:.1s}.tvi.in>:nth-child(4){animation-delay:.14s}
      .tvl{display:flex;align-items:flex-end;margin:0;position:relative;flex:none}.tvl img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:left bottom;filter:drop-shadow(0 2px 8px rgba(0,0,0,.65))}.tvl b{font-weight:700;letter-spacing:-.6px;line-height:1.1;text-shadow:0 2px 14px rgba(0,0,0,.65)}
      .tvi>.tvl{height:46px;width:250px;max-width:100%}.tvi>.tvl b{font-size:30px}
      .tvm{display:flex;align-items:center;gap:0;font-size:13px;font-weight:500;color:rgba(255,255,255,.8);min-height:17px;margin-top:14px}.tvm i{font-style:normal}.tvm i:before{content:'\\00a0\\00a0\\2022\\00a0\\00a0'}
      .tvd{width:430px;max-width:100%;margin:9px 0 18px;font-size:14px;line-height:1.55;color:rgba(255,255,255,.83);height:43px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.tvpn .tvd{height:65px;-webkit-line-clamp:3}
      .tvb{display:flex;gap:10px}.tvb .go2{height:42px;font-size:14px;border-radius:13px;font-weight:700}.tvb .go2.s3fc{font-weight:600;font-size:13.5px;padding:0 18px}#w .tvb .s3h.on{color:#fff}#w .tvb .s3h.on svg{fill:currentColor}#w .tvb .s3h{width:42px!important;height:42px!important;border-radius:13px!important;margin:0!important}
      .tvupd{position:absolute;left:var(--tl);right:32px;top:104px}.tvupd .tvhr{margin-bottom:20px}.tvg4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:210px;gap:18px}
      .tvta{position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:15px 17px;border-radius:16px;box-sizing:border-box;background:#1b181d;transition:transform .35s cubic-bezier(.22,1,.36,1)}.tvta.big{grid-column:span 2;grid-row:span 2;padding:26px 28px}.tvta.on{outline:3px solid #fff;outline-offset:3px}
      .tvta>.tvw{position:absolute;inset:0;border-radius:16px;background:50% 30%/cover no-repeat}.tvta>.tvw:after{content:'';position:absolute;inset:0;border-radius:16px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);background:linear-gradient(0deg,rgba(6,6,7,.94),rgba(6,6,7,.63) 28%,rgba(6,6,7,0) 72%)}
      .tvhit{position:absolute;inset:0;z-index:1;border-radius:16px}
      .tvta>.tvl,.tvta>.tvr,.tvta>.tvmi,.tvta>.tvb{position:relative;pointer-events:none}.tvta>.tvb{pointer-events:auto;z-index:2;margin-top:16px}
      .tvta>.tvl{height:40px;width:136px;max-width:100%}.tvta>.tvl b{font-size:22px}.tvta.big>.tvl{height:48px;width:250px}.tvta.big>.tvl b{font-size:34px}
      .tvr{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;font-size:12.5px;color:rgba(255,255,255,.72);min-height:17px}.tvv{display:flex;gap:7px;align-items:center;white-space:nowrap;overflow:hidden}.tvv u{text-decoration:none}.tvv b{color:#fff;font-weight:700}.tvz{flex:none}
      .tvta>.tvmi{position:absolute;top:12px;right:12px;width:28px;height:28px;border-radius:9px;background:rgba(11,11,12,.65);display:flex;align-items:center;justify-content:center;font-style:normal}
      .tvfi{position:absolute;left:var(--tl);bottom:398px;width:440px}.tvfi>.tvl{height:62px;width:200px}
      .tvrow{position:absolute;left:var(--tl);right:32px;top:calc(100% - 368px)}.tvr7{display:flex;gap:15px}.tvrc{width:164px;flex:none;display:block}.tvrc .tvp{height:246px}.tvrc.on{flex:1 1 0;width:auto;margin:0 5px 0 4px;max-width:420px}.tvrc.on .tvn{display:none}
      .tvrc .tvw{position:absolute;inset:0;background:50% 40%/cover no-repeat;opacity:0;transition:opacity .4s}.tvrc .tvw:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,6,7,.88),rgba(6,6,7,0) 66%)}.tvrc.on .tvw{opacity:1}
      .tvwi{position:absolute;left:20px;right:18px;bottom:18px;opacity:0}.tvrc.on .tvwi{opacity:1;transition:opacity .4s .15s}.tvwi>.tvl{height:44px;width:170px;max-width:100%}.tvwi>.tvl b{font-size:19px}.tvwi>.tvm{margin-top:10px}
      .w{padding-left:var(--wt-side,0px)}
      #w .bar.hb{margin-top:6px!important}#w #tb.hubtb{margin-left:16px!important}#w #tb.hubtb .fvc{display:none!important}
      #w .bar{display:flex!important;justify-content:space-between!important;max-width:none!important;margin:0!important;padding:26px 32px 0 4px!important;top:0!important}
      #w .bar>span:first-child{display:none}
      #w #tb.hubtb{order:0!important;flex:none;gap:26px!important}#w .ssb{order:2!important;flex:none!important;width:230px!important;margin:0!important;padding:0!important}#w .ssl kbd,#w .ssl .kb{display:none!important}#w .ssl{width:100%!important;max-width:none!important;height:40px!important;min-height:0!important;box-sizing:border-box;border-radius:12px!important;background:rgba(0,0,0,.3)!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:none!important}#w .ssl input{font-size:13.5px!important;height:auto!important}#w .ssl:before,#w .ssl:after{display:none!important}
      #w .hubtb{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding:0!important;gap:26px!important}
      #w .hubtb .ac,#w .hubtb .hv,#w .hubtb button svg{display:none!important}
      #w #tb.hubtb button{background:none!important;box-shadow:none!important;border:0!important;backdrop-filter:none!important;border-radius:0!important;padding:8px 0!important;margin:0!important;min-width:0!important;height:auto!important;font:600 15px "Segoe UI",system-ui!important;color:rgba(255,255,255,.55)!important;transform:none!important}
      #w #tb.hubtb button:hover,#w #tb.hubtb button.on{color:#fff!important;background:none!important}
      #w:has(#gr.st3){overflow:hidden!important}
      #w:has(#gr.st3) #gr,#w:has(#gr.st3) .tl,#w:has(#gr.st3) .azb,#w:has(#gr.st3) #sp,#w:has(#gr.st3) .up{display:none!important}
      #w:has(#gr.st3) #hero{margin:0!important;padding:0!important;max-width:none!important;height:calc(100vh - 72px)}
      /* buscador: desplegable y vista de resultados */
      .srv{display:none}#w.sr0 .bar,#w.sr0 .ssb{animation:none!important}
      #w.srn .bar,#w.srf .bar{position:relative;z-index:30;animation:none!important;transform:none!important;filter:none!important;backdrop-filter:none!important}
      .srs{position:fixed;inset:0;z-index:20;background:rgba(9,8,10,.56);backdrop-filter:blur(9px);opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s .3s}#w.srn .srs{opacity:1;visibility:visible;transition:opacity .3s ease}
      #w.srn .ssl,#w.srf .ssl{border-color:rgba(255,255,255,.55)!important;background:rgba(10,9,11,.75)!important}
      #w.srn .ssb{width:440px!important}
      .srd{position:fixed;right:32px;top:82px;width:440px;max-width:calc(100vw - 120px);padding:8px;box-sizing:border-box;border-radius:19px;background:rgba(16,14,18,.97);border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 80px rgba(0,0,0,.6);z-index:31;font-family:"Segoe UI",system-ui,sans-serif;color:#fff;line-height:1.3;letter-spacing:-.1px;text-align:left;opacity:0;visibility:hidden;transform:translateY(-10px) scale(.985);transform-origin:100% 0;transition:opacity .18s ease,transform .22s ease,visibility 0s .22s}#w.srn .srd{opacity:1;visibility:visible;transform:none;transition:opacity .22s ease,transform .42s cubic-bezier(.16,1,.3,1)}.srd.fly .srp{visibility:hidden}.srd.op .srr,.srd.op .sra{animation:srrow .46s cubic-bezier(.16,1,.3,1) backwards}.srd.op .srr:nth-child(2){animation-delay:.05s}.srd.op .srr:nth-child(3){animation-delay:.09s}.srd.op .srr:nth-child(4){animation-delay:.13s}.srd.op .srr:nth-child(5){animation-delay:.17s}.srd.op .srr:nth-child(6){animation-delay:.21s}.srd.op .sra{animation-delay:.26s}@keyframes srrow{from{opacity:0;transform:translateY(-12px)}}
      .srr{display:flex;align-items:center;gap:14px;padding:9px 12px;border-radius:13px;color:#fff;text-decoration:none;cursor:pointer;position:relative}.srh{position:absolute;left:8px;right:8px;top:0;border-radius:13px;background:rgba(255,255,255,.12);transition:transform .3s cubic-bezier(.22,.9,.24,1),height .3s,opacity .2s}.srp img{transition:transform .45s cubic-bezier(.22,1,.36,1)}.srr.on .srp img{transform:scale(1.08)}
      .srp{width:40px;height:60px;border-radius:8px;overflow:hidden;background:#1b181d;box-shadow:inset 0 0 0 1px rgba(255,255,255,.11);flex:none;display:block}.srp img{width:100%;height:100%;object-fit:cover;display:block}
      .srt{min-width:0;flex:1}.srt b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.srt small{display:block;font-size:12px;color:rgba(255,255,255,.58);margin-top:2px;min-height:15px}.srt small.o{color:#fff}
      .srdl{width:36px;height:36px;flex:none;border-radius:11px;background:#f4f4f6;color:#0d0d10;display:flex;align-items:center;justify-content:center;font-style:normal;opacity:0;transform:translateX(8px) scale(.8);transition:opacity .2s,transform .3s cubic-bezier(.22,1,.36,1)}.srr.on .srdl{opacity:1;transform:none}
      .sra{display:flex;justify-content:space-between;width:100%;margin-top:6px;padding:14px 12px 8px;background:none;border:0;border-top:1px solid rgba(255,255,255,.09);border-radius:0;color:#fff;font:600 13px "Segoe UI",system-ui;cursor:pointer}.sra em{font-style:normal;color:rgba(255,255,255,.5)}
      .srm{padding:20px 12px;text-align:center;font-size:13.5px;color:#a9a8b3}
      #w.srf{overflow:hidden!important}#w.srf #hero,#w.srf #gr,#w.srf .tl,#w.srf .azb,#w.srf .ft,#w.srf #sp{visibility:hidden}#w.srf #hero *{visibility:hidden!important}
      #w.srf .srv{display:block;position:fixed;inset:0;z-index:25;background:#110e12;overflow:hidden;animation:srfade .3s ease}
      #w.srf .ssb{position:fixed!important;left:var(--sl);top:max(84px,calc(92px * var(--su)));width:calc(440px * var(--su))!important;z-index:31}
      #w.srf .ssl{height:calc(52px * var(--su))!important;border-radius:calc(15px * var(--su))!important}#w.srf .ssl input{font-size:calc(20px * var(--su))!important;font-weight:600!important}
      .srbg,.srsh{position:absolute;inset:0;pointer-events:none}.srbg{bottom:25.6%}.srbg>div{position:absolute;inset:0;background:50% 30%/cover no-repeat;opacity:0;transition:opacity .6s ease}.srbg>div.on{opacity:1}
      .srsh{background:linear-gradient(0deg,#110e12 25%,rgba(17,14,18,0) 70%),linear-gradient(90deg,rgba(17,14,18,.95),rgba(17,14,18,.6) 28%,rgba(17,14,18,0) 62%),linear-gradient(rgba(17,14,18,.75),transparent 25%)}
      .tvfi.srfi{bottom:372px}.tvfi.srfi>.tvl{height:58px;width:210px}
      .tvrow.srrow{top:calc(100% - 346px)}.srrow h3 small{font-weight:500;font-size:13px;color:rgba(255,255,255,.55);margin-left:10px;letter-spacing:0}.srrow .tvhr{margin-bottom:11px}
      .srg{display:flex;gap:16px}.srw{width:150px;flex:none;display:block}.srw .tvp{height:225px}
      @keyframes srfade{from{opacity:0}}
      #w .ssb{transition:width .46s cubic-bezier(.3,.75,.08,1)}#w .ssl{transition:height .5s cubic-bezier(.3,.75,.08,1),border-radius .5s,background .3s,border-color .3s!important}#w .ssl input{transition:font-size .5s cubic-bezier(.3,.75,.08,1)!important}
      .srvg{display:block;position:fixed;inset:0;z-index:25;background:#110e12;overflow:hidden;pointer-events:none}#w:has(.srvg) .bar{position:relative;z-index:30}
      /* pasar de juego a juego */
      .gmr{position:fixed;z-index:26;box-sizing:border-box;border:3px solid #fff;pointer-events:none}.tvc.gl.on>.tvp,.tvta.gl.on{outline-color:transparent!important;transition:none}
      .gmg{pointer-events:none}.gmg .tvb,.gmg .s3b{visibility:hidden}
      .gms{position:absolute;inset:-10% 0;pointer-events:none;background:linear-gradient(90deg,transparent 22%,rgba(255,255,255,.2) 50%,transparent 78%)}.tvta>.tvw{overflow:hidden}
      .tvp>img{transition:transform .7s cubic-bezier(.22,1,.36,1)}.tvc.on:not(.tvrc)>.tvp>img{transform:scale(1.05)}.tr .tvc.on>.tvp>img,.fz.tvc.on>.tvp>img{transform:none!important;transition:none}
      .tvpa{overflow:hidden;isolation:isolate}.srbg{overflow:hidden}.srbg>div,.tv-fav .tvbg>div{transform-origin:50% 100%}.tvpa>i{position:absolute;inset:0;background:38% 50%/cover no-repeat}.tvpa:after{z-index:1}
      /* paso entre pestañas */
      .trg{position:absolute;pointer-events:none}.trg .tvst,.trg .tvst *{pointer-events:none!important}
      .trf{position:fixed;overflow:hidden;pointer-events:none;contain:strict}.trf>i{position:absolute;left:0;right:0;top:0;height:100%;display:block}
      .trl{position:fixed;z-index:3;pointer-events:none;filter:drop-shadow(0 3px 10px rgba(0,0,0,.6))}
      .fz.tvpn,.fz.tvta,.fz .tvp,.fz .s3p{background:transparent!important}.tvpn{transition:border-color .3s}.fz.tvpn{border-color:transparent;transition:none}.fz .tvpa,.fz>.tvw,.fz .tvp>img,.fz .tvw,.fz .s3v,.fz .s3w,.fl{visibility:hidden}
      .tvta.on{transition:transform .35s cubic-bezier(.22,1,.36,1),outline-color .28s}.tvc.on>.tvp{transition:outline-color .28s}.fz.tvta.on,.fz.tvc.on>.tvp{outline-color:transparent;transition:none}.fz .tvp,.fz .s3p{box-shadow:none!important;transition:none}.fz .tvp:after,.fz .s3p u{visibility:hidden}
      .tr .s3bg>div,.tr .tvbg>div{transition:none}.trh .s3bg,.trh .s3sh,.trh .tvbg,.trh .tvsh{visibility:hidden}
      #w #tb.hubtb button{transition:color .4s ease!important}
      .s3{height:100%;display:flex;flex-direction:column;justify-content:flex-end;padding:0 32px 26px 16px}
      .s3bg,.s3sh{position:fixed;inset:0;pointer-events:none;z-index:-2;background:#110e12}
      .s3sh{z-index:-1;background:linear-gradient(90deg,rgba(17,14,18,.92) 0,rgba(17,14,18,.6) 24%,rgba(17,14,18,.05) 56%),linear-gradient(180deg,rgba(17,14,18,.55) 0,rgba(17,14,18,0) 20%,rgba(17,14,18,.05) 42%,rgba(17,14,18,.82) 64%,#110e12 82%)}
      .s3bg>div{position:absolute;inset:0;background:center 20%/cover no-repeat;opacity:0;transition:opacity .7s ease}.s3bg>div.on{opacity:1}
      .s3w8{margin:auto;color:#a9a8b3}
      .s3i{width:min(400px,40vw);margin-bottom:clamp(14px,4.2vh,38px)}.s3i.in>*{animation:s3in .55s cubic-bezier(.16,1,.3,1) backwards}.s3i.in>:nth-child(2){animation-delay:.05s}.s3i.in>:nth-child(3){animation-delay:.1s}.s3i.in>:nth-child(4){animation-delay:.14s}
      @keyframes s3in{from{opacity:0;transform:translateY(10px)}}
      .s3l{height:clamp(44px,9vh,80px);display:flex;align-items:flex-end;margin-bottom:clamp(8px,2.4vh,22px)}.s3l img{max-height:100%;max-width:260px;object-fit:contain;object-position:left bottom;filter:drop-shadow(0 4px 14px rgba(0,0,0,.55))}.s3l b{font:800 30px/1.1 "Segoe UI",system-ui;color:#fff;text-shadow:0 3px 16px rgba(0,0,0,.6)}
      .s3m,.s3cm{display:flex;align-items:center;gap:8px;font-size:13.5px;color:#d5d4da;min-height:21px}.s3m i,.s3cm i{width:3px;height:3px;border-radius:9px;background:currentColor;opacity:.6}
      .s3d{margin:6px 0 16px;font-size:14px;line-height:1.5;color:#dcdbe0;height:42px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
      .s3b{display:flex;gap:10px}.go2,.s3h{display:flex;align-items:center;justify-content:center;gap:9px;height:44px;box-sizing:border-box;border-radius:12px;font:600 14.5px "Segoe UI",system-ui;text-decoration:none;cursor:pointer;background:rgba(20,16,22,.55);border:1px solid rgba(255,255,255,.14);color:#fff;transition:background .25s,transform .35s cubic-bezier(.22,1,.36,1),box-shadow .3s}
      .go2{padding:0 22px}.go2:hover,.s3h:hover{background:rgba(255,255,255,.16);transform:translateY(-1px)}
      .s3go{background:#f4f4f6;border-color:#f4f4f6;color:#0d0d10}.s3go:hover{background:#fff;box-shadow:0 0 0 4px rgba(255,255,255,.14)}
      #w .s3h{position:static!important;width:44px!important;height:44px!important;opacity:1!important;transform:none;border-radius:12px!important;font-style:normal}.s3h svg{width:17px;height:17px}.s3h:not(.on) svg{fill:none;stroke:currentColor;stroke-width:2}.s3h.on{color:#ff6b86}
      .s3hd{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}.s3hd h3{margin:0;font:700 16px "Segoe UI",system-ui;color:#fff}
      .s3all{display:flex;align-items:center;gap:4px;background:none;border:0;cursor:pointer;font:600 13px "Segoe UI",system-ui;color:#a9a8b3}.s3all:hover{color:#fff}
      .s3r{--ch:clamp(120px,20vh,181px);display:flex;gap:9px;height:var(--ch);margin-bottom:clamp(14px,3.4vh,30px)}
      .s3c{flex:1 1 0;min-width:0;display:flex;flex-direction:column;text-decoration:none;color:#fff;outline:0;transition:flex-grow .55s cubic-bezier(.22,1,.36,1)}.s3c.on{flex-grow:2.1}
      .s3p{position:relative;display:block;height:72%;border-radius:12px;overflow:hidden;background:#1b181d;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition:height .55s cubic-bezier(.22,1,.36,1),box-shadow .3s}
      .s3c.on .s3p{height:100%;box-shadow:0 0 0 3px #fff,0 16px 40px rgba(0,0,0,.6)}
      .s3v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%;transition:opacity .4s}.s3v:not([src]){opacity:0}
      .s3w{position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .45s}.s3w:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(0,0,0,.82))}
      .s3c.on .s3w{opacity:1}.s3c.on .s3v{opacity:0}
      .s3cl,.s3cm{position:absolute;left:20px;right:14px;opacity:0;transition:opacity .25s}.s3c.on .s3cl,.s3c.on .s3cm{opacity:1;transition:opacity .4s .2s}
      .s3cl{bottom:44px;height:34%;display:flex;align-items:flex-end}.s3cl img{max-height:100%;max-width:62%;object-fit:contain;object-position:left bottom}.s3cl b{font:800 17px/1.15 "Segoe UI",system-ui}
      .s3cm{bottom:18px;font-size:13px}
      .s3p u{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.85);transform-origin:left;transform:scaleX(0)}
      .s3n{display:block;padding-top:8px;transition:opacity .25s;white-space:nowrap;overflow:hidden}.s3c.on .s3n{opacity:0;height:0;padding:0}
      .s3n b{display:block;font:600 13px "Segoe UI",system-ui;overflow:hidden;text-overflow:ellipsis}.s3n small{display:block;font-size:12px;color:#9b99a3;min-height:18px}
      .s3gr{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
      .s3g{position:relative;overflow:hidden;height:clamp(44px,6.9vh,62px);border:1px solid rgba(255,255,255,.1);border-radius:12px;background:#1b181d;cursor:pointer;text-align:left;padding:0 0 0 16px;color:#fff;font:700 14px "Segoe UI",system-ui;transition:border-color .25s,transform .35s cubic-bezier(.22,1,.36,1)}
      .s3g s{position:absolute;inset:0 0 0 34%;background:center 25%/cover no-repeat;opacity:.55;transition:opacity .3s;-webkit-mask-image:linear-gradient(90deg,transparent,#000 55%);mask-image:linear-gradient(90deg,transparent,#000 55%)}
      .s3g span{position:relative}.s3g:hover{border-color:rgba(255,255,255,.55);transform:translateY(-2px)}.s3g:hover s{opacity:.95}
    </style>
    <div class="base"></div>${AMB}
    <div class="sp" id="sp"></div><button class="up" id="up">↑</button><div class="w" id="w"><div class="bar fg hb ss1"><span></span><div class="tbw hubtb" id="tb"><span class="ac"></span>${fgTabs(tabs)}</div><div class="ssb" id="ssb"><label class="ssl"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="sq" placeholder="Buscar" spellcheck="false" autocomplete="off"><kbd>/</kbd><button id="sx" type="button" aria-label="Borrar">×</button></label></div></div>
      <div id="hero"></div>
      <div class="tl"><div><h1 id="tt"></h1><p id="ts"></p></div><div class="ct"><div class="sr"><input id="q" placeholder="Buscar en la lista…"><span class="kb">/</span></div></div></div>
      <div class="azb" id="az"></div><div class="gr" id="gr"></div><div class="ft" id="ft"></div></div>`;
    const $ = (x) => sh.querySelector(x), w = $('#w'), gr = $('#gr'), ft = $('#ft'), hero = $('#hero');
    try { const tl0 = sh.querySelector('.tl'); if (tl0) tl0.appendChild(ft); } catch (e) {}
    const fitGr = () => { try {
        const cs = [...gr.querySelectorAll(':scope > a.cd')]; if (gr.classList.contains('hub') || !cs.length) { gr.classList.remove('fit', 'scr'); return; }
        gr.classList.add('fit'); let bc = 0; const gcs = getComputedStyle(gr), W = gr.clientWidth - (parseFloat(gcs.paddingLeft) || 0) - (parseFloat(gcs.paddingRight) || 0) - 2, top = gr.getBoundingClientRect().top - w.getBoundingClientRect().top, pz = gr.querySelector(':scope > .pzf'), H = w.clientHeight - top - 22 - (pz ? pz.offsetHeight + 16 : 0), n0 = cs.length, n = Math.max(n0, 12), g = 16; let best = 0;
        for (let c = 1; c <= n; c++) { if (n === 12 && 12 % c) continue; const fw = Math.min(210, (W - (c - 1) * g) / c), rows = Math.ceil(n / c), nh = rows * fw * 1.38 + (rows - 1) * g; if (nh <= H && fw > best) { best = fw; bc = c; } }
        const scr = best < 112; if (scr) best = Math.max(120, Math.min(170, (W - 7 * g) / 8));
        best = Math.floor(best) - 1; { const cols = scr || !bc ? Math.max(1, Math.floor((W + g) / (best + 1 + g))) : bc; gr.style.setProperty('--fg', (cols > 1 ? Math.max(g, Math.min(24, (W + 1 - cols * best) / (cols - 1))) : g) + 'px'); } gr.style.setProperty('--fw', best + 'px'); { const c = bc || 6, rw = Math.ceil(n / c), k = scr ? 1.38 : Math.max(1.38, Math.min(1.5, (H - (rw - 1) * g) / rw / best)); gr.style.setProperty('--fk', k.toFixed(3)); } gr.style.setProperty('--gt', Math.round(gr.getBoundingClientRect().top) + 'px'); gr.classList.toggle('scr', scr);
      } catch (e) {} };
    { let fr = 0; const q2 = () => { cancelAnimationFrame(fr); fr = requestAnimationFrame(fitGr); }; new MutationObserver(q2).observe(gr, { childList: true }); window.addEventListener('resize', q2); }
    w.classList.add('pre'); let recDone = false;
    /* precarga al apoyar el mouse sobre un juego: página, información e imágenes quedan listas antes del clic */
    { const warm = new Set(); let wt = 0; const pre = (a) => { const h = a && a.href; if (!h || warm.has(h) || warm.size > 60) return; warm.add(h); try { const t = (a.querySelector('.nm b') || {}).textContent || ''; if (t) console.log('__WT_GIP__' + JSON.stringify({ name: shortT(clean(t)) })); } catch (e) {} try { fetch(h, { credentials: 'include' }).catch(() => {}); } catch (e) {} };
      sh.addEventListener('pointerover', (e) => { const a = e.target.closest && e.target.closest('a.cd, a.go'); clearTimeout(wt); if (a) wt = setTimeout(() => pre(a), 140); });
      window.__wtWarm = pre;
      /* información de los juegos a la vista: se pide de a una, sin apuro, para que al abrirlos ya esté */
      const seen = new Set(), q = []; let qt = 0; const pump = () => { if (qt || !q.length) return; qt = setTimeout(() => { qt = 0; const n = q.shift(); if (n) { try { console.log('__WT_GIP__' + JSON.stringify({ name: n })); } catch (e) {} } pump(); }, 350); };
      const infoFor = (list) => { for (const a of list) { const t = ((a.querySelector('.nm b') || {}).textContent || '').trim(); if (!t) continue; const n = shortT(clean(t)); if (seen.has(n) || seen.size > 120) continue; seen.add(n); q.push(n); } pump(); };
      window.__wtInfoVis = () => { try { if (cur === 'hub') return; else infoFor([...gr.querySelectorAll('a.cd')].slice(0, 6)); } catch (e) {} }; }
    sh.addEventListener('error', (e) => { const i = e.target; if (!i || i.tagName !== 'IMG') return; i.classList.add('bad'); const im = i.closest('.im'); if (im && !im.querySelector('.ph')) { const cd = i.closest('.cd'), b = document.createElement('b'); b.className = 'ph'; b.dataset.err = 1; b.textContent = (((cd && cd.querySelector('.nm b')) || {}).textContent || '').charAt(0); im.insertBefore(b, i); } }, true);
    sh.addEventListener('load', (e) => { const i = e.target; if (!i || i.tagName !== 'IMG' || !i.classList.contains('bad')) return; i.classList.remove('bad'); const b = i.parentNode && i.parentNode.querySelector('.ph[data-err]'); if (b) b.remove(); }, true);
    { const t0 = Date.now(), img = (u) => new Promise((ok) => { if (!u) return ok(); const i = new Image(); i.onload = i.onerror = () => ok(); i.src = u; }), urlOf = (e) => { const m = e && /url\(["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage || ''); return m ? m[1] : ''; };
      const go = () => { if (!w.classList.contains('pre')) return; w.classList.remove('pre'); void w.offsetWidth; w.classList.add('ent'); setTimeout(() => w.classList.remove('ent'), 2800); setTimeout(() => window.__wtInfoVis && window.__wtInfoVis(), 1200); };
      const chk = async () => { if (!w.classList.contains('pre')) return; if (Date.now() - t0 > 2200) return go(); if (cur !== 'hub') return go();
        const bg = hero.querySelector('.s3bg > div'); if (!bg) return setTimeout(chk, 90);
        await Promise.race([img(urlOf(bg)), new Promise((z) => setTimeout(z, 900))]); go(); };
      setTimeout(chk, 60); }
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: w, threshold: 0.04, rootMargin: '0px 0px 120px 0px' }) : null;
    const imW = (n) => { if (n.nodeType !== 1) return; (n.tagName === 'IMG' ? [n] : [...n.querySelectorAll('.im img')]).forEach((x) => { if (!x.complete && !x.classList.contains('wl')) x.classList.add('wl'); }); };
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(imW))).observe(gr, { childList: true, subtree: true });
    ['load', 'error'].forEach((ev) => gr.addEventListener(ev, (e) => { if (e.target.classList) e.target.classList.remove('wl'); }, true));
    const mvC = () => gr.classList.contains('xl') ? ' xl' : gr.classList.contains('xr') ? ' xr' : '';
    const arm = () => gr.querySelectorAll('.rv:not(.in):not([data-a])').forEach((e, i) => { e.dataset.a = 1; e.style.transitionDelay = Math.min(i, 16) * 22 + 'ms'; setTimeout(() => { e.style.transitionDelay = ''; }, 1400); io ? io.observe(e) : e.classList.add('in'); });
    let RS = { q: '', items: [] }; let selL = ''; let srClose = () => {}, srArt = () => {};
    const filt = () => { const it = (ST[cur].items || []), qq = q.trim().toLowerCase(); if (!qq) return it; if (cur === 'new') return RS.q === qq ? RS.items : []; const loc = it.filter((c) => c.title.toLowerCase().includes(qq)); if (RS.q !== qq) return loc; const have = new Set(loc.map((c) => c.href)); return loc.concat(RS.items.filter((c) => !have.has(c.href))); };
    const pill = () => { const b = sh.querySelector('#tb button.on'), p = sh.querySelector('#tb .ac'); if (b && p) { p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px'; } };
    const shotCache = {};
    const shotOf = (href) => shotCache[href] || (shotCache[href] = fetch(href, { credentials: 'include' }).then((r) => { if (!r.ok && r.status !== 404) throw 0; return r.ok ? r.text() : ''; }).then((t) => { if (!t) return ''; const doc = new DOMParser().parseFromString(t, 'text/html'), og = (doc.querySelector('meta[property="og:image"]') || {}).content || '', root = doc.querySelector('.entry-content, .post-content, article') || doc.body; const us = [...root.querySelectorAll('img')].map((i) => i.getAttribute('data-lazy-src') || i.getAttribute('data-src') || i.getAttribute('src') || '').filter((u) => u && !/^data:/.test(u) && !/logo|avatar|emoji|icon|gravatar|banner|button|badge/i.test(u)).map((u) => { try { return new URL(u, href).href; } catch (e) { return ''; } }).filter((u, i, a) => u && u !== og && a.indexOf(u) === i); return us[1] || us[0] || ''; }).catch(() => { delete shotCache[href]; return ''; }));
    const covC = {}; let PM = {}; try { PM = JSON.parse(localStorage.getItem('wt_sr_meta_v1') || '{}') || {}; } catch (e) {} let pmT = 0;
    const PMS = (h, m) => { if (m && (m.img || m.desc)) { PM[h] = m; clearTimeout(pmT); pmT = setTimeout(() => { try { const ks = Object.keys(PM); if (ks.length > 2500) ks.slice(0, ks.length - 2000).forEach((x) => delete PM[x]); localStorage.setItem('wt_sr_meta_v1', JSON.stringify(PM)); } catch (e) {} }, 1500); } return m; };
    const metaOf = (href) => covC[href] || (covC[href] = PM[href] ? Promise.resolve(PM[href]) : fetch(href, { credentials: 'include' }).then((r) => { if (!r.ok && r.status !== 404) throw 0; return r.ok ? r.text() : ''; }).then((t) => {
      if (!t) return {}; const doc = new DOMParser().parseFromString(t, 'text/html'), ab = (u) => { try { return u ? new URL(u, href).href : ''; } catch (e) { return ''; } };
      let u = (doc.querySelector('meta[property="og:image"]') || {}).content || ''; if (!u) { const im = doc.querySelector('.entry-content img, article img'); u = im ? (im.getAttribute('data-lazy-src') || im.getAttribute('data-src') || im.getAttribute('src') || '') : ''; }
      const root = doc.querySelector('.entry-content, .post-content, article') || doc.body, h1 = doc.querySelector('h1'), full = T(root), head = T(h1) + ' ' + full.slice(0, 3000);
      const vm = /\bv\s*(\d+(?:\.\d+)+)/i.exec(head), szm = /(?:game\s+)?(?:download\s+)?size\s*[:\-]?\s*(?:~|approx\.?\s*)?([\d.,]+\s*(?:GB|MB|TB))/i.exec(full), tm = doc.querySelector('time');
      const cats = [...doc.querySelectorAll('a[rel~=tag], a[rel~=category], .post-cat a, .meta-category a, .post-categories a')].map(T).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 2);
      let desc = ''; for (const p of root.querySelectorAll('p')) { const x = T(p); if (x.length > 70 && !/download|size|requirement|install|password|discord|mirror|^(os|cpu|ram)/i.test(x.slice(0, 80))) { desc = x.length > 190 ? x.slice(0, 187).replace(/\s+\S*$/, '') + '…' : x; break; } }
      return PMS(href, { img: ab(u), ver: vm ? 'v' + vm[1] : '', size: szm ? szm[1].replace(/\s+/g, ' ').toUpperCase() : '', date: tm ? T(tm) : '', cats, desc });
    }).catch(() => { delete covC[href]; return {}; }));
    const coverOf = (href) => metaOf(href).then((m) => m.img || '');
    const allItems = () => Object.values(ST).flatMap((x) => (x.pages && Object.keys(x.pages).length ? Object.values(x.pages).flat() : (x.items || []))).concat(RS.items);
    const covQ = []; let covBusy = 0;
    const covPump = () => { while (covBusy < 4 && covQ.length) { const cd = covQ.shift(); covBusy++; metaOf(cd.href).then((m) => { const it = allItems().find((c) => c.href === cd.href); if (it) { it.m = m; if (m.img) it.img = m.img; }
      if (cd.classList.contains('up2') || cd.classList.contains('alr')) { if (it) { const t = document.createElement('div'); t.innerHTML = row(it, +cd.dataset.i, cur === 'all'); const n = t.firstChild; n.classList.add('in'); n.dataset.cv = 1; n.style.opacity = '0'; cd.replaceWith(n); requestAnimationFrame(() => { n.style.transition = 'opacity .7s'; n.style.opacity = '1'; }); } return; }
      const ph = cd.querySelector('.ph'); if (m.img && ph) { const im = new Image(); im.onload = () => { const t = document.createElement('img'); t.src = m.img; t.alt = ''; t.style.cssText = 'opacity:0;transition:opacity .8s'; ph.replaceWith(t); requestAnimationFrame(() => { t.style.opacity = '1'; }); }; im.src = m.img; } }).finally(() => { covBusy--; covPump(); }); } };
    const ioC = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { ioC.unobserve(e.target); covQ.push(e.target); covPump(); } }), { root: w, rootMargin: '400px' }) : null;
    /* Arte nítido de Steam para el destacado: el launcher busca el juego en Steam y devuelve su appid (el resultado queda guardado) */
    const HRm = {};
    let SAm = {}; try { SAm = JSON.parse(localStorage.getItem('wt_sr_sa_v1') || '{}') || {}; } catch (e) {}
    let HI = [];
    const SAB = 'https://cdn.cloudflare.steamstatic.com/steam/apps/';
    let GRm = {}; try { GRm = JSON.parse(localStorage.getItem('wt_sr_gr_v1') || '{}') || {}; } catch (e) {}
    const saApply = (href, alt) => { const app = SAm[href]; if (!app && !HRm[href]) return; const src = alt || (app ? SAB + app + '/library_hero.jpg' : HRm[href]); const im = new Image(); im.onerror = () => { if (!alt && HRm[href] && src !== HRm[href]) saApply(href, HRm[href]); }; im.onload = () => { if (im.naturalWidth < 900 && !alt && HRm[href]) { saApply(href, HRm[href]); return; } const j = HI.findIndex((c) => c.href === href); if (j < 0) return; const sl = hero.querySelectorAll('.sl')[j]; if (!sl) return; const b = sl.querySelector('.bgi'); if (b.dataset.src !== src) { b.dataset.src = src; b.style.backgroundImage = 'url(\'' + src + '\')'; } b.classList.add('shot', 'st'); if (!app) return; const dd = hero.querySelectorAll('.dots button')[j]; if (dd) { const th = new Image(); th.onload = () => { dd.dataset.st = 1; dd.style.backgroundImage = 'url(\'' + th.src + '\')'; }; th.src = SAB + app + '/header.jpg'; } }; im.src = src; };
    const saReq = (c) => { if (SAm[c.href]) saApply(c.href); if (SAm[c.href] !== undefined && HRm[c.href] !== undefined) return; try { console.log('__WT_SA__ ' + JSON.stringify({ id: c.href, name: shortT(clean(c.title)), hero: 1 })); } catch (e) {} };
    /* Carátulas de las tarjetas: la portada vertical oficial de Steam (library_600x900) en lugar de la imagen de SteamRip */
    const saPend = new Map(), saQ = []; let saBusy = 0;
    const saCovApply = (href) => { const app = SAm[href], grd = GRm[href] || ''; if (!app && !grd) return; gr.querySelectorAll('a.cd, a.up2, a.alr').forEach((cd) => { if (cd.getAttribute('href') !== href || cd.dataset.sv) return; const u = grd || (SAB + app + '/library_600x900.jpg'), im = new Image(); im.onload = () => { if (im.naturalWidth < 300 || cd.dataset.sv) return; const old = cd.querySelector('.im img, .ucv img, .acv img'), ph = cd.querySelector('.im .ph, .ucv .ph, .acv .ph'); const tg = old || ph; if (!tg) return; cd.dataset.sv = 1; const t = document.createElement('img'); t.alt = ''; t.src = u; t.style.cssText = 'opacity:0;transition:opacity .5s'; tg.replaceWith(t); requestAnimationFrame(() => { t.style.opacity = '1'; }); }; im.src = u; }); };
    const saPump = () => { while (saBusy < 4 && saQ.length) { const x = saQ.shift(); if (SAm[x.id] !== undefined) { saCovApply(x.id); continue; } saBusy++; const tm = setTimeout(() => { if (saPend.delete(x.id)) { saBusy--; saPump(); } }, 9000); saPend.set(x.id, tm); try { console.log('__WT_SA__ ' + JSON.stringify(x)); } catch (e) {} } };
    const ioS = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; ioS.unobserve(e.target); const cd = e.target, href = cd.getAttribute('href'); if (!href) return; if (SAm[href] !== undefined) { saCovApply(href); return; } const it = allItems().find((c) => c.href === href); const nm = shortT((it && it.title) || (cd.querySelector('.nm b') || {}).textContent || ''); if (nm) { saQ.push({ id: href, name: nm }); saPump(); } }), { root: w, rootMargin: '300px 300px 300px 300px' }) : null;
    const coverArm = () => { if (ioS) gr.querySelectorAll('a.cd:not([data-sc]), a.up2:not([data-sc]), a.alr:not([data-sc])').forEach((cd) => { cd.dataset.sc = 1; ioS.observe(cd); }); };
    let cvT = 0; new MutationObserver(() => { clearTimeout(cvT); cvT = setTimeout(coverArm, 80); }).observe(gr, { childList: true, subtree: true });
    window.__wtSA = (r) => { if (!r || !r.id) return; SAm[r.id] = r.app || 0; if (r.hero !== undefined) HRm[r.id] = r.hero || ''; if (cur === 'hub') setTimeout(() => sPaint(r.id), 0); else setTimeout(() => tvPaint(r.id), 0); setTimeout(() => srArt(), 0); if (r.grid) { GRm[r.id] = r.grid; try { const ks = Object.keys(GRm); if (ks.length > 2000) ks.slice(0, 600).forEach((x) => delete GRm[x]); localStorage.setItem('wt_sr_gr_v1', JSON.stringify(GRm)); } catch (e) {} } { const tm = saPend.get(r.id); if (tm !== undefined) { clearTimeout(tm); saPend.delete(r.id); saBusy--; saPump(); } } try { const ks = Object.keys(SAm); if (ks.length > 1500) ks.slice(0, 500).forEach((x) => delete SAm[x]); localStorage.setItem('wt_sr_sa_v1', JSON.stringify(SAm)); } catch (e) {} saApply(r.id); saCovApply(r.id); };
    let heroT = 0, heroTok = 0;
    /* Recomendación del día: un juego de una lista curada de grandes juegos; el mismo para todos cada día (se busca en el Catálogo y se guarda hasta el día siguiente) */
    const REC_L = ["Sifu", "Grand Theft Auto San Andreas", "Tunic", "Wo Long Fallen Dynasty", "Horizon Zero Dawn", "Borderlands 2", "Hotline Miami", "Jusant", "Ori and the Will of the Wisps", "Forza Horizon 5", "Cities Skylines", "Mass Effect Legendary Edition", "Hollow Knight", "Batman Arkham Knight", "Resident Evil Village", "Undertale", "Final Fantasy XVI", "Metal Gear Solid V The Phantom Pain", "Tekken 8", "Ghost of Tsushima", "Stardew Valley", "Total War Warhammer III", "Marvel's Guardians of the Galaxy", "Subnautica", "Unravel Two", "Rise of the Ronin", "What Remains of Edith Finch", "It Takes Two", "Cyberpunk 2077", "Returnal", "Deathloop", "Sackboy A Big Adventure", "Clair Obscur Expedition 33", "Civilization VI", "Hogwarts Legacy", "Dead Space", "Age of Empires II Definitive Edition", "Enter the Gungeon", "Far Cry 5", "Middle-earth Shadow of War", "Battlefield 1", "Slay the Spire", "Frostpunk 2", "Divinity Original Sin 2", "Risk of Rain 2", "Devil May Cry 5", "L.A. Noire", "Microsoft Flight Simulator", "Pentiment", "Marvel's Spider-Man Remastered", "Crash Bandicoot 4", "Firewatch", "Until Dawn", "Alan Wake 2", "Titanfall 2", "Death Stranding 2", "Split Fiction", "Little Nightmares", "Uncharted Legacy of Thieves Collection", "Resident Evil 7 Biohazard", "Silent Hill f", "Assassin's Creed Odyssey", "Dark Souls III", "Control", "Prey", "Baldur's Gate 3", "The Last of Us Part I", "RimWorld", "Code Vein", "Resident Evil 4", "Batman Arkham City", "Assassin's Creed Black Flag", "Halo The Master Chief Collection", "Hades", "Spyro Reignited Trilogy", "Hi-Fi Rush", "Monster Hunter World", "Cuphead", "Half-Life Alyx", "Marvel's Spider-Man 2", "A Plague Tale Innocence", "Stellar Blade", "The Witcher 2", "Sekiro Shadows Die Twice", "Mortal Shell", "Limbo", "Pizza Tower", "Crusader Kings III", "Call of Duty Modern Warfare", "Mortal Kombat 1", "Metaphor ReFantazio", "Dead Cells", "Stray", "Dirt Rally 2.0", "Resident Evil 2", "Mafia II", "The Binding of Isaac Rebirth", "Dishonored", "Middle-earth Shadow of Mordor", "Dying Light 2", "Doom Eternal", "Ratchet and Clank Rift Apart", "Doom The Dark Ages", "Minecraft", "Metro Last Light Redux", "Star Wars Jedi Survivor", "The Outer Worlds", "Ninja Gaiden 2 Black", "A Plague Tale Requiem", "Return of the Obra Dinn", "Factorio", "Rise of the Tomb Raider", "Dying Light", "Assassin's Creed Shadows", "Nioh 2", "Dishonored 2", "Psychonauts 2", "God of War", "Red Dead Redemption 2", "Final Fantasy VII Remake", "Dragon's Dogma 2", "Nier Automata", "Life is Strange", "Hollow Knight Silksong", "Ori and the Blind Forest", "Need for Speed Heat", "Kingdom Come Deliverance", "Deep Rock Galactic", "Kena Bridge of Spirits", "Far Cry 6", "Stellaris", "Balatro", "Metro 2033 Redux", "Ghostrunner", "The Elder Scrolls V Skyrim", "Terraria", "Max Payne 3", "Sonic Frontiers", "Mafia Definitive Edition", "Street Fighter 6", "Atomfall", "The Evil Within 2", "Death Stranding", "Persona 5 Royal", "Remnant II", "Lego Star Wars The Skywalker Saga", "Alien Isolation", "Katana Zero", "Sleeping Dogs", "Borderlands 3", "Gears 5", "Wolfenstein II The New Colossus", "Silent Hill 2", "Resident Evil Requiem", "Spiritfarer", "Lords of the Fallen", "Tomb Raider", "Two Point Hospital", "Fallout 4", "Red Dead Redemption", "Atomic Heart", "Valheim", "Kingdom Come Deliverance II", "Half-Life 2", "Monster Hunter Rise", "Senua's Saga Hellblade II", "God of War Ragnarok", "Horizon Forbidden West", "Grand Theft Auto V", "Watch Dogs 2", "Sea of Thieves", "South of Midnight", "Final Fantasy XV", "Hellblade Senua's Sacrifice", "Indiana Jones and the Great Circle", "Assassin's Creed Valhalla", "Metro Exodus", "Gears of War 4", "Portal 2", "Lies of P", "Disco Elysium", "Planet Coaster", "Avowed", "Days Gone", "Marvel's Spider-Man Miles Morales", "Star Wars Jedi Fallen Order", "Doom", "Black Myth Wukong", "Inside", "Tom Clancy's Splinter Cell", "Rayman Legends", "Ghost of Yotei", "Little Nightmares II", "Elden Ring", "F1 24", "BioShock Infinite", "Assassin's Creed Origins", "Dragon Age Inquisition", "Celeste", "XCOM 2", "The Witcher 3 Wild Hunt", "Outer Wilds", "Forza Horizon 4", "Satisfactory", "Detroit Become Human", "Gris", "Grand Theft Auto IV", "The Wolf Among Us", "Heavy Rain", "Vampire Survivors", "S.T.A.L.K.E.R. 2", "Tiny Tina's Wonderlands", "The Quarry", "Monster Hunter Wilds", "Starfield", "Age of Empires IV", "Frostpunk", "Hades II", "BioShock", "Euro Truck Simulator 2", "Shadow of the Tomb Raider", "Bully", "Hitman 3", "Fallout New Vegas"];
    let REC = null;
    const recDay = () => Math.floor((Date.now() - 3 * 36e5) / 864e5);
    const recLoad = async () => {
      const d = recDay(); try { const c = JSON.parse(localStorage.getItem('wt_sr_rec_v2') || 'null'); if (c && c.d === d && c.c) { REC = c.c; if (cur === 'hub') drawHero(); recDone = true; try { console.log('__WT_GIP__' + JSON.stringify({ name: shortT(clean(c.c.title)) })); } catch (e) {} return; } } catch (e) {}
      for (let k = 0; k < 6; k++) {
        const name = REC_L[(d + k * 37) % REC_L.length], nn = ownN(name);
        try { const az = azFind(await azWait(), name), h0 = az.find((c) => ownN(shortT(clean(c.title))) === nn); if (h0) { REC = h0; try { localStorage.setItem('wt_sr_rec_v2', JSON.stringify({ d, c: h0 })); } catch (e) {} if (cur === 'hub') drawHero(); recDone = true; try { console.log('__WT_GIP__' + JSON.stringify({ name: shortT(clean(h0.title)) })); } catch (e) {} return; } } catch (e) {}
        try {
          const r = await fetch(location.origin + '/?s=' + encodeURIComponent(name).replace(/%20/g, '+'), { credentials: 'include' }); if (!r.ok) continue;
          const cs = cardsFrom(new DOMParser().parseFromString(await r.text(), 'text/html'), r.url || location.href);
          const hit = cs.find((c) => c.img && ownN(shortT(clean(c.title))) === nn) || cs.find((c) => c.img && ownN(shortT(clean(c.title))).startsWith(nn));
          if (hit) { REC = hit; try { localStorage.setItem('wt_sr_rec_v2', JSON.stringify({ d, c: hit })); } catch (e) {} if (cur === 'hub') drawHero(); recDone = true; try { console.log('__WT_GIP__' + JSON.stringify({ name: shortT(clean(hit.title)) })); } catch (e) {} return; }
        } catch (e) {}
      }
      recDone = true;
    };
    const drawHero = () => {
      clearInterval(heroT); if (cur === 'hub') { drawStore(); return; } if (tvOn()) { tvDraw(); return; } tvClear(); hero.__sig = ''; const K = cur; const it = cur === 'hub' && REC ? [REC] : (ST[K].items || []).filter((c) => c.img).slice(0, 5);
      if (!it.length || q || K === 'all' || K === 'gen' || (ST[K].cur || 1) > 1) { hero.innerHTML = ''; return; }
      hero.innerHTML = '<div class="hero">' + it.map((c, i) => '<div class="sl' + (i ? '' : ' on') + '"><div class="bgi" style="background-image:url(\'' + esc(c.img) + '\')"></div><div class="sh"></div><div class="tx"><small class="k">' + (K === 'top' ? 'Top ' + (i + 1) + ' · ' : '') + (cur === 'hub' && REC ? 'Recomendación del día' : esc(tabs.find((x) => x.k === K).sub)) + '</small><h2>' + [...(cur === 'hub' && REC ? shortT(clean(c.title)) : c.title)].map((ch, n) => '<span style="--c:' + n + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>').join('') + '</h2><div class="chp" data-m="' + i + '"></div><p class="dsc" data-m="' + i + '"></p><div class="hbt"><a class="go" href="' + esc(c.href) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>Descargar</a><i class="fv hfv' + (FV.i[c.href] ? ' on' : '') + '" role="button" data-fv="' + esc(c.href) + '" data-t="' + esc(c.title) + '" data-im="' + esc(c.img || '') + '">' + (FV.i[c.href] ? '✓ En Mi lista' : '＋ Mi lista') + '</i></div></div><div class="ps"><img src="' + esc(c.img) + '" alt=""></div></div>').join('') + '<div class="dots">' + it.map((c, i) => '<button data-i="' + i + '" class="' + (i ? '' : 'on') + '" style="background-image:url(\'' + esc(c.img) + '\')"><i>' + esc(c.title) + '</i></button>').join('') + '</div></div>';
      const tok0 = heroTok + 1; it.forEach((c, i) => metaOf(c.href).then((m) => { if (tok0 !== heroTok || !m) return; const sl = hero.querySelectorAll('.sl')[i]; if (!sl) return; const ch = sl.querySelector('.chp'), ds = sl.querySelector('.dsc'); const L = [m.ver, m.size, ...(m.cats || [])].filter(Boolean); if (ch && L.length) ch.innerHTML = L.map((x) => '<em>' + esc(x) + '</em>').join(''); if (ds && m.desc) ds.textContent = m.desc; }));
      HI = it; it.forEach((c) => saReq(c));
      it.forEach((c, j) => { if (c.img) return; Promise.resolve(shotOf(c.href)).then((u) => { if (!u || typeof u !== 'string') return; c.img = u; const b = hero.querySelectorAll('.sl .bgi')[j]; if (b && !b.classList.contains('st')) b.style.backgroundImage = 'url(\'' + u + '\')'; }).catch(() => {}); });
      const tok = ++heroTok; it.forEach((c, i) => shotOf(c.href).then((u) => { if (!u || tok !== heroTok) return; const im = new Image(); im.onload = () => { const sl = hero.querySelectorAll('.sl')[i]; if (!sl || tok !== heroTok) return; const b = sl.querySelector('.bgi'); if (b.classList.contains('st')) return; b.style.backgroundImage = 'url(\'' + u + '\')'; b.classList.add('shot'); /* si no llega un fondo oficial, la captura del juego se muestra nítida en vez de quedar difuminada */ if (im.naturalWidth >= 900) setTimeout(() => { if (b.isConnected) b.classList.add('st'); }, 2500); const dd = hero.querySelectorAll('.dots button')[i]; if (dd && !dd.dataset.st) dd.style.backgroundImage = 'url(\'' + u + '\')'; }; im.src = u; }));
      let i0 = 0; const go = (i) => { i0 = (i + it.length) % it.length; hero.querySelectorAll('.sl').forEach((e, k) => e.classList.toggle('on', k === i0)); hero.querySelectorAll('.dots button').forEach((e, k) => { e.classList.remove('on'); if (k === i0) { void e.offsetWidth; e.classList.add('on'); } }); };
      hero.querySelectorAll('.dots button').forEach((b) => { b.onclick = () => { go(+b.dataset.i); restart(); }; });
      const restart = () => { clearInterval(heroT); if (it.length > 1) heroT = setInterval(() => { if (!hero.querySelector('.hero:hover') && !document.hidden) go(i0 + 1); }, 6500); }; restart();
    };
    /* ---- Inicio: todo en una sola pantalla (lanzamientos, populares, actualizados y lista A–Z) ---- */
    let HC = { new: [], top: [], upd: [] }; try { const c = JSON.parse(localStorage.getItem('wt_sr_hub_v1') || 'null'); if (c && c.new) HC = c; } catch (e) {}
    // ---------- Mi lista (guardados + carpetas) ----------
    let FV = { i: {}, f: [] }; try { const z = JSON.parse(localStorage.getItem('wt_sr_fav_v1') || 'null'); if (z && z.i && Array.isArray(z.f)) FV = z; } catch (e) {}
    const fvSave = () => { try { localStorage.setItem('wt_sr_fav_v1', JSON.stringify(FV)); } catch (e) {} const n = Object.keys(FV.i).length; const b = sh.querySelector('#tb button[data-k="fav"] .fvc'); if (b) { b.textContent = n || ''; b.style.display = n ? '' : 'none'; } };
    const HEART = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 21s-7.500-4.600-9.600-9.300C.9 8.300 3 5 6.300 5c2 0 3.600 1.100 5.700 3.200C14.100 6.100 15.700 5 17.700 5 21 5 23.100 8.300 21.600 11.700 19.500 16.400 12 21 12 21z"/></svg>';
    const fvBtn = (c) => '<i class="fv' + (FV.i[c.href] ? ' on' : '') + '" role="button" data-fv="' + esc(c.href) + '" data-t="' + esc(c.title) + '" data-im="' + esc(c.img || '') + '" title="Guardar en Mi lista">' + HEART + '</i>';
    let fvSort = 'r', fvPg = 1, fvKey = ''; const FVN = 12;
    const fvPage = (arr) => { const pages = Math.max(1, Math.ceil(arr.length / FVN)); if (fvPg > pages) fvPg = pages; return { pages, list: arr.slice((fvPg - 1) * FVN, fvPg * FVN) }; }; const FCOL = ['#ff6b86', '#60a5fa', '#fbbf24', '#a78bfa', '#34d399', '#fb923c'];
    const fvItems = () => Object.keys(FV.i).map((h) => ({ href: h, title: FV.i[h].t, img: FV.i[h].im, f: FV.i[h].f || '', ts: FV.i[h].ts || 0, build: '' })).sort((a, b) => fvSort === 'a' ? a.title.localeCompare(b.title) : b.ts - a.ts);
    const EMO = ['⚡', '👥', '🎮', '🕒', '⭐', '🔥', '🎯', '🧩'];
    let fvOpen = '';
    const fvMenuClose = () => { bye(sh.querySelector('.fvm:not(.bye)')); };
    const fvAfter = () => { fvSave(); sh.querySelectorAll('.fv').forEach((x) => { const was = x.classList.contains('on'), now = !!FV.i[x.dataset.fv]; x.classList.toggle('on', now); if (now && !was) { x.classList.add('pop'); setTimeout(() => x.classList.remove('pop'), 500); } if (x.classList.contains('hfv')) x.textContent = FV.i[x.dataset.fv] ? '✓ En Mi lista' : '＋ Mi lista'; }); if (cur === 'fav') drawFav(); else if (cur === 'hub') draw(); else if (tvOn()) tvDraw(); };
    const fvMenu = (btn) => {
      fvMenuClose(); const href = btn.dataset.fv, t = btn.dataset.t, im = btn.dataset.im, r = btn.getBoundingClientRect(); const m = document.createElement('div'); m.className = 'fvm';
      const put = (f) => { FV.i[href] = { t, im, f, ts: (FV.i[href] || {}).ts || Date.now() }; fvAfter(); fvMenuClose(); };
      const have = FV.i[href];
      m.innerHTML = '<div class="fvh">Guardar en…</div><button data-f="">♥ &nbsp;Mi lista (sin carpeta)' + (have && !have.f ? '<b>✓</b>' : '') + '</button>' + FV.f.map((f) => '<button data-f="' + f.id + '">' + f.e + ' &nbsp;' + esc(f.n) + (have && have.f === f.id ? '<b>✓</b>' : '') + '</button>').join('') + '<button class="nw">＋ &nbsp;Nueva carpeta…</button>' + (have ? '<button class="rm">Quitar de Mi lista</button>' : '');
      sh.appendChild(m); const mw = 270, x = r.right - mw >= 8 ? Math.min(r.right - mw, innerWidth - mw - 8) : Math.min(r.left, innerWidth - mw - 8), y = r.bottom + 8 + m.offsetHeight > innerHeight ? Math.max(8, r.top - m.offsetHeight - 8) : r.bottom + 8; m.style.left = x + 'px'; m.style.top = y + 'px';
      m.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('rm')) { delete FV.i[href]; fvAfter(); fvMenuClose(); } else if (b.classList.contains('nw')) { fvNew((id) => put(id)); } else put(b.dataset.f); };
    };
    const fvAsk = (title, text, yes, cb) => { fvMenuClose(); sh.querySelectorAll('.fvd').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'fvd'; d.innerHTML = '<div class="fvb"><h4>' + esc(title) + '</h4><p style="margin:0 0 18px;color:#a9a8b3;font-size:14px;line-height:1.5">' + esc(text) + '</p><div class="fva"><button class="c">Cancelar</button><button class="ok" style="background:#e14b63;color:#fff">' + esc(yes) + '</button></div></div>'; sh.appendChild(d); const close = () => { bye(d); window.removeEventListener('keydown', kd, true); }; const kd = (e) => { if (!d.isConnected) { window.removeEventListener('keydown', kd, true); return; } if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Enter') { e.stopPropagation(); close(); cb(); } }; window.addEventListener('keydown', kd, true); d.querySelector('.ok').onclick = () => { close(); cb(); }; d.querySelector('.c').onclick = close; d.onclick = (e) => { if (e.target === d) close(); }; };
    const fvNew = (done, ren) => {
      fvMenuClose(); sh.querySelectorAll('.fvd').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'fvd'; let em = ren ? ren.e : EMO[FV.f.length % EMO.length];
      d.innerHTML = '<div class="fvb"><h4>' + (ren ? 'Editar carpeta' : 'Nueva carpeta') + '</h4><input maxlength="28" placeholder="Ej: Coop con amigos" value="' + (ren ? esc(ren.n) : '') + '"><div class="fve">' + EMO.map((x) => '<button' + (x === em ? ' class="on"' : '') + '>' + x + '</button>').join('') + '</div><div class="fva"><button class="c">Cancelar</button><button class="ok">' + (ren ? 'Guardar' : 'Crear') + '</button></div></div>';
      sh.appendChild(d); const inp = d.querySelector('input'); inp.focus(); inp.select();
      d.querySelectorAll('.fve button').forEach((b) => { b.onclick = () => { em = b.textContent; d.querySelectorAll('.fve button').forEach((x) => x.classList.toggle('on', x === b)); }; });
      const ok = () => { if (d.inert) return; const n = inp.value.trim(); if (!n) { inp.focus(); return; } let id; if (ren) { ren.n = n; ren.e = em; id = ren.id; } else { id = 'f' + Date.now().toString(36); FV.f.push({ id, n, e: em }); } bye(d); fvSave(); if (done) done(id); else fvAfter(); };
      d.querySelector('.ok').onclick = ok; d.querySelector('.c').onclick = () => bye(d); d.onclick = (e) => { if (e.target === d) bye(d); }; inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') ok(); else if (e.key === 'Escape') bye(d); };
    };
    const drawFav = () => {
      if (tvOn()) { tvDraw(); return; }
      tvClear();
      gr.className = 'gr fav' + mvC(); $('#az').style.display = 'none'; ft.innerHTML = ''; $('.tl').style.display = 'none'; hero.innerHTML = '';
      const all = fvItems(), fo = FV.f.find((f) => f.id === fvOpen); if (fvOpen && !fo) fvOpen = '';
      { const k2 = fvOpen + '|' + fvSort; if (k2 !== fvKey) { fvKey = k2; fvPg = 1; } }
      let h = '', pgH = '';
      if (!all.length && !FV.f.length) { h = '<div class="fve0"><div class="fvi">' + HEART.replace('width="15" height="15"', 'width="42" height="42"') + '</div><h3>Mi lista está vacía</h3><p>El corazón de cada juego lo guarda acá para descargarlo después. Los juegos se pueden ordenar en carpetas, por ejemplo “Coop” o “Descargar pronto”.</p><button class="fvnb">＋ Crear una carpeta</button></div>'; }
      else if (fo) {
        const its0 = all.filter((x) => x.f === fo.id), PG = fvPage(its0), its = PG.list; pgH = pager(PG.pages, fvPg);
        h = '<div class="fvt"><button class="fvbk"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Mi lista</button></div><div class="fvhd"><div><h2>' + fo.e + ' ' + esc(fo.n) + '</h2><p>' + its0.length + (its0.length === 1 ? ' juego' : ' juegos') + '</p></div><div class="fvac"><button data-a="ren">Editar</button><button data-a="del">Borrar carpeta</button></div></div>' + (its.length ? '<div class="fvg">' + its.map(card).join('') + '</div>' : '<div class="em">Carpeta vacía. Los juegos se agregan desde el corazón de cada carátula.</div>');
      } else {
        const loose = all.filter((x) => !x.f || !FV.f.some((f) => f.id === x.f));
        h = '<div class="fvhd"><div><h2>Mi lista</h2><p>' + all.length + (all.length === 1 ? ' juego guardado' : ' juegos guardados') + (FV.f.length ? ' · ' + FV.f.length + (FV.f.length === 1 ? ' carpeta' : ' carpetas') : '') + '</p></div><div class="fvac"><button class="fvnb">＋ Nueva carpeta</button><button class="fvsb">Orden: ' + (fvSort === 'a' ? 'A–Z' : 'Recientes') + '</button></div></div>';
        if (FV.f.length) h += '<div class="fvl">Carpetas</div><div class="fvf">' + FV.f.map((f) => { const its = all.filter((x) => x.f === f.id); const cc = FCOL[FV.f.indexOf(f) % FCOL.length]; return '<button class="fvk" data-f="' + f.id + '" style="background:linear-gradient(160deg,' + cc + '2e,rgba(255,255,255,.04));border-color:' + cc + '66"><span class="fvs">' + its.slice(0, 3).map((x, k) => (x.img ? '<img loading="lazy" src="' + esc(x.img) + '" style="--k:' + k + '" alt="">' : '<b style="--k:' + k + '">' + esc(x.title.charAt(0)) + '</b>')).join('') + (its.length ? '' : '<em>vacía</em>') + '</span><span class="fvn2"><strong>' + f.e + ' ' + esc(f.n) + '</strong><small>' + its.length + (its.length === 1 ? ' juego' : ' juegos') + '</small></span></button>'; }).join('') + '</div>';
        if (loose.length) { const PG = fvPage(loose); pgH = pager(PG.pages, fvPg); h += (FV.f.length ? '<div class="fvl">Sin carpeta</div>' : '') + '<div class="fvg">' + PG.list.map(card).join('') + '</div>'; }
      }
      gr.innerHTML = h; arm();
      { const ac = gr.querySelector('.fvhd .fvac'); if (ac && pgH) { const d = document.createElement('div'); d.className = 'fvpg'; d.innerHTML = pgH; ac.appendChild(d); d.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const p = +b.dataset.p, fw = p > fvPg, g0 = gr.querySelector('.fvg'); if (!g0 || p < 1) return; fvPg = p; const o = g0.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (fw ? -26 : 26) + 'px)' }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }); o.finished.then(() => { drawFav(); const g1 = gr.querySelector('.fvg'); if (g1) { g1.querySelectorAll('.rv').forEach((e) => { e.classList.add('in'); e.dataset.a = 1; e.style.transitionDelay = '0ms'; }); g1.animate([{ opacity: 0, transform: 'translateX(' + (fw ? 26 : -26) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' }); } }).catch(() => {}); }; }); } }
      { const g = gr.querySelector('.fvg'); if (g) { const n = g.querySelectorAll(':scope > a.cd').length, rows = Math.max(1, Math.ceil(n / 6)), top = g.getBoundingClientRect().top - w.getBoundingClientRect().top, av = w.clientHeight - top - 26, fw = Math.floor(Math.max(110, Math.min(180, (av - (Math.max(2, rows) - 1) * 16) / Math.max(2, rows) / 1.38, (g.clientWidth - 5 * 16) / 6 - 1))); g.style.setProperty('--fw', fw + 'px'); } }
      gr.querySelectorAll('.fvk[data-f]').forEach((b) => { b.onclick = () => { fvOpen = b.dataset.f; drawFav(); w.scrollTo({ top: 0 }); }; });
      gr.querySelectorAll('.fvk.nw, .fvnb').forEach((b) => { b.onclick = () => fvNew(); });
      const sb = gr.querySelector('.fvsb'); if (sb) sb.onclick = () => { fvSort = fvSort === 'a' ? 'r' : 'a'; drawFav(); };
      const bk = gr.querySelector('.fvbk'); if (bk) bk.onclick = () => { fvOpen = ''; drawFav(); };
      gr.querySelectorAll('.fvac button[data-a]').forEach((b) => { b.onclick = () => { if (b.dataset.a === 'ren') fvNew(null, fo); else fvAsk('Borrar carpeta', '“' + fo.n + '” se borra; sus juegos siguen en Mi lista.', 'Borrar', () => { FV.f = FV.f.filter((f) => f.id !== fo.id); Object.keys(FV.i).forEach((k) => { if (FV.i[k].f === fo.id) FV.i[k].f = ''; }); fvOpen = ''; fvSave(); drawFav(); }); }; });
      if (ioC) [...gr.querySelectorAll('.ph')].map((p) => p.closest('.cd')).forEach((cd) => { if (cd && !cd.dataset.cv) { cd.dataset.cv = 1; ioC.observe(cd); } });
    };
    const hubSec = (k, title, sub, items) => '<section class="hs"><div class="hh"><div><h3>' + title + '</h3><p>' + sub + '</p></div><button class="hg" data-go="' + k + '">' + (k === 'fav' ? 'Abrir' : 'Ver todos') + '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div><div class="hr">' + (items && items.length ? items.map((c, i) => card(c, i)).join('') : ST[k] && ST[k].err ? '<p class="hna">No disponible en este momento. Se vuelve a intentar automáticamente.</p>' : Array.from({ length: 9 }, () => '<div class="sk"></div>').join('')) + '</div></section>';
    /* ---- Destacados: el arte del juego elegido ocupa la ventana, abajo los más descargados y los géneros ---- */
    const DLI = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
    const CHI = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    const GEN = [['Acción', /^action$/i], ['RPG', /^rpgs?$|role.?playing/i], ['Terror', /^horror$/i], ['Carreras', /^racing$/i], ['Aventura', /^adventure$/i], ['Plataformas', /^platform(er|ers)?$/i], ['Shooters', /^shoot(ing|ers?)$/i], ['Deportes', /^sports?$/i], ['Estrategia', /^strategy$/i], ['Simulación', /^simulation$/i], ['Mundo abierto', /^open.?world$/i], ['Multijugador', /^multiplayer$/i]];
    const genres = () => GEN.map((g) => ({ n: g[0], u: navLink(g[1]) })).filter((g) => g.u).slice(0, 6);
    let SX = 0, SL = [], sHold = false, sBar = null, sBg = '';
    const sList = () => { const pk = (k) => ((ST[k].items || []).length ? ST[k].items : (Array.isArray(HC[k]) ? HC[k] : [])); const t = pk('top'); return (t.length ? t : (ST.top.err ? pk('new') : [])).slice(0, 7); };
    const sOn = () => cur === 'hub' && !!hero.querySelector('.s3');
    const sName = (c) => shortT(clean(c.title));
    const sCov = (c) => GRm[c.href] || (SAm[c.href] ? SAB + SAm[c.href] + '/library_600x900.jpg' : c.img || '');
    const sArt = (c) => (SAm[c.href] ? SAB + SAm[c.href] + '/library_hero.jpg' : HRm[c.href] || c.img || '');
    const sLogo = (box, c) => { const name = esc(sName(c)); if (box.dataset.for !== c.href + '|' + (SAm[c.href] || 0)) { box.dataset.for = c.href + '|' + (SAm[c.href] || 0); box.innerHTML = '<b>' + name + '</b>'; if (SAm[c.href]) { const u = SAB + SAm[c.href] + '/logo.png', im = new Image(), key = box.dataset.for; im.onload = () => { if (box.dataset.for === key) box.innerHTML = '<img alt="' + name + '" src="' + u + '">'; }; im.src = u; } } };
    /* cada imagen tiene un respaldo: si el arte oficial no existe, se usa el de la página */
    const sLoad = (src, alt, ok) => { if (!src) return; const im = new Image(); im.onload = () => ok(src); im.onerror = () => { if (alt && alt !== src) sLoad(alt, '', ok); }; im.src = src; };
    const sBack = (c) => { const want = sArt(c); if (!want || sBg === want) return; sBg = want; sLoad(want, HRm[c.href] || c.img, (u) => { if (sBg !== want) return; const bg = hero.querySelector('.s3bg'); if (!bg) return; const d = document.createElement('div'); d.style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")'; bg.appendChild(d); gmArt(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); [...bg.children].slice(0, -1).forEach((o) => setTimeout(() => o.remove(), 800)); }); };
    const sInfo = () => { const c = SL[SX], box = hero.querySelector('.s3i'); if (!c || !box) return;
      if (box.dataset.h !== c.href) { gmSwap(box, true); box.dataset.h = c.href;
        box.querySelector('.s3go').href = c.href + '#wt-dl'; box.querySelector('.s3fc').href = c.href;
        const f = box.querySelector('.fv'); f.dataset.fv = c.href; f.dataset.t = c.title; f.dataset.im = c.img || ''; f.classList.toggle('on', !!FV.i[c.href]);
        box.querySelector('.s3m').innerHTML = ''; box.querySelector('.s3d').textContent = '';
        metaOf(c.href).then((m) => { if (box.dataset.h !== c.href || !m) return; box.querySelector('.s3m').innerHTML = [(m.cats || [])[0], m.size].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('<i></i>'); });
        window.__wtGI = (g) => { if (g && g.es && g.desc && box.dataset.h === c.href) { const d = box.querySelector('.s3d'); if (d.textContent !== g.desc) { d.textContent = g.desc; gmTx(d); } } };
        try { console.log('__WT_GI__' + JSON.stringify({ name: sName(c) })); } catch (e) {} }
      sLogo(box.querySelector('.s3l'), c); sBack(c); };
    const sPick = (i) => { if (!SL.length) return; { const o = SX; gmD = [i >= o ? 1 : -1, 0]; SX = (i + SL.length) % SL.length; if (o !== SX && !gmCalm && !trEnd) { const e = hero.querySelectorAll('.s3c')[SX]; if (e) gmShine(e); } } hero.querySelectorAll('.s3c').forEach((e, k) => e.classList.toggle('on', k === SX)); sInfo(); sTime(); };
    const sTime = () => { if (sBar) { sBar.cancel(); sBar = null; } const c = hero.querySelectorAll('.s3c')[SX]; if (!c || SL.length < 2) return; sBar = c.querySelector('u').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 7000, fill: 'forwards' }); if (sHold) sBar.pause(); sBar.onfinish = () => { if (sOn() && !sHold) sPick(SX + 1); }; };
    const sPaint = (href) => { if (!sOn()) return; hero.querySelectorAll('.s3c').forEach((el, k) => { const c = SL[k]; if (!c || (href && c.href !== href)) return;
        sLoad(sCov(c), c.img, (u) => { const im = el.querySelector('.s3v'); if (im.getAttribute('src') !== u) im.src = u; });
        sLoad(sArt(c), HRm[c.href] || c.img, (u) => { el.querySelector('.s3w').style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")'; });
        sLogo(el.querySelector('.s3cl'), c); if (k === SX) sInfo(); });
      hero.querySelectorAll('.s3g[data-art="' + (href || '') + '"]').forEach((g) => sGenArt(g)); };
    const sGenArt = (g) => { const c = (ST.top.items || []).find((x) => x.href === g.dataset.art); if (!c) return; sLoad(sArt(c), HRm[c.href] || c.img, (u) => { g.querySelector('s').style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")'; }); };
    const drawStore = () => {
      const L = sList(), G = genres(), extra = (ST.top.items || []).slice(7);
      const sig = L.map((c) => c.href + (OWN.has(ownN(sName(c))) ? '*' : '')).join('|') + '#' + G.length + '#' + extra.length;
      if (hero.querySelector('.s3') && hero.__sig === sig) return;
      hero.__sig = sig; const keep = SL[SX] && SL[SX].href;
      SL = L; SX = Math.max(0, L.findIndex((c) => c.href === keep)); sBg = ''; sHold = false; heroTok++; HI = []; clearInterval(heroT);
      const old = hero.querySelector('.s3bg'), bgs = old ? old.innerHTML : '';
      if (!L.length) { hero.innerHTML = '<div class="s3"><div class="s3bg"></div><div class="s3w8">' + (ST.top.err ? 'No disponible en este momento. Se vuelve a intentar automáticamente.' : 'Cargando…') + '</div></div>'; return; }
      hero.innerHTML = '<div class="s3"><div class="s3bg">' + bgs + '</div><div class="s3sh"></div>'
        + '<div class="s3i"><div class="s3l"></div><div class="s3m"></div><p class="s3d"></p><div class="s3b"><a class="go2 s3go" href="#">' + DLI + 'Descargar</a><a class="go2 s3fc" href="#">Ficha</a><i class="fv s3h" role="button" title="Guardar en Mi lista">' + HEART + '</i></div></div>'
        + '<div class="s3hd"><h3>Más descargados</h3><button class="s3all" type="button">Ver todo' + CHI + '</button></div>'
        + '<div class="s3r">' + L.map((c) => { const own = OWN.has(ownN(sName(c))); return '<a class="s3c" href="' + esc(c.href) + '" data-h="' + esc(c.href) + '"><span class="s3p"><img class="s3v" alt=""><span class="s3w"></span><span class="s3cl"></span><span class="s3cm"></span><u></u></span><span class="s3n"><b>' + esc(sName(c)) + '</b><small>' + (own ? '✓ Ya lo tenés' : '') + '</small></span></a>'; }).join('') + '</div>'
        + (G.length ? '<div class="s3hd"><h3>Géneros</h3></div><div class="s3gr">' + G.map((g, i) => '<button type="button" class="s3g" data-u="' + esc(g.u) + '" data-n="' + esc(g.n) + '" data-art="' + esc((extra[i] || {}).href || '') + '"><s></s><span>' + g.n + '</span></button>').join('') + '</div>' : '')
        + '</div>';
      const rowE = hero.querySelector('.s3r');
      hero.querySelectorAll('.s3c').forEach((el, k) => { const c = L[k]; el.classList.toggle('on', k === SX); el.addEventListener('mouseenter', () => { sHold = true; if (SX !== k) sPick(k); else if (sBar) sBar.pause(); }); el.addEventListener('focus', () => sPick(k));
        metaOf(c.href).then((m) => { if (!m) return; const own = OWN.has(ownN(sName(c))); if (!own && m.size) el.querySelector('.s3n small').textContent = m.size; el.querySelector('.s3cm').innerHTML = [(m.cats || [])[0], m.size].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('<i></i>'); });
        saReq(c); });
      rowE.addEventListener('mouseleave', () => { sHold = false; if (sBar) sBar.play(); });
      const ib = hero.querySelector('.s3i'); ib.addEventListener('mouseenter', () => { sHold = true; if (sBar) sBar.pause(); }); ib.addEventListener('mouseleave', () => { sHold = false; if (sBar) sBar.play(); });
      hero.querySelector('.s3all').onclick = () => sw('top');
      hero.querySelectorAll('.s3g').forEach((g) => { g.onclick = () => { ST.gen = { items: null, pg: 0, pages: {}, cur: 1, total: 0, psize: 0, next: '' }; const t = tabs.find((x) => x.k === 'gen'); t.t = g.dataset.n; t.url = g.dataset.u; sw('gen'); }; const c = extra.find((x) => x.href === g.dataset.art); if (c) { sGenArt(g); saReq(c); } });
      sPaint(''); sInfo(); sTime();
    };
    /* ---- Lanzamientos, Actualizados y Mi lista: mismo lenguaje que Destacados. Se dibujan sobre un lienzo de
       1600×900 que se escala a la ventana, así las proporciones son las mismas en cualquier pantalla ---- */
    const TVT = (k) => k === 'new' || k === 'upd' || k === 'fav';
    const tvOn = () => TVT(cur) && !q.trim();
    let tvSel = '', tvSig = '', tvBg = '', tvT = 0, tvN = 0;
    const tvClear = () => { if (hero.querySelector('.tv')) { hero.innerHTML = ''; hero.__sig = ''; } tvSig = ''; tvBg = ''; };
    const tvScale = () => { const st = hero.querySelector('.tvst'); if (!st) return; const u = Math.min(innerWidth / 1600, innerHeight / 900) || 1, side = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wt-side')) || 0; st.style.zoom = u; st.style.width = innerWidth / u + 'px'; st.style.height = innerHeight / u + 'px'; st.style.setProperty('--tl', (side + 16) / u + 'px'); };
    window.addEventListener('resize', () => { if (tvOn()) tvScale(); });
    const tvAR = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const tvHI = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></svg>';
    const tvFv = (c) => ' data-fv="' + esc(c.href) + '" data-t="' + esc(c.title) + '" data-im="' + esc(c.img || '') + '"';
    const tvOwn = (c) => OWN.has(ownN(sName(c)));
    const tvCss = (u) => 'url("' + String(u).replace(/"/g, '%22') + '")';
    const tvList = () => { if (cur === 'fav') { const all = fvItems(); if (fvOpen && !FV.f.some((f) => f.id === fvOpen)) fvOpen = ''; return fvOpen ? all.filter((x) => x.f === fvOpen) : all; } return vpFlat(cur); };
    const tvPages = (list) => (cur === 'fav' ? Math.max(1, Math.ceil(list.length / 7)) : vpTotal(cur));
    const tvPage = () => (cur === 'fav' ? fvPg : (VPG[cur] = VPG[cur] || 1));
    const tvPer = () => (cur === 'fav' ? 7 : vpn(cur));
    const tvPager = (pg, tot) => tot < 2 ? '' : '<div class="tvpg"><button data-tp="' + (pg - 1) + '"' + (pg < 2 ? ' disabled' : '') + ' aria-label="Página anterior"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><span>' + pg + ' de ' + tot + '</span><button data-tp="' + (pg + 1) + '"' + (pg >= tot ? ' disabled' : '') + ' aria-label="Página siguiente"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div>';
    const tvBtns = () => '<div class="tvb"><a class="go2 s3go" href="#">' + DLI + 'Descargar</a><a class="go2 s3fc" href="#">Ficha</a><i class="fv s3h" role="button" title="Guardar en Mi lista">' + tvHI + '</i></div>';
    /* ---- pasar de juego a juego: el marco blanco se desliza de una carátula a la otra, un brillo cruza la elegida,
       el arte entra desde el lado hacia el que se va y los datos viejos salen por el otro ---- */
    let gmR = null, gmA = null, gmT = 0, gmE = null, gmD = [1, 0]; const gmCalm = matchMedia('(prefers-reduced-motion:reduce)').matches, GE = 'cubic-bezier(.22,.9,.24,1)';
    const gmB = (e) => e.querySelector(':scope>.tvp') || e, gmU = () => Math.min(innerWidth / 1600, innerHeight / 900) || 1;
    const gmEnd = () => { clearTimeout(gmT); if (gmA) gmA.cancel(); gmA = null; if (gmR) gmR.remove(); gmR = null; if (gmE) gmE.classList.remove('gl'); gmE = null; w.querySelectorAll('.gmg').forEach((e) => e.remove()); };
    const gmShine = (el) => { const b = el.querySelector(':scope>.tvw,:scope>.s3p') || gmB(el), i = document.createElement('i'); i.className = 'gms'; b.appendChild(i); const x = gmD[0] || 1; i.animate([{ transform: 'translateX(' + -x * 130 + '%) skewX(-16deg)' }, { transform: 'translateX(' + x * 130 + '%) skewX(-16deg)' }], { duration: 760, delay: 90, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }).onfinish = () => i.remove(); };
    const gmMove = (els, nx) => { els = [...els]; const pv = els.find((e) => e.classList.contains('on')); if (pv === nx) return; const set = () => els.forEach((e) => e.classList.toggle('on', e === nx));
      if (!pv || !nx || gmCalm || trEnd) { gmEnd(); set(); return; }
      const u = gmU(), k = 6 * u, wide = nx.classList.contains('tvrc'), ra = gmR ? trBox(gmR) : null, a0 = trBox(gmB(pv)), a = ra || { x: a0.x - k, y: a0.y - k, w: a0.w + 2 * k, h: a0.h + 2 * k };
      const W0 = wide ? els.map((e) => [trBox(e).w / u, getComputedStyle(e)]).map(([x, c]) => [x, c.marginLeft, c.marginRight]) : null; if (wide) els.forEach((e) => { if (e.__ga) { e.__ga.cancel(); e.__ga = null; } });
      const n0 = trBox(gmB(nx)); set(); const b0 = trBox(gmB(nx)), b = { x: b0.x - k, y: b0.y - k, w: b0.w + 2 * k, h: b0.h + 2 * k };
      const dx = n0.x + n0.w / 2 - a0.x - a0.w / 2, dy = n0.y + n0.h / 2 - a0.y - a0.h / 2; gmD = Math.abs(dx) >= Math.abs(dy) * .8 ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy) || 1];
      const T = wide ? 460 : 340;
      if (wide) els.forEach((e, i) => { const c = getComputedStyle(e), w1 = trBox(e).w / u, m1 = [c.marginLeft, c.marginRight]; e.__w1 = [w1, m1]; }), els.forEach((e, i) => { const [w1, m1] = e.__w1, [w0, l0, r0] = W0[i]; if (Math.abs(w0 - w1) < 1) return; e.__ga = e.animate([{ flex: '0 0 ' + w0 + 'px', maxWidth: 'none', marginLeft: l0, marginRight: r0 }, { flex: '0 0 ' + w1 + 'px', maxWidth: 'none', marginLeft: m1[0], marginRight: m1[1] }], { duration: T, easing: GE }); if (e === pv) { const n = e.querySelector('.tvn'); if (n) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 160, fill: 'backwards' }); } });
      clearTimeout(gmT); if (gmE) gmE.classList.remove('gl'); gmE = nx; nx.classList.add('gl');
      if (!gmR) { gmR = document.createElement('div'); gmR.className = 'gmr'; w.appendChild(gmR); } gmR.style.borderWidth = 3 * u + 'px'; gmR.style.borderRadius = ((nx.classList.contains('tvta') ? 16 : 13) + 6) * u + 'px';
      const kf = (z) => ({ left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', height: z.h + 'px' }); if (gmA) gmA.cancel(); Object.assign(gmR.style, kf(b)); const me = gmA = gmR.animate([kf(a), kf(b)], { duration: T, easing: GE });
      me.onfinish = () => { if (gmA !== me) return; gmA = null; nx.classList.remove('gl'); gmT = setTimeout(() => { if (gmR && !gmA) { gmR.remove(); gmR = null; gmE = null; } }, 320); };
      gmShine(nx); };
    /* datos del juego: copia de los viejos que sale, y los nuevos que entran por el lado contrario; los botones no se mueven */
    const gmSwap = (box, hub) => { const first = !box.dataset.h; if (first || gmCalm || trEnd) { box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); return; }
      box.classList.remove('in'); const par = box.parentNode; par.querySelectorAll('.gmg').forEach((e) => e.remove()); const g = box.cloneNode(true); g.classList.add('gmg'); g.removeAttribute('data-h'); if (hub) Object.assign(g.style, { position: 'absolute', left: box.offsetLeft + 'px', top: box.offsetTop + 'px', width: box.offsetWidth + 'px', margin: 0 }); par.insertBefore(g, box.nextSibling);
      const [x, y] = gmD, at = (m) => 'translate(' + x * m + 'px,' + y * m * .6 + 'px)';
      [...g.children].slice(0, 3).forEach((e, i) => e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: at(-30) }], { duration: 140, delay: i * 12, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' })); setTimeout(() => g.remove(), 230);
      [...box.children].slice(0, 3).forEach((e, i) => e.animate([{ opacity: 0, transform: at(38) }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 125 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); };
    const gmTx = (e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    /* arte de fondo: el nuevo llega desde el lado del juego elegido y el viejo se corre un poco menos */
    const gmArt = (d) => { if (gmCalm || trEnd) return; const o = d.previousElementSibling, [x, y] = gmD; if (!o) { d.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.16,1,.3,1)' }); return; }
      d.animate([{ transform: 'translate(' + x * 46 + 'px,' + y * 26 + 'px) scale(1.07)' }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)' }); o.animate([{ transform: 'none' }, { transform: 'translate(' + -x * 28 + 'px,' + -y * 16 + 'px) scale(1.05)' }], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }); };
    const gmPane = (pa, css) => { const old = pa.style.backgroundImage; pa.style.backgroundImage = css; if (!old || old === css || gmCalm || trEnd) return; const [x, y] = gmD; pa.querySelectorAll('i').forEach((e) => e.remove());
      const mk = (im, k, t) => { const i = document.createElement('i'); i.style.backgroundImage = im; pa.appendChild(i); return i.animate(k, { duration: t, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }); }, at = (m, z) => 'translate(' + x * m + 'px,' + y * m * .6 + 'px) scale(' + z + ')';
      mk(css, [{ transform: at(40, 1.12) }, { transform: 'none' }], 800); mk(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: at(-30, 1.07) }], 520); const T = pa.__t = (pa.__t || 0) + 1; setTimeout(() => { if (pa.__t === T) pa.querySelectorAll('i').forEach((e) => e.remove()); }, 830); };
    const tvInfoHtml = (cls) => '<div class="tvi ' + cls + '"><div class="tvl"></div><div class="tvm"></div><p class="tvd"></p>' + tvBtns() + '</div>';
    const tvSub = (c) => (tvOwn(c) ? '<small class="o">✓ Ya lo tenés</small>' : '<small></small>');
    const tvVer = (c) => { if (!c.m) return ''; const v = c.m.ver || (c.build ? 'Build ' + String(c.build).replace(/^build\s*/i, '') : ''); if (!v) return ''; const rc = verRec(c.m.ver ? c : { href: c.href, m: { ver: v } }); return (rc.p ? '<u>' + esc(rc.p) + '</u>' + tvAR : '') + '<b>' + esc(v) + '</b>'; };
    const tvPoster = (c) => '<a class="tvc tvpc" href="' + esc(c.href) + '"' + tvFv(c) + '><span class="tvp"></span><span class="tvn"><b>' + esc(sName(c)) + '</b>' + tvSub(c) + '</span></a>';
    const tvWide = (c) => '<a class="tvc tvrc" href="' + esc(c.href) + '"' + tvFv(c) + '><span class="tvp"><span class="tvw"></span><span class="tvwi"><span class="tvl"></span><span class="tvm"></span></span></span><span class="tvn"><b>' + esc(sName(c)) + '</b>' + tvSub(c) + '</span></a>';
    const tvCard = (c, big) => '<div class="tvc tvta' + (big ? ' big' : '') + '"' + tvFv(c) + '><a class="tvhit" href="' + esc(c.href) + '" aria-label="' + esc(sName(c)) + '"></a><span class="tvw"></span>' + (FV.i[c.href] ? '<i class="tvmi">' + HEART.replace('width="15" height="15"', 'width="13" height="13"') + '</i>' : '') + '<span class="tvl"></span><span class="tvr"><span class="tvv"></span><span class="tvz"></span></span>' + (big ? tvBtns() : '') + '</div>';
    const tvLogo = (box, c) => { if (box) sLogo(box, c); };
    const tvBack = (c) => { const want = sArt(c); if (!want || tvBg === want) return; tvBg = want; sLoad(want, HRm[c.href] || c.img, (u) => { if (tvBg !== want) return; const bg = hero.querySelector('.tvbg'); if (bg) { const d = document.createElement('div'); d.style.backgroundImage = (cur === 'fav' ? 'linear-gradient(0deg,var(--tc),transparent 48%),linear-gradient(90deg,rgba(17,14,18,.96),rgba(17,14,18,.69) 22%,transparent 60%),linear-gradient(rgba(17,14,18,.63),transparent 20%),' : '') + tvCss(u); bg.appendChild(d); if (cur === 'fav') gmArt(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); [...bg.children].slice(0, -1).forEach((o) => setTimeout(() => o.remove(), 800)); } const pa = hero.querySelector('.tvpa'); if (pa) gmPane(pa, tvCss(u)); }); };
    const tvPaint = (href) => { if (!hero.querySelector('.tv')) return; const L = tvList(); hero.querySelectorAll('.tvc').forEach((el) => { const h = el.dataset.fv; if (href && h !== href) return; const c = L.find((x) => x.href === h); if (!c) return;
          const p = el.querySelector('.tvp'); if (p && !el.classList.contains('tvta')) sLoad(sCov(c), c.img, (u) => { if (!el.classList.contains('tvrc') || el.dataset.cov !== u) { let im = p.querySelector(':scope > img'); if (!im) { im = document.createElement('img'); im.alt = ''; p.prepend(im); } if (im.getAttribute('src') !== u) im.src = u; el.dataset.cov = u; } });
          const w8 = el.querySelector('.tvw'); if (w8) sLoad(sArt(c), HRm[c.href] || c.img, (u) => { w8.style.backgroundImage = tvCss(u); });
          tvLogo(el.querySelector('.tvl'), c); });
      const sc = L.find((x) => x.href === tvSel); if (sc && (!href || href === tvSel)) { tvLogo(hero.querySelector('.tvi .tvl'), sc); tvBack(sc); } };
    const tvMeta = (c) => { metaOf(c.href).then((m) => { if (!m) return; c.m = m; const el = hero.querySelector('.tvc[data-fv="' + CSS.escape(c.href) + '"]'); if (!el) return;
        const sm = el.querySelector('.tvn small'); if (sm && !tvOwn(c)) sm.textContent = m.size || '';
        const me = el.querySelector('.tvm'); if (me) me.innerHTML = [(m.cats || [])[0], m.size].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('<i></i>');
        const v = el.querySelector('.tvv'); if (v) { v.innerHTML = tvVer(c); el.querySelector('.tvz').textContent = m.size || ''; try { localStorage.setItem('wt_sr_ver_v1', JSON.stringify(LSV)); } catch (e) {} } }); };
    /* juego elegido: arte de fondo, datos y botones */
    const tvPick = (href) => { const c = tvList().find((x) => x.href === href); if (!c) return; tvSel = href;
      { const L = [...hero.querySelectorAll('.tvc')]; gmMove(L, L.find((e) => e.dataset.fv === href)); }
      const box = hero.querySelector('.tvi');
      if (box && box.dataset.h !== href) { gmSwap(box); box.dataset.h = href;
        box.querySelector('.s3go').href = href + '#wt-dl'; box.querySelector('.s3fc').href = href;
        const f = box.querySelector('.fv'); f.dataset.fv = href; f.dataset.t = c.title; f.dataset.im = c.img || ''; f.classList.toggle('on', !!FV.i[href]);
        const me = box.querySelector('.tvm'), ds = box.querySelector('.tvd'); me.innerHTML = ''; ds.textContent = '';
        metaOf(href).then((m) => { if (box.dataset.h !== href || !m) return; me.innerHTML = [(m.cats || [])[0], m.size].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('<i></i>'); });
        window.__wtGI = (g) => { if (g && g.es && g.desc && box.dataset.h === href && ds.textContent !== g.desc) { ds.textContent = g.desc; gmTx(ds); } };
        try { console.log('__WT_GI__' + JSON.stringify({ name: sName(c) })); } catch (e) {} }
      tvLogo(hero.querySelector('.tvi .tvl'), c); tvBack(c); };
    const tvChips = (list) => {
      if (cur === 'upd') { const n = (ST.upd.items || []).filter((c) => FV.i[c.href]).length; return '<div class="tvch"><button data-uf="all" class="' + (uf === 'all' ? 'o' : '') + '">Todos</button><button data-uf="fav" class="' + (uf === 'fav' ? 'o' : '') + '">De tu lista' + (n ? '<em>' + n + '</em>' : '') + '</button></div>'; }
      const all = fvItems(); return '<div class="tvch"><button data-fo="" class="' + (fvOpen ? '' : 'o') + '" title="Clic derecho para cambiar el orden">Todos<em>' + all.length + '</em></button>' + FV.f.map((f) => '<button data-fo="' + esc(f.id) + '" class="' + (fvOpen === f.id ? 'o' : '') + '" title="Clic derecho para editar o borrar">' + esc(f.n) + '<em>' + all.filter((x) => x.f === f.id).length + '</em></button>').join('') + '<button class="tvadd" title="Nueva carpeta" aria-label="Nueva carpeta"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></div>'; };
    const tvDraw = (force) => {
      gr.className = 'gr st3 tvg'; gr.innerHTML = ''; gr.dataset.h = ''; $('#az').style.display = 'none'; ft.innerHTML = ''; $('.tl').style.display = 'none';
      clearInterval(heroT); heroTok++; HI = [];
      const st = ST[cur] || {}, list = tvList(), tot = tvPages(list); let pg = tvPage(); const per = tvPer();
      if (pg > tot) { pg = tot; if (cur === 'fav') fvPg = pg; else VPG[cur] = pg; }
      const vis = list.slice((pg - 1) * per, pg * per);
      const loading = cur !== 'fav' && !vis.length && (!st.items || st.busy || vpMore(cur)) && !st.err;
      const sig = [cur, pg, tot, uf, fvOpen, fvSort, vis.map((c) => c.href + (FV.i[c.href] ? '*' : '') + (tvOwn(c) ? '+' : '')).join('|'), FV.f.map((f) => f.id + f.n).join(','), Object.keys(FV.i).length, (ST.upd.items || []).filter((c) => FV.i[c.href]).length, loading, st.err || ''].join('#');
      if (!force && sig === tvSig && hero.querySelector('.tv')) return;
      const same = hero.querySelector('.tv[data-k="' + cur + '"]'), bgs = same ? (same.querySelector('.tvbg') || {}).innerHTML || '' : '', pas = same && same.querySelector('.tvpa') ? same.querySelector('.tvpa').style.backgroundImage : '';
      gmEnd(); if (!same) tvBg = ''; tvSig = sig; hero.__sig = '';
      if (!vis.some((c) => c.href === tvSel)) tvSel = vis.length ? vis[0].href : '';
      const msg = loading ? 'Cargando…' : !vis.length ? (st.err ? esc(st.err) : cur === 'upd' && uf === 'fav' ? 'Ninguna actualización de tu lista por ahora' : cur === 'fav' ? (fvOpen ? 'Carpeta vacía. Los juegos se agregan desde el corazón de cada juego.' : 'Mi lista está vacía. El corazón de cada juego lo guarda acá para descargarlo después.') : 'No hay juegos para mostrar') : '';
      const msgH = msg ? '<div class="tvmsg">' + msg + '</div>' : '';
      let body = '';
      if (cur === 'new') body = '<div class="tvleft"><div class="tvhr"><h3>Recién agregados</h3>' + tvPager(pg, tot) + '</div>' + (msgH || '<div class="tvg5">' + vis.map(tvPoster).join('') + '</div>') + '</div>' + (vis.length ? '<div class="tvpn"><div class="tvpa"></div>' + tvInfoHtml('') + '</div>' : '');
      else if (cur === 'upd') body = '<div class="tvupd"><div class="tvhr"><div class="tvhl"><h3>Actualizados</h3>' + tvChips() + '</div>' + tvPager(pg, tot) + '</div>' + (msgH || '<div class="tvg4">' + vis.map((c, i) => tvCard(c, !i)).join('') + '</div>') + '</div>';
      else body = (vis.length ? tvInfoHtml('tvfi') : '') + '<div class="tvrow"><div class="tvhr">' + tvChips() + tvPager(pg, tot) + '</div>' + (msgH || '<div class="tvr7">' + vis.map(tvWide).join('') + '</div>') + '</div>';
      hero.innerHTML = '<div class="tv tv-' + cur + '" data-k="' + cur + '"><div class="tvbg">' + bgs + '</div><div class="tvsh"></div><div class="tvst">' + body + '</div></div>';
      { const pa = hero.querySelector('.tvpa'); if (pa && pas) pa.style.backgroundImage = pas; }
      tvScale();
      hero.querySelectorAll('.tvbg>div').forEach((d) => d.classList.add('on'));
      hero.querySelectorAll('.tvc').forEach((el) => {
        /* el marco sigue al mouse enseguida; el arte y los datos cambian cuando el mouse se queda */
        el.addEventListener('mousemove', () => { if ((el.dataset.fv === tvSel && el.classList.contains('on')) || tvN === el) return; tvN = el; clearTimeout(tvT); const fv = cur === 'fav'; tvT = setTimeout(() => { if (!el.isConnected || trEnd) { tvN = 0; return; } if (!fv) gmMove(hero.querySelectorAll('.tvc'), el); tvT = setTimeout(() => { tvN = 0; if (el.isConnected) tvPick(el.dataset.fv); }, fv ? 0 : 110); }, fv ? 150 : 45); });
        el.addEventListener('mouseleave', () => { if (tvN === el && !el.classList.contains('on')) { tvN = 0; clearTimeout(tvT); } });
        el.addEventListener('focusin', () => tvPick(el.dataset.fv));
        el.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); fvMenu(el); }); });
      const big = hero.querySelector('.tvta.big'); if (big) { const h = big.dataset.fv; big.querySelector('.s3go').href = h + '#wt-dl'; big.querySelector('.s3fc').href = h; const f = big.querySelector('.fv'); f.dataset.fv = h; f.dataset.t = big.dataset.t; f.dataset.im = big.dataset.im; f.classList.toggle('on', !!FV.i[h]); }
      hero.querySelectorAll('[data-tp]').forEach((b) => { b.onclick = () => tvGo(+b.dataset.tp); });
      hero.querySelectorAll('[data-uf]').forEach((b) => { b.onclick = () => { if (uf === b.dataset.uf) return; uf = b.dataset.uf; VPG.upd = 1; tvSel = ''; draw(); }; });
      hero.querySelectorAll('[data-fo]').forEach((b) => { b.onclick = () => { fvOpen = b.dataset.fo; fvPg = 1; tvDraw(); };
        b.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); tvFolderMenu(b); }); });
      { const a = hero.querySelector('.tvadd'); if (a) a.onclick = () => fvNew(); }
      vis.forEach((c) => { saReq(c); tvMeta(c); });
      if (tvSel) tvPick(tvSel);
      tvPaint('');
      if (cur !== 'fav') { const k = cur; if (vis.length < per && vpMore(k) && st.items && !st.err) vpNeed(k, pg * per).then(() => { if (cur === k && tvOn() && vpFlat(k).length > (pg - 1) * per + vis.length) tvDraw(); }); else if (st.items) vpPre(k, pg); }
    };
    /* clic derecho sobre una carpeta (editar o borrar) o sobre "Todos" (orden) */
    const tvFolderMenu = (b) => { fvMenuClose(); const fo = FV.f.find((f) => f.id === b.dataset.fo), m = document.createElement('div'); m.className = 'fvm'; m.innerHTML = fo ? '<div class="fvh">' + esc(fo.n) + '</div><button data-a="ren">Editar carpeta…</button><button class="rm" data-a="del">Borrar carpeta</button>' : '<div class="fvh">Orden</div><button data-a="r">Recientes' + (fvSort === 'r' ? '<b>✓</b>' : '') + '</button><button data-a="a">A–Z' + (fvSort === 'a' ? '<b>✓</b>' : '') + '</button>'; sh.appendChild(m); const rc = b.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(rc.left, innerWidth - 278)) + 'px'; m.style.top = Math.max(8, rc.top - m.offsetHeight - 8) + 'px';
      m.onclick = (e) => { e.stopPropagation(); const x = e.target.closest('button'); if (!x) return; const a = x.dataset.a; fvMenuClose(); if (a === 'ren') fvNew(() => tvDraw(), fo); else if (a === 'del') fvAsk('Borrar carpeta', '“' + fo.n + '” se borra; sus juegos siguen en Mi lista.', 'Borrar', () => { FV.f = FV.f.filter((f) => f.id !== fo.id); Object.keys(FV.i).forEach((k) => { if (FV.i[k].f === fo.id) FV.i[k].f = ''; }); fvOpen = ''; fvSave(); tvDraw(); }); else { fvSort = a; fvPg = 1; tvDraw(); } }; };
    let tvBusy = false;
    const tvGo = async (p, sel) => { const k = cur, tot = tvPages(tvList()), o = tvPage(); p = Math.max(1, Math.min(p, tot)); if (p === o || tvBusy) return; tvBusy = true; const fw = p > o;
      try {
        const g = () => hero.querySelector('.tvg5, .tvg4, .tvr7'), g0 = g(), out = g0 && g0.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (fw ? -26 : 26) + 'px)' }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
        if (k !== 'fav' && vpFlat(k).length < p * vpn(k) && vpMore(k)) await vpNeed(k, p * vpn(k));
        if (out) await out.finished.catch(() => {}); if (cur !== k) return;
        if (k === 'fav') fvPg = p; else VPG[k] = p;
        tvSel = ''; tvDraw(true); hero.querySelectorAll('.tvbg>div').forEach((d) => d.classList.add('on'));
        if (sel === -1) { const all = hero.querySelectorAll('.tvc'); if (all.length) tvPick(all[all.length - 1].dataset.fv); }
        const g1 = g(); if (g1) g1.animate([{ opacity: 0, transform: 'translateX(' + (fw ? 26 : -26) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' });
      } finally { tvBusy = false; } };
    /* teclado: flechas para moverse; en el borde se pasa de página */
    const tvKey = (key) => { const els = [...hero.querySelectorAll('.tvc')]; if (!els.length) return; const i = Math.max(0, els.findIndex((e) => e.dataset.fv === tvSel)), cols = cur === 'new' ? 5 : cur === 'upd' ? 4 : 99;
      let j = i + (key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : key === 'ArrowDown' ? cols : -cols);
      if (cur === 'upd' && (key === 'ArrowDown' || key === 'ArrowUp')) { const a = els[i].getBoundingClientRect(), down = key === 'ArrowDown'; let best = -1, bd = 1e9; els.forEach((e, n) => { const b = e.getBoundingClientRect(); if (down ? b.top < a.bottom - 2 : b.bottom > a.top + 2) return; const d = Math.abs(b.left - a.left) + Math.abs(b.top - a.top) * 2; if (d < bd) { bd = d; best = n; } }); j = best; if (j < 0) return; }
      if (key === 'ArrowRight' && j >= els.length) { tvGo(tvPage() + 1); return; } if (key === 'ArrowLeft' && j < 0) { tvGo(tvPage() - 1, -1); return; }
      if (j < 0 || j >= els.length) return; tvPick(els[j].dataset.fv); };
    /* ---- paso entre pestañas: el arte del juego elegido viaja y toma la forma que tiene en la pestaña nueva
       (ventana completa, panel o tarjeta), y las carátulas que están en las dos pestañas van de un lugar al otro ---- */
    const TRK = (k) => k === 'hub' || TVT(k), TE = 'cubic-bezier(.3,.75,.08,1)', TD = 640;
    let trEnd = null;
    const trSh = { hub: 'linear-gradient(90deg,rgba(17,14,18,.92) 0,rgba(17,14,18,.6) 24%,rgba(17,14,18,.05) 56%),linear-gradient(180deg,rgba(17,14,18,.55) 0,rgba(17,14,18,0) 20%,rgba(17,14,18,.05) 42%,rgba(17,14,18,.82) 64%,#110e12 82%)',
      new: 'linear-gradient(0deg,#0c0c0e,rgba(12,12,14,0) 55%)', upd: 'linear-gradient(0deg,rgba(6,6,7,.94),rgba(6,6,7,.63) 28%,rgba(6,6,7,0) 72%)',
      fav: 'linear-gradient(0deg,#120d0f,rgba(18,13,15,0) 48%),linear-gradient(90deg,rgba(17,14,18,.96),rgba(17,14,18,.69) 22%,rgba(17,14,18,0) 60%),linear-gradient(rgba(17,14,18,.63),rgba(17,14,18,0) 20%)' };
    const trPos = { hub: '50% 20%', new: '38% 50%', upd: '50% 30%', fav: '50% 40%' };
    const trUrl = (el) => { const m = el && (el.style.backgroundImage.match(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g) || []).pop(); return m || ''; };
    const trBox = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    /* arte principal de cada pestaña: dónde está, qué forma tiene y qué juego es */
    const trMain = (root, k) => { const W = innerWidth, H = innerHeight, u = Math.min(W / 1600, H / 900) || 1;
      if (k === 'hub') { const c = root.querySelector('.s3c.on'), b = root.querySelector('.s3bg'); return c && { r: { x: 0, y: 0, w: W, h: H }, rd: 0, ih: '100%', href: c.dataset.h, img: trUrl(b && b.lastElementChild), lg: root.querySelector('.s3l'), bg: '#110e12' }; }
      if (k === 'fav') { const c = root.querySelector('.tvc.on'), b = root.querySelector('.tvbg'); return c && { r: { x: 0, y: 0, w: W, h: H }, rd: 0, ih: '74.4%', href: c.dataset.fv, img: trUrl(b && b.lastElementChild), lg: root.querySelector('.tvi>.tvl'), bg: '#120d0f' }; }
      if (k === 'new') { const c = root.querySelector('.tvc.on'), b = root.querySelector('.tvpn'); return c && b && { el: b, r: trBox(b), rd: 20 * u, ih: '70%', href: c.dataset.fv, img: trUrl(b.querySelector('.tvpa')), lg: b.querySelector('.tvl'), bg: '#0c0c0e' }; }
      const b = root.querySelector('.tvta.big'); return b && { el: b, r: trBox(b), rd: 16 * u, ih: '100%', href: b.dataset.fv, img: trUrl(b.querySelector('.tvw')), lg: b.querySelector('.tvl'), bg: '#1b181d' }; };
    /* tarjetas de la pestaña, por juego */
    const trCards = (root, k) => { const m = new Map(), u = Math.min(innerWidth / 1600, innerHeight / 900) || 1; root.querySelectorAll('.s3c,.tvc').forEach((el) => { if (el.classList.contains('big')) return; const h = el.dataset.h || el.dataset.fv, box = el.querySelector('.s3p,.tvp') || el, on = el.classList.contains('on');
        const wide = k === 'upd' || (on && k !== 'new'), im = el.querySelector('.s3v,.tvp>img'), wd = el.querySelector('.s3w,.tvw');
        m.set(h, { el, r: trBox(box), wide, rd: k === 'hub' ? 12 : (k === 'upd' ? 16 : 13) * u, img: wide ? trUrl(wd) : (im && im.getAttribute('src') ? tvCss(im.getAttribute('src')) : ''), pos: k === 'upd' ? '50% 30%' : wide ? '50% 40%' : k === 'hub' ? '50% 40%' : '50% 50%', sh: k === 'upd' ? trSh.upd : wide ? 'linear-gradient(0deg,rgba(6,6,7,.86),rgba(6,6,7,0) 66%)' : '' }); }); return m; };
    const trLogo = (box, hub) => { const im = box && box.querySelector('img'); const f = (nw, nh) => { const b = trBox(box), sc = hub ? Math.min(1, b.h / nh, 260 / nw) : Math.min(b.w / nw, b.h / nh); return { x: b.x, y: b.y + b.h - nh * sc, w: nw * sc, h: nh * sc }; }; return { im, f }; };
    const trFly = (a, b, o) => { const d = document.createElement('div'); d.className = 'trf'; d.style.zIndex = o.z || -1;
      const kf = (r, rd, bg) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', borderRadius: rd + 'px', backgroundColor: bg });
      const lay = (img, pos0, pos1, h0, h1, o0, o1) => { const i = document.createElement('i'); i.style.background = 'center/cover no-repeat'; if (img) i.style.backgroundImage = img; d.appendChild(i); i.animate([{ backgroundPosition: pos0, height: h0, opacity: o0 }, { backgroundPosition: pos1, height: h1, opacity: o1 }], { duration: o.d, delay: o.dl, easing: TE, fill: 'both' }); return i; };
      const pa = a.pos, pb = b.pos, ha = a.ih || '100%', hb = b.ih || '100%';
      lay(a.img, pa, pb, ha, hb, 1, 1); const top = lay('', pa, pb, ha, hb, a.img ? 0 : 1, 1); o.load((u) => { top.style.backgroundImage = tvCss(u); });
      if (a.sh) { const g = lay('', '0 0', '0 0', ha, hb, 1, 0); g.style.background = a.sh; } if (b.sh) { const g = lay('', '0 0', '0 0', ha, hb, 0, 1); g.style.background = b.sh; }
      w.appendChild(d); d.animate([kf(a.r, a.rd, a.bg || '#1b181d'), kf(b.r, b.rd, b.bg || '#1b181d')], { duration: o.d, delay: o.dl, easing: TE, fill: 'both' }); return d; };
    /* salida: el contenido viejo se corre y se apaga rápido */
    const trOut = (g, k, dir) => { const q8 = (x) => [...g.querySelectorAll(x)], out = (els, tr, st) => els.forEach((e, i) => e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: tr }], { duration: 130, delay: i * (st || 0), easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }));
      const sx = 'translateX(' + -dir * 26 + 'px)';
      out(q8('.tvhr,.s3hd'), 'translateY(-6px)'); out(q8('.tvi>*,.s3i>*'), sx, 12);
      const cs = q8('.s3c,.tvc'), l = dir > 0 ? cs : cs.slice().reverse(); out(l, k === 'upd' ? 'scale(.95)' : k === 'hub' || k === 'fav' ? 'translateY(22px)' : sx, 4);
      out(q8('.s3g'), 'translateY(18px)', 6); out(q8('.tvpn'), 'none'); out(q8('.tvmsg,.s3w8'), 'none'); };
    /* entrada: cada pestaña arma su contenido a su manera */
    const trIn = (k, dir, fz) => { const A = [], q8 = (x) => [...hero.querySelectorAll(x)], inn = (e, tr, dl, d) => { if (e) A.push(e.animate([{ opacity: 0, transform: tr }, { opacity: 1, transform: 'none' }], { duration: d || 500, delay: dl, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); };
      const txt = (e, dl) => { e.querySelectorAll('.tvn,.s3n,.tvl,.tvr,.tvmi,.tvb,.s3cl,.s3cm,.tvwi').forEach((x) => { const op = getComputedStyle(x).opacity; if (op !== '0') A.push(x.animate([{ opacity: 0 }, { opacity: op }], { duration: 320, delay: dl, fill: 'backwards' })); }); };
      q8('.tvhr>*,.tvhl>*,.tvch>button').forEach((e, i) => inn(e, 'translateY(-8px)', 140 + i * 24, 420));
      q8('.s3hd').forEach((e, i) => inn(e, 'translateY(12px)', 170 + i * 150, 460));
      q8('.tvi:not(.tvpn .tvi)>*,.s3i>*').forEach((e, i) => inn(e, 'translateX(' + dir * 34 + 'px)', 190 + i * 45, 560));
      q8('.tvpn .tvi>*').forEach((e, i) => inn(e, 'translateY(18px)', 300 + i * 50, 500));
      const cs = q8('.s3c,.tvc'), big = hero.querySelector('.tvta.big'), bb = big && trBox(big);
      cs.forEach((e, i) => { if (fz.has(e)) { txt(e, 380); return; }
        if (k === 'new') inn(e, 'translateY(34px) scale(.95)', 130 + ((dir > 0 ? i % 5 : 4 - i % 5) + Math.floor(i / 5) * 1.6) * 38, 560);
        else if (k === 'upd') { const r = trBox(e), dx = (bb.x + bb.w / 2 - r.x - r.w / 2) * .16, dy = (bb.y + bb.h / 2 - r.y - r.h / 2) * .16; inn(e, 'translate(' + dx + 'px,' + dy + 'px) scale(.9)', 150 + Math.hypot(dx, dy) * 1.5, 540); }
        else if (k === 'fav') inn(e, 'translateX(' + (90 + i * 26) + 'px)', 130 + i * 34, 620);
        else inn(e, 'translateY(38px)', 150 + i * 34, 560); });
      q8('.s3g').forEach((e, i) => inn(e, 'translateY(26px)', 330 + i * 32, 500)); q8('.tvmsg,.s3w8').forEach((e) => inn(e, 'none', 160));
      return A; };
    const trGo = (k, dir, change) => {
      gmEnd(); if (trEnd) trEnd(); const from = cur, node = hero.querySelector('.s3,.tv'); if (!node || matchMedia('(prefers-reduced-motion:reduce)').matches) { change(); return; }
      if (sBar) { sBar.cancel(); sBar = null; }
      const a = trMain(node, from), ca = trCards(node, from), la = a && trLogo(a.lg, from === 'hub'), lr = la && la.im && la.im.naturalWidth ? la.f(la.im.naturalWidth, la.im.naturalHeight) : null, hr = { left: hero.offsetLeft, top: hero.offsetTop, width: hero.offsetWidth, height: hero.offsetHeight };
      node.querySelectorAll('.in').forEach((e) => e.classList.remove('in'));
      const g = document.createElement('div'); g.className = 'trg'; g.style.cssText = 'left:' + hr.left + 'px;top:' + hr.top + 'px;width:' + hr.width + 'px;height:' + hr.height + 'px'; hero.parentNode.insertBefore(g, hero); g.appendChild(node);
      hero.classList.add('tr'); change();
      const nn = hero.querySelector('.s3,.tv'), b = nn && trMain(nn, k), cb = nn ? trCards(nn, k) : new Map(), F = [], fz = new Set(), full = (x) => x === 'hub' || x === 'fav';
      hero.querySelectorAll('.in').forEach((e) => e.classList.remove('in'));
      const C = (h) => { const o = (k === 'hub' ? SL : tvList()).find((x) => x.href === h); return o; }, art = (h, wide) => (ok) => { const c = C(h); if (c) sLoad(wide ? sArt(c) : sCov(c), wide ? HRm[c.href] || c.img : c.img, ok); };
      if (a && b) {
        a.pos = trPos[from]; a.sh = trSh[from]; b.pos = trPos[k]; b.sh = trSh[k];
        F.push(trFly(a, b, { d: TD, dl: 0, load: art(b.href, true) }));
        if (b.el) { b.el.classList.add('fz'); if (k === 'upd') fz.add(b.el); } if (a.el) a.el.classList.add('fz'); if (full(from)) { const o = g.querySelector('.s3bg,.tvbg'); if (o) o.remove(); const o2 = g.querySelector('.s3sh,.tvsh'); if (o2) o2.remove(); }
        if (full(k)) hero.classList.add('trh');
        /* carátulas compartidas */
        let n = 0; cb.forEach((y, h) => { const x = ca.get(h); if (!x || !x.img || !x.r.w || !y.r.w) return; x.el.classList.add('fz'); y.el.classList.add('fz'); fz.add(y.el); F.push(trFly(x, y, { d: TD - 60, dl: Math.min(n++, 8) * 14, load: art(h, y.wide) })); });
        /* el logo acompaña al arte cuando es el mismo juego */
        if (a.href === b.href && lr && b.lg) { const nw = la.im.naturalWidth, nh = la.im.naturalHeight, t = trLogo(b.lg, k === 'hub').f(nw, nh), im = document.createElement('img'); im.className = 'trl'; im.src = la.im.src; w.appendChild(im); a.lg.style.visibility = 'hidden'; b.lg.classList.add('fl');
          im.animate([lr, t].map((r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' })), { duration: TD, easing: TE, fill: 'both' }); F.push(im); }
      } else if (full(from)) g.querySelectorAll('.s3bg,.s3sh,.tvbg,.tvsh').forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'both' }));
      if (nn && !full(k)) nn.querySelectorAll('.tvbg,.tvsh').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, fill: 'backwards' }));
      if (!full(from) && !full(k)) g.querySelectorAll('.tvsh').forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, fill: 'both' }));
      trOut(g, from, dir); const A = nn ? trIn(k, dir, fz) : [];
      const T = setTimeout(() => end(), TD + 90);
      const end = () => { if (trEnd !== end) return; trEnd = null; clearTimeout(T); hero.querySelectorAll('.fz').forEach((e) => e.classList.remove('fz')); hero.querySelectorAll('.fl').forEach((e) => e.classList.remove('fl')); hero.classList.remove('trh'); g.remove(); F.forEach((f) => f.remove()); requestAnimationFrame(() => requestAnimationFrame(() => { if (!trEnd) hero.classList.remove('tr'); })); };
      trEnd = end; };
    const drawHub = () => {
      gr.className = 'gr st3'; gr.innerHTML = ''; gr.dataset.h = ''; $('#az').style.display = 'none'; ft.innerHTML = ''; $('.tl').style.display = 'none';
      drawStore();
    };
    recDone = true;
    let hubSig = '', hubN = -1;
    const hubLoad = () => {
      const U = (k) => { const t = tabs.find((x) => x.k === k); return t && t.url; };
      if (U('top') && !ST.top.pages[1] && !ST.top.busy) goPage('top', 1);
      setTimeout(() => { if (U('all') && !ST.all.items && !ST.all.busy) fetchTab('all', U('all')); }, 1800);
    };
    setInterval(() => {
      const sg = ['new', 'top', 'upd', 'all'].map((k) => ((ST[k] || {}).items || []).length).join(',');
      if (sg !== hubSig) { hubSig = sg; try { const sv = { t: Date.now() }; ['new', 'top', 'upd'].forEach((k) => { sv[k] = ((ST[k].items) || []).slice(0, 24).map((c) => ({ href: c.href, title: c.title, img: c.img, build: c.build || '' })); if (!sv[k].length) sv[k] = HC[k] || []; }); localStorage.setItem('wt_sr_hub_v1', JSON.stringify(sv)); } catch (e) {} }
      if (cur !== 'hub') return;
      if (ST.upd.err && !(ST.upd.items || []).length && !ST.upd.busy && Date.now() - (ST.upd.rt || 0) > 20000) { const first = !ST.upd.rt; ST.upd.rt = Date.now(); if (!first) { const t = tabs.find((x) => x.k === 'upd'); if (t) fetchTab('upd', t.url).then(() => { if ((ST.upd.items || []).length) ST.upd.err = ''; }); } }
      const key = ['new', 'top', 'upd'].map((k) => ((ST[k] || {}).items || []).length).join(',') + '|' + (ST.new.busy ? 1 : 0) + (ST.upd.err ? 'e' : '') + '|' + Object.keys(FV.i).length; if (key === hubDrawn) return; draw(); hubDrawn = key;
      
    }, 500);
    let hubDrawn = '';
    const draw = () => {
      if (cur === 'hub') { hubDrawn = ''; drawHub(); return; }
      if (tvOn()) { tvDraw(); return; }
      tvClear();
      if (cur === 'fav') { drawFav(); return; }
      $('.tl').style.display = ''; gr.dataset.h = '';
      const t = tabs.find((x) => x.k === cur), st = ST[cur], list = filt();
      $('.tl .ct').style.display = 'none';
      $('#tt').textContent = q ? 'Resultados para “' + q + '”' : t.t; $('#ts').textContent = st.items ? list.length + ' juegos' + (st.next && !q ? ' · hay más para cargar' : '') : 'Cargando…';
      gr.className = 'gr' + mvC() + (cur === 'upd' ? ' ud pzg' : cur === 'all' ? ' ud a3' : '');
      if (!q && (cur === 'new' || cur === 'top' || cur === 'upd')) { drawVP(); return; }
      if (!st.items) { gr.innerHTML = Array.from({ length: 14 }, () => '<div class="' + (cur === 'upd' ? 'sk2' : 'sk') + '"></div>').join(''); ft.innerHTML = ''; hero.innerHTML = ''; return; }
      const az = $('#az'); az.style.display = cur === 'all' && st.items ? 'flex' : 'none';
      if (cur === 'all') {
        const lt = (c) => { const x = c.title.trim().charAt(0).toUpperCase(); return /[A-Z]/.test(x) ? x : '#'; }; const first = {}; list.forEach((c, ix) => { const l = lt(c); if (first[l] === undefined) first[l] = ix; });
        const pgs0 = Math.max(1, Math.ceil(list.length / PER)), p0 = Math.min(Math.max(1, pgN), pgs0), curL = selL && first[selL] !== undefined && Math.floor(first[selL] / PER) + 1 === p0 ? selL : (list[(p0 - 1) * PER] ? lt(list[(p0 - 1) * PER]) : '');
        az.innerHTML = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => '<button data-l="' + l + '"' + (first[l] === undefined ? ' disabled' : '') + (l === curL ? ' class="on"' : '') + '>' + l + '</button>').join('');
        if (!az.dataset.s) { az.dataset.s = 1; az.classList.add('ent'); setTimeout(() => az.classList.remove('ent'), 2200); }
        az.querySelectorAll('button:not(:disabled)').forEach((b) => { b.onclick = () => { selL = b.dataset.l; pgN = Math.floor(first[selL] / PER) + 1; draw(); const tr = gr.querySelector('[data-i="' + first[selL] + '"]'); if (tr) w.scrollTo({ top: Math.max(0, tr.getBoundingClientRect().top - w.getBoundingClientRect().top + w.scrollTop - 150), behavior: 'smooth' }); }; });
      }
      if (cur === 'all') {
        const pages = Math.max(1, Math.ceil(list.length / PER)); pgN = Math.min(Math.max(1, pgN), pages); const base = (pgN - 1) * PER, vis2 = list.slice(base, base + PER);
        $('#ts').textContent = list.length + ' juegos · página ' + pgN + ' de ' + pages;
        gr.innerHTML = vis2.length ? vis2.map((c, j) => row(c, base + j, true)).join('') : '<div class="em">No hay juegos que coincidan</div>'; arm();
        if (ioC) gr.querySelectorAll('.up2').forEach((cd) => { const it = allItems().find((c) => c.href === cd.href); if (!cd.dataset.cv && !(it && it.m)) { cd.dataset.cv = 1; ioC.observe(cd); } });
        ft.innerHTML = pager(pages, pgN) || (st.err ? '<span class="er">' + esc(st.err) + '</span>' : ''); ft.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { selL = ''; pgN = +b.dataset.p; w.scrollTo({ top: Math.max(0, gr.offsetTop - 120), behavior: 'smooth' }); draw(); }; }); return;
      }
      if (cur === 'new' && q.trim()) {
        const ok = RS.q === q.trim().toLowerCase(); $('#ts').textContent = ok ? list.length + (list.length === 1 ? ' resultado' : ' resultados') : 'Buscando…'; if (ok) setTimeout(() => window.__wtInfoVis && window.__wtInfoVis(), 400);
        gr.innerHTML = list.length ? list.map(card).join('') : '<div class="em">' + (ok ? 'No hay juegos que coincidan' : 'Buscando en el Catálogo…') + '</div>'; arm(); ft.innerHTML = ''; return;
      }
      if (PAGED(cur)) {
        const loaded = Object.keys(st.pages).map(Number), pages = st.total || (Math.max(1, ...loaded) + 1);
        $('#ts').textContent = list.length + ' juegos · página ' + st.cur + (st.total ? ' de ' + st.total : '');
        gr.innerHTML = list.length ? list.map(card).join('') : '<div class="em">No hay juegos que coincidan</div>'; arm();
        ft.innerHTML = pager(pages, st.cur) + (st.busy ? '<div class="er" style="margin-top:12px">Cargando…</div>' : '') + (st.err ? '<div class="er" style="margin-top:12px">' + esc(st.err) + '</div>' : '');
        ft.style.display = 'grid'; ft.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => goPage(cur, +b.dataset.p); }); return;
      }
      const nFav = cur === 'upd' ? list.filter((c) => FV.i[c.href]).length : 0, list2 = cur === 'upd' && uf === 'fav' ? list.filter((c) => FV.i[c.href]) : list;
      const UPG = 18, upPages = Math.max(1, Math.ceil(list2.length / UPG)); if (cur === 'upd') pgN = Math.min(Math.max(1, pgN), upPages);
      const vis = cur === 'upd' ? list2.slice((pgN - 1) * UPG, pgN * UPG) : list2.slice(0, q ? 400 : Math.max(shown, PAGE));
      const chipH = cur === 'upd' ? '<div class="pzf"><button data-uf="all"' + (uf === 'all' ? ' class="on"' : '') + '>Todos<b>' + list.length + '</b></button><button data-uf="fav"' + (uf === 'fav' ? ' class="on"' : '') + '>De tu lista<b>' + nFav + '</b></button></div>' : '';
      gr.innerHTML = chipH + (vis.length ? vis.map(card).join('') : '<div class="em">' + (uf === 'fav' ? 'Ninguna actualización de tu lista por ahora' : 'No hay juegos que coincidan') + '</div>'); try { localStorage.setItem('wt_sr_ver_v1', JSON.stringify(LSV)); } catch (e) {} arm(); if (ioC) (cur === 'upd' ? gr.querySelectorAll('.up2') : [...gr.querySelectorAll('.ph')].map((p) => p.closest('.cd'))).forEach((cd) => { const it = cur === 'upd' ? allItems().find((c) => c.href === cd.href) : null; if (cd && !cd.dataset.cv && !(it && it.m)) { cd.dataset.cv = 1; ioC.observe(cd); } });
      if (cur === 'upd') { $('#ts').textContent = list2.length + ' juegos' + (upPages > 1 ? ' · página ' + pgN + ' de ' + upPages : '');
        ft.innerHTML = pager(upPages + (st.next ? 1 : 0), pgN) + (st.busy ? '<span class="er">Cargando…</span>' : '');
        ft.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const p = +b.dataset.p; if (p > upPages && st.next) { pgN = p; fetchTab('upd', st.next).then(draw); draw(); return; } pgN = p; draw(); }; }); return; }
      const more = list.length > vis.length;
      ft.innerHTML = more || (st.next && !q) ? '<button id="mr">' + (st.busy ? 'Cargando…' : 'Cargar más') + '</button>' : (st.err ? '<span class="er">' + esc(st.err) + '</span>' : '');
      const mr = $('#mr'); if (mr) mr.onclick = loadMore;
    };
    const fetchTab = async (k, url) => {
      const st = ST[k]; if (st.busy) return; st.busy = 1;
      /* la lista guardada se usa al instante aunque sea vieja; si tiene más de 6 horas se renueva por detrás */
      if (k === 'all' && !(st.items || []).length) { try { localStorage.removeItem('wt_sr_all_v1'); const c = JSON.parse(localStorage.getItem('wt_sr_all_v2') || 'null'); if (c && Array.isArray(c.items) && c.items.length > 50) { st.items = c.items; st.pg = 1; st.next = ''; if (k === cur) { draw(); drawHero(); } if (Date.now() - c.t < 216e5) { st.busy = 0; return; } st.old = 1; } } catch (e) {} }
      try { const r = await fetch(url, { credentials: 'include' }); if (r.status === 404 && (ST[k].items || []).length) { st.next = ''; st.busy = 0; if (k === cur) draw(); return; } if (!r.ok) throw new Error('HTTP ' + r.status); const doc = new DOMParser().parseFromString(await r.text(), 'text/html'); if (st.old) { const fr = cardsFrom(doc, url, 'all'); st.old = 0; if (fr.length >= st.items.length * .8) st.items = []; } const have = new Set((st.items || []).map((c) => c.href)); const add = cardsFrom(doc, url, k === 'new' ? 'new' : k === 'all' ? 'all' : 'x').filter((c) => !have.has(c.href)); await Promise.all(add.filter((c) => k !== 'all' && (!c.img || k === 'upd')).slice(0, 10).map((c) => metaOf(c.href).then((m) => { c.m = m; if (m.img) c.img = m.img; }))); st.items = (st.items || []).concat(add); if (k === 'upd') { const tt = totalOf(doc); if (tt > (st.total || 0)) st.total = tt; if (!st.psize) st.psize = add.length; } if (k === 'all') st.items.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })); st.pg++; st.next = add.length && k !== 'all' ? nxt(k, doc, url, st.pg) : ''; st.err = add.length || st.items.length ? '' : 'No se encontraron juegos en esta sección'; if (k === 'all' && st.items.length > 50) { try { localStorage.setItem('wt_sr_all_v2', JSON.stringify({ t: Date.now(), items: st.items.map((c) => { const r = Object.assign({}, c); delete r.m; return r; }) })); } catch (e) {} } }
      catch (e) { st.next = ''; st.items = st.items || []; st.err = 'No se pudo cargar: ' + String(e.message || e).slice(0, 110); }
      st.busy = 0; if (k === cur) { draw(); if (k !== 'new' || true) drawHero(); }
    };
    const loadMore = () => { const st = ST[cur], list = filt(); if (list.length > shown && !q) { shown += PAGE; draw(); return; } if (st.next) fetchTab(cur, st.next).then(() => { shown += PAGE; draw(); }); };
    { const sn = ST.new, pn = +((/\/page\/(\d+)/.exec(location.pathname) || [0, 1])[1]); sn.pages[pn] = firstCards; sn.cur = pn; sn.psize = firstCards.length; sn.total = totalOf(document); sn.ph = phOf(document, location.href); }
    const pageUrl = (k, n) => { if (k === 'new') return n < 2 ? location.origin + '/' : location.origin + '/page/' + n + '/'; const b = new URL(tabs.find((x) => x.k === k).url); b.hash = ''; b.search = ''; b.pathname = b.pathname.replace(/\/page\/\d+\/?$/, '/').replace(/\/?$/, '/'); return n < 2 ? b.href : b.href + 'page/' + n + '/'; };
    const showPage = (k, n) => {
      const st = ST[k], fw = n > st.cur; st.cur = n;
      if (k !== cur) { st.items = st.pages[n]; return; }
      clearTimeout(swT); gr.classList.remove('xl', 'xr', 'ol', 'or'); void gr.offsetWidth; gr.classList.add(fw ? 'ol' : 'or'); hero.classList.add('o');
      swT = setTimeout(() => { st.items = st.pages[n]; gr.classList.remove('ol', 'or'); draw(); gr.classList.add(fw ? 'xl' : 'xr'); hero.classList.remove('o'); drawHero(); w.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => gr.classList.remove('xl', 'xr'), 700); }, 140);
    };
    const decH = (h) => { const d = document.createElement('textarea'); d.innerHTML = String(h || ''); return d.value; };
    const wpPage = async (n, per) => {
      const u = location.origin + '/wp-json/wp/v2/posts?per_page=' + per + '&page=' + n + '&_embed=wp:featuredmedia&_fields=link,title,_links,_embedded';
      const r = await fetch(u, { credentials: 'include', headers: { Accept: 'application/json' } }); if (!r.ok) return null;
      const j = await r.json().catch(() => null); if (!Array.isArray(j) || !j.length) return null;
      const tp = +r.headers.get('X-WP-TotalPages') || 0;
      const items = j.map((p) => { const m = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0], sz = m && m.media_details && m.media_details.sizes; const img = (sz && ((sz.medium_large || sz.large || sz.full || {}).source_url)) || (m && m.source_url) || ''; return { href: p.link, title: clean(decH(p.title && p.title.rendered)), img, build: '' }; }).filter((x) => x.href && x.title);
      return items.length ? { items, tp } : null;
    };
    let wpOk = null;
    /* páginas propias del Catálogo: siempre la misma cantidad de juegos por pantalla, sin importar cómo pagina el sitio;
       la página siguiente se carga de antemano (datos e imágenes) para que el cambio sea instantáneo */
    const vpn = (k) => (k === 'new' ? 10 : k === 'upd' ? 9 : 12), VPG = {}; let vpFast = false;
    const vpLoad = async (k, n) => { const st = ST[k]; st.vpl = st.vpl || {}; if (st.pages[n] || st.vpl[n] || (st.total && n > st.total)) return; st.vpl[n] = 1;
      try {
        if (k === 'new' && wpOk !== false) { const w0 = await wpPage(n, st.psize || 12).catch(() => null); if (w0) { wpOk = true; if (w0.tp) st.total = w0.tp; st.pages[n] = w0.items; return; } wpOk = false; }
        const url = (st.ph && st.ph[n]) || pageUrl(k, n), r = await fetch(url, { credentials: 'include' }); if (r.status === 404) { st.total = Math.max(1, n - 1); return; } if (!r.ok) return;
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html'); st.pages[n] = cardsFrom(doc, url, k === 'new' ? 'new' : 'x');
        try { const t = totalOf(doc); if (t && !st.total) st.total = t; const ph = phOf(doc, url); if (ph) st.ph = Object.assign({}, st.ph || {}, ph); } catch (e) {}
      } catch (e) {} finally { delete st.vpl[n]; } };
    const vpFlat = (k) => { const st = ST[k]; if (k === 'upd') { const l = (st.items || []); return uf === 'fav' ? l.filter((c) => FV.i[c.href]) : l; } const out = [], seen = new Set(); for (let n = 1; st.pages[n]; n++) st.pages[n].forEach((c) => { if (!seen.has(c.href)) { seen.add(c.href); out.push(c); } }); return out; };
    const vpMore = (k) => { const st = ST[k]; if (k === 'upd') return !!st.next; let n = 1; while (st.pages[n]) n++; return !st.total || n <= st.total; };
    const vpNeed = async (k, upto) => { for (let i = 0; i < 6 && vpFlat(k).length < upto && vpMore(k); i++) { const st = ST[k]; if (k === 'upd') { if (st.busy) await new Promise((z) => setTimeout(z, 150)); else await fetchTab('upd', st.next); } else { let n = 1; while (st.pages[n]) n++; await vpLoad(k, n); if (!st.pages[n]) break; } } };
    const vpTotal = (k) => { const st = ST[k], f = vpFlat(k).length; if (f && !vpMore(k)) return Math.max(1, Math.ceil(f / vpn(k))); if (st.total) { const per = (st.pages[1] || []).length || st.psize || 18; return Math.max(1, Math.ceil(st.total * per / vpn(k))); } return Math.max(1, Math.ceil(f / vpn(k)) + (vpMore(k) ? 1 : 0)); };
    const vpPre = (k, p) => { vpNeed(k, (p + 1) * vpn(k)).then(() => { vpFlat(k).slice(p * vpn(k), (p + 1) * vpn(k)).forEach((c) => { if (c.img) { const i = new Image(); i.src = c.img; } }); if (cur === k && VPG[k] === p && !q) { const nx = ft.querySelector('.nv2:last-child'); if (nx) nx.disabled = p >= vpTotal(k); } }); };
    const vpGo = async (p) => { const k = cur, tot = vpTotal(k); p = Math.max(1, Math.min(p, tot)); const o = VPG[k] || 1; if (p === o) return; const fw = p > o; VPG[k] = p;
      const out = gr.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (fw ? -26 : 26) + 'px)' }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      const ready = vpFlat(k).length >= p * vpn(k) || !vpMore(k) ? Promise.resolve() : vpNeed(k, p * vpn(k));
      try { await Promise.all([out.finished, ready]); } catch (e) {} if (cur !== k) return; vpFast = true; drawVP(); vpFast = false; out.cancel();
      gr.animate([{ opacity: 0, transform: 'translateX(' + (fw ? 26 : -26) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    const drawVP = () => { const k = cur, st = ST[k]; if (VPG[k] > 1 && !vpMore(k) && vpFlat(k).length && (VPG[k] - 1) * vpn(k) >= vpFlat(k).length) VPG[k] = Math.max(1, Math.ceil(vpFlat(k).length / vpn(k))); const p = VPG[k] = VPG[k] || 1, flat = vpFlat(k), tot = vpTotal(k), vis = flat.slice((p - 1) * vpn(k), p * vpn(k));
      $('#ts').textContent = !vis.length ? (vpMore(k) ? 'Cargando…' : '') : tot > 1 ? 'Página ' + p : (flat.length === 1 ? '1 juego' : flat.length + ' juegos');
      const chipH = k === 'upd' ? '<div class="pzf"><button data-uf="all"' + (uf === 'all' ? ' class="on"' : '') + '>Todos</button><button data-uf="fav"' + (uf === 'fav' ? ' class="on"' : '') + '>De tu lista</button></div>' : '';
      gr.innerHTML = chipH + (vis.length ? vis.map((c, i) => card(c, (p - 1) * vpn(k) + i)).join('') : '<div class="em">' + (flat.length || !vpMore(k) ? (k === 'upd' && uf === 'fav' ? 'Ninguna actualización de tu lista por ahora' : 'No hay juegos para mostrar') : 'Cargando…') + '</div>');
      if (vpFast) gr.querySelectorAll('.rv').forEach((e) => { e.dataset.a = 1; e.style.transitionDelay = '0ms'; e.classList.add('in'); }); else arm();
      ft.innerHTML = pager(tot, p); ft.style.display = ''; ft.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => vpGo(+b.dataset.p); });
      if (!vis.length && vpMore(k)) vpNeed(k, p * vpn(k)).then(() => { if (cur === k) drawVP(); }); else vpPre(k, p); };
    const goPage = async (k, n) => {
      const st = ST[k]; if (st.busy || n < 1) return;
      if (st.pages[n]) { showPage(k, n); return; }
      st.busy = 1; st.err = ''; if (k === cur && st.items) draw();
      if (k === 'new' && wpOk !== false) {
        try { const per = st.psize || 12, w0 = await wpPage(n, per);
          if (w0) { wpOk = true; if (w0.tp) st.total = w0.tp; st.pages[n] = w0.items; st.busy = 0; showPage(k, n); return; }
          wpOk = false; } catch (e) { wpOk = false; }
      }
      try { const url = (st.ph && st.ph[n]) || pageUrl(k, n), r = await fetch(url, { credentials: 'include' });
        if (r.status === 404) { st.total = Math.max(1, n - 1); st.busy = 0; if (k === cur) draw(); return; }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html'), items = cardsFrom(doc, url, k === 'new' ? 'new' : 'x');
        if (!items.length) { st.total = Math.max(1, n - 1); st.busy = 0; if (k === cur) draw(); return; }
        { const first = (st.pages[1] || []).map((x) => x.href), same = items.filter((x) => first.includes(x.href)).length; if (n > 1 && first.length && same >= Math.ceil(items.length * 0.6)) throw new Error('esa página repite la 1 · ' + url.replace(location.origin, '')); }
        st.ph = Object.assign(st.ph || {}, phOf(doc, url));
        const t = totalOf(doc); if (t > (st.total || 0)) st.total = t; st.pages[n] = items; if (n === 1 || !st.psize) st.psize = items.length; st.busy = 0; showPage(k, n);
      } catch (e) { st.busy = 0; st.err = 'No se pudo cargar: ' + String(e.message || e).slice(0, 110); if (k === cur) draw(); }
    };
    let swT = 0;
    /* Lanzamientos: la página 1 sale siempre de la lista en vivo del sitio (la misma que ve cualquiera), 18 por página, y se vuelve a pedir cada 4 minutos */
    const NEWPS = 18;
    const refNew = async () => {
      try {
        if (wpOk === false) return;
        const w0 = await wpPage(1, NEWPS); if (!w0) { if (wpOk === null) wpOk = false; return; } wpOk = true;
        const st = ST.new, old = (st.pages[1] || []).map((x) => x.href).join('|'), nw = w0.items.map((x) => x.href).join('|');
        if (w0.tp) st.total = w0.tp;
        if (old !== nw || st.psize !== NEWPS) {
          if (st.psize !== NEWPS) { for (const k in st.pages) if (+k !== 1) delete st.pages[k]; st.psize = NEWPS; }
          st.pages[1] = w0.items;
          if (st.cur === 1) { st.items = st.pages[1]; if (cur === 'new') { draw(); try { drawHero(); } catch (e) {} } }
        } else if (cur === 'new') draw();
      } catch (e) {}
    };
    setTimeout(refNew, 400); setInterval(refNew, 240000);
    const sw = (k, keep) => {
      if (!keep) srClose();
      try { clearTimeout(sT); sK++; if (!keep) $('#sq').blur(); } catch (e) {}
      const di = tabs.findIndex((x) => x.k === k) - tabs.findIndex((x) => x.k === cur), fw = di > 0; clearTimeout(swT);
      if (TRK(k) && TRK(cur) && !q.trim() && k !== cur && hero.querySelector('.s3,.tv')) {
        sh.querySelectorAll('#tb button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); pill(); gr.classList.remove('xl', 'xr', 'ol', 'or'); hero.classList.remove('o');
        trGo(k, fw ? 1 : -1, () => { cur = k; tvSel = ''; tvSig = ''; tvBg = ''; hero.__sig = ''; shown = PAGE; pgN = 1; if (!keep) VPG[k] = 1; sFromHub = '';
          if (k === 'fav') { fvOpen = ''; fvPg = 1; } draw(); if (k === 'hub') hubLoad(); else if (k !== 'fav' && !ST[k].items) { if (PAGED(k)) goPage(k, 1); else fetchTab(k, tabs.find((x) => x.k === k).url); } });
        return; }
      sh.querySelectorAll('#tb button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); pill(); w.scrollTo({ top: 0, behavior: 'smooth' });
      gr.classList.remove('xl', 'xr', 'ol', 'or'); void gr.offsetWidth; gr.classList.add(fw ? 'ol' : 'or'); hero.classList.add('o');
      swT = setTimeout(() => {
        cur = k; tvSel = ''; shown = PAGE; pgN = 1; if (!keep) VPG[k] = 1; q = ''; sFromHub = ''; $('#q').value = ''; $('#sq').value = ''; $('.ssl').classList.remove('has', 'ld'); gr.classList.remove('ol', 'or'); draw(); gr.classList.add(fw ? 'xl' : 'xr'); hero.classList.remove('o');
        if (k === 'fav') { fvOpen = ''; drawFav(); } else if (k === 'hub') { hubLoad(); drawHero(); } else if (ST[k].items) drawHero(); else if (PAGED(k)) goPage(k, 1); else fetchTab(k, tabs.find((x) => x.k === k).url);
        setTimeout(() => gr.classList.remove('xl', 'xr'), 700);
      }, 140);
    };
    sh.querySelectorAll('#tb button').forEach((b) => { b.onclick = () => { if (b.dataset.k !== cur) sw(b.dataset.k); else srClose(); }; });
    const remote = async (val) => {
      const qq = val.trim().toLowerCase(); if (qq.length < 3) { if (RS.q) { RS = { q: '', items: [] }; draw(); } return; }
      let items = [];
      try {
        const r = await fetch(location.origin + '/wp-json/wp/v2/posts?search=' + encodeURIComponent(qq) + '&per_page=40&_embed=wp:featuredmedia&_fields=link,title,_links,_embedded', { credentials: 'include', headers: { Accept: 'application/json' } });
        if (r.ok) { const j = await r.json().catch(() => null); if (Array.isArray(j)) items = j.map((p) => { const m = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0], sz = m && m.media_details && m.media_details.sizes; const img = (sz && ((sz.medium_large || sz.large || sz.full || {}).source_url)) || (m && m.source_url) || ''; return { href: p.link, title: clean(decH(p.title && p.title.rendered)), img, build: '' }; }).filter((x) => x.href && x.title); }
      } catch (e) {}
      if (!items.length) { try { const u = location.origin + '/?s=' + encodeURIComponent(qq), r2 = await fetch(u, { credentials: 'include' }); if (r2.ok) items = cardsFrom(new DOMParser().parseFromString(await r2.text(), 'text/html'), u, 'x'); } catch (e) {} }
      const nz = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, ''), ws = qq.split(/\s+/).map(nz).filter(Boolean); items = items.filter((c) => ws.every((w) => nz(c.title).indexOf(w) >= 0));
      if (q.trim().toLowerCase() !== qq) return; RS = { q: qq, items }; draw();
    };
    /* búsqueda sobre la lista completa de juegos del sitio (la de "Todos los juegos"): encuentra todo lo que existe,
       con coincidencia por palabras; el buscador del sitio queda solo de respaldo */
    const azN = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&amp;/g, '&').replace(/['’`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const azWait = async () => { const U = (tabs.find((x) => x.k === 'all') || {}).url; if (!U) return []; if (!(ST.all.items || []).length && !ST.all.busy) fetchTab('all', U); for (let i = 0; i < 250 && !(ST.all.items || []).length && ST.all.busy; i++) await new Promise((z) => setTimeout(z, 100)); return ST.all.items || []; };
    /* abreviaturas comunes y números romanos: "gta 5" encuentra Grand Theft Auto V */
    const AZA = { gta: 'grand theft auto', rdr: 'red dead redemption', rdr2: 'red dead redemption 2', cod: 'call of duty', gow: 'god of war', tlou: 'the last of us', mgs: 'metal gear solid', nfs: 'need for speed', ffvii: 'final fantasy vii', ff7: 'final fantasy vii', re4: 'resident evil 4', botw: 'breath of the wild', ac: 'assassins creed', pes: 'pro evolution soccer', cs: 'counter strike', lol: 'league of legends', gtav: 'grand theft auto v', gta5: 'grand theft auto v', gtavi: 'grand theft auto vi', gta6: 'grand theft auto vi', dbz: 'dragon ball', mk: 'mortal kombat', sw: 'star wars', ds: 'dark souls', bo: 'black ops', rl: 'rocket league', tw3: 'the witcher 3', kh: 'kingdom hearts', wow: 'world of warcraft', hl: 'half life', hl2: 'half life 2', l4d: 'left 4 dead', l4d2: 'left 4 dead 2', r6: 'rainbow six', fh5: 'forza horizon 5', fh4: 'forza horizon 4' };
    const AZR = { 1: 'i', 2: 'ii', 3: 'iii', 4: 'iv', 5: 'v', 6: 'vi', 7: 'vii', 8: 'viii', 9: 'ix', 10: 'x', 11: 'xi', 12: 'xii', 13: 'xiii' }, AZD = {}; Object.keys(AZR).forEach((k) => { AZD[AZR[k]] = k; });
    /* índice: cada título se normaliza una sola vez */
    const AZS = new Set(['the', 'a', 'an', 'of', 'and', 'el', 'la', 'los', 'las', 'de', 'del', 'y', 'to', 'in']), AZC = new Map();
    const azIx = (c) => { let x = AZC.get(c.title); if (!x) { const n = azN(c.title), w = n.split(' '); x = { n, w, j: w.join(''), ac: w.map((z) => (/^\d/.test(z) ? z : z[0])).join(''), as: w.filter((z) => !AZS.has(z)).map((z) => (/^\d/.test(z) ? z : z[0])).join('') }; AZC.set(c.title, x); } return x; };
    /* distancia de escritura con letras invertidas; corta apenas se pasa del máximo */
    const azD = (p, r, mx) => { if (Math.abs(p.length - r.length) > mx) return 9; let a = [], b = Array.from({ length: r.length + 1 }, (_, i) => i); for (let i = 1; i <= p.length; i++) { const d = [i]; let lo = i; for (let k = 1; k <= r.length; k++) { let v = Math.min(b[k] + 1, d[k - 1] + 1, b[k - 1] + (p[i - 1] === r[k - 1] ? 0 : 1)); if (i > 1 && k > 1 && p[i - 1] === r[k - 2] && p[i - 2] === r[k - 1]) v = Math.min(v, a[k - 2] + 1); d.push(v); if (v < lo) lo = v; } if (lo > mx) return 9; a = b; b = d; } return b[r.length]; };
    /* formas de leer lo escrito: tal cual, con abreviaturas y separando letras de números (fifa23, gta5) */
    const azV = (qq) => { const n = azN(qq), out = new Set([n]), ex = (t) => t.split(' ').map((w) => AZA[w] || w).join(' '); out.add(ex(n)); const sp = n.replace(/([a-z])(\d)/g, '$1 $2').replace(/(\d)([a-z])/g, '$1 $2'); out.add(sp); out.add(ex(sp)); return [...out].filter(Boolean).map((t) => ({ n: t, w: t.split(' '), j: t.replace(/ /g, '') })); };
    const azSame = (w, t) => t === w || AZR[w] === t || AZD[w] === t;
    /* puntaje: cuanto más bajo, mejor; 99 = no coincide */
    const azRate = (x, v) => {
      if (x.n === v.n) return 0; if (x.n.indexOf(v.n + ' ') === 0) return 1; if (x.w.length >= v.w.length && v.w.every((w, i) => azSame(w, x.w[i]))) return 1.1;
      let pen = 0, last = -1, ord = true, miss = 0; for (const w of v.w) { let at = x.w.findIndex((t, i) => i > last && azSame(w, t)); if (at < 0) at = x.w.findIndex((t) => azSame(w, t)); if (at < 0) { at = x.w.findIndex((t, i) => i > last && t.indexOf(w) === 0); if (at < 0) at = x.w.findIndex((t) => t.indexOf(w) === 0); if (at >= 0) pen += /^\d+$/.test(w) ? .6 : .15; } if (at < 0) { if (AZS.has(w)) { pen += .4; continue; } miss = 1; break; } if (at < last) ord = false; last = at; }
      if (!miss) return (x.n.indexOf(v.n) === 0 ? 1.2 : (' ' + x.n).indexOf(' ' + v.n) >= 0 ? 2 : ord ? 2.6 : 3.2) + pen;
      if (v.j.length >= 4 && x.j.indexOf(v.j) === 0) return 2.4;
      if (v.w.length === 1 && v.j.length >= 3 && (x.ac === v.j || x.as === v.j)) return 2.8;
      if (v.w.length === 1 && v.j.length >= 3 && x.w.length > 2 && (x.ac.indexOf(v.j) === 0 || x.as.indexOf(v.j) === 0)) return 3.6;
      if (v.j.length >= 5 && x.j.indexOf(v.j) > 0) return 4;
      return 99; };
    const azFuzzy = (x, v) => { let tot = 0; for (const w of v.w) { if (AZS.has(w)) continue; let m = 9; const mx = w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0; for (const t of x.w) { if (azSame(w, t) || t.indexOf(w) === 0) { m = 0; break; } if (!mx || /^\d+$/.test(w)) continue; m = Math.min(m, azD(w, t, mx)); if (t.length > w.length) m = Math.min(m, azD(w, t.slice(0, w.length), mx) + .3); } if (m > mx + .3) { tot = 99; break; } tot += m; } if (tot < 99) return 5 + tot; if (v.j.length >= 6) { const mx = v.j.length >= 9 ? 2 : 1, d = Math.min(azD(v.j, x.j, mx), azD(v.j, x.j.slice(0, v.j.length), mx) + .3); if (d <= mx + .3) return 6 + d; } return 99; };
    const azFind = (list, qq) => { const V = azV(qq); if (!V.length) return []; const run = (f) => { const o = []; for (const c of list) { const x = azIx(c); let r = 99; for (const v of V) { const k = f(x, v); if (k < r) r = k; } if (r < 99) o.push([r, x.w.length, x.n.length, c]); } return o; };
      let out = run(azRate); if (!out.length) out = run(azFuzzy);
      /* nada con todas las palabras: los que comparten las más importantes */
      if (!out.length) { const big = V[V.length - 1].w.filter((w) => !AZS.has(w) && w.length >= 4); if (big.length > 1) out = run((x) => { const h = big.filter((w) => x.w.some((t) => t === w || t.indexOf(w) === 0)).length; return h && h >= big.length / 2 ? 9 - h : 99; }).slice(0, 24); }
      return out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map((x) => x[3]); };
    /* todo lo conocido junto: lista completa, novedades, populares, actualizados y lo que ya respondió el sitio */
    const AZX = new Map(); const azPool = () => { const m = new Map(), add = (c) => { if (!c || !c.href || !c.title) return; const k = c.href.replace(/[?#].*$/, '').replace(/\/$/, ''), o = m.get(k); if (!o) m.set(k, c); else { if (!o.img && c.img) o.img = c.img; if (!o.build && c.build) o.build = c.build; } }; (ST.all.items || []).forEach(add); allItems().forEach(add); AZX.forEach(add); return [...m.values()]; };
    const azLocal = (qq) => { RS = { q: qq.toLowerCase(), items: [] }; RS.items = azFind(azPool(), qq).slice(0, 60); return RS.items.length; };
    /* el sitio se consulta siempre por detrás y suma lo que falte; cada consulta se recuerda durante la visita */
    const AZQ = new Map(); const azSite = (qq) => { const v = azV(qq), k = v[v.length > 1 && AZA[v[0].n] ? 1 : 0].n; if (!AZQ.has(k)) { const p = (async () => { let ok = false; const got = (a) => { ok = true; a.forEach((c) => { if (c.href && c.title) AZX.set(c.href, c); }); };
        const pg = async (n) => { const u = location.origin + (n > 1 ? '/page/' + n : '') + '/?s=' + encodeURIComponent(k), r = await fetch(u, { credentials: 'include' }); if (!r.ok) return 0; const a = cardsFrom(new DOMParser().parseFromString(await r.text(), 'text/html'), u, 'x'); got(a); return a.length; };
        const api = async () => { const r = await fetch(location.origin + '/wp-json/wp/v2/posts?search=' + encodeURIComponent(k) + '&per_page=40&_embed=wp:featuredmedia&_fields=link,title,_links,_embedded', { credentials: 'include', headers: { Accept: 'application/json' } }); const j = r.ok ? await r.json().catch(() => null) : null; if (Array.isArray(j)) got(j.map((p) => { const m = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0]; return { href: p.link, title: clean(decH(p.title && p.title.rendered)), img: (m && m.source_url) || '', build: '' }; })); };
        await Promise.all([pg(1).then((n) => (n >= 8 ? pg(2) : 0)).catch(() => 0), api().catch(() => 0)]); if (!ok) AZQ.delete(k); })(); AZQ.set(k, p); } return AZQ.get(k); };
    const ssl = $('.ssl'), sq = $('#sq'); let sT = 0, sK = 0, sFromHub = '';
    /* ---- buscador: mientras se escribe, desplegable sobre la pestaña actual; con Enter o "Ver los resultados",
       vista completa con el arte del juego elegido y la fila de carátulas ---- */
    let SR = [], srQ = '', srBusy = false, srFull = false, srI = 0, srMoved = false, srPg = 1, srSig = '', srBg = '';
    const SRN = 8;
    const srDD = document.createElement('div'), srScr = document.createElement('div'), srV = document.createElement('div');
    srDD.className = 'srd'; srScr.className = 'srs'; srV.className = 'srv';
    w.appendChild(srScr); w.appendChild(srDD); w.appendChild(srV);
    const srU = () => Math.min(innerWidth / 1600, innerHeight / 900) || 1;
    const srScale = () => { const u = srU(), side = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wt-side')) || 0; w.style.setProperty('--su', u); w.style.setProperty('--sl', (side + 16) + 'px');
      const st = srV.querySelector('.tvst'); if (st) { st.style.zoom = u; st.style.width = innerWidth / u + 'px'; st.style.height = innerHeight / u + 'px'; st.style.setProperty('--tl', (side + 16) / u + 'px'); } };
    const srCount = () => SR.length === 1 ? '1 juego' : SR.length + ' juegos';
    const srMsg = () => srBusy ? 'Buscando en el Catálogo…' : 'No hay juegos que coincidan';
    const srOpen = () => w.classList.contains('srn') || w.classList.contains('srf');
    const srTabs = (on) => { sh.querySelectorAll('#tb button').forEach((b) => b.classList.toggle('on', on && b.dataset.k === cur)); pill(); };
    const srGo = (href, dl) => { if (!href) return; leave(() => { location.href = href + (dl ? '#wt-dl' : ''); }); };
    const srImg = (el, c) => { saReq(c); sLoad(sCov(c), c.img, (u) => { let im = el.querySelector('img'); if (!im) { im = document.createElement('img'); im.alt = ''; el.appendChild(im); } if (im.getAttribute('src') !== u) im.src = u; }); };
    const srSize = (el, c) => { if (OWN.has(ownN(sName(c)))) return; metaOf(c.href).then((m) => { if (m) { c.m = m; el.textContent = m.size || ''; } }); };
    const srSub = (c) => (OWN.has(ownN(sName(c))) ? '<small class="o">✓ Ya lo tenés</small>' : '<small>' + esc((c.m && c.m.size) || '') + '</small>');
    /* desplegable */
    const srMark = (now) => { let t = null; srDD.querySelectorAll('.srr').forEach((e, i) => { e.classList.toggle('on', i === srI); if (i === srI) t = e; }); const h = srDD.querySelector('.srh'); if (!h) return; h.style.opacity = t ? 1 : 0; if (!t) return; if (now) h.style.transition = 'none'; h.style.transform = 'translateY(' + t.offsetTop + 'px)'; h.style.height = t.offsetHeight + 'px'; if (now) { void h.offsetWidth; h.style.transition = ''; } };
    const srDrop = () => { const L = SR.slice(0, 5), sig = L.map((c) => c.href).join('|') + '#' + SR.length + '#' + srBusy; if (sig === srSig && srDD.firstChild) return; srSig = sig; srI = Math.max(0, Math.min(srI, L.length - 1));
      const open = w.classList.contains('srn') && !gmCalm, H0 = open ? srDD.offsetHeight : 0, was = new Map(); srDD.querySelectorAll('.srr').forEach((e) => was.set(e.href, { y: e.offsetTop, im: e.querySelector('.srp img') }));
      srDD.innerHTML = L.length ? '<span class="srh"></span>' + L.map((c, i) => '<a class="srr" href="' + esc(c.href) + '"><span class="srp"></span><span class="srt"><b>' + esc(sName(c)) + '</b>' + srSub(c) + '</span><i class="srdl" role="button" title="Descargar">' + DLI + '</i></a>').join('') + '<button type="button" class="sra"><span>' + (SR.length === 1 ? 'Ver el resultado' : 'Ver los ' + SR.length + ' resultados') + '</span><em>Enter</em></button>' : '<div class="srm">' + srMsg() + '</div>';
      srDD.querySelectorAll('.srr').forEach((el, i) => { const c = L[i]; srImg(el.querySelector('.srp'), c); srSize(el.querySelector('small'), c); el.addEventListener('mouseenter', () => { srI = i; srMark(); });
        el.onclick = (e) => { e.preventDefault(); e.stopPropagation(); srGo(c.href, !!e.target.closest('.srdl')); }; });
      const a = srDD.querySelector('.sra'); if (a) a.onclick = () => srShow();
      srMark(true);
      srDD.querySelectorAll('.srr').forEach((e, i) => { const o = was.get(e.href), pp = e.querySelector('.srp'); if (o && o.im && !pp.firstChild) pp.appendChild(o.im); if (!open) return; const dy = o ? o.y - e.offsetTop : 0; if (o && !dy) return; e.animate(o ? [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: o ? 340 : 300, delay: o ? 0 : 40 + i * 24, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
      if (open && Math.abs(H0 - srDD.offsetHeight) > 2) srDD.animate([{ height: H0 + 'px', overflow: 'hidden' }, { height: srDD.offsetHeight + 'px', overflow: 'hidden' }], { duration: 300, easing: GE }); };
    /* vista completa */
    let srT = 0, srN = 0, srF = null, srLp = 1;
    const srBack = (c) => { const want = sArt(c); if (!want || srBg === want) return; srBg = want; sLoad(want, HRm[c.href] || c.img, (u) => { const bg = srV.querySelector('.srbg'); if (srBg !== want || !bg) return; const d = document.createElement('div'); d.style.backgroundImage = tvCss(u); bg.appendChild(d); gmArt(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); [...bg.children].slice(0, -1).forEach((o) => setTimeout(() => o.remove(), 800)); }); };
    const srPick = (i) => { const c = SR[i]; if (!c) return; srI = i; { const L = [...srV.querySelectorAll('.tvc')]; gmMove(L, L.find((e) => +e.dataset.i === i)); }
      const box = srV.querySelector('.tvi'); if (!box) return;
      if (box.dataset.h !== c.href) { gmSwap(box); box.dataset.h = c.href;
        box.querySelector('.s3go').href = c.href + '#wt-dl'; box.querySelector('.s3fc').href = c.href;
        const f = box.querySelector('.fv'); f.dataset.fv = c.href; f.dataset.t = c.title; f.dataset.im = c.img || ''; f.classList.toggle('on', !!FV.i[c.href]);
        const me = box.querySelector('.tvm'), ds = box.querySelector('.tvd'); me.innerHTML = ''; ds.textContent = '';
        metaOf(c.href).then((m) => { if (box.dataset.h === c.href && m) me.innerHTML = [(m.cats || [])[0], m.size].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('<i></i>'); });
        window.__wtGI = (g) => { if (g && g.es && g.desc && box.dataset.h === c.href && ds.textContent !== g.desc) { ds.textContent = g.desc; gmTx(ds); } };
        try { console.log('__WT_GI__' + JSON.stringify({ name: sName(c) })); } catch (e) {} }
      sLogo(box.querySelector('.tvl'), c); srBack(c); };
    const srView = (force) => { const tot = Math.max(1, Math.ceil(SR.length / SRN)); srPg = Math.max(1, Math.min(srPg, tot)); const base = (srPg - 1) * SRN, vis = SR.slice(base, base + SRN), sig = srPg + '#' + SR.length + '#' + srBusy + '#' + vis.map((c) => c.href).join('|');
      if (!force && sig === srSig && srV.firstChild) return; srSig = sig;
      gmEnd(); if (srF) srF(); const ob = srV.querySelector('.tvi'), was = new Map(), first = !srV.firstChild, pd = srPg === srLp ? 0 : srPg > srLp ? 1 : -1; srLp = srPg; srV.querySelectorAll('.tvc').forEach((e) => was.set(e.href, { x: trBox(e).x, im: e.querySelector('.tvp img') }));
      const old = srV.querySelector('.srbg'), bgs = old && vis.length ? old.innerHTML : ''; if (!bgs) srBg = '';
      if (srI < base || srI >= base + vis.length) srI = base;
      srV.innerHTML = '<div class="srbg">' + bgs + '</div><div class="srsh"></div><div class="tvst">' + (vis.length ? tvInfoHtml('tvfi srfi') : '') + '<div class="tvrow srrow"><div class="tvhr"><h3>Resultados<small>' + (SR.length ? srCount() : '') + '</small></h3>' + tvPager(srPg, tot) + '</div>'
        + (vis.length ? '<div class="srg">' + vis.map((c, i) => '<a class="tvc srw" data-i="' + (base + i) + '" href="' + esc(c.href) + '"><span class="tvp"></span><span class="tvn"><b>' + esc(sName(c)) + '</b>' + srSub(c) + '</span></a>').join('') + '</div>' : '<div class="tvmsg">' + srMsg() + '</div>') + '</div></div>';
      { const nb = srV.querySelector('.tvi'); if (ob && nb) { ob.classList.remove('in'); nb.replaceWith(ob); } }
      srScale(); srV.querySelectorAll('.srbg>div').forEach((d) => d.classList.add('on'));
      if (!first && !gmCalm) srV.querySelectorAll('.tvc').forEach((e, i) => { const o = was.get(e.href), u = srU(); if (o && o.im) e.querySelector('.tvp').appendChild(o.im); const dx = o ? (o.x - trBox(e).x) / u : 0; if (o && Math.abs(dx) < 1) return;
        e.animate(o ? [{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }] : [{ opacity: 0, transform: pd ? 'translateX(' + pd * 70 + 'px)' : 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: o ? 0 : (pd < 0 ? vis.length - 1 - i : i) * 28, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
      srV.querySelectorAll('.tvc').forEach((el) => { const i = +el.dataset.i, c = SR[i]; srImg(el.querySelector('.tvp'), c); srSize(el.querySelector('.tvn small'), c);
        el.addEventListener('mousemove', () => { if ((srI === i && el.classList.contains('on')) || srN === el || srF) return; srN = el; clearTimeout(srT); srT = setTimeout(() => { if (!el.isConnected) { srN = 0; return; } gmMove(srV.querySelectorAll('.tvc'), el); srT = setTimeout(() => { srN = 0; if (el.isConnected) srPick(i); }, 110); }, 45); }); el.addEventListener('mouseleave', () => { if (srN === el && !el.classList.contains('on')) { srN = 0; clearTimeout(srT); } }); el.addEventListener('focusin', () => srPick(i));
        el.onclick = (e) => { e.preventDefault(); srGo(c.href); }; el.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); const f = srV.querySelector('.fv'); srPick(i); if (f) fvMenu(f); }; });
      srV.querySelectorAll('.tvb a').forEach((a) => { a.onclick = (e) => { e.preventDefault(); const u = a.href; leave(() => { location.href = u; }); }; });
      srV.querySelectorAll('[data-tp]').forEach((b) => { b.onclick = () => { srPg = +b.dataset.tp; srI = (srPg - 1) * SRN; srView(); }; });
      if (vis.length) srPick(srI); };
    const srRender = () => { if (srFull) srView(); else srDrop(); };
    const srPaint = () => { if (!srOpen()) return; if (srFull) { srV.querySelectorAll('.tvc').forEach((el) => { const c = SR[+el.dataset.i]; if (c) srImg(el.querySelector('.tvp'), c); }); const c = SR[srI], box = srV.querySelector('.tvi'); if (c && box) { sLogo(box.querySelector('.tvl'), c); srBack(c); } } else srDD.querySelectorAll('.srr').forEach((el, i) => { if (SR[i]) srImg(el.querySelector('.srp'), SR[i]); }); };
    srArt = srPaint;
    const srStart = () => { if (srOpen()) return; if (cur === 'hub') { sHold = true; if (sBar) sBar.pause(); } };
    /* la caja de búsqueda viaja entre la esquina y su lugar en la vista grande */
    const srSlide = (a) => { if (gmCalm) return; const e = $('#ssb'), b = trBox(e); e.animate([{ transform: 'translate(' + (a.x - b.x) + 'px,' + (a.y - b.y) + 'px)' }, { transform: 'none' }], { duration: 560, easing: TE }); };
    const srShow = () => { if (srQ.length < 2) return; srStart(); if (trEnd) trEnd(); const dd = w.classList.contains('srn') && !gmCalm, box = trBox($('#ssb')), th = new Map(), F = [];
      if (dd) srDD.querySelectorAll('.srr').forEach((e) => { const im = e.querySelector('.srp img'); if (im) th.set(e.href, { r: trBox(e.querySelector('.srp')), rd: 8, img: tvCss(im.getAttribute('src')), pos: '50% 50%' }); });
      srFull = true; srPg = 1; srLp = 1; srI = 0; srSig = ''; srBg = ''; srV.innerHTML = ''; srDD.classList.toggle('fly', dd); w.classList.remove('srn'); w.classList.add('srf', 'sr0'); srScale(); w.scrollTo({ top: 0 }); srTabs(false); gmD = [1, 0]; srView(true); srSlide(box); sq.blur(); if (gmCalm) return;
      const u = srU(), inn = (e, tr, dl, d) => e.animate([{ opacity: 0, transform: tr }, { opacity: 1, transform: 'none' }], { duration: d || 560, delay: dl, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      const bx = srV.querySelector('.tvi'); if (bx) { bx.classList.remove('in'); [...bx.children].forEach((e, i) => inn(e, 'translateX(-34px)', 240 + i * 55)); }
      srV.querySelectorAll('.srrow .tvhr>*').forEach((e) => inn(e, 'translateY(10px)', 260)); let n = 0;
      srV.querySelectorAll('.tvc').forEach((e, i) => { const x = th.get(e.href), c = SR[+e.dataset.i]; if (!x) { inn(e, 'translateY(46px)', (dd ? 230 : 120) + (dd ? i - th.size : i) * 45, 600); return; }
        e.classList.add('fz'); inn(e.querySelector('.tvn'), 'translateY(6px)', 420, 360); F.push(trFly(x, { r: trBox(e.querySelector('.tvp')), rd: 13 * u, pos: '50% 50%' }, { d: TD, dl: n++ * 34, z: 32, load: (ok) => sLoad(sCov(c), c.img, ok) })); });
      const T = setTimeout(() => end(), TD + 34 * n + 30), end = () => { if (srF !== end) return; srF = null; clearTimeout(T); srV.querySelectorAll('.fz').forEach((e) => e.classList.remove('fz')); requestAnimationFrame(() => F.forEach((f) => f.remove())); }; srF = end; };
    srClose = () => { const was = srOpen(), full = srFull, box = trBox($('#ssb')); if (srF) srF(); if (full) gmEnd(); clearTimeout(srT); srN = 0; clearTimeout(sT); sK++; srQ = ''; SR = []; srBusy = false; srFull = false; srSig = ''; srBg = ''; sq.value = ''; ssl.classList.remove('has', 'ld');
      w.querySelectorAll('.srvg').forEach((e) => e.remove());
      if (full && !gmCalm) { const g = document.createElement('div'); g.className = 'srv srvg'; g.append(...srV.childNodes); w.appendChild(g); const o = (e, tr, d) => e && e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: tr }], { duration: d, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'both' });
        g.querySelectorAll('.tvc').forEach((e, i) => o(e, 'translateY(34px)', 130 + i * 8)); g.querySelectorAll('.tvi>*').forEach((e) => o(e, 'translateX(-28px)', 170)); o(g.querySelector('.tvhr'), 'none', 140); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 150, easing: 'ease', fill: 'both' }).onfinish = () => g.remove(); }
      w.classList.remove('srn', 'srf'); srDD.classList.remove('fly'); srV.innerHTML = ''; if (full) srSlide(box);
      if (was) { srTabs(true); if (cur === 'hub') { sHold = false; if (sBar) sBar.play(); } else if (tvOn()) tvDraw(); } };
    const sSearch = async (val) => {
      const qq = val.trim(), my = ++sK; ssl.classList.toggle('has', !!val);
      if (qq.length < 2) { if (!qq) srClose(); else if (!srFull) { srQ = ''; ssl.classList.remove('ld'); w.classList.remove('srn'); } return; }
      srStart(); srQ = qq; srBusy = true; srI = 0; srPg = 1; srMoved = false; ssl.classList.add('ld'); const ql = qq.toLowerCase();
      srScale();
      /* primero lo que ya se conoce, al instante; después se suma lo que llegue, sin redibujar si no cambió nada */
      const put = () => { azLocal(qq); SR = RS.items.slice(); srRender(); };
      put(); if (!srFull && !w.classList.contains('srn')) { srDD.classList.remove('fly'); srDD.classList.add('op'); setTimeout(() => srDD.classList.remove('op'), 620); w.classList.add('srn', 'sr0'); } srMark(true); const live = () => my === sK && srQ.toLowerCase() === ql;
      const lst = azWait().then(() => { if (live()) put(); }).catch(() => 0); await new Promise((z) => setTimeout(z, 260)); if (!live()) return;
      await Promise.all([lst, azSite(qq)]).catch(() => 0); if (!live()) return; ssl.classList.remove('ld'); srBusy = false; put();
    };
    sq.oninput = (e) => { const v = e.target.value; ssl.classList.toggle('has', !!v); clearTimeout(sT); sT = setTimeout(() => sSearch(v), 110); };
    sq.onfocus = () => { if (!srFull && srQ && sq.value.trim() === srQ) { srStart(); w.classList.add('srn'); } };
    sq.onkeydown = (e) => { const n = Math.min(5, SR.length);
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!srFull && srMoved && SR[srI] && sq.value.trim() === srQ) { srGo(SR[srI].href); return; } clearTimeout(sT); if (sq.value.trim() !== srQ) sSearch(sq.value); if (srFull) sq.blur(); else srShow(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); srClose(); sq.blur(); }
      else if (!srFull && n && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); srI = (srI + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; srMoved = true; srMark(); } };
    srScr.onclick = () => { w.classList.remove('srn'); sq.blur(); if (cur === 'hub') { sHold = false; if (sBar) sBar.play(); } };
    $('#sx').onclick = (e) => { e.preventDefault(); srClose(); sq.focus(); };
    window.addEventListener('resize', () => { gmEnd(); if (srOpen()) srScale(); });
    document.addEventListener('keydown', (e) => { if (hostEl.style.display === 'none' || !srFull || sh.activeElement === sq || sh.querySelector('.fvm, .fvd')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const j = srI + (e.key === 'ArrowRight' ? 1 : -1); if (j < 0 || j >= SR.length) return; const pg = Math.floor(j / SRN) + 1; if (pg !== srPg) { srPg = pg; srI = j; srView(); } else srPick(j); }
      else if (e.key === 'Enter' && SR[srI]) { e.preventDefault(); srGo(SR[srI].href); }
      else if (e.key === 'Escape') { e.preventDefault(); srClose(); } });
    try { const pq = sessionStorage.getItem('wt_sr_q'); if (pq) { sessionStorage.removeItem('wt_sr_q'); sq.value = pq; ssl.classList.add('has'); setTimeout(() => { sSearch(pq); setTimeout(srShow, 30); }, 60); } } catch (e) {}
    let qt = 0; $('#q').oninput = (e) => { const val = e.target.value; clearTimeout(qt); qt = setTimeout(() => { q = val; shown = PAGE; pgN = 1; draw(); drawHero(); remote(val); }, 120); };
    /* tarjeta bajo el mouse: se inclina hacia el puntero, con luz suave y el resplandor de su propia portada */
    { let hc = null, R = null, hf = 0, hx = 0, hy = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const off = () => { if (!hc) return; const c = hc; hc = null; c.classList.remove('hvc'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
      const paint = () => { hf = 0; if (!hc) return; const x = Math.max(0, Math.min(1, (hx - R.left) / R.width)), y = Math.max(0, Math.min(1, (hy - R.top) / R.height)), z = hc.style; z.setProperty('--rx', ((.5 - y) * 9).toFixed(2) + 'deg'); z.setProperty('--ry', ((x - .5) * 11).toFixed(2) + 'deg'); z.setProperty('--px', ((.5 - x) * 7).toFixed(1) + 'px'); z.setProperty('--py', ((.5 - y) * 7).toFixed(1) + 'px'); z.setProperty('--mx', (x * 100).toFixed(1) + '%'); z.setProperty('--my', (y * 100).toFixed(1) + '%'); };
      gr.addEventListener('mousemove', (e) => { if (calm) return; const cd = e.target.closest && e.target.closest('a.cd'); if (cd !== hc) { off(); if (cd && cd.querySelector('.im') && !gr.classList.contains('list')) { hc = cd; R = cd.getBoundingClientRect(); const im = cd.querySelector('.im img'); if (im && im.src) cd.style.setProperty('--cv', 'url("' + im.src.replace(/"/g, '%22') + '")'); cd.classList.add('hvc'); } } if (hc) { hx = e.clientX; hy = e.clientY; if (!hf) hf = requestAnimationFrame(paint); } }, { passive: true });
      gr.addEventListener('mouseleave', off); w.addEventListener('scroll', off, { passive: true }); }
    w.addEventListener('scroll', () => { const m = w.scrollHeight - w.clientHeight; $('#sp').style.width = (m > 0 ? w.scrollTop / m * 100 : 0) + '%'; $('#up').classList.toggle('on', w.scrollTop > 500); }, { passive: true });
    $('#up').onclick = () => w.scrollTo({ top: 0, behavior: 'smooth' });
    hero.addEventListener('mousemove', (e) => { const h = hero.firstChild; if (!h || !h.getBoundingClientRect) return; const r = h.getBoundingClientRect(); h.style.setProperty('--hx', (e.clientX - r.left) + 'px'); h.style.setProperty('--hy', (e.clientY - r.top) + 'px'); const p = h.querySelector('.sl.on .ps'); if (p) { p.style.translate = ((e.clientX - r.left) / r.width - .5) * -14 + 'px ' + ((e.clientY - r.top) / r.height - .5) * -10 + 'px'; } }, { passive: true });
    hostEl.addEventListener('keydown', (e) => { if (e.key === '/' && sh.activeElement !== $('#q') && sh.activeElement !== $('#sq')) { e.preventDefault(); $('#sq').focus(); } });
    document.addEventListener('keydown', (e) => { if (hostEl.style.display === 'none' || w.classList.contains('srf') || w.classList.contains('srn')) return; if (/^Arrow/.test(e.key) && tvOn() && sh.activeElement !== $('#sq') && !sh.querySelector('.fvm, .fvd') && hero.querySelector('.tvc')) { e.preventDefault(); tvKey(e.key); return; } if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && cur === 'hub' && sh.activeElement !== $('#sq') && hero.querySelector('.s3c')) { sPick(SX + (e.key === 'ArrowRight' ? 1 : -1)); return; } if (e.key === '/' && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); $('#sq').focus(); } if (e.key === 'Escape') { $('#q').blur(); $('#sq').blur(); } if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const d = hero.querySelectorAll('.dots button'), on = [...d].findIndex((x) => x.classList.contains('on')); if (d.length && sh.activeElement !== $('#q')) d[(on + (e.key === 'ArrowRight' ? 1 : d.length - 1)) % d.length].click(); } });
    try { const pc = document.createElement('link'); pc.rel = 'preconnect'; pc.href = 'https://cdn.cloudflare.steamstatic.com'; pc.crossOrigin = ''; document.head.appendChild(pc); } catch (e) {}
    sh.addEventListener('click', (e) => { const ub = e.target.closest && e.target.closest('.pzf button'); if (ub) { uf = ub.dataset.uf; VPG.upd = 1; draw(); return; } const fb = e.target.closest && e.target.closest('.fv'); if (fb) { e.preventDefault(); e.stopPropagation(); fvMenu(fb); return; } if (!e.target.closest || !e.target.closest('.fvm')) fvMenuClose(); const a = e.target.closest && e.target.closest('a.cd, a.go, a.go2, a.s3c, a.up2, a.alr, a.tvc, a.tvhit'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); const u = a.href; leave(() => { location.href = u; }); });
    // carga automática al llegar al final
    const snt = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !q && !ST[cur].busy && ST[cur].items) { const mr = $('#mr'); if (mr) mr.click(); } }), { root: w, rootMargin: '0px 0px 500px 0px' }); snt.observe(ft);
    document.documentElement.classList.add('wt-console-on'); document.body.appendChild(hostEl); hoverPill(sh);
    shown = PAGE; { const hm = /wt=(\w+)/.exec(location.hash), w0 = hm ? hm[1] : 'hub'; if (ST[w0] && tabs.some((x) => x.k === w0)) cur = w0; }
    fvSave(); sh.querySelectorAll('#tb button').forEach((b) => b.classList.toggle('on', b.dataset.k === cur)); requestAnimationFrame(() => { pill(); }); draw(); drawHero();
    if (cur === 'hub') hubLoad(); else if (cur === 'fav') { drawFav(); } else if (!ST[cur].items) { if (PAGED(cur)) goPage(cur, 1); else fetchTab(cur, tabs.find((x) => x.k === cur).url); }
  };
  let htries = 0; const goHome = () => { try { const c = cardsFrom(document, location.href, 'new'); if (c.length >= 4) { mountHome(c); return; } } catch (e) {} if (++htries < 8) setTimeout(goHome, 900); };
  /* página que ya no existe: aviso claro en vez de una ficha vacía con un Descargar que no sirve */
  const gone = () => { const h = ((document.querySelector('h1') || {}).textContent || '') + ' ' + document.title; return /\b404\b|not found|can.?t be found|error response|nothing found/i.test(h) && !document.querySelector('a[href*="buzzheavier"],a[href*="gofile"],a[href*="megadb"],a[href*="1fichier"],a[href*="vikingfile"]'); };
  const mountGone = () => { const el = document.createElement('div'); el.id = 'wt-console'; el.style.cssText = 'position:fixed;inset:0;z-index:2147483000'; const r = el.attachShadow({ mode: 'open' }); r.innerHTML = '<style>:host{font-family:"Segoe UI Variable Text","Segoe UI",Inter,system-ui,sans-serif}div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#ececf1;text-align:center}h2{margin:0;font-size:24px}p{margin:0 0 14px;color:#8d8c96;font-size:14px}button{height:44px;padding:0 20px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.08);color:#fff;font-weight:600;font-size:14px;line-height:1;font-family:inherit;cursor:pointer}button:hover{background:rgba(255,255,255,.15)}</style><div><h2>Este juego ya no está disponible</h2><p>La página fue eliminada o cambió de dirección. Es posible que siga en el Catálogo con otro nombre.</p><button>Volver al Catálogo</button></div>'; r.querySelector('button').onclick = () => leave(() => { location.href = location.origin + '/'; }); document.documentElement.classList.add('wt-console-on'); document.body.appendChild(el); };
  let tries = 0; const go = () => { if (gone()) { mountGone(); return; } try { const d = build(tries >= 3); if (d) { mount(d); return; } } catch (e) {} if (++tries < 7) setTimeout(go, 1000); };
  if (/free-download/i.test(location.pathname) || (!/^\/(page\/\d+\/?)?$/.test(location.pathname) && document.querySelector('h1') && !/^\/(category|tag|top|search|games-list|\?s=)/i.test(location.pathname) && document.querySelector('article'))) go(); else if (/^\/(page\/\d+\/?)?$/.test(location.pathname)) goHome();
}
// FitGirl Repacks: portada con pestañas y páginas numeradas, y página de repack estilo consola (tamaño, idiomas, descargas).
function fitgirlConsole() {
  if (window.__wtF) return; window.__wtF = 1;
  /* pedidos con límite de 25 s: con la página lenta no queda cargando para siempre */
  const fetch = (u, o) => { o = Object.assign({}, o); if (o.signal || typeof AbortController === 'undefined') return window.fetch(u, o); const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); o.signal = c.signal; return window.fetch(u, o).finally(() => clearTimeout(t)); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (n) => (n && n.textContent || '').replace(/\s+/g, ' ').trim();
  const FONT = '"Segoe UI",system-ui,sans-serif';
  const BASE = `*{box-sizing:border-box}:host{all:initial}
    .bar.fg .tbw.hubtb button{padding:0 20px 0 16px!important;height:42px!important;font:600 14px "Segoe UI",system-ui!important;gap:9px!important}.bar.fg .tbw.hubtb button svg{width:17px!important;height:17px!important;padding:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:inherit!important;opacity:.85;box-sizing:border-box}
    .base{position:fixed;inset:0;background:transparent}.amb,.au,.bgc,.bg,.vig,.beam{display:none!important}
    .amb{position:fixed;inset:0;overflow:hidden;pointer-events:none}
    .orb{position:absolute;border-radius:50%;filter:blur(80px);background:radial-gradient(circle,rgba(255,255,255,.18),transparent 65%);opacity:.5;animation:orb var(--d) ease-in-out infinite alternate}
    @keyframes orb{from{transform:translate(0,0) scale(1)}to{transform:translate(var(--x),var(--y)) scale(1.3)}}
    .dot{position:absolute;bottom:-12px;left:var(--l);width:var(--s);height:var(--s);border-radius:50%;background:rgba(255,255,255,var(--a));filter:blur(var(--b));animation:fup var(--t) linear var(--dl) infinite}
    @keyframes fup{0%{transform:translate(0,0);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translate(var(--dx),-108vh);opacity:0}}
    .vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 38%,transparent 55%,rgba(0,0,0,.5))}
    .f{fill:currentColor;fill-opacity:.12}.a{fill:var(--ac,#fff);stroke:none}svg [stroke="var(--ac)"]{stroke:var(--ac,#fff)}
    .cur{display:none!important;position:fixed;left:0;top:0;width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.075),transparent 65%);pointer-events:none;z-index:0;opacity:0;transition:opacity .5s;will-change:transform}
    .rp{position:absolute;border-radius:50%;background:rgba(255,255,255,.3);width:18px;height:18px;margin:-9px;pointer-events:none;animation:rp .65s cubic-bezier(.16,1,.3,1) forwards;z-index:4}@keyframes rp{to{transform:scale(22);opacity:0}}
    @keyframes lt{from{opacity:0;transform:translateY(16px) rotate(5deg);filter:blur(6px)}}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes tin{from{opacity:0;transform:translateY(-16px) scale(.9)}}
    .hd h2 span{display:inline-block;animation:lt .65s calc(var(--k)*30ms) cubic-bezier(.34,1.28,.64,1) backwards}
    .bar.hb{grid-template-columns:auto minmax(0,1fr) auto}.bar.hb{padding-left:28px;padding-right:28px}.bar.hb .sr{width:210px}.bar.hb .sr:focus-within{width:250px}.bar.hb .tbw{justify-self:center}.hubtb button{padding:0 13px!important;gap:7px!important}@media (max-width:1280px){.bar.hb .lg{display:none}.bar.hb{grid-template-columns:minmax(0,1fr) auto}.bar.hb .sr{width:200px}}
    .hubtb button.on{background:none!important;box-shadow:none!important}.hubtb button{animation:tin .6s calc(var(--j)*65ms + .15s) cubic-bezier(.34,1.28,.64,1) backwards}
    .tbw .ac{position:absolute;top:6px;bottom:6px;left:0;width:0;border-radius:99px;background:#f4f4f8;box-shadow:0 6px 26px rgba(255,255,255,.28);transition:left .55s cubic-bezier(.34,1.28,.64,1),width .55s cubic-bezier(.34,1.28,.64,1)}
    .tbw button svg{flex:none;transition:transform .5s cubic-bezier(.34,1.28,.64,1)}.tbw button:hover svg{transform:scale(1.2) rotate(-8deg)}.tbw button.on svg{transform:scale(1.08)}
    .tbw button i{transition:transform .4s cubic-bezier(.34,1.28,.64,1),opacity .3s}.tbw button.on i{opacity:.8;transform:scale(1.1)}
    .w{animation:wi .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes wi{from{opacity:0;transform:scale(1.025) translateY(12px);filter:blur(10px)}}
    @keyframes cin{from{opacity:0;transform:translateX(var(--dx,40px)) scale(.93);filter:blur(6px)}}@keyframes cout{to{opacity:0;transform:translateX(calc(var(--dx,40px)*-.7)) scale(.94);filter:blur(6px)}}
    .gr.ent .cs,.gr.ent .rw{animation:cin .62s calc(var(--i)*36ms) cubic-bezier(.16,1,.3,1) backwards!important}
    .bar{transition:padding .45s cubic-bezier(.16,1,.3,1)}.bar.sc{padding-top:9px;padding-bottom:9px}.bar:before{transition:background .4s}
    .bar.sc .tbw,.bar.sc .back,.bar.sc .sr{box-shadow:0 12px 32px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.08)}
    .rt{display:flex;justify-content:flex-end;animation:up .7s .14s backwards}
    .tg{display:inline-flex;align-items:center;gap:11px;height:42px;padding:0 18px 0 8px;border-radius:99px;font:600 13.5px ${FONT};color:#a6a7b8;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);backdrop-filter:blur(22px);cursor:pointer;transition:color .3s,border-color .3s,box-shadow .4s}.tg em{font-style:normal}
    .tg .kn{position:relative;width:38px;height:24px;border-radius:99px;background:rgba(255,255,255,.12);transition:background .4s}.tg .kn:after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4);transition:transform .5s cubic-bezier(.34,1.7,.64,1)}
    .tg.on{color:#fff;border-color:rgba(61,220,151,.45);box-shadow:0 0 30px rgba(61,220,151,.14)}.tg.on .kn{background:#2fbf84}.tg.on .kn:after{transform:translateX(14px)}.tg:active .kn:after{width:23px}
    .sw svg:last-child{transition:transform .45s cubic-bezier(.34,1.28,.64,1)}.sw.open svg:last-child{transform:rotate(180deg)}
    .dd{position:fixed;z-index:20;top:74px;left:50%;width:min(720px,calc(100% - 40px));margin-left:calc(min(720px,100% - 40px)/-2);padding:16px;border-radius:26px;background:rgba(14,14,24,.98);border:1px solid rgba(255,255,255,.13);box-shadow:0 40px 90px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.08);display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;opacity:0;transform:translateY(-14px) scale(.96);transform-origin:50% 0;pointer-events:none;transition:opacity .3s,transform .5s cubic-bezier(.34,1.4,.64,1)}
    .w.dop .bar *{backdrop-filter:none!important}.w.dop .bar:before{display:none}
    .dd.open{opacity:1;transform:none;pointer-events:auto}
    .di{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px 11px;border-radius:16px;cursor:pointer;color:#c9cad6;font:700 12.5px ${FONT};background:rgba(255,255,255,.035);border:1px solid transparent;opacity:0;transform:translateY(8px);transition:background .3s,color .3s,transform .4s cubic-bezier(.34,1.28,.64,1),border-color .3s}
    .dd.open .di{opacity:1;transform:none;transition-delay:calc(var(--i)*18ms),calc(var(--i)*18ms),calc(var(--i)*18ms),0s,0s}.di:hover{background:rgba(255,255,255,.1);color:#fff;transform:translateY(-3px) scale(1.04)!important;border-color:rgba(255,255,255,.2)}.di.cur{border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.09);color:#fff}
    .w{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;font-family:${FONT};color:#e8e8f0;transition:opacity .32s ease,transform .4s cubic-bezier(.4,0,.2,1),filter .32s ease;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}
    .w.out{opacity:0;transform:scale(.975) translateY(8px);filter:blur(6px)}
    @keyframes up{from{opacity:0;transform:translateY(18px)}}@keyframes pop{from{opacity:0;transform:translateY(22px) scale(.94)}}
    @keyframes swp{0%,100%{background-position:0 0;opacity:.35}50%{background-position:100% 0;opacity:1}}@keyframes lgp{0%,100%{opacity:.55;transform:scale(.85)}50%{opacity:1;transform:scale(1.15)}}
    @keyframes xl{from{opacity:0;transform:translateX(46px);filter:blur(7px)}}@keyframes xr{from{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes ol{to{opacity:0;transform:translateX(-46px);filter:blur(7px)}}@keyframes or{to{opacity:0;transform:translateX(46px);filter:blur(7px)}}
    .bar{position:sticky;top:0;z-index:8;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:16px max(28px,calc(50% - 620px)) 14px}
    .bar:before{display:none!important}
    .bar>:first-child{justify-self:start}.bar>:last-child{justify-self:end}
    .lg{font:800 14px ${FONT};letter-spacing:.3em;color:#fff;display:flex;align-items:center;gap:12px;animation:up .7s backwards}
    .lg:before{content:'';width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 14px #fff;animation:lgp 2.6s ease-in-out infinite}
    .back{display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 18px 0 14px;font:600 13.5px ${FONT};color:#c9cad6;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);border-radius:99px;cursor:pointer;backdrop-filter:blur(22px);box-shadow:0 14px 36px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.07);transition:color .3s,background .3s,transform .4s cubic-bezier(.16,1,.3,1);animation:up .7s backwards}
    .back:hover{color:#fff;background:rgba(40,40,58,.8);transform:translateX(-3px)}.back svg{transition:transform .4s cubic-bezier(.34,1.28,.64,1)}.back:hover svg{transform:translateX(-3px)}
    .tbw{position:relative;display:flex;gap:4px;padding:6px;border-radius:99px;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);backdrop-filter:blur(22px);box-shadow:0 20px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08);animation:up .7s .08s backwards;max-width:100%;overflow-x:auto;scrollbar-width:none}
    .tbw button{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 17px;font:600 13.5px ${FONT};white-space:nowrap;color:#a6a7b8;background:none;border:0;border-radius:99px;cursor:pointer;transition:color .3s,background .3s,box-shadow .3s}
    .tbw button:hover{color:#fff}.tbw button.on{color:#0b0b13;background:#f4f4f8;box-shadow:0 6px 24px rgba(255,255,255,.2)}.tbw button i{font:700 10.5px ${FONT};font-style:normal;opacity:.55}
    .tbw .hv{position:absolute;top:6px;bottom:6px;left:0;width:0;border-radius:99px;background:rgba(255,255,255,.1);opacity:0;transition:left .45s cubic-bezier(.16,1,.3,1),width .45s cubic-bezier(.16,1,.3,1),opacity .3s}
    .sr{display:flex;align-items:center;gap:10px;height:42px;width:min(260px,100%);padding:0 14px;border-radius:99px;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);backdrop-filter:blur(22px);box-shadow:0 14px 36px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.07);transition:border-color .3s,width .4s cubic-bezier(.16,1,.3,1);animation:up .7s .14s backwards;color:#8e8fa3}
    .sr:focus-within{border-color:rgba(255,255,255,.4);width:min(320px,100%);color:#fff}.sr input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:500 13.5px ${FONT}}.sr input::placeholder{color:#7d7e92}
    .ct{max-width:1240px;margin:0 auto;padding:6px 28px 70px}
    .hd{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin:18px 0 22px;animation:up .7s .1s backwards}
    .hd h2{margin:0;font:800 34px ${FONT};letter-spacing:-.02em;color:#fff;position:relative;display:inline-block}.hd h2:after{content:'';position:absolute;left:0;right:0;bottom:-8px;height:2px;border-radius:2px;background:linear-gradient(90deg,#fff,transparent);transform-origin:left;animation:ln .9s .3s cubic-bezier(.16,1,.3,1) backwards}
    @keyframes ln{from{transform:scaleX(0)}}.hd p{margin:16px 0 0;font:500 13.5px ${FONT};color:#8e8fa3}
    .gr.ol{animation:ol .23s cubic-bezier(.4,0,1,1) forwards}.gr.or{animation:or .23s cubic-bezier(.4,0,1,1) forwards}.gr.xl{animation:xl .55s cubic-bezier(.16,1,.3,1)}.gr.xr{animation:xr .55s cubic-bezier(.16,1,.3,1)}
    .em{padding:80px 0;text-align:center;color:#8e8fa3;font:500 15px ${FONT}}
    @media (max-width:980px){.bar{grid-template-columns:1fr auto}.bar .sr{display:none}.lg{display:none}}`;
  const DRAW_AMB = () => {
    const r = (a, b) => a + Math.random() * (b - a);
    return '<div class="amb">' + [0, 1, 2].map((i) => '<div class="orb" style="left:' + [8, 62, 34][i] + '%;top:' + [12, 55, 78][i] + '%;width:' + [420, 520, 380][i] + 'px;height:' + [420, 520, 380][i] + 'px;--x:' + [120, -160, 90][i] + 'px;--y:' + [80, -60, -110][i] + 'px;--d:' + (16 + i * 5) + 's"></div>').join('') +
      Array.from({ length: 16 }, () => '<i class="dot" style="--l:' + r(0, 100).toFixed(1) + '%;--s:' + r(2, 5).toFixed(1) + 'px;--a:' + r(.15, .5).toFixed(2) + ';--b:' + r(0, 1.5).toFixed(1) + 'px;--t:' + r(14, 30).toFixed(1) + 's;--dl:-' + r(0, 25).toFixed(1) + 's;--dx:' + r(-60, 60).toFixed(0) + 'px"></i>').join('') + '<div class="vig"></div></div>';
  };
  const PAL = (() => {
    const A = window.__wtAcc || {}, pr = (v) => String(v || '').split(',').map((x) => +x.trim()).filter((x) => x === x);
    let a = pr(A.argb), c = pr(A.icergb), d = pr(A.a3rgb);
    const sat = (x) => x.length === 3 ? Math.max(...x) - Math.min(...x) : 0;
    const lum = (x) => x.length === 3 ? .299 * x[0] + .587 * x[1] + .114 * x[2] : 0;
    if (a.length !== 3 || lum(a) < 120) { a = [242, 242, 245]; c = [214, 214, 220]; d = [169, 169, 179]; }
    if (c.length !== 3) c = [214, 214, 220];
    if (d.length !== 3) d = [169, 169, 179];
    const hx = (x) => '#' + x.map((v) => v.toString(16).padStart(2, '0')).join('');
    return ':host{--p1:' + hx(a) + ';--p2:' + hx(c) + ';--p3:' + hx(d) + ';--r1:' + a + ';--r2:' + c + ';--r3:' + d + '}';
  })();
  const mount = (css, html) => {
    const h = document.createElement('div'); h.id = 'wt-console'; h.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:block';
    const sh = h.attachShadow({ mode: 'open' });
    sh.innerHTML = '<style>' + PAL + BASE + css + '</style><div class="base"></div>' + DRAW_AMB() + '<div class="cur"></div><div class="w">' + html + '</div>';
    { const cu = sh.querySelector('.cur'); window.addEventListener('pointermove', (e) => { cu.style.opacity = '1'; cu.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, { passive: true }); document.addEventListener('pointerleave', () => { cu.style.opacity = '0'; }); }
    { const w = sh.querySelector('.w'), bar = () => sh.querySelector('.bar'); w.addEventListener('scroll', () => { const b = bar(); if (b) b.classList.toggle('sc', w.scrollTop > 24); }, { passive: true }); }
    document.documentElement.appendChild(h);
    const st = document.createElement('style'); st.textContent = 'html.wt-console-on body{visibility:hidden!important}html.wt-console-on body>*:not(#wt-console){opacity:0!important;pointer-events:none!important}html.wt-console-on{overflow:hidden!important;background:transparent!important}'; document.head.appendChild(st);
    document.documentElement.classList.add('wt-console-on'); return sh;
  };
  const swapGrid = (gr, fw, apply, after) => {
    const kids = [...gr.children]; gr.style.setProperty('--dx', (fw ? 44 : -44) + 'px'); gr.classList.remove('ent');
    kids.forEach((k, i) => { k.style.animation = 'cout .3s cubic-bezier(.4,0,1,1) ' + Math.min(i, 12) * 16 + 'ms forwards'; });
    setTimeout(() => { apply(); gr.classList.add('ent'); if (after) after(); setTimeout(() => gr.classList.remove('ent'), 1300); }, 290 + Math.min(kids.length, 12) * 16);
  };
  const setTitle = (el, t) => { el.innerHTML = [...t].map((c, i) => '<span style="--k:' + i + '">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>').join(''); };
  const countTo = (el, n, suf) => { const t0 = performance.now(), D = 520; cancelAnimationFrame(el._r); const f = (t) => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(n * e) + suf; if (p < 1) el._r = requestAnimationFrame(f); }; el._r = requestAnimationFrame(f); };
  const ripple = (el, e) => { const r = el.getBoundingClientRect(), d = document.createElement('span'); d.className = 'rp'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px'; el.appendChild(d); setTimeout(() => d.remove(), 700); };
  const leave = (sh, cb) => {
    const w = sh.querySelector('.w'); const l = document.createElement('div');
    l.style.cssText = 'position:fixed;left:0;top:0;height:3px;width:0;z-index:99;background:linear-gradient(90deg,#fff,#9a9ab0);box-shadow:0 0 14px rgba(255,255,255,.7);transition:width .9s cubic-bezier(.16,1,.3,1)'; sh.appendChild(l);
    requestAnimationFrame(() => { l.style.width = '78%'; }); if (w) w.classList.add('out'); setTimeout(cb, 300);
  };
  const hoverPill = (sh) => { const g = sh.querySelector('.tbw'); if (!g) return; const p = document.createElement('span'); p.className = 'hv'; g.insertBefore(p, g.firstChild); const mv = (b) => { p.style.opacity = '1'; p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px'; }; g.querySelectorAll('button').forEach((b) => b.addEventListener('mouseenter', () => mv(b))); g.addEventListener('mouseleave', () => { p.style.opacity = '0'; }); };
  const SRCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const P = location.pathname.replace(/\/+$/, '') || '/', Q = new URLSearchParams(location.search), O = location.origin;
  const TABS = [['all', 'Todos los juegos', '/all-my-repacks-a-z/'], ['pop', 'Más populares', '/popular-repacks/'], ['new', 'Lanzamientos', '/'], ['upd', 'Actualizados', '/updates-list/']];
  const SV = ['#eef0fb', '#aeb4d2', '226,229,248'];
  const TC = { new: SV, pop: SV, up: SV, all: SV, upd: SV };
  const D = ' fill="currentColor" fill-opacity=".24"';
  const TIC = {
    new: '<path d="M12 2.5C15.2 4.5 17 7.7 17 11.3c0 1.6-.4 3.1-1.1 4.4H8.1C7.4 14.4 7 12.9 7 11.3c0-3.6 1.8-6.8 5-8.8z"' + D + '/><circle cx="12" cy="9.3" r="1.7"/><path d="M8.1 15.7 5.5 18.5l.2-3.5 1.6-2.5M15.9 15.7l2.6 2.8-.2-3.5-1.6-2.5M10 18.7c0 1.4.6 2.4 2 3.3 1.4-.9 2-1.9 2-3.3"/>',
    pop: '<path d="M12 2c.7 3.500 6 5.500 6 11.500a6 6 0 0 1-12 0c0-2.200 1-3.800 2.300-5 .4 1.800 1.400 2.600 2.200 2.100.9-2 .3-5.800 1.500-8.600z"' + D + '/><path d="M12 19.500a3 3 0 0 1-3-3c0-1.300.9-1.900 1.500-2.700.9.700 4.500 1.200 4.500 2.700a3 3 0 0 1-3 3z" fill="currentColor" fill-opacity=".6"/>',
    up: '<path d="M6 3h12M6 21h12M7 3c0 4.500 5 5.500 5 9s-5 4.500-5 9M17 3c0 4.500-5 5.500-5 9s5 4.500 5 9"/><path d="M8.600 20.500c.5-2.300 2-3.300 3.400-4.400 1.400 1.100 2.900 2.100 3.400 4.400z" fill="currentColor" fill-opacity=".4" stroke="none"/><path d="M10 6.200h4" opacity=".7"/>',
    all: '<path d="M3 10 6 3.500 9 10M4.200 8h3.600M3.200 14.500h5.600l-5.600 6h5.600M16 4v16M12.500 16.500 16 20l3.500-3.500"/><path d="M3 10 6 3.500 9 10z"' + D + ' stroke="none"/>',
    upd: '<path d="M20 11a8 8 0 0 0-14.500-4.500L4 8M4 4v4h4M4 13a8 8 0 0 0 14.500 4.500L20 16M20 20v-4h-4"/><circle cx="12" cy="12" r="2.600"' + D + '/>'
  };
  const TI = (k) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (TIC[k] || '') + '</svg>';
  const fx = (sh) => {
    sh.querySelectorAll('.pg button,.pn.on>*,.pn.on li,.pn.on .dl,.pn.on .gp,.chips span').forEach((e, i) => { if (!e.style.getPropertyValue('--k')) e.style.setProperty('--k', Math.min(i, 14)); });
    if (sh.__fx) return; sh.__fx = 1;
    { const w = sh.querySelector('.w'), bar = sh.querySelector('.bar.fg'); if (w && bar) { let ly = 0; w.addEventListener('scroll', () => { const y = w.scrollTop; bar.classList.toggle('gone', y > ly && y > 160 && !bar.matches(':focus-within')); ly = y; }, { passive: true }); } }
    sh.addEventListener('pointermove', (e) => {
      const m = e.target.closest && e.target.closest('.big,.pg button,.back,.ptb button'); if (m && !m.disabled) { const r = m.getBoundingClientRect(); m.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)'; }
      const hh = e.target.closest && e.target.closest('.hero'); if (hh) { const r = hh.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; hh.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); hh.style.setProperty('--my', (y * 100).toFixed(0) + '%'); hh.style.setProperty('--px', (x - .5).toFixed(3)); hh.style.setProperty('--py', (y - .5).toFixed(3)); }
      const c = e.target.closest && e.target.closest('.cv'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg'); }
    });
    sh.addEventListener('pointerout', (e) => { const m = e.target.closest && e.target.closest('.big,.pg button,.back,.ptb button'); if (m) m.style.transform = ''; const c = e.target.closest && e.target.closest('.cv'); if (c) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
  };
  let BU = location.href;
  const abs = (u, b) => { try { return new URL(u, b || BU).href; } catch (e) { return ''; } };
  const textOf = (el) => { const c = el.cloneNode(true); c.querySelectorAll('br').forEach((b) => b.replaceWith('\n')); c.querySelectorAll('p,li,div,h1,h2,h3,h4,tr').forEach((b) => b.appendChild(document.createTextNode('\n'))); return c.textContent; };
  const on = (t, ev, fn) => { t.addEventListener(ev, fn); (window.__fgOff = window.__fgOff || []).push(() => t.removeEventListener(ev, fn)); };
  const offAll = () => { (window.__fgOff || []).forEach((f) => f()); window.__fgOff = []; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const TRC = {};
  const tr = async (t) => {
    if (TRC[t]) return TRC[t];
    try { const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=' + encodeURIComponent(t)); if (r.ok) { const j = await r.json(), o = (j[0] || []).map((x) => x[0]).join(''); if (o) return (TRC[t] = o); } } catch (e) {}
    try { const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|es&q=' + encodeURIComponent(t.slice(0, 480))); const j = await r.json(), o = j && j.responseData && j.responseData.translatedText; if (o && !/MYMEMORY WARNING|INVALID/i.test(o)) return (TRC[t] = o); } catch (e) {}
    return null;
  };
  const tidy = (t) => { const raw = String(t || '').replace(/\u00a0/g, ' '); let v = ''; const m = /\b(v\s?\d[\w.\-]*|build\s*\d+)/i.exec(raw); if (m) v = m[1].replace(/^v\s+/i, 'v'); let n = raw.replace(/\s+/g, ' ').replace(/^#\d+\s*(updated\s*)?/i, '').replace(/\s*\(\s*HV\s*\)/ig, '').replace(/\s+[–—-]+\s+.*$/, '').replace(/\s*[–—].*$/, '').replace(/\s*,\s*(v\s?\d|build|\d).*$/i, '').replace(/\s+(v\s?\d[\w.]*|build\s*\d+).*$/i, '').replace(/\s*\(\+.*$/, '').replace(/\s*\+\s*\d*\s*(DLCs?|bonus|update|soundtrack|OST).*$/i, '').replace(/\s*Free\s*Download.*/i, '').replace(/[\s,:;\-–—]+$/, '').trim(); if (n.length < 2) n = raw.trim(); return { name: n, ver: v, hv: /\(\s*HV\s*\)|\bHV\b|hypervisor/i.test(raw) }; };
  const imgOf = (root, base) => { const im = root.querySelector('img'); if (!im) return ''; const s = im.getAttribute('data-lazy-src') || im.getAttribute('data-src') || (im.getAttribute('data-lazy-srcset') || im.getAttribute('srcset') || '').split(/\s+/)[0] || im.getAttribute('src') || ''; return /^data:/.test(s) ? '' : abs(s, base); };
  const rel = (d) => { const t = Date.parse(d); if (!t) return d; const n = Math.floor((Date.now() - t) / 864e5); return n <= 0 ? 'Hoy' : n === 1 ? 'Ayer' : n < 7 ? 'Hace ' + n + ' días' : n < 31 ? 'Hace ' + Math.floor(n / 7) + (Math.floor(n / 7) === 1 ? ' semana' : ' semanas') : d; };
  const hueOf = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
  const rx = (t, re) => { const m = re.exec(t); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
  const infoOf = (txt) => ({
    rep: rx(txt, /Repack Size:\s*(?:from\s*)?~?\s*([\d.,]+\s*[KMGT]?B(?:\s*\/\s*[\d.,]+\s*[KMGT]?B)?)/i), org: rx(txt, /Original Size:\s*~?\s*([\d.,]+\s*[KMGT]?B)/i),
    lang: rx(txt, /Languages?:\s*(.{1,80}?)(?=\s*(?:Original Size|Repack Size|Download|Companies|Genres|Screenshots|$))/i), gen: rx(txt, /Genres\/Tags:\s*(.{1,90}?)(?=\s*(?:Companies|Languages|Original Size|Repack Size|$))/i), co: rx(txt, /Companies?:\s*(.{1,70}?)(?=\s*(?:Languages|Original Size|Repack Size|Genres|$))/i),
  });
  // ---------- lectura de listados ----------
  const SKIPT = /upcoming|updates digest|repack updated|\bupdated repack/i;
  const readArticles = (doc, base) => {
    const out = [], seen = new Set();
    doc.querySelectorAll('article').forEach((ar) => {
      const a = ar.querySelector('.entry-title a, h1 a, h2 a, h3 a'); if (!a) return; const href = abs(a.getAttribute('href'), base); if (!href || seen.has(href) || SKIPT.test(T(a))) return; seen.add(href);
      const raw = T(a), t = tidy(raw), tx = ar.textContent.replace(/\s+/g, ' '), inf = infoOf(tx), tm = ar.querySelector('time'), d = tm ? (tm.getAttribute('datetime') || T(tm)) : '';
      out.push({ href, title: t.name, ver: t.ver, hv: t.hv, img: imgOf(ar, base), rep: inf.rep, org: inf.org, lang: inf.lang, gen: inf.gen, date: d ? d.slice(0, 10) : '' });
    });
    return out;
  };
  const readPopular = (doc, base) => {
    const out = [], seen = new Set(), root = doc.querySelector('.entry-content') || doc.body;
    root.querySelectorAll('a[href]').forEach((a) => { const im = a.querySelector('img'); if (!im) return; const href = abs(a.getAttribute('href'), base); if (!href || seen.has(href) || href.replace(/\/$/, '') === O || /\/(category|tag|page)\//.test(href)) return; seen.add(href); const raw = a.getAttribute('title') || im.getAttribute('alt') || T(a) || decodeURIComponent((href.split('/').filter(Boolean).pop() || '').replace(/-/g, ' ')); const t = tidy(raw); out.push({ href, title: t.name, ver: t.ver, hv: t.hv, img: imgOf(a, base), rep: '', org: '', lang: '', gen: '', date: '' }); });
    return out;
  };
  const readUpd = (doc, base) => {
    const out = [], sp = doc.querySelectorAll('.su-spoiler');
    sp.forEach((e) => { const t = T(e.querySelector('.su-spoiler-title')), c = e.querySelector('.su-spoiler-content'); if (!t) return; const ls = c ? [...c.querySelectorAll('a[href]')].map((a) => ({ t: T(a) || 'Enlace', h: abs(a.getAttribute('href'), base) })) : []; const tt = tidy(t); out.push({ href: '', title: tt.name, ver: tt.ver, ls, img: '', rep: '', org: '', lang: '', gen: '', date: '' }); });
    return out;
  };
  const readUp = (doc, base) => {
    const out = [], seen = new Set(), root = doc.querySelector('.entry-content') || doc.body;
    const add = (name, href) => { const raw = String(name || '').replace(/^[^\p{L}\p{N}#'"(\[]+/u, '').replace(/\s+/g, ' ').trim(); if (raw.length < 3 || raw.length > 120 || /^(upcoming repacks|read more|comments?)/i.test(raw) || seen.has(raw.toLowerCase())) return; seen.add(raw.toLowerCase()); const t = tidy(raw); let h = ''; try { if (href && !/^(#|javascript)/i.test(href) && new URL(href, base).host === location.host) h = abs(href, base); } catch (e) {} out.push({ href: h || O + '/?s=' + encodeURIComponent(t.name), title: t.name, ver: t.ver, hv: t.hv, img: '', rep: '', org: '', lang: '', gen: '', date: '' }); };
    root.querySelectorAll('a[href]').forEach((a) => { const tx = T(a); if (tx) add(tx, a.getAttribute('href')); });
    if (out.length < 3) textOf(root).split('\n').forEach((l) => { l = l.trim(); if (l && l.length < 100) add(l, ''); });
    return out;
  };
  const readList = (doc, base) => {
    const out = [], seen = new Set();
    (doc.querySelector('.lcp_catlist') ? doc.querySelectorAll('.lcp_catlist a') : doc.querySelectorAll('.entry-content li a')).forEach((a) => { const href = abs(a.getAttribute('href'), base), raw = T(a); if (!href || !raw || seen.has(href) || /^updates digest/i.test(raw)) return; seen.add(href); const t = tidy(raw); out.push({ href, title: t.name, ver: t.ver, hv: t.hv, img: '', rep: '', org: '', lang: '', gen: '', date: '' }); });
    return out;
  };
  const totalOf = (doc) => { let m = 0; doc.querySelectorAll('.page-numbers, .pagination a, .nav-links a, .lcp_paginator a, .lcp_paginator li').forEach((a) => { const n = parseInt(T(a).replace(/[^\d]/g, ''), 10); if (n > m && n < 5000) m = n; const h = /(?:\/page\/|lcp_page0=)(\d+)/.exec(a.getAttribute && a.getAttribute('href') || ''); if (h && +h[1] > m && +h[1] < 5000) m = +h[1]; }); return m; };
  const urlFor = (k, n, q) => {
    if (k === 'search') return n < 2 ? O + '/?s=' + encodeURIComponent(q) : O + '/page/' + n + '/?s=' + encodeURIComponent(q);
    if (NAV[k]) return NAV[k]; const b = TABS.find((t) => t[0] === k)[2]; return n < 2 ? O + b : O + b + 'page/' + n + '/';
  };
  const NAV = {}; let HOME = null;
  const navInit = async () => { if (HOME) return; try { HOME = await fetchDoc(O + '/'); if (!HOME) return; const want = { pop: /popular repacks/i, all: /all my repacks/i, upd: /updates list/i }; HOME.querySelectorAll('a[href]').forEach((a) => { const t = T(a); Object.keys(want).forEach((k) => { if (!NAV[k] && want[k].test(t) && a.getAttribute('href') && !/#/.test(a.getAttribute('href'))) NAV[k] = abs(a.getAttribute('href'), O + '/'); }); }); } catch (e) { HOME = null; } };
  const fetchDoc = async (u) => { const r = await fetch(u, { credentials: 'include' }); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return new DOMParser().parseFromString(await r.text(), 'text/html'); };

  // ---------- portada ----------
  const DOCS = new Map();
  const getDoc = (u) => { if (!DOCS.has(u)) { if (DOCS.size > 30) DOCS.delete(DOCS.keys().next().value); DOCS.set(u, fetchDoc(u).catch((e) => { DOCS.delete(u); throw e; })); } return DOCS.get(u); };
  const nrm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const metaOf = async (x) => {
    if (x.meta) return x.meta;
    let href = x.href;
    if (!href) {
      href = (x.ls || []).map((l) => l.h).find((h) => { try { const u = new URL(h); return u.origin === O && u.pathname.length > 3 && !/\/(category|tag|page|author)\//.test(u.pathname); } catch (e) { return false; } }) || '';
      if (!href) { try { const d = await fetchDoc(O + '/?s=' + encodeURIComponent(x.title)); const r = d ? readArticles(d, O + '/') : [], k = nrm(x.title); const hit = r.find((a) => nrm(a.title) === k) || r.find((a) => k.length > 6 && nrm(a.title).indexOf(k.slice(0, 12)) === 0) || r[0]; href = hit ? hit.href : ''; } catch (e) {} }
    }
    if (!href) return (x.meta = {});
    if (PM[href]) return (x.meta = PM[href]);
    try {
      const d = await getDoc(href), ar = d.querySelector('article') || d, root = d.querySelector('.entry-content') || d, inf = infoOf((ar.textContent || '').replace(/\s+/g, ' '));
      let desc = ''; for (const pp of root.querySelectorAll('p')) { const t = T(pp); if (t.length > 90 && !/download|repack size|original size|genres|screenshots|mirror|torrent|magnet|fitgirl|donat|selective/i.test(t)) { desc = t.slice(0, 230); break; } }
      return (x.meta = PMS(href, Object.assign({ href, img: imgOf(root, href), desc }, inf)));
    } catch (e) { return (x.meta = { href }); }
  };
  let PM = {}; try { PM = JSON.parse(localStorage.getItem('wt_fg_meta_v1') || '{}') || {}; } catch (e) {} let pmT = 0;
  const PMS = (h, m) => { if (m && (m.img || m.desc)) { PM[h] = m; clearTimeout(pmT); pmT = setTimeout(() => { try { const ks = Object.keys(PM); if (ks.length > 2500) ks.slice(0, ks.length - 2000).forEach((x) => delete PM[x]); localStorage.setItem('wt_fg_meta_v1', JSON.stringify(PM)); } catch (e) {} }, 1500); } return m; };
  const ENR = { n: 0, q: [] };
  const pumpE = () => { while (ENR.n < 3 && ENR.q.length) { const job = ENR.q.shift(); ENR.n++; job().catch(() => {}).then(() => { ENR.n--; pumpE(); }); } };
  const lazyEnrich = (els, getItem, fill) => {
    const go = (el) => { ENR.q.push(async () => { const x = getItem(el); if (!x || !el.isConnected) return; const m = await metaOf(x); if (el.isConnected && m) fill(el, m); }); pumpE(); };
    if (!window.IntersectionObserver) { els.forEach(go); return; }
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); go(en.target); } }), { rootMargin: '200px' });
    els.forEach((el) => io.observe(el));
  };
  const fillCard = (el, m) => {
    const cv = el.querySelector('.acv'); if (m.img && cv && !cv.querySelector('img')) { const im = document.createElement('img'); im.alt = ''; im.src = m.img; im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .6s'; im.onload = () => { im.style.opacity = '1'; }; cv.innerHTML = ''; cv.appendChild(im); }
    const cp = el.querySelector('.cp'); if (cp && !cp.dataset.f) { cp.dataset.f = 1; const add = (t) => { const sp = document.createElement('span'); sp.textContent = t; cp.appendChild(sp); }; if (m.rep) add('💾 ' + m.rep); String(m.gen || '').split(/\s*,\s*/).filter(Boolean).slice(0, 2).forEach(add); }
    const host = el.querySelector('.ab2') || el.querySelector('.ub'); const line = m.desc || [m.co && 'Por ' + m.co, m.lang].filter(Boolean).join(' · ');
    if (host && line && !host.querySelector('.ds')) { const d = document.createElement('span'); d.className = 'ds'; d.textContent = line; const uf = host.querySelector('.uf'); host.insertBefore(d, uf || null); }
  };
  let pf = 0; const prefetch = (u) => { if (!u || !/^https?:/.test(u) || DOCS.has(u)) return; clearTimeout(pf); pf = setTimeout(() => { getDoc(u).catch(() => {}); }, 90); };
  const swap = (fn) => { const old = document.getElementById('wt-console'); fn(); if (old) old.remove(); };
  const openPage = async (sh, href) => {
    let sameHost = false; try { sameHost = new URL(href, location.href).host === location.host; } catch (e) {}
    const w = sh.querySelector('.w'); if (w) w.classList.add('out');
    const l = document.createElement('div'); l.style.cssText = 'position:fixed;left:0;top:0;height:3px;width:0;z-index:99;background:linear-gradient(90deg,#d6d6dc,#ff5c9a,#2fd4ff);box-shadow:0 0 14px rgba(170,150,255,.8);transition:width .9s cubic-bezier(.16,1,.3,1)'; sh.appendChild(l); requestAnimationFrame(() => { l.style.width = '78%'; });
    if (!sameHost) { setTimeout(() => { location.href = href; }, 250); return; }
    try { const [d] = await Promise.all([getDoc(href), sleep(230)]); if (!d || !d.querySelector('article')) throw new Error('x'); history.pushState({ fg: 1 }, '', href); try { document.title = d.title || document.title; } catch (e) {} swap(() => game(d, href)); }
    catch (e) { location.href = href; }
  };
  const goHome = (k) => { if (k) window.__fgCur = k; if (!(history.state && history.state.fg) || location.pathname !== '/') { try { history.pushState({ fg: 1 }, '', O + '/'); } catch (e) {} } swap(() => home()); };
  const home = () => {
    const css = `.cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:18px}
      .fc{--i:0;position:relative;display:block;aspect-ratio:3/4.2;border-radius:22px;overflow:hidden;cursor:pointer;color:#fff;background:#12121c;border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 44px rgba(0,0,0,.4);animation:pop .6s calc(var(--i)*34ms) cubic-bezier(.16,1,.3,1) backwards;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .28s cubic-bezier(.16,1,.3,1),border-color .35s,box-shadow .45s}
      .fc .im{position:absolute;inset:0}.fc .im img{width:100%;height:100%;object-fit:cover;transition:transform .9s cubic-bezier(.16,1,.3,1)}.fc .im b{position:absolute;inset:0;display:grid;place-items:center;font:800 54px ${FONT};color:rgba(255,255,255,.85);background:linear-gradient(135deg,hsl(var(--h) 55% 34%),hsl(calc(var(--h) + 40) 60% 18%))}
      .fc:before{content:'';position:absolute;inset:0;z-index:2;background:radial-gradient(260px circle at var(--mx,50%) var(--my,0%),rgba(255,255,255,.2),transparent 70%);opacity:0;transition:opacity .45s;pointer-events:none}
      .fc:after{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,transparent 45%,rgba(7,6,15,.94))}
      .fc:hover{transform:perspective(900px) translateY(-7px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));border-color:rgba(255,255,255,.24);box-shadow:0 30px 64px rgba(0,0,0,.55)}.fc:hover:before{opacity:1}.fc:hover .im img{transform:scale(1.08)}.fc:active{transform:perspective(900px) translateY(-3px) scale(.985)}
      .fc .nm{position:absolute;z-index:3;left:14px;right:14px;bottom:13px;display:grid;gap:7px}.fc .nm b{font:700 14.5px/1.25 ${FONT};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 2px 12px rgba(0,0,0,.7)}
      .fc .mi{display:flex;flex-wrap:wrap;gap:6px}.fc .mi span{display:inline-flex;align-items:center;gap:5px;font:700 10.5px ${FONT};color:#e8e8f2;padding:4px 9px;border-radius:99px;background:rgba(10,10,18,.62);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(8px)}
      .fc .cx{position:absolute;z-index:4;top:10px;right:10px;display:flex;gap:6px}.fc .nb{display:inline-flex;align-items:center;gap:5px;font:800 9.5px ${FONT};letter-spacing:.1em;padding:5px 9px;border-radius:99px;color:#0b0b13;background:linear-gradient(135deg,#fff,#d9dbe8);animation:nbp 2.6s ease-in-out infinite}@keyframes nbp{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
      .fc .rk{position:absolute;z-index:4;top:10px;left:10px;min-width:34px;height:34px;padding:0 9px;border-radius:12px;display:grid;place-items:center;font:800 15px ${FONT};color:#0b0b13;background:linear-gradient(135deg,#fff,#b9bacb)}.fc .rk.r1{background:linear-gradient(135deg,#ffe08a,#f5a524)}.fc .rk.r2{background:linear-gradient(135deg,#f3f4f8,#a7a9bd)}.fc .rk.r3{background:linear-gradient(135deg,#f0b48a,#b0693a)}
      .lr{display:flex;flex-direction:column;gap:10px}.rw{position:relative;overflow:hidden;display:flex;align-items:center;gap:16px;padding:12px 20px 12px 12px;border-radius:18px;background:linear-gradient(90deg,rgba(26,26,40,.72),rgba(14,14,22,.62));border:1px solid rgba(255,255,255,.07);cursor:pointer;color:#fff;animation:up .5s calc(var(--i)*22ms) cubic-bezier(.16,1,.3,1) backwards;transition:transform .45s cubic-bezier(.16,1,.3,1),border-color .3s,background .3s}
      .rw:hover{transform:translateX(7px);border-color:rgba(255,255,255,.24);background:linear-gradient(90deg,rgba(42,42,60,.88),rgba(20,20,30,.72))}.rw .tl{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font:800 19px ${FONT};background:linear-gradient(135deg,hsl(var(--h) 60% 42%),hsl(calc(var(--h) + 40) 65% 26%))}.rw b{flex:1;min-width:0;font:600 15px ${FONT};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rw i{font:700 11px ${FONT};font-style:normal;color:#b4b5c6;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.07)}
      .bar.fg:before{display:none!important}.bar.fg.fg{display:grid;grid-template-columns:1fr auto 1fr;padding-top:14px;transition:transform .8s cubic-bezier(.16,1,.3,1),padding .45s}.bar.fg.gone{transform:translateY(-135%)}
      .bar.fg .tbw{position:relative;overflow:visible;max-width:none;padding:7px;gap:2px;background:linear-gradient(135deg,rgba(32,30,52,.8),rgba(14,14,24,.82));border:1px solid rgba(255,255,255,.13);box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 40px rgba(255,255,255,.05),inset 0 1px 0 rgba(255,255,255,.1)}
      .bar.fg .tbw:before{content:'';position:absolute;inset:-1px;border-radius:99px;padding:1px;background:linear-gradient(90deg,transparent 0,rgba(var(--r2),.95) 18%,rgba(var(--r1),.7) 32%,transparent 50%,transparent 100%);background-size:300% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:bsl 7s linear infinite;pointer-events:none}@keyframes bsl{from{background-position:130% 0}to{background-position:-130% 0}}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw button{height:42px;border-radius:99px;transition:color .35s,transform .45s cubic-bezier(.34,1.28,.64,1)}.bar.fg .tbw button:active{transform:scale(.93)}.bar.fg .tbw button.on svg{animation:wig .7s cubic-bezier(.34,1.28,.64,1)}@keyframes wig{0%{transform:scale(.6) rotate(-30deg)}100%{transform:scale(1.08)}}
      .bar.fg .tbw{padding:6px;gap:3px}.bar.fg .tbw button{--c1:#c9c9d4;--c2:#6366f1;--rgb:167,139,250;gap:9px;padding:0 18px 0 7px;height:44px;font-weight:700;letter-spacing:.005em;color:#a7a8bd}.bar.fg .tbw button:hover{color:#fff}.bar.fg .tbw button.on{color:#0b0b13}
      .bar.fg .tbw button svg{box-sizing:content-box;width:20px;height:20px;padding:6px;border-radius:50%;background:linear-gradient(135deg,rgba(var(--rgb),.3),rgba(var(--rgb),.08));color:var(--c1);box-shadow:inset 0 0 0 1px rgba(var(--rgb),.32),0 4px 12px rgba(var(--rgb),.12);transition:background .45s,color .45s,box-shadow .45s,transform .6s cubic-bezier(.34,1.28,.64,1)}
      .bar.fg .tbw button:hover svg{background:linear-gradient(135deg,rgba(var(--rgb),.5),rgba(var(--rgb),.18));transform:scale(1.12) rotate(-10deg)}.bar.fg .tbw button.on svg{background:rgba(11,11,19,.1);color:#0b0b13;box-shadow:inset 0 0 0 1px rgba(11,11,19,.16)}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw .hv{background:rgba(255,255,255,.07)}
      .panel .ptb{position:relative;display:inline-flex;gap:2px;margin:20px 0 6px 24px;padding:5px;border:1px solid rgba(255,255,255,.1);border-radius:99px;background:rgba(8,8,16,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.ptb button{z-index:1;height:38px;padding:0 20px;border-radius:99px}.ptb button:after{display:none}.ptb button.on{color:#0b0b13}.ptb .pa{position:absolute;top:5px;bottom:5px;left:0;width:0;border-radius:99px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 8px 24px rgba(var(--r1),.4),inset 0 1px 0 rgba(255,255,255,.5);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg.fg .sr{justify-self:end;width:46px;padding:0 14px;gap:0;cursor:text;overflow:hidden;background:linear-gradient(135deg,rgba(32,30,52,.8),rgba(14,14,24,.82));transition:width .65s cubic-bezier(.16,1,.3,1),gap .4s,border-color .35s,box-shadow .5s}.bar.fg.fg .sr input{flex:0 0 0;width:0;opacity:0;transition:opacity .4s .1s}
      .bar.fg.fg .sr:hover,.bar.fg.fg .sr:focus-within{width:min(300px,100%);gap:10px;border-color:rgba(255,255,255,.55);box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 0 4px rgba(255,255,255,.1)}.bar.fg.fg .sr:hover input,.bar.fg.fg .sr:focus-within input{flex:1;width:auto;opacity:1}.bar.fg .sr svg{flex:none}
      .ur .sb{display:none;flex-wrap:wrap;gap:8px;padding:10px 6px 4px 66px}.ur.open .sb{display:flex;animation:up .4s backwards}.ur .sb a{font:700 12px ${FONT};color:#fff;padding:7px 13px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12);text-decoration:none;transition:all .25s}.ur .sb a:hover{background:#fff;color:#0b0b13;transform:translateY(-2px)}
      .pg{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:30px}.pg button{min-width:40px;height:40px;padding:0 13px;border-radius:13px;font:700 13.5px ${FONT};color:#a6a7b8;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:all .3s cubic-bezier(.16,1,.3,1)}.pg button:hover{color:#fff;background:rgba(255,255,255,.12);transform:translateY(-3px)}.pg button.on{color:#0b0b13;background:#f4f4f8}.pg button:disabled{opacity:.35;pointer-events:none}.pg span{align-self:center;color:#6f7085}
      .er{padding:14px 18px;margin:0 0 16px;border-radius:16px;font:600 13.5px ${FONT};color:#ffd58a;background:rgba(245,165,36,.1);border:1px solid rgba(245,165,36,.3)}
      .fc{will-change:transform,opacity;animation:fin .95s calc(var(--i)*42ms) cubic-bezier(.16,1,.3,1) backwards}@keyframes fin{0%{opacity:0;transform:perspective(900px) translateY(38px) rotateX(10deg) scale(.94)}100%{opacity:1}}.fc.done{animation:none}
      .fc.rv{animation:none;opacity:0;transform:translateY(46px) scale(.95)}.fc.rv.in{opacity:1;transform:none;transition:opacity .9s cubic-bezier(.16,1,.3,1),transform 1s cubic-bezier(.16,1,.3,1)}
      .fc .im:after{content:'';position:absolute;top:-20%;bottom:-20%;left:-70%;width:45%;z-index:2;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-20deg);transition:left .9s cubic-bezier(.16,1,.3,1)}.fc:hover .im:after{left:130%}
      .fc:hover{box-shadow:0 34px 70px rgba(0,0,0,.6),0 0 46px hsla(var(--h),75%,55%,.28)}
      .fc .nm{transition:transform .5s cubic-bezier(.16,1,.3,1)}.fc:hover .nm{transform:translateY(-4px)}.fc .mi span{transition:transform .4s cubic-bezier(.34,1.28,.64,1),background .3s}.fc:hover .mi span{transform:translateY(-2px)}.fc:hover .mi span:nth-child(2){transition-delay:.05s}.fc:hover .mi span:nth-child(3){transition-delay:.1s}
      .fc .rk{transition:transform .5s cubic-bezier(.34,1.28,.64,1)}.fc:hover .rk{transform:scale(1.18) rotate(-6deg)}
      .hvt{display:inline-flex;align-items:center;gap:4px;font:800 9.5px ${FONT};letter-spacing:.08em;padding:5px 9px;border-radius:99px;color:#fff;background:linear-gradient(135deg,#ff4d4d,#b3121f);box-shadow:0 0 0 1px rgba(255,255,255,.25),0 8px 22px rgba(255,40,40,.45);animation:hvp 2s ease-in-out infinite}@keyframes hvp{0%,100%{box-shadow:0 0 0 1px rgba(255,255,255,.25),0 8px 22px rgba(255,40,40,.4)}50%{box-shadow:0 0 0 1px rgba(255,255,255,.35),0 8px 30px rgba(255,40,40,.85)}}.rw .hvt{margin-left:6px}
      .chips span.hvt,.hero .mi span.hvt{color:#fff;background:linear-gradient(135deg,#ff4d4d,#b3121f);border-color:rgba(255,255,255,.3)}
      .aq{position:relative;display:flex;align-items:center;gap:14px;height:68px;padding:0 24px;margin:2px 0 18px;border-radius:24px;color:#cfd0de;background:linear-gradient(135deg,rgba(32,32,50,.82),rgba(16,16,26,.8));border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.4);backdrop-filter:blur(14px);animation:up .7s cubic-bezier(.16,1,.3,1) backwards;transition:border-color .35s,box-shadow .5s}.aq:focus-within{border-color:rgba(190,170,255,.7);box-shadow:0 24px 70px rgba(0,0,0,.5),0 0 0 5px rgba(150,120,255,.16)}.aq svg{flex:none;opacity:.7}.aq input{flex:1;min-width:0;height:100%;background:none;border:0;outline:0;color:#fff;font:600 19px ${FONT}}.aq input::placeholder{color:#7d7e93}.aq kbd{font:700 12px ${FONT};color:#b9b9c6;white-space:nowrap}
      .ax{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px;animation:up .7s .1s cubic-bezier(.16,1,.3,1) backwards}.ax button{display:inline-flex;align-items:baseline;gap:6px;height:38px;padding:0 14px;border-radius:12px;font:800 14px ${FONT};color:#d6d7e2;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);cursor:pointer;transition:all .35s cubic-bezier(.34,1.28,.64,1)}.ax button small{font:600 10px ${FONT};color:#7d7e93}.ax button:hover{background:#fff;color:#0b0b13;transform:translateY(-4px) scale(1.06)}.ax button:hover small{color:#555}
      .ac2{margin-bottom:10px;border-radius:20px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);animation:up .55s calc(var(--i)*35ms) cubic-bezier(.16,1,.3,1) backwards;transition:border-color .35s,background .35s}.ac2.open{background:rgba(255,255,255,.055);border-color:rgba(190,170,255,.35)}.ah{width:100%;display:flex;align-items:center;gap:16px;height:60px;padding:0 20px 0 14px;background:none;border:0;color:#fff;cursor:pointer}.al{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;font:800 18px ${FONT};color:#0b0b13;background:linear-gradient(135deg,#fff,#c9c2ff);transition:transform .4s cubic-bezier(.34,1.28,.64,1)}.ah b{flex:1;text-align:left;font:700 14.5px ${FONT};color:#b4b5c6}.chv{transition:transform .55s cubic-bezier(.34,1.28,.64,1);color:#9a9bb0}.ac2.open .chv{transform:rotate(180deg)}.ah:hover .al{transform:rotate(-6deg) scale(1.08)}
      .ab{display:grid;grid-template-rows:0fr;transition:grid-template-rows .6s cubic-bezier(.16,1,.3,1)}.ac2.open .ab{grid-template-rows:1fr}.ab>div{overflow:hidden;min-height:0;display:flex;flex-direction:column;gap:8px;padding:0 14px}.ac2.open .ab>div{padding:4px 14px 16px}.ab .rw{content-visibility:auto;contain-intrinsic-size:auto 70px}.mr,.em{margin:18px 0;text-align:center;color:#8e8fa3;font:500 13.5px ${FONT}}
      .rw:before{content:'';position:absolute;left:0;top:14%;bottom:14%;width:3px;border-radius:3px;background:linear-gradient(#fff,hsl(var(--h,260) 80% 65%));transform:scaleY(0);transition:transform .45s cubic-bezier(.34,1.28,.64,1)}.rw:hover:before{transform:scaleY(1)}.rw .tl{transition:transform .5s cubic-bezier(.34,1.28,.64,1)}.rw:hover .tl{transform:scale(1.14) rotate(-8deg)}.rw i{transition:background .3s,color .3s}.rw:hover i{background:#fff;color:#0b0b13}
      .pg button{animation:up .5s calc(var(--k,0)*40ms) cubic-bezier(.16,1,.3,1) backwards}.pg button.on{box-shadow:0 0 0 4px rgba(255,255,255,.12),0 10px 26px rgba(255,255,255,.25);animation:nbp 2.8s ease-in-out infinite}
      .hd h2{animation:up .7s cubic-bezier(.16,1,.3,1) backwards}.ct:before{content:'';position:absolute;left:50%;top:-80px;width:520px;height:520px;margin-left:-260px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.07),transparent 65%);pointer-events:none;animation:orb 9s ease-in-out infinite alternate}@keyframes orb{to{transform:translate(120px,40px) scale(1.2)}}
      .fc{border-radius:26px}.fc .go{position:absolute;z-index:5;left:50%;top:50%;display:inline-flex;align-items:center;gap:8px;padding:11px 20px;border-radius:99px;font:800 12.5px ${FONT};letter-spacing:.04em;color:#0b0b13;background:#fff;box-shadow:0 14px 34px rgba(0,0,0,.45);opacity:0;transform:translate(-50%,-30%) scale(.8);transition:opacity .45s,transform .6s cubic-bezier(.34,1.28,.64,1);pointer-events:none;white-space:nowrap}.fc:hover .go{opacity:1;transform:translate(-50%,-50%) scale(1)}.fc .im img{transition:transform 1.2s cubic-bezier(.16,1,.3,1),filter .6s}.fc:hover .im img{filter:brightness(.72) saturate(1.15)}
      .au{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}.au:before{content:'';position:absolute;inset:-30%;background:conic-gradient(from 0deg at 50% 50%,rgba(var(--r1),.07),rgba(var(--r2),.04),rgba(var(--r3),.07),rgba(var(--r1),.07));filter:blur(110px);animation:aspin 60s linear infinite}.au i{position:absolute;width:58vmax;height:58vmax;border-radius:50%;filter:blur(90px);opacity:.13;will-change:transform;animation:aur 26s ease-in-out infinite alternate}.au i:nth-child(1){left:-18vmax;top:-22vmax;background:var(--p1)}.au i:nth-child(2){right:-20vmax;top:6vmax;background:var(--p3);animation-delay:-9s;animation-duration:32s;opacity:.08}.au i:nth-child(3){left:18vmax;bottom:-36vmax;background:var(--p2);animation-delay:-16s;animation-duration:38s;opacity:.1}@keyframes aur{0%{transform:translate(0,0) scale(1)}50%{transform:translate(10vmax,5vmax) scale(1.2)}100%{transform:translate(-6vmax,9vmax) scale(1.05)}}@keyframes acf{to{background-position:100% 100%}}@keyframes aspin{to{transform:rotate(360deg)}}
      .bar{transition:background .5s,box-shadow .5s,backdrop-filter .5s}.bar.sc{box-shadow:0 14px 40px rgba(0,0,0,.45)}
      .hd h2{background:linear-gradient(100deg,#fff 20%,#b4b4c2 50%,#fff 80%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:up .8s cubic-bezier(.16,1,.3,1) backwards,gl 7s linear infinite}@keyframes gl{to{background-position:-220% 0}}
      .hero{position:relative;display:flex;align-items:flex-end;gap:30px;min-height:310px;margin:4px 0 26px;padding:30px 34px;border-radius:32px;overflow:hidden;cursor:pointer;color:#fff;border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 80px rgba(0,0,0,.5);animation:hin 1s cubic-bezier(.16,1,.3,1) backwards;transition:transform .6s cubic-bezier(.16,1,.3,1),box-shadow .6s}.hero:hover{transform:translateY(-4px);box-shadow:0 40px 100px rgba(0,0,0,.6)}@keyframes hin{from{opacity:0;transform:translateY(34px) scale(.97)}}
      .hero .bk{position:absolute;inset:-12%;background-size:cover;background-position:center;filter:blur(26px) saturate(1.7) brightness(.85);animation:kb 18s ease-in-out infinite alternate}@keyframes kb{to{transform:scale(1.14) translate(-2%,1%)}}.hero:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,6,15,.9) 0%,rgba(7,6,15,.6) 42%,rgba(7,6,15,.08) 100%)}.hero .ar{position:absolute;right:0;top:0;bottom:0;width:62%;background-size:cover;background-position:center 28%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 65%);mask-image:linear-gradient(90deg,transparent 0,#000 65%);opacity:.95;transform:scale(1.04);transition:transform 1.4s cubic-bezier(.16,1,.3,1);animation:hin 1.2s cubic-bezier(.16,1,.3,1) backwards}.hero:hover .ar{transform:scale(1.1)}
      .hero .cvr{position:relative;z-index:2;flex:none;width:170px;aspect-ratio:3/4.2;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.18);animation:up .9s .25s cubic-bezier(.16,1,.3,1) backwards;transition:transform .7s cubic-bezier(.16,1,.3,1)}.hero:hover .cvr{transform:rotate(-3deg) scale(1.05)}.hero .cvr img{width:100%;height:100%;object-fit:cover;display:block}
      .hero .tx{position:relative;z-index:2;display:grid;gap:14px;min-width:0}.hero .tx>*{animation:up .8s calc(var(--q)*100ms + .3s) cubic-bezier(.16,1,.3,1) backwards}.hero small{font:800 11px ${FONT};letter-spacing:.2em;color:#e4e4ec}.hero h3{margin:0;font:800 clamp(24px,3.4vw,40px)/1.08 ${FONT};letter-spacing:-.02em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.hero .mi{display:flex;flex-wrap:wrap;gap:8px}.hero .mi span{font:700 12px ${FONT};padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px)}
      .hero .cta{justify-self:start;display:inline-flex;align-items:center;gap:9px;height:46px;padding:0 24px;border-radius:99px;font:800 14px ${FONT};color:#0b0b13;background:#fff;box-shadow:0 14px 36px rgba(255,255,255,.2);transition:transform .5s cubic-bezier(.34,1.28,.64,1)}.hero:hover .cta{transform:translateX(6px) scale(1.04)}
      .tp{position:fixed;right:26px;bottom:26px;z-index:20;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(30,30,46,.8);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(12px);cursor:pointer;opacity:0;transform:translateY(20px) scale(.8);pointer-events:none;transition:opacity .4s,transform .6s cubic-bezier(.34,1.28,.64,1),background .3s}.tp.on{opacity:1;transform:none;pointer-events:auto}.tp:hover{background:#fff;color:#0b0b13;transform:translateY(-4px)}
      .fc{isolation:isolate;transform-style:flat;backface-visibility:hidden}.fc .im{border-radius:inherit;overflow:hidden;-webkit-mask-image:-webkit-radial-gradient(white,black);transform:translateZ(0)}.fc:before,.fc:after{border-radius:inherit}.fc:hover{border-radius:26px}
      .hz{display:grid;grid-template-columns:minmax(0,1fr) 372px;gap:18px;align-items:stretch;margin:4px 0 22px;max-width:1240px}.hz.nh{grid-template-columns:1fr}.hz.nh .sd{grid-template-rows:none;grid-template-columns:1fr 1fr 1.6fr}.hz .hm{position:relative;min-width:0}.hz .hero{margin:0;height:100%;min-height:340px;max-width:none}
      .tbw button:focus,.tbw button:focus-visible,.ptb button:focus{outline:none!important;box-shadow:none}.dts{position:absolute;right:30px;bottom:22px;z-index:6;display:flex;gap:8px}.dts button{all:unset;cursor:pointer;width:14px;height:5px;border-radius:9px;background:rgba(255,255,255,.35);transition:width .5s cubic-bezier(.16,1,.3,1),background .3s}.dts button.on{width:36px;background:#fff}.dts button:hover{background:rgba(255,255,255,.7)}
      .sd{display:grid;grid-template-rows:auto 1fr;gap:14px;min-width:0}.sdt{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .sdc,.sdp{position:relative;border-radius:24px;padding:18px 20px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(12px);animation:up .9s .2s cubic-bezier(.16,1,.3,1) backwards}
      .sdc small,.sdp small{display:block;font:800 11px ${FONT};letter-spacing:.16em;color:#9a9bad}.sdc b{display:block;margin:6px 0 0;font:800 46px/1 ${FONT};letter-spacing:-.02em;background:linear-gradient(135deg,#fff,#b7b8c8);-webkit-background-clip:text;background-clip:text;color:transparent}.sdc span{font:600 13px ${FONT};color:#8e90a0}
      .sdp{padding-bottom:14px}#p3{display:grid;gap:8px;margin-top:12px}#p3>i{display:block;height:30px;border-radius:10px;background:rgba(255,255,255,.06);animation:pu 1.4s ease-in-out infinite}@keyframes pu{50%{opacity:.4}}
      .p3{display:flex;align-items:center;gap:12px;cursor:pointer;padding:6px 8px;margin:0 -8px;border-radius:12px;transition:background .3s,transform .4s cubic-bezier(.16,1,.3,1);animation:up .6s cubic-bezier(.16,1,.3,1) backwards}.p3:hover{background:rgba(255,255,255,.08);transform:translateX(4px)}.p3 b{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 13px ${FONT};color:#0b0b13;background:#d6d9e6}.p3 b.m1{background:linear-gradient(135deg,#ffe58a,#f0b429)}.p3 b.m3{background:linear-gradient(135deg,#f6c39a,#d98a4a)}.p3 span{font:600 15px ${FONT};color:#ececf3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ctl{display:flex;align-items:center;gap:10px;margin:0 0 20px;max-width:1240px;flex-wrap:wrap}.ctl button{all:unset;cursor:pointer;padding:9px 18px;border-radius:99px;font:700 13px ${FONT};color:#c9cad6;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);transition:transform .4s cubic-bezier(.16,1,.3,1),background .3s,color .3s}.ctl button:hover{background:rgba(255,255,255,.14);transform:translateY(-2px)}.ctl button.on{background:#f4f4f8;color:#0b0b13;border-color:transparent}.ctl .sp{flex:1}
      .dh{grid-column:1/-1;display:flex;align-items:center;gap:16px;margin:10px 0 -2px;animation:up .7s cubic-bezier(.16,1,.3,1) backwards}.dh b{font:800 22px ${FONT};color:#f4f4f8}.dh i{flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.25),transparent)}
      .sec{display:flex;align-items:center;gap:12px;margin:0 0 16px;font:800 12px ${FONT};letter-spacing:.18em;text-transform:uppercase;color:#b9b9c6;animation:up .8s .35s cubic-bezier(.16,1,.3,1) backwards}.sec i{width:34px;height:3px;border-radius:3px;background:linear-gradient(90deg,#d6d6dc,#ff5c9a)}.sec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.14),transparent)}
      .gr.up{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px}.ut{position:relative;display:flex;align-items:center;gap:13px;height:66px;padding:0 16px 0 14px;border-radius:18px;overflow:hidden;cursor:default;background:linear-gradient(135deg,rgba(28,28,44,.78),rgba(14,14,22,.7));border:1px solid rgba(255,255,255,.07);animation:up .55s calc(var(--i)*22ms) cubic-bezier(.16,1,.3,1) backwards;transition:transform .5s cubic-bezier(.16,1,.3,1),border-color .35s}.ut:hover{transform:translateY(-3px);border-color:hsla(var(--h),70%,60%,.5)}.ut:before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:hsl(var(--h) 70% 60%);opacity:.85}
      .ui{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:14px;color:#fff;background:linear-gradient(135deg,hsl(var(--h) 62% 42%),hsl(calc(var(--h) + 40) 66% 24%));box-shadow:0 8px 20px hsla(var(--h),70%,40%,.35)}.ui svg{animation:hg 6s ease-in-out infinite}@keyframes hg{0%,45%{transform:rotate(0)}58%,100%{transform:rotate(180deg)}}
      .ux{min-width:0;display:grid;gap:5px}.ux b{font:700 13.5px/1.2 ${FONT};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.uf{display:flex;align-items:center;gap:7px;font:800 9px ${FONT};letter-spacing:.14em;color:#9c97b8;white-space:nowrap}.uf em{flex:none;width:6px;height:6px;border-radius:50%;background:hsl(var(--h) 85% 65%);animation:nbp 1.8s ease-in-out infinite}.un{margin-left:auto;font:800 11px ${FONT};color:rgba(255,255,255,.2)}
      .w{scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:rgba(190,170,255,.32) transparent;animation:wsm .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes wsm{from{opacity:0}}.w::-webkit-scrollbar{width:12px}.w::-webkit-scrollbar-thumb{background:rgba(190,170,255,.28);border-radius:12px;border:4px solid transparent;background-clip:padding-box}.w::-webkit-scrollbar-thumb:hover{background:rgba(190,170,255,.55);background-clip:padding-box}
      ::selection{background:rgba(150,120,255,.45);color:#fff}a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid rgba(190,170,255,.85);outline-offset:3px}
      .fc{box-shadow:0 18px 44px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.12)}.fc .im img{opacity:0;transform:scale(1.07);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform 1.3s cubic-bezier(.16,1,.3,1),filter .6s}.fc .im img.ld{opacity:1;transform:none}.fc:hover .im img.ld{transform:scale(1.08)}
      .fc .nm b{letter-spacing:-.01em;transition:transform .5s cubic-bezier(.16,1,.3,1)}.fc:hover .nm b{transform:translateY(-2px)}.fc .mi span:first-child{background:rgba(255,255,255,.12)}
      .hero:before{content:'';position:absolute;inset:0;z-index:1;background:radial-gradient(420px circle at var(--mx,70%) var(--my,30%),rgba(255,255,255,.16),transparent 65%);opacity:0;transition:opacity .6s;pointer-events:none}.hero:hover:before{opacity:1}.hero .ar{transform:translate(calc(var(--px,0)*-16px),calc(var(--py,0)*-10px)) scale(var(--sc,1.06));transition:transform .9s cubic-bezier(.16,1,.3,1)}.hero:hover .ar{--sc:1.12}
      .hero .cta{position:relative;overflow:hidden}.hero .cta:after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.3),transparent);transform:skewX(-20deg);animation:sh 4s 1.5s infinite}
      .pg button.on{position:relative}.ax button,.pg button,.hv{will-change:transform}
      @media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
      .ct{display:flex;flex-direction:column}#hr{order:1}.hd{order:2;margin:26px 0 16px}#er{order:3}#gr{order:4}#pg{order:5}
      .hz{grid-template-columns:1fr!important;margin:4px 0 0!important}.sd,.ctl,.dh{display:none!important}
      .hz .hero{height:330px;min-height:0;align-items:center;padding:0 44px;gap:0;border-radius:28px}
      .hero .ar{display:none}.hero .bk{inset:-3%;filter:brightness(.62) saturate(1.25);transition:background-image .6s,filter .6s}.hero .bk.fb{inset:-12%;filter:blur(24px) brightness(.55) saturate(1.5)}.hero .tx:before{content:'';display:block;width:46px;height:3px;border-radius:3px;background:#fff;box-shadow:0 0 16px rgba(255,255,255,.7)}
      .hero:after{background:linear-gradient(90deg,rgba(6,6,10,.94),rgba(6,6,10,.55) 55%,rgba(6,6,10,.1)),linear-gradient(0deg,rgba(6,6,10,.65),transparent 50%)}
      .hero .cvr{position:absolute;right:60px;top:50%;width:190px;aspect-ratio:2/3;border-radius:18px;transform:translateY(-50%) rotate(3deg);animation:none}.hero:hover .cvr{transform:translateY(-50%) rotate(1deg) scale(1.04)}
      .hero .tx{width:min(560px,56%)}.hero .mi{display:none}.hero small{font:700 11.5px ${FONT};letter-spacing:.22em;color:#b4b6c4}.hero h3{font-size:40px;letter-spacing:-1px}
      .hero{cursor:default}.hero .cta{cursor:pointer}.hero:before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(460px circle at var(--mx,70%) var(--my,50%),rgba(255,255,255,.1),transparent 62%);opacity:0;transition:opacity .45s}.hero:hover:before{opacity:1}
      .hero .cta{height:46px;border-radius:14px;padding:0 24px;font-size:14.5px}.dts{left:44px;right:auto;bottom:24px}
      .cg{grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:20px}
      .fc{aspect-ratio:2/3;border-radius:18px!important}.fc .go{display:none!important}
      .fc .mi{gap:8px}.fc .mi span,.fc .mi span:first-child{background:none!important;border:0;padding:0;backdrop-filter:none;font:600 10.5px ${FONT};color:#c4c5d4}.fc .mi span:nth-child(n+3){display:none}
      .hd .sr{width:260px;height:42px;animation:none}.hd .sr:focus-within{width:300px}
      /* ---- animación de carga v2 (FitGirl) ---- */
      @keyframes ldBar{from{opacity:0;transform:translateY(-26px) scale(.97);filter:blur(10px)}}
      @keyframes ldTt{from{opacity:0;transform:translateY(20px);filter:blur(9px)}}
      @keyframes ldAz{from{opacity:0;transform:translateY(-14px) scale(.96);filter:blur(6px)}}
      @keyframes ldLt{from{opacity:0;transform:translateY(14px) scale(.4)}}
      @keyframes ldBr{0%{transform:scaleY(0);opacity:1}55%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:0}}
      @keyframes ldSh{from{transform:translateX(-130%)}to{transform:translateX(130%)}}
      @keyframes ldRise{from{opacity:0;transform:perspective(1000px) translateY(36px) rotateX(9deg) scale(.96);filter:blur(9px)}}
      @keyframes ldCv{from{transform:scale(.78) rotate(-7deg)}}
      .bar.hb{animation:ldBar .95s cubic-bezier(.16,1,.3,1) backwards}
      .hd{animation:ldTt 1s .2s cubic-bezier(.16,1,.3,1) backwards}
      .azb.ent{animation:ldAz .9s .3s cubic-bezier(.16,1,.3,1) backwards}
      .azb.ent button{animation:ldLt .6s calc(.5s + var(--n,0)*22ms) cubic-bezier(.34,1.5,.64,1) backwards}
      ${Array.from({ length: 28 }, (_, i) => '.azb button:nth-child(' + (i + 1) + '){--n:' + i + '}').join('')}
      .ar2{animation:ldRise .9s calc(.35s + var(--i)*45ms) cubic-bezier(.16,1,.3,1) backwards}
      .ar2 .acv{animation:ldCv 1.1s calc(.45s + var(--i)*45ms) cubic-bezier(.34,1.4,.64,1) backwards}
      .ar2 .an{animation:ldTt .8s calc(.6s + var(--i)*45ms) ease backwards}
      .ar2:before{content:'';position:absolute;left:0;top:14%;bottom:14%;width:3px;border-radius:3px;background:linear-gradient(#fff,hsl(260 80% 65%));transform-origin:center;animation:ldBr 1.1s calc(.55s + var(--i)*45ms) ease-out both;pointer-events:none}
      .ar2:after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.13) 50%,transparent 62%);animation:ldSh 1.3s calc(.7s + var(--i)*45ms) ease-out both}
      .up3{animation:ldRise .9s calc(.3s + var(--i,0)*70ms) cubic-bezier(.16,1,.3,1) backwards}
      .fc{animation-name:ldRise!important;animation-duration:1s!important;animation-delay:calc(.25s + var(--i)*45ms)!important}.fc.done{animation:none!important}
      .gr.az2{display:block;max-width:1000px;width:100%;margin:0 auto}#ar{display:grid;gap:12px}
      .azb{display:flex;justify-content:space-between;gap:2px;margin:0 0 18px;padding:8px;border-radius:20px;background:rgba(16,16,26,.82);border:1px solid rgba(255,255,255,.09);backdrop-filter:blur(16px);position:sticky;top:84px;z-index:6;box-shadow:0 16px 40px rgba(0,0,0,.4)}
      .azb button{all:unset;box-sizing:border-box;cursor:pointer;min-width:0;flex:1;height:32px;text-align:center;line-height:32px;border-radius:10px;color:#aeb0c0;font:700 13px ${FONT};transition:background .3s,color .3s,transform .4s cubic-bezier(.34,1.5,.64,1)}.azb button:hover{background:rgba(255,255,255,.14);color:#fff;transform:translateY(-2px) scale(1.12)}.azb button.on{background:#f4f4f8;color:#0b0b13}
      .ar2{position:relative;overflow:hidden;display:grid;grid-template-columns:54px 72px minmax(0,1fr) auto;align-items:center;gap:20px;padding:12px 24px 12px 8px;border-radius:22px;text-decoration:none;color:#ececf3;cursor:pointer;background:#11111a;border:1px solid rgba(255,255,255,.08);animation:up .5s calc(var(--i)*30ms) cubic-bezier(.16,1,.3,1) backwards;transition:transform .55s cubic-bezier(.34,1.3,.64,1),background .35s,border-color .35s,box-shadow .45s}
      .ar2:hover{transform:translateX(8px);background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);box-shadow:0 18px 44px rgba(0,0,0,.45)}
      .ar2 .an{justify-self:center;font:800 13px ${FONT};letter-spacing:.08em;color:#6f7183}.ar2:hover .an{color:#fff}
      .acv{display:grid;place-items:center;width:72px;aspect-ratio:2/3;border-radius:11px;overflow:hidden;background:#17171f;box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.12)}.acv b{font:800 26px ${FONT};color:rgba(255,255,255,.55)}
      .ar2 .ab2{display:grid;gap:7px;min-width:0}.ar2 .at{font:700 17px/1.2 ${FONT};letter-spacing:-.2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .cp{display:flex;flex-wrap:wrap;gap:6px}.cp span{font:600 11.5px ${FONT};padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.08);color:#d2d3df}.cp span.v{background:#f4f4f8;color:#0b0b13;border-color:transparent}
      .ago{display:flex;align-items:center;gap:10px;font:700 13px ${FONT};color:#c9cad6;opacity:.6;transition:opacity .4s}.ar2:hover .ago,.up3:hover .ago{opacity:1}.ago i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.1);font-style:normal;font-size:18px;line-height:1}
      .mre{all:unset;cursor:pointer;justify-self:center;margin:8px 0;padding:11px 26px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font:700 13.5px ${FONT};color:#e4e4ec}.mre:hover{background:#f4f4f8;color:#0b0b13}
      .gr.ud2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}@media (max-width:1100px){.gr.ud2{grid-template-columns:1fr}}
      .up3{position:relative;overflow:hidden;display:grid;grid-template-columns:118px minmax(0,1fr);gap:22px;padding:18px;border-radius:26px;cursor:pointer;color:#ececf3;background:#10101a;border:1px solid rgba(255,255,255,.09);box-shadow:0 20px 50px rgba(0,0,0,.4);transition:transform .6s cubic-bezier(.34,1.3,.64,1),border-color .4s;min-height:190px;animation:up .5s calc(var(--i,0)*30ms) cubic-bezier(.16,1,.3,1) backwards}.up3:hover{transform:translateY(-6px);border-color:rgba(255,255,255,.24)}
      .up3 .acv{width:118px;border-radius:16px;align-self:start}.up3 .ub{display:flex;flex-direction:column;gap:9px;min-width:0}
      .up3 .uk{display:flex;align-items:center;gap:8px;font:700 11px ${FONT};letter-spacing:.2em;color:#b6b8c8}.up3 .uk .dt{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff}
      .up3 .ut3{font:700 21px/1.2 ${FONT};letter-spacing:-.4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.up3 .uf{margin-top:auto;display:flex;justify-content:space-between;align-items:center}.up3 .uf small{color:#8e90a0;font-size:12px}
      .ur{min-width:0}
      .ds{font:500 12.5px/1.45 ${FONT};color:#8e90a0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.acv img{width:100%;height:100%;object-fit:cover;display:block}
      @keyframes ssin{from{opacity:0;transform:translateY(-16px) scale(.96);filter:blur(8px)}}@keyframes ssp{to{background-position:-200% 0}}@keyframes ssr{to{transform:rotate(360deg)}}.ssb{order:-1;display:flex;justify-content:center;margin:6px 0 24px;animation:ssin .9s cubic-bezier(.16,1,.3,1) backwards}.ssl{position:relative;display:flex;align-items:center;gap:14px;width:100%;height:56px;padding:0 14px 0 22px;border-radius:99px;background:linear-gradient(180deg,rgba(32,32,46,.82),rgba(14,14,22,.8));border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(26px);box-shadow:0 22px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);color:#8e90a4;cursor:text;transition:width .7s cubic-bezier(.16,1,.3,1),border-color .4s,box-shadow .5s,transform .6s cubic-bezier(.16,1,.3,1),color .3s}.ssl:before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);background-size:200% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .5s;pointer-events:none}.ssl:focus-within:before,.ssl.ld:before{opacity:1;animation:ssp 2.4s linear infinite}.ssl:focus-within{border-color:rgba(255,255,255,.28);box-shadow:0 28px 74px rgba(0,0,0,.62),0 0 70px rgba(255,255,255,.07);transform:translateY(-2px);color:#fff}.ssl svg{flex:none;transition:transform .6s cubic-bezier(.16,1,.3,1)}.ssl:focus-within svg{transform:scale(1.14) rotate(-8deg)}.ssl.ld svg{animation:ssr .9s linear infinite}.ssl input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:500 17px "Segoe UI",system-ui;letter-spacing:.01em}.ssl input::placeholder{color:#76788c;transition:opacity .3s}.ssl:focus-within input::placeholder{opacity:.45}.ssl kbd{flex:none;margin:0 2px 0 auto;font:700 11px "Segoe UI",system-ui;color:#8e90a4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:3px 9px;background:rgba(255,255,255,.05);transition:opacity .3s}.ssl:focus-within kbd,.ssl.has kbd{display:none}.ssl button{all:unset;cursor:pointer;position:absolute;right:14px;top:13px;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font:600 17px/1 "Segoe UI",system-ui;opacity:0;transform:scale(.4) rotate(-120deg);pointer-events:none;transition:opacity .3s,transform .5s cubic-bezier(.16,1,.3,1),background .25s}.bar:not(.ss1) .ssb{display:none}.bar.ss1{grid-template-columns:auto minmax(0,1fr)!important}.bar.ss1>span:first-child{display:none}.bar.ss1 .tb,.bar.ss1 .tbw{justify-self:start!important}.bar.ss1 .ssb{order:0;margin:0!important;max-width:none!important;padding:0!important;width:100%;justify-self:stretch!important}.bar.ss1 .ssl{height:52px}.bar.ss1{top:52px!important}.azb{top:116px!important}.w{-webkit-mask-image:linear-gradient(transparent 0,transparent 16px,#000 50px)}.bar.ss1{margin-top:58px!important;max-width:1184px;width:calc(100% - 56px);padding:0!important;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box}.ssl.has button{opacity:1;transform:none;pointer-events:auto}.ssl button:hover{background:rgba(255,255,255,.26);transform:rotate(90deg) scale(1.05)}.hd .sr{display:none!important}.sk{aspect-ratio:3/4.2;border-radius:22px;background:linear-gradient(110deg,rgba(255,255,255,.04) 30%,rgba(255,255,255,.1) 50%,rgba(255,255,255,.04) 70%);background-size:200% 100%;animation:swp 1.4s linear infinite}`;
    const sh = mount(css, '<div class="au"><i></i><i></i><i></i></div><div class="bar hb fg ss1"><span></span><div class="tbw hubtb" id="tb"><span class="ac"></span>' + TABS.map((t, j) => '<button style="--j:' + j + ';--c1:' + TC[t[0]][0] + ';--c2:' + TC[t[0]][1] + ';--rgb:' + TC[t[0]][2] + '" data-k="' + t[0] + '">' + TI(t[0]) + '<span>' + t[1] + '</span></button>').join('') + '</div><div class="ssb" id="ssb"><label class="ssl"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="sq" placeholder="Buscar" spellcheck="false" autocomplete="off"><kbd>/</kbd><button id="sx" type="button" aria-label="Borrar">×</button></label></div></div><div class="ct"><div class="hd"><div><h2 id="ti"></h2><p id="ts"></p></div><label class="sr">' + SRCH + '<input id="q" placeholder="Buscar en la lista…" spellcheck="false" autocomplete="off"></label></div><div id="er"></div><div id="hr"></div><div class="gr" id="gr"></div><div class="pg" id="pg"></div></div><button class="tp" id="tp" aria-label="Subir"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>');
    const $ = (s) => sh.querySelector(s), gr = $('#gr');
    offAll(); const ST = window.__fgST || (window.__fgST = {}); TABS.forEach((t) => { if (!ST[t[0]]) ST[t[0]] = { pages: {}, cur: 1, total: 0, busy: 0, err: '' }; }); ST.search = { pages: {}, cur: 1, total: 0, busy: 0, err: '', q: '' };
    let cur = window.__fgCur && window.__fgCur !== 'search' ? window.__fgCur : 'all', tk = 0; const first = !window.__fgCur;
    const hashK = (/wt=(\w+)/.exec(location.hash) || [])[1];
    const dt = document.title; if (first) if (/popular|pop repacks/i.test(dt) && !document.querySelector('body.single')) cur = 'pop'; else if (/^all my repacks/i.test(dt)) cur = 'all'; else if (/^updates list/i.test(dt)) cur = 'upd'; else if (/^upcoming repacks/i.test(dt)) cur = 'up'; else if (/^\/popular-repacks/.test(P)) cur = 'pop'; else if (/^\/(upcoming-repacks|category\/upcoming)/.test(P)) cur = 'up'; else if (/^\/all-my-repacks/.test(P)) cur = 'all'; else if (/^\/updates-list/.test(P)) cur = 'upd'; else if (TABS.some((t) => t[0] === hashK)) cur = hashK; else if (/^\/page\/\d+/.test(P)) cur = 'new';
    if (cur === 'up' || !TABS.some((t) => t[0] === cur) && cur !== 'search') cur = 'new';
    const pn = +((/\/page\/(\d+)/.exec(P) || [0, 1])[1]); if (first && cur === 'new' && pn > 1) ST.new.cur = pn;
    const moveAc = () => { const b = sh.querySelector('#tb button.on'), a = sh.querySelector('#tb .ac'); if (b && a) { a.style.left = b.offsetLeft + 'px'; a.style.width = b.offsetWidth + 'px'; const i = TABS.findIndex((t) => t[0] === b.dataset.k); a.style.setProperty('--ti', i); a.style.setProperty('--gc', 'rgba(' + TC[b.dataset.k][2] + ',.55)'); } };
    on(window, 'resize', moveAc);
    const title = () => cur === 'search' ? 'Resultados para «' + ST.search.q + '»' : TABS.find((t) => t[0] === cur)[1];
    const draw = () => {
      const st = ST[cur], L = (st.pages[st.cur] || []).filter((x) => !isAd(x)); $('#bg') && 0; scan(st.pages[st.cur]); window.__fgDraw = () => { try { draw(); } catch (e) {} };
      $('.ct').classList.toggle('ss1', cur === 'new' || cur === 'search');
      setTitle($('#ti'), title()); const pages = st.total || (st.pages[st.cur] ? st.cur : 1);
      countTo($('#ts'), L.length, (cur === 'up' ? ' próximos lanzamientos' : ' repacks') + (pages > 1 ? ' · página ' + st.cur + ' de ' + pages : ''));
      $('#er').innerHTML = st.err ? '<div class="er">' + esc(st.err) + '</div>' : '';
      if (!st.pages[st.cur]) { gr.className = 'gr cg'; gr.innerHTML = st.err ? '' : Array.from({ length: 12 }, () => '<div class="sk"></div>').join(''); $('#pg').innerHTML = ''; return; }
      gr.onclick = null;
      if (cur === 'all') {
        const hr0 = $('#hr'); hr0.innerHTML = ''; gr.className = 'gr az2'; $('#pg').innerHTML = '';
        const ch = (t) => (t.replace(/^[^A-Za-z0-9]+/, '')[0] || '#').toUpperCase();
        let by = {}, keys = [], idx = [];
        const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        const rebuild = () => { by = {}; L.forEach((x) => { const c = ch(x.title), k = /[A-Z]/.test(c) ? c : '#'; (by[k] = by[k] || []).push(x); }); keys = Object.keys(by).sort((a, b) => a === '#' ? -1 : b === '#' ? 1 : a < b ? -1 : 1); keys.forEach((k) => by[k].sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }))); idx = L.map((x) => ({ x, n: norm(x.title) })); };
        rebuild();
        const AZ = window.__fgAZ || (window.__fgAZ = { l: keys[0] }); if (!by[AZ.l]) AZ.l = keys[0];
        let nShow = 60, qv = '';
        const rowA = (x, i) => '<a class="ar2" style="--i:' + Math.min(i, 14) + '" data-h="' + esc(x.href) + '"><span class="an">' + String(i + 1).padStart(3, '0') + '</span><span class="acv"><b>' + esc(ch(x.title)) + '</b></span><span class="ab2"><b class="at">' + esc(x.title) + '</b><span class="cp">' + (x.ver ? '<span class="v">' + esc(x.ver) + '</span>' : '') + (x.hv ? '<span>⚠ HV</span>' : '') + '</span></span><span class="ago">Ver juego <i>›</i></span></a>';
        gr.innerHTML = '<div class="azb" id="az"></div><div id="ar"></div>';
        const ar = gr.querySelector('#ar');
        const paint = () => {
          const azb = gr.querySelector('#az'); azb.innerHTML = keys.map((k) => '<button data-l="' + k + '">' + k + '</button>').join(''); if (!azb.dataset.s) { azb.dataset.s = 1; azb.classList.add('ent'); setTimeout(() => azb.classList.remove('ent'), 2200); }
          const ts = $('#ts'); if (ts) cancelAnimationFrame(ts._r), ts.textContent = L.length + ' repacks' + (ST.all.ld ? ' · cargando el resto…' : '');
          const q = norm(qv); let arr;
          if (q) { const ws = q.split(' '); arr = idx.filter((o) => ws.every((w) => o.n.indexOf(w) >= 0)).sort((a, b) => (a.n.indexOf(q) === 0 ? 0 : 1) - (b.n.indexOf(q) === 0 ? 0 : 1) || a.n.length - b.n.length).map((o) => o.x); } else arr = by[AZ.l] || [];
          gr.querySelectorAll('#az button').forEach((b) => b.classList.toggle('on', !q && b.dataset.l === AZ.l));
          ar.innerHTML = arr.length ? arr.slice(0, nShow).map(rowA).join('') + (arr.length > nShow ? '<button class="mre" id="mre">Mostrar más (' + (arr.length - nShow) + ')</button>' : '') : '<div class="em">Nada con «' + esc(qv) + '»' + (ST.all.ld ? ' (todavía estoy cargando el catálogo)' : '') + '. Apretá Enter para buscar en todo el sitio.</div>';
          const byH = new Map(arr.map((x) => [x.href, x])); lazyEnrich(ar.querySelectorAll('.ar2'), (el) => byH.get(el.dataset.h), fillCard);
        };
        window.__fgAllRef = () => { if (cur === 'all' && gr.isConnected && gr.classList.contains('az2')) { rebuild(); if (!by[AZ.l]) AZ.l = keys[0]; paint(); } };
        let tmr = 0; $('#q').oninput = (e) => { const v = e.target.value; clearTimeout(tmr); tmr = setTimeout(() => { qv = v; nShow = 60; paint(); }, 90); };
        gr.onclick = (e) => {
          const b = e.target.closest && e.target.closest('#az button'); if (b) { AZ.l = b.dataset.l; nShow = 60; qv = ''; $('#q').value = ''; paint(); return; }
          if (e.target.closest && e.target.closest('#mre')) { nShow += 120; paint(); return; }
          const c = e.target.closest && e.target.closest('.ar2[data-h]'); if (!c) return; e.preventDefault(); ripple(c, e); openPage(sh, c.dataset.h);
        };
        gr.onpointerover = (e) => { const c = e.target.closest && e.target.closest('.ar2[data-h]'); if (c) prefetch(c.dataset.h); };
        paint();
        return;
      }
      $('#q').oninput = null;
      const UI = window.__fgUI || (window.__fgUI = { f: 'all', v: 'g' });
      const hr = $('#hr'), isN = cur === 'new' && st.cur === 1 && L.length > 3, HL = isN ? L.slice(0, 6).filter((x) => x.img).slice(0, 4) : [], hx = HL[0] || null;
      const heroH = (x) => '<a class="hero" data-g="' + esc(x.href) + '"><span class="bk' + (x.bg ? '' : ' fb') + '" style="background-image:url(' + esc(x.bg || x.img) + ')"></span><span class="ar" style="background-image:url(' + esc(x.img) + ')"></span><span class="cvr"><img src="' + esc(x.img) + '" alt=""></span><span class="tx"><small style="--q:0">AGREGADOS RECIENTEMENTE</small><h3 style="--q:1">' + esc(x.title) + '</h3><span class="mi" style="--q:2">' + (x.rep ? '<span>💾 ' + esc(x.rep) + '</span>' : '') + (x.hv ? '<span class="hvt">⚠ HV · Hipervisor</span>' : '') + (x.ver ? '<span>' + esc(x.ver) + '</span>' : '') + (x.lang ? '<span>🌐 ' + esc(x.lang.slice(0, 30)) + '</span>' : '') + '</span><span class="cta" data-h="' + esc(x.href) + '" style="--q:3">Ver juego ›</span></span></a>';
      clearInterval(window.__fgHT);
      if (isN) {
        let hi = 0;
        const dateN = (x) => { const t = Date.parse(x.date); return t ? Math.floor((Date.now() - t) / 864e5) : 99; };
        const nHoy = L.filter((x) => dateN(x) <= 0).length, nSem = L.filter((x) => dateN(x) < 7).length;
        const stat = nHoy > 0 ? ['NUEVOS HOY', '+' + nHoy, 'repacks'] : ['ESTA SEMANA', '+' + nSem, 'repacks'];
        hr.innerHTML = '<div class="hz' + (hx ? '' : ' nh') + '">' + (hx ? '<div class="hm" id="hm">' + heroH(hx) + (HL.length > 1 ? '<div class="dts">' + HL.map((x, i) => '<button data-i="' + i + '" class="' + (i ? '' : 'on') + '"></button>').join('') + '</div>' : '') + '</div>' : '') + '<aside class="sd"><div class="sdt"><div class="sdc"><small>' + stat[0] + '</small><b>' + stat[1] + '</b><span>' + stat[2] + '</span></div><div class="sdc"><small>CATÁLOGO</small><b>' + (st.total || '') + '</b><span>páginas</span></div></div><div class="sdp"><small>POPULARES</small><div id="p3"><i></i><i></i><i></i></div></div></aside></div><div class="ctl" id="ctl"><button data-f="all">Todos</button><button data-f="hv">Sin HV</button><button data-f="sm">&lt; 10 GB</button><span class="sp"></span><button data-v="g">▦ Grilla</button><button data-v="l">☰ Lista</button></div>';
        HL.forEach((x) => { if (x.bg === undefined) { x.bg = ''; getDoc(x.href).then((d) => { if (!d) return; const root = d.querySelector('.entry-content') || d; let u = ''; for (const im of root.querySelectorAll('img')) { const an = im.closest('a'), h = an && an.getAttribute('href'); const cand = h && /\.(jpe?g|png|webp)(\?|$)/i.test(h) ? abs(h, x.href) : abs(im.getAttribute('src') || '', x.href); if (cand && cand !== x.img && im.getAttribute('src') !== (x.img || '').replace(/^.*\//, '') && !/emoji|logo|avatar|gravatar|\.gif/i.test(cand)) { u = cand; break; } } if (!u) return; const pre = new Image(); pre.onload = () => { x.bg = u; const bk = hr.querySelector('.hero[data-g="' + x.href.replace(/"/g, '\\"') + '"] .bk'); if (bk) { bk.classList.remove('fb'); bk.style.backgroundImage = 'url(' + u + ')'; } }; pre.src = u; }).catch(() => {}); } });
        const showH = (i) => { hi = i; const hm = hr.querySelector('#hm'), old = hm.querySelector('.hero'); if (!old) return; old.style.transition = 'opacity .35s'; old.style.opacity = '0'; setTimeout(() => { const t = document.createElement('div'); t.innerHTML = heroH(HL[i]); const nh = t.firstChild; nh.style.animation = 'none'; nh.style.opacity = '0'; old.replaceWith(nh); requestAnimationFrame(() => { nh.style.transition = 'opacity .5s'; nh.style.opacity = '1'; }); hm.querySelectorAll('.dts button').forEach((b, k) => b.classList.toggle('on', k === i)); }, 330); };
        const dt = hr.querySelector('.dts'); if (dt) dt.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); showH(+b.dataset.i); clearInterval(window.__fgHT); };
        if (HL.length > 1) window.__fgHT = setInterval(() => { if (!hr.isConnected || document.hidden) return; if (!hr.querySelector('#hm')) { clearInterval(window.__fgHT); return; } showH((hi + 1) % HL.length); }, 8000);
        hr.onclick = (e) => { const b = e.target.closest('.dts'); if (b) return; const t = e.target.closest('[data-h]'); if (!t) return; e.preventDefault(); openPage(sh, t.dataset.h); };
        hr.onpointerover = (e) => { const t = e.target.closest && e.target.closest('[data-h]'); if (t) prefetch(t.dataset.h); };
        const fillTop = () => { const P = ST.pop && ST.pop.pages[1]; const e = hr.querySelector('#p3'); if (!e || !P) return; e.innerHTML = P.filter((x) => !isAd(x)).slice(0, 3).map((x, i) => '<a class="p3" data-h="' + esc(x.href) + '"><b class="m' + (i + 1) + '">' + (i + 1) + '</b><span>' + esc(x.title) + '</span></a>').join(''); };
        if (ST.pop && ST.pop.pages[1]) fillTop(); else load('pop', 1).then(fillTop).catch(() => {});
      } else hr.innerHTML = cur === 'new' && st.cur > 1 ? '<div class="ctl" id="ctl"><button data-f="all">Todos</button><button data-f="hv">Sin HV</button><button data-f="sm">&lt; 10 GB</button><span class="sp"></span><button data-v="g">▦ Grilla</button><button data-v="l">☰ Lista</button></div>' : '';
      const LL = hx ? L.filter((x) => x !== hx) : L;
      if (cur === 'up') { gr.className = 'gr up'; gr.innerHTML = L.map((x, i) => '<div class="ut" style="--i:' + Math.min(i, 30) + ';--h:' + hueOf(x.title) + '"><span class="ui"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg></span><span class="ux"><b>' + esc(x.title) + '</b><span class="uf"><em></em>PRÓXIMAMENTE' + (x.ver ? ' · ' + esc(x.ver) : '') + '</span></span><span class="un">' + String(i + 1).padStart(2, '0') + '</span></div>').join(''); }
      else if (cur === 'upd') { gr.className = 'gr ud2'; gr.innerHTML = L.map((x, i) => '<div class="ur" style="--i:' + Math.min(i, 20) + '"><a class="up3" data-t="1" data-n="' + i + '"><span class="acv"><b>' + esc((x.title.replace(/^[^A-Za-z0-9]+/, '')[0] || '#').toUpperCase()) + '</b></span><span class="ub"><span class="uk"><i class="dt"></i>ACTUALIZADO</span><b class="ut3">' + esc(x.title) + '</b><span class="cp">' + (x.ver ? '<span class="v">' + esc(x.ver) + '</span>' : '') + '</span><span class="uf"><small>' + (x.ls.length ? x.ls.length + (x.ls.length === 1 ? ' enlace' : ' enlaces') : 'sin enlaces') + '</small><span class="ago">Ver enlaces <i>›</i></span></span></span></a><div class="sb">' + x.ls.map((l) => '<a href="' + esc(l.h) + '">' + esc(l.t.slice(0, 40)) + '</a>').join('') + '</div></div>').join(''); lazyEnrich(gr.querySelectorAll('.up3'), (el) => L[+el.dataset.n], fillCard); }
      else if (cur === 'all') { gr.className = 'gr lr'; gr.innerHTML = L.map((x, i) => '<a class="rw" style="--i:' + Math.min(i, 20) + '" data-h="' + esc(x.href) + '"><span class="tl" style="--h:' + hueOf(x.title) + '">' + esc((x.title.replace(/^[^A-Za-z0-9]+/, '')[0] || '?').toUpperCase()) + '</span><b>' + esc(x.title) + '</b>' + (x.hv ? '<span class="hvt">⚠ HV</span>' : '') + (x.ver ? '<i>' + esc(x.ver) + '</i>' : '') + '</a>').join(''); }
      else if (cur === 'new') {
        LL.forEach((x, i) => { x.nw = st.cur === 1 && i < 5; });
        const sz = (x) => { const m = /([\d.,]+)\s*(GB|MB)/i.exec(x.rep || ''); if (!m) return 0; const v = parseFloat(m[1].replace(',', '.')); return /MB/i.test(m[2]) ? v / 1024 : v; };
        const dn = (x) => { const t = Date.parse(x.date); return t ? Math.floor((Date.now() - t) / 864e5) : -1; };
        const grp = (x) => { const n = dn(x); return n < 0 ? '' : n <= 0 ? 'Hoy' : n === 1 ? 'Ayer' : n < 7 ? 'Esta semana' : 'Antes'; };
        const cardH = (x, i) => '<a class="fc" style="--i:' + Math.min(i, 24) + ';--h:' + hueOf(x.title) + '" data-h="' + esc(x.href) + '"><span class="cx">' + (x.hv ? '<span class="hvt">⚠ HV</span>' : '') + (x.nw ? '<span class="nb">NUEVO</span>' : '') + '</span>' + (cur === 'pop' ? '<span class="rk r' + Math.min(i + 1, 4) + '">' + (i + 1) + '</span>' : '') + '<span class="im">' + (x.img ? '<img loading="lazy" src="' + esc(x.img) + '" alt="">' : '<b>' + esc(x.title.charAt(0)) + '</b>') + '</span><span class="go">Ver repack →</span><span class="nm"><b>' + esc(x.title) + '</b><span class="mi">' + (x.rep ? '<span>💾 ' + esc(x.rep) + '</span>' : '') + (x.ver ? '<span>' + esc(x.ver) + '</span>' : '') + (x.date ? '<span>' + esc(rel(x.date)) + '</span>' : '') + '</span></span></a>';
        const rowH2 = (x, i) => '<a class="rw" style="--i:' + Math.min(i, 20) + '" data-h="' + esc(x.href) + '"><span class="tl" style="--h:' + hueOf(x.title) + '">' + esc((x.title.replace(/^[^A-Za-z0-9]+/, '')[0] || '?').toUpperCase()) + '</span><b>' + esc(x.title) + '</b>' + (x.hv ? '<span class="hvt">⚠ HV</span>' : '') + (x.rep ? '<i>' + esc(x.rep) + '</i>' : '') + (x.date ? '<i>' + esc(rel(x.date)) + '</i>' : '') + '</a>';
        const renderNew = () => {
          const ctl = hr.querySelector('#ctl'); if (ctl) ctl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.f ? b.dataset.f === UI.f : b.dataset.v === UI.v));
          let M = LL.filter((x) => UI.f === 'hv' ? !x.hv : UI.f === 'sm' ? (sz(x) > 0 && sz(x) < 10) : true);
          gr.className = 'gr ' + (UI.v === 'l' ? 'lr' : 'cg');
          if (!M.length) { gr.innerHTML = '<div class="em">Ningún repack de esta página cumple el filtro.</div>'; return; }
          let h = '', last = null; M.forEach((x, i) => { const g = grp(x); if (g && g !== last) { h += '<div class="dh"><b>' + g + '</b><i></i></div>'; last = g; } h += UI.v === 'l' ? rowH2(x, i) : cardH(x, i); });
          gr.innerHTML = h;
        };
        renderNew();
        const ctl = hr.querySelector('#ctl');
        if (ctl) ctl.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) UI.f = b.dataset.f; if (b.dataset.v) UI.v = b.dataset.v; renderNew(); post(); };
      }
      else {
        gr.className = 'gr cg';
        gr.innerHTML = LL.length ? LL.map((x, i) => '<a class="fc" style="--i:' + Math.min(i, 24) + ';--h:' + hueOf(x.title) + '" data-h="' + esc(x.href) + '"><span class="cx">' + (x.hv ? '<span class="hvt">⚠ HV</span>' : '') + (cur === 'new' && st.cur === 1 && i < 5 ? '<span class="nb">NUEVO</span>' : '') + '</span>' + (cur === 'pop' ? '<span class="rk r' + Math.min(i + 1, 4) + '">' + (i + 1) + '</span>' : '') + '<span class="im">' + (x.img ? '<img loading="lazy" src="' + esc(x.img) + '" alt="">' : '<b>' + esc(x.title.charAt(0)) + '</b>') + '</span><span class="go">Ver repack →</span><span class="nm"><b>' + esc(x.title) + '</b><span class="mi">' + (x.rep ? '<span>💾 ' + esc(x.rep) + '</span>' : '') + (x.ver ? '<span>' + esc(x.ver) + '</span>' : '') + (x.date ? '<span>' + esc(rel(x.date)) + '</span>' : '') + '</span></span></a>').join('') : '<div class="em">No se encontraron repacks</div>';
      }
      const post = () => {
      if (window.IntersectionObserver) { const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { const c = en.target; io.unobserve(c); setTimeout(() => { c.classList.add('in'); setTimeout(() => { c.classList.remove('rv', 'in'); c.classList.add('done'); }, 1100); }, 60); } }), { threshold: .08 }); gr.querySelectorAll('.fc').forEach((c) => { if (c.getBoundingClientRect().top > innerHeight - 40) { c.classList.add('rv'); io.observe(c); } else setTimeout(() => c.classList.add('done'), 1500); }); }
      gr.querySelectorAll('.fc .im img').forEach((im) => { const ok = () => im.classList.add('ld'); if (im.complete && im.naturalWidth) ok(); else { im.addEventListener('load', ok); im.addEventListener('error', ok); } }); setTimeout(() => gr.querySelectorAll('.fc .im img').forEach((im) => im.classList.add('ld')), 3000);
      gr.querySelectorAll('.fc,.rw,.up3').forEach((c) => {
        c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--ry', ((x - .5) * 12).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(1) + 'deg'); c.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); c.style.setProperty('--my', (y * 100).toFixed(0) + '%'); });
        c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
        c.addEventListener('click', (e) => { e.preventDefault(); if (c.dataset.t) { c.parentNode.classList.toggle('open'); return; } ripple(c, e); openPage(sh, c.dataset.h); }); c.addEventListener('pointerenter', () => prefetch(c.dataset.h));
      });
      const need = [...gr.querySelectorAll('.fc')].filter((c) => c.dataset.h && c.querySelector('.im b')); let ni = 0;
      const runC = async () => { while (ni < need.length) { const c = need[ni++]; try { const d = await getDoc(c.dataset.h); if (!d || !c.isConnected) continue; const u = imgOf(d.querySelector('.entry-content') || d, c.dataset.h); if (!u) continue; const im = c.querySelector('.im'); im.innerHTML = '<img src="' + esc(u) + '" alt="">'; const i2 = im.querySelector('img'); i2.onload = () => i2.classList.add('ld'); setTimeout(() => i2.classList.add('ld'), 2500); } catch (e) {} } };
      runC(); runC(); runC();
      };
      post();
      const pgs = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - st.cur) <= 2) pgs.push(i); const out = []; pgs.forEach((n, i) => { if (i && n - pgs[i - 1] > 1) out.push('<span>…</span>'); out.push('<button data-p="' + n + '" class="' + (n === st.cur ? 'on' : '') + '">' + n + '</button>'); });
      $('#pg').innerHTML = pages > 1 ? '<button data-p="' + (st.cur - 1) + '"' + (st.cur < 2 ? ' disabled' : '') + '>‹</button>' + out.join('') + '<button data-p="' + (st.cur + 1) + '"' + (st.cur >= pages ? ' disabled' : '') + '>›</button>' : '';
      $('#pg').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => goPage(+b.dataset.p))); fx(sh);
    };
    const ADON = !!window.__wtAdult;
    const KW_T = /(hentai|porn|\bsex|erotic|nsfw|milf|\blust\b|nude|naked|waifu|futanari|succubus|\bfap|bdsm|femboy|lewd|18\+|\badult\b)/i, KW_G = /(adult|hentai|erotic|18\+|nsfw|sexual|porn|nudity|lewd|ecchi|eroge)/i, KW_D = /(hentai|erotic|porn|nsfw|18\+|lewd|sex scenes?|nudity|adult (game|content)|explicit sex)/i;
    let AC = {}; try { AC = JSON.parse(localStorage.getItem('wt_fg_adult_v1') || '{}') || {}; } catch (e) {}
    const isAd = (x) => { if (ADON || !x) return false; const v = AC[x.href]; if (v !== undefined) return !!v; return KW_T.test(x.title || '') || KW_G.test(x.gen || ''); };
    let scanBusy = 0;
    const scan = (arr) => {
      if (ADON || scanBusy) return; const q = (arr || []).filter((x) => x && x.href && AC[x.href] === undefined && !KW_T.test(x.title || '')).slice(0, 60); if (!q.length) return; scanBusy = 1; let fresh = 0, i = 0;
      const wk = async () => { while (i < q.length) { const x = q[i++]; try { const d = await fetchDoc(x.href); if (!d) continue; const ar = d.querySelector('article') || d.body, tx = T(ar), gen = rx(tx, /Genres\/Tags:\s*(.{1,120}?)(?=\s*(?:Companies|Languages|Original|Repack|Download|Screenshots|$))/i), tg = [...d.querySelectorAll('a[rel~=tag], .tags-links a, .cat-links a')].map((a) => T(a)).join(' '), hit = KW_G.test(gen + ' ' + tg) || KW_D.test(tx.slice(0, 8000)); AC[x.href] = hit ? 1 : 0; if (hit) fresh++; } catch (e) {} } };
      Promise.all([wk(), wk(), wk()]).then(() => { scanBusy = 0; try { localStorage.setItem('wt_fg_adult_v1', JSON.stringify(AC)); } catch (e) {} if (fresh && window.__fgDraw) window.__fgDraw(); });
    };
    const PER = 60;
    const crawlAll = (u, doc, items, st, live) => {
      const tp = Math.min(totalOf(doc), 400), seen = new Set(items.map((x) => x.href));
      const fin = () => { if (live) st.ld = 0; else st.full = items; try { localStorage.setItem('wt_fg_all_v1', JSON.stringify({ t: Date.now(), items })); } catch (e) {} if (window.__fgAllRef) window.__fgAllRef(); };
      if (tp <= 1) { fin(); return; } if (live) st.ld = 1;
      let nx = 2, dn = 0; const worker = async () => { while (nx <= tp) { const pg = nx++; try { const u2 = u + (u.indexOf('?') < 0 ? '?' : '&') + 'lcp_page0=' + pg, d = await fetchDoc(u2); if (d) readList(d, u2).forEach((x) => { if (!seen.has(x.href)) { seen.add(x.href); items.push(x); } }); } catch (e) {} dn++; if (live && dn % 6 === 0 && window.__fgAllRef) window.__fgAllRef(); } };
      Promise.all(Array.from({ length: 6 }, worker)).then(fin);
    };
    const load = async (k, n) => {
      const st = ST[k]; if (st.pages[n] || st.busy) return; st.busy = 1; st.err = '';
      try {
        if (k === 'up' || k === 'all' || k === 'upd') {
          if (!st.full) {
            await navInit(); let items = [];
            if (k === 'up') {
              let a = null; if (HOME) a = [...HOME.querySelectorAll('article .entry-title a, article h1 a, article h2 a')].find((x) => /upcoming/i.test(T(x)));
              if (a) { const ar = a.closest('article'); items = readUp(ar, O + '/'); if (items.length < 3) { const d = await fetchDoc(abs(a.getAttribute('href'), O + '/')); if (d) items = readUp(d, O + '/'); } }
              if (items.length < 3) { const d = await fetchDoc(O + '/upcoming-repacks/'); if (d) items = readUp(d, O + '/'); }
            } else { if (k === 'all') { try { const c = JSON.parse(localStorage.getItem('wt_fg_all_v1') || 'null'); if (c && Array.isArray(c.items) && c.items.length > 50) { items = c.items; if (Date.now() - c.t > 864e5) { const u0 = urlFor(k, 1, ''); fetchDoc(u0).then((d0) => { if (d0) { const i0 = readList(d0, u0); if (i0.length) crawlAll(u0, d0, i0, st, 0); } }); } } } catch (e) {} }
              if (!items.length) { const u = urlFor(k, 1, ''), doc = await fetchDoc(u); if (doc) items = k === 'upd' ? readUpd(doc, u) : readList(doc, u); if (k === 'upd' && !items.length && doc) items = readList(doc, u);
              if (k === 'all' && doc && items.length) crawlAll(u, doc, items, st, 1);
                        } }
            st.full = items;
            if (!items.length && k === 'up') { st.err = 'No se encontró la lista de próximos repacks'; return; }
          }
          const f = st.full; if (k === 'all' || k === 'up') { st.total = 1; st.pages[1] = f; return; } st.total = Math.max(1, Math.ceil(f.length / PER)); const sl = f.slice((n - 1) * PER, n * PER);
          if (!sl.length) { st.err = f.length ? 'Esa página no existe' : 'No se pudo leer esta sección'; return; } st.pages[n] = sl; return;
        }
        const u = urlFor(k, n, st.q), doc = await fetchDoc(u);
        if (!doc) { st.total = Math.max(1, n - 1); st.err = 'Esa página no existe'; return; }
        let items = k === 'pop' ? readPopular(doc, u) : readArticles(doc, u);
        if (!items.length && k !== 'pop') items = readPopular(doc, u);
        if (!items.length) { st.total = Math.max(1, n - 1); st.err = n > 1 ? 'No hay más páginas' : 'No se pudo leer los repacks de esta página'; return; }
        const t = totalOf(doc); if (t > st.total) st.total = t; st.pages[n] = items;
      } catch (e) { st.err = 'No se pudo cargar: ' + String(e.message || e).slice(0, 100); } finally { st.busy = 0; }
    };
    const goPage = async (n) => {
      const st = ST[cur]; if (n < 1 || n === st.cur && st.pages[n]) return; const fw = n > st.cur, my = ++tk, k = cur;
      swapGrid(gr, fw, () => {}, null);
      await Promise.all([load(k, n), new Promise((r) => setTimeout(r, 330))]);
      if (my !== tk || k !== cur) return; if (st.pages[n]) st.cur = n; gr.classList.add('ent'); draw(); sh.querySelector('.w').scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => gr.classList.remove('ent'), 1300);
    };
    const setTab = async (k, anim) => {
      const old = TABS.findIndex((t) => t[0] === cur), nw = TABS.findIndex((t) => t[0] === k), fw = nw > old; cur = k; window.__fgCur = k; const my = ++tk;
      sh.querySelectorAll('#tb button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); moveAc();
      if (anim) { swapGrid(gr, fw, () => {}, null); await new Promise((r) => setTimeout(r, 330)); }
      draw(); await load(k, ST[k].cur); if (my !== tk) return; gr.classList.add('ent'); draw(); setTimeout(() => gr.classList.remove('ent'), 1300);
    };
    sh.querySelectorAll('#tb button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.k !== cur) setTab(b.dataset.k, 1); }));
    const runSearch = async (v) => { ST.search = { pages: {}, cur: 1, total: 0, busy: 0, err: '', q: v }; sh.querySelectorAll('#tb button').forEach((b) => b.classList.remove('on')); cur = 'search'; const my = ++tk; swapGrid(gr, true, () => {}, null); await new Promise((r) => setTimeout(r, 330)); draw(); await load('search', 1); if (my !== tk) return; gr.classList.add('ent'); draw(); setTimeout(() => gr.classList.remove('ent'), 1300);  };
    $('#q').addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; const v = $('#q').value.trim(); if (v) runSearch(v); });
    { const ssl = $('.ssl'), sq = $('#sq'); let sT = 0;
      const go = async (v) => { v = v.trim(); if (cur === 'all') { const lq = $('#q'); lq.value = v; if (lq.oninput) lq.oninput({ target: lq }); return; } if (v.length < 2) { if (cur === 'search') setTab('new', 1); return; } ssl.classList.add('ld'); await runSearch(v); ssl.classList.remove('ld'); };
      sq.oninput = (e) => { const v = e.target.value; ssl.classList.toggle('has', !!v); clearTimeout(sT); sT = setTimeout(() => go(v), 420); };
      sq.onkeydown = (e) => { if (e.key === 'Enter') { clearTimeout(sT); go(sq.value); } else if (e.key === 'Escape') { sq.value = ''; ssl.classList.remove('has'); go(''); sq.blur(); } };
      $('#sx').onclick = () => { sq.value = ''; ssl.classList.remove('has'); go(''); sq.focus(); };
      sh.querySelectorAll('#tb button').forEach((b) => b.addEventListener('click', () => { sq.value = ''; ssl.classList.remove('has', 'ld'); })); }
    { const w = sh.querySelector('.w'), tp = $('#tp'); if (w && tp) { w.addEventListener('scroll', () => tp.classList.toggle('on', w.scrollTop > 500), { passive: true }); tp.addEventListener('click', () => w.scrollTo({ top: 0, behavior: 'smooth' })); } }
    on(window, 'keydown', (e) => { if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && sh.activeElement !== $('#q') && cur !== 'search') { const st = ST[cur], pgs = st.total || 1, n = st.cur + (e.key === 'ArrowRight' ? 1 : -1); if (n >= 1 && n <= pgs) goPage(n); } });
    on(window, 'keydown', (e) => { if (e.key === '/' && sh.activeElement !== $('#q') && sh.activeElement !== $('#sq')) { e.preventDefault(); $('#sq').focus(); } });
    { const w = sh.querySelector('.w'), bar = sh.querySelector('.bar'); if (w && bar) w.addEventListener('scroll', () => bar.classList.toggle('sc', w.scrollTop > 12), { passive: true }); }
    hoverPill(sh); const s0 = Q.get('s'); if (s0) { $('#q').value = s0; }
    setTab(cur, 0); setTimeout(moveAc, 60); setTimeout(moveAc, 700);
  };

  // ---------- página de un repack ----------
  const DL = [[/magnet:/i, 'Torrent (magnet)', 'tor'], [/\.torrent(\?|$)/i, 'Archivo .torrent', 'tor'], [/1337x|rutor|tapochek|nyaa|rarbg/i, 'Torrent (web)', 'tor'], [/fuckingfast/i, 'FuckingFast', 'ddl'], [/datanodes/i, 'DataNodes', 'ddl'], [/gofile/i, 'GoFile', 'ddl'], [/buzzheavier/i, 'BuzzHeavier', 'ddl'], [/pixeldrain/i, 'PixelDrain', 'ddl'], [/vikingfile/i, 'VikingFile', 'ddl'], [/multiup/i, 'MultiUp', 'ddl'], [/1fichier/i, '1fichier', 'ddl'], [/mega\.nz/i, 'MEGA', 'ddl'], [/mediafire/i, 'MediaFire', 'ddl'], [/filecrypt/i, 'FileCrypt', 'ddl'], [/filekeeper/i, 'FileKeeper', 'ddl']];
  const game = (doc, base) => {
    BU = base; offAll();
    const ar = doc.querySelector('article'), en = ar && (ar.querySelector('.entry-content') || ar); if (!en) return false;
    const rawT = T(ar.querySelector('.entry-title, h1')) || doc.title.replace(/\s*[–-]\s*FitGirl.*$/i, ''), t = tidy(rawT), tx = textOf(en).replace(/[ \t]+/g, ' ');
    const inf = infoOf(tx.replace(/\n+/g, '  ')); let cover = ''; const og = doc.querySelector('meta[property="og:image"]'); const im0 = en.querySelector('img'); cover = im0 ? imgOf(en, base) : (og ? og.content : '');
    const mag = []; { const sm = new Set(); en.querySelectorAll('a[href]').forEach((a) => { const h = a.getAttribute('href') || ''; if (!/^magnet:/i.test(h) && !/\.torrent(\?|$)/i.test(h)) return; const hh = /^magnet:/i.test(h) ? h : abs(h); if (sm.has(hh)) return; sm.add(hh); mag.push({ h: hh, lb: /^magnet:/i.test(h) ? 'Magnet' : 'Archivo .torrent', ctx: (a.closest('li,p') ? T(a.closest('li,p')) : '').slice(0, 50) }); }); mag.sort((a, b) => (a.lb === 'Magnet' ? 0 : 1) - (b.lb === 'Magnet' ? 0 : 1)); }
    const grp = [];
    en.querySelectorAll('li').forEach((li) => { const a0 = li.querySelector('a[href]'); if (!a0) return; const t0 = T(li).slice(0, 80); const sp = li.querySelector('.su-spoiler'); if (!(sp || /filehoster|torrent|magnet|mirror/i.test(t0) || DL.some((d) => d[0].test(a0.getAttribute('href') || '')))) return; const parts = sp ? [...sp.querySelectorAll('a[href]')].map((a) => ({ t: T(a), h: abs(a.getAttribute('href')) })).filter((x) => x.h) : []; const name = T(a0).replace(/^Filehoster:\s*/i, '') || 'Descarga'; const h = /^magnet:/i.test(a0.getAttribute('href')) ? a0.getAttribute('href') : abs(a0.getAttribute('href')); if (!grp.some((g) => g.h === h)) grp.push({ name, h, parts, tor: /magnet:|\.torrent|torrent/i.test(a0.getAttribute('href') + t0) }); });
    for (let gi = grp.length - 1; gi >= 0; gi--) if (grp[gi].tor && /^magnet:|\.torrent/i.test(grp[gi].h)) grp.splice(gi, 1);
    const dls = [], seen = new Set();
    en.querySelectorAll('a[href]').forEach((a) => { const h = a.getAttribute('href') || ''; const d = DL.find((x) => x[0].test(h)); if (!d || seen.has(h)) return; seen.add(h); const li = a.closest('li, p'), ctx = li ? T(li).slice(0, 60) : ''; dls.push({ h: /^magnet:/i.test(h) ? h : abs(h), lb: d[1], kind: d[2], ctx, tx: T(a) }); });
    dls.sort((a, b) => (a.kind === 'tor' ? 0 : 1) - (b.kind === 'tor' ? 0 : 1) || DL.findIndex((x) => x[1] === a.lb) - DL.findIndex((x) => x[1] === b.lb));
    const hv = t.hv || /hypervisor|\(HV\)/i.test(tx); let hvn = ''; if (hv) { const ps = [...en.querySelectorAll('p,li,div')].map((e) => T(e)).filter((x) => /hypervisor|\bHV\b/i.test(x) && x.length > 25 && x.length < 420); hvn = ps.length ? ps.sort((a, b) => a.length - b.length)[0] : ''; }
    const prim = mag[0] ? { h: mag[0].h, lb: mag[0].lb } : grp[0] ? { h: grp[0].tor || !grp[0].parts.length ? grp[0].h : grp[0].parts[0].h, lb: grp[0].name } : dls[0];
    let feats = []; { const h = [...en.querySelectorAll('h3,h2,strong,b')].find((e) => /repack features/i.test(T(e))); if (h) { let n = h.closest('h3,h2,p') || h; for (let i = 0; i < 4 && n && !feats.length; i++) { n = n.nextElementSibling; if (n && n.matches('ul,ol')) feats = [...n.querySelectorAll('li')].map(T).filter(Boolean).slice(0, 10); } } }
    let desc = ''; { const sp = [...en.querySelectorAll('.su-spoiler-content, .spoiler')].find((e) => T(e).length > 120 && !/repack features/i.test(T(e).slice(0, 60))); if (sp) desc = T(sp).slice(0, 700); }
    const shots = [...en.querySelectorAll('img')].map((i) => abs(i.getAttribute('data-lazy-src') || i.getAttribute('data-src') || i.getAttribute('src') || '')).filter((u, i, a) => u && !/^data:/.test(u) && u !== cover && a.indexOf(u) === i).slice(0, 12);
    const cm = [...doc.querySelectorAll('#comments .comment-body, .comment-list .comment-body')].slice(0, 30).map((c) => ({ a: T(c.querySelector('.fn, .comment-author')), t: T(c.querySelector('.comment-content, p')) })).filter((c) => c.t);
    const ico = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
    const css = `.app{max-width:1320px;margin:0 auto;padding-bottom:70px}.main{display:grid;grid-template-columns:340px minmax(0,1fr);gap:30px;padding:8px 36px 0;align-items:start}@media (max-width:980px){.main{grid-template-columns:1fr}}
      .side{position:sticky;top:84px;display:flex;flex-direction:column;gap:16px;animation:up .8s .1s backwards}.cv{position:relative;border-radius:26px;overflow:hidden;border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 70px rgba(0,0,0,.6);background:#12121c;min-height:260px}.cv img{display:block;width:100%;height:auto;transition:transform 1.2s cubic-bezier(.16,1,.3,1)}.cv:hover img{transform:scale(1.04)}.cv:after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.14),transparent);transform:skewX(-18deg);animation:sh 5s 1.2s infinite}@keyframes sh{0%,60%{left:-60%}100%{left:140%}}
      h1.gt{margin:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font:800 27px/1.15 ${FONT};letter-spacing:-.02em;color:#fff}.chips{display:flex;flex-wrap:wrap;gap:7px}.chips span{font:600 11.5px ${FONT};color:#c9cad6;padding:5px 11px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08)}
      .big{display:flex;align-items:center;justify-content:center;gap:11px;height:56px;border-radius:18px;font:800 16px ${FONT};color:#0b0b13;background:linear-gradient(135deg,#fff,#d7d9e6);text-decoration:none;box-shadow:0 18px 44px rgba(255,255,255,.18);cursor:pointer;transition:transform .45s cubic-bezier(.34,1.28,.64,1),box-shadow .4s;position:relative;overflow:hidden}.big:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 24px 60px rgba(255,255,255,.3)}.big:active{transform:scale(.98)}.big svg{animation:dlb 1.6s ease-in-out infinite}@keyframes dlb{0%,100%{transform:translateY(-1px)}50%{transform:translateY(2px)}}
      .big.off{opacity:.45;pointer-events:none}.st{display:grid;grid-template-columns:1fr 1fr;gap:10px}.st div{padding:13px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}.st small{display:block;font:600 10.5px ${FONT};letter-spacing:.1em;text-transform:uppercase;color:#8e8fa3;margin-bottom:5px}.st b{font:800 17px ${FONT};color:#fff}
      .panel{border-radius:28px;background:linear-gradient(170deg,rgba(26,26,40,.74),rgba(12,12,20,.7));border:1px solid rgba(255,255,255,.09);box-shadow:0 24px 60px rgba(0,0,0,.45);animation:up .8s .2s backwards;overflow:hidden}
      .ptb{display:flex;gap:6px;padding:14px 16px 0;border-bottom:1px solid rgba(255,255,255,.07)}.ptb button{position:relative;height:44px;padding:0 20px;font:700 14px ${FONT};color:#8e8fa3;background:none;border:0;cursor:pointer;transition:color .3s}.ptb button:hover{color:#fff}.ptb button.on{color:#0b0b13}.ptb button:after{content:'';position:absolute;left:14px;right:14px;bottom:-1px;height:3px;border-radius:3px;background:#fff;transform:scaleX(0);transition:transform .45s cubic-bezier(.34,1.28,.64,1)}.ptb button.on:after{transform:scaleX(1)}
      .pn{padding:24px 26px 28px;display:none}.pn.on{display:block;animation:up .5s backwards}.lab{font:800 12px ${FONT};letter-spacing:.14em;text-transform:uppercase;color:#9899ad;margin:0 0 14px}.pn p{margin:0 0 20px;font:500 14.5px/1.65 ${FONT};color:#cfd0de}.pn ul{margin:0 0 22px;padding:0;list-style:none;display:grid;gap:8px}.pn li{position:relative;padding-left:22px;font:500 14px/1.5 ${FONT};color:#cfd0de}.pn li:before{content:'';position:absolute;left:4px;top:9px;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff}
      .gal{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:6px}.gal img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:16px;border:1px solid rgba(255,255,255,.1);transition:transform .6s cubic-bezier(.16,1,.3,1)}.gal img:hover{transform:scale(1.03)}.gal img:first-child:nth-last-child(odd){grid-column:1/-1;aspect-ratio:21/9}
      .dl{display:flex;align-items:center;gap:14px;padding:14px 18px;margin-bottom:10px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#fff;text-decoration:none;cursor:pointer;transition:transform .4s cubic-bezier(.16,1,.3,1),background .3s,border-color .3s}.dl:hover{transform:translateX(6px);background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25)}.dl b{font:700 14.5px ${FONT}}.dl small{flex:1;font:500 12px ${FONT};color:#8e8fa3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dl i{font:800 10px ${FONT};font-style:normal;letter-spacing:.1em;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.1)}
      .pts{display:flex;flex-wrap:wrap;gap:7px;margin:-2px 0 16px 14px}.pts a{font:600 11.5px ${FONT};color:#d6d7e2;padding:6px 11px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);text-decoration:none;transition:all .25s}.pts a:hover{background:#fff;color:#0b0b13;transform:translateY(-2px)}
      .bgc{position:fixed;inset:-8%;z-index:0;background-size:cover;background-position:center;filter:blur(80px) saturate(1.4);opacity:0;transform:scale(1.15);animation:bgi 1.6s .1s cubic-bezier(.16,1,.3,1) forwards;pointer-events:none}@keyframes bgi{to{opacity:.28;transform:scale(1)}}
      .au{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}.au:before{content:'';position:absolute;inset:-30%;background:conic-gradient(from 0deg at 50% 50%,rgba(var(--r1),.07),rgba(var(--r2),.04),rgba(var(--r3),.07),rgba(var(--r1),.07));filter:blur(110px);animation:aspin 60s linear infinite}.au i{position:absolute;width:58vmax;height:58vmax;border-radius:50%;filter:blur(90px);opacity:.13;will-change:transform;animation:aur 26s ease-in-out infinite alternate}.au i:nth-child(1){left:-18vmax;top:-22vmax;background:var(--p1)}.au i:nth-child(2){right:-20vmax;top:6vmax;background:var(--p3);animation-delay:-9s;animation-duration:32s;opacity:.08}.au i:nth-child(3){left:18vmax;bottom:-36vmax;background:var(--p2);animation-delay:-16s;animation-duration:38s;opacity:.1}@keyframes aur{0%{transform:translate(0,0) scale(1)}50%{transform:translate(10vmax,5vmax) scale(1.2)}100%{transform:translate(-6vmax,9vmax) scale(1.05)}}@keyframes acf{to{background-position:100% 100%}}@keyframes aspin{to{transform:rotate(360deg)}}
      .app{position:relative;z-index:1}      .bar.fg:before{display:none!important}.bar.fg.fg{display:grid;grid-template-columns:1fr auto 1fr;padding-top:14px;transition:transform .8s cubic-bezier(.16,1,.3,1),padding .45s}.bar.fg.gone{transform:translateY(-135%)}
      .bar.fg .tbw{position:relative;overflow:visible;max-width:none;padding:7px;gap:2px;background:linear-gradient(135deg,rgba(32,30,52,.8),rgba(14,14,24,.82));border:1px solid rgba(255,255,255,.13);box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 40px rgba(255,255,255,.05),inset 0 1px 0 rgba(255,255,255,.1)}
      .bar.fg .tbw:before{content:'';position:absolute;inset:-1px;border-radius:99px;padding:1px;background:linear-gradient(90deg,transparent 0,rgba(var(--r2),.95) 18%,rgba(var(--r1),.7) 32%,transparent 50%,transparent 100%);background-size:300% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:bsl 7s linear infinite;pointer-events:none}@keyframes bsl{from{background-position:130% 0}to{background-position:-130% 0}}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw button{height:42px;border-radius:99px;transition:color .35s,transform .45s cubic-bezier(.34,1.28,.64,1)}.bar.fg .tbw button:active{transform:scale(.93)}.bar.fg .tbw button.on svg{animation:wig .7s cubic-bezier(.34,1.28,.64,1)}@keyframes wig{0%{transform:scale(.6) rotate(-30deg)}100%{transform:scale(1.08)}}
      .bar.fg .tbw{padding:6px;gap:3px}.bar.fg .tbw button{--c1:#c9c9d4;--c2:#6366f1;--rgb:167,139,250;gap:9px;padding:0 18px 0 7px;height:44px;font-weight:700;letter-spacing:.005em;color:#a7a8bd}.bar.fg .tbw button:hover{color:#fff}.bar.fg .tbw button.on{color:#0b0b13}
      .bar.fg .tbw button svg{box-sizing:content-box;width:20px;height:20px;padding:6px;border-radius:50%;background:linear-gradient(135deg,rgba(var(--rgb),.3),rgba(var(--rgb),.08));color:var(--c1);box-shadow:inset 0 0 0 1px rgba(var(--rgb),.32),0 4px 12px rgba(var(--rgb),.12);transition:background .45s,color .45s,box-shadow .45s,transform .6s cubic-bezier(.34,1.28,.64,1)}
      .bar.fg .tbw button:hover svg{background:linear-gradient(135deg,rgba(var(--rgb),.5),rgba(var(--rgb),.18));transform:scale(1.12) rotate(-10deg)}.bar.fg .tbw button.on svg{background:rgba(11,11,19,.1);color:#0b0b13;box-shadow:inset 0 0 0 1px rgba(11,11,19,.16)}
      .bar.fg .tbw .ac{top:6px;bottom:6px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 10px 30px rgba(var(--r1),.45),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 6px rgba(0,0,0,.18);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg .tbw .hv{background:rgba(255,255,255,.07)}
      .panel .ptb{position:relative;display:inline-flex;gap:2px;margin:20px 0 6px 24px;padding:5px;border:1px solid rgba(255,255,255,.1);border-radius:99px;background:rgba(8,8,16,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.ptb button{z-index:1;height:38px;padding:0 20px;border-radius:99px}.ptb button:after{display:none}.ptb button.on{color:#0b0b13}.ptb .pa{position:absolute;top:5px;bottom:5px;left:0;width:0;border-radius:99px;background:linear-gradient(135deg,var(--p1),var(--p2) 60%,var(--p3));background-size:200% 200%;animation:acf 6s ease-in-out infinite alternate;box-shadow:0 8px 24px rgba(var(--r1),.4),inset 0 1px 0 rgba(255,255,255,.5);transition:left .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
      .bar.fg.fg .sr{justify-self:end;width:46px;padding:0 14px;gap:0;cursor:text;overflow:hidden;background:linear-gradient(135deg,rgba(32,30,52,.8),rgba(14,14,24,.82));transition:width .65s cubic-bezier(.16,1,.3,1),gap .4s,border-color .35s,box-shadow .5s}.bar.fg.fg .sr input{flex:0 0 0;width:0;opacity:0;transition:opacity .4s .1s}
      .bar.fg.fg .sr:hover,.bar.fg.fg .sr:focus-within{width:min(300px,100%);gap:10px;border-color:rgba(255,255,255,.55);box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 0 4px rgba(255,255,255,.1)}.bar.fg.fg .sr:hover input,.bar.fg.fg .sr:focus-within input{flex:1;width:auto;opacity:1}.bar.fg .sr svg{flex:none}
      .w{scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:rgba(190,170,255,.32) transparent;animation:wsm .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes wsm{from{opacity:0}}.w::-webkit-scrollbar{width:12px}.w::-webkit-scrollbar-thumb{background:rgba(190,170,255,.28);border-radius:12px;border:4px solid transparent;background-clip:padding-box}.w::-webkit-scrollbar-thumb:hover{background:rgba(190,170,255,.55);background-clip:padding-box}
      ::selection{background:rgba(150,120,255,.45);color:#fff}a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid rgba(190,170,255,.85);outline-offset:3px}
      @media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
      .main>*{animation:up .8s cubic-bezier(.16,1,.3,1) backwards}.side>*{animation:up .7s calc(var(--s,0)*90ms + .15s) cubic-bezier(.16,1,.3,1) backwards}.side>:nth-child(1){--s:0}.side>:nth-child(2){--s:1}.side>:nth-child(3){--s:2}.side>:nth-child(4){--s:3}.side>:nth-child(5){--s:4}
      .cv{transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .5s}.cv:hover{box-shadow:0 40px 90px rgba(0,0,0,.7),0 0 60px rgba(150,120,255,.2)}
      .pn.on>*{animation:up .55s calc(var(--k,0)*55ms) cubic-bezier(.16,1,.3,1) backwards}.pn.on .dl,.pn.on .gp{animation:up .5s calc(var(--k,0)*60ms) cubic-bezier(.16,1,.3,1) backwards}.pn li{animation:up .5s calc(var(--k,0)*50ms) backwards}
      .big:before{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.7),transparent);transform:skewX(-20deg);animation:sh 3.6s 1s infinite}
      .chips span{animation:pop .5s calc(var(--k,0)*60ms + .3s) cubic-bezier(.34,1.28,.64,1) backwards}.st div{transition:transform .4s cubic-bezier(.34,1.28,.64,1),border-color .3s}.st div:hover{transform:translateY(-4px);border-color:rgba(255,255,255,.25)}
      .lb{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(5,4,12,.86);backdrop-filter:blur(14px);opacity:0;pointer-events:none;transition:opacity .45s}.lb.on{opacity:1;pointer-events:auto}.lb img{max-width:90vw;max-height:88vh;border-radius:20px;box-shadow:0 40px 120px rgba(0,0,0,.7);transform:scale(.88);transition:transform .6s cubic-bezier(.34,1.4,.64,1)}.lb.on img{transform:scale(1)}.gal img{cursor:zoom-in}
      .hva{margin:0 0 24px;padding:18px 20px;border-radius:20px;background:linear-gradient(135deg,rgba(255,60,60,.16),rgba(150,10,25,.12));border:1px solid rgba(255,90,90,.45);box-shadow:0 0 40px rgba(255,50,50,.15);animation:hvb 2.6s ease-in-out infinite}@keyframes hvb{50%{box-shadow:0 0 60px rgba(255,50,50,.32)}}.hvh{display:flex;align-items:center;gap:10px;margin-bottom:8px}.hvh span{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:#e3202f;color:#fff;font-size:16px}.hvh b{font:800 15px ${FONT};color:#ffb3b8}.hva p{margin:0 0 8px!important;color:#ffd9dc!important;font-size:13.5px!important}.hva small{display:block;font:500 12.5px/1.5 ${FONT};color:#ff9aa2;padding-top:8px;border-top:1px solid rgba(255,90,90,.25)}
      .dl.tg{background:linear-gradient(135deg,rgba(150,120,255,.22),rgba(255,255,255,.06));border-color:rgba(190,170,255,.5);box-shadow:0 0 34px rgba(150,120,255,.18)}.dl.tg i{background:#fff;color:#0b0b13}
      .fl{display:flex;align-items:center;gap:12px}.trb{font:700 11px ${FONT};letter-spacing:.04em;text-transform:none;padding:5px 12px;border-radius:99px;color:#d6d7e2;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);cursor:pointer;transition:all .3s}.trb:hover{background:#fff;color:#0b0b13}.trb.ld{opacity:.7;animation:nbp 1.4s ease-in-out infinite}
      .cmt{padding:14px 0;border-bottom:1px solid rgba(255,255,255,.07)}.cmt b{display:block;font:700 13px ${FONT};color:#fff;margin-bottom:5px}.cmt span{font:500 13.5px/1.55 ${FONT};color:#b9bacb}.em{padding:40px 0;text-align:center;color:#8e8fa3}`;
    const sh = mount(css + '.app>.bar.fg{margin-top:54px!important}', (cover ? '<div class="bgc" style="background-image:url(' + esc(cover) + ')"></div>' : '<div class="au"><i></i><i></i><i></i></div>') + '<div class="lb" id="lb"><img alt=""></div><div class="app"><div class="bar fg"><button class="back" id="bk">' + BACK + 'Volver</button><div class="tbw hubtb" id="nv">' + TABS.map((x, j) => '<button style="--j:' + j + ';--c1:' + TC[x[0]][0] + ';--c2:' + TC[x[0]][1] + ';--rgb:' + TC[x[0]][2] + '" data-k="' + x[0] + '">' + TI(x[0]) + '<span>' + x[1] + '</span></button>').join('') + '</div><span></span></div><div class="main"><div class="side"><div class="cv">' + (cover ? '<img src="' + esc(cover) + '" alt="">' : '') + '</div><h1 class="gt" id="gt"></h1><div class="chips">' + (t.ver ? '<span>' + esc(t.ver) + '</span>' : '') + (hv ? '<span class="hvt">⚠ HV</span>' : '') + (inf.lang ? '<span>🌐 ' + esc(inf.lang.slice(0, 40)) + '</span>' : '') + (inf.gen ? inf.gen.split(/,\s*/).slice(0, 3).map((g) => '<span>' + esc(g) + '</span>').join('') : '') + '</div>' +
      (prim ? '<a class="big" href="' + esc(prim.h) + '">' + ico + 'Descargar · ' + esc(prim.lb) + '</a>' : '<a class="big off">Sin enlaces de descarga</a>') + '<div class="st"><div><small>Repack</small><b>' + esc(inf.rep || '—') + '</b></div><div><small>Original</small><b>' + esc(inf.org || '—') + '</b></div></div></div>' +
      '<div class="panel"><div class="ptb"><span class="pa"></span><button class="on" data-p="g">Juego</button><button data-p="d">Descargas' + ((mag.length + grp.length || dls.length) ? ' · ' + (mag.length + grp.length || dls.length) : '') + '</button>' + (cm.length ? '<button data-p="c">Comentarios · ' + cm.length + '</button>' : '') + '</div>' +
      '<div class="pn on" id="pg1">' + (hv ? '<div class="hva"><div class="hvh"><span>⚠</span><b>Repack con HV (hipervisor)</b></div><p>Este juego usa un método que depende del hipervisor de Windows. Normalmente hay que tener la virtualización activada y seguir los pasos que indica el repack; si no arranca, revisá las notas del repack y la sección de problemas del sitio.</p>' + (hvn ? '<small>Nota del repack: ' + esc(hvn) + '</small>' : '') + '</div>' : '') + '' + (feats.length ? '<div class="lab fl">Características del repack<button class="trb" id="trb">Traduciendo…</button></div><ul id="fe">' + feats.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ul>' : '') + (inf.co ? '<div class="lab">Compañía</div><p>' + esc(inf.co) + '</p>' : '') + (shots.length ? '<div class="lab" id="shl">Capturas</div><div class="gal" id="gal">' + shots.map((s) => '<img loading="lazy" src="' + esc(s) + '" alt="">').join('') + '</div>' : '') + '</div>' +
      '<div class="pn" id="pg2">' + (mag.length ? '<div class="lab">Torrent · recomendado</div>' + mag.map((m) => '<a class="dl tg" href="' + esc(m.h) + '"><b>' + m.lb + '</b><small>' + esc(m.ctx) + '</small><i>MAGNET</i></a>').join('') : '') + (mag.length && grp.length ? '<div class="lab" style="margin-top:26px">Descarga directa · alternativa</div>' : '') + (grp.length ? grp.map((g) => '<div class="gp"><a class="dl" href="' + esc(g.h) + '"><b>' + esc(g.name) + '</b><small>' + (g.parts.length ? g.parts.length + ' archivos' : '') + '</small><i>' + (g.tor ? 'TORRENT' : 'SITIO') + '</i></a>' + (g.parts.length ? '<div class="pts">' + g.parts.map((x, i) => '<a href="' + esc(x.h) + '">' + esc((x.t.replace(/^.*#/, '').slice(0, 34)) || 'Parte ' + (i + 1)) + '</a>').join('') + '</div>' : '') + '</div>').join('') : dls.length ? dls.map((d) => '<a class="dl" href="' + esc(d.h) + '"><b>' + esc(d.lb) + '</b><small>' + esc(d.tx && d.tx.length < 40 ? d.tx : d.ctx) + '</small><i>' + (d.kind === 'tor' ? 'TORRENT' : 'DIRECTO') + '</i></a>').join('') : '<div class="em">No se encontraron enlaces de descarga en esta página</div>') + '</div>' +
      '<div class="pn" id="pg3">' + cm.map((c) => '<div class="cmt"><b>' + esc(c.a || 'Anónimo') + '</b><span>' + esc(c.t) + '</span></div>').join('') + '</div></div></div></div>');
    const $ = (s) => sh.querySelector(s); setTitle($('#gt'), t.name);
    $('#bk').addEventListener('click', () => { if (history.state && history.state.fg) history.back(); else goHome(); });
    sh.querySelectorAll('#nv button').forEach((b) => b.addEventListener('click', () => goHome(b.dataset.k)));
    const moveP = () => { const b = sh.querySelector('.ptb button.on'), a = sh.querySelector('.ptb .pa'); if (b && a) { a.style.left = b.offsetLeft + 'px'; a.style.width = b.offsetWidth + 'px'; } }; setTimeout(moveP, 60); setTimeout(moveP, 800); on(window, 'resize', moveP);
    sh.querySelectorAll('.ptb button').forEach((b) => b.addEventListener('click', () => { sh.querySelectorAll('.ptb button').forEach((x) => x.classList.toggle('on', x === b)); moveP(); sh.querySelectorAll('.pn').forEach((p) => p.classList.remove('on')); const p = $('#pg' + ({ g: 1, d: 2, c: 3 }[b.dataset.p])); void p.offsetWidth; p.classList.add('on'); fx(sh); }));
    { const lb = $('#lb'); lb.addEventListener('click', () => lb.classList.remove('on')); on(window, 'keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('on'); }); const gg = $('#gal'); if (gg) gg.addEventListener('click', (e) => { const im = e.target.closest('img'); if (im) { lb.querySelector('img').src = im.src; lb.classList.add('on'); } }); }
    const g = $('#gal'); if (g) { const chk = () => { if (!g.querySelector('img')) { g.remove(); const l = $('#shl'); if (l) l.remove(); } }; g.querySelectorAll('img').forEach((im) => { const bad = () => { im.remove(); chk(); }; im.addEventListener('error', bad); im.addEventListener('load', () => { if (im.naturalWidth < 240) bad(); }); }); }
    { const fe = $('#fe'), tb = $('#trb'); if (fe && tb) { const li = [...fe.querySelectorAll('li')], es = []; let show = true, ok = 0; const paint = () => { li.forEach((e, i) => { e.textContent = show && es[i] ? es[i] : feats[i]; }); tb.textContent = ok ? (show ? 'Ver original' : 'Ver en español') : 'Sin traductor'; tb.classList.remove('ld'); }; tb.classList.add('ld'); Promise.all(feats.map((f, i) => tr(f).then((v) => { if (v) { es[i] = v; ok++; } }))).then(() => { paint(); }); tb.addEventListener('click', () => { if (!ok) return; show = !show; paint(); }); } }
    BU = location.href; hoverPill(sh); fx(sh); return true;
  };
  const TT = document.title, BODY = document.body.classList;
  const SECT = /^(pop repacks|popular repacks|all my repacks|updates list|upcoming repacks|most popular|top \d+)/i.test(TT) || /^\/(popular-repacks|all-my-repacks|updates-list|upcoming-repacks)/.test(P);
  const SINGLE = !SECT && (BODY.contains('single') || BODY.contains('single-post')) && !!document.querySelector('article');
  const LISTING = !SINGLE && (SECT || P === '/' || /^\/(page\/\d+|category\/)/.test(P) || !!Q.get('s'));
  const run = () => { try { if (SINGLE) game(document, location.href); else if (LISTING) home(); } catch (e) { try { const x = document.getElementById('wt-console'); if (x) x.remove(); document.documentElement.classList.remove('wt-console-on'); } catch (_) {} } };
  const kindNow = () => { const p = location.pathname.replace(/\/+$/, '') || '/'; const np = Object.keys(NAV).map((k) => { try { return new URL(NAV[k]).pathname.replace(/\/+$/, ''); } catch (e) { return '#'; } }); return p === '/' || /^\/(page\/\d+|category\/|popular-repacks|all-my-repacks|updates-list|upcoming-repacks)/.test(p) || new URLSearchParams(location.search).get('s') || np.indexOf(p) >= 0 ? 'list' : 'game'; };
  window.addEventListener('popstate', async () => { try { if (kindNow() === 'list') swap(() => home()); else { const d = await getDoc(location.href); swap(() => game(d, location.href)); } } catch (e) { location.reload(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}


function buzzConsole() {
  if (window.__wtConsole) return; window.__wtConsole = 1;
  const T = (n) => (n && n.textContent || '').replace(/\s+/g, ' ').trim();
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const acc = '225,75,99'; /* el rojo del Catálogo, sin depender del tema del launcher */
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const findBtn = () => [...document.querySelectorAll('a,button,input[type=submit]')].find((e) => { const t = T(e) || e.value || ''; return /^\s*(download\s*file|download|descargar|free\s*download|click\s*here\s*to\s*download|start\s*download|create\s*download\s*link)\b/i.test(t) && t.length < 60; });
  const grab = () => {
    const body = document.body ? document.body.innerText : ''; if (!body) return null;
    const btn = findBtn();
    if (!btn) return null;
    let name = T(document.querySelector('h1')); if (!name || /bzzhr|buzzheavier/i.test(name)) { const m = /([^\s\/\\]+\.(?:rar|zip|7z|iso|exe|msi|bin|part\d*|r\d\d|torrent|pkg|dmg|mp4|mkv|001))\b/i.exec(body); name = m ? m[1] : ''; }
    if (!name) name = T(document.querySelector('h2,h3,title')).replace(/\s*[-|·].*$/, '');
    if (!name) return null;
    const num = (re) => { const m = re.exec(body); return m ? m[1] : ''; };
    const size = (/(\d+(?:[.,]\d+)?\s*(?:[KMGT]i?B|bytes))/i.exec(T(btn)) || /(\d+(?:[.,]\d+)?\s*(?:[KMGT]i?B))\b/i.exec(body) || [])[1] || '';
    const up = (/Uploaded\s+([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/i.exec(body) || []);
    let date = ''; const dm = /\b(\d{1,2}\/\d{1,2}\/\d{4})\b/.exec(body); if (!up[1] && dm) date = dm[1]; if (up[1]) { const mi = EN.indexOf(up[1].toLowerCase()); date = mi >= 0 ? up[2] + ' ' + MES[mi].slice(0, 3) + ' ' + up[3] : up[0]; }
    const links = [...document.querySelectorAll('a[href]')], find = (re) => links.find((a) => re.test(T(a)));
    return { name, size, dl: num(/([\d.,]+)\s*downloads?/i), views: num(/([\d.,]+)\s*views?/i), date, md5: num(/MD5\s*:?\s*([a-f0-9]{32})/i), sha: num(/SHA-?256\s*:?\s*([a-f0-9]{64})/i), btn, mirror: find(/mirror/i), copy: [...document.querySelectorAll('a,button')].find((e) => /copy download link/i.test(T(e))) };
  };
  const ICO = { arc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M10 11h4M10 14h4M10 17h4"/>', iso: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3a9 9 0 0 1 9 9"/>', exe: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>', vid: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>', gen: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>' };
  const kind = (n) => /\.(rar|zip|7z|part\d*|r\d\d|001|tar|gz)$/i.test(n) ? 'arc' : /\.(iso|bin|img)$/i.test(n) ? 'iso' : /\.(exe|msi)$/i.test(n) ? 'exe' : /\.(mp4|mkv|avi)$/i.test(n) ? 'vid' : 'gen';
  const mount = (d) => {
    const hostEl = document.createElement('div'); hostEl.id = 'wt-console'; hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:block';
    const G = window.__wtGame || null;
    const sh = hostEl.attachShadow({ mode: 'open' }), k = kind(d.name), ext = (/\.([a-z0-9]+)$/i.exec(d.name) || [, 'archivo'])[1].toUpperCase();
    const base = d.name.replace(/\.(part\d+\.)?[a-z0-9]+$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    const chip = (ic, v, l) => v ? '<div class="ch"><svg viewBox="0 0 24 24">' + ic + '</svg><div><b data-cu="' + esc(v) + '">' + esc(v) + '</b><small>' + l + '</small></div></div>' : '';
    const hash = (l, v, id) => v ? '<div class="hs" data-c="' + esc(v) + '" title="Copiar"><span>' + l + '</span><code>' + esc(v) + '</code><i><svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg></i></div>' : '';
    sh.innerHTML = `<style>
      :host{all:initial;font-family:"Segoe UI Variable Text","Segoe UI",Inter,system-ui,sans-serif}*{box-sizing:border-box;font-family:inherit}
      @keyframes fi{from{opacity:0}}@keyframes up{from{opacity:0;transform:translateY(26px) scale(.97);filter:blur(8px)}}@keyframes pop{from{opacity:0;transform:scale(.6) rotate(-14deg)}60%{transform:scale(1.1) rotate(3deg)}}@keyframes fl{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-9px) rotate(1.5deg)}}@keyframes orb{from{transform:translate(0,0) scale(1)}to{transform:translate(var(--x),var(--y)) scale(1.25)}}@keyframes fup{0%{transform:translate(0,0);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translate(var(--dx),-108vh);opacity:0}}@keyframes sh{0%{transform:translateX(-120%) skewX(-18deg)}55%,100%{transform:translateX(260%) skewX(-18deg)}}@keyframes sp{to{transform:rotate(360deg)}}@keyframes rg{0%{transform:scale(.8);opacity:.7}100%{transform:scale(2.2);opacity:0}}@keyframes bar{from{transform:scaleX(0)}}@keyframes wv{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
      .base{position:fixed;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(${acc},.06),transparent 60%);overflow:hidden;color:#ececf3;font:15px/1.5 "Segoe UI",system-ui,sans-serif}
      .orb{position:absolute;border-radius:50%;filter:blur(90px);background:radial-gradient(circle,rgba(${acc},.3),transparent 65%);opacity:.5;animation:orb var(--d) ease-in-out infinite alternate}
      .pt{position:absolute;bottom:-12px;left:var(--l);width:var(--s);height:var(--s);border-radius:50%;background:rgba(255,255,255,var(--a));animation:fup var(--t) linear var(--w) infinite}
      .vig{position:absolute;inset:0;background:radial-gradient(110% 90% at 50% 45%,transparent 50%,rgba(0,0,0,.55))}
      .w{position:absolute;inset:0;display:grid;place-items:center;padding:24px;overflow:auto}
      .card{position:relative;width:min(560px,100%);padding:40px 36px 26px;border-radius:28px;background:linear-gradient(165deg,rgba(26,26,38,.88),rgba(14,14,22,.82));border:1px solid rgba(255,255,255,.1);box-shadow:0 40px 90px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(26px);animation:up .9s cubic-bezier(.22,1,.36,1) backwards;overflow:hidden}
      .card:before{content:"";position:absolute;left:12%;right:12%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(${acc},.8),transparent)}
      .top{display:flex;flex-direction:column;gap:18px;align-items:center;text-align:center}
      .ic{position:relative;flex:none;width:84px;height:84px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(150deg,rgba(${acc},.28),rgba(${acc},.06));border:1px solid rgba(${acc},.45);box-shadow:0 12px 34px rgba(${acc},.2);animation:pop .8s .25s cubic-bezier(.34,1.56,.4,1) backwards,fl 5s 1.1s ease-in-out infinite}
      .ic svg{width:42px;height:42px;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
      .ic em{position:absolute;right:-8px;bottom:-8px;font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.08em;padding:3px 8px;border-radius:99px;background:#fff;color:#0b0b13}
      .tt{min-width:0}.tt small{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5);font-weight:700;animation:up .7s .35s backwards}
      .tt h1{margin:8px 0 6px;font-size:23px;line-height:1.2;font-weight:800;color:#fff;word-break:break-word;animation:up .8s .42s cubic-bezier(.22,1,.36,1) backwards}
      .tt p{margin:0;font-size:12.5px;color:rgba(255,255,255,.45);word-break:break-all;animation:up .8s .5s backwards}
      .mt{display:flex;justify-content:center;align-items:center;gap:14px;margin:26px 0 22px;font-size:13.5px;color:rgba(255,255,255,.62);animation:up .8s .55s backwards}.mt span{padding:7px 14px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-variant-numeric:tabular-nums}.mt u{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.25)}
      .go{position:relative;width:100%;height:60px;border:0;border-radius:18px;cursor:pointer;font:800 17px "Segoe UI",system-ui,sans-serif;color:#0b0b13;background:linear-gradient(180deg,#fff,rgba(${acc},.85));box-shadow:0 14px 40px rgba(${acc},.35),inset 0 1px 0 #fff;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:12px;transition:transform .35s cubic-bezier(.34,1.56,.4,1),box-shadow .3s,filter .3s;animation:up .8s .8s cubic-bezier(.22,1,.36,1) backwards}
      .go:before{content:"";position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);animation:sh 3.4s 1.6s ease-in-out infinite}
      .go:hover{transform:translateY(-3px) scale(1.012);box-shadow:0 20px 50px rgba(${acc},.5),inset 0 1px 0 #fff}.go:active{transform:scale(.98)}
      .go svg{width:24px;height:24px;fill:none;stroke:#0b0b13;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;animation:wv 1.8s ease-in-out infinite}.go span{position:relative}
      .go.bz{pointer-events:none;filter:saturate(.8)}.go.bz svg{animation:none}.go.bz .sp{display:block}.sp{display:none;width:22px;height:22px;border-radius:50%;border:3px solid rgba(11,11,19,.25);border-top-color:#0b0b13;animation:sp .8s linear infinite}.go.bz svg{display:none}
      .rg{position:absolute;inset:0;border-radius:18px;border:2px solid rgba(255,255,255,.9);animation:rg .9s ease-out;pointer-events:none}
      .sec{display:flex;gap:8px;margin-top:14px;animation:up .8s .9s backwards}.sec button{flex:1;height:40px;border-radius:12px;border:1px solid transparent;background:rgba(255,255,255,.04);color:#e8e8f1;font:600 13.5px "Segoe UI",system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:background .25s,transform .35s cubic-bezier(.34,1.56,.4,1),border-color .25s}
      .sec button:hover{background:rgba(255,255,255,.09);transform:translateY(-2px)}.sec button:active{transform:scale(.97)}.sec svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
      .hh{margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.07);display:grid;gap:8px;animation:fi 1s 1s backwards}.hh h4{margin:0 0 2px;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.42)}
      .hs{display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:rgba(0,0,0,.28);cursor:pointer;transition:background .25s}.hs:hover{background:rgba(255,255,255,.08)}.hs span{flex:none;width:58px;font-size:11px;font-weight:700;color:rgba(255,255,255,.55)}.hs code{flex:1;min-width:0;font:11.5px ui-monospace,Consolas,monospace;color:#cfd0dc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hs i{flex:none;display:grid;place-items:center}.hs i svg{width:15px;height:15px;fill:none;stroke:rgba(255,255,255,.55);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.hs.ok i svg{stroke:#7be0b0}
      .ft{margin-top:14px;text-align:center;font-size:11.5px;color:rgba(255,255,255,.35);animation:fi 1s 1.1s backwards}
      .bk{position:absolute;left:22px;top:20px;z-index:3;height:42px;padding:0 18px 0 14px;display:flex;align-items:center;gap:8px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:rgba(20,20,30,.7);backdrop-filter:blur(14px);color:#f1f1f7;font:600 13.5px "Segoe UI",system-ui,sans-serif;cursor:pointer;animation:up .7s .2s backwards;transition:background .25s,transform .35s cubic-bezier(.34,1.56,.4,1),border-color .25s}.bk:hover{background:rgba(255,255,255,.12);transform:translateX(-3px);border-color:rgba(${acc},.5)}.bk:active{transform:scale(.96)}.bk svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
      .tw{position:fixed;left:50%;bottom:34px;transform:translate(-50%,30px);padding:11px 20px;border-radius:99px;background:rgba(18,18,28,.92);border:1px solid rgba(255,255,255,.14);color:#fff;font:600 13px "Segoe UI",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .3s,transform .45s cubic-bezier(.34,1.56,.4,1);box-shadow:0 14px 40px rgba(0,0,0,.5)}.tw.on{opacity:1;transform:translate(-50%,0)}
      @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
      /* misma estética limpia del Catálogo: sin brillos, partículas ni degradés */
      .base{background:#141317!important}.orb,.pt,.vig,.amb,.beam{display:none!important}
      .card{background:rgba(24,23,29,.92)!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:20px!important;box-shadow:0 20px 50px rgba(0,0,0,.35)!important;backdrop-filter:none!important;animation:none!important}.card:before,.card:after{display:none!important}
      .ic{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;border-radius:18px!important;animation:none!important}.ic:before,.ic:after{display:none!important}
      .go{height:54px!important;border-radius:14px!important;background:rgb(${acc})!important;color:#fff!important;box-shadow:none!important;font-weight:700!important;animation:none!important;transition:filter .2s!important}.go:hover{filter:brightness(1.08)}.go:before,.go:after{display:none!important}.sp{border-color:rgba(255,255,255,.3)!important;border-top-color:#fff!important}
      .sec button,.sec a{white-space:nowrap!important;font-size:13px!important;border-radius:12px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important}
      .mt>*{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important}
      .bk{border-radius:14px!important;height:44px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;backdrop-filter:none!important}
      *{text-shadow:none!important}
      :host *{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}:host input,:host textarea,:host .ids,:host code{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}
      @keyframes de1{from{opacity:0}}@keyframes de2{from{opacity:0;transform:translateY(12px)}}.gart,.gsh{animation:de1 1s ease both}.card{animation:de2 .6s .1s cubic-bezier(.22,1,.36,1) both!important}.bk{animation:de1 .5s ease both!important}
      .sec,.hh{display:none!important}.card.alt .sec{display:flex!important;animation:de1 .4s ease both!important}.tt h1{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tt p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.gart{position:fixed;inset:0;background-size:cover;background-position:center 30%;opacity:.6}.gsh{position:fixed;inset:0;background:radial-gradient(70% 70% at 50% 50%,rgba(20,19,23,.4),rgba(20,19,23,.85))}.go svg{stroke:#fff!important;color:#fff!important;fill:none}
      .ic.gcv{width:104px!important;height:156px!important;padding:0!important;overflow:hidden;border:0!important;border-radius:12px!important;box-shadow:0 14px 34px rgba(0,0,0,.5)!important}.ic.gcv img{width:100%;height:100%;object-fit:cover;display:block}
      .card{background:rgba(20,19,24,.78)!important;backdrop-filter:blur(18px)!important}
    </style>
    <div class="base"><div class="orb" style="left:6%;top:10%;width:460px;height:460px;--d:19s;--x:90px;--y:60px"></div><div class="orb" style="left:62%;top:52%;width:520px;height:520px;--d:24s;--x:-80px;--y:-50px"></div><div class="orb" style="left:34%;top:76%;width:380px;height:380px;--d:21s;--x:60px;--y:-70px"></div>${Array.from({ length: 16 }, (_, i) => '<i class="pt" style="--l:' + (Math.random() * 100).toFixed(1) + '%;--s:' + (2 + Math.random() * 3).toFixed(1) + 'px;--a:' + (.2 + Math.random() * .5).toFixed(2) + ';--t:' + (14 + Math.random() * 14).toFixed(1) + 's;--w:-' + (Math.random() * 20).toFixed(1) + 's;--dx:' + (Math.random() * 120 - 60).toFixed(0) + 'px"></i>').join('')}<div class="vig"></div></div>
    ${G && (G.b || G.c) ? '<div class="gart" style="background-image:url(\'' + esc(G.b || G.c) + '\')"></div><div class="gsh"></div>' : ''}
    <button class="bk" id="bk"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Volver al Catálogo</button>
    <div class="w"><div class="card">
      <div class="top">${G && G.c ? '<div class="ic gcv"><img src="' + esc(G.c) + '" alt=""></div>' : '<div class="ic"><svg viewBox="0 0 24 24">' + ICO[k] + '</svg><em>' + esc(ext) + '</em></div>'}<div class="tt"><small>Descarga</small><h1>${esc((G && G.t) || base || d.name)}</h1><p>${esc(d.name)}</p></div></div>
      <div class="mt">${[d.size, d.date].filter(Boolean).map((v, n) => (n ? '<u></u>' : '') + '<span>' + esc(v) + '</span>').join('')}</div>
      <button class="go" id="go"><svg viewBox="0 0 24 24"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"/></svg><i class="sp"></i><span id="gt">Descargar${d.size ? ' · ' + esc(d.size) : ''}</span></button>
      <div class="sec">${d.mirror ? '<button id="mi"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.3-2.3A5.5 5.5 0 0 0 6.5 12"/><path d="M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2.3 2.3A5.5 5.5 0 0 0 17.5 12"/></svg>Servidor alternativo</button>' : ''}<button id="cp"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>Copiar enlace</button><button id="or"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>Página original</button></div>
      ${d.md5 || d.sha ? '<div class="hh"><h4>Verificación del archivo</h4>' + hash('MD5', d.md5) + hash('SHA-256', d.sha) + '</div>' : ''}
      <div class="ft">La carpeta de destino se elige antes de empezar.</div>
    </div></div><div class="tw" id="tw"></div>`;
    document.documentElement.classList.add('wt-console-on'); document.body.appendChild(hostEl);
    const $ = (q) => sh.querySelector(q), toast = (m) => { const t = $('#tw'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
    const go = $('#go');
    go.onclick = () => {
      if (go.classList.contains('bz')) return;
      const r = document.createElement('i'); r.className = 'rg'; go.appendChild(r); setTimeout(() => r.remove(), 900);
      go.classList.add('bz'); $('#gt').textContent = 'Preparando la descarga…';
      /* la página pudo cambiar su botón (cuenta regresiva, segundo paso): se usa el actual */
      try { if (!d.btn.isConnected || d.btn.disabled) d.btn = findBtn() || d.btn; } catch (e) {}
      try { d.btn.click(); } catch (e) {}
      setTimeout(() => { go.classList.remove('bz'); $('.card').classList.add('alt'); $('#gt').textContent = 'Descargar' + (d.size ? ' · ' + d.size : ''); toast('Si la descarga no comenzó, hay otras opciones debajo del botón'); }, 14000);
    };
    $('#bk').onclick = () => { try { console.log('__WT_SW__ prev'); } catch (e) {} };
    const mi = $('#mi'); if (mi) mi.onclick = () => { try { d.mirror.click(); } catch (e) { location.href = d.mirror.href; } };
    $('#cp').onclick = () => { try { if (d.copy) d.copy.click(); else navigator.clipboard.writeText(location.href); } catch (e) {} toast('Enlace copiado'); };
    $('#or').onclick = () => { document.documentElement.classList.remove('wt-console-on'); hostEl.remove(); };
    sh.querySelectorAll('.hs').forEach((h) => h.addEventListener('click', () => { try { navigator.clipboard.writeText(h.dataset.c); } catch (e) {} h.classList.add('ok'); setTimeout(() => h.classList.remove('ok'), 1400); toast('Copiado'); }));
    return hostEl;
  };
  let tries = 0;
  /* verificación visible en la página: hay que completarla ahí, no se tapa */
  const chk = () => !/buzzheavier|bzzhr|flashbang/i.test(location.hostname) && [...document.querySelectorAll('iframe[src*=recaptcha],iframe[src*=hcaptcha],iframe[src*=turnstile],.g-recaptcha,.h-captcha,.cf-turnstile')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 60 && r.height > 40; });
  const lost = () => /(file|archivo)[^.\n]{0,40}(not found|no longer|does not exist|doesn.t exist|deleted|removed|expired|unavailable|could not be found)/i.test((document.body ? document.body.innerText : '').slice(0, 4000));
  const mountLost = () => { const el = document.createElement('div'); el.id = 'wt-console'; el.style.cssText = 'position:fixed;inset:0;z-index:2147483000'; const r = el.attachShadow({ mode: 'open' }); r.innerHTML = '<style>:host{font-family:"Segoe UI Variable Text","Segoe UI",Inter,system-ui,sans-serif}div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#141317;color:#ececf1;text-align:center}h2{margin:0;font-size:24px}p{margin:0 0 14px;color:#8d8c96;font-size:14px}button{height:44px;padding:0 20px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.08);color:#fff;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer}button:hover{background:rgba(255,255,255,.15)}</style><div><h2>Archivo no disponible en este servidor</h2><p>El archivo fue eliminado o venció. En la página del juego se puede elegir otro servidor con la flecha junto a Descargar.</p><button>Volver al Catálogo</button></div>'; r.querySelector('button').onclick = () => { try { console.log('__WT_SW__ prev'); } catch (e) {} }; document.body.appendChild(el); };
  const run = () => { if (chk()) { if (++tries < 70) setTimeout(run, 600); return; } const d = grab(); if (!d && tries > 8 && lost()) { mountLost(); return; } if (d) { mount(d); return; } if (++tries < 70) setTimeout(run, 200); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}

// Pantalla propia de MegaDB: "espejo" de la página real. Maneja los 3 pasos (preparar -> cuenta regresiva -> descargar)
function megaConsole() {
  if (window.__wtConsole || window.top !== window) return; window.__wtConsole = 1;
  const T = (n) => (n && n.textContent || '').replace(/\s+/g, ' ').trim();
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const acc = '225,75,99'; /* el rojo del Catálogo, sin depender del tema del launcher */
  const vis = (e) => { try { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.display !== 'none'; } catch (x) { return false; } };
  const btnsOf = (f) => [...f.querySelectorAll('button,input[type=submit],input[type=button],a')].filter(vis);
  const formOp = (re) => [...document.querySelectorAll('form')].find((f) => { const o = f.querySelector('input[name=op]'); return o && re.test(o.value); });
  const countNum = () => {
    const els = [...document.querySelectorAll('[id*=count],[class*=count],[id*=second],[class*=second],[id*=timer],[class*=timer],[id*=wait],[class*=wait]')];
    for (const e of els) { if (!vis(e)) continue; const t = T(e); if (t.length < 40) { const m = /^\D{0,24}(\d{1,3})\D{0,16}$/.exec(t); if (m && +m[1] > 0) return +m[1]; } }
    return 0;
  };
  const captcha = () => !!document.querySelector('iframe[src*=recaptcha],iframe[src*=hcaptcha],.g-recaptcha,.h-captcha,iframe[src*=turnstile],.cf-turnstile') && [...document.querySelectorAll('iframe[src*=recaptcha],iframe[src*=hcaptcha],.g-recaptcha,.h-captcha,.cf-turnstile')].some(vis);
  const stage = () => {
    const n = countNum(); if (n > 0) return { s: 'wait', n };
    const f2 = formOp(/^download2|^download$/i);
    if (f2) { const b = btnsOf(f2)[0]; if (b) return { s: 'ready', b, f: f2 }; }
    const direct = [...document.querySelectorAll('a,button')].find((a) => vis(a) && /^\s*(direct download|download file|click here to download|create download link)/i.test(T(a)));
    if (direct) return { s: 'ready', b: direct };
    const f1 = formOp(/^download1/i);
    if (f1) { const b = btnsOf(f1)[0]; if (b) return { s: 'prepare', b, f: f1 }; }
    const any = [...document.querySelectorAll('a,button,input[type=submit]')].find((e) => vis(e) && /^\s*(free download|download|descargar|slow download)\b/i.test(T(e) || e.value || '') && (T(e) || e.value || '').length < 40);
    if (any) return { s: 'prepare', b: any };
    return { s: 'none' };
  };
  const fileName = () => {
    const body = document.body ? document.body.innerText : '';
    const inp = document.querySelector('input[name=fname]'); if (inp && inp.value) return inp.value;
    const m = /([^\s\/\\]+\.(?:rar|zip|7z|iso|exe|msi|bin|part\d*|r\d\d|torrent|pkg|dmg|mp4|mkv|001))\b/i.exec(body);
    if (m) return m[1];
    const h = T(document.querySelector('h1,h2,h3')); return h && h.length < 120 ? h : 'Archivo';
  };
  const sizeOf = () => { const m = /(\d+(?:[.,]\d+)?\s*(?:[KMGT]i?B|bytes))\b/i.exec(document.body ? document.body.innerText : ''); return m ? m[1] : ''; };
  const mount = () => {
    const hostEl = document.createElement('div'); hostEl.id = 'wt-console'; hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:block';
    const sh = hostEl.attachShadow({ mode: 'open' }), name = fileName(), size = sizeOf();
    const base = name.replace(/\.(part\d+\.)?[a-z0-9]+$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim() || name;
    const ext = (/\.([a-z0-9]+)$/i.exec(name) || [, 'archivo'])[1].toUpperCase();
    const R = 2 * Math.PI * 46;
    sh.innerHTML = `<style>
      :host{all:initial;font-family:"Segoe UI Variable Text","Segoe UI",Inter,system-ui,sans-serif}*{box-sizing:border-box;font-family:inherit}
      @keyframes up{from{opacity:0;transform:translateY(24px) scale(.97);filter:blur(8px)}}@keyframes sp{to{transform:rotate(360deg)}}@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}@keyframes sh{from{left:-45%}to{left:125%}}@keyframes pop{from{transform:scale(.6);opacity:0}60%{transform:scale(1.12)}}
      .base{position:fixed;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(${acc},.14),transparent 60%),#0a0a12;overflow:auto;color:#ececf3;font:15px/1.5 "Segoe UI",system-ui,sans-serif;display:grid;place-items:center;padding:24px}
      .bk{position:fixed;left:22px;top:20px;z-index:3;height:42px;padding:0 18px 0 14px;display:flex;align-items:center;gap:8px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:rgba(20,20,30,.7);color:#f1f1f7;font:600 13.5px "Segoe UI",system-ui,sans-serif;cursor:pointer;transition:background .25s,transform .3s}.bk:hover{background:rgba(255,255,255,.12);transform:translateX(-3px)}.bk svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      .card{position:relative;width:min(560px,100%);padding:36px 34px 24px;border-radius:28px;background:linear-gradient(165deg,rgba(26,26,38,.92),rgba(14,14,22,.9));border:1px solid rgba(255,255,255,.1);box-shadow:0 40px 90px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);animation:up .8s cubic-bezier(.22,1,.36,1) backwards;overflow:hidden}
      .card:before{content:"";position:absolute;left:12%;right:12%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(${acc},.8),transparent)}
      .tt{text-align:center}.tt small{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5);font-weight:700}.tt h1{margin:8px 0 4px;font-size:22px;line-height:1.2;font-weight:800;color:#fff;word-break:break-word}.tt p{margin:0;font-size:12px;color:rgba(255,255,255,.42);word-break:break-all}
      .mt{display:flex;justify-content:center;gap:10px;margin:16px 0 22px;font-size:13px;color:rgba(255,255,255,.62)}.mt span{padding:6px 13px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
      .stage{min-height:132px;display:grid;place-items:center}
      .go{position:relative;width:100%;height:60px;border:0;border-radius:18px;cursor:pointer;font:800 17px "Segoe UI",system-ui,sans-serif;color:#0b0b13;background:linear-gradient(180deg,#fff,rgba(${acc},.85));box-shadow:0 14px 40px rgba(${acc},.35),inset 0 1px 0 #fff;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:12px;transition:transform .3s cubic-bezier(.34,1.56,.4,1),box-shadow .3s;animation:pop .5s backwards}
      .go:before{content:"";position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);animation:sh 3.2s ease-in-out infinite}.go:hover{transform:translateY(-3px) scale(1.012)}.go:active{transform:scale(.98)}
      .go.off{pointer-events:none;filter:saturate(.7) brightness(.9)}.go i{width:20px;height:20px;border-radius:50%;border:3px solid rgba(11,11,19,.25);border-top-color:#0b0b13;animation:sp .8s linear infinite}
      .go svg{width:24px;height:24px;fill:none;stroke:#0b0b13;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.go span{position:relative}
      .cd{position:relative;width:132px;height:132px;animation:pop .5s backwards}.cd svg{width:132px;height:132px;transform:rotate(-90deg)}.cd circle{fill:none;stroke-width:6}.cd .a{stroke:rgba(255,255,255,.1)}.cd .b{stroke:rgb(${acc});stroke-linecap:round;transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 8px rgba(${acc},.7))}
      .cd b{position:absolute;inset:0;display:grid;place-items:center;font-size:44px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.cd small{position:absolute;left:0;right:0;bottom:24px;text-align:center;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.45)}
      .msg{text-align:center;font-size:14px;color:rgba(255,255,255,.7);padding:6px 4px}
      .tut{margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.07);display:grid;gap:9px}.tut h4{margin:0 0 2px;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.42)}
      .st{display:flex;gap:12px;align-items:center;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid transparent;color:rgba(255,255,255,.45);font-size:13.5px;transition:all .4s}
      .st em{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;background:rgba(255,255,255,.08)}
      .st.on{background:rgba(${acc},.12);border-color:rgba(${acc},.45);color:#fff}.st.on em{background:#fff;color:#0b0b13}.st.dn{color:rgba(255,255,255,.7)}.st.dn em{background:rgba(${acc},.5);color:#fff}
      .sec{display:flex;gap:8px;margin-top:14px}.sec button{flex:1;height:38px;border-radius:12px;border:1px solid transparent;background:rgba(255,255,255,.04);color:#e8e8f1;font:600 13px "Segoe UI",system-ui,sans-serif;cursor:pointer;transition:background .25s}.sec button:hover{background:rgba(255,255,255,.09)}
      .ft{margin-top:12px;text-align:center;font-size:11.5px;color:rgba(255,255,255,.35)}
      @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
      /* misma estética limpia del Catálogo: sin brillos, partículas ni degradés */
      .base{background:#141317!important}.orb,.pt,.vig,.amb,.beam{display:none!important}
      .card{background:rgba(24,23,29,.92)!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:20px!important;box-shadow:0 20px 50px rgba(0,0,0,.35)!important;backdrop-filter:none!important;animation:none!important}.card:before,.card:after{display:none!important}
      .ic{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;border-radius:18px!important;animation:none!important}.ic:before,.ic:after{display:none!important}
      .go{height:54px!important;border-radius:14px!important;background:rgb(${acc})!important;color:#fff!important;box-shadow:none!important;font-weight:700!important;animation:none!important;transition:filter .2s!important}.go:hover{filter:brightness(1.08)}.go:before,.go:after{display:none!important}.sp{border-color:rgba(255,255,255,.3)!important;border-top-color:#fff!important}
      .sec button,.sec a{white-space:nowrap!important;font-size:13px!important;border-radius:12px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important}
      .mt>*{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important}
      .bk{border-radius:14px!important;height:44px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:none!important;backdrop-filter:none!important}
      *{text-shadow:none!important}
      :host *{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}:host input,:host textarea,:host .ids,:host code{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}
      @keyframes de1{from{opacity:0}}@keyframes de2{from{opacity:0;transform:translateY(12px)}}.gart,.gsh{animation:de1 1s ease both}.card{animation:de2 .6s .1s cubic-bezier(.22,1,.36,1) both!important}.bk{animation:de1 .5s ease both!important}
      .sec,.hh{display:none!important}.card.alt .sec{display:flex!important;animation:de1 .4s ease both!important}.tt h1{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tt p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.gart{position:fixed;inset:0;background-size:cover;background-position:center 30%;opacity:.6}.gsh{position:fixed;inset:0;background:radial-gradient(70% 70% at 50% 50%,rgba(20,19,23,.4),rgba(20,19,23,.85))}.go svg{stroke:#fff!important;color:#fff!important;fill:none}
      .ic.gcv{width:104px!important;height:156px!important;padding:0!important;overflow:hidden;border:0!important;border-radius:12px!important;box-shadow:0 14px 34px rgba(0,0,0,.5)!important}.ic.gcv img{width:100%;height:100%;object-fit:cover;display:block}
      .card{background:rgba(20,19,24,.78)!important;backdrop-filter:blur(18px)!important}
    </style>
    <div class="base"><button class="bk" id="bk"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Volver al Catálogo</button>
    ${(window.__wtGame && (window.__wtGame.b || window.__wtGame.c)) ? '<div class="gart" style="background-image:url(\'' + esc(window.__wtGame.b || window.__wtGame.c) + '\')"></div><div class="gsh"></div>' : ''}
    <div class="card"><div class="tt"><small>Descarga</small><h1>${esc((window.__wtGame && window.__wtGame.t) || base)}</h1><p>${esc(name)} · ${esc(ext)}</p></div>
      <div class="mt">${size ? '<span>' + esc(size) + '</span>' : ''}</div>
      <div class="stage" id="stg"></div>
      <div class="tut"><h4>Cómo funciona</h4>
        <div class="st" id="s1"><em>1</em><div>Seleccionar <b>Preparar descarga</b>.</div></div>
        <div class="st" id="s2"><em>2</em><div>Esperar la <b>cuenta regresiva</b> (unos 10 segundos).</div></div>
        <div class="st" id="s3"><em>3</em><div>Seleccionar <b>Descargar</b> y la carpeta de destino.</div></div></div>
      <div class="sec"><button id="or">Ver página original</button></div>
      <div class="ft">Si algo no avanza, usá "Ver página original" y seguí a mano.</div>
    </div></div>`;
    document.documentElement.classList.add('wt-console-on'); document.body.appendChild(hostEl);
    const $ = (q) => sh.querySelector(q), stg = $('#stg');
    const DL = '<svg viewBox="0 0 24 24"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"/></svg>';
    let cur = '', max = 10, busy = 0, st = { s: 'none' };
    const mark = (n) => { ['s1', 's2', 's3'].forEach((id, i) => { const e = $('#' + id); e.classList.toggle('on', i + 1 === n); e.classList.toggle('dn', i + 1 < n); }); };
    const press = (x) => { try { if (x.b) x.b.click(); } catch (e) {} setTimeout(() => { try { if (x.f && x.f.isConnected && vis(x.b)) { x.f.requestSubmit ? x.f.requestSubmit() : x.f.submit(); } } catch (e) {} }, 900); };
    const draw = () => {
      st = stage(); const key = st.s + (st.s === 'wait' ? '' : '');
      if (st.s === 'wait') {
        if (st.n > max) max = st.n;
        if (cur !== 'wait') { stg.innerHTML = '<div class="cd"><svg viewBox="0 0 100 100"><circle class="a" cx="50" cy="50" r="46"/><circle class="b" cx="50" cy="50" r="46" stroke-dasharray="' + R + '" stroke-dashoffset="0"/></svg><b id="cn"></b><small>segundos</small></div>'; cur = 'wait'; mark(2); }
        $('#cn').textContent = st.n; $('.cd .b').setAttribute('stroke-dashoffset', String(R * (1 - st.n / max)));
        return;
      }
      if (st.s === 'ready') {
        if (cur !== 'ready') { stg.innerHTML = '<button class="go" id="go">' + DL + '<span>Descargar' + (size ? ' · ' + esc(size) : '') + '</span></button>'; cur = 'ready'; busy = 0; mark(3); $('#go').onclick = () => { if (busy) return; busy = 1; const g = $('#go'); g.classList.add('off'); g.innerHTML = '<i></i><span>Iniciando descarga…</span>'; press(stage().s === 'ready' ? stage() : st); setTimeout(() => { busy = 0; cur = ''; }, 9000); }; }
        return;
      }
      if (st.s === 'prepare') {
        if (cur !== 'prepare') { stg.innerHTML = '<button class="go" id="go">' + DL + '<span>Preparar descarga</span></button>'; cur = 'prepare'; busy = 0; mark(1); $('#go').onclick = () => { if (busy) return; busy = 1; const g = $('#go'); g.classList.add('off'); g.innerHTML = '<i></i><span>Preparando…</span>'; press(stage().s === 'prepare' ? stage() : st); setTimeout(() => { busy = 0; cur = ''; }, 6000); }; }
        return;
      }
      if (cur !== 'none') { stg.innerHTML = '<div class="msg">' + (captcha() ? 'El servidor pide una verificación. Se completa desde <b>Ver página original</b>.' : 'Cargando la página de MegaDB…') + '</div>'; cur = 'none'; mark(0); }
    };
    $('#bk').onclick = () => { try { console.log('__WT_SW__ prev'); } catch (e) {} };
    $('#or').onclick = () => { clearInterval(hostEl.__t); document.documentElement.classList.remove('wt-console-on'); hostEl.remove(); };
    draw(); hostEl.__t = setInterval(draw, 400);
  };
  let tries = 0;
  const run = () => { const hasBtn = document.querySelector('form,button,a'); if (document.body && hasBtn) { mount(); return; } if (++tries < 80) setTimeout(run, 250); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}

const skinFor = (url) => { try { const h = new URL(url).hostname; return SKINS.find((s) => s.test.test(h)) || null; } catch (e) { return null; } };
// Botones flotantes del Catálogo (descargas y ajustes) (lo recibe el navegador del launcher por console.log)
const SW_JS = (cur) => '(' + function (cur) {
  if (document.getElementById('wt-sw') || window.top !== window) return;
  const h = document.createElement('div'); h.id = 'wt-sw'; h.style.cssText = 'position:fixed;left:26px;top:12px;z-index:2147483600;display:block';
  const sh = h.attachShadow({ mode: 'open' });
  sh.innerHTML = '<style>.r{display:flex;align-items:center;gap:6px;font:600 11.5px "Segoe UI",system-ui,sans-serif}.p{position:relative;display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);backdrop-filter:blur(22px);box-shadow:0 12px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);opacity:.78;transition:opacity .35s}.r:hover .p{opacity:1}button{all:unset;cursor:pointer;display:flex;align-items:center;gap:6px;padding:5px 12px 5px 6px;border-radius:99px;color:#a6a7b8;transition:background .3s,color .3s,transform .3s}button i{font:800 10px "Segoe UI",system-ui;font-style:normal;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.1);color:#d6d7e2;transition:background .3s,color .3s}button:hover{background:rgba(255,255,255,.1);color:#fff}button.on{background:#f4f4f8;color:#0b0b13;cursor:default;box-shadow:0 4px 14px rgba(255,255,255,.18)}button.on i{background:#0b0b13;color:#fff}button:active{transform:scale(.95)}button em{font:700 9px "Segoe UI",system-ui;font-style:normal;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;border-radius:99px;margin-left:2px}button em.rc{background:rgba(74,222,128,.18);color:#86efac}button.on em.rc{background:rgba(22,163,74,.16);color:#15803d}button em.bk{background:rgba(255,255,255,.08);color:#9a9bb0}button.on em.bk{background:rgba(0,0,0,.08);color:#55566a}.g{display:grid;place-items:center;width:32px;height:32px;padding:0;border-radius:50%;background:rgba(16,16,26,.74);border:1px solid rgba(255,255,255,.11);backdrop-filter:blur(22px);box-shadow:0 12px 30px rgba(0,0,0,.45);opacity:.78;transition:opacity .35s,transform .6s cubic-bezier(.16,1,.3,1),background .3s}.g:hover{opacity:1;transform:rotate(60deg);background:rgba(255,255,255,.16);color:#fff}.g.d:hover{transform:translateY(2px)}@media (max-width:1100px){.p{display:none}}</style><div class="r"><button class="g d" data-k="dl" title="Descargas"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg></button><button class="g" data-k="gear" title="Ajustes del navegador"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button></div>';
  sh.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button'); if (!b || b.classList.contains('on')) return; console.log('__WT_SW__' + b.dataset.k); });
  document.documentElement.appendChild(h);
}.toString() + ')(' + JSON.stringify(cur) + ')';

module.exports = { SKINS, MONO_JS, SW_JS, skinFor, CONSOLE_JS: { steamrip: '(' + steamripConsole.toString() + ')()', fitgirl: '(' + fitgirlConsole.toString() + ')()', buzz: '(' + buzzConsole.toString() + ')()', megadb: '(' + megaConsole.toString() + ')()', gofile: '(' + buzzConsole.toString() + ')()' } };
