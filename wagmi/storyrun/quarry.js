// Mog City story runner: THE QUARRY (Goonstown, the Mayor cut, the owner 16 Dec: "have the Hotel Guy chase around
// goonsquad and then at times being chased himself"). A ride's `quarry`: one of its chase's cars, out in front of him on
// the way he is going, while the rest of them are on his bumper: both at once, on any street, no site written for it.
//   quarry: { car: 'kastell' | 'gray-van' | ..., name, flip: s, flipLine, hits: 4, out: {who,text}, lead: [m, m], crew: [[who, seat]] }
// flip: that many seconds in it throws itself round and comes at him, and is one of the hunters from there. hits: struck
// this many times by his car it is done (a spin, the crash director's lens, parts; never a fire, the owner's rule).
// backup: more of them (car ids) who join as it turns round. flee: the other way about: it hunts him with the rest for that many seconds, then they break off and it runs, and he is
// the one hunting (flip may follow). Nothing here can fail the ride: the car got away is the car got away.
import { seatIn, unseatFrom } from './robotaxi.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, k) => a + (b - a) * k;
export const QUARRY = Object.freeze({ lead: [10, 26], vmax: 38, accel: 9, brake: 12, turn: 2.6, far: 110, idle: 80, spin: 1.15, hits: 4, weave: 1.15, tapEvery: 5 });
/** the speed that keeps it in front of him and in reach: faster than him when he is on it, easing off to let him back */
export function quarrySpeed(gap, vme, lead = QUARRY.lead) {
  const want = clamp(lead[0] + Math.max(0, vme) * 0.35, lead[0], lead[1]);
  let v = Math.max(0, vme) + (want - gap) * 0.8;
  if (gap < want) v = Math.max(v, 10);
  if (gap > QUARRY.idle) v = 5;
  return clamp(v, 0, QUARRY.vmax);
}
/** a point `m` metres on along a polyline from where (x, z) is nearest to it */
export function along(r, x, z, m) {
  let bi = 0, bt = 0, bd = Infinity;
  for (let i = 0; i + 1 < r.length; i++) {
    const [ax, az] = r[i], [bx, bz] = r[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), d = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (d < bd) { bd = d; bi = i; bt = t; }
  }
  let left = m;
  for (let i = bi, t = bt; i + 1 < r.length; i++, t = 0) {
    const [ax, az] = r[i], [bx, bz] = r[i + 1], l = Math.hypot(bx - ax, bz - az), have = l * (1 - t);
    if (left <= have) { const k = t + (l ? left / l : 0); return { x: lerp(ax, bx, k), z: lerp(az, bz, k), end: false }; }
    left -= have;
  }
  const e = r[r.length - 1]; return { x: e[0], z: e[1], end: true };
}

