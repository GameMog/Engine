// Mog City (Goonstown, cine.chaseCam): the chase view that keeps the whole rear of the car in the frame, looks into the corner and puts the speed in the
// lens (wagmi/tailcam.js), driven through the real js/cameras.js; and every other world's view, which must not move
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { REARS, TAIL, FEEL, solve, screenY, fitTo, rearOf, createTailCam, alongRoute, tailCamWanted } from '../wagmi/tailcam.js';
import { carFrame } from '../wagmi/carframe.js';

const SRC = readFileSync(new URL('../js/cameras.js', import.meta.url), 'utf8'), DEG = 180 / Math.PI;
class V { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { return this.set(v.x, v.y, v.z); } add(v) { return this.set(this.x + v.x, this.y + v.y, this.z + v.z); } sub(v) { return this.set(this.x - v.x, this.y - v.y, this.z - v.z); } subVectors(a, b) { return this.copy(a).sub(b); } lerp(v, t) { return this.set(this.x + (v.x - this.x) * t, this.y + (v.y - this.y) * t, this.z + (v.z - this.z) * t); } }
// (a lens that truly turns: lookAt and rotateX / Y / Z as three.js has them, so the lean and the kick are in what it sees)
const mul = (q, b) => { const { x, y, z, w } = q; q.x = x * b.w + w * b.x + y * b.z - z * b.y; q.y = y * b.w + w * b.y + z * b.x - x * b.z; q.z = z * b.w + w * b.z + x * b.y - y * b.x; q.w = w * b.w - x * b.x - y * b.y - z * b.z; };
class Cam {
  constructor(fov, aspect) { Object.assign(this, { fov, aspect, position: new V(), target: new V(), quaternion: { x: 0, y: 0, z: 0, w: 1 } }); }
  updateProjectionMatrix() {}
  lookAt(v) { this.target.copy(v); const p = this.position, dx = v.x - p.x, dy = v.y - p.y, dz = v.z - p.z, yaw = Math.atan2(-dx, -dz), up = Math.atan2(dy, Math.hypot(dx, dz)); this.quaternion = { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }; mul(this.quaternion, { x: Math.sin(up / 2), y: 0, z: 0, w: Math.cos(up / 2) }); }
  rotateX(a) { mul(this.quaternion, { x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) }); } rotateY(a) { mul(this.quaternion, { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }); } rotateZ(a) { mul(this.quaternion, { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }); }
  axes() { const { x, y, z, w } = this.quaternion; return { r: [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], u: [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], b: [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)] }; }
  // a point of the world, in shares of the frame from its top left
  see(x, y, z) { const { r, u, b } = this.axes(), d = [x - this.position.x, y - this.position.y, z - this.position.z], dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], t = Math.tan(this.fov / DEG / 2), D = -dot(b); return [0.5 + dot(r) / D / t / this.aspect / 2, 0.5 - dot(u) / D / t / 2]; }
  get roll() { return Math.asin(this.axes().r[1]) * DEG; } get yaw() { const { b } = this.axes(); return Math.atan2(-b[0], -b[2]) * DEG; }
}
const ET = () => ({ addEventListener() {} });
const COUPE = { hx: 0.98, z0: -2.68, z1: 2.7, top: 1.4 };
function rig({ aspect = 16 / 9, grade = 0, tail = true, opts = {} } = {}) {
  const window = { ...ET(), innerWidth: 1600, innerHeight: 900, NYC: { THREE: { Vector3: V, PerspectiveCamera: Cam } } }, s = Math.atan(grade);
  if (grade) window.NYC.Terrain = { loaded: true, groundAt: (x, z) => z * grade };
  vm.runInNewContext(SRC, { window, document: { ...ET() }, performance });
  const car = { type: 'car', position: new V(), heading: 0, speed: 0, slipV: 0, angularVel: 0, terrainPitch: s, cameraTargetOffset: new V(0, 0.96, 0), body: COUPE, axle: 1.47, ...carFrame(COUPE), chassisPivot: { rotation: { x: 0, z: 0 }, position: { y: 0 } },
    chase: { fov: 58, pull: 0.0015, kick: 6.48, overKick: 3, boostKick: 2.94, vmax: 31.1, shake: 0.02, vtop: 49.5 }, roadster: { fleet: 'muscle69' } };
  const cs = new window.NYC.CameraSystem({ ...ET(), style: {} }, { getActiveEntity: () => car, nearColliders: () => [], activeMode: 'car' }); cs.onResize(aspect * 900, 900);
  if (tail) cs.tailCam = createTailCam(opts); let el = 0;
  const c = Math.cos(s), n = Math.sin(s), cam = cs.camera, r = { car, cs, cam,
    // (a point of the car, its pitch taken)
    at(x, y, z) { const g = s - car.chassisPivot.rotation.x, cg = Math.cos(g), sg = Math.sin(g), Y = y * cg + z * sg, Z = z * cg - y * sg, h = car.heading; return cam.see(car.position.x + Math.cos(h) * x + Math.sin(h) * Z, car.position.y + Y, car.position.z - Math.sin(h) * x + Math.cos(h) * Z); },
    rear() { const R = REARS.muscle69, low = Math.max(r.at(0.45, ...R.low)[1], r.at(-0.45, ...R.low)[1]), a = r.at(-R.wide[0], R.wide[1], R.wide[2])[0], b = r.at(R.wide[0], R.wide[1], R.wide[2])[0]; return { low, roof: r.at(0, ...R.top[0])[1], x0: Math.min(a, b), x1: Math.max(a, b), wide: Math.abs(a - b) }; },
    step(dt = 1 / 60, f = null) { f?.(car, el); const d = car.speed * dt * c; car.position.x += Math.sin(car.heading) * d; car.position.z += Math.cos(car.heading) * d; car.position.y = car.position.z * grade; cs.update(dt, el += dt); },
    drive(v, secs = 8, f = null, dt = 1 / 60) { if (v != null) car.speed = v; for (let i = 0; i < secs / dt; i++) r.step(dt, f); return r; } };
  return r;
}

