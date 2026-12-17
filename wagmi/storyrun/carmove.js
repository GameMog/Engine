// Mog City story runner: what a car is doing, read off where it is (carfinish.js, carstreet.js), pure: no three.js, no page
// (tests/goonstown-carfinish.test.mjs). A hunted car, a chaser, the traffic's police and the one he drives are each moved by code of
// their own, and none of it says when it brakes or which way it turns; where a car was a frame ago and where it is now says both.
//
//   moveOf(r, x, z, h, dt, braking = null) -> r   r: { x, z, h, v, a, w, brake, hold, moved, side, turn, phase }, kept by the caller, the
//        first time { x: NaN }. v its speed along its nose (m/s, eased), a how fast that changes, w how fast it turns; brake 0..1, its
//        lamps' (a bulb's own rise); side 1 left, -1 right, 0: the turn signal that is on, phase where its flash is (lit under FLASH).
//        braking: the driver's own pedal where somebody knows it (the player's car)
//   streets(graph) -> { near(x, z, h, name) -> segment | null, ends(segment) -> [[x, z, half width] | null, ...] }   the road graph's
//        streets by place: the one a car at x, z heading h is on (name: the one it was on, kept to), and the streets crossing at its ends
export const FLASH = 0.55, SLOWS = 2.4, STANDS = 12; // (the share of a flash that is lit; m/s² that is braking, not coasting; s a standing car keeps its foot down)

export function moveOf(r, x, z, h, dt, braking = null) {
  if (!Number.isFinite(r.x) || Math.hypot(x - r.x, z - r.z) > 12 || !(dt > 0)) { r.v = r.a = r.w = r.brake = r.hold = r.moved = r.side = r.turn = r.phase = 0; r.x = x; r.z = z; r.h = h; return r; } // (put there, not driven there)
  const v = ((x - r.x) * Math.sin(h) + (z - r.z) * Math.cos(h)) / dt, was = r.v, w = Math.atan2(Math.sin(h - r.h), Math.cos(h - r.h)) / dt, ease = (k) => Math.min(1, dt * k);
  r.v += (v - r.v) * ease(14); r.a += (Math.max(-30, Math.min(30, (r.v - was) / dt)) - r.a) * ease(9); r.w += (w - r.w) * ease(6); const sp = Math.abs(r.v); r.moved = sp > 1.5 ? STANDS : Math.max(0, r.moved - dt);
  const slow = braking != null ? braking : (r.a * Math.sign(r.v) < -SLOWS && sp > 0.8) || (sp < 0.5 && r.moved > 0); r.hold = slow ? 0.16 : Math.max(0, r.hold - dt); r.brake += ((r.hold > 0 ? 1 : 0) - r.brake) * ease(20);
  // (the turn signal at a corner's pace: the way it is turning, for as long as it does and a moment after)
  const side = sp > 1.2 && sp < 14 && Math.abs(r.w) > 0.32 ? Math.sign(r.w) : 0; if (side) { if (r.side !== side) { r.side = side; r.phase = 0; } r.turn = 0.9; } else r.turn = Math.max(0, r.turn - dt); if (r.turn <= 0) r.side = 0; r.phase = (r.phase + dt * 1.45) % 1;
  r.x = x; r.z = z; r.h = h; return r;
}

export function streets(graph, CELL = 60) {
  const P = (i) => [graph.nodes[2 * i], graph.nodes[2 * i + 1]], cells = new Map(), key = (a, b) => `${a},${b}`, meet = new Map();
  graph.links.forEach(([a, b, name, w, , , inner, flags]) => {
    const pts = [P(a)]; for (let i = 0; i < (inner?.length || 0); i += 2) pts.push([inner[i], inner[i + 1]]); pts.push(P(b)); for (const e of [a, b]) (meet.get(e) || meet.set(e, []).get(e)).push([name, w || 8]); if (flags & 16) return;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0); if (len < 1) continue; const s = { x0, z0, len, dx: (x1 - x0) / len, dz: (z1 - z0) / len, w: w || 9, name, a: i === 0 ? a : -1, b: i + 2 === pts.length ? b : -1 }, seen = new Set();
      for (let q = 0; q <= len + CELL / 2; q += CELL / 2) { const t = Math.min(q, len), c = key(Math.floor((x0 + s.dx * t) / CELL), Math.floor((z0 + s.dz * t) / CELL)); if (!seen.has(c)) { seen.add(c); (cells.get(c) || cells.set(c, []).get(c)).push(s); } }
    }
  });
  const near = (x, z, h, name = null) => {
    let best = null, least = 45; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const s of cells.get(key(cx + a, cz + b)) || []) { const rx = x - s.x0, rz = z - s.z0, t = Math.max(0, Math.min(s.len, rx * s.dx + rz * s.dz)), d = Math.hypot(rx - s.dx * t, rz - s.dz * t), q = Math.max(0, d - s.w * 0.4) + 11 * (1 - Math.abs(Math.sin(h) * s.dx + Math.cos(h) * s.dz)) - (name != null && s.name === name ? 3 : 0); if (q < least) { least = q; best = s; } }
    return best;
  };
  const ends = (s) => [s.a, s.b].map((n) => { const m = n < 0 ? null : meet.get(n); if (!m || m.length < 3) return null; const w = m.filter((q) => q[0] !== s.name).map((q) => q[1]); return w.length ? [...P(n), Math.max(...w) / 2 + 3.4] : null; });
  return { near, ends };
}
