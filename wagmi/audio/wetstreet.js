// Mog City: a wet night street, heard (Goonstown, 16 Dec: it rained there in silence, and the tyres on a road that shone rolled as
// on a dry one). Synthesized, no sound files, nothing fetched. Only for a world whose streets are wet (cine.streets in its pack:
// W.wetStreets, wagmi/storyrun/runner.js); in any other not one node of it is made. ?wetsound=0 leaves it out.
//   rain      the fall all round: two bands of noise, one for each ear, swelling and easing with the wind, and nearer by the drops
//             themselves (a baked loop, two of them a little apart in speed, so nobody hears it come round). Under a bridge or a
//             deck it draws off (the weather's own shelter); in a room it is behind the wall; on a call it is nearly gone
//   roof      the same drops on the car he sits in, harder into them as he drives: the street is muffled in there, this is not
//   tyres     his own through the water: the hiss of the film they lift, under it the wash it is pushed aside with, and a swash
//             every so often where it lies deeper. By the speed, and more of both as he slides
//   passing   the three nearest cars on the move, the chase's among them: the same hiss, where they are, bent by their speed
//   thunder   a long way off, now and then, in a real rain only. No flash goes with it
// All of it goes down while somebody in the story talks. Nothing here holds a pitch (docs/PRODUCT.md, no music by default).
//   createWetStreet(M, W, env) -> { update(dt, s), wet, rain, force('thunder' | 'swash'), debug() }
//     s: { inCar, speed, slide, y, self, cars, buses, blockers }   (y: the road's height where he is; the traffic's lists, js/traffic.js;
//        blockers: the chase's cars, which have no height of their own)
//     env: the game's own state, or a test's: { on, rain, wet, shelter, talk, room } each a function
// (measured 16 Dec through the whole mixer, A-weighted: the coupe's V8 about -24 dB at any speed; with it, at 45 and at 67 mph, these tyres
// bring 9 and 6 dB more above 4 kHz and one in the middle; a full rain on foot -31, on the roof over the engine's idle -35, a car
// hissing by 4 m off -29: three of a chase's round him come to no more than his own engine, PASS_V)
export const LEVEL = { bed: 0.115, patter: 0.18, roof: 0.19, hiss: 0.07, wash: 0.24, swash: 0.12, pass: 0.14, thunder: 0.6 };
const TALK = 0.5, ROOM = 0.35, CALL = 0.12, VOICES = 3, REACH = 48, PASS_V = 17; // (REACH: m, how near a car on the move has to be; PASS_V: m/s, past which one is no louder)
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The road's wetness (cityUniforms.uRoadWetness) as a tyre hears it: a damp evening nothing, a shining night all of it. */
export const wetOf = (w) => sstep(0.3, 0.6, w || 0);
/** The weather's state (js/weather.js) as rain, 0..1: a drizzle is under half of one, a mist or a wind none. */
export const rainOf = (s) => (s && (s.mode === 'rain' || s.mode === 'drizzle') ? Math.max(0, Math.min(1, s.intensity || 0)) * (s.mode === 'rain' ? 1 : 0.42) : 0);
/** How much of a tyre's hiss a speed brings, m/s: none under a walk, all of it at sixty miles an hour. */
export const hissOf = (v) => Math.pow(Math.max(0, Math.min(1, (Math.abs(v) - 1) / 26)), 1.25);

