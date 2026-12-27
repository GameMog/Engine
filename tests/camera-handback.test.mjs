// The camera after a scene. A cut-in's lenses are rehearsed behind black first; paused, the rehearsal stood still while its clock ran on, the scene began over it, and
// the scene's end put the rehearsal's last lens back for good: the car drove on out of a still picture of the street.   node --test tests/camera-handback.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// (just enough of three for a lens: a point, and turns that do nothing)
const THREE = `const THREE = (() => { class Vector3 { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { return this.set(v.x, v.y, v.z); } clone() { return new Vector3(this.x, this.y, this.z); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); } project() { return this; } lerpVectors(a, b, k) { return this.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k); } }
  class Turn { clone() { return new Turn(); } copy() { return this; } set() { return this; } setFromEuler() { return this; } multiply() { return this; } slerpQuaternions() { return this; } } return { Vector3, Quaternion: Turn, Euler: Turn, MathUtils: {} }; })();`;
// (the page a lens asks for its bands and its size)
const page = { style: { setProperty() {}, removeProperty() {} }, classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, appendChild() {}, clientWidth: 1280, clientHeight: 720 };
Object.assign(globalThis, { document: { getElementById: () => null, createElement: () => ({ ...page, style: { ...page.style } }), body: page, head: page, documentElement: page }, innerWidth: 1280, innerHeight: 720 });
const cine = await import('data:text/javascript,' + encodeURIComponent(src('wagmi/mission/cine.js').replace(/^import \* as THREE from 'three\/webgpu';$/m, THREE).replace(/^import .*$/gm, '')));
const runner = src('wagmi/storyrun/runner.js'), acts = src('wagmi/storyrun/rampage-acts.js');
const part = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); assert.ok(a >= 0 && b > a, from); return s.slice(a, b); };
const TOKENS = part(runner, '  const tokOf = (parent = null)', '  /* ---'), WARM = part(acts, 'export async function warmShots', '\n}\n').replace('export ', '') + '\n}';

// a street with a clock of its own: frames are drawn one by one, a pause holds the game, a hidden tab draws nothing
function street() {
  let t = 0, pausedAt = Infinity, backAt = Infinity, hiddenAt = Infinity, shownAt = Infinity, stall = 0; let queue = [], timers = [];
  const w = { performance: { now: () => t }, requestAnimationFrame: (f) => queue.push(f), setTimeout: (f, ms) => { const o = { f, at: t + ms }; timers.push(o); return o; }, clearTimeout: (o) => { timers = timers.filter((x) => x !== o); } };
  const pos = cine.createDirector ? { x: 0, y: 5, z: 0 } : null, V = { ...pos, set(x, y, z) { Object.assign(V, { x, y, z }); return V; }, copy(v) { return V.set(v.x, v.y, v.z); }, clone: () => ({ ...V, distanceTo: (q) => Math.hypot(V.x - q.x, V.y - q.y, V.z - q.z) }), lerpVectors(a, b, k) { return V.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k); } };
  const T = { clone: () => T, copy: () => T, multiply: () => T, slerpQuaternions: () => T }, car = { type: 'car', heading: 0, position: { x: 100, y: 0, z: 0 } };
  const cs = { camera: { position: V, quaternion: T, up: { set() {} }, fov: 50, aspect: 16 / 9, near: 0.1, lookAt() {}, updateProjectionMatrix() {}, updateMatrixWorld() {} }, currentPos: { copy() {} }, currentLookAt: { copy() {} }, resetForTeleport() {}, getActivePreset: () => ({ fov: 50 }), update() { V.set(car.position.x, 5, car.position.z - 5); } };
  const W = { paused: false, app: { cameraSystem: cs, controllerManager: { activeMode: 'car', getActiveEntity: () => car, resetInput() {} }, renderer: {} } };
  const el = { style: {} }, win = { NYC: null }, doc = { getElementById: () => el, createElement: () => el, body: { appendChild() {}, classList: { toggle() {}, add() {}, remove() {} } }, documentElement: { style: { setProperty() {} } } };
  const { tokOf, wait, delay } = new Function('W', 'now', 'Stop', 'requestAnimationFrame', `${TOKENS}; return { tokOf, wait, delay, kill };`)(W, () => t, class Stop extends Error {}, w.requestAnimationFrame);
  const seen = [];
  // (as the runner's own: the lens taken, each shot held for its time, the lens given back whatever ends it)
  const shots = async (list, tk) => { const D = cine.createDirector(W); D.take(); try { for (const s of list) { D.camera = { pos: s.cam, look: s.look, fov: 40, band: false }; await delay(s.dur, tk); } } finally { await D.release(0.6); } };
  const warm = new Function('performance', 'setTimeout', 'clearTimeout', 'document', 'window', 'cutOn', 'globalThis', `return (${WARM});`)(w.performance, w.setTimeout, w.clearTimeout, doc, win, () => {}, { location: { search: '' } });
  const run = async (ms) => { const end = t + ms; while (t < end) { t += stall || 1000 / 60; W.paused = t >= pausedAt && t < backAt; for (const x of timers.filter((q) => q.at <= t)) { timers = timers.filter((q) => q !== x); x.f(); } await new Promise(setImmediate);
    if (!(t >= hiddenAt && t < shownAt)) { const q = queue; queue = []; for (const f of q) f(t); await new Promise(setImmediate); car.position.x += 0.2; cs.update((stall || 16.7) / 1000, t / 1000); seen.push({ t, x: V.x, z: V.z }); } } };
  return { W, cs, car, V, shots, warm, tokOf, run, seen, now: () => t, el, pause: (a, b) => { pausedAt = a; backAt = b; }, hide: (a, b) => { hiddenAt = a; shownAt = b; }, slow: (ms) => { stall = ms; }, R: { W, tokOf, wait, shots } };
}
const LENSES = [1, 2, 3, 4].map((k) => ({ id: `s${k}`, dur: 1.5, cam: [-100 * k, 3, 7], look: [0, 0, 0] }));
const onCar = (s) => Math.abs(s.V.x - s.car.position.x) < 1 && Math.abs(s.V.z + 5) < 1;
// (what the act does: the rehearsal, then the scene; the story goes on after it)
const play = (s, t) => { const o = { at: null, done: null }; (async () => { await s.warm(s.R, LENSES, t); o.at = s.now(); try { await s.shots(LENSES, t); } catch {} o.done = s.now(); })(); return o; };
// (the scene's own lenses, each on the picture for most of its time)
const whole = (s, o) => LENSES.every((l) => s.seen.filter((f) => f.t > o.at && f.x === l.cam[0]).length >= 3);

