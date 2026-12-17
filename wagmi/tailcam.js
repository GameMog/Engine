// Mog City: THE CHASE VIEW of a world that asks for one (cine.chaseCam in its pack; Goonstown, the owner, 16 Dec: "higher
// quality, spare no expense"). The whole rear of the car and a strip of the road under it at every speed, on every hill
// and with a chaser on the bumper; the speed in the lens and the hand; the view into a corner before the car is in it.
// Every other world, a phone, WebGL 2 and ?chasecam=0 keep js/cameras.js and wagmi/carframe.js to the last digit:
// js/cameras.js asks for any of this only when there is a cs.tailCam.
//
// WHERE THE LENS STANDS is solved, not scaled: for this car's rear as it is drawn (REARS), the lens angle of this frame and
// the road's slope, the one place from which the car is `size` of the frame's width, its lowest edge `low` down the frame
// and the horizon `horizon` down it (TAIL). wagmi/carframe.js goes by a car's width and roof alone: a long tail (Doug's
// coupe) hung out of the frame's bottom on every street, the more so off the line and on a hill.
//
// WHAT HE FEELS (FEEL) leans on those same three numbers, so it never pushes the car out of the frame: on the brakes the
// view dips and comes a touch closer; on the boost it is pushed back as the lens opens; a hard turn or a slide leans the
// horizon a degree or two; from about 30 mph the road is in the hand, its bumps laid along the street (so they come
// faster as he does), a pixel or two of them; a blow kicks the view once, nose down (more road, never less), and is gone
// in half a second. The lean, the hand and the kick are off for anyone who asks for less motion (prefers-reduced-motion).
//
// INTO THE CORNER: the way his route runs a second or two ahead (the GPS's, or a rampage's own) turns the view toward it
// before he turns the wheel, so the street he is about to be in is already in the frame; and in the turn itself the view
// leads the car's nose, where the old one trailed it by as much.
//
// js/cameras.js asks, each frame of the car's chase view:
//   cs.tailCam(car, { fov, base, held, v, far, dt, fresh, orbit, spin }) -> { fov, dist, h0, lookY, slope, rise, boom, look }
//   cs.tailCam.over(car, lens, boxes, dt) -> m   how much higher the lens must stand to see his lamps over a car between the two
//   cs.tailCam.guard(car, camera, look, dt, hold)   with the lens where the walls, the chasers and the hills left it: the
//                        look tipped and turned by whatever keeps the whole of the car's rear in the frame
//   cs.tailCam.finish(car, camera, dt)   once aimed: the lean, the road in the hand, a blow's kick
// and the game, window.WAGMI.tailcam:
//   box()                the player's car on the screen and in the world, for whatever must not smear it (a motion blur):
//                          on                 he is in it and the lens sees it
//                          x0, y0, x1, y1     its rectangle, shares of the frame from its top left
//                          center { x, y, z }, half { x across, y up, z along }   its box in the world, mirrors, wheels and all
//                          heading (its nose toward (sin, cos)), pitch (+ its nose up), roll, axes [across x3, up x3, along x3]
//                          cut                the lens jumped since the last frame (a cut, a teleport): nothing to smear
//                          chase              it is this view that is drawing, not a crash shot or a scene
//                        read off the lens as it stands: ask once it is where the frame will be drawn from. The same object
//                        each time, its numbers new
//   kick(a, dx, dz)      a blow (0..1) that throws him along (dx, dz); wagmi/crash's jolts come here while this view is up
//   set({ TAIL's or FEEL's names }), still(true | false | null: as the system says), state(), on
// Pure but for installTailCam: no three.js (tests/tailcam.test.mjs runs it in node, through the real js/cameras.js).
import { carFrame } from './carframe.js';

export const TAIL = Object.freeze({
  size: 0.33, sizeMin: 0.275,  // the car's width as it is drawn, a share of a 16:9 frame's, and the least a tall car gets
  low: 0.925, lowMin: 0.88,    // its lowest edge, down the frame: under it, the strip of road; a low car shows more of it
  lowMax: 0.95, lowEnd: 0.975, // where the view starts to tip down after it, whatever put the lens there, and where it stops dead
  side: 0.2,                   // how near the frame's sides it may come in a corner or a slide (the map and the speed stand there)
  horizon: 0.385, horizonMin: 0.335, fast: 0.01, // the horizon, down the frame; a tall car is looked over from higher up; a little further down by 67 mph
  gap: 0.09, gapMax: 0.135,    // the road ahead, between the horizon and the roofline: the least of it, and the most
  tau: 0.3, tip: 0.1, untip: 0.35, guard: 0.3, // s the rig takes to lean with a hill; s the view takes to tip and to let go; rad at most
});
export const FEEL = Object.freeze({
  // the brakes: the m/s² where they start to show, and over how many more; what they take off the horizon, and add to the size
  brake: [3, 13], dip: 0.017, closer: 0.06,
  // pulling away: the same; the boost's own share of it; the size let go, more road under the tail, the horizon down; as the boost
  // is lit, the degrees the lens jumps open and the m it is thrown back
  push: [6, 16], pushBoost: 0.55, back: 0.085, under: 0.035, rise: 0.004, punch: 2.4, jerk: 0.07,
  // the lean: rad in a hard turn, and the m/s² sideways of one; a slide's own; at most
  lean: 0.031, leanAt: 15, leanSlide: 0.009, leanMax: 0.037,
  // the corner ahead: how far on he is led (m, m more for each m/s, at most); the view's share of the turn there, rad at most; the
  // lens's share of that, round the car; a turn his speed could not make (m/s² sideways, over how many more) is not where he goes
  reach: [10, 1.6, 56], into: 0.52, intoMax: 0.27, swing: 0.34, bite: [24, 26],
  // the turn he is in: rad at full lock; s of the car's own turning the lens comes round by, and the look leads by; rad in all
  steer: 0.06, round: 0.14, lead: 0.22, most: 0.34,
  // the road in the hand: the m/s it starts at, and over how many more; rad and m of it at full
  hand: [12, 38], shake: 0.0021, bob: 0.0055,
  // a blow: rad nose down, rolled, turned; m along it; rad of rattle
  kick: [0.023, 0.027, 0.011], shove: 0.12, rattle: 0.0065,
});
const D2 = Math.PI / 360, K = 16 / 9, TILT = 0.09, RISE = 0.85; // (js/cameras.js: the orbit's rest pitch, its share of the height)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); }, toward = (rate, dt) => 1 - Math.exp(-rate * dt);

