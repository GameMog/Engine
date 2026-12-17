// Goonstown's street fronts (cities/sf/js/street-front.js, wagmi/storyrun/street-dress.js, street-art.js): the shops at the foot
// of San Francisco's walls. What can be held to without a graphics card: the choices the shader and JavaScript read alike, the
// shops laid along a wall, an odd building's walls in the order the street reads them, when the shutters come down, the words
// painted, and that nothing of it is built for a world that did not ask.
//   node --test tests/street-front.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SRC = read('cities/sf/js/street-front.js'), DRESS = read('wagmi/storyrun/street-dress.js'), ART = read('wagmi/storyrun/street-art.js'), MAT = read('cities/sf/js/tsl-materials.js');
// the module in a page that has no card: every node a thing that takes any call
const node = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'value' ? t.value : node()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => node() });
const uniform = (v) => ({ value: v });
class Attr { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } }
class Geo { constructor() { this.attributes = {}; } setAttribute(n, a) { this.attributes[n] = a; } }
class Tex { constructor(data, width, height) { this.image = { data, width, height }; } dispose() {} }
function load({ asked = true, tier = 'low', search = '', pack = null } = {}) {
  const NYC = { THREE: { DataTexture: Tex, DataArrayTexture: Tex, BufferAttribute: Attr, Vector2: class {}, Vector4: class {} }, TSL: new Proxy({ uniform }, { get: (t, k) => t[k] ?? node() }), quality: { tier }, StreetMirror: { wanted: () => asked }, streetMirrorWanted: asked && !!search };
  const bytes = pack && new TextEncoder().encode(JSON.stringify(pack)).buffer, fetch = async () => ({ ok: !!bytes, arrayBuffer: async () => bytes });
  vm.runInNewContext(SRC, { window: { NYC }, location: { search, href: 'http://127.0.0.1/' + search, origin: 'http://127.0.0.1' }, URL, URLSearchParams, TextDecoder, JSON, Promise, fetch, Math, Uint8Array, Uint16Array, Float32Array }); return NYC.StreetFront;
}
const soon = () => new Promise((r) => setTimeout(r, 20));
const F = load();

test('built only where a world asks for the streets', () => {
  assert.equal(F.wanted(), true); assert.equal(load({ asked: false }).wanted(), false);
  // (the material: its own nodes when there are no street fronts, and the plain room with no window test)
  assert.match(MAT, /const street = paint && \(boxLocal \|\| outline\) && window\.NYC\.StreetFront && window\.NYC\.StreetFront\.wanted\(\) \? window\.NYC\.StreetFront : null;/);
  assert.match(MAT, /: evaluateApartmentInterior\(uCoord, vCoord, winUV, cellId, bayWidth, facade\.floorH, uSeed, uWarmth, paint \? paintTrim\.w\.mul\(0\.62\) : uLitProbability\.mul\(0\.62\), fw\);/);
  assert.match(MAT, /if \(street\) \{\n    street\.dress\(mat,/);
  assert.equal(F.set({ k: 1 }).k, 0, 'not turned on before its pictures are painted');
});

test('the pack is asked before the city is built: these nodes alone, none of them, or, unknown, both', async () => {
  const yes = load({ search: '?city=sf&pack=/w.json', pack: { cine: { streets: true } } }), no = load({ search: '?city=sf&pack=/w.json', pack: { cine: {} } }), lost = load({ search: '?city=sf&pack=/w.json' }); await soon();
  assert.equal(yes.wanted(), true); assert.equal(yes.stats().alone, true);
  assert.equal(no.wanted(), false, 'another world: not a node of it'); assert.equal(lost.wanted(), true); assert.equal(lost.stats().alone, false, 'the pack not in: both, and a switch');
  assert.equal(load({ search: '?pack=/w.json&streets=0' }).wanted(), false); assert.equal(load({ search: '?pack=/w.json&fronts=0' }).wanted(), false); const all = load({ search: '?pack=/w.json&streets=1' }); assert.equal(all.wanted(), true); assert.equal(all.stats().alone, true);
});

test('the table of choices: the same four numbers for the same shop, all over 0..1, and every wall its own', () => {
  assert.deepEqual([...F.code(303, 2, 3, 1)], [...F.code(303, 2, 3, 1)]);
  const all = []; for (let s = 0; s < 1000; s += 13) for (let i = 0; i < 6; i++) for (let f = 0; f < 4; f++) all.push(...F.code(s, i, f, 0));
  assert.ok(all.every((v) => v >= 0 && v <= 1)); const mean = all.reduce((a, b) => a + b, 0) / all.length; assert.ok(Math.abs(mean - 0.5) < 0.03, `mean ${mean}`);
  assert.notDeepEqual([...F.code(303, 0, 3)], [...F.code(303, 1, 3)]); assert.notDeepEqual([...F.code(303, 0, 3)], [...F.code(303, 0, 2)]);
  // (the shader reads the same texel: its offsets are the ones here, 448 = 64 x 7 so the sum is never under 0)
  assert.match(SRC, /mod\(seed\.add\(id\.mul\(7\)\)\.add\(set \* 19 \+ 448\), 64\)/); assert.match(SRC, /\(seed \+ id \* 7 \+ set \* 19\) % 64/);
  assert.match(SRC, /floor\(seed\.div\(64\)\)\.mul\(4\)\.add\(face\)\.add\(set \* 11\), 64\)/); assert.match(SRC, /Math\.floor\(seed \/ 64\) \* 4 \+ face \+ set \* 11\) % 64/);
});

