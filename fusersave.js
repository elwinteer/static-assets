'use strict';
/* FUSER (versión de Epic): logros oficiales leídos de la partida guardada (solo lectura). El propio juego lleva la cuenta en _achievementSaveData.
   Quedan afuera los 12 que dependen de sus servidores y el de nivel máximo, que la partida no guarda de forma directa. */
const { syncWith } = require('./flsave.js');
const NAT = { Guid: 16, DateTime: 8, Timespan: 8, Vector: 12, Rotator: 12, Quat: 16, LinearColor: 16, Color: 4, Vector2D: 8, IntPoint: 8 };
/* lector de partidas de Unreal Engine 4: devuelve objetos, listas y mapas como [clave, valor] */
function parse(b) {
  const at = b.indexOf(Buffer.from('\x09\0\0\0_profile\0', 'latin1')); if (at < 0) return null;
  let o = at;
  const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; };
  const str = () => { const n = i32(); if (!n) return ''; const z = n < 0 ? -2 * n : n; if (z > 65536 || o + z > b.length) throw new Error('texto'); const v = n < 0 ? b.toString('utf16le', o, o + z - 2) : b.toString('latin1', o, o + z - 1); o += z; return v; };
  const cnt = () => { const n = i32(); if (n < 0 || n > 200000) throw new Error('lista'); return n; };
  const sub = (t) => { if (NAT[t]) { o += NAT[t]; return null; } return props(); };
  const val = (t) => {
    switch (t) {
      case 'IntProperty': return i32();
      case 'UInt32Property': o += 4; return b.readUInt32LE(o - 4);
      case 'FloatProperty': o += 4; return b.readFloatLE(o - 4);
      case 'Int64Property': case 'UInt64Property': o += 8; return Number(b.readBigInt64LE(o - 8));
      case 'NameProperty': case 'StrProperty': case 'EnumProperty': case 'ObjectProperty': return str();
      case 'SoftObjectProperty': { const v = str(); str(); return v; }
      case 'BoolProperty': case 'ByteProperty': return b[o++];
      case 'StructProperty': return props();
    }
    throw new Error(t);
  };
  let deep = 0;
  function props() {
    if (++deep > 40) throw new Error('hondo');
    const d = {};
    for (;;) {
      const n = str(); if (n === 'None') break; if (!n) throw new Error('nombre');
      const t = str(), sz = i32(); o += 4; let x = '', y = '';
      if (t === 'BoolProperty') { d[n] = b[o]; o += 2; continue; }
      if (t === 'StructProperty') { x = str(); o += 16; } else if (/^(Array|Set|Byte|Enum)Property$/.test(t)) x = str(); else if (t === 'MapProperty') { x = str(); y = str(); }
      o++; const e = o + sz, dp = deep; if (sz < 0 || e > b.length) throw new Error('tamaño');
      try {
        if (t === 'StructProperty') d[n] = sub(x);
        else if (t === 'ByteProperty') d[n] = x === 'None' ? b[o] : str();
        else if (t === 'ArrayProperty' || t === 'SetProperty') {
          if (t === 'SetProperty') o += 4; const c = cnt();
          if (x === 'StructProperty' && t === 'ArrayProperty') { str(); str(); o += 8; const q = str(); o += 17; d[n] = Array.from({ length: c }, () => sub(q)); } else if (x !== 'ByteProperty') d[n] = Array.from({ length: c }, () => val(x));
        } else if (t === 'MapProperty') { o += 4; const c = cnt(); d[n] = Array.from({ length: c }, () => [val(x), val(y)]); } else d[n] = val(t);
      } catch (er) { deep = dp; }
      o = e;
    }
    deep--; return d;
  }
  try { return props(); } catch (e) { return null; }
}
/* actos de la campaña, en orden, por escenario */
const ACTS = [['0010', '0020', '0040', '0030', '0060', '0090'], ['0161', '0162', '0320', '0131', '0132', '0360'], ['0110', '0310', '0330', '0170', '0370', '0390'], ['0210', '0260', '0220', '0290', '0230', '0270'], ['0410', '0420', '0430', '0440', '0470', '0480'], ['0510', '0520', '0530', '0540', '0560', '0570', '0580', '0590']];
const NALL = ACTS.flat().length;
function facts(b) {
  const s = parse(b), A = s && s._achievementSaveData; if (!A) return null;
  const L = (k) => Array.isArray(s[k]) ? s[k] : [], M = {}; for (const [k, v] of L('_missionSaveData')) if (v) M[String(k).toUpperCase()] = v;
  const F = {}, n = (k) => +A[k] || 0, ms = (k) => M['M_' + k] || {};
  ACTS.forEach((l, i) => { F['esc' + (i + 1)] = ms(l[l.length - 1]).IsComplete ? 1 : 0; });
  F.cinco = ACTS.flat().filter((k) => ms(k).MaxStars >= 4.999).length;
  F.intro = L('_ftueEvents').some(([k, v]) => k && k.TagName === 'Ftue.GameplayTutorial' && /Displayed/.test(v)) ? 1 : 0;
  F.calib = n('HasCalibrated'); F.caja = n('HasCustomizedCrate'); F.kit = n('HasCustomizedStageKit'); F.solo = n('HasPlayedLongSolo');
  F.pedidos = n('CampaignRequestCombos');
  F.dDrop = n('PerfectDownbeatDrops'); F.dEj = n('PerfectDownbeatEjects'); F.dSw = n('PerfectDownbeatSwaps'); F.pDrop = n('PerfectPickupDrops'); F.pSw = n('PerfectPickupSwaps');
  F.solos = n('PerfectTimedSolos'); F.mutes = n('PerfectTimedMutes'); F.efs = n('PerfectTimedEffects'); F.trans = n('Transitions');
  F.fotos = new Set(L('_savedMoments').map((m) => m && m.uniqueName).filter(Boolean)).size;
  F.looks = Array.isArray(A.OutfitsUsedList) ? A.OutfitsUsedList.length : 0; F.kits = Array.isArray(A.StageKitsUsedList) ? A.StageKitsUsedList.length : 0;
  /* solo cuenta lo que se gana jugando, no lo de eventos ni contenido descargable */
  const un = (k) => { const c = L(k).filter(([, v]) => v && /ProgressionReward/.test(v.unlockCategory)); const u = c.filter(([, v]) => /::Unlocked/.test(v.unlockState)).length; return { u, all: u === c.length }; };
  const ins = un('_instrumentUnlockProgression'), ef = un('_audioEffectsUnlockProgression'), so = un('_songUnlockProgression'), ou = un('_outfitPartVariantUnlockProgression'), ve = un('_venueItemUnlockProgression');
  F.ins = ins.u; F.ef = ef.u; const full = (x, m) => x.all ? x.u : Math.min(x.u, m - 1);
  F.insT = full(ins, 50); F.efT = full(ef, 30); F.canc = full(so, 102); F.ropa = full(ou, 1563); F.esce = full(ve, 135);
  return F;
}
/* id, nombre, descripción, dato, meta, nombre original (para el ícono de Steam) */
const LIST = [
  ['calib', '¡Sinergia!', 'Calibra el sistema para lograr la mejor experiencia.', 'calib', 1, 'Synergize!'],
  ['intro', 'Has llegado', 'Completa la introducción.', 'intro', 1, 'You Have Arrived'],
  ['s1', 'La fiesta… está en ti', 'Completa Rhythmic Guardian.', 'esc1', 1, 'The Party...Is in You'],
  ['s2', 'Para los amantes de los corgis', "Completa Cherry Dip'd.", 'esc2', 1, 'For Corgi Lovers Worldwide'],
  ['s3', 'Viaje cósmico', 'Completa Sub Astral.', 'esc3', 1, 'Cosmic Journey'],
  ['s4', 'Competencias básicas', 'Completa Source Decay.', 'esc4', 1, 'Core Competencies'],
  ['s5', 'Compañeros de fechorías', 'Completa Ravaged Reef.', 'esc5', 1, 'Partners in Crime'],
  ['s6', 'Lleno de sorpresas', 'Completa Starglacier.', 'esc6', 1, 'Full of Surprises'],
  ['e1', 'Impecable', 'Consigue cinco estrellas en un acto de la campaña.', 'cinco', 1, 'Crushed It'],
  ['e50', 'Destinado a la grandeza', 'Consigue cinco estrellas en el 50 % de los actos de la campaña.', 'cinco', Math.ceil(NALL / 2), 'Bound for Greatness'],
  ['e100', 'Lo mejor del mundo', 'Consigue cinco estrellas en todos los actos de la campaña.', 'cinco', NALL, 'Best in the World'],
  ['ped', 'Doble o nada', 'Completa 20 combinaciones de pedidos en la campaña.', 'pedidos', 20, 'Double Down'],
  ['ins32', 'Entusiasmo irracional', 'Toca un instrumento durante 32 compases seguidos.', 'solo', 1, 'Irrational Exuberance'],
  ['dd', 'Todo es cuestión de ritmo', 'Coloca 100 discos a la perfección en el tiempo fuerte.', 'dDrop', 100, 'All in the Timing'],
  ['de', 'Menos puede ser más', 'Expulsa 100 discos a la perfección en el tiempo fuerte.', 'dEj', 100, 'Less Can Be More'],
  ['ds', 'Mueve la aguja', 'Cambia 100 discos a la perfección en el tiempo fuerte.', 'dSw', 100, 'Moving the Needle'],
  ['pd', 'Levántate y vuelve a intentarlo', 'Coloca 100 discos a la perfección en la anacrusa.', 'pDrop', 100, 'Pick Yourself Up and Try Again'],
  ['ps', 'Chocolate y mantequilla de maní', 'Cambia 100 discos a la perfección en la anacrusa.', 'pSw', 100, 'Chocolate and Peanut Butter'],
  ['so', 'Acapara los reflectores', 'Pon en solo 100 discos durante exactamente un compás.', 'solos', 100, 'Grab That Spotlight'],
  ['mu', 'Baja un poco', 'Silencia 100 discos durante exactamente un compás.', 'mutes', 100, 'Take It Down a Notch'],
  ['ef', 'Modo ensueño', 'Aplica efectos de audio a 100 discos durante un compás.', 'efs', 100, 'Go Dreamy'],
  ['tr', 'Cambios grandes y audaces', 'Ejecuta 100 transiciones.', 'trans', 100, 'Big, Bold Changes'],
  ['f1', 'Será una buena anécdota', 'Captura un momento de tu propia mezcla.', 'fotos', 1, 'This Will Make a Good Story Later'],
  ['f100', 'Que tus recuerdos sean tu pincel', 'Guarda 100 momentos distintos.', 'fotos', 100, 'Let Your Memories Be Your Brush'],
  ['caja', 'No hay fiesta sin canciones', 'Personaliza una caja de discos.', 'caja', 1, "Can't Start a Party Without Some Tunes"],
  ['kit', 'Prepara el escenario', 'Personaliza un kit de escenario.', 'kit', 1, 'Set the Stage'],
  ['i1', 'Grábalo en vinilo', 'Canjea fichas musicales por un instrumento.', 'ins', 1, 'Put It Down on Wax'],
  ['a1', 'El toque final', 'Canjea fichas musicales por un efecto de audio.', 'ef', 1, 'Add Those Sprinkles'],
  ['cT', 'Buscador de discos', 'Desbloquea todas las canciones principales.', 'canc', 102, 'Crate Digging'],
  ['iT', 'Una sabia inversión', 'Desbloquea todos los instrumentos principales.', 'insT', 50, 'A Wise Investment'],
  ['aT', 'Mis herramientas secretas', 'Desbloquea todos los efectos de audio principales.', 'efT', 30, 'My Special Secret Tools'],
  ['rT', '¡Accesorios!', 'Desbloquea todos los estilos principales.', 'ropa', 1563, 'Accessorize!'],
  ['vT', 'Amplía tus horizontes', 'Desbloquea todos los elementos de escenario principales.', 'esce', 135, 'Broaden Your Horizons'],
  ['l5', 'Te ves… diferente', 'Actúa con 5 estilos distintos.', 'looks', 5, 'You Look… Different'],
  ['k5', '¡Que entren los láseres!', 'Actúa con 5 kits de escenario distintos.', 'kits', 5, 'Cue the Lasers!']
];
const APP = '1331440';
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
/* partidas: AppData/Local/Fuser/Epic/<usuario>/FuserSave.sav */
function files(fs, path, local) {
  const out = [], ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } }, root = path.join(local, 'Fuser');
  for (const a of ls(root)) for (const u of ls(path.join(root, a))) { const f = path.join(root, a, u, 'FuserSave.sav'); try { if (fs.statSync(f).isFile()) out.push(f); } catch (e) {} }
  return out;
}
const match = (nm) => /\bfusereos(-win64-shipping)?\.exe\b/i.test(String(nm || ''));
/* ico: { nombre original normalizado: imagen } de la lista oficial de Steam */
function sync(fs, path, local, stFile, ico) {
  const l = syncWith(fs, files(fs, path, local), stFile, LIST, facts, () => '@') || LIST.map(([id, n, d]) => ({ id, n, d, h: 0, ic: '@', icg: '', u: 0, t: 0, pr: 0 }));
  return l.map((a, i) => { const p = ico && ico[norm(LIST[i][5])]; return p ? { ...a, ic: p, fb: '@' } : a; });
}
module.exports = { parse, facts, files, sync, match, norm, LIST, APP, ACTS };
