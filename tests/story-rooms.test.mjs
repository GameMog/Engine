// The rooms a story's scenes are played in, made ready ahead of them (wagmi/storyrun/sets.js prepare()): the scene that comes gets its own
// room, whatever was made for a scene that was left; one room is built once; and a call that ends takes only its own office with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// prepare()'s own text, up to where the pipelines are made, over a stage with nothing on it
const text = src('wagmi/storyrun/sets.js'), from = text.indexOf('    async prepare(defs'), to = text.indexOf("      // (the pipelines built now, not on the set's first frame", from);
const alike = text.match(/  const alike = [^\n]+/)[0], dropText = text.match(/    (drop\(id\) \{[^\n]+\}),\n/)[1];
function stage() {
  const env = { sets: new Map(), raising: new Map(), active: null, built: 0, dropped: [], emptied: [], feedShadows() {}, jobs: [] };
  env.raise = (id, def) => { env.built++; return new Promise((r) => env.jobs.push({ def, done: () => r({ id, def, people: new Map() }) })); };
  env.empty = (S) => env.emptied.push(S.def); env.dropSet = (S) => env.dropped.push(S.def);
  env.api = new Function('env', `with (env) { ${alike}\n const api = { ${text.slice(from, to)} return built; },\n ${dropText} }; return api; }`)(env);
  return env;
}
const settle = () => new Promise((r) => setTimeout(r, 0));

test('a room made ready for a scene that was left is not the next scene\'s', async () => {
  const E = stage(), hearing = { room: 'city-hall-rotunda' }, voicemail = { room: 'room-1412' };
  const a = E.api.prepare({ cut: hearing }); E.jobs[0].done(); await a; assert.equal(E.sets.get('cut').def, hearing);
  const b = E.api.prepare({ cut: voicemail }); E.jobs[1].done(); await b; assert.equal(E.sets.get('cut').def, voicemail); assert.deepEqual(E.dropped, [hearing]); assert.deepEqual(E.emptied, [hearing], 'and its people went back');
  const c = E.api.prepare({ cut: voicemail }); await c; assert.equal(E.built, 2, 'its own, ready already, is not made again');
});

test('a scene that comes while its room is still being built ahead waits for that one', async () => {
  const E = stage(), room = { room: 'park-office' }; const a = E.api.prepare({ cut: room }), b = E.api.prepare({ cut: room }); await settle(); assert.equal(E.built, 1);
  E.jobs[0].done(); await Promise.all([a, b]); assert.equal(E.built, 1); assert.equal(E.sets.get('cut').def, room); assert.equal(E.dropped.length, 0); assert.equal(E.raising.size, 0);
});

test('another scene asks while the first one\'s room is being built: the later one stands, the other is let go', async () => {
  const E = stage(), one = { room: 'garage' }, two = { room: 'hospital-room' }, a = E.api.prepare({ cut: one }), b = E.api.prepare({ cut: two }); await settle(); E.jobs[1].done(); await b; E.jobs[0].done(); await a;
  assert.equal(E.sets.get('cut').def, two); assert.deepEqual(E.dropped, [one]); assert.equal(E.raising.size, 0);
});

test('the room on the screen is never taken away, and a call\'s office asked for twice in other words is one', async () => {
  const E = stage(), now = { room: 'room-1412' }, next = { room: 'reyes-market' }; const a = E.api.prepare({ cut: now }); E.jobs[0].done(); await a; E.active = E.sets.get('cut');
  await E.api.prepare({ cut: next }); assert.equal(E.sets.get('cut').def, now);
  const f = E.api.prepare({ vfeed2: { room: 'office-kitchen', people: [{ who: 'Dana' }] } }), g = E.api.prepare({ vfeed2: { room: 'office-kitchen', people: [{ who: 'Dana' }] } }); await settle(); assert.equal(E.built, 2); E.jobs[1].done(); await Promise.all([f, g]); assert.equal(E.built, 2);
});

test('a call that ends while the next scene\'s room stands ready lets only its own office go', () => {
  const vc = src('wagmi/storyrun/vcall.js'); assert.match(vc, /if \(S\.drop && S\.has\?\.\('cut'\)\) S\.drop\(id\); else await S\.release\(\);/); assert.match(vc, /if \(S\.drop && S\.has\?\.\('cut'\)\) for \(const p of far\) S\.drop\(p\.id\); else await S\.release\(\);/);
  // (an office that has been in a call is marked so for good: it goes all the same; never the room on the screen, nor one kept for a later call)
  const E = stage(), set = (id, o = {}) => { const S = { id, def: { room: id }, people: new Map(), ...o }; E.sets.set(id, S); return S; }; set('cut'); set('vfeed', { inGrid: true }); set('pool:x', { pooled: true });
  E.api.drop('vfeed'); assert.deepEqual([...E.sets.keys()], ['cut', 'pool:x']); E.api.drop('pool:x'); E.active = E.sets.get('cut'); E.api.drop('cut'); assert.deepEqual([...E.sets.keys()], ['cut', 'pool:x']);
});

test('whoever asks for a person being dressed waits until they are: nobody is told there is no such body', () => {
  const c = src('wagmi/storyrun/cast.js'), a = c.indexOf('    async spawn(name'), s = c.slice(a, c.indexOf('    async double(name)', a)); const lock = s.indexOf("building.set(name, new Promise((r) => { told = r; }));"), listed = s.indexOf('live.set(name, f); order.push(name);'), open = s.indexOf('} finally { building.delete(name); told(); }');
  assert.ok(lock > 0 && listed > lock && open > listed, `${lock} ${listed} ${open}`);
});

test('a release met half way: no name a browser\'s ten-minute-old copy lacks is needed to start a story', () => {
  const ix = src('wagmi/storyrun/index.js'), rn = src('wagmi/storyrun/runner.js');
  assert.match(ix, /import \* as credits from '\.\.\/credits\.js';/); assert.match(ix, /credits\.creditFleet\?\.\(\)/); assert.match(rn, /S0\.poolDefs\?\.\(\) \|\| \{\}/);
});
test('a checkpoint is taken up only where its step is still the one he saved at', () => {
  const ix = src('wagmi/storyrun/index.js'); assert.match(ix, /save\.resume = \{ id, cp, step: stepAt\(id, cp\.i\) \}/); assert.match(ix, /=== here\) resume = R\.cp/);
});
test('a phone\'s GOON ZOOM: four faces at most, and no strip too low to see one in', async () => {
  const { layout } = await import('../wagmi/storyrun/vcall-plan.js');
  for (const n of [4, 5, 6]) { const t = layout(n, 852, 393, { mode: 'show', stage: 0, top: 50, bottom: 70, side: 16, gap: 8 }).tiles; for (const r of t) { assert.ok(r[3] >= 64, `${n}: ${r}`); assert.ok(r[0] + r[2] <= 852 && r[1] + r[3] <= 393, `${n}: ${r}`); } }
  for (const [w, h] of [[1280, 720], [1920, 1080]]) { const t = layout(6, w, h, { mode: 'show', stage: 0, top: 50, bottom: 70, side: 16, gap: 8 }).tiles; assert.equal(new Set(t.slice(1).map((r) => r[0])).size, 1, 'one column on a computer'); }
  assert.match(src('wagmi/storyrun/vcall.js'), /const PHONE_FACES = 4;/);
});