test('every car he drives: its width, its low edge and the road over its roof, where TAIL puts them', () => {
  for (const [k, R] of Object.entries(REARS)) {
    const f = fitTo(R); assert.ok(f.size >= TAIL.sizeMin - 1e-9 && f.size <= TAIL.size && f.low >= TAIL.lowMin && f.low <= TAIL.low && f.horizon >= TAIL.horizonMin, k);
    for (const fov of [58, 64.5, 70]) {
      const S = solve(R, fov, fov, f.size, f.horizon, f.low), [w, y, z] = R.wide, deep = (S.D + z) * Math.cos(S.p) + (S.H - y) * Math.sin(S.p);
      assert.ok(Math.abs(screenY(S, fov, ...R.low) - f.low) < 1e-9, `${k}: low edge`);
      assert.ok(Math.abs(w / deep / Math.tan(fov / DEG / 2) / (16 / 9) - f.size) < 1e-9, `${k}: width`);
      const gap = Math.min(...R.top.map(([a, b]) => screenY(S, fov, a, b))) - f.horizon; assert.ok(gap > 0.07 && gap < 0.15, `${k}: ${gap.toFixed(3)} of road over its roof`);
    }
  }
});

test("Doug's coupe: its whole rear in the frame, a third of it wide, at every speed, on the flat and on a 20% hill both ways", () => {
  for (const grade of [0, 0.2, -0.2]) for (const v of [0, 13, 27, 31]) {
    const a = rig({ grade }).drive(v).rear(); assert.ok(a.low > 0.91 && a.low < 0.94, `grade ${grade}, ${v} m/s: low ${a.low.toFixed(3)}`);
    assert.ok(a.wide > 0.32 && a.wide < 0.34, `wide ${a.wide.toFixed(3)}`); assert.ok(a.roof > 0.47 && a.roof < 0.53, `roof ${a.roof.toFixed(3)}`); assert.ok(Math.abs(a.x0 + a.x1 - 1) < 0.01, 'in the middle');
  }
});

