const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), os = require('os');
const A = require('../ach.js');

/* arma KeyValues binario como lo escribe Steam */
function kv(o) {
  const parts = [];
  const s = (t) => parts.push(Buffer.from(t + '\0', 'utf8'));
  const w = (obj) => {
    for (const k in obj) {
      const v = obj[k];
      if (v && typeof v === 'object') { parts.push(Buffer.from([0])); s(k); w(v); parts.push(Buffer.from([8])); }
      else if (typeof v === 'number') { parts.push(Buffer.from([2])); s(k); const b = Buffer.alloc(4); b.writeInt32LE(v); parts.push(b); }
      else { parts.push(Buffer.from([1])); s(k); s(String(v)); }
    }
  };
  w(o); parts.push(Buffer.from([8]));
  return Buffer.concat(parts);
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ach-'));

test('Steam: esquema + progreso locales', () => {
  const root = tmp(), st = path.join(root, 'appcache', 'stats'); fs.mkdirSync(st, { recursive: true });
  fs.writeFileSync(path.join(st, 'UserGameStatsSchema_570.bin'), kv({ 570: { gamename: 'X', stats: { 1: { type: 4, bits: {
    0: { name: 'ACH_A', bit: 0, display: { name: { english: 'First', latam: 'Primero' }, desc: { english: 'Do it' }, hidden: 0, icon: 'a.jpg', icon_gray: 'ag.jpg' } },
    1: { name: 'ACH_END', bit: 1, display: { name: { english: 'The End' }, desc: { english: 'Complete the story' }, hidden: '1', icon: 'b.jpg' } },
    2: { name: 'ACH_C', bit: 2, display: { name: 'Third', desc: 'x' } } } } } } }));
  fs.writeFileSync(path.join(st, 'UserGameStats_123_570.bin'), kv({ cache: { crc: 5, 1: { data: 3, AchievementTimes: { 0: 1700000000, 1: 1700100000 } } } }));
  const r = A.steamLocal(fs, path, root, '570', '123');
  assert.equal(r.list.length, 3);
  assert.deepEqual(r.list.map((a) => [a.id, a.u, a.t]), [['ACH_A', 1, 1700000000], ['ACH_END', 1, 1700100000], ['ACH_C', 0, 0]]);
  assert.equal(r.list[0].n, 'Primero');
  assert.equal(r.list[1].h, 1);
  assert.match(r.list[0].ic, /apps\/570\/a\.jpg$/);
  assert.equal((A.storyPick(r.list)||[])[0], 'ACH_END');
});

test('Steam: cuenta reciente', () => {
  const root = tmp(); fs.mkdirSync(path.join(root, 'config'));
  fs.writeFileSync(path.join(root, 'config', 'loginusers.vdf'), '"users"\n{\n "76561197960265851"\n {\n "AccountName" "a"\n "MostRecent" "0"\n }\n "76561198000000000"\n {\n "MostRecent" "1"\n }\n}');
  assert.deepEqual(A.steamAccount(fs, path, root), { id64: '76561198000000000', acc: String(76561198000000000n - 76561197960265728n) });
});

test('Steam: perfil público xml', () => {
  const x = A.steamXml('<achievements><achievement closed="1"><iconClosed><![CDATA[c.jpg]]></iconClosed><iconOpen>o.jpg</iconOpen><name><![CDATA[Fin]]></name><apiname>END</apiname><description>Beat the game</description><unlockTimestamp>1600000000</unlockTimestamp></achievement><achievement closed="0"><name>B</name><apiname>B</apiname><description>y</description></achievement></achievements>');
  assert.deepEqual(x.map((a) => [a.id, a.n, a.u, a.t]), [['END', 'Fin', 1, 1600000000], ['B', 'B', 0, 0]]);
});

test('Catálogo: appid, esquema y desbloqueos del emulador', () => {
  const d = tmp(), A_ = tmp(), P = tmp(); fs.mkdirSync(path.join(d, 'bin', 'steam_settings'), { recursive: true });
  fs.writeFileSync(path.join(d, 'bin', 'steam_settings', 'steam_appid.txt'), '1091500\n');
  fs.writeFileSync(path.join(d, 'bin', 'steam_settings', 'achievements.json'), JSON.stringify([{ name: 'A1', displayName: { english: 'Start' }, description: 'x', hidden: '0', icon: 'h.jpg' }, { name: 'A2', displayName: 'Credits', description: 'Watch the credits roll', hidden: 1 }, { name: 'A3', displayName: 'Hard', description: 'Finish the game on Very Hard' }]));
  fs.mkdirSync(path.join(A_, 'Goldberg SteamEmu Saves', '1091500'), { recursive: true });
  fs.writeFileSync(path.join(A_, 'Goldberg SteamEmu Saves', '1091500', 'achievements.json'), JSON.stringify({ A2: { earned: true, earned_time: 1650000000 } }));
  fs.mkdirSync(path.join(P, 'Documents', 'OnlineFix', '1091500', 'Stats'), { recursive: true });
  fs.writeFileSync(path.join(P, 'Documents', 'OnlineFix', '1091500', 'Stats', 'Achievements.ini'), '[A1]\nachieved=true\ntimestamp=1640000000\n');
  const r = A.emuLocal(fs, path, { APPDATA: A_, PUBLIC: P }, path.join(d, 'bin', 'game.exe'));
  assert.equal(r.app, '1091500');
  assert.deepEqual(r.list.map((a) => [a.id, a.u, a.t]), [['A1', 1, 1640000000], ['A2', 1, 1650000000], ['A3', 0, 0]]);
  assert.equal((A.storyPick(r.list)||[])[0], 'A2');
});

test('Xbox y Epic: formato', () => {
  const x = A.xbList({ achievements: [{ id: '1', name: 'Fin', description: 'Completaste la historia', lockedDescription: '?', progressState: 'Achieved', progression: { timeUnlocked: '2025-01-01T00:00:00Z' }, mediaAssets: [{ type: 'Icon', url: 'u' }], rarity: { currentPercentage: 30 } }, { id: '2', name: 'B', progressState: 'NotStarted', lockedDescription: 'L' }] });
  assert.deepEqual(x.map((a) => [a.id, a.u, a.t, a.d]), [['1', 1, 1735689600, 'Completaste la historia'], ['2', 0, 0, 'L']]);
  const e = A.epList({ data: { Achievement: { productAchievementsRecordBySandbox: { achievements: [{ achievement: { name: 'a', unlockedDisplayName: 'A', unlockedDescription: 'Beat the final boss', hidden: false, unlockedIconLink: 'i', rarity: { percent: 40 } } }, { achievement: { name: 'b', lockedDisplayName: 'B?', unlockedDisplayName: 'B' } }] } } } }, { data: { PlayerAchievement: { playerAchievementGameRecordsBySandbox: { records: [{ playerAchievements: [{ playerAchievement: { achievementName: 'a', unlocked: true, unlockDate: '2024-01-01T00:00:00Z' } }] }] } } } });
  assert.deepEqual(e.map((a) => [a.id, a.n, a.u]), [['a', 'A', 1], ['b', 'B?', 0]]);
});

test('Historia: casos reales y descartes', () => {
  const L = (...a) => a.map(([n, d, p], i) => ({ id: 'a' + i, n, d, p }));
  assert.equal((A.storyPick(L(['Choom', 'Meet Jackie', 60], ['The Star', 'Complete the main story', 25], ['Legend', 'Finish the game on Very Hard', 3], ['All', 'Unlock all achievements', 1]))||[])[0], 'a1');
  assert.equal((A.storyPick(L(['Tarnished', 'Begin', 99], ['Elden Lord', 'Achieved the "Elden Lord" ending', 20], ['Age of the Stars', 'Achieved the "Age of the Stars" ending', 10], ['x', 'y', 5]))||[])[0], 'a1');
  assert.equal((A.storyPick(L(['Uno', 'Termina el capítulo 1', 80], ['Fin', 'Completa la historia principal', 30], ['Sin morir', 'Termina el juego sin morir', 2]))||[])[0], 'a1');
  assert.equal(A.storyPick(L(['A', 'Score 100 goals', 10], ['B', 'Win a match', 80], ['C', 'Play online', 30])), null);
  assert.equal((A.storyPick(L(['A', 'Complete the game on any difficulty', 35], ['B', 'Complete the game on Hard', 9], ['C', 'x', 1]))||[])[0], 'a0');
});

test('Historia: más formas de detectarla', () => {
  const L = (...a) => a.map(([n, d, p], i) => ({ id: 'a' + i, n, d, p }));
  const pk = (...a) => (A.storyPick(L(...a)) || [])[0];
  assert.equal(pk(['Uno', 'Complete Chapter 1', 90], ['Dos', 'Complete Chapter 2', 70], ['Tres', 'Complete Chapter 3', 50], ['Cuatro', 'Complete Chapter 4 on Hard', 5], ['Cinco', 'Complete Chapter 4', 40]), 'a4');
  assert.equal(pk(['To Live or Die', 'Complete the final mission.', 30], ['B', 'Complete all side missions', 4], ['C', 'Win 10 races', 20]), 'a0');
  assert.equal(pk(['Héroe', 'Complete all story missions', 28], ['B', 'Complete all side quests', 3], ['C', 'x', 50]), 'a0');
  assert.equal(pk(['Fin del viaje', 'Terminá el juego en cualquier dificultad.', 33], ['B', 'Terminá el juego en Difícil', 5], ['C', 'y', 60]), 'a0');
  assert.equal(pk(['Credits', 'Watch the end credits', 41], ['B', 'x', 70], ['C', 'y', 60]), 'a0');
  assert.equal(pk(['Act I', 'Finish Act I', 80], ['Act II', 'Finish Act II', 60], ['Act III', 'Finish Act III', 45], ['Z', 'Finish Act III without dying', 2]), 'a2');
  assert.equal(pk(['Campeón', 'Win the cup final', 10], ['Temporada', 'Finish a season', 30], ['Gol', 'Score a goal', 90]), undefined);
  assert.equal(pk(['Single', 'Complete the single player campaign', 38], ['Coop', 'Complete the co-op campaign', 15], ['C', 'z', 70]), 'a0');
});

/* dónde deja su configuración el emulador según el motor del juego */
{
  const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), A = require('../ach.js');
  const mk = (files) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'appid-')); for (const f in files) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), files[f]); } return d; };
  test('findAppId: Unity, Unreal, OnlineFix y número de relleno', () => {
    const c = [
      [{ 'J_Data/Plugins/x86_64/steam_emu.ini': '[Settings]\nAppId=1118520\n' }, 'J.exe', '1118520'],
      [{ 'Engine/Binaries/ThirdParty/Steamworks/Steamv157/Win64/steam_emu.ini': 'AppId=2129530' }, 'Ev/Binaries/Win64/R.exe', '2129530'],
      [{ 'OnlineFix.ini': '[Main]\nRealAppId=2737070\nFakeAppId=480\n', 'steam_appid.txt': '480' }, 'L.exe', '2737070'],
      [{ 'steam_appid.txt': '6148994\r\n', 'T_Data/Plugins/x86_64/steam_emu.ini': 'AppId=760640' }, 'T.exe', '760640'],
      [{ 'steam_appid.txt': '814380' }, 'S.exe', '814380'], [{ 'steam_appid.txt': '480' }, 'S.exe', null]];
    for (const [f, exe, app] of c) { const d = mk(f); try { const r = A.findAppId(fs, path, path.join(d, exe)); assert.equal(r && r.app, app); } finally { fs.rmSync(d, { recursive: true, force: true }); } }
  });
  test('RLD!: número con ceros, usuario propio y valores en hexadecimal', () => {
    const d = mk({ 'g/steam_api.ini': '[Steam]\r\nAppId=0000287680\r\nDLC001=0000000000\r\n[Settings]\r\nUserName=Tobi\r\n', 'pd/Steam/Tobi/287680/stats/achievements.ini': '[Steam]\r\nACHCount=2\r\n[A_1]\r\nState=01000000\r\nTime=00F15365\r\n[A_2]\r\nState=00000000\r\nTime=00000000\r\n' });
    const run = () => A.emuLocal(fs, path, { PROGRAMDATA: path.join(d, 'pd') }, path.join(d, 'g', 'PES2015.exe'));
    try {
      const r = run(); assert.deepEqual([r.app, r.list.map((x) => [x.id, x.u, x.t])], ['287680', [['A_1', 1, 0x6553f100]]]);
      fs.writeFileSync(path.join(d, 'pd/Steam/Tobi/287680/stats/achievements.ini'), '[Steam]\r\nACHCount=0\r\n'); assert.deepEqual(run(), { app: '287680', list: null });
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  test('Razor1911: Red Dead Redemption', () => {
    const d = mk({ 'g/RDR.exe': '', 'g/1911.dll': '', 'h/RDR.exe': '', 'ap/x': '' }), run = (g) => A.emuLocal(fs, path, { APPDATA: path.join(d, 'ap') }, path.join(d, g, 'RDR.exe'));
    try {
      assert.deepEqual(run('g'), { app: '2668510', list: null }); assert.equal(run('h'), null);
      for (const n of ['2668510', 'Red Dead Redemption']) {
        const q = path.join(d, 'ap', '.1911', n); fs.mkdirSync(q, { recursive: true }); fs.writeFileSync(path.join(q, 'achievement'), 'ACH_1 1 1735395406\nACH_2 0 0\nlinea rara\n');
        assert.deepEqual(run('g').list.map((x) => [x.id, x.u, x.t]), [['ACH_1', 1, 1735395406]]); fs.rmSync(q, { recursive: true });
      }
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  test('Goldberg sin configurar: Youtubers Life 2', () => {
    const P = 'g/Youtubers Life 2_Data/Plugins/x86_64/', d = mk({ 'g/Youtubers Life 2.exe': '', [P + 'steam_api64.dll']: 'xx steam_settings xx', 'h/Youtubers Life 2.exe': '', 'h/Youtubers Life 2_Data/Plugins/x86_64/steam_api64.dll': 'original' }), exe = path.join(d, 'g', 'Youtubers Life 2.exe');
    try {
      const f = A.findAppId(fs, path, exe); assert.deepEqual([f.app, f.dir, f.mk], ['1493760', path.join(d, P).replace(/[\\/]$/, ''), 1]);
      assert.equal(A.findAppId(fs, path, path.join(d, 'h', 'Youtubers Life 2.exe')), null);
      const s = path.join(d, P, 'steam_settings'); fs.mkdirSync(s); fs.writeFileSync(path.join(s, 'steam_appid.txt'), '1493760'); fs.writeFileSync(path.join(s, 'achievements.json'), '[{"name":"A","displayName":"Uno"},{"name":"B","displayName":"Dos"}]');
      const v = path.join(d, 'ap', 'Goldberg SteamEmu Saves', '1493760'); fs.mkdirSync(v, { recursive: true }); fs.writeFileSync(path.join(v, 'achievements.json'), '{"A":{"earned":true,"earned_time":1735395406}}');
      assert.equal(A.findAppId(fs, path, exe).mk, undefined);
      assert.deepEqual(A.emuLocal(fs, path, { APPDATA: path.join(d, 'ap') }, exe).list.map((x) => [x.id, x.u]), [['A', 1], ['B', 0]]);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  test('OnlineFix: lee los logros desbloqueados', () => {
    const d = mk({ 'g/OnlineFix.ini': 'RealAppId=2737070', 'pub/Documents/OnlineFix/2737070/Stats/Achievements.ini': '[DIE]\nachieved=true\ntimestamp=1794199134\n\n[X]\nachieved=false\n' });
    try { const r = A.emuLocal(fs, path, { PUBLIC: path.join(d, 'pub') }, path.join(d, 'g', 'L.exe')); assert.deepEqual([r.app, r.partial, r.list.map((x) => [x.id, x.u, x.t])], ['2737070', true, [['DIE', 1, 1794199134]]]); } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
}

test('findAch: por nombre en inglés, sin parecidos', () => {
  const A = require('../ach.js'), l = [{ id: 'A1', n: '¡Fuera el sombrero!', en: 'Hats Off!' }, { id: 'A2', n: 'Ghost' }];
  assert.equal(A.findAch(l, 'hats off').id, 'A1');
  assert.equal(A.findAch(l, 'Ghost').id, 'A2');
  assert.equal(A.findAch(l, 'Ghosts'), null);
  assert.equal(A.findAch([{ id: 'Ab', n: 'Una sola arma' }], 'One Gun', { ab: 'One Gun' }).id, 'Ab');
});