// a car as drawn (m, the axles' middle the origin, nose +z): wide [half its width, up, z] where it is widest from behind, low
// [up, z] its lowest edge seen from there, top [[up, z], ...] its roofline's ends (not a light bar or a lidar's dome), box
// [half its width, its top, its tail, its nose], mirrors and all. Read off the models in the game: car.body is 0.10 m short
// at Doug's tail, and the robotaxi's takes in its mirrors and its lidar
export const REARS = Object.freeze({
  muscle69: { wide: [0.888, 0.686, -2.745], low: [0.353, -2.63], top: [[1.368, 0.309], [1.399, -0.5]], box: [0.979, 1.4, -2.784, 2.467] },
  waymo: { wide: [0.926, 0.978, -2.155], low: [0.2, -2.26], top: [[1.734, 0.34], [1.94, -0.86]], box: [1.078, 2.112, -2.261, 2.319] },
  kastell: { wide: [0.945, 0.617, -2.225], low: [0.322, -2.1], top: [[1.961, 0.813], [1.92, -2.3]], box: [1.132, 1.961, -2.508, 2.338] },
  'doug-interceptor': { wide: [0.877, 0.76, -2.2], low: [0.22, -2.534], top: [[1.364, 0.22], [1.42, -0.58]], box: [1.026, 1.491, -2.58, 2.579] },
  'mc-roadster': { wide: [0.996, 0.774, -1.985], low: [0.123, -2.09], top: [[1.127, 0.331], [1.159, -0.155]], box: [1.022, 1.159, -2.155, 2.242] },
  'jensen-wedge': { wide: [0.929, 0.438, -1.611], low: [0.273, -1.833], top: [[1.0, 0.473], [1.047, 0.05]], box: [0.967, 1.047, -1.977, 2.217] },
});
// (the rig he is driving: a worn story car's, storyrun/ride.js wearHotel, else his own)
const rigOf = (car) => { const rs = car?.roadster, W = rs?.__worn, w = W?.id ? W.rigs?.[W.id] : null; return w ? w.hotel?.rs || w : W?.id ? null : rs; };
export function rearOf(car) {
  const id = String(car?.roadster?.__worn?.id || '').split('@').pop(), fleet = rigOf(car)?.fleet;
  if (fleet && REARS[fleet]) return REARS[fleet];
  if (/waymo|driftline/.test(id)) return REARS.waymo;
  if (Object.prototype.hasOwnProperty.call(REARS, id)) return REARS[id];
  const B = car?.body || {}, hx = B.hx > 0 ? B.hx : 0.95, z0 = B.z0 < -0.5 ? B.z0 : -2.4, z1 = B.z1 > 0.5 ? B.z1 : 2.4, top = B.top > 0.6 ? B.top : 1.4;
  return { wide: [hx * 0.94, 0.7, z0 + 0.08], low: [0.3, z0 + 0.12], top: [[top * 0.98, z1 * 0.14], [top, -0.4]], box: [hx + 0.05, top, z0 - 0.06, z1] };
}

// -> { D behind the axles' middle, H over the road, p the view's pitch down (rad) }, exactly; held: the lens angle the size is
// kept to (wider than that, the car is let go smaller)
export function solve(R, fov, held = fov, size = TAIL.size, horizon = TAIL.horizon, low = TAIL.low) {
  const t = Math.tan(fov * D2), p = Math.atan((1 - 2 * horizon) * t), q = Math.tan(p + Math.atan((2 * low - 1) * t));
  const c = Math.cos(p), s = Math.sin(p), [w, y, z] = R.wide, deep = w / (Math.tan(Math.min(held, fov) * D2) * size * K);
  const D = (deep - z * c - (R.low[0] + q * R.low[1] - y) * s) / (c + q * s);
  return { D, H: R.low[0] + q * (D + R.low[1]), p };
}
// (a point of the car, up y and z along it, down the frame: 0 its top, 1 its bottom)
export const screenY = (S, fov, y, z) => 0.5 + Math.tan(Math.atan2(S.H - y, S.D + z) - S.p) / Math.tan(fov * D2) / 2;
// a tall car is looked over from a little higher, then stood a little further off, until the road ahead shows over its roof; a
// low one has the lens come down with it, more road under it
export function fitTo(R, fov = 58, T = TAIL) {
  const roof = (S) => Math.min(...R.top.map(([y, z]) => screenY(S, fov, y, z)));
  const gap = (size, horizon, low) => roof(solve(R, fov, fov, size, horizon, low)) - horizon;
  const bis = (a, b, ok) => { for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; } return a; };
  let size = T.size, low = T.low, horizon = T.horizon;
  if (gap(size, horizon, low) < T.gap) {
    horizon = gap(size, T.horizonMin, low) >= T.gap ? bis(T.horizonMin, horizon, (m) => gap(size, m, low) >= T.gap) : T.horizonMin;
    if (gap(size, horizon, low) < T.gap) size = bis(T.sizeMin, size, (m) => gap(m, horizon, low) >= T.gap);
  }
  if (gap(size, horizon, low) > T.gapMax) low = bis(T.lowMin, low, (m) => gap(size, horizon, m) <= T.gapMax);
  return { size, low, horizon };
}

