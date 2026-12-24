// The owner's list of 23 December: an unseen wall in the Stockton Tunnel, arms that shook and hung behind the back, hands over the lap, voices drowned in
// their rooms' echo.   node --test tests/goonstown-fixes.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const RT = await import('../wagmi/retarget.js'), PF = await import('../wagmi/pose-fix.js');
const THREE_AT = [path.join(ROOT, '..', 'node_modules/three/build/three.module.js'), path.join(ROOT, 'node_modules/three/build/three.module.js')].find((f) => fs.existsSync(f)), THREE = THREE_AT ? await import(THREE_AT) : null;
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };

test('a car, a wreck, a parked van or somebody on foot on the street over a tunnel is not in the way of one driving in it', () => {
  const c = src('wagmi/crash/index.js');
  assert.match(c, /const LEVEL = 2\.6;/);
  assert.match(c, /Math\.abs\(\(v\.y \|\| 0\) - car\.position\.y\) > \(v\.wreck \? 4 : LEVEL\) \+ air\) continue;/);
  assert.match(c, /sd\.y \+ sd\.y0 > car\.position\.y \+ LEVEL \|\| sd\.y \+ sd\.y1 < car\.position\.y - LEVEL\) continue;/);
  for (const f of ['wagmi/pursuit/index.js', 'wagmi/storyrun/aggressor.js']) assert.match(src(f), /Math\.abs\(\(v\.y \|\| 0\) - \(P\.y \|\| 0\)\) > /, f);
  assert.match(src('wagmi/crash/pileup.js'), /Math\.abs\(\(w\.y \|\| 0\) - \(v\.y \|\| 0\)\) > 2\.6 \+ along \* 0\.2/);
  const st = src('wagmi/street/index.js'); assert.equal((st.match(/, c\.position\.y\)/g) || []).length, 4);
});

test('people on foot: on another level only where the city has two there; a steep street is one street; a body stays on the level it was hit on', () => {
  // (a hill of 25 in 100 along z; a tunnel's road at y 0 under z 40 to 60; a bridge at y 4 over a creek at y -1, x over 100)
  const hill = (x, z) => (x > 100 ? -1 : z * 0.25), floor = (x, z, y) => (x > 100 ? (Math.abs(4 - y) < 2.5 ? 4 : null) : z > 40 && z < 60 && Math.abs(y) < 2.5 ? 0 : null), c = src('wagmi/street/crowd.js');
  const at = (player, PKG = false) => { const cm = { groundAt: hill, getGroundHeight: (x, z, mode, y = player) => floor(x, z, y) ?? hill(x, z) }; return new Function('cm', 'globalThis', `${cut(c, '  const LEVELS = ', '  const collide = ')}; return { apart, ground, groundXZ };`)(cm, { window: { NYC: { PKG } } }); };
  const inTunnel = at(0), onHill = at(15), onBridge = at(4);
  for (const d of [1, 8, 14]) assert.equal(inTunnel.apart(0, 50, 0, d), true, `over the tunnel, ${d} m off`);
  for (const d of [2, 8, 14]) { assert.equal(onHill.apart(0, 20 + d, 5, d), false, `up a steep street, ${d} m off`); assert.equal(onHill.apart(0, 30 - d, 7.5, d), false, `down it, ${d} m off`); }
  assert.equal(inTunnel.groundXZ(0, 50), 12.5, 'the people on the street over the tunnel stay on it'); assert.equal(inTunnel.ground({ state: 'free', y0: 0 }, 0, 50), 0, 'up again in the tunnel: still in it');
  assert.equal(onBridge.ground({ state: 'free', y0: 4 }, 120, 0), 4, 'up again on a bridge: still on it'); assert.equal(onBridge.apart(120, 0, 4, 3, 4), false, 'and in the way of a car on it'); assert.equal(onBridge.apart(120, 0, 4, 3), true, 'under it: not');
  assert.match(c, /const y0 = \(p\.y0 = ground\(p, p\.x, p\.z\)\), body = new Thrown\(p\.rig, p\.x, y0, p\.z, [^;]*KEEP \? \(x, z\) => cm\.getGroundHeight\(x, z, 'person', y0\) : bodyGround, collide, carAt\);/, 'the ground under a body is asked at the height it was hit at');
  assert.equal(onBridge.ground({ state: 'down', y0: 4 }, 120, 0), -1, 'only somebody up again keeps a level'); assert.equal(at(4, true).ground({ state: 'free', y0: 4 }, 120, 0), -1, 'a Hometown town: as it was');
  assert.match(c, /if \(p\.body\) \{ p\.body = null; p\.rig\.placed = false; \} else p\.y0 = null;/, 'only shoved aside: no old height kept');
});