// drops falling on something, baked: n of them over `secs`, each a short ring (f0..f1 Hz, t0..t1 s to fade), most of them small.
// The end runs on into the beginning, so the loop has no seam
export function bakeDrops(ctx, { secs = 5, n = 1400, f0 = 1400, f1 = 5200, t0 = 0.0004, t1 = 0.0016, grit = 0.25, seed = 71 } = {}) {
  const sr = ctx.sampleRate, len = Math.floor(sr * secs), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0); let q = seed, top = 0;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const at = Math.floor(r() * len), f = f0 * Math.pow(f1 / f0, r()), tau = (t0 + (t1 - t0) * r()) * sr, a = Math.pow(r(), 3), m = Math.min(len, Math.ceil(tau * 7));
    // (running products, and a cheap noise of its own: both loops in 7 ms where it had been 54, as the first rain begins)
    const k = Math.exp(-1 / tau), w = 2 * Math.PI * Math.min(0.45, f / sr), c = 2 * k * Math.cos(w), kk = k * k; let y1 = 0, y2 = 0, x = Math.sin(w) * a, e = grit * a, p = at, z = q | 1;
    for (let j = 0; j < m; j++) { const y = x + c * y1 - kk * y2; x = 0; y2 = y1; y1 = y; z = (Math.imul(z, 1664525) + 1013904223) | 0; d[p] += y + e * (z / 2147483648); e *= kk; if (++p === len) p = 0; }
  }
  for (let i = 0; i < len; i++) { const v = Math.abs(d[i]); if (v > top) top = v; }
  for (let i = 0; i < len; i++) d[i] *= 0.9 / (top || 1);
  return b;
}