// how things move: glide eases to where it is wanted with no jolt at either end (a spring that never overshoots), T s about
const spring = () => ({ x: 0, v: 0 });
const glide = (s, want, T, dt) => {
  const w = 2 / T, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), d = s.x - want, t = (s.v + w * d) * dt;
  s.v = (s.v - w * t) * e; s.x = want + (d + t) * e;
};
// (a blow's spring: WN rad/s, let ring once; OUT the speed that swings it 1 out)
const WN = 21, ZN = 0.52, WD = WN * Math.sqrt(1 - ZN * ZN), OUT = WN / Math.exp(-ZN * Math.acos(ZN) / Math.sqrt(1 - ZN * ZN));
// (a bump every so many metres of road: smooth, -1..1, the same street the same bumps)
const rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const bump = (x) => { const i = Math.floor(x), f = x - i; return rnd(i) + (rnd(i + 1) - rnd(i)) * f * f * (3 - 2 * f); };
// (how far its nose is up, rad: the road's, the chassis's springs' and its body's own, vehicles/build-vehicle.js bodyPivot)
const bodyTurn = (car, k) => { const b = rigOf(car)?.body; return (b?.isObject3D && b.parent?.rotation?.[k]) || 0; };
const pitchOf = (car) => (car.terrainPitch || 0) - (car.chassisPivot?.rotation?.x || 0) - bodyTurn(car, 'x');

