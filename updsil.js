/* ¿se puede instalar ahora una actualización ya descargada sin que el usuario lo note?
   Solo con WINTER escondido en la bandeja hace un rato y sin nada en curso. Un intento fallido no se repite sin fin. */
const ESPERA = 2 * 60e3, MAXINT = 2;
function puedeInstalar(s) {
  if (!s || !s.lista || s.instalando) return false;
  if (s.visible || !s.ocultoDesde || s.ahora - s.ocultoDesde < ESPERA) return false;
  if (s.juego || s.descarga || s.grabando || s.ocupado) return false;
  const t = s.intento;
  return !(t && t.v === s.version && t.n >= MAXINT);
}
/* espera antes de volver a buscar cuando falla (al prender la PC internet suele tardar) */
const reintento = (n) => [30e3, 60e3, 2 * 60e3, 5 * 60e3][n] || 10 * 60e3;
/* marca que deja la instalación silenciosa para volver a arrancar escondido */
const marcaVale = (txt, ahora) => { const t = +txt; return t > 0 && ahora - t >= 0 && ahora - t < 4 * 60e3; };
module.exports = { puedeInstalar, reintento, marcaVale, ESPERA };
