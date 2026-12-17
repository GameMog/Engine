// Mog City story runner: THE AUTOMATIC LOOK (Goonstown, the Mayor cut, 16 Dec). The night streets (streets.js: the wet road's
// mirror, the lamps' and the signs' own light, the car's reflections, the light in the mist, the blur) are worth half a
// frame on a fast computer and more than a whole one on a slow one. The owner's rule (15 Nov) stands: Auto is never
// unplayable, and on a computer it is the low tier. So the look is not a tier: it is a ladder of small steps laid on top of
// Low, for a machine that can carry it, each step one a frame can take or leave with no shader built (a uniform, a pass
// skipped, a picture's size). When frames run late the steps go one at a time, from the top; only when they are all gone
// do the resolution and the tier move, as they always did (js/gfx-auto.js adapt, which asks here first).
//
// What it counts is LOST TIME, not the median frame: a game that misses one frame in three runs at 44 a second with a
// median of a perfect 16.7 ms, and the old watch saw nothing wrong with it. Sixty a second, steady, is the goal on every
// screen; on a 120 Hz one, more is a bonus and never a reason to take something away.
//
// Down is quick (a second and a half of late frames), up is rare: after ten clean seconds, never in a chase or a scene, and
// first UNSEEN: the next step is run at full price at two thousandths of its strength, and shown only if the frames hold.
// A step that failed is tried again much later, then not at all. What held up through a chase is remembered for the next
// visit (localStorage 'mc.look.v2', this machine and window size, 14 days; v1 was learned by a rougher rule).
//
// Which machines get it at all is said once, before the city's first material is made (main.js): the strong cards, and the
// plain M1 and M2, which are given a low ceiling and have to earn it behind the title. Any other machine, a phone, WebGL 2,
// another world or a player who turned it off: nothing of it is in the materials, and the city is the one it always was.
//
//   mayLook({ cine, probe, quality, choice, pin }) -> { max, why }     max 0: none of it
//   createLooks({ quality, probe, may }) -> looks        (main.js, window.NYC.Looks and quality.look)
//     .frame(dt, active, work) -> true while the look still has something to give (js/gfx-auto.js adapt)
//     .play(W, S)            the story's streets are on: S.level is the whole of it on or off (streets.js)
//     .register({ name, set, cost, from })   a step of somebody else's hung on the ladder: set(0..1), faded; `from`, the lowest
//                            rung it is drawn at (left out: by its cost in ms, the dearest first to go). Before this file is in:
//                            (window.NYC.lookSteps ||= []).push({ ... })
//     .choose('auto' | 'on' | 'off'), .say() -> the pause menu's words, .stats()
//   ?look=0..7 holds one rung (0: today's Low), no watch: for pictures and for measuring. ?streets=0: built without any of it
//   createGovernor, pickStart, readLook, writeLook, goalOf: the same with no page, for tests/street-look.test.mjs

// ---------------------------------------------------------------- the ladder
// sharp: the canvas's pixels to a CSS pixel, where the screen has them (a plain screen has one, and its top rung is 5).
// mirror: the road's picture, its height as a share of the window's, drawn every `every`th frame. probe: the car's cube, sides
// a frame. mist: lamps lit in the air, `fog` their picture's share of the window. A scene's focus goes with the mirror (FOCUS),
// the awnings and the cables with the fuller mist (DRESS), the fine rain from 3 up. gpu, cpu: ms each adds to a frame on an M5
// at 1512 x 862, the shares of them measured turn about (16 Dec, the rest of the Mac busy): only the shares are used, to pick
// where to begin (pickStart). The mirror is the street's draws over again, 2.9 ms of script in a chase, so it is drawn every second
// frame and the one between reads it where it now stands (street-mirror.js U.lag)
export const RUNGS = [
  { sharp: 1, light: 0, probe: 0, mirror: 0, every: 1, mist: 0, fog: 0.25, blur: 0, gpu: 0, cpu: 0 },
  { sharp: 1, light: 1, probe: 0, mirror: 0, every: 1, mist: 0, fog: 0.25, blur: 0, gpu: 0.9, cpu: 0.4 },
  { sharp: 1, light: 1, probe: 1, mirror: 0.34, every: 3, mist: 12, fog: 0.25, blur: 0, gpu: 1.8, cpu: 1.4 },
  { sharp: 1, light: 1, probe: 1, mirror: 0.5, every: 2, mist: 12, fog: 0.25, blur: 0, gpu: 2.7, cpu: 2.2 },
  { sharp: 1, light: 1, probe: 2, mirror: 0.5, every: 2, mist: 28, fog: 0.5, blur: 0, gpu: 3.3, cpu: 2.5 },
  { sharp: 1, light: 1, probe: 2, mirror: 0.5, every: 2, mist: 28, fog: 0.5, blur: 1, gpu: 4, cpu: 2.6 },
  { sharp: 1.25, light: 1, probe: 2, mirror: 0.5, every: 2, mist: 28, fog: 0.5, blur: 1, gpu: 6.4, cpu: 2.6 },
  { sharp: 1.5, light: 1, probe: 2, mirror: 0.5, every: 2, mist: 28, fog: 0.5, blur: 1, gpu: 9.4, cpu: 2.6 },
];
export const TOP = RUNGS.length - 1, SHARPEST = Math.max(...RUNGS.map((r) => r.sharp));
// the rung that does less of the processor's work than this one: where to go when it, not the card, holds the frame up
export const lighter = (r) => (r > 2 ? 2 : Math.max(0, r - 1));
// the highest rung this screen shows any different from the one under it
export const topFor = (dpr = 1) => { let t = 5; while (t < TOP && Math.min(RUNGS[t + 1].sharp, dpr) > Math.min(RUNGS[t].sharp, dpr) + 0.01) t++; return t; };
// (a step somebody else hangs on it: the dearer, the sooner it goes)
export const rungOf = (cost = 0.5) => (cost >= 1 ? 5 : cost >= 0.6 ? 4 : cost >= 0.3 ? 3 : 1);

