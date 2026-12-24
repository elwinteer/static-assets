const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const a = src.indexOf('function steamCookieParse'), b = src.indexOf('async function steamSess');
const parse = new Function(src.slice(a, b) + 'return steamCookieParse')();
const jwt = (o) => ['e30', Buffer.from(JSON.stringify(o)).toString('base64url'), 'sig-_1'].join('.');
const ID = '76561198000000000', now = 1.8e12;
test('Steam: lee la sesión codificada y sin codificar', () => { const t = jwt({ sub: ID, exp: now / 1000 + 3600 }); assert.deepEqual(parse(ID + '%7C%7C' + t, now), { tok: t, id: ID }); assert.deepEqual(parse(ID + '||' + t, now), { tok: t, id: ID }); });
test('Steam: descarta sesiones vencidas o con otro formato', () => { assert.equal(parse(ID + '%7C%7C' + jwt({ exp: now / 1000 - 5 }), now), null); for (const v of ['', null, 'x', ID + '%7C%7Cabc', '%E0%A4%A']) assert.equal(parse(v, now), null); });