test('off the line, on the brakes, on the boost and with a chaser on the bumper it is still whole', () => {
  // (the nose up 3 degrees as it pulls: both springs of it)
  const a = rig(); a.drive(0, 2); let worst = 0; a.drive(null, 3, (c) => { c.speed += 11 / 60; c.chassisPivot.rotation.x += (-0.055 - c.chassisPivot.rotation.x) * 0.15; worst = Math.max(worst, a.rear().low); }); assert.ok(worst > 0.92 && worst < 0.99, `launch ${worst.toFixed(3)}`);
  const b = rig().drive(30, 4), was = b.rear(); worst = 0; b.drive(null, 1.4, (c) => { c.speed = Math.max(0, c.speed - 16 / 60); worst = Math.max(worst, b.rear().low); }); const now = b.rear(); assert.ok(worst < 0.98); assert.ok(now.wide > was.wide * 1.02, 'a touch closer on the brakes');
  const c = rig().drive(30, 4), w0 = c.rear().wide; c.car.boosting = true; c.drive(null, 0.6, (k) => { k.speed += 14 / 60; }); assert.ok(c.rear().wide < w0 * 0.93, 'pushed back on the boost'); assert.ok(c.rear().low < 0.96);
  const d = rig(); d.cs.blockers = () => { const z = d.car.position.z - 5.9; return [{ minX: -1, maxX: 1, minZ: z - 2.5, maxZ: z + 2.5, minY: -1e4, maxY: 1.95 }]; }; d.drive(20); assert.ok(d.cam.position.y > 2.6, 'the lens up over him'); assert.ok(d.rear().low < 0.976, `chaser ${d.rear().low.toFixed(3)}`);
});

test('somebody close behind, off to one side of the bumper: the lens rises over a tall one to see his lamps, and stays low for a low one', () => {
  const R = REARS.muscle69, at = (gap, side, top, hl = 2.4) => { const a = rig(), c = a.car; a.cs.blockers = () => { const d = -R.box[2] + gap + hl, x = c.position.x - side, z = c.position.z - d; return [{ obb: { cx: x, cz: z, cs: 1, sn: 0, hx: 0.95, hz: hl }, minX: x - 1, maxX: x + 1, minZ: z - hl, maxZ: z + hl, minY: -1e4, maxY: top }]; }; a.drive(12, 4); return { y: a.cam.position.y, low: a.rear().low }; };
  const none = at(9, 1.4, 1.9).y, suv = at(0.6, 1.4, 1.9), van = at(0.6, 1.4, 2.3);
  assert.ok(suv.y > none + 0.2 && suv.y < none + 1.35, `up ${suv.y.toFixed(2)} from ${none.toFixed(2)}`); assert.ok(van.y >= suv.y && suv.low < 0.976 && van.low < 0.976);
  for (const [what, x] of [['a low one on the corner', at(0.1, 1.4, 1.36)], ['a tall one a length off', at(3.5, 1.4, 1.9)], ['one in the next lane', at(0.6, 2.8, 1.9)]]) assert.ok(Math.abs(x.y - none) < 0.06, `${what}: left alone, ${x.y.toFixed(2)}`);
});

test('a lens lifted by a step (a tail, a tow) stays lifted, and comes back', () => {
  const a = rig().drive(15), h = a.cam.position.y; a.car.chaseHeight += 1.2; a.car.chaseDistance += 1.6; a.drive(15, 6); assert.ok(a.cam.position.y > h + 1.1);
  Object.assign(a.car, carFrame(COUPE)); a.drive(15, 6); assert.ok(Math.abs(a.cam.position.y - h) < 0.02);
});