// ---------------------------------------------------------------- who gets it
const BASE_M = /\bapple\s*m[12]\b(?!\s*(pro|max|ultra))/i;
/** The highest rung this machine may have, and why. 0: the look is not built at all. */
export function mayLook({ asked = true, probe = null, quality = {}, choice = 'auto', pin = null, lite = false, noMirror = false } = {}) {
  if (!asked) return { max: 0, why: 'world' };
  if (quality.phone || probe?.phone || lite) return { max: 0, why: 'phone' };
  if (quality.backend === 'webgl2' || (probe && !probe.webgpu) || noMirror) return { max: 0, why: 'webgl2' };
  if (pin != null) return { max: TOP, why: 'pinned' };
  if (choice === 'off') return { max: 0, why: 'off' };
  if (probe?.cls === 'software') return { max: 0, why: 'software' };
  if (choice === 'on') return { max: probe?.cls === 'strong' ? TOP : 3, why: 'asked' };
  // (Low chosen by hand is the lightest the game has, and means it. ?gfx=low, a tester's, is the Low that Auto picks)
  if (quality.choice === 'low' && !quality.override) return { max: 0, why: 'low' };
  const name = `${probe?.gpu?.renderer || ''} ${probe?.gpu?.desc || ''} ${probe?.gpu?.device || ''}`;
  if (probe?.cls === 'strong') {
    // (why Auto held it at low: gfx-auto.js pick. A processor, a memory or cores too few are the machine's own; a loading
    // screen that ran rough may be only a busy minute: the trial says)
    if (/^(cpu-slow|memory|cores|slow-before)$/.test(quality.why || '')) return { max: 0, why: quality.why };
    return { max: TOP, why: quality.why === 'warmup-slow' ? 'try' : 'strong' };
  }
  if (BASE_M.test(name) && (probe.cores || 0) >= 8 && !(probe.mem && probe.mem < 8) && !(probe.cpuMs > 24)) return { max: 2, why: 'try' };
  return { max: 0, why: 'weak' };
}

// ---------------------------------------------------------------- the watch
export const WATCH = {
  late: 0.125,            // time lost, as a share of the goal: four frames in thirty-two missed
  hold: 1, grace: 1.5,    // s of it before a step goes; s after a cover lifts, or the game begins, before any of it counts
  heavy: 0.45, very: 0.9, // so much lost that two steps go at once, or three
  cool: 1.2,              // s between steps down: what the last one saved has to show
  stall: 2,               // s of frames over 250 ms, back to back: all of it off
  clean: 10, rest: 20,    // s with nothing late, and since the last change, before a step up is tried
  soon: 5,                // s of both after a start made in a busy minute (eager), two steps at a time, until one does not hold
  trial: 1.5,             // s it is run unseen
  spare: 0.7, room: 0.86, // a step up needs the processor under this share of the goal, and the card (where it can be timed) under that
  full: 0.95,             // the processor is what holds a late frame up, or has no room for a step that asks nothing more of it, over this share.
                          // (Its ms say less than they seem to: one with time to spare runs slow on purpose. An M5 that a chase takes
                          // 12 ms of at sixty a second does the same in 8 when it has to)
  again: [45, 120, 300, 720], // s before a rung that failed is tried again, longer each time, then not this visit. One that failed
                          // unseen moves one along this; one that failed on the picture, two: it had looked as if it would hold
};
/** The frame to keep, ms: sixty a second, or the screen's own where that is slower (a 50 Hz one). */
export const goalOf = (refresh = 16.7) => (refresh > 17.5 ? Math.min(refresh, 20.9) : 16.7);
const N = 32;
/**
 * The card's own clock, or null where it is not to be believed: it adds up a frame's passes one by one, and a card that draws them
 * side by side (Apple's do: 52 ms of passes in a frame that takes 9) says far more than the frame took. A frame that held its time
 * cannot have kept the card longer than that, nor one that did not for longer than it took itself (`took`, ms: the average of them and
 * not the middle one. A card that needs 21 shows two or three at 16.7 and then one at 33).
 */
export const believed = (ms, lag, goal = 16.7, took = Infinity) => (ms == null || ms > took * 1.1 || (ms > goal * 0.95 && lag < 0.06) ? null : ms);
/**
 * The watch with no page: frame(ms, work, { covered, calm }) -> null or what to do, { kind: 'down' | 'try' | 'up' | 'back', to, from, why }.
 * covered: nothing the player sees (a title, a fade, a mission being put together): not counted. calm: no chase, no scene.
 */