const rooms = () => {
  const code = cut(src('wagmi/radio/voices.js'), 'const SPACES = {', '  const ROOMS = {') + cut(src('wagmi/radio/voices.js'), '  function spaceOf(tag) {', '  function roomOf(tag) {'), sr = 48000;
  const ctx = { sampleRate: sr, createBuffer: (n, len) => { const d = Array.from({ length: n }, () => new Float32Array(len)); return { length: len, getChannelData: (c) => d[c] }; } };
  return new Function('ctx', `const irs = {}; ${code}; return { SPACES, spaceOf };`)(ctx);
};
test('every room indoors gives back an echo well under the voice, and dies in its own time', () => {
  const { SPACES, spaceOf } = rooms(), sr = 48000;
  assert.deepEqual(Object.keys(SPACES), ['cabin', 'small', 'corridor', 'medium', 'hall']);
  for (const [tag, S] of Object.entries(SPACES)) {
    const b = spaceOf(tag), n = b.length; assert.equal(spaceOf(tag), b, 'made once');
    // (its level over the speech band, by a plain transform at a few dozen pitches, both ears together)
    let e = 0; const F = 40; for (let j = 0; j < F; j++) { const w = (2 * Math.PI * 220 * 14 ** (j / (F - 1))) / sr; for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let re = 0, im = 0; for (let i = 0; i < n; i++) if (x[i]) { re += x[i] * Math.cos(w * i); im += x[i] * Math.sin(w * i); } e += re * re + im * im; } }
    const db = 10 * Math.log10(e / F / 2); assert.ok(Math.abs(db + S.under) < 2.5, `${tag}: ${db.toFixed(1)} dB, wanted ${-S.under}`);
    const en = (a, z) => { let q = 0; for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = Math.round(a * n); i < Math.round(z * n); i++) q += x[i] * x[i]; } return q; }; assert.ok(en(0.85, 1) < en(0, 0.3) * 0.02, `${tag}: its tail dies away`);
  }
});

test('a telephone rounds nothing off, and is no louder than the people in the room', () => {
  const v = src('wagmi/radio/voices.js'), tel = cut(v, "if (kind === 'tel')", "if (kind === 'laptop')");
  assert.doesNotMatch(tel, /WaveShaper|Math\.round/); assert.match(v, /fx === 'tel' \? 0\.95/);
});

test("a body's own lap height is read ('lap:17'), and what is no fix is not", () => {
  assert.deepEqual(PF.poseFixOf({ userData: { hwPoseFix: { '*': 'tall', sit: 'lap:15', run: 'hands', walk: 'nothing:3', idle: 7 } } }), { '*': 'tall', sit: 'lap:15', run: 'hands' });
});

test('arms at rest: the upper arm and the forearm hang where the body says, both sides alike', (t) => {
  if (!THREE) return t.skip('no three.js beside this checkout');
  const { Vector3, Quaternion, AnimationClip, QuaternionKeyframeTrack } = THREE, bones = new Map(), at = { clavicle: [0.02, 0, 0], shoulder01: [0.05, 0, 0], upperarm01: [0.08, 0, 0], upperarm02: [0, -0.14, 0], lowerarm01: [0, -0.14, 0], lowerarm02: [0, -0.12, 0], wrist: [0, -0.12, 0] };
  for (const [s, g] of [['L', 1], ['R', -1]]) for (const [n, [x, y, z]] of Object.entries(at)) bones.set(`${n}_${s}`, { t: new Vector3(x * g, y, z) });
  // (a take that holds the arms 25 degrees behind and the forearms bent well forward)
  const X = (d) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (d * Math.PI) / 180).toArray(), tr = (n, d) => new QuaternionKeyframeTrack(`${n}.quaternion`, [0, 1, 2], [...X(d), ...X(d + 1), ...X(d)]);
  const clip = new AnimationClip('idle', 2, ['L', 'R'].flatMap((s) => [tr('upperarm01_' + s, 25), tr('lowerarm01_' + s, -60), tr('wrist_' + s, 0)]));
  const out = RT.restArms(THREE, clip, { arm: [3, 6], fore: [15, 3] }, { bones }), track = (n) => new Quaternion().fromArray(out.tracks.find((k) => k.name === `${n}.quaternion`).createInterpolant().evaluate(0.5));
  const deg = (v, g) => [(Math.atan2(v.z, -v.y) * 180) / Math.PI, (Math.atan2(v.x * g, -v.y) * 180) / Math.PI], fwd = [];
  for (const [s, g] of [['L', 1], ['R', -1]]) { const u = track('upperarm01_' + s), f = u.clone().multiply(track('lowerarm01_' + s)), a = deg(new Vector3(0, -1, 0).applyQuaternion(u), g), b = deg(new Vector3(0, -1, 0).applyQuaternion(f), g); fwd.push(a[0]); assert.ok(Math.abs(a[0] - 3) < 3 && Math.abs(a[1] - 6) < 1.5, `upper arm ${s} ${a}`); assert.ok(Math.abs(b[0] - 15) < 5 && Math.abs(b[1] - 3) < 1.5, `forearm ${s} ${b}`); }
  assert.ok(Math.abs(fwd[0] - fwd[1]) > 1, 'a hair apart, not a mirror');
});