test('speed is in the lens: it opens as he goes, jumps once when the boost is lit (not at every tap of it), and eases back', () => {
  const a = rig().drive(0, 2); const at0 = a.cam.fov; a.drive(30, 4); const at30 = a.cam.fov; assert.ok(at0 < 58.2 && at30 > 63.5);
  let top = 0; a.drive(null, 4, (c, t) => { c.boosting = Math.floor(t * 5) % 2 === 0; top = Math.max(top, a.cam.fov); }); assert.ok(top > at30 + 2 && top < 72, `lens ${top.toFixed(1)}`);
  a.car.boosting = false; a.drive(0, 6); assert.ok(a.cam.fov < 58.5);
});

test('into the corner: the view turns toward where his route goes before he does, and not for a turn his speed could not make', () => {
  const right = [[0, 0], [0, 150], [-200, 150]]; // (x east, z south, he faces +z: a right turn at 150 m)
  assert.equal(alongRoute(right, { position: { x: 0, z: 20 }, heading: 0 }, 30), 0); assert.equal(alongRoute(right, { position: { x: 0, z: 40 }, heading: 0 }, 30), 0);
  const w = alongRoute(right, { position: { x: 0, z: 130 }, heading: 0 }, 40); assert.ok(w < -0.5 && w > -1.2, 'to his right'); assert.ok(Math.abs(alongRoute(right, { position: { x: 4, z: 40 }, heading: 0 }, 30)) < 1e-9, 'a lane over is no turn');
  assert.equal(alongRoute(right, { position: { x: 40, z: 40 }, heading: 0 }, 30), null); assert.equal(alongRoute(null, { position: { x: 0, z: 0 }, heading: 0 }, 30), null);
  assert.ok(Math.abs(alongRoute([[0, 0], [0, 40], [30, 41]], { position: { x: 0, z: 38 }, heading: 0 }, 60)) < 0.8, 'the end of it pulls less');
  const go = (v) => { const a = rig({ opts: { ahead: (c, reach) => alongRoute(right, c, reach) } }); a.drive(v, 1.2); let yaw = 0, side = 0; while (a.car.position.z < 138) { a.step(); yaw = a.cam.yaw; side = a.rear().x0; } return { yaw, side }; };
  const town = go(17), mad = go(55); assert.ok(town.yaw < -5 && town.yaw > -20, `looking ${town.yaw.toFixed(1)} degrees in`); assert.ok(town.side >= TAIL.side - 0.01, 'the car clear of the frame\'s side'); assert.ok(Math.abs(mad.yaw) < 4, `flat out ${mad.yaw.toFixed(1)}`);
});

test('in the turn itself the view leads the nose, where the one everybody else has trails it, the car still off the frame\'s sides', () => {
  const turn = (tail) => { const a = rig({ tail }).drive(17, 3); a.drive(17, 1.3, (c) => { c.heading -= 1 / 60; c.latF = -17; c.steerK = -1; }); return { into: a.car.heading * DEG - a.cam.yaw, x0: a.rear().x0 }; };
  const now = turn(true), was = turn(false); assert.ok(now.into > 3 && now.into < 12, `leads ${now.into.toFixed(1)}`); assert.ok(was.into < -4, `trailed ${was.into.toFixed(1)}`); assert.ok(now.x0 > TAIL.side);
});