for (const [name, set] of [['nothing in the way', () => {}], ['paused in the middle of the rehearsal', (s) => s.pause(300, 12000)], ['paused, and back just after the old six seconds', (s) => s.pause(250, 6400)], ['the tab out of sight for a minute', (s) => s.hide(300, 60000)], ['paused before the first lens', (s) => s.pause(20, 9000)]])
  test(`the camera is the car's again after the scene: ${name}`, async () => {
    const s = street(); set(s); const o = play(s, s.tokOf()); await s.run(90000);
    assert.ok(o.done, 'the story goes on'); assert.ok(whole(s, o), 'the scene is seen whole'); assert.ok(onCar(s), `the lens is ${Math.round(Math.abs(s.V.x - s.car.position.x))} m from the car`); assert.equal(s.el.style.opacity, '0', 'the black is gone');
  });

test('a slow computer: the rehearsal is called off, never left under the scene', async () => {
  const s = street(); s.slow(900); const o = play(s, s.tokOf()); await s.run(120000); assert.ok(o.done && onCar(s)); assert.ok(o.at < 16000, `the scene began after ${Math.round(o.at / 1000)} s`);
});

test('the checkpoint started again in the middle of the rehearsal: the old scene ends and the lens is the car\'s', async () => {
  for (const at of [100, 400, 900]) { const s = street(), t = s.tokOf(), o = play(s, t); await s.run(at); t.dead = true; await s.run(8000); assert.ok(o.done, `stopped ${at} ms in, it never ended`); assert.ok(onCar(s)); }
});

test('two scenes that let go in the wrong order leave no lens behind', async () => {
  const s = street(), A = cine.createDirector(s.W), B = cine.createDirector(s.W); A.camera = { pos: [-500, 3, 7], look: [0, 0, 0], fov: 40, band: false }; B.camera = { pos: [-900, 3, 7], look: [0, 0, 0], fov: 40, band: false };
  A.take(); B.take(); await s.run(100); assert.equal(s.V.x, -900); A.release(0); await s.run(100); B.release(0); await s.run(1000); assert.ok(onCar(s));
  // (and with the first one still gliding back)
  const C = cine.createDirector(s.W), D = cine.createDirector(s.W); C.camera = A.camera; D.camera = B.camera; C.take(); D.take(); await s.run(100); C.release(0.6); await s.run(100); D.release(0.6); await s.run(4000); assert.ok(onCar(s));
  // (the same one taken again is a new hold)
  A.take(); await s.run(100); assert.equal(s.V.x, -500); A.release(0); await s.run(100); assert.ok(onCar(s));
});
