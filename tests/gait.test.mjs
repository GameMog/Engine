// How people walk and run (wagmi/gait.js, street/give-way.js, 17 Dec): the new way is on only where a story asks for it, its numbers hold together, and the
// street's people do not walk through each other.   node --test tests/gait.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { paceAt, pathAt, downAt, Spring, FOOT_NEW, gaitNew, WALK, KEPT, KEPT_JOG } from '../wagmi/gait.js';
import { giveWay, sortSides, APART } from '../wagmi/street/give-way.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// (one body's own gaits, as measured on it: metres a second, seconds a loop, strides a loop)
const G = { walk: { speed: 1.35, secs: 2.12, strides: 2, at: 0.36, duty: 0.6 }, jog: { speed: 2.6, secs: 0.75, strides: 1, at: 0, duty: 0.33 }, run: { speed: 4.35, secs: 0.71, strides: 1, at: 0, duty: 0.27 }, sprint: { speed: 7.27, secs: 0.56, strides: 1, at: 0, duty: 0.25 } };

test('the new way of walking is asked for by a world (gaits: 2); ?gait=1 and every other world walk as before', () => {
  const pack = read('wagmi/storyrun/pack.js');
  assert.match(pack, /two = def\.gaits === 2 && !\/\[\?&\]\(layers=0\|gait=\(1\|classic\)\)\\b\/\.test\(q\)/);
  assert.match(pack, /NYC\.gaits = two \? 2 : 1; globalThis\.window\.NYC\.gaitNew = two;/);
  const was = globalThis.window;
  globalThis.window = { NYC: {} }; assert.equal(gaitNew(), false); globalThis.window = { NYC: { gaits: 1 } }; assert.equal(gaitNew(), false); globalThis.window = { NYC: { gaits: 2 } }; assert.equal(gaitNew(), true);
  if (was === undefined) delete globalThis.window; else globalThis.window = was;
  assert.match(read('wagmi/retarget.js'), /const locoUrl = \(\) => \(gaitNew\(\) && .* \? GAITS_URL : LOCO_URL\);/);
  assert.match(read('wagmi/game.js'), /if \(gaitNew\(\) && window\.NYC\?\.DriveModel\?\.FOOT\) Object\.assign\(window\.NYC\.DriveModel\.FOOT, FOOT_NEW\);/);
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/anim/loco-gaits.glb')) && fs.existsSync(path.join(ROOT, 'assets/anim/loco-walk.glb')));
});

test('a pace is made of the right gaits, longer steps and quicker ones together, and the legs go as fast as the body', () => {
  let f0 = 0;
  for (let v = 0.4; v <= 8.4; v += 0.1) {
    const p = paceAt(v, G, 1), sum = Object.values(p.w).reduce((a, b) => a + b, 0); assert.ok(Math.abs(sum - 1) < 1e-6, `weights at ${v}`);
    let L = 0, t = 0; for (const n of ['walk', 'jog', 'run', 'sprint']) { L += p.w[n] * G[n].speed * (G[n].secs / G[n].strides); t += p.w[n]; } L /= t;
    assert.ok(Math.abs(p.f * p.k * L - v) < 1e-6, `the legs' pace is the body's at ${v}`);
    assert.ok(p.k >= 0.5 - 1e-9 && p.k <= 1.24 + 1e-9, `stride at ${v}`); assert.ok(p.f * 120 < 270, `steps a minute at ${v}: ${p.f * 120}`); assert.ok(p.f > f0 - 0.06, `quicker with speed at ${v}`); f0 = p.f;
  }
  const w = (v) => paceAt(v, G, 1).w; assert.ok(w(1.4).walk > 0.99); assert.ok(w(4.4).run > 0.99); assert.ok(w(8.2).sprint > 0.99); assert.ok(w(0).idle > 0.99);
});

test('a walk across a room gets going and pulls up, and is at the place it was to be at the second it was to be there', () => {
  for (const [D, T] of [[3, 2.5], [5.6, 3], [1, 2], [8, 6]]) {
    assert.equal(pathAt(D, T, 0).s, 0); assert.ok(Math.abs(pathAt(D, T, T).s - D) < 1e-9); let s = 0, top = 0;
    for (let t = 0; t <= T; t += 0.02) { const p = pathAt(D, T, t); assert.ok(p.s >= s - 1e-9); assert.ok((p.s - s) / 0.02 <= top + 1e9); s = p.s; top = Math.max(top, p.v); }
    assert.ok(pathAt(D, T, 0.02).v < top * 0.2 && pathAt(D, T, T - 0.02).v < top * 0.2);
  }
});