test('a hard turn leans it a degree or two, a blow kicks it once, nose down, for half a second; less motion asked for, none of it', () => {
  const turn = (still) => { const a = rig({ opts: { still: () => still } }).drive(24, 3); let most = 0; a.drive(24, 2, (c) => { c.heading += 0.75 / 60; c.latF = 18; most = Math.max(most, Math.abs(a.cam.roll)); }); return { most, roll: a.cam.roll, r: a.rear() }; };
  const t = turn(false); assert.ok(t.most > 1 && t.most < 2.4, `leans ${t.most.toFixed(2)}`); assert.ok(t.r.low < 0.985 && t.r.x1 <= 0.83); assert.ok(turn(true).most < 0.02);
  const hit = (still, a = 1) => { const x = rig({ opts: { still: () => still } }).drive(20, 3), y = () => x.cam.see(x.cam.position.x, x.cam.position.y, x.cam.position.z + 1e6)[1], h0 = y(); x.cs.tailCam.kick(a, 0, 1); let up = 0, down = 0, low = 0; x.drive(20, 0.5, () => { down = Math.max(down, h0 - y()); up = Math.max(up, y() - h0); low = Math.max(low, x.rear().low); }); const k = x.cs.tailCam.kicks; return { up, down, low, left: Math.abs(k.p.x) + Math.abs(k.r.x) + Math.abs(k.f.x) }; };
  const k = hit(false); assert.ok(k.down > 0.012 && k.down < 0.06, `down ${k.down.toFixed(3)}`); assert.ok(k.low < 0.99, 'the tail never out of the frame'); assert.ok(k.left < 0.002, 'gone'); const s = hit(true); assert.ok(s.down < 0.003 && s.up < 0.003);
  // (the road met again past a crest, and a kerb taken at speed: a blow from under him; the road's own climb is none)
  const land = rig().drive(24, 3); land.car.fallVel = 5; land.step(); land.car.fallVel = 0; land.step(); assert.ok(land.cs.tailCam.kicks.p.v > 0.05); const up = rig({ grade: 0.2 }).drive(24, 3); assert.equal(up.cs.tailCam.state.rattle, 0);
  const fly = rig().drive(24, 3); fly.car.air = { vy: 8 }; for (let i = 0; i < 20; i++) { fly.car.position.y += 8 / 60; fly.step(); } assert.equal(fly.cs.tailCam.state.rattle, 0, 'taking off is no kerb');
  const b = rig().drive(20, 3); assert.equal(b.cs.tailCam.kick(0.8, 0, 1), true); assert.equal(b.cs.tailCam.kick(0.5, 0, 1), false, 'a scrape along a wall is no drum roll'); b.drive(20, 0.3); assert.equal(b.cs.tailCam.kick(0.5, 0, 1), true);
});

test('a blow that spins the car: the view rides through it, as it did, and the corner and the tyre nearest the lens stay in the frame', () => {
  const R = REARS.muscle69, feet = [[0.45, ...R.low], [0.91, 0.03, -1.65], [0.91, 0.03, 1.65], [0.78, 0.3, R.box[3]]].flatMap(([x, y, z]) => [[x, y, z], [-x, y, z]]);
  const hit = (tail) => { const a = rig({ tail }).drive(18, 3), y0 = a.cam.yaw; let most = 0, w = 5, low = 0; const look = () => { low = Math.max(low, ...feet.map((f) => a.at(...f)[1])); }; a.drive(null, 0.6, (c) => { look(); w *= Math.exp(-5 / 60); c.angularVel = w; c.heading += w / 60; most = Math.max(most, Math.abs(a.cam.yaw - y0)); }); const turned = a.car.heading * DEG; a.drive(null, 1.5, look); return { most, turned, low }; };
  const now = hit(true), was = hit(false); assert.ok(now.turned > 45); assert.ok(now.most < now.turned * 0.65 && now.most < was.most + 6, `${now.most.toFixed(0)} of ${now.turned.toFixed(0)} (${was.most.toFixed(0)} before)`);
  assert.ok(now.low < 0.985, `lowest ${now.low.toFixed(3)} (${was.low.toFixed(3)} before)`);
});

test('the same view at 30 and at 120 frames a second', () => {
  const run = (dt) => { const a = rig({ grade: 0.1 }); a.drive(0, 1, null, dt); a.drive(null, 4, (c) => { c.speed = Math.min(28, c.speed + 9 * dt); }, dt); const r = a.rear(); return [a.cam.fov, a.cam.position.y - a.car.position.y, a.car.position.z - a.cam.position.z, r.low, r.wide]; };
  const a = run(1 / 30), b = run(1 / 120); a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < [0.3, 0.05, 0.05, 0.012, 0.005][i], `${i}: ${x} and ${b[i]}`));
});

