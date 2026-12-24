'use strict';
/* Dibuja los íconos de los logros de los juegos de fútbol (img/fl, img/street, img/f17). El resto de los juegos usa su imagen original o el ícono del juego. Uso: node scripts/iconos-logros.js */
const fs = require('fs'), path = require('path');
const { LIST: A, icon } = require('../flsave.js'), { LIST: B } = require('../fifasave.js');
const out = path.join(__dirname, '..', 'img', 'fl');
/* paletas: claro, medio, oscuro, fondo claro, fondo oscuro */
const P = {
  oro: ['#ffeeb0', '#f3b93f', '#a8690f', '#5a4212', '#1d1507'], plata: ['#ffffff', '#c3cbd9', '#737d92', '#3d4658', '#141821'], azul: ['#d5e8ff', '#5b9df5', '#214fae', '#1b3a73', '#0a1429'],
  verde: ['#d3ffdd', '#4cc774', '#157040', '#14512f', '#071c11'], rojo: ['#ffd9d6', '#f2595a', '#9c1a2c', '#5e1722', '#1f070c'], violeta: ['#eedcff', '#a879f0', '#56309f', '#3a2470', '#130b27'],
  naranja: ['#ffe6bf', '#ff9640', '#bd4408', '#65300f', '#210e04'], cian: ['#d6fbff', '#43c3da', '#12687f', '#13505f', '#061a20'], celeste: ['#eaf7ff', '#7cc4ee', '#2b77aa', '#1f5578', '#0a1c29']
};
const F = 'fill="url(#m)"', S = 'fill="url(#s)"', W = 'fill="#fff"', line = (c, w = 2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const at = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
const base = `<path ${S} d="M22 53h20v-4a3 3 0 0 0-3-3H25a3 3 0 0 0-3 3z"/><path ${F} d="M18 58a3 3 0 0 1 3-4h22a3 3 0 0 1 3 4z"/>`;
const cup = `<path ${line('url(#s)', 3.4)} d="M20 14h-8c-1 10 3 17 11 18M44 14h8c1 10-3 17-11 18"/><path ${F} d="M18 8h28c1 16-3 28-14 30C21 36 17 24 18 8z"/><path fill="#fff" opacity=".5" d="M22 11h5c-1 10 0 17 3 23-6-4-8-13-8-23z"/><path ${S} d="M29 37h6l2 10H27z"/>${base}`;
const ball = `<circle cx="32" cy="32" r="22" fill="url(#b)"/><path fill="#23262f" d="M32 23l8.600 6.200-3.300 10.100H26.700l-3.300-10.100z"/><path fill="#23262f" d="M32 10l6 3.200-6 4.600-6-4.600zM10.300 28.500l6.200-2.800 1.600 7.100-5.600 4.500c-1.500-2.600-2.300-5.600-2.200-8.800zM53.700 28.500l-6.200-2.800-1.600 7.100 5.600 4.500c1.500-2.600 2.300-5.600 2.200-8.800zM20.500 50.700l.8-7 7.300.2 1.900 9.900c-3.600-.2-7-1.300-10-3.100zM43.500 50.700l-.8-7-7.300.2-1.900 9.900c3.600-.2 7-1.300 10-3.100z"/><path ${line('#9aa1b1', 1.3)} d="M32 17.800V23M40.600 29.200l5.300 3.600M37.300 39.300l3.900 4.400M26.700 39.300l-3.900 4.400M23.400 29.200l-5.300 3.600"/>`;
const shield = `<path ${F} d="M32 6l22 7v17c0 14-9 23-22 29C19 53 10 44 10 30V13z"/><path ${S} d="M32 6l22 7v17c0 14-9 23-22 29z" opacity=".55"/>`;
const starP = 'M32 7l7.600 15.700 17.200 2.300-12.600 12 3.200 17.100L32 45.800l-15.400 8.300 3.200-17.100-12.600-12 17.200-2.300z';
const glove = `<path ${F} d="M18 36L9.500 25.500c-2.500-4 2-7 5-4.200L19 26V13c0-5 6.500-5 6.500 0v10-13c0-5 6.500-5 6.500 0v13-12c0-5 6.500-5 6.500 0v13-7c0-5 6.500-5 6.500 0v17c0 6-2 9-4 13H22c0-4-2-7-4-11z"/><path ${S} d="M21 48h21a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H21a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z"/><path fill="#fff" opacity=".35" d="M23 32h18v6c-6 4-12 4-18 0z"/>`;
const boot = `<path ${F} d="M10 14c4 3 10 3 14 0l5 11c6 6 14 8 23 10 5 1 7 5 7 10H11c-2-10-3-21-1-31z"/><path ${S} d="M10.400 40H58c.7 1.500 1 3.200 1 5H11z"/><path ${line('#fff', 2.2)} d="M26 27l6-3M30 31l5.500-3.500M35 34l5-4"/><path ${S} d="M14 46h5v6h-5zM24 46h5v6h-5zM42 46h5v6h-5zM51 46h5v5h-5z"/>`;
const net = `<path ${line('#dfe6f2', 1.200)} opacity=".6" d="M14 20h36M14 28h36M14 36h36M14 44h36M20 14v38M28 14v38M36 14v38M44 14v38"/><path ${line('url(#m)', 4)} d="M9 54V12h46v42"/>`;
const globe = `<circle cx="32" cy="32" r="23" ${F}/><path fill="#fff" opacity=".78" d="M17 19c5-6 12-8 17-7l-3 6 5 3-6 7-7-1-3 7-7-2c0-5 1-9 4-13zM38 30l9-3 6 4c0 6-2 11-6 15l-6-3 1-6-5-3zM22 40l7 2 3 6-4 6c-5-1-9-4-12-8z"/><circle cx="32" cy="32" r="23" ${line('#fff', 1.200)} opacity=".35"/>`;
const flame = `<path ${F} d="M35 4c1 10 16 17 16 33 0 12-8 21-19 21S13 49 13 38c0-9 5-14 9-20 1 5 3 8 7 9 2-8 0-16 6-23z"/><path fill="#fff1c9" d="M33 28c1 6 8 9 8 17 0 6-4 10-9 10s-9-4-9-9c0-6 5-8 6-13 2 1 3 2 4-5z"/>`;
const crown = `<path ${F} d="M9 47L5 18l14 11L32 9l13 20 14-11-4 29z"/><path ${S} d="M9 47h46l-1 8H10z"/><circle cx="32" cy="9" r="4" ${W}/><circle cx="5.500" cy="18" r="3.300" ${W}/><circle cx="58.500" cy="18" r="3.300" ${W}/><circle cx="32" cy="39" r="4.500" fill="#e2434f"/><circle cx="19" cy="41" r="3" fill="#5b9df5"/><circle cx="45" cy="41" r="3" fill="#5b9df5"/>`;
const M = {
  tactica: ['verde', `<rect x="7" y="11" width="50" height="40" rx="5" ${F}/><rect x="11" y="15" width="42" height="32" rx="2" fill="#1d6b41"/><path ${line('#fff', 1.600)} opacity=".65" d="M32 15v32M11 24h6v14h-6M53 24h-6v14h6"/><circle cx="32" cy="31" r="6" ${line('#fff', 1.600)} opacity=".65"/><path ${line('#ffe27a', 2.600)} d="M20 40c6-14 14-4 22-16M42 24l-5.500.6M42 24l.6 5.500"/><circle cx="20" cy="40" r="3" ${W}/>`],
  balon: ['verde', ball],
  calendario: ['cian', `<rect x="9" y="12" width="46" height="43" rx="6" fill="#f2f5fa"/><path ${F} d="M15 12h34a6 6 0 0 1 6 6v8H9v-8a6 6 0 0 1 6-6z"/><path ${line('#e9eef6', 4)} d="M21 7v9M43 7v9"/><path ${line('url(#s)', 5)} d="M22 40l7 7 14-14"/>`],
  avion: ['celeste', `<path ${line('#fff', 2)} stroke-dasharray="1 5" opacity=".7" d="M7 53c10-2 15-6 20-13"/><path ${F} d="M57 7c3 3 1 7-3 11l-8 8 6 24-5 5-11-19-9 9 1 8-4 4-5-9-9-5 4-4 8 1 9-9L12 20l5-5 24 6 8-8c4-4 6-8 8-6z"/>`],
  bandera: ['azul', `<path ${line('#dfe6f2', 4)} d="M14 7v51"/><path ${F} d="M16 10c12-6 20 6 36 0v26c-16 6-24-6-36 0z"/><path fill="#fff" d="M34 14l2.700 5.500 6 .8-4.400 4.200 1.100 6-5.400-2.900-5.400 2.900 1.100-6-4.400-4.200 6-.8z"/>`],
  copa: ['oro', cup], copa2: ['plata', cup],
  podio: ['oro', `<path ${F} d="M22 31h20v26H22z"/><path ${S} d="M5 41h17v16H5zM42 45h17v12H42z"/><path fill="#fff" d="M30 37l4-2v14h-3.500V39z"/>${at(18, 4, .43, `<path fill="#ffe27a" d="${starP}"/>`)}`],
  plato: ['oro', `<circle cx="32" cy="32" r="25" ${F}/><circle cx="32" cy="32" r="19" ${S}/><circle cx="32" cy="32" r="16" ${F}/><path fill="#fff" d="${starP}" transform="translate(15.500 15) scale(.515)"/><path ${line('#fff', 1.600)} opacity=".55" d="M32 9.500v3M32 51.500v3M9.500 32h3M51.500 32h3M16 16l2 2M46 46l2 2M48 16l-2 2M18 46l-2 2"/>`],
  corona: ['oro', crown], globo: ['azul', globe],
  supercopa: ['plata', `<path ${line('url(#s)', 3)} d="M22 17c-9-3-11 9 0 13M42 17c9-3 11 9 0 13"/><path ${F} d="M24 6h16l4 6c0 14-4 24-9 29h-6c-5-5-9-15-9-29z"/><path fill="#fff" d="M32 13l2.200 4.500 5 .7-3.600 3.500.9 5L32 24.300l-4.500 2.400.9-5-3.600-3.500 5-.7z"/><path ${S} d="M29 41h6v6h-6z"/>${base}`],
  orejona: ['plata', `<path ${line('url(#s)', 4.200)} d="M23 13C9 8 5 20 10 28c3 5 9 7 14 6M41 13c14-5 18 7 13 15-3 5-9 7-14 6"/><path ${F} d="M22 6h20l-1 5c3 6 3 12 1 18-2 7-5 12-7 16h-6c-2-4-5-9-7-16-2-6-2-12 1-18z"/><path fill="#fff" opacity=".6" d="M25.500 13c-2 7 0 16 4 24-1-8-2-16-1-24z"/>${base}`],
  libertadores: ['oro', `<path ${F} d="M23 6h18v5c4 5 4 13-1 18-2 2-3 5-3 8H27c0-3-1-6-3-8-5-5-5-13-1-18z"/><path fill="#fff" opacity=".5" d="M26 11c-3 5-2 11 2 16-1-6-1-11 0-16z"/><path ${line('url(#s)', 3)} d="M21 14c-6 1-6 9 1 12M43 14c6 1 6 9-1 12"/><path fill="#7a4a22" d="M21 38h22l3 20H18z"/><path fill="#ffe27a" d="M25 42h4v4h-4zM35 42h4v4h-4zM24 50h5v4h-5zM35 50h5v4h-5z"/>`],
  europa: ['azul', `<path fill="#e6edf8" d="M22 7h20c1 10 0 21-6 30 0 5 2 9 5 12H23c3-3 5-7 5-12-6-9-7-20-6-30z"/><path ${F} d="M22 7h20l-.2 7H22.200z"/><path ${line('url(#s)', 2.400)} d="M27 17c0 8 1 13 3.500 18M32 17v18M37 17c0 8-1 13-3.500 18"/>${base}`],
  mundo: ['oro', `<path ${F} d="M22 58c0-9 4-12 4-20l6-5 6 5c0 8 4 11 4 20z"/><path ${line('url(#s)', 3)} d="M20 32c3 7 21 7 24 0"/><g transform="translate(12.800 1) scale(.6)"><circle cx="32" cy="32" r="25" fill="#5b9df5"/><path fill="#d3ffdd" d="M17 19c5-6 12-8 17-7l-3 6 5 3-6 7-7-1-3 7-7-2c0-5 1-9 4-13zM38 30l9-3 6 4c0 6-2 11-6 15l-6-3 1-6-5-3zM22 40l7 2 3 6-4 6c-5-1-9-4-12-8z"/></g>`],
  doblete: ['oro', at(-2, 10, .68, cup) + at(23, 10, .68, cup)],
  triplete: ['oro', at(-5, 20, .58, cup) + at(32, 20, .58, cup) + at(10.500, 2, .68, cup)],
  invicto: ['verde', shield + `<path ${line('#fff', 6)} d="M21 32l8 8 15-17"/>`],
  arco: ['rojo', net + at(20, 22, .5, ball)],
  sombrero: ['violeta', `<path ${F} d="M18 10h28l-3 35H21z"/><path ${S} d="M20.300 37h23.400l-.7 8H21z"/><path fill="#ffe27a" d="M20 31.500h24l-.6 6.500H20.600z"/><path ${F} d="M6 44c6 3 13 4 26 4s20-1 26-4c0 7-9 11-26 11S6 51 6 44z"/>`],
  naipes: ['rojo', `<rect x="10" y="16" width="26" height="36" rx="4" transform="rotate(-14 23 34)" fill="#c9d0dd"/><rect x="26" y="12" width="28" height="40" rx="4" transform="rotate(8 40 32)" fill="#fff"/><path ${F} transform="rotate(8 40 32)" d="M40 21l9 11-9 11-9-11z"/>`],
  pase: ['naranja', at(-1, 11, .82, boot) + `<path ${line('#fff', 3)} d="M34 17c6-6 13-7 20-4M54 13l-6.500-3.500M54 13l-4 6"/>`],
  botin: ['oro', at(0, -1, 1, boot)],
  fuego: ['naranja', flame], guante: ['cian', glove],
  reloj: ['celeste', `<path ${S} d="M27 4h10v5H27z"/><path ${line('url(#s)', 4)} d="M49 13l4 4"/><circle cx="32" cy="35" r="23" ${F}/><circle cx="32" cy="35" r="17.500" fill="#f4f7fb"/><path fill="#f2595a" opacity=".85" d="M32 35V17.500A17.500 17.500 0 0 1 47.200 43.700z"/><path ${line('#23262f', 3)} d="M32 35V23M32 35l8 4.600"/><circle cx="32" cy="35" r="2.600" fill="#23262f"/>`],
  penal: ['cian', `<g transform="translate(5 2) scale(.84)">${net}</g>` + `<ellipse cx="32" cy="55" rx="12" ry="3" fill="#fff" opacity=".35"/>` + at(18.500, 28, .42, ball) + `<path ${line('#ffe27a', 3)} d="M42 30l7-9M49 21l-6 .8M49 21l.8 6"/>`],
  flecha: ['verde', `<path ${F} d="M32 5l23 24H42v14H22V29H9z"/><path ${S} d="M22 46h20v5H22zM22 54h20v5H22z"/><path fill="#fff" opacity=".35" d="M32 5v38H22V29H9z"/>`],
  corazon: ['rojo', `<path ${F} d="M32 57C12 43 6 33 7 22 8 9 25 6 32 18 39 6 56 9 57 22c1 11-5 21-25 35z"/><path fill="#fff" opacity=".45" d="M13 23c0-6 4-10 9-10-4 3-6 7-6 14 0 3-3 1-3-4z"/><g transform="translate(20.500 17.500) scale(.36)"><path fill="#fff" d="M32 6l22 7v17c0 14-9 23-22 29C19 53 10 44 10 30V13z"/></g>`],
  vitrina: ['naranja', `<path fill="#7a4a22" d="M7 8h50v50H7z"/><path fill="#2a1a10" d="M11 12h42v18H11zM11 34h42v20H11z"/><g style="--x:1">${at(11.500, 12.500, .28, cup)}${at(34.500, 12.500, .28, cup)}${at(23, 34.500, .3, cup)}</g><path fill="#a56a35" d="M7 30h50v4H7zM7 54h50v4H7zM5 5h54v5H5z"/><path fill="#fff" opacity=".12" d="M14 12h10L11 38V17z"/>`],
  argentina: ['celeste', `<path ${line('#dfe6f2', 4)} d="M10 7v51"/><path fill="#7cc4ee" d="M12 10h45v11.500H12zM12 33h45v11.500H12z"/><path fill="#fff" d="M12 21.500h45V33H12z"/><circle cx="34.500" cy="27.200" r="4" fill="#f3b93f"/><path ${line('#f3b93f', 1.500)} d="M34.500 21v1.200M34.500 32.200v1.200M28.300 27.200h1.200M39.500 27.200h1.200M30.100 22.800l.9.9M38 30.700l.9.900M38.900 22.800l-.9.9M31 30.700l-.9.900"/>`],
  camiseta: ['rojo', `<path ${F} d="M22 8c4 5 16 5 20 0l16 8-6 14-7-3v29H19V27l-7 3L6 16z"/><path ${S} d="M22 8c4 5 16 5 20 0l3 1.500c-5 8-21 8-26 0z"/><path fill="#fff" d="${starP}" transform="translate(20 22) scale(.375)"/>`],
  equipo: ['rojo', (() => { const j = 'M22 8c4 5 16 5 20 0l16 8-6 14-7-3v29H19V27l-7 3L6 16z'; return at(-6, 8, .6, `<path ${S} d="${j}"/>`) + at(32, 8, .6, `<path ${S} d="${j}"/>`) + at(8, 12, .75, `<path ${F} d="${j}"/>`); })()],
  maletin: ['verde', `<path ${line('url(#s)', 4)} d="M23 18v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5"/><rect x="6" y="17" width="52" height="37" rx="6" ${F}/><path ${S} d="M6 31h52v6H6z"/><circle cx="32" cy="35" r="10.500" fill="#ffe27a"/><path ${line('#8a5a0c', 2.600)} d="M36 30.500c-1.500-1.800-7.500-1.800-7.500 1.300 0 3.400 7.800 2 7.800 5.600 0 3.300-6.600 3.400-8.300 1.100M32 27.500v15"/>`],
  venta: ['naranja', `<path ${line('url(#s)', 4)} d="M23 18v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5"/><rect x="6" y="17" width="52" height="37" rx="6" ${F}/><path ${S} d="M6 31h52v6H6z"/><circle cx="32" cy="35" r="10.500" ${W}/><path ${line('#157040', 3.400)} d="M27 39l10-9M37 30l-6 .3M37 30l-.4 6"/>`],
  candado: ['plata', `<path ${line('url(#s)', 6)} d="M20 29V20a12 12 0 0 1 24 0v9"/><rect x="11" y="28" width="42" height="30" rx="7" ${F}/><path fill="#23262f" d="M32 36a5 5 0 0 1 2.500 9.300V51h-5v-5.700A5 5 0 0 1 32 36z"/>`],
  rayo: ['naranja', `<path ${F} d="M37 4L11 36h16l-5 24 31-35H35z"/><path fill="#fff" opacity=".45" d="M35 9L17 33h6z"/>`],
  casa: ['verde', `<path ${S} d="M6 30c0-8 52-8 52 0v22c-8 5-44 5-52 0z"/><ellipse cx="32" cy="30" rx="26" ry="12" ${F}/><ellipse cx="32" cy="31" rx="17" ry="7" fill="#1d6b41"/><path ${line('#fff', 1.300)} opacity=".8" d="M32 24v14M27 31a5 2.500 0 0 0 10 0 5 2.500 0 0 0-10 0"/><path ${line('#eef2f8', 2.400)} d="M10 24V10M54 24V10"/><path fill="#ffe27a" d="M10 7l9 3.500-9 3.500zM54 7l-9 3.500 9 3.500z"/>`],
  grafico: ['cian', `<path ${S} d="M9 40h10v16H9zM23 32h10v24H23z"/><path ${F} d="M37 23h10v33H37z"/><path ${line('#ffe27a', 3.600)} d="M9 29l13-10 9 5L51 8M51 8l-8 .5M51 8l-1 8"/>`],
  nube: ['plata', `<path ${F} d="M18 38C8 38 5 25 15 22c1-11 17-15 23-5 10-3 19 5 16 13-1 5-5 8-10 8z"/><path ${line('#5b9df5', 4)} d="M20 45l-3 8M32 45l-3 10M44 45l-3 8"/>`],
  lupa: ['azul', `<path ${line('url(#s)', 8)} d="M42 42l13 13"/><circle cx="27" cy="27" r="19" ${F}/><circle cx="27" cy="27" r="14" fill="#eef5ff"/>${at(13.500, 12.500, .43, `<circle cx="32" cy="20" r="11" ${S}/><path ${S} d="M10 56c0-14 8-22 22-22s22 8 22 22z"/>`)}`],
  brote: ['verde', `<path ${S} d="M14 44h36l-4 14H18z"/><path fill="#7a4a22" d="M12 40h40v6H12z"/><path ${line('url(#m)', 4)} d="M32 41V24"/><path ${F} d="M32 27C30 13 20 8 7 9c0 13 10 21 25 18zM32 24c1-12 10-18 24-18 1 12-8 20-24 18z"/>`]
};
/* banderas: franjas simples sobre un mástil */
const flag = (g) => ['azul', `<path ${line('#dfe6f2', 4)} d="M9 7v51"/><g>${g}</g><path fill="#fff" opacity=".13" d="M11 10h46v11c-16-5-30 6-46 1z"/>`], hz = (...c) => c.map(([f, y, h]) => `<path fill="${f}" d="M11 ${y}h46v${h}H11z"/>`).join(''), vt = (...c) => c.map(([f, x, w]) => `<path fill="${f}" d="M${x} 10h${w}v34H${x}z"/>`).join('');
Object.assign(M, {
  f_eng: flag(hz(['#fff', 10, 34]) + '<path fill="#d6273a" d="M30 10h8v34h-8zM11 23h46v8H11z"/>'), f_ita: flag(vt(['#199a55', 11, 15.400], ['#fff', 26.400, 15.300], ['#d8333f', 41.700, 15.300])), f_fra: flag(vt(['#2450b8', 11, 15.400], ['#fff', 26.400, 15.300], ['#e0374a', 41.700, 15.300])), f_mex: flag(vt(['#0f8a4b', 11, 15.400], ['#fff', 26.400, 15.300], ['#d8333f', 41.700, 15.300]) + '<circle cx="34" cy="27" r="4" fill="#a8763a"/>'),
  f_esp: flag(hz(['#c8202f', 10, 34], ['#f8c630', 18.500, 17]) + '<rect x="18" y="22.500" width="7" height="9" rx="2" fill="#c8202f"/>'), f_ale: flag(hz(['#17181c', 10, 11.400], ['#d62a35', 21.400, 11.300], ['#f8c630', 32.700, 11.300])), f_hol: flag(hz(['#c22c3c', 10, 11.400], ['#fff', 21.400, 11.300], ['#2450a8', 32.700, 11.300])),
  f_por: flag(vt(['#13784a', 11, 18], ['#d8303c', 29, 28]) + '<circle cx="29" cy="27" r="7" fill="#f8c630"/><path fill="#d8303c" d="M25.500 23h7v5c0 3-2 4-3.500 4.700-1.500-.7-3.500-1.700-3.500-4.700z"/>'), f_bra: flag(hz(['#159a52', 10, 34]) + '<path fill="#fbd12f" d="M34 14l18 13-18 13-18-13z"/><circle cx="34" cy="27" r="7" fill="#264a9c"/>'), f_chi: flag(hz(['#fff', 10, 17], ['#d8303c', 27, 17]) + `<path fill="#2450a8" d="M11 10h17v17H11z"/><path fill="#fff" d="${starP}" transform="translate(13 12) scale(.2)"/>`)
});

const lbl = (n) => n >= 1e6 ? n / 1e6 + 'M' : n >= 1e4 ? n / 1e3 + 'K' : String(n);
function svg(k, n, T) {
  const [pal, g] = (T || M)[k], c = P[pal], t = n > 1 ? lbl(n) : '', w = 14 + t.length * 11;
  const gr = (id, a, b, d) => `<linearGradient id="${id}" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="${a}"/><stop offset="${d || 1}" stop-color="${b}"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><defs>${gr('m', c[0], c[1], .62)}${gr('s', c[1], c[2])}${gr('bg', c[3], c[4])}<radialGradient id="b" cx=".35" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset="1" stop-color="#b9c1d0"/></radialGradient></defs><rect width="96" height="96" fill="url(#bg)"/><g transform="translate(${t ? 13 : 14} ${t ? 9 : 14}) scale(${t ? 1.03 : 1.06})">${g}</g>${t ? `<rect x="${92 - w}" y="68" width="${w}" height="24" rx="8" fill="#0c0d12"/><text x="${92 - w / 2}" y="86" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="18" fill="${c[0]}">${t}</text>` : ''}</svg>`;
}
module.exports = { M };
if (require.main === module) {
  const J = require('../journeysave.js');
  const gen = (dir, L, ic, T) => {
    fs.mkdirSync(dir, { recursive: true }); fs.readdirSync(dir).forEach((f) => fs.unlinkSync(path.join(dir, f)));
    const done = new Set();
    for (const x of L) { const f = ic(x); if (done.has(f)) continue; done.add(f); const m = /^([a-z0-9_]+?)(?:-(\d+))?\.svg$/.exec(f); fs.writeFileSync(path.join(dir, f), svg(m[1], +m[2] || 0, T)); }
    console.log(done.size + ' íconos en ' + path.basename(dir));
  };
  gen(out, A.concat(B), icon, M); gen(path.join(__dirname, '..', 'img', 'f17'), J.LIST, J.icon, M); for (const g of require('../rexach.js').GAMES) gen(path.join(__dirname, '..', 'img', g.img), g.L, (x) => x[3] + '.svg', M);
}
