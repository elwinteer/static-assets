const test = require('node:test'), assert = require('node:assert'); const { puedeInstalar, reintento, marcaVale, ESPERA } = require('../updsil');
const ok = { lista: true, version: '1.6.0', ahora: 1e9, ocultoDesde: 1e9 - ESPERA, visible: false };
test('instala solo escondido, tranquilo y con la descarga lista', () => {
  assert.equal(puedeInstalar(ok), true);
  for (const x of [{ lista: false }, { visible: true }, { ocultoDesde: 0 }, { ocultoDesde: 1e9 - 1000 }, { juego: true }, { descarga: true }, { grabando: true }, { ocupado: true }, { instalando: true }]) assert.equal(puedeInstalar({ ...ok, ...x }), false, JSON.stringify(x));
});
test('no reintenta sin fin la misma versión, pero sí una nueva', () => {
  assert.equal(puedeInstalar({ ...ok, intento: { v: '1.6.0', n: 1 } }), true);
  assert.equal(puedeInstalar({ ...ok, intento: { v: '1.6.0', n: 2 } }), false);
  assert.equal(puedeInstalar({ ...ok, intento: { v: '1.5.9', n: 2 } }), true);
});
test('reintentos y marca de arranque', () => {
  assert.equal(reintento(0), 30e3); assert.equal(reintento(9), 600e3);
  assert.equal(marcaVale('1000', 2000), true); assert.equal(marcaVale('1000', 1000 + 5 * 60e3), false); assert.equal(marcaVale('', 2000), false);
});
