// wagmi/storyrun/looks.js: the night streets as a ladder of small steps on top of the low tier, and the watch that takes
// them away before the resolution or the tier is touched (js/gfx-auto.js). Machines are made up here: one that copes, one
// that cannot, one on the edge, a stall, screens of 60, 100, 120 and 144 Hz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { RUNGS, TOP, WATCH, KEY, mayLook, createLooks, createGovernor, pickStart, believed, readLook, writeLook, goalOf, topFor, rungOf, lighter } from '../wagmi/storyrun/looks.js';

const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// a machine: what a frame costs it at each rung (ms, the dearer of the card and the processor), on a screen of `hz`: a frame is
// shown at the next refresh after it is done
function machine({ base = 6, per = 1, cpu = 5, cpuPer = 0.4, hz = 60, rough = () => 0 } = {}) {
  const tick = 1000 / hz; let i = 0;
  return (rung) => { const g = base + per * rung + rough(i, rung), c = cpu + cpuPer * rung; i++; return { ms: Math.max(1, Math.ceil(Math.max(g, c) / tick - 0.01)) * tick, work: c }; };
}
// play for `secs`; `show`: the rung on the picture, as looks.js puts it there (a step being tried is run at its full price)
function play(G, M, secs, { calm = false, covered = false, on = null } = {}) {
  const out = []; let t = 0; while (t < secs) { const f = M(G.trying ?? G.rung); t += f.ms / 1000; const a = G.frame(f.ms, f.work, { calm, covered }); if (a) { G.trying = a.kind === 'try' ? a.to : null; out.push({ at: +t.toFixed(2), ...a }); on?.(a, t); } } return out;
}
const at = (r, o = {}) => { const G = createGovernor({ max: TOP, rung: r, ...o }); G.trying = null; return G; };

test('a machine that copes keeps every step, chase or no chase, and nothing is ever tried at the top', () => {
  const G = at(TOP), acts = play(G, machine({ base: 5, per: 1 }), 600, { calm: true });
  assert.deepEqual(acts, []); assert.equal(G.rung, TOP);
});

test('a machine that cannot (30 a second with all of it on) has none of it left within five seconds of play', () => {
  const G = at(TOP), acts = play(G, machine({ base: 18, per: 2 }), 8);
  assert.ok(acts.every((a) => a.kind === 'down')); assert.equal(G.rung, 0);
  assert.ok(acts[0].at < WATCH.grace + WATCH.hold + 0.6, `the first step at ${acts[0].at} s`); assert.ok(acts.at(-1).at < 8, `gone at ${acts.at(-1).at} s`);
});

test('44 a second, a third of the frames missed under a median of 16.7 ms, is seen for what it is', () => {
  // (the old watch read the median, and did nothing: one frame in three takes two refreshes)
  const G = at(5); let i = 0; const acts = play(G, () => ({ ms: i++ % 3 === 0 ? 100 / 3 : 50 / 3, work: 6 }), 3.2);
  assert.equal(acts[0]?.kind, 'down'); assert.ok(acts[0].at <= 3, `${acts[0].at} s`); assert.equal(acts[0].p50, 16.7);
  assert.equal(acts[0].to, 4, 'one step for a little lost, not all of it');
});

test('it stops as soon as the frames hold: one step at a time, no further than it must', () => {
  // (60 a second fits at rung 4 and under)
  const M = machine({ base: 9, per: 1.8 }), G = at(TOP), acts = play(G, M, 60);
  assert.equal(G.rung, 4); assert.ok(acts.every((a) => a.kind === 'down')); assert.ok(acts.length <= 3);
});

test('a machine on the edge: the step it cannot hold comes back twice in a visit, later each time, then not at all', () => {
  // (rung 5 holds on a quiet street and not in a chase; a minute of each by turns for an hour)
  let chase = false, t0 = 0; const M = machine({ base: 9, per: 1.3, rough: () => (chase ? 2.6 : 0) }), G = at(5, { max: 5 }), fives = [0];
  for (let k = 0; k < 60; k++) { chase = k % 2 === 1; for (const a of play(G, M, 60, { calm: !chase })) { if (a.kind === 'down') assert.ok(chase); if (a.kind === 'up' && a.to === 5) fives.push(t0 + a.at); } t0 += 60; }
  assert.equal(fives.length, 3, `rung 5 shown at ${fives}`); assert.ok(fives[1] >= 120 && fives[2] - fives[1] >= 720); assert.ok(t0 - fives[2] > 1200, 'and left alone after that');
  assert.equal(G.rung, 4, 'it ends on the one that holds');
});