test('one turn of the upper back is put on once a frame: the walk takes back the look laid over it', () => {
  assert.match(src('wagmi/gait.js'), /if \(u\.hwWrote && x\.quaternion\.equals\(u\.hwWrote\)\) \{ x\.quaternion\.copy\(u\.hwBase\); u\.hwFrame = -1; \}/);
  assert.match(src('wagmi/storyrun/wardrobe.js'), /const c = globalThis\.document\?\.timeline\?\.currentTime/);
  assert.match(src('wagmi/game.js'), /if \(put\) \{ lastH = p\.heading \|\| 0; lastV = v; G\.acc = G\.yaw = G\.chest = G\.head = 0;/);
});

test('a room is heard as one: hardly any of its echo lands on top of the voice, and its walls are heard in the first 30 ms', () => {
  // (24 Dec: the mirror of a wall was drawn at the wrong place, inside the room: over half the echo fell in the first millisecond)
  for (const tag of ['small', 'corridor', 'medium', 'hall']) { const b = rooms().spaceOf(tag), sr = 48000, e = [0, 0, 0]; for (let c = 0; c < 2; c++) b.getChannelData(c).forEach((x, i) => { e[i < 0.001 * sr ? 0 : i < 0.03 * sr ? 1 : 2] += x * x / 2; }); assert.ok(e[0] < 0.05 * (e[0] + e[1] + e[2]), `${tag}: ${(100 * e[0] / (e[0] + e[1] + e[2])).toFixed(0)}% on top of the voice`); const walls = 10 * Math.log10(e[1]); assert.ok(walls > -26 && walls < -17, `${tag}: walls ${walls.toFixed(1)} dB`); }
});

test('seated, the clip holding his collarbones still: the room\'s limit on them is one turn a frame, the arm steady under it', async (t) => {
  if (!THREE) return t.skip('three is not here');
  // (sets.js's own lines, run on two bones for 40 frames: a collarbone 14 degrees up, kept to [-4, 4], the chest breathing under it; the arm is given back to its clip each frame, as gait.js restore does)
  const W = src('wagmi/storyrun/wardrobe.js'), S = src('wagmi/storyrun/sets.js'), once = cut(W, 'function turnWorld(b, qw)', '\n') + '\n' + cut(W, 'export function turnOnce(', '\nlet frameNo').replace('export ', ''), limit = cut(S, '    if (P.shoulders && !P.kneel', '    // (a hand to a point of their own');
  const run = new Function('THREE', 'P', 'B', 'frame', `const _pq = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), thisFrame = () => frame; ${once}\n${limit}`);
  const root = new THREE.Object3D(), chest = new THREE.Bone(), B = { clavicle_L: new THREE.Bone(), upperarm01_L: new THREE.Bone() }, hand = new THREE.Object3D(); root.add(chest); chest.add(B.clavicle_L); B.clavicle_L.add(B.upperarm01_L); B.upperarm01_L.add(hand); B.upperarm01_L.position.set(0.16, 0.04, 0); hand.position.set(0.05, -0.55, 0.1);
  const arm = B.upperarm01_L.quaternion.clone(), at = new THREE.Vector3(); let last = null, most = 0;
  for (let i = 0; i < 40; i++) { chest.rotation.set(0, 0, 0.004 * Math.sin(i / 6)); const u = B.upperarm01_L; if (u.userData.hwWrote && u.quaternion.equals(u.userData.hwWrote)) u.quaternion.copy(arm); root.updateMatrixWorld(true); run(THREE, { shoulders: [-4, 4], fig: { root } }, B, i + 1); root.updateMatrixWorld(true); hand.getWorldPosition(at); if (last) most = Math.max(most, last.distanceTo(at)); last = at.clone(); }
  assert.ok(most < 0.003, `the hand moved ${(most * 1000).toFixed(1)} mm from one frame to the next`);
});
