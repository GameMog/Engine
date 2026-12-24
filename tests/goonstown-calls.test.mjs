// The calls of 24 December (GOON ZOOM): upper arms that stood off the body like wings, bodies that sat dead still while they talked, and a man whose
// camera showed his ceiling and the top of his hair.   node --test tests/goonstown-calls.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = (f) => fs.readFileSync(path.join(ROOT, 'wagmi/storyrun', f), 'utf8');
const { mendBody, MEND, bodyOf, BODY } = await import('../wagmi/storyrun/mend.js'), { lapArm, lapReach, LAP, callMotion, CALM } = await import('../wagmi/storyrun/callmotion.js'), { camOf, LID, LID_SMALL } = await import('../wagmi/storyrun/vcall-plan.js');
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a), mul = (a, k) => a.map((x) => x * k), add = (a, b) => a.map((x, i) => x + b[i]);
// (where a two-bone arm's elbow goes: the hand at h, the elbow turned round the shoulder-hand line toward the pole)
const elbow = (h, pole, la, lb) => { const d = len(h), u = mul(h, 1 / d), a = (la * la - lb * lb + d * d) / (2 * d), r = Math.sqrt(Math.max(0, la * la - a * a)), p = sub(pole, mul(u, dot(pole, u))); return add(mul(u, a), mul(p, r / len(p))); };
const arms = [[0.231, 0.234, 0.93], [0.255, 0.267, 1.0], [0.286, 0.272, 1.03], [0.292, 0.284, 1.04]], D = 180 / Math.PI;

test('on a call the elbows hang by the ribs, whatever the hands of the take are doing', () => {
  for (const [la, lb, y] of arms) for (const take of [[0, -0.33, 0.24], [0.1, -0.05, 0.42], [-0.16, 0.1, 0.3], [0.35, -0.2, 0.2], [0.05, -0.5, 0.05]]) {
    const A = lapArm({ take, la, lb }); let h = add(A.rest, A.lift); h[1] = Math.min(h[1], LAP.desk - y); h = mul(h, lapReach(len(h), la, lb) / len(h)); const e = elbow(h, A.pole, la, lb);
    const off = Math.atan2(e[0], -e[1]) * D; assert.ok(off > 4 && off < 20, `upper arm ${off.toFixed(0)} degrees off the body`); assert.ok(e[0] < 0.1, `elbow ${(e[0] * 100).toFixed(0)} cm out`);
    assert.ok(y + h[1] <= LAP.desk + 0.012, `a wrist ${(y + h[1]).toFixed(2)} m up: over 0.73 it is in the desk`); assert.ok(len(h) < (la + lb) * 0.96 && len(h) > (la + lb) * 0.59, 'never dead straight, never folded shut');
  }
  assert.equal(lapArm({ take: null, la: 0.26, lb: 0.26 }), null); assert.equal(lapArm({ take: [0, 0, 0], la: 0, lb: 0 }), null);
});

test('a talker\'s hands keep a little of their gesture, and no more', () => {
  const at = (take) => lapArm({ take, la: 0.26, lb: 0.26 }), lo = at([0, -0.4, 0.22]), hi = at([0.2, 0.1, 0.45]), p = add(hi.rest, hi.lift), q = add(lo.rest, lo.lift), m = len(sub(p, q));
  assert.ok(m > 0.01 && m < 0.06, `${(m * 100).toFixed(1)} cm`); assert.deepEqual(lo.rest, hi.rest); for (let i = 0; i < 3; i++) assert.ok(Math.abs(hi.lift[i]) <= LAP.most[i]); assert.ok(lo.lift[1] >= 0, 'the hand never goes lower than the lap');
});