test('a step up: only when it is quiet, after ten clean seconds, unseen first, and one at a time', () => {
  const G = at(2), M = machine({ base: 5, per: 1 });
  assert.deepEqual(play(G, M, 120), [], 'never in a chase or a scene');
  const acts = play(G, M, 60, { calm: true }); assert.deepEqual(acts.slice(0, 2).map((a) => [a.kind, a.to]), [['try', 3], ['up', 3]]);
  assert.ok(acts[1].at - acts[0].at >= WATCH.trial - 0.05); const ups = acts.filter((a) => a.kind === 'up');
  for (let i = 1; i < ups.length; i++) { assert.equal(ups[i].to, ups[i - 1].to + 1); assert.ok(ups[i].at - ups[i - 1].at >= WATCH.rest); }
});

test('after a start made in a busy minute the steps come back two at a time, until one does not hold', () => {
  const G = at(0); G.eager = true; const acts = play(G, machine({ base: 5, per: 1 }), 40, { calm: true }), ups = acts.filter((a) => a.kind === 'up').map((a) => a.to);
  assert.deepEqual(ups, [2, 4, 6, 7]); assert.ok(acts.at(-1).at < 32, `all of it at ${acts.at(-1).at} s`);
  // (rung 4 is one too many: tried once, never shown, and from then on as any other machine)
  const H = at(0); H.eager = true; const b = play(H, machine({ base: 5, per: 1, rough: (i, r) => (r > 3 ? 12 : 0) }), 60, { calm: true });
  assert.deepEqual(b.slice(0, 4).map((a) => [a.kind, a.to]), [['try', 2], ['up', 2], ['try', 4], ['back', 2]]); assert.equal(H.eager, false); assert.equal(H.rung, 3);
  const K = at(0); K.eager = true; assert.deepEqual(play(K, machine({ base: 5, per: 1 }), 60), [], 'never in a chase');
});

test('busy for the first ten seconds of play: what was lost then is not held against any step, and all of it is back inside a minute', () => {
  let busy = true, t = 0; const G = at(5); G.eager = true; const M = machine({ base: 5, per: 1, rough: () => (busy ? 22 : 0) });
  for (const [secs, b] of [[10, true], [60, false]]) { busy = b; for (const a of play(G, M, secs, { calm: true })) if (a.kind === 'up' && a.to === TOP) t = secs === 10 ? a.at : 10 + a.at; } assert.equal(G.rung, TOP); assert.ok(t > 0 && t < 50, `all of it at ${t} s`);
  // (one that is slow for good: tried once more at most, then as any other)
  const H = at(4); H.eager = true; const s = play(H, machine({ base: 14, per: 1.6 }), 120, { calm: true }); assert.ok(H.rung <= 1); assert.ok(s.filter((a) => a.kind === 'try').length <= 4, JSON.stringify(s.map((a) => [a.kind, a.to])));
});

test('a step up that does not hold is never shown, and is left alone for longer each time', () => {
  // (rung 4 is one too many)
  const G = at(3), M = machine({ base: 5, per: 1, rough: (i, r) => (r > 3 ? 12 : 0) }), acts = play(G, M, 3600, { calm: true });
  assert.ok(acts.every((a) => a.kind === 'try' || a.kind === 'back')); assert.equal(G.rung, 3);
  const tries = acts.filter((a) => a.kind === 'try').map((a) => a.at); assert.equal(tries.length, WATCH.again.length + 1, 'then not at all');
  for (let i = 1; i < tries.length; i++) assert.ok(tries[i] - tries[i - 1] >= WATCH.again[i - 1]);
});

test('a chase that begins while a step is being tried: put back, and not held against it', () => {
  const G = at(2), M = machine({ base: 5, per: 1 }); let chase = false;
  const acts = play(G, M, 30, { calm: true, on: (a) => { if (a.kind === 'try') chase = true; } }); assert.ok(chase && acts.length);
  const H = at(2); let tried = false; for (let i = 0; i < 4000 && !tried; i++) tried = H.frame(16.7, 5, { calm: true })?.kind === 'try';
  assert.equal(H.mode, 'try'); const a = H.frame(16.7, 5, { calm: false }); assert.deepEqual([a.kind, a.to, a.why], ['back', 2, 'busy']); assert.deepEqual(H.fails, {});
});