export function createQuarry(R, { q, chase, car, dest = null, lastLeg = () => true, phone = false, t }) {
  const { W, app } = R, cm = app.controllerManager, P = chase.car(0);
  if (!P) return null;
  const ground = (x, z) => { const y = cm.getGroundHeight(x, z, 'car'); return Number.isFinite(y) ? y : P.y; };
  const note = (...a) => R.M?.()?.log?.push(['quarry', ...a]);
  const name = q.name ? R.tokens(String(q.name)) : 'them', figs = [], T0 = performance.now();
  const S = { state: 'run', hits: 0, t: 0, jumpT: 0, side: 1, weaveT: 0, spinT: 0, h0: 0, vs: 0 };
  const routeNow = () => { const r = W.gps?.route || R.gps?.route; return r && r.length > 1 ? r : null; };
  const putAhead = (m) => { const r = routeNow(); if (!r) return false; const c = car.position, a = along(r, c.x, c.z, m), b = along(r, c.x, c.z, m + 6); if (a.end) return false;
    P.x = a.x; P.z = a.z; P.h = Math.atan2(b.x - a.x, b.z - a.z); P.y = ground(P.x, P.z); P.speed = Math.max(car.speed || 0, 9); S.jumpT = performance.now(); return true; };
  // (he is quicker than the clock: the turn comes while there is still road for it)
  const nearing = () => !!dest && lastLeg() && Math.hypot(car.position.x - dest.x, car.position.z - dest.z) < 420;
  const takeOver = () => { P.spare = true; P.scriptPose = true; P.hp = 1e6; P.script = script; S.state = 'run'; S.t = 0; };
  if (!q.flee && !putAhead(q.start || 24)) { const h = car.heading; P.x = car.position.x + Math.sin(h) * 22; P.z = car.position.z + Math.cos(h) * 22; P.h = h; P.y = ground(P.x, P.z); P.speed = 8; }
  // (its people in their seats: the Mayor out of the window, Duke at the back)
  (async () => {
    const seats = {}; try { P.group.updateMatrixWorld(true); for (const [k, o] of Object.entries(P.seats || {})) if (o) { const v = o.getWorldPosition(P.group.position.clone()); P.group.worldToLocal(v); seats[k] = [v.x, v.y, v.z]; } } catch {}
    for (const [who0, seat = 'driver'] of q.crew || []) { if (S.state === 'gone') break; const who = R.castName(who0) || who0, mark = seats[seat] || seats.passenger || seats.driver; if (!mark) { note('no-seat', who); continue; } const f = await seatIn(R, P.group, who, mark, 0, seat === 'driver').catch(() => null); if (!f) { note('seat-missing', who); continue; } if (S.state === 'gone') unseatFrom(R, f); else figs.push(f); }
    note('crew', figs.length);
  })();
  const say = (l) => { if (l && l.text) R.sayLine(R.castName(l.who) || l.who, l.text, t, l.how ? { how: l.how } : {}).catch(() => {}); };
  // (the ride's talk can wait for it: a line's `after`: 'flip' | 'flee' | 'out', hw-drive.js; the turn-around car's own moment)
  const mark = (k) => { W.storyEvents = W.storyEvents || {}; W.storyEvents[k] = true; };
  const backup = (q.backup || []).map((c) => (R.carModels && R.carModels[c]) || `hotel/${c}`);
  const squeal = () => { try { W.audio?.play?.('squeal', { dur: 1.1, gain: 0.4 }); } catch {} };
  function drive(dt) {
    const c = car.position, vme = Math.max(0, car.speed || 0), gap = Math.hypot(P.x - c.x, P.z - c.z), r = routeNow(), now = performance.now();
    const ahead = (P.x - c.x) * Math.sin(car.heading) + (P.z - c.z) * Math.cos(car.heading);
    // (left behind him, or a whole street off: out in front again, only where he is not looking)
    if ((ahead < -14 || gap > QUARRY.far) && now - S.jumpT > 3500) { if (putAhead(gap > QUARRY.far ? 75 : 60)) { note('ahead again'); return; } }
    // (it weaves across the lanes, so he has to choose a side)
    S.weaveT -= dt; if (S.weaveT <= 0) { S.weaveT = 1.4 + Math.random() * 2.2; S.side = -S.side; }
    const a = r ? along(r, P.x, P.z, 7 + P.speed * 0.28) : { x: P.x + Math.sin(P.h) * 9, z: P.z + Math.cos(P.h) * 9, end: false };
    const b = r ? along(r, P.x, P.z, 22 + P.speed * 0.6) : a, lat = S.side * QUARRY.weave, th = Math.atan2(a.x - P.x, a.z - P.z);
    const tx = a.x - Math.cos(th) * lat, tz = a.z + Math.sin(th) * lat;
    const want = Math.atan2(tx - P.x, tz - P.z), bend = Math.abs(wrap(Math.atan2(b.x - a.x, b.z - a.z) - P.h));
    let v = quarrySpeed(ahead < 0 ? 0 : gap, vme, q.lead || QUARRY.lead);
    if (bend > 0.35) v = Math.min(v, 34 - 17 * Math.min(1, bend / 1.4));
    // (there before him: away down the street, not round and round on the spot he has to park on)
    if (a.end && dest && Math.hypot(P.x - dest.x, P.z - dest.z) < 45) { P.script = null; P.scriptPose = false; P.spare = false; P.mode = 'leave'; S.state = 'away'; document.body.classList.remove('q-hunt'); note('away'); return; }
    if (a.end) v = Math.min(v, 12);
    P.h += clamp(wrap(want - P.h), -QUARRY.turn * dt, QUARRY.turn * dt);
    P.speed += clamp(v - P.speed, -QUARRY.brake * dt, QUARRY.accel * dt);
    // (a blow's sideways shove, bled off)
    P.x += (Math.sin(P.h) * P.speed + P.vx) * dt; P.z += (Math.cos(P.h) * P.speed + P.vz) * dt; P.vx *= Math.exp(-3 * dt); P.vz *= Math.exp(-3 * dt);
    const fy = ground(P.x + Math.sin(P.h) * 2, P.z + Math.cos(P.h) * 2), by = ground(P.x - Math.sin(P.h) * 2, P.z - Math.cos(P.h) * 2);
    P.y = lerp(P.y, (fy + by) / 2, Math.min(1, dt * 12)); P.pitch = lerp(P.pitch, Math.atan2(by - fy, 4), Math.min(1, dt * 6)); P.roll = lerp(P.roll, clamp(wrap(want - P.h) * P.speed * 0.012, -0.1, 0.1), Math.min(1, dt * 5));
  }
  const handOver = () => { document.body.classList.remove('q-hunt'); P.script = null; P.scriptPose = false; P.spare = false; P.hp = 220; Object.assign(P, { farT: 0, path: null, hitCool: 0, ramCool: 0, stuck: 0, back: 0, vx: 0, vz: 0, w: 0, pitch: 0, roll: 0 }); S.state = 'hunter'; };
  const flip = () => {
    if (S.state !== 'run') return; S.state = 'spin'; S.spinT = 0; S.h0 = P.h; S.vs = P.speed; squeal(); note('flip', Math.round((performance.now() - T0) / 1000));
    mark('flip'); if (backup.length) { chase.models.push(...backup); chase.want = chase.cars.length + backup.length; }
    R.juice?.alert?.('They turned around', { sub: 'Now they want you.', tone: 'red', sting: 'up', jolt: 0.45 });
    S.obj = q.flipObjective || '**They turned around.** Get away.'; R.ui?.objective?.(R.parts ? R.parts(S.obj) : null); say(q.flipLine);
    try { W.crash?.director?.cue?.({ name: 'quarry-flip', subject: { x: P.x, z: P.z }, track: P, shots: ['lowside', 'wide', 'side'], target: 0.45, hold: 0.7, len: 1.1 }); } catch {}
  };
  // (thrown round on its brakes: half a turn, sliding on the way it was going)
  function spin(dt) {
    S.spinT += dt; const k = clamp(S.spinT / QUARRY.spin, 0, 1), e = k * k * (3 - 2 * k), v = S.vs * (1 - k);
    P.h = S.h0 + Math.PI * e * S.side; P.x += Math.sin(S.h0) * v * dt; P.z += Math.cos(S.h0) * v * dt; P.y = ground(P.x, P.z); P.speed = 0; P.roll = 0.09 * Math.sin(Math.PI * k) * S.side;
    if (Math.random() < dt * 40) try { W.crash?.fx?.spark?.(P.x, 0.3, P.z, Math.sin(S.h0), Math.cos(S.h0), phone ? 4 : 10, 5); } catch {}
    if (k >= 1) { P.speed = 4; handOver(); chase.calm = 0; chase.reinforce = true; }
  }
  const done = () => {
    if (S.state === 'out' || S.state === 'gone') return; const was = S.state; S.state = 'out';
    document.body.classList.remove('q-hunt');
    P.script = null; P.scriptPose = false; P.spare = false; P.vx += Math.sin(P.h) * P.speed * 0.5; P.vz += Math.cos(P.h) * P.speed * 0.5; P.w = 3.2 * S.side;
    try { chase.wreck(0); } catch {}
    try { W.crash?.director?.cue?.({ name: 'quarry-out', subject: { x: P.x, z: P.z }, track: P, shots: ['lowside', 'crane', 'wide'], target: 0.22, hold: 2.2, len: 2.2 }); W.crash?.director?.parts?.burst?.(null, P.x, P.z, 46, [Math.sin(P.h), Math.cos(P.h)]); W.crash?.director?.pileup?.start?.(P.x, P.z); } catch {}
    R.juice?.alert?.('Taken out', { sub: name, tone: 'green', sting: 'down', secs: 2 }); say(q.out); note('out', was); mark('out');
    try { const st = R.M?.()?.state; if (st) { st.flags = st.flags || {}; st.flags[q.flag || 'quarry_out'] = true; } } catch {}
  };
  const script = (Q, dt) => {
    if (!(dt > 0)) return; S.t += dt; Q.farT = -1e6;
    // (nobody on him: the HEAT meter is for the hunted, not the hunter)
    if ((S.hudT = (S.hudT || 0) - dt) <= 0) { S.hudT = 0.4; document.body.classList.toggle('q-hunt', S.state === 'run' && !chase.cars.some((c) => c !== P && !c.gone && !c.wrecked && c.mode !== 'leave')); }
    if (S.state === 'spin') spin(dt); else drive(dt);
    try { Q.update?.(dt, Q.speed); } catch {}
    if (S.state === 'run' && q.flip && (S.t > q.flip || (S.t > 8 && nearing())) && Math.hypot(P.x - car.position.x, P.z - car.position.z) < 70) flip();
  };
  // (flee: the hunters break off, all but this one, which goes by him and runs)
  const flee = () => {
    if (S.state !== 'hunter' || P.gone || P.wrecked) return; P.keep = false; for (const C of chase.cars) if (C !== P && !C.gone && !C.wrecked) C.mode = 'leave';
    const a = (P.x - car.position.x) * Math.sin(car.heading) + (P.z - car.position.z) * Math.cos(car.heading); takeOver(); if (a < 4 || Math.hypot(P.x - car.position.x, P.z - car.position.z) > 60) putAhead(46);
    chase.want = 0; S.hits = 0; note('flee'); mark('flee'); squeal(); R.juice?.alert?.('They are running', { sub: 'Go and get them.', tone: 'green', sting: 'up', jolt: 0.3 }); S.obj = q.fleeObjective || '**Run them down.**'; R.ui?.objective?.(R.parts ? R.parts(S.obj) : null); say(q.fleeLine);
  };
  // (the one that will run is not to be lost before it does: it can be hit, not wrecked)
  if (q.flee) { S.state = 'hunter'; P.keep = true; P.hp = 1e6; let s = 0; const w = () => { if (S.state !== 'hunter') return; if (W.paused) return void setTimeout(w, 500); s += 0.25; if (s > q.flee || (s > 8 && nearing())) flee(); else setTimeout(w, 250); }; w(); } else takeOver();
  chase.on('hit', ({ speed, car: C }) => { if (C !== P || S.state === 'spin' || !(speed > 4)) return; S.hits++; note('hit', Math.round(speed), S.hits);
    // (hit enough before its turn: it has had enough, and turns on him now: the ride's words for that are never skipped)
    if (S.state === 'run' && S.hits >= (q.hits || QUARRY.hits)) { if (q.flip) flip(); else done(); } });
  if (!q.flee) R.juice?.alert?.(name.charAt(0).toUpperCase() + name.slice(1), { sub: q.alert ? R.tokens(String(q.alert)) : 'Run them down.', tone: 'green', sting: 'up', secs: 2 });
  return { S, flip, flee, done, get state() { return S.state; }, get objective() { return S.obj || null; }, stop() { S.state = 'gone'; document.body.classList.remove('q-hunt'); for (const f of figs) try { unseatFrom(R, f); } catch {} figs.length = 0; } };
}
