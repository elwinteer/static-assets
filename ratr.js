'use strict';
/* Logros de RetroAchievements en español: vienen solo en inglés, así que se traducen una vez y quedan guardados (texto en inglés -> español) */
const MAX = 1500;
/* el traductor mezcla «usted» y «tú»: las descripciones empiezan casi siempre con una orden, se llevan todas a «tú» como en el resto del launcher */
const TU = { abra: 'abre', acabe: 'acaba', active: 'activa', agarre: 'agarra', alcance: 'alcanza', aplaste: 'aplasta', aterrice: 'aterriza', atrape: 'atrapa', bata: 'bate', busque: 'busca', compita: 'compite', complete: 'completa', compre: 'compra', conduzca: 'conduce', consiga: 'consigue', corra: 'corre', cree: 'crea', cruce: 'cruza', derribe: 'derriba', derrote: 'derrota', descubra: 'descubre', desbloquee: 'desbloquea', destruya: 'destruye', elimine: 'elimina', encuentre: 'encuentra', entre: 'entra', escape: 'escapa', evite: 'evita', explore: 'explora', finalice: 'finaliza', gane: 'gana', golpee: 'golpea', haga: 'haz', juegue: 'juega', libere: 'libera', llegue: 'llega', logre: 'logra', luche: 'lucha', marque: 'marca', mate: 'mata', mejore: 'mejora', monte: 'monta', obtenga: 'obtén', pase: 'pasa', pesque: 'pesca', ponga: 'pon', realice: 'realiza', recoja: 'recoge', recolecte: 'recolecta', recupere: 'recupera', rescate: 'rescata', resuelva: 'resuelve', reúna: 'reúne', rompa: 'rompe', salga: 'sal', salte: 'salta', salve: 'salva', sobreviva: 'sobrevive', suba: 'sube', supere: 'supera', termine: 'termina', tome: 'toma', use: 'usa', utilice: 'utiliza', venza: 'vence', visite: 'visita', vuele: 'vuela' };
const tidy = (s, orden) => {
  s = String(s).replace(/\s+/g, ' ').trim(); if (!orden) return s;
  return s.replace(/^((?:\[[^\]]*\]|\([^)]*\))\s*)?([A-Za-zÁÉÍÓÚÑáéíóúñü]+)/, (m, a, w) => { const t = TU[w.toLowerCase()]; return t ? (a || '') + (w[0] === w[0].toUpperCase() ? t[0].toUpperCase() + t.slice(1) : t) : m; });
};
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
/* junta textos en tandas: una línea por texto, así cada tanda es un solo pedido */
function chunks(l) { const o = []; let c = [], n = 0; for (const x of l) { if (c.length && n + x.length + 1 > MAX) { o.push(c); c = []; n = 0; } c.push(x); n += x.length + 1; } if (c.length) o.push(c); return o; }
/* get(texto) -> traducción o null si el servicio no responde */
function make(fs, file, get) {
  let M = null, hold = 0, run = null, sT = null; const want = new Map();
  const load = () => { if (!M) { try { M = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { M = {}; } } return M; };
  const save = () => { clearTimeout(sT); sT = setTimeout(flush, 500); if (sT.unref) sT.unref(); };
  const flush = () => { clearTimeout(sT); try { fs.writeFileSync(file + '.tmp', JSON.stringify(M || {})); fs.renameSync(file + '.tmp', file); } catch (e) {} };
  const es = (s) => { const v = load()[clean(s)]; return v || s; };
  const batch = async (l) => {
    const r = await get(l.join('\n')); if (r === null) return false;
    const t = String(r).split('\n').map((x) => x.trim()); while (t.length > l.length && !t[t.length - 1]) t.pop();
    if (t.length !== l.length || t.some((x) => !x)) { if (l.length === 1) { load()[l[0]] = l[0]; save(); return true; } const h = l.length >> 1; return await batch(l.slice(0, h)) && await batch(l.slice(h)); }
    l.forEach((x, i) => { load()[x] = tidy(t[i], want.get(x)); }); save(); return true;
  };
  const go = async () => {
    try {
      while (Date.now() >= hold) {
        const l = [...want.keys()].filter((x) => !load()[x]); if (!l.length) break;
        const q = chunks(l); let ok = true; const w = async () => { while (ok && q.length) { if (!await batch(q.shift())) ok = false; } }; await Promise.all([w(), w()]);
        if (!ok) { hold = Date.now() + 6e5; break; } /* sin conexión o con límite: se reintenta más tarde */
      }
    } catch (e) { hold = Date.now() + 6e5; } finally { for (const x of [...want.keys()]) if (load()[x]) want.delete(x); run = null; }
  };
  /* pares [nombre, descripción]; espera como mucho ms. Devuelve si quedó todo traducido */
  const need = async (pairs, ms) => {
    for (const [n, d] of pairs) for (const [s, o] of [[clean(n), 0], [clean(d), 1]]) if (s && /[a-z]/i.test(s) && !load()[s]) want.set(s, o || want.get(s) || 0);
    if (!want.size) return true; if (!run) run = go();
    let t; await Promise.race([run, new Promise((r) => { t = setTimeout(r, ms); })]); clearTimeout(t);
    return pairs.every(([n, d]) => [n, d].every((s) => !clean(s) || !/[a-z]/i.test(s) || load()[clean(s)]));
  };
  const wait = async () => { while (run) await run; };
  return { es, need, wait, flush };
}
module.exports = { make, tidy, chunks, clean };