export function createGovernor({ max = TOP, rung = 0, goal = 16.7, watch = WATCH } = {}) {
  const lost = new Float32Array(N), raw = new Float32Array(N), work = new Float32Array(N), tmp = new Float32Array(N), fails = {}, again = {}, gpus = [];
  let n = 0, head = 0, sum = 0, t = 0, seen = 0, late = 0, clean = 0, changed = -1e9, stallS = 0, stallN = 0, tick = 0, even = false, w95 = 0, p50 = 0, p95 = 0, mode = 'play', base = rung, tried = 0, tryLost = 0, tryN = 0, downs = 0, eager = false, risen = false;
  const empty = () => { n = head = 0; sum = 0; late = 0; };
  const lag = () => (n ? sum / n : 0);
  const fail = (r, by) => { eager = false; if (!(r > 0)) return; fails[r] = (fails[r] || 0) + by; again[r] = fails[r] > watch.again.length ? Infinity : t + watch.again[fails[r] - 1]; };
  const go = (kind, to, why) => { const from = rung, was = +lag().toFixed(3); if (kind !== 'try') rung = to; changed = t; empty(); clean = 0; return { kind, to, from, why, lag: was, p50, p95, work: w95 }; };
  // (only the rung that failed is held against it: the ones passed over on the way down were never seen to. Nor is one lost in the
  // busy minute it began in: eager, until it has gone up once)
  const down = (to, why) => { to = Math.max(0, to); if (!eager || risen) fail(rung, 2); downs++; mode = 'play'; return go('down', to, why); };
  const sorted = (a, k) => { tmp.set(a); const v = tmp.subarray(0, n); v.sort(); return Math.round(v[Math.min(n - 1, Math.floor(n * k))] * 10) / 10; };
  const stop = (ok, why) => { mode = 'play'; const to = ok ? tried : base; if (ok) risen = true; if (!ok && why !== 'busy') fail(tried, 1); return go(ok ? 'up' : 'back', to, why); };
  function frame(ms, workMs = 0, { covered = false, calm = false, bar = false } = {}) {
    if (!(ms > 0)) return null;
    const dt = Math.min(ms, 2500) / 1000; t += dt;
    if (covered) { empty(); seen = 0; stallS = 0; stallN = 0; return mode === 'try' ? stop(false, 'busy') : null; }
    if (ms > 250) {
      // (one over 2.5 s is a tab coming back, or the menu: not the machine)
      if (ms > 2500) { stallS = 0; stallN = 0; return null; }
      stallS += dt; stallN++; clean = 0;
      if (mode === 'try') return stop(false, 'stalled');
      return rung > 0 && stallS >= watch.stall && stallN >= 3 ? (stallS = 0, stallN = 0, down(0, 'stalled')) : null;
    }
    stallS = 0; stallN = 0; seen += dt;
    // (a frame's lost time counts to two frames' worth: one hitch is not a slow machine)
    const l = Math.min(Math.max(ms - goal, 0), goal * 2) / goal; if (n === N) sum -= lost[head]; lost[head] = l; raw[head] = ms; work[head] = workMs > 0 ? workMs : 0; sum += l; head = (head + 1) % N; if (n < N) n++;
    if ((tick += dt) >= 0.25 && n >= 12) { tick = 0; sum = 0; for (let i = 0; i < n; i++) sum += lost[i]; p50 = sorted(raw, 0.5); p95 = sorted(raw, 0.95); w95 = sorted(work, 0.95); even = p95 <= 20.5 && p95 - sorted(raw, 0.05) < 1.2; }
    const L = lag();
    // (fifty a second, and steady: a 100 Hz screen's every second frame. Taking things away would not buy sixty there)
    const isLate = n >= 20 && L >= watch.late && !even;
    if (mode === 'try') {
      tryLost += l; tryN++; if (!calm || bar) return stop(false, 'busy');
      if (tryN * 1 >= 20 && tryLost / tryN > 0.2) return stop(false, 'late');
      if (t - changed < watch.trial) return null;
      const g = believed(gpus.length >= 3 ? [...gpus].sort((a, b) => a - b)[gpus.length >> 1] : null, tryLost / Math.max(1, tryN), goal, ((t - changed) * 1000) / Math.max(1, tryN));
      return stop(tryLost / Math.max(1, tryN) < 0.05 && w95 < goal * watch.full && !(g > goal * watch.room), g > goal * watch.room ? 'card' : w95 >= goal * watch.full ? 'cpu' : 'late');
    }
    if (seen < watch.grace) return null;
    late = isLate ? late + dt : Math.max(0, late - dt); clean = L > 0.045 ? 0 : clean + dt;
    if (rung > 0 && late >= watch.hold && t - changed >= watch.cool) {
      const cpu = w95 > goal * watch.full, k = L >= watch.very ? 3 : L >= watch.heavy ? 2 : 1;
      return down(cpu ? Math.min(rung - k, lighter(rung)) : rung - k, cpu ? 'cpu' : 'card');
    }
    const up = eager ? Math.min(max, rung + 2) : rung + 1;
    if (up > rung && up <= max && calm && !bar && clean >= (eager ? watch.soon : watch.clean) && t - changed >= (eager ? watch.soon : watch.rest) && t >= (again[up] || 0) && w95 < goal * (RUNGS[up].cpu > RUNGS[rung].cpu + 0.05 ? watch.spare : watch.full)) { mode = 'try'; base = rung; tried = up; tryLost = 0; tryN = 0; gpus.length = 0; return go('try', up, 'room'); }
    return null;
  }
  return {
    frame, gpu: (ms) => { if (ms > 0) { gpus.push(ms); if (gpus.length > 9) gpus.shift(); } },
    get rung() { return rung; }, get mode() { return mode; }, get lag() { return lag(); }, get p50() { return p50; }, get p95() { return p95; }, get work95() { return w95; }, get downs() { return downs; }, get late() { return late; }, get time() { return t; }, fails, again,
    set max(v) { max = v; }, get max() { return max; }, set eager(v) { eager = !!v; }, get eager() { return eager; },
    /** Put at a rung from outside (the start, the menu, a pinned one): the watch begins again there. */
    at(r) { rung = Math.max(0, Math.min(max, r)); mode = 'play'; changed = t; seen = 0; empty(); clean = 0; return rung; },
  };
}