const play = (seed, talking, secs, fps, level = () => null) => { const M = callMotion(seed), a = []; for (let i = 0; i < secs * fps; i++) { const o = M.step(1 / fps, { talking, level: level(i / fps) }); a.push({ ...o }); } return a; };
test('somebody on a call moves with their own voice: small, never a jump, the same at any frame rate', () => {
  const most = { yaw: 5, pitch: 8, roll: 3.5, lean: 4, side: 1.6, turn: 2.2 };
  for (const talking of [true, false]) for (const fps of [20, 60]) for (const seed of [1, 77, 4021]) {
    const a = play(seed, talking, 90, fps, (t) => (talking ? Math.max(0, Math.sin(t * 9) * Math.sin(t * 1.7)) : null));
    for (const k of Object.keys(most)) { for (let i = 1; i < a.length; i++) { assert.ok(Math.abs(a[i][k]) * D < most[k], `${k} ${(a[i][k] * D).toFixed(1)}`); const v = Math.abs(a[i][k] - a[i - 1][k]) * D * fps; assert.ok(v < 60, `${k}: ${v.toFixed(0)} degrees a second`); } }
  }
  const much = (a, k) => a.reduce((s, x) => s + Math.abs(x[k]), 0) / a.length * D, T = play(5, true, 240, 60), H = play(5, false, 240, 60), T20 = play(5, true, 240, 20);
  assert.ok(much(T, 'yaw') > much(H, 'yaw') * 1.3, 'more of it talking than listening'); assert.ok(much(H, 'yaw') > 0.3, 'somebody listening is not a picture'); assert.ok(Math.abs(much(T, 'yaw') / much(T20, 'yaw') - 1) < 0.35, 'the same at 20 frames a second');
  assert.ok(much(T, 'lean') < much(T, 'pitch') + 1.2, 'the chest goes by less than the head');
  assert.deepEqual(play(9, true, 5, 60), play(9, true, 5, 60)); assert.notDeepEqual(play(9, true, 5, 60).at(-1), play(10, true, 5, 60).at(-1), 'no two people alike');
  const M = callMotion(3), o = M.step(NaN, {}); for (const k of Object.keys(o)) assert.ok(Number.isFinite(o[k])); assert.ok(CALM.hear.every[0] > CALM.talk.every[1]);
});

test('the camera on the ceiling shows the man under it, his lamp clear of his head; every other world\'s stays as it was', () => {
  const head = [0.01, 1.3, 0.1], c = camOf(head, 'ceiling', { portrait: true, lid: true });
  // (the picture is 16 by 10: a point's place in it, -1..1 across and up)
  const f = sub(c.look, c.pos), F = mul(f, 1 / len(f)), R0 = [-F[2], 0, F[0]], R = mul(R0, 1 / len(R0)), U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], t = Math.tan((c.fov / D) / 2);
  const see = (p) => { const v = sub(p, c.pos), z = dot(v, F), x = dot(v, R) / z / t, y = dot(v, U) / z / t, r = c.roll || 0; assert.ok(z > 0.2); return [(x * Math.cos(r) + y * Math.sin(r)) / 1.6, y * Math.cos(r) - x * Math.sin(r)]; };
  for (const [n, p] of Object.entries({ eyes: head, crown: add(head, [0, 0.13, -0.08]), chin: add(head, [0, -0.11, 0]), 'the top of his left shoulder': [0.15, 1.12, -0.05], 'the top of his right shoulder': [-0.15, 1.12, -0.05] })) { const [x, y] = see(p); assert.ok(Math.abs(x) < 0.92 && Math.abs(y) < 0.95, `${n} at ${x.toFixed(2)}, ${y.toFixed(2)}`); }
  const e = see(head), l = see([0, 2.97, -1.5]); const ch = see(add(head, [0, -0.11, 0])); assert.ok(e[1] < 0.35 && ch[1] > -0.45, `his whole face over his name in a small tile, eyes at ${e[1].toFixed(2)}, chin at ${ch[1].toFixed(2)}`); assert.ok(Math.abs(l[0]) < 0.8 && l[1] > 0.2 && l[1] < 0.95, 'the lamp is in the picture'); assert.ok(Math.hypot((l[0] - e[0]) * 1.6, l[1] - e[1]) > 0.6, 'and clear of his head');
  assert.ok(c.pos[1] > 0.8, 'the lens stands on the desk, not in it'); assert.equal(LID.side > 0, LID.turn < 0);
  assert.deepEqual(camOf(head, 'ceiling'), { pos: [head[0] + 0.22, 0.84, head[2] + 0.62], look: [head[0] - 0.1, 2.9, head[2] - 0.35], fov: 58 }); assert.deepEqual(camOf(head, 'ceiling', { portrait: true }), camOf(head, 'ceiling')); assert.deepEqual(camOf(head, 'close', { lid: true }), camOf(head, 'close'));
});