test('the card timed while a step is tried: one that fits the refresh by a hair is not taken', () => {
  for (const [gpu, kind] of [[9, 'up'], [15.6, 'back']]) {
    const G = at(2); let a = null; for (let i = 0; i < 4000 && a?.kind !== kind; i++) { a = G.frame(16.7, 5, { calm: true }) || a; if (G.mode === 'try') G.gpu(gpu); if (a && a.kind !== 'try') break; }
    assert.equal(a.kind, kind, `${gpu} ms`);
  }
});

test('one long frame, or a few, is a hitch and takes nothing away; nor does a load under a cover', () => {
  const G = at(5); let i = 0; const M = () => ({ ms: ++i % 300 === 0 ? 180 : 16.7, work: 6 });
  assert.deepEqual(play(G, M, 120), []);
  // (a 13 s freeze, then a few more: one frame each, the tab's or a compile's)
  assert.equal(G.frame(13800), null); assert.equal(G.frame(900), null); assert.equal(play(G, machine(), 10).length, 0);
  assert.deepEqual(play(G, () => ({ ms: 400, work: 300 }), 30, { covered: true }), [], 'a mission being put together behind its fade');
  assert.deepEqual(play(G, () => ({ ms: 50, work: 40 }), 30, { covered: true }), []); assert.equal(G.rung, 5);
});

test('two seconds of stalls back to back: all of it off at once', () => {
  const G = at(TOP); play(G, machine(), 5); const acts = play(G, () => ({ ms: 300, work: 250 }), 3);
  assert.deepEqual(acts.map((a) => [a.kind, a.to, a.why]), [['down', 0, 'stalled']]);
});

test('a processor that holds the frame up: straight to the rung that asks less of it', () => {
  const G = at(6), acts = play(G, machine({ base: 4, per: 0.5, cpu: 12, cpuPer: 1 }), 4);
  assert.equal(acts[0].why, 'cpu'); assert.equal(acts[0].to, lighter(6)); assert.equal(lighter(6), 2);
  for (let r = 1; r < RUNGS.length; r++) assert.ok(RUNGS[lighter(r)].cpu < RUNGS[r].cpu, `rung ${r}`);
});

test('a 120 Hz screen: sixty steady is enough, and a hundred and twenty is not guarded', () => {
  // (12 ms a frame: every second refresh, 60 a second)
  const G = at(5, { goal: goalOf(8.3) }); assert.equal(goalOf(8.3), 16.7); assert.deepEqual(play(G, machine({ base: 12, per: 0, hz: 120 }), 120), []);
  // (17.5 ms: every third, 40 a second)
  const H = at(5, { goal: goalOf(8.3) }), acts = play(H, machine({ base: 12.5, per: 1, hz: 120 }), 20); assert.ok(acts.length && H.rung < 5 && H.rung >= 3, `rung ${H.rung}`);
  // (from 120 a second to 60 for the next step: taken)
  const U = at(3, { goal: 16.7 }); assert.ok(play(U, machine({ base: 4, per: 1.2, hz: 120 }), 60, { calm: true }).some((a) => a.kind === 'up' && a.to === 4));
});

test('other screens: 50 and 100 Hz at a steady fifty are left alone, 144 Hz at 48 is not', () => {
  const G = at(4, { goal: goalOf(20) }); assert.equal(goalOf(20), 20); assert.deepEqual(play(G, machine({ base: 10, per: 1, hz: 50 }), 60), []);
  const H = at(4); assert.deepEqual(play(H, machine({ base: 12, per: 1, hz: 100 }), 60), []);
  const I = at(4); play(I, machine({ base: 12, per: 1, hz: 144 }), 60); assert.ok(I.rung < 4);
});

