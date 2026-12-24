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
  const st = src('wagmi/street/index.js'); assert.equal((st.match(/, c\.position\.y\)/g) || []).length, 4); assert.match(src('wagmi/street/crowd.js'), /const apart = \(x, z, y\) => LEVELS && y != null && Math\.abs\(cm\.groundAt\(x, z\) - y\) > 2\.6;/);
});

test('every room indoors gives back an echo well under the voice, and dies in its own time', () => {
  const code = cut(src('wagmi/radio/voices.js'), 'const SPACES = {', '  const ROOMS = {') + cut(src('wagmi/radio/voices.js'), '  function spaceOf(tag) {', '  function roomOf(tag) {'), sr = 48000;
  const ctx = { sampleRate: sr, createBuffer: (n, len) => { const d = Array.from({ length: n }, () => new Float32Array(len)); return { length: len, getChannelData: (c) => d[c] }; } };
  const { SPACES, spaceOf } = new Function('ctx', `const irs = {}; ${code}; return { SPACES, spaceOf };`)(ctx);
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