// frameOf(body): carframe.js carFrame, to tell what a step has added to the car's own framing (a tail's lifted lens, a tow's:
//   runner.js), kept on top;   ahead(car, reach): the way his route runs `reach` m on, rad off his nose (+ to his left), or
//   null;   still(): less motion
export function createTailCam({ frameOf = carFrame, T = TAIL, F = FEEL, ahead = null, still = () => false } = {}) {
  const S = {
    // (the car he is in, and its fit)
    body: null, id: null, R: null, own: null, base: 58, pts: null, feet: [], size: T.size, low: T.low, horizon: T.horizon,
    // (what it is doing)
    x: null, y: 0, z: 0, h: 0, v: 0, fall: 0, acc: 0, turn: 0, lat: 0, slope: 0, road: 0, calm: 9, way: null,
    // (what the view makes of it)
    brake: spring(), push: spring(), punch: spring(), into: spring(), steer: spring(), lean: spring(), pan: spring(), over: spring(), hand: 0, tip: 0, lowAt: 0,
    t: 0, yaw: 0, orbit: 0, rattle: 0, hitAt: -9, hitA: 0,
  };
  const kick = { p: spring(), r: spring(), y: spring(), f: spring(), s: spring() }, KS = Object.values(kick);
  const out = { fov: 58, dist: 0, h0: 0, lookY: 0, slope: 0, rise: 0, boom: 0, look: 0 };
  const rest = () => {
    for (const s of [S.brake, S.push, S.punch, S.into, S.steer, S.lean, S.pan, S.over, ...KS]) s.x = s.v = 0;
    S.acc = S.turn = S.lat = S.hand = S.rattle = S.tip = S.fall = 0;
  };
  const wear = (car, base) => {
    const id = car.roadster?.__worn?.id || null; if (car.body === S.body && id === S.id && S.R) return;
    Object.assign(S, { body: car.body, id, base, R: rearOf(car), own: frameOf ? frameOf(car.body) : null });
    S.pts = pointsOf(S.R, car.axle); S.feet = feetOf(S.R, car.axle); Object.assign(S, fitTo(S.R, base, T));
  };

  // what the car is doing, and what the view is to make of it
  function feel(car, run, moved, g, dt, orbit, spin) {
    const go = Math.abs(run), dir = run < 0 ? -1 : 1, slide = car.slide || 0, moving = still() ? 0 : 1;
    // (how hard it pulls or brakes along its way (a crash's stop is no braking), how hard it is turned and which way)
    const a = (run - S.v) / dt * dir; if (Math.abs(a) < 42) S.acc += (a - S.acc) * toward(7, dt);
    // (spin: what a blow has turned it by, which the view rides through, js/cameras.js: no turn of his)
    S.turn += (clamp(wrap(car.heading - spin - S.h) / dt, -3, 3) - S.turn) * toward(6, dt);
    S.lat += ((Number.isFinite(car.latF) ? car.latF : run * S.turn) * Math.min(1, go / 6) - S.lat) * toward(6, dt);
    S.slope += (g - S.slope) * toward(1 / T.tau, dt); S.road += Math.min(moved, 4);
    const b = clamp((-S.acc - F.brake[0]) / F.brake[1], 0, 1), pull = clamp((S.acc - F.push[0]) / F.push[1], 0, 1);
    const u = clamp(pull * 0.65 + (car.boosting ? F.pushBoost : 0), 0, 1);
    glide(S.brake, b, b > S.brake.x ? 0.24 : 0.55, dt); glide(S.push, u, u > S.push.x ? 0.3 : 0.95, dt);
    // (the boost lit, not a tap of it every second: the lens jumps open and settles back on what its speed asks)
    if (car.boosting) { if (S.calm > 1.2 && go > 4) { S.punch.v = F.punch * 13.6; kick.f.v = -F.jerk * OUT * moving; } S.calm = 0; } else S.calm += dt;
    glide(S.punch, 0, 0.4, dt);
    // (a kerb taken, and the road met again past a crest, faster than it falls away by itself: blows from under him, one at a time;
    // a set piece's flight and the thrusters' hop land with a jolt of their own)
    const step = car.position.y - S.y - out.rise, fall = car.air ? 0 : car.fallVel || 0, met = fall ? 0 : S.fall - 1.6 * Math.max(0, -out.rise / dt); S.fall = fall;
    if (S.t - S.hitAt > 1.2) { if (step > 0.08 && step < 0.6 && go > 3 && !car.air) cam.kick(Math.min(0.35, step * 2 * Math.min(1, go / 15))); else if (met > 2.6) cam.kick(clamp((met - 1.8) / 8, 0, 0.7)); }
    // (into the corner ahead: not while he looks round himself, nor backing up, nor for a turn he is far too fast for)
    const free = go > 2 && dir > 0 && Math.abs(orbit) < 0.35 ? smooth((go - 2) / 7) : 0, reach = Math.min(F.reach[0] + go * F.reach[1], F.reach[2]);
    S.way = free && ahead ? ahead(car, reach) : null; let into = 0;
    if (S.way !== null) {
      S.way = wrap(S.way + spin);
      const need = go * go * 2 * Math.abs(Math.sin(S.way)) / reach, can = 1 - smooth((need - F.bite[0]) / F.bite[1]), on = 1 - smooth((Math.abs(S.way) - 1.5) / 0.5);
      into = clamp(S.way * F.into, -F.intoMax, F.intoMax) * can * on * free;
    }
    glide(S.into, into, 0.42, dt); glide(S.steer, clamp(car.steerK || 0, -1, 1) * F.steer * free, 0.22, dt);
    glide(S.lean, moving * clamp(F.lean * Math.tanh(S.lat / F.leanAt) + F.leanSlide * slide * Math.sign(S.lat), -F.leanMax, F.leanMax), 0.38, dt);
    const hand = Math.pow(clamp((go - F.hand[0]) / F.hand[1], 0, 1), 1.25) * (1 + 0.4 * slide + (car.boosting ? 0.25 : 0));
    S.hand += (moving * hand - S.hand) * toward(6, dt);
  }

  function cam(car, { fov, base = fov, held = fov, v = 0, far = 0, dt = 0, fresh = false, orbit = 0, spin = 0 }) {
    wear(car, base);
    const P = car.position, run = car.speed || 0, first = S.x === null, mx = first ? 0 : P.x - S.x, mz = first ? 0 : P.z - S.z, moved = Math.hypot(mx, mz);
    const g = Number.isFinite(car.terrainPitch) && !car.air && !car.leap ? clamp(car.terrainPitch, -0.36, 0.36) : 0;
    if (fresh || first || moved > 5 + Math.abs(run) * dt * 2) { rest(); S.slope = g; out.rise = 0; } // (put somewhere else: nothing is carried there)
    else {
      out.rise = (mx * Math.sin(car.heading) + mz * Math.cos(car.heading)) * Math.tan(g); // (m the road itself took him up since the last frame)
      if (dt > 0) feel(car, run, moved, g, dt, orbit, spin);
    }
    S.x = P.x; S.y = P.y; S.z = P.z; S.h = car.heading - spin; S.v = run; S.orbit = orbit;
    // (the same three numbers, leant on by what he feels, and the place they ask for)
    const b = S.brake.x, u = S.push.x, lens = out.fov = fov + S.punch.x, size = S.size * (1 + F.closer * b - F.back * u);
    const horizon = S.horizon + T.fast * clamp(v / 30, 0, 1) - F.dip * b + F.rise * u, L = solve(S.R, lens, held, size, horizon, S.low - F.under * u);
    const dd = S.own ? car.chaseDistance - S.own.chaseDistance : 0, dh = S.own ? car.chaseHeight - S.own.chaseHeight : 0, up = dd > 0.6 || dh > 0.6;
    out.dist = (L.D + (up ? Math.max(0, dd) : 0)) / Math.cos(TILT);
    out.h0 = L.H + (up ? Math.max(0, dh) : 0) - Math.sin(TILT) * out.dist * RISE;
    out.lookY = L.H - Math.tan(L.p) * (L.D + 5.2 + far);
    const w = Math.abs(orbit) < 0.35 ? S.turn * Math.min(1, Math.abs(run) / 9) : 0;
    out.slope = S.slope; out.boom = S.into.x * F.swing + w * F.round;
    out.look = F.most * Math.tanh((S.into.x + S.steer.x + w * F.lead) / F.most);
    return out;
  }

  // Somebody's car between the lens and his tail, a chaser on his bumper or just off its corner (boxes: js/cameras.js
  // nearBoxes): m the lens must rise to see his lamps over it, and to be over its roof, not in its cabin. A car's shape is
  // guessed from its box: its nose 0.58 of its height, its bonnet's end, a third of the way back, 0.42 m under its roof. (A low one
  // touching him hides the lamps from any height: the lens is left where it is)
  cam.over = (car, X, boxes, dt = 0) => {
    const R = S.R; if (!R) return 0; const P = car.position, sh = Math.sin(car.heading), ch = Math.cos(car.heading), w = R.wide[0], z0 = R.box[2], slope = Math.tan(car.terrainPitch || 0);
    const lens = (X.x - P.x) * sh + (X.z - P.z) * ch, off = (X.x - P.x) * ch - (X.z - P.z) * sh, deep = z0 - lens; if (!(deep > 0.8)) return 0;
    const lamp = P.y + R.wide[1] + z0 * slope; let up = 0;
    for (const b of boxes) {
      const o = b.obb; if (!b.street || !o || o.hz < 1.5 || o.hx > 2 || b.maxY - lamp > 2.6) continue;
      // (it in his own frame: how far along, how far across)
      const dx = o.cx - P.x, dz = o.cz - P.z, a = dx * sh + dz * ch, l = dx * ch - dz * sh, c = Math.abs(o.cs * ch + o.sn * sh), s = Math.abs(o.sn * ch - o.cs * sh);
      const long = o.hz * c + o.hx * s, wide = o.hx * c + o.hz * s, nose = a + long, gap = Math.max(0.3, z0 - nose); if (nose > z0 + 0.6 || gap > deep + 0.2) continue;
      const k = Math.min(1, gap / deep), half = w * (1 - k) + 0.05; if (l - wide > off * k + half || l + wide < off * k - half) continue;
      const foot = P.y + nose * slope, front = foot + (b.maxY - foot) * 0.58, back = gap + long * 0.6, cowl = b.maxY - 0.42; let y = back < deep + 0.35 ? b.maxY + 0.2 : 0;
      if (front > lamp) y = Math.max(y, lamp + (front - lamp) / k); if (cowl > lamp && back < deep) y = Math.max(y, lamp + (cowl - lamp) * deep / back);
      up = Math.max(up, Math.min(1.3, y - X.y));
    }
    glide(S.over, up, up > S.over.x ? 0.45 : 1.1, dt); return S.over.x > 0.02 ? S.over.x : 0; // (no leap: he is being rammed, not filmed from a crane)
  };
  // With the lens and the look as the city's camera left them (up over a chaser on his bumper, a crest, the car squatting off
  // the line, its tail swung out in a slide), the view tips down by what keeps the car's lowest edge off the frame's bottom, a
  // little more while the horizon leans (the tail's corners hang lower), and turns by what keeps the car clear of its sides.
  // hold false (he looks round himself, the damage look has the lens): let go, as gently as it took hold
  cam.guard = (car, C, look, dt = 0, hold = true) => {
    const R = S.R; if (!R || !C) return 0;
    const X = C.position, P = car.position, g = pitchOf(car), c = Math.cos(g), s = Math.sin(g), sh = Math.sin(car.heading), ch = Math.cos(car.heading);
    const vx = look.x - X.x, vz = look.z - X.z, vh = Math.hypot(vx, vz); if (!(vh > 0.5)) return 0;
    // (its lowest edge: the tail's foot; turned across the view by a blow, the corner or the tyre nearest the lens)
    let at = -9; for (const [lx, y, z] of S.feet) {
      const lz = z * c - y * s, on = ((P.x + sh * lz + ch * lx - X.x) * vx + (P.z + ch * lz - sh * lx - X.z) * vz) / vh; if (on > 0.6) at = Math.max(at, Math.atan2(X.y - P.y - y * c - z * s, on));
    }
    if (at < -2) return 0;
    const t = Math.tan(C.fov * D2), p = Math.atan2(X.y - look.y, vh), hang = 0.28 * Math.abs(S.lean.x);
    const want = hold ? clamp(at - p - Math.atan((2 * (T.lowMax - hang) - 1) * t), 0, T.guard) : 0;
    const dead = hold ? clamp(at - p - Math.atan((2 * (T.lowEnd - hang) - 1) * t), 0, T.guard) : 0;
    S.tip = Math.max(dead, dt > 0 ? S.tip + (want - S.tip) * toward(1 / (want > S.tip ? T.tip : T.untip), dt) : want);
    // (its two rear corners across the frame: how far each stands from the middle of the view, and how far it may)
    const [w, wy, wz] = R.wide, edge = Math.atan((1 - 2 * T.side) * t * (C.aspect || K)); let turn = 0;
    if (hold) for (let i = -1; i < 2; i += 2) {
      const dx = P.x + sh * wz + ch * w * i - X.x, dz = P.z + ch * wz - sh * w * i - X.z, deep = ((dx * vx + dz * vz) / vh) * Math.cos(p) + (X.y - P.y - wy) * Math.sin(p);
      const a = Math.atan2((dx * vz - dz * vx) / vh, deep); if (a > edge) turn = Math.max(turn, a - edge); else if (a < -edge) turn = Math.min(turn, a + edge);
    }
    if (dt > 0) glide(S.pan, clamp(turn, -0.35, 0.35), Math.abs(turn) > Math.abs(S.pan.x) ? 0.14 : 0.4, dt); else S.pan.x = turn;
    if (Math.abs(S.pan.x) > 1e-4) { const k = Math.cos(S.pan.x), q = Math.sin(S.pan.x); look.x = X.x + vx * k + vz * q; look.z = X.z + vz * k - vx * q; }
    if (S.tip > 1e-4) look.y = X.y - Math.tan(p + S.tip) * vh;
    S.lowAt = 0.5 + Math.tan(at - p - S.tip) / t / 2;
    return S.tip;
  };

  // The lens aimed: the lean, the road, a blow, in the lens's own frame (the blow's push along the street)
  cam.finish = (car, C, dt = 0) => {
    S.yaw = car.heading + S.orbit; S.t += dt; if (!C.rotateZ) return;
    let p = 0, y = 0, r = S.lean.x * Math.cos(S.orbit), rise = 0; const k = S.hand, s = S.road, t = S.t;
    if (k > 0.004) {
      p += F.shake * k * (0.62 * bump(s / 8.3) + 0.38 * bump(s / 3.5 + 40)); y += F.shake * 0.55 * k * bump(s / 6.1 + 80);
      r += F.shake * 1.1 * k * bump(s / 11.7 + 120); rise = F.bob * k * (0.6 * bump(s / 5.2 + 160) + 0.4 * bump(s / 2.9 + 200));
    }
    if (dt > 0) {
      // (the springs' exact step, whatever dt is)
      const E = Math.exp(-ZN * WN * dt), c = Math.cos(WD * dt), q = Math.sin(WD * dt) / WD, z = ZN * WN;
      for (const n of KS) {
        const { x, v } = n; if (!x && !v) continue;
        n.x = E * (x * (c + z * q) + v * q); n.v = E * (v * (c - z * q) - x * WN * WN * q); if (Math.abs(n.x) < 1e-5 && Math.abs(n.v) < 1e-3) n.x = n.v = 0;
      }
      S.rattle = Math.max(0, S.rattle - dt * 3.1);
    }
    if (S.rattle > 0.02) {
      const a = F.rattle * S.rattle * S.rattle;
      p -= a * (Math.sin(t * 83) + 0.6 * Math.sin(t * 57 + 1)); r += a * 0.9 * Math.sin(t * 71 + 2); y += a * 0.6 * Math.sin(t * 63 + 4);
    }
    r += kick.r.x; y += kick.y.x;
    p = Math.min(p - kick.p.x, Math.max(0, (0.985 - S.lowAt) * 0.85)); // (up, the view gives way: never so far that the tail leaves the frame)
    if (p) C.rotateX(p); if (y) C.rotateY(y); if (r) C.rotateZ(r);
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), f = kick.f.x, l = kick.s.x;
    if (f || l || rise) { C.position.x += fx * f + fz * l; C.position.z += fz * f - fx * l; C.position.y += rise; }
  };
  // a blow: a 0..1 how hard, (dx, dz) the way it throws him (none: straight down through the floor). One at a time, the hardest:
  // a scrape along a wall is no drum roll
  cam.kick = (a, dx = 0, dz = 0) => {
    a = clamp(+a || 0, 0, 1.1); if (still() || a < 0.04 || (S.t - S.hitAt < 0.16 && a < S.hitA * 1.3)) return false;
    S.hitAt = S.t; S.hitA = a; S.rattle = Math.max(S.rattle, a);
    const n = Math.hypot(dx, dz), fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), f = n ? (dx * fx + dz * fz) / n : 0, l = n ? (dx * fz - dz * fx) / n : 0;
    const hit = (s, to) => { if (Math.abs(to * OUT) > Math.abs(s.v)) s.v = to * OUT; };
    hit(kick.p, a * F.kick[0] * (0.45 + 0.55 * Math.abs(f))); hit(kick.y, a * F.kick[2] * l); hit(kick.f, a * F.shove * f); hit(kick.s, a * F.shove * l);
    hit(kick.r, -a * F.kick[1] * (Math.abs(l) > 0.25 ? l : rnd(Math.floor(S.t * 60)) < 0 ? -0.25 : 0.25));
    return true;
  };

  // The car on the screen and in the world, from the lens as it stands now (see the top). now: ms, to tell a cut from a drive
  const B = {
    on: false, x0: 0, y0: 0, x1: 0, y1: 0, center: { x: 0, y: 0, z: 0 }, half: { x: 0, y: 0, z: 0 },
    heading: 0, pitch: 0, roll: 0, axes: new Float32Array(9), cut: true, chase: false,
  }, last = { t: -1, x: 0, y: 0, z: 0, q: [0, 0, 0, 1] };
  cam.box = (car, C, now = 0) => {
    wear(car, S.base); if (now && Math.abs(now - last.t) < 2) return B; // (asked again in the same frame)
    const [hx, top, z0, z1] = S.R.box, O = car.position, A = B.axes, h = car.heading, p = pitchOf(car);
    const r = (car.terrainRoll || 0) + (car.chassisPivot?.rotation?.z || 0) + bodyTurn(car, 'z'), lift = car.chassisPivot?.position?.y || 0;
    // (its own axes in the world: across to its left, up, along to its nose, turned as the controllers turn its mesh, YXZ)
    const sh = Math.sin(h), ch = Math.cos(h), sp = Math.sin(p), cp = Math.cos(p), sr = Math.sin(r), cr = Math.cos(r), ux = -sp * sh, uz = -sp * ch;
    A[0] = ch * cr + ux * sr; A[1] = cp * sr; A[2] = -sh * cr + uz * sr;
    A[3] = ux * cr - ch * sr; A[4] = cp * cr; A[5] = uz * cr + sh * sr;
    A[6] = sh * cp; A[7] = sp; A[8] = ch * cp;
    const cy = top / 2 + lift, cz = (z0 + z1) / 2;
    B.center.x = O.x + A[3] * cy + A[6] * cz; B.center.y = O.y + A[4] * cy + A[7] * cz; B.center.z = O.z + A[5] * cy + A[8] * cz;
    B.half.x = hx + 0.03; B.half.y = top / 2 + 0.04; B.half.z = (z1 - z0) / 2 + 0.03; B.heading = h; B.pitch = p; B.roll = r;
    // (its outline through the lens: the lens's right, up and back off its own turn)
    const X = C.position, { x, y, z, w } = C.quaternion, t = Math.tan(C.fov * D2), ta = t * C.aspect, Q = S.pts;
    const rx = 1 - 2 * (y * y + z * z), ry = 2 * (x * y + w * z), rz = 2 * (x * z - w * y), vx = 2 * (x * y - w * z), vy = 1 - 2 * (x * x + z * z), vz = 2 * (y * z + w * x);
    const bx = 2 * (x * z + w * y), by = 2 * (y * z - w * x), bz = 1 - 2 * (x * x + y * y); let a0 = 9, a1 = -9, b0 = 9, b1 = -9, seen = 0;
    for (let i = 0; i < Q.length; i += 3) {
      const a = Q[i], b = Q[i + 1] + lift, c = Q[i + 2];
      const dx = O.x + A[0] * a + A[3] * b + A[6] * c - X.x, dy = O.y + A[1] * a + A[4] * b + A[7] * c - X.y, dz = O.z + A[2] * a + A[5] * b + A[8] * c - X.z;
      const d = -(dx * bx + dy * by + dz * bz), e = Math.max(d, 0.08); if (d > 0.08) seen++;
      const sx = 0.5 + (dx * rx + dy * ry + dz * rz) / (e * ta) / 2, sy = 0.5 - (dx * vx + dy * vy + dz * vz) / (e * t) / 2;
      if (sx < a0) a0 = sx; if (sx > a1) a1 = sx; if (sy < b0) b0 = sy; if (sy > b1) b1 = sy;
    }
    B.x0 = clamp(a0, 0, 1); B.x1 = clamp(a1, 0, 1); B.y0 = clamp(b0, 0, 1); B.y1 = clamp(b1, 0, 1); B.on = seen > 0 && B.x1 > B.x0 && B.y1 > B.y0;
    // (the lens put somewhere else since the last frame: further than he drove, or turned a long way round)
    const q = last.q, secs = now ? clamp((now - last.t) / 1000, 0, 0.1) : 1 / 60, gone = Math.hypot(X.x - last.x, X.y - last.y, X.z - last.z);
    const turned = 2 * Math.acos(Math.min(1, Math.abs(x * q[0] + y * q[1] + z * q[2] + w * q[3])));
    B.cut = last.t < 0 || gone > 1.2 + Math.abs(car.speed || 0) * secs * 1.7 || turned > 0.3;
    last.t = now; last.x = X.x; last.y = X.y; last.z = X.z; q[0] = x; q[1] = y; q[2] = z; q[3] = w;
    return B;
  };
  cam.state = S; cam.kicks = kick;
  return cam;
}
// (what a car stands lowest on, either side: its tail's foot, its tyres, its nose's)
function feetOf(R, axle = 1.45) {
  const [hx, , , z1] = R.box, w = R.wide[0] * 0.5, a = (axle > 0.5 ? axle : 1.45) + 0.18;
  return [[w, ...R.low], [hx * 0.93, 0.03, -a], [hx * 0.93, 0.03, a], [hx * 0.8, 0.3, z1 - 0.05]].flatMap(([x, y, z]) => [[x, y, z], [-x, y, z]]);
}
// (a few points round a car that its outline on the screen goes by, either side: its tail's foot and shoulders, the tyres, the
// hips, the nose, the roof's ends, and whatever stands on the roof)
function pointsOf(R, axle = 1.45) {
  const [hx, top, z0, z1] = R.box, [w, wy, wz] = R.wide, a = axle > 0.5 ? axle : 1.45, tall = Math.max(...R.top.map((p) => p[0]));
  const half = [[w * 0.5, R.low[0], R.low[1]], [w, wy, wz], [w * (1 - 0.35 * (wz - z0)), wy + 0.15, z0 + 0.05], [hx * 0.93, 0.03, -a - 0.18], [hx * 0.93, 0.03, a + 0.18],
    [hx * 0.97, wy, -a], [hx, 0.7, a * 0.6], [hx * 0.9, 0.35, z1 - 0.05], [hx * 0.9, 0.75, z1 - 0.15], ...R.top.map(([y, z]) => [w * 0.6, y, z])];
  if (top > tall + 0.05) half.push([w * 0.3, top, R.top[R.top.length - 1][1] * 0.6]);
  const out = new Float32Array(half.length * 6); half.forEach(([x, y, z], i) => out.set([x, y, z, -x, y, z], i * 6)); return out;
}