test('one foot is always down in a walk, and neither for a moment in a run', () => {
  let none = 0, both = 0, air = 0; for (let u = 0; u < 1; u += 0.005) { const a = downAt(G.walk, u); if (!a.L && !a.R) none++; if (a.L && a.R) both++; const b = downAt(G.run, u); if (!b.L && !b.R) air++; }
  assert.equal(none, 0); assert.ok(both > 20); assert.ok(air > 40);
  assert.ok(KEPT.keep === 1 && KEPT_JOG.keep === 1 && WALK.keep !== 1);
  const s = new Spring(2, 0.6); for (let i = 0; i < 600; i++) s.step(1, 1 / 60); assert.ok(Math.abs(s.x - 1) < 1e-3); s.step(1, 5); assert.ok(Number.isFinite(s.x) && Math.abs(s.x - 1) < 0.05);
  assert.ok(FOOT_NEW.UP < 15 && FOOT_NEW.DOWN < 33 && FOOT_NEW.TURN < 6.6);
});

test('the automatic player goes by the stick in the new way, and is carried as before in every other world', () => {
  const a = read('wagmi/storyrun/autopilot.js'), i = a.indexOf('} else if (gaitNew()) {'), j = a.indexOf('} else {', i);
  assert.ok(i > 0 && j > i); const now = a.slice(i, j), then = a.slice(j, j + 1200);
  assert.doesNotMatch(now, /P\.position\.[xz] \+=/); assert.match(now, /cm\.setTouchInput\('forward'/); assert.match(then, /P\.position\.x \+= Math\.sin\(P\.heading\) \* sp \* dt/);
});

test('the crowd: PLAIN is the walk as it was, to the number', () => {
  const p = read('js/pedestrians.js'), m = /const PLAIN = (\{[^\n]*\});/.exec(p); assert.ok(m);
  assert.deepEqual(Function(`return ${m[1]}`)(), { twist: 1, hips: 1, counter: 1.75, side: 0.8, slouch: 0, chin: 0, look: 0, rate: 0, off: 0, nod: 0, swing: [1, 1], elbow: 0.2, fold: 0.55, abd: 0, wide: 1, toe: 1, hold: [null, null] });
  assert.match(p, /return window\.NYC\.gaitNew === true \? this\.manner : PLAIN;/);
  assert.match(read('wagmi/street/crowd.js'), /if \(window\.NYC\.gaitNew === true\) sortSides\(people, by\); else if \(by\.size\) by\.clear\(\);/);
});

// (a sidewalk 1.9 m wide, people on it as crowd.js steps them: their pace eased, over to p.oT at 1.1 m/s)
function street(people, secs, [lo, hi] = [2.2, 4.1]) {
  const dt = 1 / 60, by = new Map(), B = {}; let nearest = 9; people.forEach((p) => Object.assign(p, { b: B, k: 0, placed: true, home: p.o, oT: p.o, v: p.state === 'idle' ? 0 : p.walk }));
  for (let t = 0; t < secs; t += dt) {
    sortSides(people, by);
    for (const p of people) { if (p.state === 'idle') continue; const sp = giveWay(p, by.get(B)[0], lo, hi, p.walk, p.dir); p.v += (sp - p.v) * Math.min(1, dt * 1.5); p.a += p.dir * p.v * dt; if ((p.clearT = (p.clearT || 0) - dt) <= 0) p.oT = p.home; p.o += Math.sign(p.oT - p.o) * Math.min(Math.abs(p.oT - p.o), dt * 1.1); }
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) nearest = Math.min(nearest, Math.hypot(people[i].a - people[j].a, people[i].o - people[j].o));
  }
  return nearest;
}
test('two who meet on one line pass each other, a quick one goes round a slow one, and nobody walks through somebody who stands there', () => {
  const at = (a, o, dir, walk, state = 'walk') => ({ a, o, dir, walk, state });
  assert.ok(street([at(0, 3, 1, 1.4), at(8, 3, -1, 1.3)], 8) > 0.45, 'head on');
  assert.ok(street([at(0, 3, 1, 1.7), at(2, 3.05, 1, 0.9)], 12) > 0.45, 'from behind');
  assert.ok(street([at(0, 3, 1, 1.4), at(5, 3, 1, 0, 'idle')], 10) > 0.4, 'somebody standing');
  const quick = at(0, 3, 1, 1.8), slow = at(2, 3, 1, 0.9); street([quick, slow], 12); assert.ok(quick.a > slow.a + 1, 'and past them');
  assert.equal(sortSides([{ placed: false, b: {}, k: 0, state: 'walk' }]).size, 0); assert.ok(APART > 0.5);
});

