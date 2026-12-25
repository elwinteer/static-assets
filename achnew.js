'use strict';
/* Decide qué logros se avisan mientras se juega.
   W: memoria de la partida { ids:Set|null, t0 }. e: lista leída ahora. old: la guardada antes de leer. */
const key = (a) => String(a.id).toLowerCase(); /* Steam escribe el mismo logro con mayúsculas o sin ellas según de dónde se lea */
const DAY = 864e5;
function fresh(W, e, old, now) {
  const L = e && Array.isArray(e.list) ? e.list : null; if (!L) return [];
  const on = L.filter((a) => a.u);
  if (!W.ids) { W.ids = new Set([...((old && old.list) || []).filter((a) => a.u), ...on].map(key)); W.t0 = W.t0 || now; return []; }
  const n = [];
  for (const a of on) {
    const k = key(a); if (W.ids.has(k)) continue; W.ids.add(k); /* nunca se quita: una lectura a medias no vuelve a avisar lo viejo */
    const t = +a.t > 1e11 ? +a.t : +a.t > 1e9 ? a.t * 1000 : 0; if (t && t < W.t0 - DAY) continue; /* ya era de antes: solo apareció recién */
    n.push(a);
  }
  n.sort((a, b) => (+a.t || 0) - (+b.t || 0));
  /* sin la lista completa (sin internet) no se sabe el total */
  const tot = e.partial ? 0 : L.length;
  return n.map((a, i) => ({ a, cur: tot ? on.length - n.length + i + 1 : 0, tot, all: tot > 1 && on.length === tot && i === n.length - 1 }));
}
module.exports = { fresh };