// ---------------------------------------------------------------- where to begin
/**
 * The first rung, from what a frame took behind the title with the look off and with the top rung on, unseen:
 * { gpu, cpu, lag } each (ms, ms, share; gpu null where the card cannot be timed, or says what it cannot have done: believed()).
 * The frames say the most: all of it at once, on the sharpest canvas, with the story still coming in, is more than any chase
 * asks, so what lost a little time then begins on the plain canvas with every effect, and what lost much begins low. A machine
 * never seen before begins one lower than all that allows, and the watch is quick: a wrong guess is gone in two seconds.
 */
export function pickStart({ off, on, goal = 16.7, top = TOP, max = top, known = null } = {}) {
  max = Math.min(max, top); if (known != null) return Math.max(0, Math.min(max, known));
  // (the plain city does not hold here: none of it, and the next title asks again. Not where it then held better with all of it on:
  // that was something else the machine was doing)
  if (Math.min(off?.lag ?? 0, on?.lag ?? Infinity) > 0.5) return 0;
  const T = RUNGS[top], need = (r, k) => (off?.[k] == null || on?.[k] == null ? null : off[k] + Math.max(0, on[k] - off[k]) * (T[k] > 0 ? Math.min(1, RUNGS[r][k] / T[k]) : 1));
  const lost = Math.max(0, (on?.lag ?? 0) - (off?.lag ?? 0) / 2), held = lost <= 0.05 ? max : lost <= 0.28 ? 5 : lost <= 0.5 ? 3 : lost <= 0.8 ? 2 : 1; // (half of what it loses without the look is the load's, not the machine's)
  for (let r = max; r > 0; r--) {
    const g = need(r, 'gpu'), c = need(r, 'cpu');
    if (g != null && g > goal * 0.63) continue; if (c != null && c > goal * (off.cpu > goal * 0.8 ? 0.9 : 1.1)) continue; // (slow on purpose while it has time to spare: WATCH.full)
    return Math.max(1, Math.min(held, max > 1 ? r - 1 : r));
  }
  return 0;
}

// ---------------------------------------------------------------- the memory
export const KEY = 'mc.look.v2', DAYS = 14;
/** { choice, rung, known, why }: rung null when nothing is known of this machine at this size, or it is too long ago. */
export function readLook(storage, key = '', px = 0, now = Date.now()) {
  let s = null; try { s = JSON.parse(storage.getItem(KEY) || 'null'); } catch { /* blocked, or not ours */ }
  if (!s || typeof s !== 'object') s = {};
  const choice = ['auto', 'on', 'off'].includes(s.choice) ? s.choice : 'auto', fresh = s.key === key && now - (+s.at || 0) < DAYS * 864e5 && Number.isInteger(s.rung) && s.rung >= 0 && s.rung <= TOP;
  // (a window a third bigger than the one it was learned in: one rung lower, then as it goes)
  return { choice, rung: fresh ? (px > 1.3 * (+s.px || px) ? Math.max(0, s.rung - 1) : s.rung) : null, known: fresh, why: fresh ? s.why || null : null };
}
export function writeLook(storage, patch, now = Date.now()) {
  let s = {}; try { s = JSON.parse(storage.getItem(KEY) || '{}') || {}; } catch { /* blocked */ }
  try { storage.setItem(KEY, JSON.stringify({ ...s, ...patch, ...(patch.rung != null ? { at: now } : {}) })); } catch { /* private mode */ }
}

// ---------------------------------------------------------------- the page's side
const FOCUS = 2, DRESS = 4; // (the lowest rung whose scenes have a focus; whose walls have their awnings, street-dress.js)
const UNSEEN = 0.002; // (over the thousandth at which a pass and its branches wake: all of the price, none of the picture)
const IN = 1.2, OUT = 0.3; // s
const PARTS = [
  ['light', 'StreetLight', (r) => r.light, null], ['probe', 'StreetProbe', (r) => r.probe > 0, (r) => ({ per: r.probe })],
  ['mirror', 'StreetMirror', (r) => r.mirror > 0, (r, px) => ({ scale: r.mirror / px, every: r.every })],
  ['mist', 'StreetMist', (r) => r.mist > 0, (r, px) => ({ lights: r.mist, scale: r.fog / px })], ['blur', 'StreetBlur', (r) => r.blur > 0, null],
  ['rain', 'StreetRain', (r, i) => i >= 3, null], // (under that the weather's own rain falls, js/weather.js)
];
const Q = () => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(''); } };
export const pinOf = (q = Q()) => { const v = q.get('look'); return v != null && /^[0-7]$/.test(v) ? +v : null; };
const box = () => { try { return localStorage; } catch { return { getItem: () => null, setItem() {} }; } };
const sizeOf = () => { try { return Math.round(innerWidth * innerHeight); } catch { return 0; } };