test('a copy of a body takes the toe joints as its original does: its bones and their inverses still match, and bodies without toes are left alone', async (t) => {
  let THREE, clone; try { THREE = await import('three'); ({ clone } = await import('three/addons/utils/SkeletonUtils.js')); } catch { return t.skip('no three.js here'); }
  const { addToes } = await import('../wagmi/gait.js');
  // (a small body: hips, two feet; two parts on one skeleton, a shoe 28 cm long on each foot, and a coat that has no foot in it)
  const body = () => {
    const arm = new THREE.Group(), B = {}; const bone = (n, par, x, y, z) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); par.add(b); return (B[n] = b); };
    const root = bone('root', arm, 0, 1, 0); bone('foot_L', root, 0.1, -0.92, 0); bone('foot_R', root, -0.1, -0.92, 0); arm.updateMatrixWorld(true); const bones = [B.root, B.foot_L, B.foot_R], sk = new THREE.Skeleton(bones);
    const part = (pts, on) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(pts.flatMap((_, i) => [on(i), 0, 0, 0]), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(pts.flatMap(() => [1, 0, 0, 0]), 4)); const m = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial()); arm.add(m); m.bind(sk); return m; };
    const shoe = []; for (const x of [0.1, -0.1]) for (let i = 0; i <= 14; i++) shoe.push([x, 0.01, -0.08 + i * 0.02]); part(shoe, (i) => (i < 15 ? 1 : 2)); part([[0, 1, 0], [0.2, 1.2, 0], [0, 1.4, 0]], () => 0); const scene = new THREE.Group(); scene.add(arm); scene.updateMatrixWorld(true); return scene;
  };
  const shoes = { L: { heel: -0.08, toe: 0.2, mid: 0, flat: -0.07, Qs: new THREE.Quaternion() }, R: { heel: -0.08, toe: 0.2, mid: 0, flat: -0.07, Qs: new THREE.Quaternion() } };
  const first = body(), copies = [clone(first), clone(first), clone(first)], plain = copies[2]; const was = first.children[0].children.find((o) => o.isSkinnedMesh).geometry.attributes.skinIndex.array.slice();
  for (const s of [copies[0], copies[1], first]) assert.equal(addToes(THREE, s, shoes), true);
  assert.equal(addToes(THREE, first, shoes), false, 'once a body');
  for (const s of [copies[0], copies[1], first]) s.traverse((o) => { if (!o.isSkinnedMesh) return; const K = o.skeleton; assert.equal(K.bones.length, 5); assert.equal(K.boneInverses.length, 5); assert.equal(K.boneMatrices.length, 80);
    s.updateMatrixWorld(true); K.update(); const e = new THREE.Matrix4(); for (let i = 0; i < 5; i++) { e.fromArray(K.boneMatrices, i * 16); const d = e.elements.reduce((a, x, c) => a + Math.abs(x - (c % 5 === 0 ? 1 : 0)), 0); assert.ok(d < 1e-5, `at rest every bone leaves its points where they are (${K.bones[i].name})`); } });
  plain.traverse((o) => { if (o.isSkinnedMesh) { assert.equal(o.skeleton.bones.length, 3); for (const i of o.geometry.attributes.skinIndex.array) assert.ok(i < 3, 'a body without toes has no point on one'); } });
  const now = first.children[0].children.find((o) => o.isSkinnedMesh).geometry.attributes.skinIndex.array; assert.notDeepEqual([...now], [...was]); assert.ok([...now].includes(3) && [...now].includes(4));
});