test('all of it only in a graded world, and the light is given back when his camera comes down and when the call ends', () => {
  const v = src('vcall.js'), s = src('sets.js'), o = src('offices.js');
  assert.match(v, /lid: !!globalThis\.window\?\.WAGMI\?\.cineGrade/); assert.match(v, /if \(W\.cineGrade\) for \(const p of people\) if \(dark\(p\)\) inShade\(p, true\);/);
  // (the camera first, his light after it: seen the other way round his face lit up in his small picture before he was shown)
  const turn = v.slice(v.indexOf("e.do === 'cam') {"), v.indexOf("'thunk'", v.indexOf("e.do === 'cam') {"))); assert.ok(turn.indexOf('aim(p);') > 0 && turn.indexOf('inShade(') > turn.indexOf('setTimeout(') && turn.indexOf('setTimeout(') > turn.indexOf('aim(p);')); assert.match(turn, /if \(W\.cineGrade\) \{/); assert.match(turn, /if \(gridUp\) inShade/);
  // (in the dark only while he says himself that his camera is on his ceiling: not at the roll call, 'in custody', when everybody has seen him)
  const dark = new Function('return ' + /const dark = (\(p\) => [^;]+);/.exec(v)[1])(); assert.equal(dark({ camK: 'ceiling', sub: 'camera: ceiling' }), true); assert.equal(dark({ camK: 'ceiling', sub: 'in custody' }), false); assert.equal(dark({ camK: 'desk', sub: 'camera: ceiling' }), false); assert.equal(dark({ camK: 'ceiling' }), false);
  assert.match(s, /if \(W\.cineGrade\) return lapArms\(P, fwd, left\);/); assert.match(s, /if \(S\.inGrid && W\.cineGrade && /); assert.match(o, /cineGrade \? \[3\.88, -2\.56, -1\.1\] : \[4\.6, -2\.2, -0\.5\]/);
  const end = v.slice(v.indexOf('finally {', v.indexOf("'You left the meeting'"))), n = ['ui.fade?.(1, 0.3)', 'S.grid(null)', 'inShade(p, false)', 'S.release()'].map((x) => end.indexOf(x)); assert.ok(n[0] > 0 && n.every((x, i) => !i || x > n[i - 1]), 'his light comes back once his picture is gone, not while it fades');
});

test('what is held in both hands stays in them, and a room is let go by the people who sat in it', () => {
  const s = src('sets.js'), at = s.indexOf('  function lapArms(P, fwd, left) {'), of = (from, to) => s.slice(from, s.indexOf(to, from) + to.length), run = new Function('thisFrame', 'layArms', of(at, '\n  }\n') + of(s.indexOf('  const letLap = '), '\n') + 'return { lapArms, letLap };'), laid = [], { lapArms, letLap } = run(() => 7, (P) => laid.push(P));
  const bone = () => ({ userData: {}, quaternion: { v: 1, equals(q) { return q.v === this.v; }, copy(q) { this.v = q.v; } } }), who = (prop) => ({ prop, fig: { bones: Object.fromEntries(['upperarm01_L', 'lowerarm01_L', 'upperarm01_R', 'lowerarm01_R'].map((k) => [k, bone()])) } });
  const cup = who({ userData: { twoHand: true } }); lapArms(cup, [0, 1], [1, 0]); assert.equal(cup.fig.late, undefined, 'Dana and her tea');
  const P = who(null); lapArms(P, [0, 1], [1, 0]); assert.equal(P.fig.late.frame, 7); P.fig.late.go(); assert.deepEqual(laid, [P]);
  const b = P.fig.bones.upperarm01_L; b.userData.lapWrote = { v: 1 }; b.userData.lapBase = { v: 5 }; letLap(P.fig); assert.equal(P.fig.late, null); assert.equal(b.quaternion.v, 5, 'the arm back to its clip'); letLap(P.fig); letLap(null);
  assert.equal(s.split('letLap(fig)').length - 1, 3, 'given back, put on the street, released');
});

test('a body\'s own small faults: only the body they are written for, only the part named, once', () => {
  class A { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getX(i) { return this.array[i * this.itemSize]; } getY(i) { return this.array[i * this.itemSize + 1]; } getZ(i) { return this.array[i * this.itemSize + 2]; } setX(i, v) { this.array[i * this.itemSize] = v; } }
  const geo = (P, I, uv) => ({ index: new A(Uint16Array.from(I), 1), attributes: { position: new A(Float32Array.from(P), 3), ...(uv ? { uv: new A(Float32Array.from(uv), 2) } : {}) }, userData: {}, setIndex(x) { this.index = x; } });
  const root = (...ms) => ({ traverse(f) { for (const m of ms) f(m); } }), mesh = (name, mat, g) => ({ isMesh: true, name, visible: true, material: { name: mat }, geometry: g });
  const sha = (who) => Object.keys(MEND).filter((k) => MEND[k].some((d) => (who === 'Jay' ? d.under : d.off))), gary = sha('Gary'), jay = sha('Jay'); assert.equal(gary.length, 2, 'the computer\'s body and the phone\'s'); assert.equal(jay.length, 2);
  // Gary: his own thin glasses go only when he is given a pair; the blue in the jacket's edge is moved out of it
  for (const k of gary) { const url = `https://x/f/${k}.glb`, g = mesh('g', 'glasses', geo([0, 0, 0], [0, 0, 0])), c = mesh('c', 'clothes', geo([0, 0, 0, 1, 0, 0], [0, 1, 0], [0.43, 0.15, 0.6, 0.15]));
    mendBody(root(g, c), url, {}); assert.equal(g.visible, true, 'nobody gave him a pair'); assert.ok(c.geometry.attributes.uv.getX(0) > 0.438); assert.ok(Math.abs(c.geometry.attributes.uv.getX(1) - 0.6) < 1e-6); mendBody(root(g, c), url, { glasses: true }); assert.equal(g.visible, false); }
  // Gary's ribbon: laid on the shirt's front, and moving with the chest there, not with the head
  { const at4 = (x) => Object.assign(new A(Float32Array.from(x), 4), { getW(i) { return this.array[i * 4 + 3]; }, setXYZW(i, ...v) { this.array.set(v, i * 4); } }), P3 = (x) => Object.assign(new A(Float32Array.from(x), 3), { setZ(i, v) { this.array[i * 3 + 2] = v; } }), all = (n, v) => at4(Array.from({ length: n }, () => v).flat());
    const shirt = { index: new A(Uint16Array.from([0, 1, 2, 1, 3, 2, 4, 5, 6]), 1), attributes: { position: P3([-1, 0, 0.1, 1, 0, 0.1, -1, 1, 0.2, 1, 1, 0.2, /* his back */ -1, 0, -0.3, 1, 0, -0.3, 0, 1, -0.3]), skinIndex: all(7, [5, 0, 0, 0]), skinWeight: all(7, [1, 0, 0, 0]) }, userData: {} };
    const ribbon = { index: new A(Uint16Array.from([0, 1, 2]), 1), attributes: { position: P3([0.1, 0.7, 0.9, -0.1, 0.7, 0.0, 9, 9, 0.4, 9, 9, 0.4, 0.1, 0.5, 0.9, -0.1, 0.5, 0.0]), skinIndex: all(6, [2, 0, 0, 0]), skinWeight: all(6, [1, 0, 0, 0]) }, userData: {} }, r = mesh('r', 'lanyard', ribbon);
    mendBody(root(mesh('c', 'clothes', shirt), r), `https://x/f/${gary[0]}.glb`, {}); const Q = ribbon.attributes; assert.ok(Math.abs(Q.position.getZ(4) - 0.157) < 1e-5 && Math.abs(Q.position.getZ(5) - 0.157) < 1e-5, 'both 7 thousandths ahead of the shirt'); assert.ok(Math.abs(Q.position.getZ(0) - 0.147) < 1e-5 && Math.abs(Q.position.getZ(1) - 0.147) < 1e-5, 'its end 23 thousandths under the lapel'); assert.ok(Math.abs(Q.position.getZ(2) - 0.4) < 1e-6, 'nothing under it: left alone'); assert.deepEqual([0, 1, 2, 4].map((i) => Q.skinIndex.getX(i)), [5, 5, 2, 5]);
    const z = Q.position.getZ(0); shirt.attributes.position.setZ(0, 3); mendBody(root(mesh('c', 'clothes', shirt), r), `https://x/f/${gary[0]}.glb`, {}); assert.equal(Q.position.getZ(0), z, 'once, however many of him there are'); }
  // Jay: the shoulders his head brings are cut away under the jacket; his neck, his face and his arms' own skin stay
  for (const k of jay) { const url = `https://x/f/${k}.glb`, P = [0.2, 0.4, -0.1, 0.22, 0.45, -0.08, 0.2, 0.5, -0.05, /* a shoulder */ -0.05, 0.4, 0.02, -0.02, 0.45, 0.03, -0.08, 0.5, 0.0, /* the neck */ -0.05, 0.8, 0.2, 0, 0.8, 0.2, 0, 0.9, 0.2], I = [0, 1, 2, 3, 4, 5, 6, 7, 8, 2, 5, 8], head = mesh('head_2', 'skin', geo(P, I)), arms = mesh('mesh_0', 'skin', geo(P, I));
    assert.equal(mendBody(root(head, arms), url), 1); assert.deepEqual([...head.geometry.index.array], I.slice(3), 'only what lies wholly under the jacket'); assert.equal(arms.geometry.index.count, 12); mendBody(root(head), url); assert.equal(head.geometry.index.count, 9); }
  const o = mesh('head_2', 'skin', geo([0.2, 0.4, 0, 0.2, 0.4, 0, 0.2, 0.4, 0], [0, 1, 2])); assert.equal(mendBody(root(o), 'https://x/f/' + 'a'.repeat(64) + '.glb', { glasses: true }), 0); assert.equal(o.geometry.index.count, 3); assert.equal(mendBody(root(o), ''), 0);
});

test('a body\'s own ways: Gary\'s collarbones, and the jacket Whiteout takes off at home, on again when the call ends', () => {
  assert.equal(Object.keys(BODY).length, 4, 'two people, the computer\'s body and the phone\'s of each'); assert.equal(bodyOf(''), null); assert.equal(bodyOf(null), null); assert.equal(bodyOf('https://x/f/' + 'a'.repeat(64) + '.glb'), null);
  const of = (k) => bodyOf(`https://x/f/${k}.glb?v=2`), gary = Object.keys(MEND).filter((k) => MEND[k].some((d) => d.off)); for (const k of gary) assert.deepEqual(of(k).collar, [-8, 0]);
  const nia = Object.keys(BODY).filter((k) => BODY[k].offCall); assert.equal(nia.length, 2); for (const k of nia) assert.equal(of(k).offCall, 'leather-jacket');
  // (a cast's own `shoulders` go first, and only a graded world looks)
  const c = src('cast.js'), s = src('sets.js'), v = src('vcall.js'); assert.match(c, /f\.own = !nat && W\.cineGrade \? bodyOf\(url\) : null;/); assert.match(c, /c\.shoulders\.map\(Number\) : f\.own\?\.collar \|\| null/); assert.match(s, /shouldersOf\(raw\) \|\| fig\.own\?\.collar \|\| null/); assert.ok(c.indexOf('f.own = ') < c.indexOf('f.shoulders = createShoulders('));
  const atHome = new Function('return ' + /const atHome = (\(p, on\) => \{.*\});?\n/.exec(v)[1].replace(/;$/, ''))(), part = (name, visible = true) => ({ isMesh: true, visible, material: { name } }), J = part('leather-jacket'), W = part('wool'), H = part('leather-jacket', false), root = { traverse(f) { for (const m of [{}, J, W, H]) f(m); } };
  const p = { fig: { own: { offCall: 'leather-jacket' }, root } }; atHome(p, true); assert.deepEqual([J.visible, W.visible, H.visible], [false, true, false]); atHome(p, false); assert.deepEqual([J.visible, W.visible, H.visible], [true, true, false], 'what was put away before the call stays away'); atHome(p, false);
  atHome({ fig: { own: null, root } }, true); atHome({}, true); assert.equal(J.visible, true, 'nobody else takes anything off');
  // a message on the phone (feed) does the same: after its caller has dressed her, only in Goonstown's look, and the jacket is back on before her office is let go
  const feed = v.slice(v.indexOf('async function feed('), v.indexOf('async function feed(') + 14000), at = (x) => { const i = feed.indexOf(x); assert.ok(i > 0, x); return i; };
  assert.ok(at('onFig?.(fig)') < at('if (W.cineGrade) atHome(worn = { fig }, true);'), 'off once she is dressed'); assert.ok(at('} finally {') < at('if (worn) atHome(worn, false);') && at('if (worn) atHome(worn, false);') < at('S.release()'), 'on again before the room goes');
});

test('on a phone the man under the ceiling sits higher in his small picture, clear of his name', () => {
  const eye = [0, 1.2, 0], big = camOf(eye, 'ceiling', { lid: true }), low = camOf(eye, 'under', { lid: true }), up = (c) => Math.asin((c.look[1] - c.pos[1]) / Math.hypot(...c.look.map((x, i) => x - c.pos[i]))) * D;
  assert.deepEqual(low.pos, big.pos, 'the same place'); assert.ok(up(big) - up(low) > 6 && up(big) - up(low) < 12, 'looking up less, so he stands higher in it'); assert.equal(low.fov, big.fov); assert.equal(LID_SMALL.up < LID.up, true);
  // how high his eyes and his chin stand in the picture, 0 at the foot and 1 at the top
  const at = (c, p) => { const f = c.look.map((x, i) => x - c.pos[i]), n = Math.hypot(...f), F = f.map((x) => x / n), r0 = [-F[2], 0, F[0]], rn = Math.hypot(...r0), R = r0.map((x) => x / rn), U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], q = p.map((x, i) => x - c.pos[i]), z = dot(q, F); return 0.5 + dot(q, U) / z / (2 * Math.tan(c.fov / 2 / D)); };
  const chin = [0, 1.08, 0.03]; assert.ok(at(low, eye) > at(big, eye) + 0.1); assert.ok(at(low, eye) < 0.8, 'his white hair still in it'); assert.ok(at(low, chin) > 0.3, `his chin at ${at(low, chin).toFixed(2)}, over the name`);
  assert.match(src('vcall.js'), /W\.cineGrade && p\.camK === 'ceiling' && small\(\) \? 'under'/);
});

test('another world\'s calls stay as they were: the rooms built for real with and without Goonstown\'s look, and every change still called from its place behind it', async () => {
  const { lipsOf } = await import('data:text/javascript,' + encodeURIComponent(src('joinface.js').replace(/^import [^\n]*\n/gm, ''))), had = globalThis.window, said = [], nums = (a) => { for (const x of a) if (typeof x === 'number') said.push(+x.toFixed(9)); else if (Array.isArray(x)) nums(x); else if (x && typeof x === 'object') nums(Object.values(x)); };
  // (every number a room is built with, in order: the kit, three.js and the furniture stand in for the real ones and only write down what they are asked)
  const kit = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator ? function* () {} : k === 'then' || k === 'length' ? undefined : kit()), set: () => true, apply: (t, th, a) => { nums(a); return kit(); }, construct: (t, a) => { nums(a); return kit(); } });
  globalThis.__kit = kit(); const { OFFICES, LOOKS } = await import('data:text/javascript,' + encodeURIComponent('const { THREE, SURF, lettering, painting, photo, bankersLamp, mug, folders, penPot, outdoors, tree, torsoGeo } = globalThis.__kit;\n' + src('offices.js').replace(/^import [^\n]*\n/gm, ''))); delete globalThis.__kit;
  const build = (look, grade) => { said.length = 0; globalThis.window = { WAGMI: { cineGrade: grade } }; globalThis.document = kit(); try { OFFICES[look](kit(), { time: 'night' }); } finally { delete globalThis.document; if (had === undefined) delete globalThis.window; else globalThis.window = had; } return [...said]; };
  const moved = LOOKS.filter((l) => JSON.stringify(build(l, null)) !== JSON.stringify(build(l, 'underworld'))); assert.deepEqual(moved, ['startup', 'boardroom'], 'only Gary\'s desk and the long table'); for (const l of LOOKS) assert.ok(build(l, null).length > 20, l);
  const mug = (g) => build('startup', g).filter((x, i, a) => a[i + 1] === 0.775 && a[i + 2] === 0.42); assert.ok(mug(null)[0] >= -0.5 && mug(null)[0] <= -0.4, 'the mug where it was'); assert.ok(mug('underworld')[0] < -0.6, 'out of Gary\'s picture');
  const v = src('vcall.js'), c = src('cast.js'), n = (re, s = v) => (s.match(re) || []).length;
  // the jacket: off and on again in a GOON ZOOM and in a message, never anywhere else, and never without the look
  assert.equal(n(/if \(W\.cineGrade\) for \(const p of people\) atHome\(p, true\);/g), 1); assert.equal(n(/if \(W\.cineGrade\) for \(const p of people\) try \{ if \(p\.dim\) inShade\(p, false\); atHome\(p, false\); \} catch \{\}/g), 1);
  assert.equal(n(/if \(W\.cineGrade\) atHome\(worn = \{ fig \}, true\);/g), 1); assert.equal(n(/if \(worn\) atHome\(worn, false\);/g), 1); assert.equal(n(/atHome\(/g), 4);
  // a phone held either way, and a low window; not a computer's
  const small = new Function('fold', 'innerWidth', 'innerHeight', 'return ' + /const small = \(\) => (.*?);\n/.exec(v)[1]); assert.deepEqual([[true, 390, 844], [false, 844, 390], [true, 844, 390], [false, 1280, 720], [true, 1280, 800]].map((a) => small(...a)), [true, true, true, false, false]);
  const kind = (W, k, ...at) => new Function('W', 'fold', 'innerWidth', 'innerHeight', 'p', `const small = () => ${/const small = \(\) => (.*?);\n/.exec(v)[1]}; return ${/const kindOf = \(p\) => (\(.*?\));\n/.exec(v)[1]};`)(W, ...at, { camK: k });
  assert.equal(kind({ cineGrade: 'underworld' }, 'ceiling', true, 390, 844), 'under'); assert.equal(kind({ cineGrade: 'underworld' }, 'ceiling', false, 1280, 720), 'ceiling'); assert.equal(kind({}, 'ceiling', true, 390, 844), 'ceiling', 'another world\'s ceiling is its ceiling'); assert.equal(kind({}, undefined, true, 390, 844), 'strip');
  // his camera comes down: the camera first, his light a moment after it, and no 'camera: ceiling' under his name any more
  const late = +/setTimeout\(\(\) => \{ if \(gridUp\) inShade\(p, dark\(p\)\); \}, (\d+)\)/.exec(v)[1]; assert.ok(late >= 34 && late <= 250, 'after the next frame, before anybody notices'); assert.match(v, /if \(W\.cineGrade\) \{ if \(was === 'ceiling' && was !== p\.camK\) p\.el\.querySelector\('\.nm small'\)\?\.remove\(\); setTimeout/);
  // the lips: by the file, only in the look, before the person's own numbers
  assert.match(c, /const lips = !nat && W\.cineGrade && !ffq \? lipsOf\(url\) : null;/); assert.ok(c.indexOf('...(lips ? { fix: lips }') > 0 && c.indexOf('...(lips ? { fix: lips }') < c.indexOf(': fk.fix && typeof fk.fix'));
  // the files themselves, as the story names them: Whiteout's two, and Ruiz's two of chapter 10
  const at = (k) => `https://x/f/${k}.glb`; for (const k of ['7cf89603ceb2b58dffeeb350bcb904a49f1dd1ae6ea540b1270ba28edc08573d', '3f14107367f676c42ea1fc1a50341ff12941c6035eeac9b9276afd0c795a257f']) assert.equal(bodyOf(at(k))?.offCall, 'leather-jacket');
  for (const k of ['fecdaac748cdd58421bbf2afb3136727520686479f3b6bd2b69b7165b0006c72', 'bf8bf66140aa5bf2e5e53e3f2d0f5779860c36b9c8507cfd5c4f5e3df7d1a2fb']) assert.ok(Math.abs(lipsOf(at(k)).parting - 0.0752) < 0.0003); assert.equal(lipsOf(at('0'.repeat(64))), null);
});
