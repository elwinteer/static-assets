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
        out.push({ id: String(x.name), n: loc(dp.name) || String(x.name), d: loc(dp.desc), h: +(dp.hidden || 0) ? 1 : 0, ic: CDN(app, dp.icon), icg: CDN(app, dp.icon_gray), stat: String(sid), bit: +(x.bit != null ? x.bit : b) });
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
    return { id: a.id, n: a.n, d: a.d, h: a.h, ic: a.ic, icg: a.icg, u: u ? 1 : 0, t };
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

/* ---------- juegos del Catálogo: emulador de Steam en la carpeta del juego ---------- */
function findAppId(fs, path, exe) {
  let d = path.dirname(exe);
  for (let k = 0; k < 4 && d; k++) {
    for (const f of [['steam_appid.txt'], ['steam_settings', 'steam_appid.txt']]) { try { const v = fs.readFileSync(path.join(d, ...f), 'utf8').trim().match(/^\d{2,8}/); if (v) return { app: v[0], dir: d }; } catch (e) {} }
    for (const f of ['steam_emu.ini', 'cream_api.ini', 'ColdClientLoader.ini', path.join('steam_settings', 'configs.app.ini')]) { try { const v = /appid\s*=\s*(\d{2,8})/i.exec(fs.readFileSync(path.join(d, f), 'utf8')); if (v) return { app: v[1], dir: d }; } catch (e) {} }
    const p = path.dirname(d); if (p === d) break; d = p;
  }
  return null;
}
function iniParse(t) { const o = {}; let cur = null; for (const l of String(t).split(/\r?\n/)) { const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = {}; continue; } const kv = /^\s*([^=;#]+?)\s*=\s*(.*?)\s*$/.exec(l); if (kv && cur) cur[kv[1].toLowerCase()] = kv[2]; } return o; }
function emuUnlocks(fs, path, env, app, dir) {
  const U = {}, put = (id, t) => { if (id && !U[id]) U[id] = +t || 1; };
  const A = env.APPDATA || '', P = env.PUBLIC || 'C:\\Users\\Public', L = env.LOCALAPPDATA || '';
  const jsons = [path.join(A, 'Goldberg SteamEmu Saves', app, 'achievements.json'), path.join(A, 'GSE Saves', app, 'achievements.json'), path.join(dir, 'steam_settings', 'saves', app, 'achievements.json'), path.join(dir, 'steam_saves', app, 'achievements.json'), path.join(A, 'EMPRESS', app, 'remote', app, 'achievements.json'), path.join(P, 'Documents', 'EMPRESS', app, 'remote', app, 'achievements.json')];
  for (const f of jsons) { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (Array.isArray(j)) j.forEach((x) => { if (x && (x.earned || x.achieved)) put(x.name || x.id, x.earned_time || x.time); }); else for (const k in j) { const x = j[k]; if (x && (x.earned || x.achieved || x.Achieved)) put(k, x.earned_time || x.time || x.UnlockTime); } } catch (e) {} }
  const inis = [path.join(P, 'Documents', 'Steam', 'CODEX', app, 'achievements.ini'), path.join(A, 'Steam', 'CODEX', app, 'achievements.ini'), path.join(P, 'Documents', 'Steam', 'RUNE', app, 'achievements.ini'), path.join(A, 'Steam', 'RUNE', app, 'achievements.ini'), path.join(P, 'Documents', 'OnlineFix', app, 'Stats', 'Achievements.ini'), path.join(L, 'SKIDROW', app, 'achievements.ini'), path.join(dir, 'achievements.ini')];
  for (const f of inis) { try { const o = iniParse(fs.readFileSync(f, 'utf8')); for (const k in o) { if (/^steam|^achievements$/i.test(k)) continue; const x = o[k]; if (/^(1|true)$/i.test(x.achieved || x.unlocked || '')) put(k, x.unlocktime || x.timestamp || x.time); } } catch (e) {} }
  return U;
}
function emuSchema(fs, path, dir, app) {
  for (const f of [path.join(dir, 'steam_settings', 'achievements.json'), path.join(dir, 'achievements.json')]) {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (!Array.isArray(j)) continue;
      const ic = (v) => v ? (/^https?:/.test(v) ? v : /[\\/]/.test(v) ? '' : CDN(app, v)) : '';
      return j.filter((x) => x && x.name).map((x) => ({ id: String(x.name), n: loc(x.displayName) || String(x.name), d: loc(x.description), h: +(x.hidden || 0) ? 1 : 0, ic: ic(x.icon), icg: ic(x.icongray || x.icon_gray) }));
    } catch (e) {}
  }
  return null;
}
function emuLocal(fs, path, env, exe) {
  const f = findAppId(fs, path, exe); if (!f) return null;
  const U = emuUnlocks(fs, path, env, f.app, f.dir), sch = emuSchema(fs, path, f.dir, f.app);
  if (!sch && !Object.keys(U).length) return { app: f.app, list: null };
  const base = sch || Object.keys(U).map((id) => ({ id, n: id.replace(/^(ACH|ACHIEVEMENT|NEW_ACHIEVEMENT)_?/i, '').replace(/_/g, ' ').toLowerCase().replace(/(^| )\S/g, (c) => c.toUpperCase()), d: '', h: 0, ic: '', icg: '' }));
  return { app: f.app, list: base.map((a) => ({ ...a, u: U[a.id] ? 1 : 0, t: U[a.id] > 1 ? U[a.id] : 0 })), partial: !sch };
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
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const POS = [
  /\b(complete[ds]?|completing|finish(e[ds])?|beat(en)?|clear(ed)?|conquer(ed)?)\b[^.]{0,30}\b(main |the )*(story|game|campaign|adventure|journey|playthrough)\b/,
  /\b(roll|see|saw|watch(ed)?|reach(ed)?)\b[^.]{0,12}\b(the )?(end )?credits\b/,
  /\b(defeat(ed)?|kill(ed)?|beat|destroy(ed)?|vanquish(ed)?)\b[^.]{0,20}\bfinal boss\b/,
  /\b(complete[ds]?|finish(e[ds])?)\b[^.]{0,12}\b(the )?(final|last) (chapter|mission|act|level|quest)\b/,
  /\b(reach(ed)?|see|saw|get|got|achieve[ds]?|unlock(ed)?)\b[^.]{0,30}\bending\b/,
  /^(the end|fin|the final chapter|ending|epilogue|credits)$/,
  /\b(complet(a|aste|ar|o|ada)|termin(a|aste|ar|o|ado)|finaliz(a|aste|ar|o)|super(a|aste|ar)|venc(e|iste|er))\b[^.]{0,30}\b(la )?(historia|campana|aventura|juego|trama)\b/,
  /\b(derrota|derrotaste|derrotar|vence|venciste)\b[^.]{0,20}\bjefe final\b/,
  /\b(ver|viste|llega(ste|r)? a)\b[^.]{0,12}\b(los )?creditos\b/,
  /\b(complet(a|aste|ar)|termin(a|aste|ar))\b[^.]{0,12}\b(el )?(ultimo|capitulo final|acto final)\b/
];
const NEG = /\b(hard(er|est)?|difficult|dificil|nightmare|pesadilla|insane|veteran|legendary|legendario|brutal|extreme|realistic|realista|grounded|survival|survivor|hardcore|ironman|permadeath|death march|master|expert|maximo|maxima)\b|\b(without|sin|under \d|en menos|less than|in \d+|speed ?run|no damage|no deaths?|sin morir|sin danos?|pacifist|stealth only)\b|100 ?%|\b(all|every|each|todos|todas|cada)\b|\bnew game ?\+|\bng ?\+|\bplus\b|\bsecond time|\btwice|\bagain\b|\bco-?op|\bcooperativ|\bonline\b|\bdlc\b|\bexpansion\b|\bexpansi[oó]n\b|\bperfect|\btrue ending|\bsecret ending|\bfinal secreto|\bverdadero final|\bbad ending|\bmal final|\bgood ending|\bbuen final|\balternat|\bprologue|\bprologo|\btutorial|\bdemo\b|\bchapter [1-9]\b|\bcapitulo [1-9]\b|\bact [1-9i]+\b|\bpart [1-9i]+\b|\bdifficulty|\bdificultad/;
const NEG_OK = /\b(any|cualquier) (difficulty|dificultad)\b/;
function storyPick(list, pct) {
  if (!Array.isArray(list) || list.length < 3) return null;
  const c = [];
  for (const a of list) {
    const tx = fold(a.n) + ' | ' + fold(a.d);
    if (!POS.some((r) => r.test(fold(a.n)) || r.test(fold(a.d)))) continue;
    if (NEG.test(tx) && !NEG_OK.test(tx)) continue;
    const p = typeof a.p === 'number' ? a.p : pct && typeof pct[a.id] === 'number' ? pct[a.id] : undefined;
    if (p !== undefined && p > 92) continue;
    const sc = (/\b(story|historia|campaign|campana|credits|creditos)\b/.test(tx) ? 3 : 0) + (/\bfinal boss|jefe final|the end\b/.test(tx) ? 2 : 0) + (p !== undefined ? p / 100 : 0);
    c.push({ id: a.id, sc });
  }
  return c.length ? c.sort((x, y) => y.sc - x.sc).map((x) => x.id) : null;
}

module.exports = { parseBinKV, steamSchema, steamUser, steamMerge, steamAccount, steamLocal, steamXml, findAppId, emuUnlocks, emuSchema, emuLocal, iniParse, xbList, epList, EPQ_SCHEMA, EPQ_USER, storyPick, fold };