test('a shop wall is laid out whole shops from pier to pier, each about 5.6 m, its door in one of its bays', () => {
  for (const w of [3, 6.4, 14, 26.5, 61]) { const u = F.unitsOf({ seed: 303, face: 1, w, h: 3.7, pier: 1.2 }), p = Math.min(1.2, w * 0.2);
    assert.ok(Math.abs(u[0].x0 - p) < 1e-6); const e = u[u.length - 1]; assert.ok(Math.abs(e.x0 + e.W - (w - p)) < 1e-6);
    for (const s of u) { assert.ok(s.W < 8.5 && (u.length === 1 || s.W > 3.7)); assert.equal(s.small, s.W < F.SMALL); assert.ok(s.door > 0.2 && s.door < s.W - 0.2); assert.ok(s.trade >= 0 && s.trade < 8); assert.ok(s.foot < s.head && s.bar < s.foot && s.head < 3.7); if (s.small) assert.equal(s.awning, false); } }
});

test('the shutters come down as the night goes on, and stay down', () => {
  const u = { rank: 0.4, small: false }; let was = 0; for (let k = 0; k <= 1.0001; k += 0.02) { const v = F.shutOf(u, k); assert.ok(v >= was && v <= 1); was = v; } assert.equal(F.shutOf(u, 0.05), 0); assert.equal(F.shutOf(u, 0.6), 1); assert.equal(F.shutOf({ rank: 0.4, small: true }, 0.05), 1, 'a front too small for a shop is a shutter');
});