// (a screen worked by a finger first, a tablet or a computer folded into one: the streets are not built there, street-mirror.js here())
const coarse = () => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } };
/** main.js, before the first material: how much of the look this machine may have, in a world that asks for it (index.html). */
export function askLook({ probe, quality }) {
  const q = Q(); return mayLook({ asked: !!window.NYC.streetMirrorWanted, probe, quality, choice: readLook(box(), probe?.key).choice, pin: pinOf(q), lite: !!window.mcLite || coarse(), noMirror: q.get('mirror') === '0' });
}

export function createLooks({ quality, probe = null, may = { max: TOP, why: 'strong' } } = {}) {
  const N$ = window.NYC, pin = pinOf(), mem = readLook(box(), probe?.key, sizeOf()), parts = new Map(), extra = [];
  const dprOf = () => Math.max(1, window.devicePixelRatio || 1), top = () => Math.min(may.max, topFor(dprOf()));
  const gov = createGovernor({ max: top(), rung: 0, goal: goalOf(probe?.frames?.refreshMs) });
  const S = { on: false, choice: mem.choice, why: may.why, state: 'wait', shown: 0, level: 0, sharp: 1, ask: null, W: null, streets: null, first: null, last: null, begun: false, start: null, busyS: 0, waitS: 0, dpr: dprOf(), proven: 0, gauge: null, gpuAt: 0, fell: /^(card|cpu|stalled)$/.test(mem.why || ''), log: [] };
  const note = (...a) => { S.log.push([Math.round(performance.now()), ...a]); if (S.log.length > 60) S.log.shift(); };
  // -------------------------------------------------- the parts: each module's own set(), its k held to what the rung allows
  // (streets.js and the rest go on asking for the night's whole strength every frame; what goes on is that times this)
  const out = (p) => Math.max(p.asked * p.level, p.unseen ? UNSEEN : 0);
  const send = (p, rest) => { const k = out(p); if (k === p.sent) { if (!rest) return undefined; delete rest.k; return p.set0(rest); } p.sent = k; return p.set0({ ...(rest || {}), k }); };
  function take(name, mod, on, knobs) { if (!mod?.set || parts.has(name)) return; const set0 = mod.set.bind(mod), p = { name, mod, set0, on, knobs, asked: 0, level: 0, want: 0, unseen: false, sent: null }; parts.set(name, p); mod.set = (o = {}) => { if (o.k == null) return set0(o); p.asked = Math.max(0, Math.min(1, +o.k || 0)); return send(p, { ...o }); }; }
  if (may.max > 0) for (const [name, mod, on, knobs] of PARTS) take(name, N$[mod], on, knobs);
  // (a scene's focus, street-blur.js: three passes over the picture while a shot is up. From the rung the road mirrors at)
  if (may.max > 0 && typeof N$.StreetBlur?.focus === 'function') { const focus0 = N$.StreetBlur.focus; N$.StreetBlur.focus = (m, o) => focus0(S.shown >= FOCUS || S.warming ? m : null, o); }
  function register(x) {
    if (!x || !x.name || typeof x.set !== 'function' || parts.has(x.name)) return false;
    const from = Number.isInteger(x.from) ? x.from : rungOf(x.cost); const p = { name: x.name, set0: (o) => { if (o.k != null) x.set(o.k); }, on: (r, i) => i >= from, knobs: null, asked: 1, level: 0, want: 0, unseen: false, sent: null, from, cost: x.cost ?? null };
    parts.set(x.name, p); extra.push(p); const i = gov.mode === 'try' ? gov.rung : S.shown; p.want = S.on && p.on(RUNGS[i], i) ? 1 : 0; p.level = p.want; send(p); return true;
  }
  // -------------------------------------------------- how sharp
  // (a world's grade asks for the screen's own density, cinegrade.js sharp: 2. Twice as many pixels each way took the whole of
  // an M5's frame, so with this look the canvas has the rung's, and the grade's wish is only the most it may have)
  function sharpen(r) { const k = Math.min(S.state === 'off' ? SHARPEST : RUNGS[r].sharp, S.ask || SHARPEST, dprOf()); S.sharp = k; try { N$.setSharp?.(k, { look: true, floor: r > 0 || S.state === 'wait' || S.state === 'trial' ? 1 : 0 }); } catch (e) { console.warn('[look] sharp', e); } return k; }
  // -------------------------------------------------- a rung put on the picture
  function apply(r, { quick = false, unseen = false } = {}) {
    const R = RUNGS[r], px = sharpen(r);
    for (const p of parts.values()) {
      const on = r > 0 && !!p.on(R, r); if (on && p.knobs) try { p.set0(p.knobs(R, px)); } catch (e) { console.warn('[look]', p.name, e); }
      if (unseen) { p.unseen = on; } else { p.unseen = false; p.want = on ? 1 : 0; if (quick) p.level = p.want; }
      send(p);
    }
    if (!unseen) { S.shown = r; S.on = r > 0; if (S.streets) S.streets.level = r > 0 ? 1 : 0; }
    quality.lookRung = S.shown;
  }
  function ease(dt) { for (const p of parts.values()) { if (p.level === p.want) continue; p.level = p.want > p.level ? Math.min(p.want, p.level + dt / IN) : Math.max(p.want, p.level - dt / OUT); send(p); } }
  // -------------------------------------------------- what is going on in the game
  let covered = true, calm = false, askAt = 0;
  function where() {
    const W = S.W, b = document.body.classList, R = W?.rampage?.state, f = document.querySelector('#wg .wg-fade'), late = N$.LateShaders?.pending || 0;
    const dark = f ? +getComputedStyle(f).opacity : 0, gate = b.contains('wg-gating');
    // (a crowd of new things being made for the picture, as a mission is put together, is a load's work and not a slow
    // machine's. Eight seconds of that are let go by, and earned back slowly: a street that is always loading is slow)
    S.busyS = Math.max(0, S.busyS + (late > 20 ? 0.2 : -0.05)); if (S.busyS > 9) S.busyS = 9;
    covered = !W || gate || !!W.paused || !!W.photo?.on || R === 'prep' || (late > 20 && S.busyS < 8) || dark > 0.5;
    calm = !covered && !W.cutscene && !b.contains('wg-cine') && !/^(prep|cutin|event|switch)$/.test(R || '') && !W.pursuit?.chase && !W.hwInSet?.();
    N$.LateShaders?.hurry?.(gate || dark > 0.9);
    // (what hangs on the walls, street-dress.js: awnings, pipes, cables, and their light. There once its own file is in)
    const D = W?.streets?.dress; if (D?.set && !parts.has('dress')) register({ name: 'dress', from: DRESS, set: (k) => D.set({ on: k > 0.5 }) });
    // (the window put on another screen, sharper or plainer)
    if (S.dpr !== dprOf()) { S.dpr = dprOf(); if (S.state === 'watch') { gov.max = top(); if (S.shown > gov.max) { gov.at(gov.max); apply(gov.max); } else sharpen(S.shown); } }
  }
  // -------------------------------------------------- the card's own clock, where the browser has one (a trial's, never all the time)
  const app = () => window.__NYC_APP;
  function clock(on) { const B = app()?.renderer?.backend; if (!B) return false; if (on) { let can = false; try { can = !!(B.hasFeature ? B.hasFeature('timestamp-query') : B.device?.features?.has('timestamp-query')); } catch { /* none */ } if (!can) return false; if (!B.trackTimestamp) { B.trackTimestamp = true; S.clock = true; } return true; } if (S.clock) { B.trackTimestamp = false; S.clock = false; } return true; }
  function readClock(to) { const R = app()?.renderer; if (!R?.backend?.trackTimestamp || S.reading) return; S.reading = true; R.resolveTimestampsAsync('render').then((ms) => { if (Number.isFinite(ms) && ms > 0) to(ms); }).catch(() => {}).finally(() => { S.reading = false; }); }
  // some frames looked at: -> { gpu, cpu, lag, n } (their first few thrown away: the change itself)
  const gauge = (frames, skip = 10) => new Promise((res) => { S.gauge = { left: frames, skip, ms: [], work: [], gpu: [], res }; });
  const mid = (v) => (v.length ? [...v].sort((a, b) => a - b)[v.length >> 1] : null);
  function feed(ms, work) {
    const g = S.gauge; if (!g) return; if (g.skip > 0) { g.skip--; return; } if (ms < 250) { g.ms.push(ms); g.work.push(work); } if (g.ms.length % 3 === 0) readClock((v) => g.gpu.push(v));
    // (the worst sixth of them left out: the story is still coming in behind the title)
    if (--g.left <= 0) { S.gauge = null; const G = goalOf(probe?.frames?.refreshMs), v = g.ms.sort((a, b) => a - b).slice(0, Math.ceil(g.ms.length * 0.84)); const lag = +(v.reduce((s, x) => s + Math.min(Math.max(x - G, 0), 2 * G) / G, 0) / Math.max(1, v.length)).toFixed(3); g.res({ gpu: believed(g.gpu.length >= 3 ? mid(g.gpu) : null, lag, G, g.ms.reduce((q, x) => q + Math.min(x, 3 * G), 0) / Math.max(1, g.ms.length)), cpu: mid(g.work), lag, n: g.ms.length }); }
  }
  // the start: the rung it held last time; a machine not seen before is tried, off and then with all of it on, unseen
  async function begin() {
    if (S.begun) return; S.begun = true;
    // (not before the city is up: main.js runs every pass once behind its loading screen, warm())
    while (S.warming || !app()?.ready) await new Promise((r) => setTimeout(r, 50));
    // (the signs, storyrun/neon.js, are hidden until he comes by one: theirs made now, or the first of a chase stayed dark a moment)
    if (N$.LateShaders?.live) { const signs = app().scene?.children.filter((o) => /^neon-/.test(o.name)) || []; if (signs.length) app().warm?.(signs, { hold: false })?.catch?.(() => {}); }
    if (pin != null) { S.state = 'pinned'; gov.max = TOP; gov.at(pin); apply(pin, { quick: true }); return; }
    if (!(may.max > 0) || S.choice === 'off') { S.state = 'off'; apply(0, { quick: true }); return; }
    const M = top(); gov.max = M;
    if (mem.rung > 0) { S.state = 'watch'; S.first = Math.min(mem.rung, M); gov.at(S.first); apply(S.first); note('known', S.first); return; }
    // (one that had to take all of it off last time is tried again, and begins with the lamps' light at most)
    S.state = 'trial'; apply(0, { quick: true });
    try {
      for (let i = 0; i < 200 && (N$.LateShaders?.pending || 0) > 0; i++) await new Promise((r) => setTimeout(r, 50));
      const timed = clock(true), off = await gauge(30); apply(M, { unseen: true }); const on = await gauge(40, 14); clock(false);
      S.start = { off, on, timed }; S.first = pickStart({ off, on, goal: goalOf(probe?.frames?.refreshMs), top: M, max: mem.rung === 0 ? 1 : M });
    } catch (e) { console.warn('[look] trial', e); clock(false); S.first = Math.min(2, M); }
    // (turned off in the menu while it ran: off it stays, and what it found is where Auto comes back)
    if (S.choice === 'off') { S.back = S.first; apply(0, { quick: true }); return; }
    // (a trial that gave none of it is not kept: it may have been a busy minute, and the next title asks again)
    // (nor is it taken for the machine's own: where the plain city was losing frames too, the steps come back quickly once it is quiet)
    S.state = 'watch'; gov.at(S.first); gov.eager = mem.rung !== 0 && S.start?.off?.lag > 0.06; apply(S.first); if (S.first > 0) remember(S.first, 'trial'); note('trial', S.first, S.start);
    console.info('[look] begins at', S.first, JSON.stringify(S.start));
  }
  const remember = (rung, why) => { if (pin == null) writeLook(box(), { rung, why, key: probe?.key || '', px: sizeOf() }); };
  // (one word for the owner's report, once it has settled: the steps themselves would use up its five events)
  let tellT = 0, tellFrom = null; const tell = (from, to, why) => { if (tellFrom === null) tellFrom = from; clearTimeout(tellT); tellT = setTimeout(() => { const a = tellFrom; tellFrom = null; if (a !== to) try { window.mcPerf?.event(to < a ? 'downgrade' : 'upgrade', { what: 'look', from: a, to, why: 'look-' + why, p50: gov.p50, p95: gov.p95, at: Math.round(gov.time) }); } catch { /* never in the way */ } }, 8000); };
  // -------------------------------------------------- every frame of play, from the city's own loop (js/gfx-auto.js adapt)
  function frame(rawDt, active = true, work = 0) {
    const dt = Math.min(0.1, Math.max(0, rawDt)); if (active) ease(dt); askAt += dt; if (askAt >= 0.2) { askAt = 0; try { where(); } catch { /* the page is going */ } }
    if (!active) return S.shown > 0; const ms = rawDt * 1000; if (S.gauge) feed(ms, work);
    // (nothing judged before it has begun, by either watch: the story is still coming in. Not for longer than half a minute)
    if (S.state === 'wait') { S.waitS += dt; return S.waitS < 30; }
    if (S.state !== 'watch') return S.state === 'trial' || S.state === 'pinned';
    N$.LateShaders?.room?.(work);
    // (by day, on a plain screen, nothing of it is on the picture: the old watch has the frame, and its resolution steps. One
    // it has taken says there is no room for more tonight: the look waits until it is back)
    const low = (quality.scale ?? 1) < 1, live = gov.mode === 'try' || S.sharp > 1 || [...parts.values()].some((p) => p.sent > 0.001 && p.from === undefined);
    if (!live && S.shown > 0) { if (low) { gov.at(0); apply(0); note('low', quality.scale); } return false; }
    const act = gov.frame(ms, work, { covered, calm, bar: low });
    if (gov.mode === 'try' && performance.now() - S.gpuAt > 150) { S.gpuAt = performance.now(); readClock((v) => gov.gpu(v)); }
    if (!calm && !covered && S.shown > 0) { S.proven += dt; if (S.proven > 25) { S.proven = -1e9; remember(S.shown, 'held'); } }
    if (act) { note(act.kind, act.from, act.to, act.why, act.lag); S.last = act;
      if (act.kind === 'try') { clock(true); apply(act.to, { unseen: true }); }
      else { clock(false); apply(act.to); S.proven = 0; if (act.kind === 'down') { S.fell = true; if (!gov.eager) remember(act.to, act.why); tell(act.from, act.to, act.why); console.info('[look]', act.from, '->', act.to, act.why, act.p50, act.p95); } else if (act.kind === 'up') tell(act.from, act.to, 'room'); } }
    quality.work95 = gov.work95 || quality.work95; return S.shown > 0;
  }
  const built = () => may.max > 0 && !!N$.StreetMirror?.wanted?.();
  // the player's word (the pause menu): taken at once where the city was built for it, else by the next load. A machine Auto
  // gives them to can turn them off; one it does not can ask for them all the same, and the watch is as strict with it
  const given = () => may.max > 0 && may.why !== 'asked', never = /^(webgl2|software|phone)$/.test(may.why), choices = () => (never ? ['auto'] : given() || may.why === 'off' ? ['auto', 'off'] : ['auto', 'on']);
  function choose(c) {
    S.choice = choices().includes(c) || (c === 'on' && !never) ? c : 'auto'; writeLook(box(), { choice: S.choice });
    if (pin != null || !built()) return S.choice; const quick = !!S.W?.paused;
    if (S.choice === 'off') { if (S.state !== 'off') S.back = S.shown; S.state = 'off'; gov.at(0); apply(0, { quick }); }
    else if (S.state === 'off') { S.state = 'watch'; gov.max = top(); const r = Math.max(1, Math.min(gov.max, S.back ?? mem.rung ?? 2)); gov.at(r); apply(r, { quick }); }
    return S.choice;
  }
  // (what is on the picture at a rung, in the player's words: only what this build has)
  const has = (r) => { const R = RUNGS[r], on = (n) => parts.has(n) && parts.get(n).on(R, r), px = Math.min(R.sharp, S.ask || SHARPEST, dprOf()); return [on('mirror') ? (R.mirror < 0.5 ? 'simpler wet reflections' : 'wet reflections') : 'street light', on('mist') && (R.mist < 20 ? 'a little mist' : 'light in the mist'), on('blur') && 'motion blur', px > 1 && (px < 1.4 ? 'a sharper picture' : 'the sharpest picture')].filter(Boolean).join(', '); };
  // the pause menu's words, plain: { choice, next (the choice after it), label, now, how }
  const WHY = { phone: 'phones do without them', webgl2: 'this browser cannot draw them', software: 'this browser draws without the graphics card', weak: 'they want a stronger graphics card', low: 'Low is chosen, the lightest there is', memory: 'they want more memory', cores: 'they want a faster processor', 'cpu-slow': 'they want a faster processor', 'slow-before': 'the game has run slow here' };
  function say() {
    const c = never || (S.choice === 'on' && given()) ? 'auto' : S.choice, b = built(), r = S.shown, all = r >= top(), L = choices(), next = L[(Math.max(0, L.indexOf(c)) + 1) % L.length];
    const load = !b && (c === 'on' || (c === 'auto' && may.why === 'off'));
    const now = load ? 'On from the next time the game loads' : c === 'off' ? 'Off' : !b ? `Off here: ${WHY[may.why] || 'not on this computer'}` : S.state === 'trial' || S.state === 'wait' ? 'Seeing what this computer can draw' : r > 0 ? `On now: ${has(r)}` : 'Off for now: the game was running slow';
    const how = pin != null ? `Held at step ${pin} of ${TOP}, for testing.` : load ? '' : c === 'off' ? 'The streets as they were: no reflections, no light in the mist.' : !b ? (c === 'auto' && L.includes('on') ? 'Choose On to try them anyway. If the game runs slow they come off by themselves.' : '') : S.state !== 'watch' ? '' : all ? 'Auto has all of it on. If the game starts to run slow it takes some away, a little at a time.' : S.fell ? 'Auto took some of it away to keep the game smooth. It tries again when the street is quiet.' : 'Auto adds more when the game runs easily, and takes it away if it does not.';
    return { choice: c, next, label: `Night streets: ${{ auto: 'Auto', on: 'On', off: 'Off' }[c]}`, now, how, live: b, rung: r, top: top() };
  }
  // (Reset Auto: this machine is tried again behind the next title)
  const forget = () => { writeLook(box(), { rung: null, why: null, at: 0 }); S.fell = false; };
  // (the lens draws its speed only where it moves and its focus only in a scene: each drawn once here, so that neither is built
  // as he first pulls away, or as the first scene opens)
  function lens() {
    const B = N$.StreetBlur, A = app(), cam = A?.postFX?.scenePass?.camera; if (!cam || typeof B?.render !== 'function' || !B.wanted?.()) return;
    const e = cam.matrixWorld.elements, x = e[12]; try { B.focus?.(null); B.render(A.renderer, A); e[12] = x + 0.05; B.render(A.renderer, A); e[12] = x; B.focus?.(3); B.render(A.renderer, A); } catch (err) { console.warn('[look] lens', err); } finally { e[12] = x; B.focus?.(null); B.cut?.(); }
  }
  const looks = { may, RUNGS, frame, register, choose, say, forget, get fell() { return S.fell; }, get rung() { return S.shown; }, get state() { return S.state; }, get covered() { return covered; }, get calm() { return calm; }, get log() { return S.log; },
    /** One rung held from here on, the watch off, as ?look= does (pictures, measuring); null: let go. */
    hold(r) { if (r == null) { S.state = 'watch'; gov.at(S.shown); return S.shown; } S.state = 'pinned'; gov.max = TOP; gov.at(r); apply(gov.rung, { quick: true }); return S.shown; },
    /** What the grade would like the canvas to be (cinegrade.js, through main.js setSharp). */
    wish(k) { S.ask = Math.max(1, +k || 1); sharpen(S.shown); return S.sharp; },
    /** The story's streets: `streets` has the level of the whole. Begun here, behind its title. */
    play(W, streets) { S.W = W; S.streets = streets; streets.level = 0; begin().catch((e) => console.warn('[look]', e)); return looks; },
    /** Behind the loading screen: every pass once, all of it, unseen (main.js warms what they draw). */
    warm(on) { S.warming = !!on; if (!on) { apply(0, { quick: true }); return; } for (const n of ['mist', 'rain', 'blur']) try { parts.get(n)?.mod.warm?.(app()); } catch (e) { console.warn('[look] warm', n, e); } apply(pin ?? top(), { unseen: true }); lens(); },
    stats: () => ({ rung: S.shown, state: S.state, choice: S.choice, may, top: top(), first: S.first, start: S.start, sharp: S.sharp, covered, calm, lag: +gov.lag.toFixed(3), p50: gov.p50, p95: gov.p95, work95: gov.work95, fails: { ...gov.fails }, parts: Object.fromEntries([...parts].map(([k, p]) => [k, +(p.sent ?? 0).toFixed(3)])) }) };
  for (const x of N$.lookSteps || []) register(x); N$.lookSteps = { push: (...x) => x.forEach(register) };
  return looks;
}
