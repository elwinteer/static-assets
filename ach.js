'use strict';
/* Logros de todas las plataformas: Steam (archivos locales + perfil público), juegos del Catálogo
   (archivos locales del emulador de Steam), Xbox y Epic (con la sesión guardada), y detección
   del logro que marca el final de la historia. Sin dependencias de Electron: se le pasan fs, path
   y una función fetch, así se puede probar aparte. */

/* ---------- KeyValues binario de Steam (appcache/stats/*.bin) ---------- */
function parseBinKV(buf) {
  let i = 0;
  const cstr = () => { const s = i; while (i < buf.length && buf[i] !== 0) i++; const t = buf.toString('utf8', s, i); i++; return t; };
  const map = () => {
    const o = {};
    while (i < buf.length) {
      const t = buf[i++];
      if (t === 8 || t === 11) break;
      const k = cstr();
      if (t === 0) o[k] = map();
      else if (t === 1) o[k] = cstr();
      else if (t === 2 || t === 4 || t === 6) { o[k] = buf.readInt32LE(i); i += 4; }
      else if (t === 3) { o[k] = buf.readFloatLE(i); i += 4; }
      else if (t === 7 || t === 10) { o[k] = Number(buf.readBigUInt64LE(i)); i += 8; }
      else if (t === 5) { const s = i; while (i + 1 < buf.length && (buf[i] || buf[i + 1])) i += 2; o[k] = buf.toString('utf16le', s, i); i += 2; }
      else break;
    }
    return o;
  };
  return map();
}
const isObj = (x) => x && typeof x === 'object';
/* busca en todo el árbol los nodos que cumplen f */
function walk(o, f, out = [], k = '') { if (!isObj(o)) return out; if (f(o, k)) out.push([k, o]); for (const c in o) if (isObj(o[c])) walk(o[c], f, out, c); return out; }
/* nombre en inglés, solo si es distinto del que se muestra: sirve para reconocer logros puntuales en cualquier idioma */
const enOf = (v, n) => { const e = v && typeof v === 'object' && v.english ? String(v.english) : ''; return e && e !== n ? { en: e } : {}; };
const LANGS = ['latam', 'spanish', 'english'];
function loc(v) {
  if (v == null) return '';
  if (typeof v !== 'object') return String(v);
  for (const l of LANGS) if (v[l]) return String(v[l]);
  for (const k in v) if (typeof v[k] === 'string' && v[k]) return v[k];
  return '';
}
const CDN = (app, ic) => ic ? (/^https?:/.test(ic) ? ic : 'https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/' + app + '/' + ic) : '';