export function createWetStreet(M, W = {}, env = {}) {
  if (/[?&]wetsound=0\b/.test(globalThis.location?.search || '')) return null;
  const ctx = M.ctx, R = M.R, N = () => globalThis.window?.NYC, doc = globalThis.document;
  const ramp = (p, v, k = 0.15) => p.setTargetAtTime(v, M.now(), k);
  const ask = {
    on: () => !!W.wetStreets, wet: () => N()?.cityUniforms?.uRoadWetness?.value ?? 0, rain: () => rainOf(N()?.Weather?.state), shelter: () => N()?.Weather?.state?.shelter ?? 0,
    talk: () => !!doc?.querySelector('#wg .wg-sub:not(.hide)')?.textContent, room: () => (doc?.body?.classList.contains('wg-vcall') ? CALL : W.hwInSet?.() ? ROOM : 1), ...env,
  };
  const is = { on: false, wet: 0, rain: 0, shelter: 0, talk: false, room: 1 }, k = { wet: 0, rain: 0, shelter: 0, talk: 1, room: 1, car: 0 };
  let askT = 0, t = 0, A = null, B = null, P = null, idleA = 0, idleB = 0, flutter = 0, owed = 14, roll = 18 + R() * 25, swashes = 0, rolls = 0;

  /* ------------------------------------------------------------- the rain -- */
  function buildRain() {
    const src = [], add = (s, at = R() * 3) => { s.start(0, at); src.push(s); return s; };
    // (the street's: muffled by the bus as he sits in a car, and by its own wall in a room)
    const out = M.gain(1, M.bus.amb), wall = M.filt('lowpass', 16000, 0.4, out), bed = M.gain(0, wall), pat = M.gain(0, wall);
    const two = ctx.createChannelMerger(2); two.connect(bed);
    for (const [ch, rate] of [[0, 0.97], [1, 1.13]]) { const s = add(M.src(M.pink, { rate })), hp = M.filt('highpass', 750, 0.5), lp = M.filt('lowpass', 8200, 0.4); s.connect(hp); hp.connect(lp); lp.connect(two, 0, ch); }
    const near = (M.wetDrops ||= bakeDrops(ctx)), tin = (M.wetTin ||= bakeDrops(ctx, { n: 460, f0: 230, f1: 1150, t0: 0.0028, t1: 0.009, grit: 0.5, seed: 1913 }));
    for (const [pan, rate] of [[-0.55, 0.91], [0.55, 1.12]]) add(M.src(near, { rate, to: M.pan(pan, pat) }));
    // (on the roof over him: the car's own bus, so it is not muffled with the street)
    const roofG = M.gain(0, M.bus.sfx), roofLp = M.filt('lowpass', 2100, 0.5, roofG);
    for (const [pan, rate] of [[-0.35, 0.93], [0.35, 1.09]]) add(M.src(tin, { rate, to: M.pan(pan, roofLp) }));
    A = { out, wall, bed, pat, roofG, roofLp, src };
  }
  function dropRain() { const a = A; A = null; for (const s of a.src) try { s.stop(M.now() + 0.05); } catch { /* not begun */ } if (M.live) setTimeout(() => { for (const n of [a.out, a.roofG]) try { n.disconnect(); } catch { /* gone */ } }, 250); }
  function thunder(v = 1) {
    const at0 = M.now() + 0.05, pn = M.pan(R() * 1.2 - 0.6, M.bus.amb), lp = M.filt('lowpass', 110 + R() * 70, 0.5, pn), g = M.gain(0, lp), s = M.src(M.brown, { rate: 0.5 + R() * 0.25, to: g }); let at = at0; g.gain.setValueAtTime(0.0001, at); rolls++;
    // (it comes in over half a second and rolls: a few swells, the first the largest, and a long tail)
    for (let i = 0, n = 3 + Math.floor(R() * 3); i < n; i++) { const pk = LEVEL.thunder * v * (i ? 0.3 + 0.45 * R() : 1); g.gain.linearRampToValueAtTime(pk, at += 0.3 + R() * 0.5); g.gain.linearRampToValueAtTime(pk * 0.35, at += 0.6 + R() * 1.2); }
    g.gain.linearRampToValueAtTime(0.0001, at += 2.2); s.start(at0, R() * 3); s.stop(at + 0.1); s.onended = () => { try { pn.disconnect(); lp.disconnect(); } catch { /* gone */ } };
  }

  /* ------------------------------------------------------------ the tyres -- */
  function buildTyres() {
    const src = [], add = (s) => { s.start(0, R() * 1.5); src.push(s); return s; }, out = M.gain(1, M.bus.sfx);
    const hiss = M.gain(0, out), lift = M.filt('peaking', 2700, 0.8, hiss), top = M.filt('lowpass', 3200, 0.5, lift), low = M.filt('highpass', 1300, 0.6, top); lift.gain.value = 4; add(M.src(M.white)).connect(low);
    const wash = M.gain(0, out), body = M.filt('bandpass', 430, 0.7, wash); add(M.src(M.pink)).connect(body);
    B = { out, hiss, top, wash, body, src };
  }
  function dropTyres() { const b = B; B = null; for (const s of b.src) try { s.stop(M.now() + 0.05); } catch { /* not begun */ } if (M.live) setTimeout(() => { try { b.out.disconnect(); } catch { /* gone */ } }, 250); }
  // (where the water lies deeper: a band of it thrown aside, low to high and gone)
  function swash(v, to = M.bus.sfx) {
    swashes++; const pn = M.pan(R() * 0.9 - 0.45, to), at = M.now() + 0.01, dur = 0.16 + R() * 0.2;
    const g = M.burst(pn, { t: at, dur, type: 'bandpass', f0: 520 + R() * 260, f1: 2300 + R() * 900, q: 0.6, peak: LEVEL.swash * v, a: 0.018, buf: M.pink });
    M.burst(pn, { t: at + 0.02, dur: dur * 1.5, type: 'highpass', f0: 2600, f1: 4200, q: 0.5, peak: LEVEL.swash * v * 0.35, a: 0.03 });
    if (M.live) setTimeout(() => { try { g.disconnect(); pn.disconnect(); } catch { /* gone */ } }, 1400);
  }

  /* ------------------------------------------------------- the cars going by -- */
  const voice = () => { const spot = M.spot(M.bus.sfx, null, { ref: 5, verb: 0.2 }), g = M.gain(0, spot.in), lp = M.filt('lowpass', 5200, 0.5, g), hp = M.filt('highpass', 900, 0.5, lp), s = M.src(M.white, { to: hp }); s.start(0, R() * 1.5); return { spot, g, lp, s, v: null, w: 0, want: 0 }; };
  const vel = (v) => (Number.isFinite(v.vx) && !Number.isFinite(v.speed) ? [v.vx, v.vz] : [Math.sin(v.yaw || 0) * (v.speed || 0), Math.cos(v.yaw || 0) * (v.speed || 0)]);
  function passing(dt, s, on) {
    if (!P) { if (!(on > 0.02)) return; P = Array.from({ length: VOICES }, voice); }
    const L = M.listener, near = [], me = s.inCar ? s.self?.position : null;
    if (on > 0.02) for (const list of [s.cars, s.buses, s.blockers]) for (const v of list || []) {
      // (not one taken off the street as the night thins it, which keeps its place and its speed with no edge under it; nor his own,
      // which a reset puts among the blockers for a second and a half)
      if (!v || v === s.self || v.wreck || ('edge' in v && !v.edge) || (me && (v.x - me.x) ** 2 + (v.z - me.z) ** 2 < 1.5)) continue; const d2 = (v.x - L.x) ** 2 + (v.z - L.z) ** 2; if (!(d2 < REACH * REACH)) continue; const q = vel(v); if (q[0] * q[0] + q[1] * q[1] > 9) near.push([v, d2]);
    }
    near.sort((a, b) => a[1] - b[1]); const keep = new Set(near.slice(0, VOICES + 1).map((x) => x[0])); for (const x of P) x.want = x.v && keep.has(x.v) ? 1 : 0;
    // (the fourth keeps its voice only while the nearest three all have one: three of a chase round him, and whoever came the other way was silent)
    const fourth = near[VOICES]?.[0]; if (fourth && near.slice(0, VOICES).some(([v]) => !P.some((x) => x.v === v))) for (const x of P) if (x.v === fourth) x.want = 0;
    const has = new Set(P.filter((x) => x.want).map((x) => x.v));
    for (const [v] of near.slice(0, VOICES)) { if (has.has(v)) continue; const f = P.find((x) => !x.v || (!x.want && x.w < 0.02)); if (!f) break; f.v = v; f.want = 1; f.w = 0; f.fresh = true; has.add(v); }
    for (const x of P) {
      x.w += Math.sign(x.want - x.w) * Math.min(Math.abs(x.want - x.w), dt / 0.25); if (!x.want && x.w <= 0) x.v = null;
      if (!x.v) { if (!x.still) { x.still = true; ramp(x.g.gain, 0, 0.05); } continue; } x.still = false;
      // (on its own road: the city climbs to 86 m, and from the sea's level nobody heard one go by)
      const [vx, vz] = vel(x.v), sp = Math.hypot(vx, vz), y = (Number.isFinite(x.v.y) ? x.v.y : Number.isFinite(s.y) ? s.y : 0) + 0.3; x.spot.set([x.v.x, y, x.v.z], x.fresh ? 0 : 0.03); x.fresh = false;
      ramp(x.s.playbackRate, M.doppler(x.v.x, y, x.v.z, vx, vz), 0.05); ramp(x.lp.frequency, 2600 + sp * 150, 0.1); ramp(x.g.gain, LEVEL.pass * on * x.w * hissOf(Math.min(sp, PASS_V)), 0.05);
    }
  }

  /* ---------------------------------------------------------------- per frame -- */
  function update(dt, s = {}) {
    if ((askT -= dt) <= 0) { askT = 0.2; is.on = !!ask.on(); if (is.on) { is.wet = wetOf(ask.wet()); is.rain = ask.rain(); is.shelter = ask.shelter(); is.talk = !!ask.talk(); is.room = ask.room(); } }
    if (!is.on) { if (A) dropRain(); if (B) dropTyres(); if (P) { for (const x of P) { try { x.s.stop(); } catch { /* not begun */ } x.spot.off(); } P = null; } k.wet = k.rain = 0; return; }
    t += dt; const to = (n, v, secs) => { k[n] += (v - k[n]) * Math.min(1, dt / secs); };
    to('wet', is.wet, 0.8); to('rain', is.rain, 0.6); to('shelter', is.shelter, 0.35); to('talk', is.talk ? TALK : 1, 0.2); to('room', is.room, 0.15); to('car', s.inCar && is.room === 1 ? 1 : 0, 0.15);
    const v = Math.abs(s.speed || 0), slide = Math.max(0, Math.min(1, s.slide || 0)), open = is.room === 1 ? 1 : 0;

    // the rain (its graph there only while it falls)
    if (k.rain > 0.01 && !A) buildRain();
    if (A) {
      const r = Math.pow(k.rain, 0.8), gust = 1 + 0.13 * Math.sin(t * 0.43) + 0.09 * Math.sin(t * 1.13 + 2), wall = Math.min(1, k.room);
      ramp(A.bed.gain, LEVEL.bed * r * gust * (1 - 0.6 * k.shelter) * k.talk * wall, 0.25);
      ramp(A.pat.gain, LEVEL.patter * r * (1 - 0.85 * k.shelter) * k.talk * wall * wall, 0.2);
      ramp(A.wall.frequency, open ? 16000 - 11000 * k.shelter : 700, 0.15);
      // (into the drops: more of them a second on the glass, and harder)
      ramp(A.roofG.gain, LEVEL.roof * r * k.car * (1 - k.shelter) * k.talk * (0.75 + 0.45 * Math.min(1, v / 30)), 0.15); ramp(A.roofLp.frequency, 1500 + 70 * Math.min(40, v), 0.2);
      if (k.rain < 0.004) { if ((idleA += dt) > 2) { dropRain(); idleA = 0; } } else idleA = 0;
      if (is.rain > 0.8 && (roll -= dt) <= 0) { roll = 45 + R() * 80; if (!is.talk && open) thunder(0.6 + 0.4 * R()); }
    }

    // his tyres
    const go = k.wet * k.car * hissOf(v);
    if (go > 0.004 && !B) buildTyres();
    if (B) {
      flutter += (R() * 2 - 1 - flutter) * Math.min(1, dt * 14); const f = 1 + 0.16 * flutter;
      ramp(B.hiss.gain, LEVEL.hiss * go * f * (1 + 0.7 * slide) * (0.4 + 0.6 * k.talk), 0.05); ramp(B.top.frequency, 2900 + 150 * Math.min(36, v) + 900 * slide, 0.08);
      ramp(B.wash.gain, LEVEL.wash * go * (0.55 + 0.45 * Math.min(1, v / 20)) * (1 + 0.5 * slide) * (0.4 + 0.6 * k.talk), 0.06); ramp(B.body.frequency, 360 + 9 * v, 0.1);
      if (v > 7 && (owed -= v * dt) <= 0) { owed = 16 + R() * 52; swash(k.wet * k.car * Math.min(1, v / 24) * (0.5 + 0.5 * R()) * (0.4 + 0.6 * k.talk)); }
      if (go < 0.002) { if ((idleB += dt) > 4) { dropTyres(); idleB = 0; } } else idleB = 0;
    }
    passing(dt, s, open ? k.wet * (0.5 + 0.5 * k.talk) : 0);
  }
  return {
    update, get wet() { return is.on ? k.wet * k.car : 0; }, get rain() { return k.rain; },
    force(name) { if (name === 'thunder') thunder(1); if (name === 'swash') swash(1); },
    // (for tests: how much of a voice a car has, 0..1)
    voiceOf: (v) => P?.find((x) => x.v === v)?.w || 0,
    debug: () => ({ on: is.on, wet: +k.wet.toFixed(2), rain: +k.rain.toFixed(2), shelter: +k.shelter.toFixed(2), room: +k.room.toFixed(2), car: +k.car.toFixed(2), talk: +k.talk.toFixed(2), built: { rain: !!A, tyres: !!B, passing: P ? P.filter((x) => x.v).length : null }, swashes, rolls }),
  };
}