test('box(): the car on the screen and in the world, from the lens as it stands, and a cut told from a drive', () => {
  for (const grade of [0, -0.2]) {
    const a = rig({ grade, aspect: 1512 / 862 }).drive(25, 5, (c) => { c.heading += 0.2 / 60; }), B = a.cs.tailCam.box(a.car, a.cam, 1000), R = REARS.muscle69, r = a.rear();
    assert.ok(B.on && Math.abs(B.x0 - r.x0) < 0.02 && Math.abs(B.x1 - r.x1) < 0.02 && Math.abs(B.y1 - r.low) < 0.02, JSON.stringify([B.x0, B.x1, B.y1, r])); assert.ok(Math.abs(B.y0 - r.roof) < 0.02);
    assert.ok(Math.abs(B.pitch - Math.atan(grade)) < 1e-9 && B.heading === a.car.heading);
    // (its own corners are inside it, the road behind it is not)
    const inside = (x, y, z) => { const c = Math.cos(B.pitch), s = Math.sin(B.pitch), h = B.heading, Y = y * c + z * s, Z = z * c - y * s, p = [a.car.position.x + Math.cos(h) * x + Math.sin(h) * Z, a.car.position.y + Y, a.car.position.z - Math.sin(h) * x + Math.cos(h) * Z], d = [p[0] - B.center.x, p[1] - B.center.y, p[2] - B.center.z], A = B.axes, on = (i) => Math.abs(d[0] * A[i] + d[1] * A[i + 1] + d[2] * A[i + 2]); return on(0) <= B.half.x && on(3) <= B.half.y && on(6) <= B.half.z; };
    for (const x of [-0.97, 0.97]) for (const [y, z] of [[0.01, -1.7], [1.39, -0.5], [0.69, R.box[2]], [0.6, R.box[3]]]) assert.ok(inside(x, y, z), `${x} ${y} ${z}`); assert.ok(!inside(0, 0.2, -3.2) && !inside(1.4, 0.2, 0));
    a.step(); assert.equal(a.cs.tailCam.box(a.car, a.cam, 1017).cut, false); a.cam.position.x += 9; assert.equal(a.cs.tailCam.box(a.car, a.cam, 1034).cut, true);
  }
});

test('a car it was never told of is read off its own box', () => {
  const R = rearOf({ body: { hx: 1.1, z0: -2.9, z1: 3, top: 2.3 }, roadster: { __worn: { id: 'x@some-van', rigs: {} } } }); assert.ok(R.wide[0] > 1 && R.low[1] < -2.7 && R.box[1] === 2.3);
  assert.equal(rearOf({ roadster: { __worn: { id: 'hotel@waymo', rigs: {} } } }), REARS.waymo); assert.equal(rearOf({ roadster: { __worn: { id: 'a@doug-black', rigs: { 'a@doug-black': { hotel: { rs: { fleet: 'muscle69' } } } } } } }), REARS.muscle69);
});

test('a world that does not ask, and a phone held upright, keep the camera they have', () => {
  assert.equal(tailCamWanted({ cine: { streets: true } }), false); assert.equal(tailCamWanted({ cine: { chaseCam: true } }), true); assert.equal(tailCamWanted(null), false);
  const p = (o) => { const r = rig(o); assert.equal(rig({ ...o, tail: false }).cs.tailCam, null); r.drive(25, 10); return [r.cam.position.y, r.car.position.z - r.cam.position.z, r.cam.target.y, r.cam.fov]; };
  const now = p({ tail: false }); for (const [i, x] of [2.0423, 5.0012, 1.2879, 63.209].entries()) assert.ok(Math.abs(now[i] - x) < 1e-3, `${i}: ${now[i]}`); // (as it was on 16 Dec, before there was another)
  assert.deepEqual(p({ tail: true, aspect: 393 / 852 }), p({ tail: false, aspect: 393 / 852 })); assert.equal(FEEL.leanMax < 0.04, true);
});
