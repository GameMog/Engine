// The sound of a wet street (wagmi/audio/wetstreet.js): what it makes of the road and the weather, that a world without it has not
// one node of it, and that what it made is let go.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWetStreet, wetOf, rainOf, hissOf, bakeDrops, LEVEL } from '../wagmi/audio/wetstreet.js';
const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// a mixer with nothing behind it: counts what is made, keeps what each gain was last told
function mixer() {
  const made = [], param = (v) => ({ value: v, to: v, setTargetAtTime(x) { assert.ok(Number.isFinite(x), 'a finite value'); this.to = x; }, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = (kind, p = {}) => { const n = { kind, ...p, out: [], on: true, connect(to) { this.out.push(to); return to; }, disconnect() { this.on = false; } }; made.push(n); return n; };
  const ctx = { sampleRate: 8000, currentTime: 0, createBuffer: (c, len, sr) => { const d = Array.from({ length: c }, () => new Float32Array(len)); return { duration: len / sr, getChannelData: (i) => d[i] }; }, createChannelMerger: () => node('merger') };
  const M = { ctx, live: false, made, R: () => 0.5, now: () => ctx.currentTime, bus: { amb: node('amb'), sfx: node('sfx') }, white: {}, pink: {}, brown: {}, listener: { x: 0, y: 2, z: 0 }, doppler: () => 1,
    gain: (v = 1, to) => { const n = node('gain', { gain: param(v) }); if (to) n.connect(to); return n; }, filt: (t, f, q, to) => { const n = node('filt', { type: t, frequency: param(f), gain: param(0) }); if (to) n.connect(to); return n; }, pan: (v, to) => { const n = node('pan'); if (to) n.connect(to); return n; },
    src: (buf, { rate = 1, to } = {}) => { const n = node('src', { playbackRate: param(rate), start() { this.going = true; }, stop() { this.going = false; } }); if (to) n.connect(to); return n; }, burst: () => node('gain', { gain: param(0) }),
    spot: () => { const s = { in: node('gain', { gain: param(1) }), set(p) { this.at = p; }, off() { this.gone = true; } }; (M.spots ||= []).push(s); return s; } };
  made.length = 0; return M;
}
const env = (o) => ({ on: () => true, rain: () => 0, wet: () => 0, shelter: () => 0, talk: () => false, room: () => 1, ...o });
const run = (w, secs, s) => { for (let t = 0; t < secs; t += 1 / 30) w.update(1 / 30, s); };

test('what a tyre hears of the road, what the weather is as rain, what a speed brings', () => {
  assert.equal(wetOf(0.28), 0, 'a damp evening is dry to it'); assert.equal(wetOf(0.62), 1, 'the night of the city all of it'); assert.equal(wetOf(undefined), 0);
  assert.equal(rainOf({ mode: 'rain', intensity: 1 }), 1); assert.ok(rainOf({ mode: 'drizzle', intensity: 1 }) < 0.5); for (const m of ['mist', 'wind', 'clear']) assert.equal(rainOf({ mode: m, intensity: 1 }), 0, m); assert.equal(rainOf(undefined), 0);
  assert.equal(hissOf(0), 0); assert.equal(hissOf(0.8), 0, 'nothing at a walk'); assert.equal(hissOf(27), 1); assert.ok(hissOf(-10) > 0.15 && hissOf(10) < hissOf(20));
});

test('a world that does not ask for it has not one node of it, nor one that has gone dry and clear', () => {
  const M = mixer(), w = createWetStreet(M, {}); run(w, 2, { inCar: true, speed: 20, cars: [{ x: 3, z: 3, speed: 12, yaw: 0 }] }); assert.equal(M.made.length, 0); assert.equal(w.wet, 0);
  const D = mixer(), d = createWetStreet(D, {}, env()); run(d, 2, { inCar: true, speed: 20, cars: [{ x: 3, z: 3, speed: 12, yaw: 0 }] }); assert.equal(D.made.length, 0);
});

test('his tyres: with the speed, more as he slides, less while somebody talks; let go once he has stopped', () => {
  let talk = false; const M = mixer(), w = createWetStreet(M, {}, env({ wet: () => 0.62, talk: () => talk })), s = { inCar: true, speed: 8, slide: 0 }; run(w, 3, s);
  assert.equal(w.debug().built.tyres, true); const hiss = M.made.find((n) => n.kind === 'gain' && n.gain.to > 0 && n.gain.to < LEVEL.hiss), at = (v) => { s.speed = v; run(w, 1, s); return hiss.gain.to; };
  const a = at(10), b = at(20), c = at(30); assert.ok(a < b && b < c && c <= LEVEL.hiss * 1.3, `${a} ${b} ${c}`); s.slide = 1; assert.ok(at(30) > c * 1.3); s.slide = 0; talk = true; run(w, 1.5, s); assert.ok(at(30) < c * 0.85, 'under the lines'); talk = false;
  assert.ok(w.wet > 0.9); s.speed = 0; run(w, 6, s); assert.equal(w.debug().built.tyres, false); assert.equal(w.debug().swashes > 1, true);
  s.speed = 20; run(w, 2, s); s.inCar = false; run(w, 7, s); assert.equal(w.debug().built.tyres, false, 'on foot there are none'); assert.ok(w.wet < 0.01);
});

test('the rain: there while it falls, drawn off under a bridge, behind the wall in a room, on the roof only over him', () => {
  let rain = 1, shelter = 0, room = 1; const M = mixer(), w = createWetStreet(M, {}, env({ rain: () => rain, shelter: () => shelter, room: () => room })), s = { inCar: false, speed: 0 }; run(w, 4, s);
  const g = M.made.filter((n) => n.kind === 'gain'), [, bed, pat, roof] = g; assert.equal(w.debug().built.rain, true); assert.ok(bed.gain.to > LEVEL.bed * 0.7 && pat.gain.to > LEVEL.patter * 0.9); assert.ok(roof.gain.to < 1e-6);
  const open = bed.gain.to; s.inCar = true; run(w, 2, s); assert.ok(roof.gain.to > LEVEL.roof * 0.6); shelter = 1; run(w, 3, s); assert.ok(bed.gain.to < open * 0.55 && pat.gain.to < LEVEL.patter * 0.2 && roof.gain.to < LEVEL.roof * 0.05);
  shelter = 0; room = 0.35; run(w, 3, s); assert.ok(bed.gain.to < open * 0.5); assert.ok(roof.gain.to < 0.002, 'no roof of a car in a room');
  rain = 0; run(w, 9, s); assert.equal(w.debug().built.rain, false); assert.ok(M.made.filter((n) => n.kind === 'src').every((n) => !n.going), 'every loop of it stopped');
});

test('the cars going by: the nearest three on the move, the chase\'s among them, never his own nor a parked one', () => {
  const M = mixer(), me = { x: 0, z: 0, speed: 20, yaw: 0 }, cars = [me, { x: 4, z: 4, speed: 0, yaw: 0 }, { x: 5, z: 9, speed: 12, yaw: 0 }, { x: 6, z: 30, speed: 12, yaw: 0 }, { x: 5, z: 200, speed: 12, yaw: 0 }], chase = [{ x: -3, z: -6, vx: 0, vz: 18, yaw: 0 }, { x: -3, z: -14, vx: 0, vz: 18, yaw: 0 }];
  const w = createWetStreet(M, {}, env({ wet: () => 0.62 })); run(w, 2, { inCar: true, speed: 20, self: me, cars, blockers: chase }); assert.equal(w.debug().built.passing, 3);
  run(w, 2, { inCar: true, speed: 20, self: me, cars: [me, cars[1], cars[4]] }); assert.equal(w.debug().built.passing, 0);
});

test('a car going by is on its own road, not at the sea\'s level; one taken off the street, and his own held by a reset, are not heard', () => {
  const M = mixer(), me = { position: { x: 0, y: 28, z: 0 } }, w = createWetStreet(M, {}, env({ wet: () => 0.62 })), s = { inCar: true, speed: 20, y: 28, self: me };
  run(w, 2, { ...s, cars: [{ x: 4, y: 29, z: 4, speed: 12, yaw: 0, edge: {} }], blockers: [{ x: -3, z: -6, vx: 0, vz: 18 }] }); assert.deepEqual(M.spots.filter((p) => p.at).map((p) => p.at[1]).sort(), [28.3, 29.3]);
  run(w, 2, { ...s, cars: [{ x: 4, y: 29, z: 4, speed: 12, yaw: 0, edge: null }], blockers: [{ x: 0.3, z: 0.2, vx: 0, vz: 20 }] }); assert.equal(w.debug().built.passing, 0);
});

test('three of the chase round him, and the one that comes the other way is heard all the same', () => {
  const M = mixer(), w = createWetStreet(M, {}, env({ wet: () => 0.62 })), chase = [5, 6, 7].map((z) => ({ x: 2, z: -z, vx: 0, vz: 20 })), other = { x: -4, y: 0, z: 40, speed: -20, yaw: 0, edge: {} }; let heard = 0;
  for (let t = 0; t < 4; t += 1 / 30) { other.z = 40 - 20 * t; w.update(1 / 30, { inCar: true, speed: 20, y: 0, blockers: chase, cars: [other] }); if (w.voiceOf(other) > 0.5) heard += 1 / 30; }
  assert.ok(heard > 0.3, `${heard} s`); // (the seven tenths of a second it is among the nearest three, less the fades)
});

test('the drops: a loop with no seam, as loud at its end as in its middle, and never past full', () => {
  const ctx = { sampleRate: 22050, createBuffer: (c, len) => { const d = new Float32Array(len); return { getChannelData: () => d }; } }, d = bakeDrops(ctx, { secs: 3 }).getChannelData(0), rms = (a, b) => Math.sqrt(d.slice(a, b).reduce((s, x) => s + x * x, 0) / (b - a)), n = d.length;
  let top = 0; for (const x of d) top = Math.max(top, Math.abs(x)); assert.ok(top > 0.89 && top <= 0.901); assert.ok(Math.abs(d[0] - d[n - 1]) < 0.35);
  const q = rms(0, n >> 2), z = rms(n - (n >> 2), n); assert.ok(q / z > 0.5 && q / z < 2, `${q} ${z}`);
});

test('where it is wired: asked for by the story\'s pack alone, and the tyres scream less on the wet', () => {
  assert.match(src('wagmi/storyrun/runner.js'), /if \(m\.streetsWanted\(def0\)\) \{ W\.streets = m\.createStreets\(W\); W\.wetStreets = !!W\.streets; \}/, 'and where the streets are drawn: a phone is as it was');
  assert.match(src('wagmi/audio/index.js'), /st\.wet = wet\.wet;/); assert.match(src('wagmi/audio/playercar.js'), /\* \(1 - 0\.35 \* \(s\.wet \|\| 0\)\)/);
});