test('an odd-shaped building: its walls run left to right as the street reads them, a round front is one wall', () => {
  const pts = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI / 2; pts.push({ x: 20 + Math.cos(a) * 6, z: 10 + Math.sin(a) * 6 }); } pts.push({ x: 0, z: 16 }, { x: 0, z: 0 }, { x: 26, z: 0 });
  for (const P of [pts, [...pts].reverse()]) {
    const pos = [], nor = []; let area = 0; P.forEach((p, k) => { const q = P[(k + 1) % P.length]; area += p.x * q.z - q.x * p.z; }); const out = area > 0 ? 1 : -1;
    P.forEach((p, k) => { const q = P[(k + 1) % P.length], l = Math.hypot(q.x - p.x, q.z - p.z), nx = (out * (q.z - p.z)) / l, nz = (-out * (q.x - p.x)) / l; for (const [s, y] of [[p, 0], [q, 0], [q, 9], [p, 0], [q, 9], [p, 9]]) { pos.push(s.x, y, s.z); nor.push(nx, 0, nz); } });
    const g = new Geo(); g.setAttribute('position', new Attr(new Float32Array(pos), 3)); g.setAttribute('normal', new Attr(new Float32Array(nor), 3)); g.setAttribute('boxBase', new Attr(new Float32Array(pos.length / 3 * 4).fill(2), 4));
    const n0 = F.outlines.length, runs = F.outline(g, P, { seed: 5, tone: 0.4 }); assert.equal(runs.length, 3, 'three walls: two straight, and the long one with the round corner in it');
    const a = g.attributes.run.array; for (let t = 0; t < pos.length / 9; t++) for (const [i, j] of [[0, 1], [1, 2]]) { const u = t * 3 + i, v = t * 3 + j, ds = a[v * 4] - a[u * 4], dr = (pos[v * 3] - pos[u * 3]) * nor[u * 3 + 2] - (pos[v * 3 + 2] - pos[u * 3 + 2]) * nor[u * 3]; assert.ok(Math.abs(ds - dr) < 0.01, 'along the wall, to the reader\'s right'); }
    const O = F.outlines[n0]; assert.equal(O.base, 2); assert.equal(O.top, 9); for (const R of O.runs) R.parts.forEach((p, k) => { if (k) assert.ok(Math.abs(p.at - R.parts[k - 1].at - R.parts[k - 1].len) < 1e-6, 'its lengths end to end'); });
  }
});

test('one picture for every place in the stack, and the dress hangs by the same choices', () => {
  const L = F.L, size = { back: 8, side: 4, mid: 8, sill: 2, folk: 2, sign: 3, paper: 2, tag: 4, piece: 4, mural: 4, name: 8, glass: 2 }; let at = 0; for (const [k, n] of Object.entries(size)) { assert.equal(L[k], at, k); at += n; } assert.equal(L.n, at);
  assert.match(ART, /export function\* paintSteps\(L\)/); assert.match(DRESS, /paintSteps\(F\.L\)/); assert.match(DRESS, /F\.unitsOf\(w\)/); assert.match(DRESS, /F\.shutOf\(/);
});

test('the words on the street: invented names, plain trades, and the Mayor not before Day Three', () => {
  const bills = ART.slice(ART.indexOf('const BILLS = ['), ART.indexOf('// ---------------------------------------------------------------- handwriting')).split('\n').filter((l) => /^  \['#/.test(l)); assert.equal(bills.length, 16);
  bills.slice(0, 12).forEach((b) => assert.doesNotMatch(b, /mayor|mask\(|chat|zoom/i)); bills.slice(12).forEach((b) => assert.match(b, /mask\(/));
  assert.match(DRESS, /act: D\.day >= 3 \? 1 : 0/); const rest = ART.replace(bills.join('\n'), '').replace(/^\/\/.*$/gm, ''); assert.doesNotMatch(rest.match(/const (NAMES|GLASS|TAGS|SIGNS)[\s\S]*?;\n/g).join(''), /mayor/i);
  // (the warm light: no cool bulb among the rooms' tints)
  assert.match(SRC, /const WARM = vec3\(1, 0\.78, 0\.5\)/);
});

test('nothing that hangs reaches a head: an awning\'s points, a lamp, a cable', () => {
  assert.match(DRESS, /top - DROP < hi \+ 2\.12/); assert.match(DRESS, /if \(w\.datum - g\[1\] > F\.LIFT\) continue;/); assert.match(SRC, /lifted\.assign\(step\(LIFT,/); assert.match(DRESS, /KINDS = \{/); assert.doesNotMatch(DRESS, /castShadow = true|PointLight|SpotLight|needsUpdate = true; \/\/ material/);
});