// the way ahead: along a line of [x, z] points from the one nearest him, `reach` m on, seen from the line itself (a lane over is
// no turn): rad off his nose, + to his left; null: not on it, or it ends here. from: the first point that is the line's own (the
// GPS's first is him); hint { of, i }: kept for a line that stays as it is (a rampage's), to stay on the leg he is on
export function alongRoute(pts, car, reach, from = 0, hint = null) {
  if (!pts || pts.length - from < 2) return null;
  const { x, z } = car.position, near = hint && hint.of === pts ? hint.i : null; let best = Infinity, bi = 0, bk = 0, run = 0;
  for (let i = from + 1; i < pts.length; i++) {
    if (near != null && Math.abs(i - near) > 2) continue;
    const a = pts[i - 1], dx = pts[i][0] - a[0], dz = pts[i][1] - a[1], L2 = dx * dx + dz * dz; if (L2 < 0.01) continue;
    const k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1), d = Math.hypot(a[0] + dx * k - x, a[1] + dz * k - z);
    if (d < best - 0.05) { best = d; bi = i; bk = k; } run += Math.sqrt(L2); if (!hint && run > 90) break;
  }
  if (hint) { hint.of = pts; hint.i = best < 18 ? bi : null; } if (!(best < 17)) return null;
  const a = pts[bi - 1], b = pts[bi], qx = a[0] + (b[0] - a[0]) * bk, qz = a[1] + (b[1] - a[1]) * bk; let left = reach, px = qx, pz = qz;
  for (let i = bi; i < pts.length && left > 0; i++) {
    const nx = pts[i][0], nz = pts[i][1], L = Math.hypot(nx - px, nz - pz);
    if (L >= left) { px += (nx - px) * left / L; pz += (nz - pz) * left / L; left = 0; } else { left -= L; px = nx; pz = nz; }
  }
  if (Math.hypot(px - qx, pz - qz) < 4) return null;
  // (near its end the place itself takes over; a lane or two off it, less and less)
  return wrap(Math.atan2(px - qx, pz - qz) - car.heading) * (1 - smooth(left / (reach * 0.6))) * (1 - smooth((best - 9) / 8));
}