/* esquema (UserGameStatsSchema_<app>.bin) -> [{id,n,d,h,ic,icg,stat,bit}] */
function steamSchema(buf, app) {
  const kv = parseBinKV(buf), out = [];
  for (const [, stats] of walk(kv, (_o, k) => k === 'stats')) {
    for (const sid in stats) {
      const st = stats[sid]; if (!isObj(st) || !isObj(st.bits)) continue;
      for (const b in st.bits) {
        const x = st.bits[b]; if (!isObj(x) || !x.name) continue;
        const dp = x.display || {};
        out.push({ id: String(x.name), n: loc(dp.name) || String(x.name), d: loc(dp.desc), h: +(dp.hidden || 0) ? 1 : 0, ic: CDN(app, dp.icon), icg: CDN(app, dp.icon_gray), stat: String(sid), bit: +(x.bit != null ? x.bit : b), ...enOf(dp.name, loc(dp.name)) });
      }
    }
  }
  return out;
}
/* progreso (UserGameStats_<cuenta>_<app>.bin) -> {stat:{data,times:{bit:ts}}} */
function steamUser(buf) {
  const kv = parseBinKV(buf), out = {};
  for (const [k, o] of walk(kv, (o) => typeof o.data === 'number')) out[k] = { data: o.data >>> 0, times: isObj(o.AchievementTimes) ? o.AchievementTimes : {} };
  return out;
}
function steamMerge(schema, user) {
  return schema.map((a) => {
    const s = user[a.stat], u = !!(s && (s.data >>> (a.bit % 32)) & 1);
    const t = u && s.times ? +(s.times[a.bit] || s.times[String(a.bit)] || 0) : 0;
    return { id: a.id, n: a.n, d: a.d, h: a.h, ic: a.ic, icg: a.icg, u: u ? 1 : 0, t, ...(a.en ? { en: a.en } : {}) };
  });
}
/* cuenta de Steam más reciente de loginusers.vdf -> {id64, acc} */
function steamAccount(fs, path, root) {
  try {
    const t = fs.readFileSync(path.join(root, 'config', 'loginusers.vdf'), 'utf8');
    let best = null;
    for (const m of t.matchAll(/"(\d{17})"\s*\{([^}]*)\}/g)) { const rec = /"MostRecent"\s+"1"/i.test(m[2]); const ts = +((/"Timestamp"\s+"(\d+)"/.exec(m[2]) || [])[1] || 0); if (!best || rec || ts > best.ts && !best.rec) best = { id: m[1], ts, rec }; }
    if (best) return { id64: best.id, acc: String(BigInt(best.id) - 76561197960265728n) };
  } catch (e) {}
  return null;
}
function steamLocal(fs, path, root, app, acc) {
  const dir = path.join(root, 'appcache', 'stats');
  let sch; try { sch = fs.readFileSync(path.join(dir, 'UserGameStatsSchema_' + app + '.bin')); } catch (e) { return null; }
  const schema = steamSchema(sch, app); if (!schema.length) return { list: [] };
  let ub = null;
  if (acc) { try { ub = fs.readFileSync(path.join(dir, 'UserGameStats_' + acc + '_' + app + '.bin')); } catch (e) {} }
  if (!ub) { try { const fl = fs.readdirSync(dir).filter((f) => f.endsWith('_' + app + '.bin') && f.startsWith('UserGameStats_')).map((f) => [f, fs.statSync(path.join(dir, f)).mtimeMs]).sort((a, b) => b[1] - a[1]); if (fl[0]) ub = fs.readFileSync(path.join(dir, fl[0][0])); } catch (e) {} }
  return { list: steamMerge(schema, ub ? steamUser(ub) : {}), local: !!ub };
}
/* perfil público: /stats/<app>/achievements/?xml=1 */
function steamXml(t) {
  const out = [], tag = (b, n) => { const m = new RegExp('<' + n + '>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</' + n + '>').exec(b); return m ? m[1].trim() : ''; };
  for (const m of String(t).matchAll(/<achievement closed="(\d)">([\s\S]*?)<\/achievement>/g)) {
    const b = m[2];
    out.push({ id: tag(b, 'apiname') || tag(b, 'name'), n: tag(b, 'name'), d: tag(b, 'description'), h: 0, ic: tag(b, 'iconClosed'), icg: tag(b, 'iconOpen'), u: m[1] === '1' ? 1 : 0, t: +tag(b, 'unlockTimestamp') || 0 });
  }
  return out;
}