test('the start: behind the title, off and then all of it on; one lower than the first visit could take', () => {
  const fast = { off: { gpu: 3, cpu: 3.5, lag: 0 }, on: { gpu: 9, cpu: 6, lag: 0 } }; assert.equal(pickStart(fast), TOP - 1);
  const mid = { off: { gpu: 6, cpu: 4, lag: 0 }, on: { gpu: 17, cpu: 8, lag: 0.4 } }, m = pickStart(mid); assert.ok(m >= 2 && m <= 4, `${m}`);
  assert.equal(pickStart({ off: { gpu: 13, cpu: 5, lag: 0.1 }, on: { gpu: 30, cpu: 9, lag: 1 } }), 0, 'the plain city fills the frame: none of it');
  assert.equal(pickStart({ off: { gpu: 4, cpu: 15, lag: 0.1 }, on: { gpu: 6, cpu: 21, lag: 0.6 } }), 0, 'nor with the processor full'); assert.equal(pickStart({ off: { gpu: 4, cpu: 11, lag: 0 }, on: { gpu: 6, cpu: 17, lag: 0.3 } }), 3, 'and half of it with it nearly so');
  assert.equal(pickStart({ ...fast, max: 2 }), 1, 'a ceiling');
  // (no clock on the card: only whether the frames held)
  assert.equal(pickStart({ off: { gpu: null, cpu: 4, lag: 0 }, on: { gpu: null, cpu: 7, lag: 0 } }), TOP - 1); assert.equal(pickStart({ off: { gpu: null, cpu: 4, lag: 0 }, on: { gpu: null, cpu: 7, lag: 0.2 } }), 5, 'every effect, on the plain canvas'); assert.ok(pickStart({ off: { gpu: null, cpu: 4, lag: 0 }, on: { gpu: null, cpu: 7, lag: 0.9 } }) <= 1);
  // (an M5 as it was read, 16 Dec: its processor idling along at sixty a second, its clock adding up passes drawn side by side)
  assert.equal(pickStart({ off: { gpu: null, cpu: 7.8, lag: 0 }, on: { gpu: 111.7, cpu: 13.4, lag: 0.175 } }), 5);
  // (the same M5 with the Mac busy at something else, 16 Dec: the plain city lost as much, so it says nothing of the look)
  assert.equal(believed(33.6, 0.27, 16.7, 21.2), null); assert.equal(believed(21, 0.26, 16.7, 21), 21, 'a card that says 21 and shows 16.7, 16.7, 33.3 is telling the truth'); assert.equal(believed(33.1, 1, 16.7, 33.3), 33.1, 'a card that does take the whole frame');
  assert.equal(pickStart({ off: { gpu: null, cpu: 7, lag: 0.268 }, on: { gpu: null, cpu: 9.5, lag: 0.271 } }), 5); assert.equal(pickStart({ off: { gpu: null, cpu: 11.7, lag: 0.575 }, on: { gpu: null, cpu: 11.6, lag: 0.205 } }), TOP - 1);
  assert.equal(pickStart({ off: { gpu: null, cpu: 11.7, lag: 0.575 }, on: { gpu: null, cpu: 11.6, lag: 0.7 } }), 0);
  assert.equal(pickStart({ known: 4 }), 4, 'a machine known already'); assert.equal(pickStart({ known: 7, top: 5 }), 5);
});