const query = (k) => { try { return new URLSearchParams(location.search).get(k); } catch { return null; } };
export function tailCamWanted(def) { const q = query('chasecam'); return q === '0' ? false : q != null || !!def?.cine?.chaseCam; }
// installed by the story runner (storyrun/index.js) once the world's pack is in, on a computer's WebGPU only, as the streets' own
// light is (StreetMirror.wanted). o: cine.chaseCam, true or an object of TAIL's and FEEL's numbers
export function installTailCam(W, o = null) {
  const cs = W.app?.cameraSystem, car = W.car; if (!cs || !car || !globalThis.window?.NYC?.StreetMirror?.wanted?.()) return null;
  const T = { ...TAIL }, F = { ...FEEL };
  const take = (x) => { for (const [k, v] of Object.entries(x && typeof x === 'object' ? x : {})) { const to = k in TAIL ? T : k in FEEL ? F : null; if (to && typeof v === typeof to[k]) to[k] = v; } };
  take(o); let less = false, forced = null;
  try { const m = matchMedia('(prefers-reduced-motion: reduce)'); less = m.matches; m.addEventListener?.('change', (e) => { less = e.matches; }); } catch { /* no such question here */ }
  const still = () => forced ?? less, hint = { of: null, i: null };
  // (his route: a rampage's own line while it runs, else the GPS's, in the car)
  const ahead = (c, reach) => {
    const R = W.rampage, line = R?.state === 'event' ? R.route?.points : null; if (line) return alongRoute(line, c, reach, 0, hint);
    return W.gps?.route && !W.gps._foot ? alongRoute(W.gps.route, c, reach, 1) : null;
  };
  const cam = createTailCam({ T, F, ahead, still }), live = () => !!cs._tc && cs.activePresetId === 'chase' && !W.cutscene && !W.crash?.director?.shot;
  // (a blow's jolt, wagmi/crash: this view's own kick while it is up, held inside the frame; the old one on foot and in a scene)
  let crash = null;
  const ask = (c, q) => {
    const C = W.crash;
    if (C?.jolt && C !== crash) { crash = C; const was = C.jolt; C.jolt = (a, dx = 0, dz = 0) => (live() ? cam.kick(a, dx, dz) : was(a, dx, dz)); }
    return cam(c, q);
  };
  // (a chase's own cars, whatever their bodies are made of, beside the boxes js/cameras.js found)
  const over = (c, X, boxes, dt) => {
    const all = [...boxes];
    for (const P of W.pursuit?.chase?.cars || []) if (!P.gone && Math.hypot(P.x - c.position.x, P.z - c.position.z) < 14) {
      all.push({ street: true, maxY: (P.y || 0) + (P.roof || 1.5), obb: { cx: P.x, cz: P.z, cs: Math.cos(P.h), sn: Math.sin(P.h), hx: P.hw || 1, hz: P.hl || 2.4 } });
    }
    return cam.over(c, X, all, dt);
  };
  cs.tailCam = Object.assign(ask, { over, guard: cam.guard, finish: cam.finish });
  // (a spoken line in the strip of road under the car, not across its bumper; a key's prompt beside the car, not on its lamp)
  if (typeof document !== 'undefined' && !document.getElementById('wg-tailcam-css')) {
    const st = document.createElement('style'); st.id = 'wg-tailcam-css'; document.body.classList.add('wg-tailcam');
    st.textContent = '@media (min-width: 944px) { body.wg-tailcam.wg-story[data-mode="car"]:not(.wg-cine):not(.touch-enabled) #wg .wg-line { bottom: 14px; } }\n'
      + 'body.wg-tailcam[data-mode="car"]:not(.touch-enabled) #wg-prompt { left: 73% !important; }';
    document.head.appendChild(st);
  }
  // (the tailpipes are in the frame now, and the boost's steam out of them, wagmi/boost-exhaust.js: two thin jets, not two balls)
  const steam = { a: 0.13, r: 0.06, grow: 4.5, rate: 110, life: 0.4, lifeVar: 0.15, out: 5, rise: [0.1, 0.5] };
  import('./boost-exhaust.js').then((m) => Object.assign(m.STEAM, steam)).catch(() => {});
  return {
    box() {
      const b = cam.box(car, cs.camera, performance.now()); b.chase = live();
      if (W.app.controllerManager?.activeMode !== 'car' || car.mesh?.visible === false) b.on = false;
      return b;
    },
    get on() { return live(); }, kick: cam.kick, still: (v = true) => { forced = v == null ? null : !!v; },
    set: (x) => { take(x); cam.state.R = null; return { T, F }; }, state: () => cam.state, cam, T, F,
  };
}