/* busca un logro por su nombre en inglés (en: {idEnMinúsculas: nombre} para listas que no lo traen) */
const nmKey = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
function findAch(list, name, en) {
  const k = nmKey(name); if (!k) return null;
  return (list || []).find((a) => nmKey(a.en || (en && en[String(a.id).toLowerCase()]) || a.n) === k) || (list || []).find((a) => nmKey(a.n) === k) || null;
}
/* ---------- juegos del Catálogo: emulador de Steam en la carpeta del juego ---------- */
function findAppId(fs, path, exe) {
  const ls = (d) => { try { return fs.readdirSync(d); } catch (e) { return []; } };
  const ini = (d) => { for (const f of ['steam_emu.ini', 'OnlineFix.ini', 'cream_api.ini', 'ColdClientLoader.ini', 'steam_api.ini', path.join('steam_settings', 'configs.app.ini')]) { try { const v = /appid\s*=\s*0*([1-9]\d{1,7})(?!\d)/i.exec(fs.readFileSync(path.join(d, f), 'utf8')); if (v) return v[1]; } catch (e) {} } return ''; };
  const txt = (d) => { for (const f of [['steam_appid.txt'], ['steam_settings', 'steam_appid.txt']]) { try { const v = fs.readFileSync(path.join(d, ...f), 'utf8').trim().match(/^\d{2,8}/); if (v && v[0] !== '480') return v[0]; } catch (e) {} } return ''; };
  /* el .ini del emulador manda: el steam_appid.txt a veces trae un número de relleno (480 u otro) */
  let d = path.dirname(exe);
  for (let k = 0; k < 4 && d; k++) {
    const sub = [];
    /* Unity: <Juego>_Data/Plugins/x86_64 */
    if (k === 0) for (const n of ls(d)) if (/_Data$/i.test(n)) sub.push(path.join(d, n, 'Plugins', 'x86_64'), path.join(d, n, 'Plugins', 'x86'), path.join(d, n, 'Plugins'));
    /* Unreal: Engine/Binaries/ThirdParty/Steamworks/<versión>/Win64 */
    const sw = path.join(d, 'Engine', 'Binaries', 'ThirdParty', 'Steamworks'); for (const n of ls(sw)) sub.push(path.join(sw, n, 'Win64'), path.join(sw, n, 'Win32'));
    for (const x of [d, ...sub]) { const v = ini(x); if (v) return { app: v, dir: x }; }
    for (const x of [d, ...sub]) { const v = txt(x); if (v) return { app: v, dir: x }; }
    const p = path.dirname(d); if (p === d) break; d = p;
  }
  /* Razor1911 no deja el número de Steam en ningún archivo: se reconoce por el programa */
  const rz = RZR[path.basename(exe).toLowerCase()];
  if (rz) { d = path.dirname(exe); if (['1911.dll', 'steam_api64.dll.rzr', 'steam_api.dll.rzr'].some((f) => { try { return fs.statSync(path.join(d, f)).isFile(); } catch (e) { return false; } })) return { app: rz.app, dir: d }; }
  /* Goldberg sin ninguna configuración: no sabe qué juego es ni qué logros tiene. mk = hay que crearle steam_settings */
  const gb = GBN[path.basename(exe).toLowerCase()];
  if (gb) { d = path.join(path.dirname(exe), ...gb.dir); try { if (/steam_settings/.test(fs.readFileSync(path.join(d, 'steam_api64.dll'), 'latin1'))) return { app: gb.app, dir: d, mk: 1 }; } catch (e) {} }
  return null;
}
const GBN = { 'youtubers life 2.exe': { app: '1493760', dir: ['Youtubers Life 2_Data', 'Plugins', 'x86_64'] } };
const RZR = { 'rdr.exe': { app: '2668510', dir: 'Red Dead Redemption' }, 'playrdr.exe': { app: '2668510', dir: 'Red Dead Redemption' } };
function iniParse(t) { const o = {}; let cur = null; for (const l of String(t).split(/\r?\n/)) { const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = {}; continue; } const kv = /^\s*([^=;#]+?)\s*=\s*(.*?)\s*$/.exec(l); if (kv && cur) cur[kv[1].toLowerCase()] = kv[2]; } return o; }
/* emulador RLD!: cada valor es un número de 32 bits en hexadecimal, con los bytes al revés */
const hex32 = (v) => /^[0-9a-f]{8}/i.test(v || '') ? Buffer.from(v.slice(0, 8), 'hex').readUInt32LE(0) : 0;
function rldUser(fs, path, dir) { try { const v = /^\s*UserName\s*=\s*(.+?)\s*$/im.exec(fs.readFileSync(path.join(dir, 'steam_api.ini'), 'latin1')); return v && !/[\\/:*?"<>|]|^\.+$/.test(v[1]) ? v[1] : 'RLD!'; } catch (e) { return 'RLD!'; } }
function emuUnlocks(fs, path, env, app, dir) {
  const U = {}, put = (id, t) => { if (id && !U[id]) U[id] = +t || 1; };
  const A = env.APPDATA || '', P = env.PUBLIC || 'C:\\Users\\Public', L = env.LOCALAPPDATA || '';
  const PD = env.PROGRAMDATA || 'C:\\ProgramData', D = env.USERPROFILE ? path.join(env.USERPROFILE, 'Documents') : '';
  const jsons = [path.join(A, 'Goldberg SteamEmu Saves', app, 'achievements.json'), path.join(A, 'GSE Saves', app, 'achievements.json'), path.join(dir, 'steam_settings', 'saves', app, 'achievements.json'), path.join(dir, 'steam_saves', app, 'achievements.json'), path.join(A, 'EMPRESS', app, 'remote', app, 'achievements.json'), path.join(P, 'Documents', 'EMPRESS', app, 'remote', app, 'achievements.json'), path.join(dir, 'steam_settings', 'saves', 'achievements.json')];
  for (const f of jsons) { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (Array.isArray(j)) j.forEach((x) => { if (x && (x.earned || x.achieved)) put(x.name || x.id, x.earned_time || x.time); }); else for (const k in j) { const x = j[k]; if (x && (x.earned || x.achieved || x.Achieved)) put(k, x.earned_time || x.time || x.UnlockTime); } } catch (e) {} }
  /* Razor1911: "<id> <0|1> <fecha>" por línea */
  const rzd = path.join(A, '.1911'), rzn = Object.values(RZR).filter((x) => x.app === app).map((x) => x.dir);
  for (const f of [path.join(rzd, app, 'achievement'), ...rzn.slice(0, 1).flatMap((n) => [path.join(rzd, n, 'achievement'), path.join(rzd, n, app, 'achievement'), path.join(rzd, n, 'title', 'achievement')])]) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = /^(\S+)\s+1\s+(\d+)\s*$/.exec(l.trim()); if (m) put(m[1], +m[2] > 1e9 ? m[2] : 0); } } catch (e) {} }
  const inis = [path.join(P, 'Documents', 'Steam', 'CODEX', app, 'achievements.ini'), path.join(A, 'Steam', 'CODEX', app, 'achievements.ini'), path.join(P, 'Documents', 'Steam', 'RUNE', app, 'achievements.ini'), path.join(A, 'Steam', 'RUNE', app, 'achievements.ini'), path.join(P, 'Documents', 'OnlineFix', app, 'Stats', 'Achievements.ini'), path.join(L, 'SKIDROW', app, 'achievements.ini'), path.join(dir, 'achievements.ini'), path.join(PD, 'RLD!', app, 'achievements.ini'), path.join(PD, 'Steam', 'Player', app, 'stats', 'achievements.ini'), path.join(PD, 'Steam', 'dodi', app, 'stats', 'achievements.ini'), ...[...new Set(['RLD!', rldUser(fs, path, dir)])].map((u) => path.join(PD, 'Steam', u, app, 'stats', 'achievements.ini')), path.join(A, 'CreamAPI', app, 'stats', 'CreamAPI.Achievements.cfg'), path.join(D, 'SKIDROW', app, 'SteamEmu', 'UserStats', 'achiev.ini'), path.join(dir, 'SteamData', 'user_stats.ini'), path.join(dir, 'SteamEmu', 'UserStats', 'achiev.ini'), path.join(A, 'Steam', 'TENOKE', app, 'achievements.ini'), path.join(dir, 'Profile', 'achievements.ini')];
  for (const f of inis) { try { const o = iniParse(fs.readFileSync(f, 'utf8')); for (const k in o) { const x = o[k]; if (/^(achievements|achievement|steamachievements|unlocked)$/i.test(k)) { for (const n in x) { if (/^count$|^\d+$/.test(n)) continue; const v = String(x[n]); const tm = /time\s*=\s*(\d+)/i.exec(v); if (/^(1|true)\b/i.test(v) || /unlocked\s*=\s*true/i.test(v)) put(n, tm ? tm[1] : 0); } continue; } if (/^steam/i.test(k)) continue; if (x.state && hex32(x.state) === 1) { const t = hex32(x.time); put(k, t > 1e9 && t < 4e9 ? t : 0); continue; } if (/^(1|true)$/i.test(x.achieved || x.unlocked || '')) put(k, x.unlocktime || x.timestamp || x.time); } } catch (e) {} }
  return U;
}
function emuSchema(fs, path, dir, app) {
  for (const f of [path.join(dir, 'steam_settings', 'achievements.json'), path.join(dir, 'achievements.json')]) {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (!Array.isArray(j)) continue;
      const ic = (v) => { v = String(v || '').replace(/^achievement_images[\\/]/, ''); return v ? (/^https?:/.test(v) ? v : /[\\/]/.test(v) ? '' : 'https://shared.fastly.steamstatic.com/community_assets/images/apps/' + app + '/' + v) : ''; };
      return j.filter((x) => x && x.name).map((x) => ({ id: String(x.name), n: loc(x.displayName) || String(x.name), d: loc(x.description), h: +(x.hidden || 0) ? 1 : 0, ic: ic(x.icon), icg: ic(x.icongray || x.icon_gray), ...enOf(x.displayName, loc(x.displayName)) }));
    } catch (e) {}
  }
  return null;
}
function emuLocal(fs, path, env, exe) {
  const f = findAppId(fs, path, exe); if (!f) return null;
  const U = emuUnlocks(fs, path, env, f.app, f.dir), sch = emuSchema(fs, path, f.dir, f.app);
  if (!sch && !Object.keys(U).length) return { app: f.app, list: null };
  const base = sch || Object.keys(U).map((id) => ({ id, n: id.replace(/^(ACH|ACHIEVEMENT|NEW_ACHIEVEMENT)_?/i, '').replace(/_/g, ' ').toLowerCase().replace(/(^| )\S/g, (c) => c.toUpperCase()), d: '', h: 0, ic: '', icg: '' }));
  const UL = {}; for (const k in U) UL[k.toLowerCase()] = U[k]; const gu = (id) => U[id] || UL[String(id).toLowerCase()] || 0;
  return { app: f.app, list: base.map((a) => ({ ...a, u: gu(a.id) ? 1 : 0, t: gu(a.id) > 1 ? gu(a.id) : 0 })), partial: !sch };
}

/* ---------- Xbox ---------- */
function xbList(j) {
  return ((j && j.achievements) || []).map((a) => {
    const ic = (a.mediaAssets || []).find((m) => /icon/i.test(m.type || m.name || '')) || (a.mediaAssets || [])[0] || {};
    const u = /achieved/i.test(a.progressState || ''), t = u && a.progression && a.progression.timeUnlocked ? Math.floor(Date.parse(a.progression.timeUnlocked) / 1000) || 0 : 0;
    return { id: String(a.id), n: a.name || '', d: (u ? a.description : a.lockedDescription) || a.description || '', h: a.isSecret ? 1 : 0, ic: ic.url || '', icg: '', u: u ? 1 : 0, t: t > 0 ? t : 0, p: a.rarity && typeof a.rarity.currentPercentage === 'number' ? a.rarity.currentPercentage : undefined };
  });
}

/* ---------- Epic ---------- */
/* GOG: respuesta de gameplay.gog.com/clients/<clientId>/users/<userId>/achievements */
function gogList(j) {
  return ((j && j.items) || []).map((a) => {
    const t = a.date_unlocked ? Math.floor(Date.parse(a.date_unlocked) / 1000) || 1 : 0;
    return { id: String(a.achievement_key || a.achievement_id || a.name), n: a.name || '', d: a.description || '', h: a.visible === false ? 1 : 0, ic: a.image_url_unlocked || '', icg: a.image_url_locked || a.image_url_unlocked || '', u: t ? 1 : 0, t: t > 1 ? t : 0, p: typeof a.rarity === 'number' ? Math.round(a.rarity * 10) / 10 : undefined };
  }).filter((a) => a.id);
}
const EPQ_SCHEMA = 'query($sandboxId:String!,$locale:String!){Achievement{productAchievementsRecordBySandbox(sandboxId:$sandboxId,locale:$locale){achievements{achievement{name hidden unlockedDisplayName lockedDisplayName unlockedDescription lockedDescription unlockedIconLink lockedIconLink rarity{percent}}}}}}';
const EPQ_USER = 'query($epicAccountId:String!,$sandboxId:String!){PlayerAchievement{playerAchievementGameRecordsBySandbox(epicAccountId:$epicAccountId,sandboxId:$sandboxId){records{playerAchievements{playerAchievement{achievementName unlocked unlockDate}}}}}}';
function epList(sj, uj) {
  const rec = sj && sj.data && sj.data.Achievement && sj.data.Achievement.productAchievementsRecordBySandbox;
  const ach = ((rec && rec.achievements) || []).map((x) => x && x.achievement).filter(Boolean);
  const U = {};
  const recs = (uj && uj.data && uj.data.PlayerAchievement && uj.data.PlayerAchievement.playerAchievementGameRecordsBySandbox && uj.data.PlayerAchievement.playerAchievementGameRecordsBySandbox.records) || [];
  for (const r of recs) for (const p of (r.playerAchievements || [])) { const a = p && p.playerAchievement; if (a && a.unlocked) U[a.achievementName] = Math.floor(Date.parse(a.unlockDate) / 1000) || 1; }
  return ach.map((a) => ({ id: a.name, n: (U[a.name] ? a.unlockedDisplayName : a.lockedDisplayName) || a.unlockedDisplayName || a.name, d: (U[a.name] ? a.unlockedDescription : a.lockedDescription) || a.unlockedDescription || '', h: a.hidden ? 1 : 0, ic: a.unlockedIconLink || '', icg: a.lockedIconLink || '', u: U[a.name] ? 1 : 0, t: U[a.name] > 1 ? U[a.name] : 0, p: a.rarity && typeof a.rarity.percent === 'number' ? a.rarity.percent : undefined }));
}

/* ---------- logro que marca el final de la historia ---------- */
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”"«»'’]/g, '').replace(/\s+/g, ' ').trim();
const V_EN = '(complete[ds]?|completing|finish(e[ds]|ing)?|beat(en|ing)?|clear(ed|ing)?|conquer(ed)?|end(ed)?|wrap(ped)? up|see (it )?through)';
const OBJ_EN = '(the |your )?(main |entire |whole |full )?(story|campaign|adventure|journey|playthrough|storyline|story line|questline|quest line|main quest|plot|narrative|saga|tale|odyssey)';
const V_ES = '(complet(a|as|aste|ar|o|ada|ado|e)|termin(a|as|aste|ar|o|ado|e)|finaliz(a|as|aste|ar|o|ado|e)|super(a|as|aste|ar|o|ado|e)|acab(a|as|aste|ar|o|e)|venc(e|es|iste|er|io)|complete|zer(a|ou|ar)|termine)';
const OBJ_ES = '(la |el |tu )?(historia|campana|aventura|trama|modo historia|historia principal|mision principal|viaje|odisea|saga|jogo|historia do jogo)';
const POS = [
  new RegExp('\\b' + V_EN + '\\b[^.]{0,30}\\b' + OBJ_EN + '\\b'),
  new RegExp('\\b' + V_EN + '\\b[^.]{0,12}\\b(the|this) game\\b'),
  /\b(roll|see|saw|seen|watch(ed)?|reach(ed)?|view(ed)?)\b[^.]{0,15}\b(the )?(end |ending |final )?credits\b/,
  /\b(defeat(ed)?|kill(ed)?|beat|slay|slain|slew|destroy(ed)?|vanquish(ed)?|overcome|best(ed)?)\b[^.]{0,25}\b(the )?(final|last|true) (boss|enemy|foe|battle|fight|confrontation|showdown)\b/,
  /\b(complete[ds]?|finish(e[ds])?|beat|clear(ed)?|survive[ds]?|win|won)\b[^.]{0,15}\b(the )?(final|last) (chapter|mission|act|level|quest|stage|episode|day|night|battle|area|world|dungeon)\b/,
  /\b(reach(ed)?|see|saw|seen|get|got|achieve[ds]?|unlock(ed)?|witness(ed)?|experience[ds]?)\b[^.]{0,30}\bending\b/,
  /\b(reach(ed)?|arrive[ds]? at|get to|made it to)\b[^.]{0,10}\bthe end\b/,
  /^(the end|fin|fine|finale|the finale|ending|epilogue|epilogo|credits|creditos|game over|the final chapter|journey'?s end|end of the road|its over|it'?s over|mission accomplished|mision cumplida)$/,
  new RegExp('\\b' + V_ES + '\\b[^.]{0,30}\\b' + OBJ_ES + '\\b'),
  new RegExp('\\b' + V_ES + '\\b[^.]{0,12}\\b(el|este) juego\\b'),
  /\b(derrota(ste|r|do)?|venc(e|iste|er)|mata(ste|r)?|acaba(ste)? con)\b[^.]{0,25}\b(al |el )?(jefe|enemigo) final\b/,
  /\b(ver|viste|mira(ste)?|llega(ste|r)? a)\b[^.]{0,15}\b(los )?creditos( finales)?\b/,
  new RegExp('\\b' + V_ES + '\\b[^.]{0,15}\\b(el |la )?(ultimo capitulo|capitulo final|ultima mision|mision final|acto final|ultimo acto|nivel final|ultimo nivel|ultima fase|fase final|ultimo episodio|episodio final)\\b'),
  /\b(alcanza(ste|r)?|consigue|conseguiste|obten(er|iste)?|llega(ste|r)? a|ver|viste|desbloquea(ste|r)?)\b[^.]{0,25}\b(un |el |algun )?final\b/,
  /\b(llega(ste|r)? al?|hasta el) final (de la historia|del juego|de la aventura)\b/
];
const NEG = /\b(hard(er|est)?|difficult|dificil|nightmare|pesadilla|insane|veteran|legendary|legendario|brutal|extreme|realistic|realista|grounded|survival mode|hardcore|ironman|permadeath|death march|master mode|expert|maximo|maxima|deathless)\b|\b(without|sin|under \d|en menos|less than|within \d|in under|in less|speed ?run|no damage|no deaths?|sin morir|sin danos?|pacifist|stealth only|only using|solo con)\b|100 ?%|\b(every|each|cada)\b|\bnew game ?\+|\bng ?\+|\bnueva partida ?\+|\bsecond time|\b2nd time|\btwice|\btwo times|\bagain\b|\bde nuevo\b|\bco-?op|\bcooperativ|\bonline\b|\bmultiplayer|\bmultijugador|\bdlc\b|\bexpansion\b|\bperfect|\btrue ending|\bsecret ending|\bhidden ending|\bfinal secreto|\bfinal oculto|\bverdadero final|\bfinal verdadero|\bbad ending|\bmal final|\balternat|\bprologue|\bprologo|\btutorial|\bdemo\b|\bdifficulty\b|\bdificultad\b|\bendless\b|\bdaily\b|\bweekly\b|\bchallenge mode|\bmodo desafio|\barcade\b|\bboss rush\b|\bpvp\b|\branked\b|\bmatch(es)?\b|\bpartidos?\b|\bseason\b|\btemporada\b|\bcareer\b|\bcarrera\b|\btournament\b|\btorneo\b|\bcup\b|\bcopa\b|\bsandbox\b|\bcreative\b/;
const NEG_ALL = /\b(all|todos|todas)\b/;
const ALL_OK = /\b(all|todos|todas)( the| los| las)? (story|main|principal(es)?|campaign|chapters?|capitulos?|missions? (de la )?historia|story missions?|main missions?|misiones (de la historia|principales)|acts?|actos?|episodes?|episodios?)\b/;
const NEG_OK = /\b(any|cualquier) (difficulty|dificultad)\b|\b(on|en) (any|cualquier|normal|easy|story|facil|historia) (difficulty|dificultad|mode|modo)?\b/;
const ROM = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15 };
const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
const CHAP = /\b(chapter|capitulo|act|acto|episode|episodio|mission|mision|part|parte|book|libro|level|nivel|stage|fase|day|dia|night|noche|world|mundo)\s+(\d{1,3}|[ivx]{1,5}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/;
const toN = (x) => /^\d+$/.test(x) ? +x : ROM[x] || NUMW[x] || 0;
function negOf(tx) { const t2 = tx.replace(NEG_OK, ' '); if (NEG.test(t2)) return true; if (NEG_ALL.test(t2) && !ALL_OK.test(t2)) return true; return false; }
function storyPick(list, pct) {
  if (!Array.isArray(list) || list.length < 3) return null;
  const P = (a) => typeof a.p === 'number' ? a.p : pct && typeof pct[a.id] === 'number' ? pct[a.id] : undefined;
  const c = [];
  for (const a of list) {
    const n = fold(a.n), d = fold(a.d), tx = n + ' | ' + d;
    if (!POS.some((r) => r.test(n) || r.test(d))) continue;
    if (negOf(tx)) continue;
    const p = P(a);
    if (p !== undefined && p > 92) continue;
    const sc = (/\b(story|historia|campaign|campana|storyline|main quest|credits|creditos|the game|el juego|trama)\b/.test(tx) ? 4 : 0) + (/\b(final boss|last boss|jefe final|the end|ending|final)\b/.test(tx) ? 2 : 0) + (ALL_OK.test(tx) ? 1 : 0) + (p !== undefined ? p / 100 : 0);
    c.push({ id: a.id, sc });
  }
  if (c.length) return c.sort((x, y) => y.sc - x.sc).map((x) => x.id);
  /* sin texto explícito: el capítulo/acto/misión de número más alto de una serie */
  const G = {};
  for (const a of list) {
    const n = fold(a.n), d = fold(a.d), tx = n + ' | ' + d;
    const m = CHAP.exec(d) || CHAP.exec(n); if (!m) continue;
    if (negOf(tx)) continue;
    const num = toN(m[2]); if (!num) continue;
    const k = m[1].replace(/capitulo/, 'chapter').replace(/acto/, 'act').replace(/episodio/, 'episode').replace(/mision/, 'mission').replace(/parte/, 'part').replace(/libro/, 'book').replace(/nivel/, 'level').replace(/fase/, 'stage').replace(/dia/, 'day').replace(/noche/, 'night').replace(/mundo/, 'world');
    (G[k] = G[k] || []).push({ id: a.id, num, p: P(a) });
  }
  let best = null;
  for (const k in G) {
    const g = G[k], nums = new Set(g.map((x) => x.num));
    if (nums.size < 3) continue;
    const top = g.sort((x, y) => y.num - x.num)[0];
    if (top.p !== undefined && top.p > 92) continue;
    const pr = ['chapter', 'act', 'episode', 'book', 'part', 'mission', 'world', 'stage', 'level', 'day', 'night'].indexOf(k);
    if (!best || pr < best.pr) best = { id: top.id, pr };
  }
  return best ? [best.id] : null;
}

const STEND = { '2668510': /last enemy that shall be destroyed/i };
module.exports = { STEND, parseBinKV, steamSchema, steamUser, steamMerge, steamAccount, steamLocal, steamXml, findAppId, emuUnlocks, emuSchema, emuLocal, iniParse, xbList, epList, gogList, EPQ_SCHEMA, EPQ_USER, storyPick, fold, findAch };
