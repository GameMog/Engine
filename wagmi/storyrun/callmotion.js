// Mog City story runner: how somebody at a webcam moves while they talk and while they listen (a call's tile, sets.js lapArms), the
// pure part: no three.js, no clock of its own (tests/goonstown-calls.test.mjs). Made for GOON ZOOM, 24 Dec: the
// seated takes keep all their movement in the hands, which a head-and-shoulders picture does not show, and the look into the lens
// (cast.js gazeStep) holds the head to it, so a face talked on a body that stood dead still. A person on a call moves with their own
// voice: the head dips on the words they lean on, settles a little to one side for each new thought, and the chest and shoulders go
// with it, later and by less; listening, they breathe, shift now and then, and nod along once in a while. Small: a few degrees at the
// head, one or two at the chest; anything more soon looks restless.
//   const M = callMotion(seed)
//   M.step(dt, { talking, level }) -> { yaw, pitch, roll, lean, side, turn }   radians, the same object each time
//     level: how loud the voice is now, 0..1, or null when there is no sound to go by (a soft beat of its own then)
//     yaw (+ to their left), pitch (+ down), roll (+ toward their left shoulder): the head over its look at the lens
//     lean (+ toward the lens), side (+ toward their left), turn (+ to their left): the chest over the take
const D = Math.PI / 180;
export const CALM = {
  talk: { every: [1.1, 2.6], yaw: 4.2, pitch: 1.8, roll: 2.6, lean: 1.5, side: 1.1, turn: 1.6, w: 4.2 },
  hear: { every: [3.2, 7.5], yaw: 2.2, pitch: 1.1, roll: 1.6, lean: 0.7, side: 0.5, turn: 0.7, w: 1.9 },
  beat: { gain: 5.2, most: 4.2, w: 13, chest: 0.24 }, nod: { every: [6, 15], deg: 2.6, w: 9 }, breath: { deg: 0.45, s: 4.4 },
};
export function callMotion(seed = 1) {
  let n = (seed >>> 0) || 1; const rnd = () => { n = (n + 0x6D2B79F5) >>> 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const between = ([a, b]) => a + rnd() * (b - a), KEYS = ['yaw', 'pitch', 'roll', 'lean', 'side', 'turn'];
  const at = {}, to = {}, v = {}, out = {}; for (const k of KEYS) at[k] = to[k] = v[k] = out[k] = 0;
  let t = 0, next = 0, was = null, side = rnd() < 0.5 ? -1 : 1, fast = 0, slow = 0, dip = 0, dipV = 0, nodAt = between(CALM.nod.every), nodT = -1, ph = rnd() * 6.283, w = CALM.hear.w;
  // (a critically damped spring, by its exact step: the same at 20 frames a second as at 120)
  const spring = (x, vel, goal, om, dt) => { const y = x - goal, e = Math.exp(-om * dt), c = vel + om * y; return [goal + (y + c * dt) * e, (vel - om * c * dt) * e]; };
  function settle(K, talking) {
    // (a new thought: the head over to the other side more often than not, the chest with it by a part)
    if (rnd() < 0.72) side = -side; const m = 0.35 + 0.65 * rnd();
    to.yaw = side * m * K.yaw * D; to.roll = (rnd() < 0.65 ? -side : side) * (0.25 + 0.75 * rnd()) * K.roll * D; to.pitch = (rnd() * 2 - 1) * K.pitch * D;
    to.lean = (talking ? 0.35 + 0.65 * rnd() : rnd() * 2 - 1) * K.lean * D; to.side = side * (0.3 + 0.7 * rnd()) * K.side * D; to.turn = side * m * K.turn * D; next = t + between(K.every);
  }
  return {
    step(dt0, { talking = false, level = null } = {}) {
      const dt = Math.min(0.1, Math.max(0, +dt0 || 0)); t += dt; const K = talking ? CALM.talk : CALM.hear;
      if (was !== talking || t >= next) { settle(K, talking); was = talking; }
      w += (K.w - w) * (1 - Math.exp(-dt / 0.4));
      for (const k of KEYS) [at[k], v[k]] = spring(at[k], v[k], to[k], k === 'lean' || k === 'side' || k === 'turn' ? w * 0.62 : w, dt);
      // (the words leaned on: the voice's own rise over what it has been, a dip of the head that comes straight back)
      const l = !talking ? 0 : level == null ? Math.max(0, 0.34 + 0.3 * Math.sin(t * 7.1 + ph) * Math.sin(t * 2.3 + 1.7 * ph)) : Math.min(1, Math.max(0, level));
      fast += (l - fast) * (1 - Math.exp(-dt / 0.045)); slow += (l - slow) * (1 - Math.exp(-dt / 0.5));
      let goal = Math.min(CALM.beat.most, Math.max(0, fast - slow) * CALM.beat.gain * 4) * D;
      // (listening, now and then, a nod or two along)
      if (!talking) { if (nodT < 0 && t >= nodAt) nodT = 0; if (nodT >= 0) { nodT += dt; goal = Math.max(0, Math.sin(nodT * 7.5)) * CALM.nod.deg * D * (nodT < 0.45 ? 1 : 0.6); if (nodT > 0.84) { nodT = -1; nodAt = t + between(CALM.nod.every); goal = 0; } } } else { nodT = -1; nodAt = Math.max(nodAt, t + 2); }
      [dip, dipV] = spring(dip, dipV, goal, talking ? CALM.beat.w : CALM.nod.w, dt);
      const br = Math.sin((t / CALM.breath.s) * 6.283 + ph) * CALM.breath.deg * D;
      out.yaw = at.yaw; out.roll = at.roll; out.pitch = at.pitch + dip; out.lean = at.lean + dip * CALM.beat.chest - br; out.side = at.side; out.turn = at.turn;
      return out;
    },
  };
}

// The same call in a graded world (Goonstown, W.cineGrade): somebody sat at a webcam, their hands in their lap. (24 Dec, on
// GOON ZOOM. The hands had been rested low, a fixed
// step from the shoulder, but each elbow was still sent where the take had it for a hand up in front of the chest: the upper arms stood
// 60 to 70 degrees off the body, 30 to 50 while they only listened, the cloth at the shoulders torn into spikes, and the elbows alone
// swung.) An arm hangs from its shoulder instead: the hand on the thigh, the elbow by the ribs and a little behind, and a talker's hands
// lift by a small share of the take's own gesture, never as high as the frame's foot.
//   lapArm({ take: [out, up, fwd], la, lb }, lim) -> { rest, lift, pole }   all [out, up, fwd] in the body's own frame, metres
//     take: where the take has the wrist from its shoulder; la, lb: the upper arm's and the forearm's length
//     rest: the hand's place in the lap, from the shoulder; lift: what the gesture adds to it; pole: the way the elbow points, from the shoulder
//   lapReach(d, la, lb, lim) -> how far the hand may be from its shoulder: never the arm dead straight, never folded shut
export const LAP = { up: -0.78, fwd: 0.43, out: -0.05, share: [0.1, 0.14, 0.1], most: [0.02, 0.035, 0.02], pole: [0.3, -0.3, -0.35], near: 0.6, far: 0.955, desk: 0.655 };
const cap = (v, m) => m * Math.tanh(v / m);
export function lapArm({ take, la, lb }, lim = LAP) {
  const L = la + lb; if (!take || !(L > 0.2 && L < 1.2)) return null;
  const rest = [lim.out * L, lim.up * L, lim.fwd * L];
  const lift = [0, 1, 2].map((i) => { const d = (take[i] - rest[i]) * lim.share[i]; return cap(i === 1 ? Math.max(0, d) : d, lim.most[i]); });
  return { rest, lift, pole: lim.pole.slice() };
}
// (desk: how high over the floor a seated wrist may come, m: a call's desk has its underside at 0.73, offices.js station)
export const lapReach = (d, la, lb, lim = LAP) => Math.min(lim.far * (la + lb), Math.max(lim.near * (la + lb), d));