test('who gets it: strong cards, the plain M1 and M2 up to a low rung; and nobody else', () => {
  const q = { backend: 'webgpu', choice: 'auto', why: 'measuring' }, p = (o = {}) => ({ webgpu: true, cls: 'strong', cores: 10, mem: 8, cpuMs: 5, gpu: { renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M5, Unspecified Version)' }, ...o });
  const m1 = p({ cls: 'weak', cores: 8, gpu: { renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)' } }), may = (o) => mayLook({ asked: true, probe: p(), quality: q, ...o }).max;
  assert.equal(may({}), TOP); assert.equal(may({ asked: false }), 0, 'another world'); assert.equal(may({ choice: 'off' }), 0);
  assert.equal(may({ probe: m1, quality: { ...q, why: 'weak' } }), 2); assert.equal(may({ probe: p({ ...m1, cores: 4 }), quality: { ...q, why: 'weak' } }), 0);
  assert.equal(may({ probe: p({ cls: 'weak', gpu: { renderer: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)' } }), quality: { ...q, why: 'weak' } }), 0);
  assert.equal(may({ probe: p({ webgpu: false }) }), 0); assert.equal(may({ quality: { ...q, backend: 'webgl2' } }), 0); assert.equal(may({ quality: { ...q, phone: true } }), 0); assert.equal(may({ probe: p({ phone: true }) }), 0); assert.equal(may({ lite: true }), 0);
  for (const why of ['cpu-slow', 'memory', 'cores', 'slow-before']) assert.equal(may({ quality: { ...q, why } }), 0, why);
  assert.equal(may({ quality: { ...q, choice: 'low' } }), 0, 'Low by hand means it'); assert.equal(may({ quality: { ...q, choice: 'high', override: null } }), TOP); assert.equal(may({ probe: p({ cls: 'weak', gpu: {} }), choice: 'on', quality: { ...q, why: 'weak' } }), 3);
});

test('the memory: this machine, this window, two weeks', () => {
  const m = new Map(), box = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, now = 1e12;
  assert.deepEqual(readLook(box, 'a', 1e6, now), { choice: 'auto', rung: null, known: false, why: null });
  writeLook(box, { rung: 5, key: 'a', px: 1e6 }, now); assert.equal(readLook(box, 'a', 1e6, now + 864e5).rung, 5); assert.equal(readLook(box, 'b', 1e6, now).rung, null, 'another machine'); assert.equal(readLook(box, 'a', 1e6, now + 15 * 864e5).rung, null, 'too long ago');
  assert.equal(readLook(box, 'a', 2e6, now).rung, 4, 'a bigger window: one lower'); writeLook(box, { choice: 'off' }, now); assert.equal(readLook(box, 'a', 1e6, now).choice, 'off'); assert.equal(readLook(box, 'a', 1e6, now).rung, 5, 'what it learned is kept');
  m.set(KEY, '{{'); assert.equal(readLook(box, 'a').rung, null); assert.equal(readLook({ getItem() { throw new Error('blocked'); } }, 'a').choice, 'auto');
});

test('the ladder: each rung costs more than the one under it, and nothing in one builds a shader', () => {
  for (let r = 1; r < RUNGS.length; r++) { assert.ok(RUNGS[r].gpu > RUNGS[r - 1].gpu && RUNGS[r].cpu >= RUNGS[r - 1].cpu, `rung ${r}`); for (const k of ['sharp', 'mirror', 'mist', 'blur', 'light', 'probe']) assert.ok(RUNGS[r][k] >= RUNGS[r - 1][k], `${r} ${k}`); }
  assert.ok(Object.values(RUNGS[0]).filter((v) => typeof v === 'number').reduce((s, v) => s + v, 0) <= 2.25 && RUNGS[0].sharp === 1);
  assert.equal(topFor(1), 5); assert.equal(topFor(1.25), 6); assert.equal(topFor(2), TOP); assert.ok(RUNGS[TOP].sharp <= 1.5, 'never the 2x that filled the frame by itself');
  assert.ok(rungOf(1.5) > rungOf(0.7) && rungOf(0.7) > rungOf(0.1) && rungOf(0.1) >= 1);
  // (what a step moves: uniforms, sizes, passes. Never a material's version, a shadow's flag, another pipeline)
  const s = src('wagmi/storyrun/looks.js'); assert.doesNotMatch(s.replace(/\/\/[^\n]*/g, ''), /needsUpdate|castShadow|RenderPipeline|applyQuality|\.samples/);
});

// ---------------------------------------------------------------- the page's side: modules, a page and a store made up here
function page({ search = '', dpr = 1, mem = null, cls = null } = {}) {
  const sent = {}, last = (n) => sent[n]?.reduce((s, o) => ({ ...s, ...o }), {}) || {}, mod = (n) => ({ wanted: () => true, set: (o = {}) => { (sent[n] ||= []).push({ ...o }); return n; } }), store = new Map(mem ? [[KEY, JSON.stringify(mem)]] : []), on = new Set();
  const NYC = { StreetLight: mod('light'), StreetProbe: mod('probe'), StreetMirror: mod('mirror'), StreetMist: mod('mist'), StreetBlur: { ...mod('blur'), focus: (m) => { sent.focus = m; } }, setSharp: (k, o) => { sent.sharp = k; sent.floor = o.floor; } };
  const g = { window: { NYC, __NYC_APP: { ready: true, renderer: { backend: {} } }, devicePixelRatio: dpr }, document: { body: { classList: { contains: (c) => on.has(c) } }, querySelector: () => null }, location: { search }, localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, innerWidth: 1000, innerHeight: 1000 };
  const was = Object.fromEntries(Object.keys(g).map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)])); for (const k of Object.keys(g)) Object.defineProperty(globalThis, k, { value: g[k], configurable: true, writable: true });
  const L = createLooks({ quality: { scale: 1 }, probe: { key: 'k', frames: { refreshMs: 16.7 } }, may: { max: TOP, why: 'strong' } }); NYC.Looks = L;
  // (streets.js, every frame: the whole night's strength of each, whatever the rung)
  const S = { level: 1 }, night = () => { for (const n of ['Mirror', 'Light', 'Probe', 'Mist', 'Blur']) NYC['Street' + n].set({ k: S.level, film: 2 }); }, run = async (s, ms = 16.7, work = 5) => { for (let t = 0; t < s; t += ms / 1000) { night(); L.frame(ms / 1000, true, work); if (Math.round(t * 60) % 5 === 0) await null; } await new Promise((r) => setTimeout(r, 0)); };
  return { L, S, NYC, sent, last, on, run, store, W: { paused: false }, done: () => { for (const [k, d] of Object.entries(was)) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; } };
}
const known = (rung, o = {}) => ({ rung, key: 'k', px: 1e6, at: Date.now(), ...o });

test('on the page: what the streets ask for is held to the rung it is on, faded in and out, nothing left at the bottom', async () => {
  const P = page({ mem: known(5) }); try {
    P.L.play(P.W, P.S); await P.run(0.1); assert.equal(P.L.state, 'watch'); assert.equal(P.L.rung, 5); assert.ok(P.last('mirror').k > 0 && P.last('mirror').k < 0.5, 'coming in'); await P.run(1.5);
    for (const n of ['light', 'probe', 'mirror', 'mist', 'blur']) assert.equal(P.last(n).k, 1, n); assert.equal(P.last('mirror').scale, 0.5); assert.equal(P.last('mirror').film, 2, 'the rest of what was asked goes through'); assert.equal(P.last('mist').lights, 28);
    // (frames run long: gone a step at a time, and the night's even light with the last of it, streets.js level)
    await P.run(3, 24); assert.ok(P.L.rung < 5); await P.run(12, 34); assert.equal(P.L.rung, 0); assert.equal(P.S.level, 0); await P.run(0.5, 24); for (const n of ['light', 'probe', 'mirror', 'mist', 'blur']) assert.equal(P.last(n).k, 0, n); assert.equal(JSON.parse(P.store.get(KEY)).rung, 0);
  } finally { P.done(); }
});

test('on the page: a rung held for pictures, a step of somebody else\'s, a scene\'s focus', async () => {
  const P = page({ search: '?look=2', dpr: 2 }); try {
    const got = []; P.L.register({ name: 'awnings', from: 3, set: (k) => got.push(k) }); P.L.register({ name: 'awnings', set() {} }); assert.equal(P.L.register({ name: 'no set' }), false);
    P.L.play(P.W, P.S); await P.run(0.2); assert.equal(P.L.state, 'pinned'); assert.equal(P.L.rung, 2); assert.equal(P.last('mirror').scale, 0.34); assert.equal(P.last('mirror').every, 3); assert.equal(P.last('blur').k, 0); assert.equal(got.at(-1), 0); assert.equal(P.sent.sharp, 1);
    P.NYC.StreetBlur.focus(4); assert.equal(P.sent.focus, 4); P.L.hold(7); await P.run(0.1); assert.equal(P.sent.sharp, 1.5); assert.ok(Math.abs(P.last('mirror').scale - 0.5 / 1.5) < 1e-9, 'a share of the window, not of the sharper canvas'); assert.equal(got.at(-1), 1); assert.equal(P.last('blur').k, 1);
    // (the awnings, once the streets have them)
    const hung = []; P.W.streets = { dress: { set: (o) => hung.push(o.on) } }; await P.run(0.5); assert.equal(hung.at(-1), true); P.L.hold(3); await P.run(0.1); assert.equal(hung.at(-1), false); P.L.hold(4); await P.run(0.1); assert.equal(hung.at(-1), true);
    P.L.hold(1); P.NYC.StreetBlur.focus(4); assert.equal(P.sent.focus, null, 'no focus under the rung the road mirrors at'); await P.run(8, 60); assert.equal(P.L.rung, 1, 'held, however slow');
    // (the grade asks for the screen's own density: never more than the rung's, and never more than asked)
    P.L.hold(7); assert.equal(P.L.wish(2), 1.5); assert.equal(P.L.wish(1.25), 1.25); assert.match(P.L.say().how, /^Held at step 2 of 7/);
  } finally { P.done(); }
});

test('on the page: the window moved from a sharp screen to a plain one', async () => {
  const P = page({ mem: known(7), dpr: 2 }); try {
    P.L.play(P.W, P.S); await P.run(2); assert.equal(P.L.rung, 7); assert.equal(P.sent.sharp, 1.5); globalThis.window.devicePixelRatio = 1; await P.run(0.5); assert.equal(P.L.rung, 5); assert.equal(P.sent.sharp, 1); assert.equal(P.last('mirror').scale, 0.5); assert.equal(P.L.stats().top, 5);
  } finally { P.done(); }
});

test('on the page: the player turns it off and on again, and what it says', async () => {
  const P = page({ mem: known(4) }); try {
    P.L.play(P.W, P.S); await P.run(2); let s = P.L.say(); assert.equal(s.label, 'Night streets: Auto'); assert.equal(s.now, 'On now: wet reflections, light in the mist'); assert.equal(s.next, 'off');
    assert.equal(P.L.choose('off'), 'off'); await P.run(0.5); assert.equal(P.L.rung, 0); assert.equal(P.last('mirror').k, 0); s = P.L.say(); assert.equal(s.now, 'Off'); assert.equal(s.next, 'auto'); assert.equal(JSON.parse(P.store.get(KEY)).choice, 'off'); await P.run(40); assert.equal(P.L.rung, 0, 'and it stays off');
    P.L.choose('auto'); await P.run(2); assert.equal(P.L.rung, 4); assert.equal(P.last('mirror').k, 1);
  } finally { P.done(); }
});

test('on the page: a machine not seen before is tried unseen first; a trial that gave none of it is not kept', async () => {
  const P = page(); try {
    P.L.play(P.W, P.S); await P.run(0.1); assert.equal(P.L.state, 'trial'); assert.equal(P.last('mirror').k ?? 0, 0); let seen = 0, t = 0; while (P.L.state === 'trial' && t < 12) { await P.run(0.1); seen = Math.max(seen, P.last('mirror').k); t += 0.1; } assert.equal(P.L.state, 'watch'); assert.equal(seen, 0.002, 'at full price and not to be seen');
    assert.equal(P.L.rung, 4, 'one under the most this screen has'); assert.equal(JSON.parse(P.store.get(KEY)).rung, 4);
  } finally { P.done(); }
  const Q = page(); try { Q.L.play(Q.W, Q.S); let t = 0; while (Q.L.state !== 'watch' && t < 12) { await Q.run(0.1, 40, 15); t += 0.1; } assert.equal(Q.L.rung, 0); assert.equal(Q.store.get(KEY), undefined); } finally { Q.done(); }
  // (and one that had to take all of it off in play is tried again, from the lowest)
  const R = page({ mem: known(0, { why: 'card' }) }); try { R.L.play(R.W, R.S); let t = 0; while (R.L.state !== 'watch' && t < 12) { await R.run(0.1); t += 0.1; } assert.equal(R.L.rung, 1); } finally { R.done(); }
  // (turned off in the menu while it is being tried: off it stays, and Auto again comes back at what was found)
  const O = page(); try { O.L.play(O.W, O.S); await O.run(0.1); assert.equal(O.L.state, 'trial'); O.L.choose('off'); await O.run(6); assert.equal(O.L.state, 'off'); assert.equal(O.L.rung, 0); O.L.choose('auto'); await O.run(0.2); assert.equal(O.L.rung, 4); } finally { O.done(); }
});

// ---------------------------------------------------------------- with the old watch, js/gfx-auto.js
function gfx() { const w = { location: { search: '' }, navigator: { userAgent: '' }, screen: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, matchMedia: () => ({ matches: false }), document: { hidden: false, addEventListener() {} }, performance: { now: () => 0 }, console, URLSearchParams, Float32Array, Math, JSON, Date, Object, Promise, setTimeout }; w.window = w; vm.runInNewContext(src('js/gfx-auto.js'), w); return w.mcGfx; }
test('the look goes before the resolution: adapt() asks it first, and has its turn when there is none left', () => {
  const G = gfx(), scales = [], gov = at(5), q = { tier: 'low', auto: 'low', choice: 'auto', scale: 1 }, order = [];
  q.look = { frame(dt, active, work) { if (!active) return gov.rung > 0; const a = gov.frame(dt * 1000, work, {}); if (a) order.push(`look ${a.to}`); return gov.rung > 0; } };
  const A = G.adapt({ quality: q, probe: { frames: { refreshMs: 16.7 }, cls: 'strong' }, setScale: (k) => { scales.push(k); order.push(`scale ${k}`); }, tierDown: () => false });
  for (let t = 0; t < 25; t += 0.04) A.update(0.04, true, 8);
  assert.equal(gov.rung, 0); assert.deepEqual(scales, [0.85, 0.7]); assert.ok(order.indexOf('scale 0.85') > order.indexOf('look 0'), order.join(', '));
  // (and with no look at all it is the watch it was)
  const B = G.adapt({ quality: { tier: 'low', auto: 'low', choice: 'auto' }, probe: { frames: { refreshMs: 16.7 }, cls: 'strong' }, setScale: (k) => scales.push(k), tierDown: () => false }); for (let t = 0; t < 25; t += 0.04) B.update(0.04, true, 8); assert.deepEqual(scales, [0.85, 0.7, 0.85, 0.7]);
});

test('the page: the look asked for by the pack alone, said before the first material; low by tier still', () => {
  const m = src('cities/sf/js/main.js'), i = src('index.html');
  assert.ok(m.indexOf('askLook(') > 0 && m.indexOf('askLook(') < m.indexOf('StreetLight?.object?.()') && m.indexOf('askLook(') < m.indexOf('buildSFGround(scene)'));
  assert.match(m, /window\.NYC\.streetMirrorWanted = isWebGPU && may\.max > 0;/); assert.match(i, /window\.NYC\.streetMirrorWanted = v;/);
  assert.match(m, /if \(queued\) \{ const all = new THREE\.Object3D\(\);/); assert.match(i, /sf\('late-shaders\.js'\)/);
  const G = gfx(); assert.equal(G.pick({ webgpu: true, cls: 'strong', cpuMs: 4, mem: 8, cores: 10, frames: { refreshMs: 16.7, p90Ms: 18 }, key: 'k', gpu: {} }, ['low', 'medium', 'high']).tier, 'low');
});

test("the owner's report: the step each machine is on, inside what the site keeps already; nothing of it elsewhere", () => {
  const run = (look) => { const sent = [], timers = []; let t = 5000; class Blob { constructor(p) { this.text = p.join(''); } }
    const w = { location: { search: '?statsto=http://localhost:5899', hostname: 'localhost' }, navigator: { sendBeacon: (u, b) => { sent.push(JSON.parse(b.text)); return true; } }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, crypto: { randomUUID: () => '0f3c6a1e-0000-4000-8000-000000000001' }, document: { hidden: false, addEventListener() {}, querySelector: () => null }, addEventListener() {}, performance: { now: () => t, getEntriesByType: () => [] }, setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout() {}, URLSearchParams, Uint16Array, Uint32Array, Blob, JSON, Math, Object, Array, String, console };
    w.window = w; vm.runInNewContext(src('wagmi/perf.js'), w); const P = w.mcPerf; P.quality({ tier: 'low', auto: 'low', choice: 'auto', backend: 'webgpu', ...(look ? { look } : {}) }, { gpu: {} }); P.init([]);
    for (let i = 0; i < 3700; i++) P.frame(1 / 60, 5); P.event('downgrade', { what: 'look', from: 5, to: 4, why: 'look-card' }); timers.filter((x) => x.ms === 3000).forEach((x) => x.f()); return sent; };
  const a = run({ may: { max: TOP, why: 'strong' }, rung: 5, state: 'watch', stats: () => ({ top: 5 }) }), frames = a.find((x) => x.k === 'frames'), load = a.find((x) => x.k === 'load'), ev = a.find((x) => x.k === 'event');
  assert.match(frames.scene, /:look5$/); assert.ok(frames.scene.length <= 60 && !/[^\w:-]/.test(frames.scene)); assert.equal(load.marks.lookRung, 5); assert.equal(load.marks.lookTop, 5); assert.equal(load.tier, 'low'); assert.equal(ev.data.why, 'look-card');
  const b = run(null); assert.doesNotMatch(b.find((x) => x.k === 'frames').scene, /look/); assert.ok(!('look' in b.find((x) => x.k === 'load')) && !('lookRung' in b.find((x) => x.k === 'load').marks));
});
