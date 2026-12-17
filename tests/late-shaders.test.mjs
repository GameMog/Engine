// cities/sf/js/late-shaders.js: no shader is built in a frame of play. A renderer made up here with the few parts of three's
// it stands in for (RenderObjects.get and the draw after it, the node and pipeline caches): what is drawn, what is left out
// until it is ready, what keeps its old look, and that it gives way to three where it is off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('../cities/sf/js/late-shaders.js', import.meta.url), 'utf8');
const ROOT = new URL('..', import.meta.url);
class Chain { constructor() { this.m = new Map(); this.n = new Map(); this.c = 0; } key(k) { return k.map((x) => { if (!this.n.has(x)) this.n.set(x, ++this.c); return this.n.get(x); }).join('.'); } get(k) { return this.m.get(this.key(k)); } set(k, v) { this.m.set(this.key(k), v); } delete(k) { return this.m.delete(this.key(k)); } }
// `slow`: ms a pipeline takes to compile; `clock`: { t }, the page's clock held by the test (what a frame takes is then exact)
function made({ search = '', slow = 3, clock = null } = {}) {
  const log = { drawn: [], inStep: 0, later: 0, texts: 0, at: [] }, data = () => { const m = new Map(); return (o) => { if (!m.has(o)) m.set(o, {}); return m.get(o); }; };
  const window = { NYC: {} }, frames = [], g = { window, location: { search }, performance: clock ? { now: () => clock.t } : performance, URLSearchParams, setTimeout, clearTimeout, console, Promise, Map, Set, WeakSet, Math, Object, document: { hidden: false }, requestAnimationFrame: (f) => { frames.push(f); } };
  vm.runInNewContext(SRC, g); const L = window.NYC.LateShaders, iv = setInterval(() => { if (log.held) return; const f = frames.splice(0); for (const x of f) x(performance.now()); }, 2);
  const N = data(), P = data(), B = data(), programs = { vertex: new Map(), fragment: new Map() }; let ids = 0;
  const R = { _renderTarget: null, _mrt: null, _currentRenderContext: 'ctx', _activeCubeFace: 0, _activeMipmapLevel: 0, _callDepth: 1, _precompilationState: null, _currentRenderBundle: null, info: {} };
  const key = (ro) => `${ro.material.look}|${ro.context}`;
  class RO { constructor(object, material, scene, camera, lights, context, clip) { Object.assign(this, { id: ++ids, object, material, scene, camera, lightsNode: lights, context, geometry: object.geometry, version: material.version, _nodeBuilderState: null, pipeline: null, disposed: false }); this.initialCacheKey = key(this); this.initialGeometryCacheKey = object.geometry.kind; }
    getCacheKey() { return key(this); } getGeometryCacheKey() { return this.object.geometry.kind; } get needsUpdate() { return false; } get needsGeometryUpdate() { return this.geometry !== this.object.geometry; } setGeometry(x) { this.geometry = x; } updateClipping() {} getChainArray() { return [this.object, this.material, this.context, this.lightsNode]; }
    getNodeBuilderState() { return (this._nodeBuilderState ||= R._nodes.getForRender(this)); } getBindings() { this.getNodeBuilderState(); return []; } dispose() { this.disposed = true; this.onDispose(); } }
  const state = (ro) => ({ vertexShader: 'v' + key(ro), fragmentShader: 'f' + key(ro), outputs: R._mrt, target: R._renderTarget });
  R._nodes = { get: N, nodeBuilderCache: new Map(), getForRenderCacheKey: (ro) => ro.initialCacheKey, delete: (ro) => { N(ro).nodeBuilderState = undefined; }, updateBefore() {}, updateForRender() {}, updateAfter() {},
    getForRender(ro) { let s = N(ro).nodeBuilderState || this.nodeBuilderCache.get(ro.initialCacheKey); if (!s) { s = state(ro); log.texts++; log.inStep++; this.nodeBuilderCache.set(ro.initialCacheKey, s); } return (N(ro).nodeBuilderState = s); },
    async getForRenderAsync(ro, rest) { let s = this.nodeBuilderCache.get(ro.initialCacheKey); if (!s) { await rest(); s = state(ro); await rest(); log.texts++; log.at.push(R._renderTarget); this.nodeBuilderCache.set(ro.initialCacheKey, s); } ro._nodeBuilderState = s; return (N(ro).nodeBuilderState = s); }, needsRefresh: () => 2 };
  R.backend = { isWebGPUBackend: true, get: B, draw: (ro) => log.drawn.push([ro.object.name, ro.initialCacheKey]), createRenderPipeline(ro, list) { const p = ro.pipeline; if (list) { log.later++; list.push(new Promise((r) => setTimeout(() => { B(p).pipeline = 'gpu ' + ro.initialCacheKey; r(); }, slow))); } else { log.inStep++; B(p).pipeline = 'gpu ' + ro.initialCacheKey; } } };
  R._pipelines = { get: P, caches: new Map(), programs, delete: (ro) => { P(ro).pipeline = undefined; }, _getRenderCacheKey: (ro, v, f) => `${v.id},${f.id},${ro.material.side}`, isReady: (ro) => { const p = P(ro).pipeline; return !!p && B(p).pipeline != null; },
    getForRender(ro, list = null) { const d = P(ro); if (d.pipeline && d.side === ro.material.side) return d.pipeline; const s = ro.getNodeBuilderState(), stage = (m, t) => { if (!m.has(t)) m.set(t, { id: ++ids }); return m.get(t); }, k = this._getRenderCacheKey(ro, stage(programs.vertex, s.vertexShader), stage(programs.fragment, s.fragmentShader)); let p = this.caches.get(k); if (!p) { p = { k }; this.caches.set(k, p); ro.pipeline = p; R.backend.createRenderPipeline(ro, list); } ro.pipeline = p; d.side = ro.material.side; return (d.pipeline = p); }, updateForRender(ro) { this.getForRender(ro); } };
  R._geometries = { updateForRender() {}, deleteVertexState() {} }; R._bindings = { data: new WeakMap(), has(ro) { return this.data.has(ro); }, get(ro) { let d = this.data.get(ro); if (!d) this.data.set(ro, (d = {})); return d; }, updateForRender(ro) { this.get(ro).initialized = true; }, updateSharedForRender() {}, deleteForRender(ro) { ro.getBindings(); this.data.delete(ro); } }; R._textures = { updateTexture() {}, get: () => ({}) };
  const maps = {}; R._objects = { _renderObjects: new Set(), getChainMap: (id = 'default') => (maps[id] ||= new Chain()),
    createRenderObject(n, geo, r, object, material, scene, camera, lights, context, clip, passId) { const ro = new RO(object, material, scene, camera, lights, context, clip); ro.onDispose = () => { R._geometries.deleteVertexState(ro); R._pipelines.delete(ro); R._bindings.deleteForRender(ro); R._nodes.delete(ro); this.getChainMap(passId).delete(ro.getChainArray()); this._renderObjects.delete(ro); }; this._renderObjects.add(ro); return ro; },
    get(object, material, scene, camera, lights, context, clip, passId) { const m = this.getChainMap(passId), k = [object, material, context, lights]; let ro = m.get(k); if (!ro) { ro = this.createRenderObject(null, null, R, object, material, scene, camera, lights, context, clip, passId); m.set(k, ro); } else if (ro.version !== material.version) { if (ro.initialCacheKey !== ro.getCacheKey()) { ro.dispose(); return this.get(object, material, scene, camera, lights, context, clip, passId); } ro.version = material.version; } return ro; } };
  // (three's draw, as it would go without this file)
  R._renderObjectDirect = function (object, material, scene, camera, lights, group, clip, passId) { const ro = this._objects.get(object, material, scene, camera, lights, this._currentRenderContext, clip, passId); R._nodes.needsRefresh(ro); ro.getNodeBuilderState(); R._pipelines.updateForRender(ro); if (R._pipelines.isReady(ro)) R.backend.draw(ro); };
  R._createObjectPipeline = () => { log.three = (log.three || 0) + 1; }; R.compileAsync = async function (object, camera, into) { for (const o of object.children || [object]) if (o.visible && !o.frustumCulled) this._createObjectPipeline(o, o.material, into, camera, 'lights', null, null, null); await null; };
  const city = { isScene: true, name: '', overrideMaterial: null, onBeforeRender() {} }, thing = (name, look) => ({ name, visible: true, frustumCulled: false, children: [], geometry: { kind: 'box', drawRange: { start: 0, count: 3 } }, material: { look, name: look, version: 0, side: 0 }, traverse(f) { f(this); for (const c of this.children) c.traverse(f); } });
  const frame = (list, scene = city) => { log.drawn.length = 0; for (const o of list) R._renderObjectDirect(o, o.material, scene, 'cam', 'lights', null, null, null); return log.drawn.map((x) => x[0]); };
  return { L, R, log, city, thing, frame, done: () => clearInterval(iv), wait: (ms = 0) => new Promise((r) => setTimeout(r, ms)) };
}

test('a thing seen for the first time is left out, made beside the game, and drawn from then on', async () => {
  const M = made(); try {
    assert.equal(M.L.install(M.R, M.city), true); const a = M.thing('road', 'asphalt'); assert.deepEqual(M.frame([a]), ['road'], 'off: as three has it, built in the frame'); assert.ok(M.log.inStep > 0);
    M.L.on(); M.log.inStep = 0; const b = M.thing('kastell', 'black'), c = M.thing('second kastell', 'black');
    assert.deepEqual(M.frame([a, b, c]), ['road'], 'the frame goes on without them'); assert.equal(await M.L.idle({ max: 3000 }), true);
    assert.deepEqual(M.frame([a, b, c]), ['road', 'kastell', 'second kastell']); assert.equal(M.log.inStep, 0, 'nothing built in a frame'); assert.equal(M.log.later, 1, 'one pipeline for the two');
    const d = M.thing('third', 'black'); assert.deepEqual(M.frame([d]), ['third'], 'one of a kind already made is drawn at once');
  } finally { M.done(); }
});

test('many that wait for one shader: it is made once, and they are drawn as it comes in, not each in its turn', async () => {
  const clock = { t: 0 }, M = made({ slow: 5, clock }); try {
    M.L.install(M.R, M.city); M.L.on(); const crowd = Array.from({ length: 60 }, (_, i) => M.thing('walker ' + i, 'coat')); assert.deepEqual(M.frame(crowd), []); assert.equal(M.L.stats().kinds, 1);
    while (!M.log.later) await M.wait(1); M.log.held = true; clock.t += 1000; await M.wait(25); // (its shader is in, and the queue has had no turn since)
    assert.equal(M.frame(crowd).length, 60); assert.equal(M.L.stats().taken, 59); M.log.held = false; assert.equal(await M.L.idle({ max: 3000 }), true); assert.equal(M.L.pending, 0);
    assert.equal(M.log.texts, 1); assert.equal(M.log.later, 1); assert.equal(M.log.inStep, 0); assert.equal(M.frame(crowd).length, 60);
  } finally { M.done(); }
});

test('a street corner of them seen at once, the shader there: a few ms of them a frame, so none of it is a long frame', async () => {
  const clock = { t: 0 }, M = made({ clock }); try {
    M.L.install(M.R, M.city); M.L.on(); const one = M.thing('one', 'brick'); M.frame([one]); await M.L.idle({ max: 3000 }); M.frame([one]);
    const put = M.R._bindings.updateForRender, seen = new Set(); M.R._bindings.updateForRender = (ro) => { if (!seen.has(ro)) { seen.add(ro); clock.t += 1; } return put.call(M.R._bindings, ro); }; // (a millisecond each, the first time)
    const corner = Array.from({ length: 50 }, (_, i) => M.thing('house ' + i, 'brick')); let n = 0, all = 0; while (all < 50 && n < 60) { const t = clock.t; all = M.frame(corner).length; n++; assert.ok(clock.t - t <= 10, `${clock.t - t} ms in frame ${n}`); if (n === 1) assert.ok(all >= 8 && all <= 10, `${all} in the first frame`); await M.wait(6); }
    assert.equal(all, 50); assert.ok(n >= 3 && n < 60, `${n} frames`); assert.equal(M.log.inStep, 0);
    // (behind a cover there is nothing to spread out)
    M.L.hurry(true); assert.equal(M.frame(Array.from({ length: 30 }, (_, i) => M.thing('room ' + i, 'brick'))).length, 30); M.L.hurry(false);
  } finally { M.done(); }
});

test('a thing whose material changes keeps its old look until the new one is in', async () => {
  const M = made({ slow: 20 }); try {
    M.L.install(M.R, M.city); M.L.on(); const car = M.thing('coupe', 'paint'); M.frame([car]); await M.L.idle({ max: 3000 }); assert.deepEqual(M.frame([car]), ['coupe']);
    car.material.look = 'paint under the lamps'; car.material.version++; assert.deepEqual(M.frame([car]), ['coupe'], 'never out of the picture'); assert.match(M.log.drawn[0][1], /^paint\|/);
    await M.wait(4); assert.match((M.frame([car]), M.log.drawn[0][1]), /^paint\|/); await M.L.idle({ max: 3000 }); M.frame([car]); M.frame([car]); assert.match(M.log.drawn[0][1], /^paint under the lamps\|/); assert.equal(M.log.inStep, 0); assert.equal(M.L.stats().swaps, 1);
    // (its glass turned the other way out: the same shader, another pipeline, and it does not blink)
    car.material.side = 2; assert.deepEqual(M.frame([car]), ['coupe']); assert.equal(M.log.inStep, 0); assert.equal(M.L.stats().toggles, 1);
  } finally { M.done(); }
});

test('let go before it was made: nothing is built for it, then or as it goes', async () => {
  const M = made(); try {
    M.L.install(M.R, M.city); M.L.on(); const x = M.thing('smoke', 'puff'); M.frame([x]); const ro = [...M.R._objects._renderObjects][0]; ro.dispose(); await M.L.idle({ max: 3000 });
    assert.equal(M.log.texts, 0); assert.equal(M.log.inStep, 0); assert.equal(M.R._objects._renderObjects.size, 0);
  } finally { M.done(); }
});

test('changed while it waited its turn: what is built is what it is by then, and never kept under the key of what it was', async () => {
  const M = made(); try {
    M.L.install(M.R, M.city); M.L.on(); const coat = M.thing('coat', 'plain'), other = M.thing('other coat', 'plain'); M.frame([coat]); coat.material.look = 'with a picture'; coat.material.version++;
    await M.L.idle({ max: 3000 }); for (const [k, v] of M.R._nodes.nodeBuilderCache) assert.equal(v.vertexShader, 'v' + k);
    M.frame([coat, other]); await M.L.idle({ max: 3000 }); assert.deepEqual(M.frame([coat, other]), ['coat', 'other coat']); assert.deepEqual(M.log.drawn.map((x) => x[1]), ['with a picture|ctx', 'plain|ctx']);
    for (const [k, v] of M.R._nodes.nodeBuilderCache) assert.equal(v.vertexShader, 'v' + k); assert.equal(M.log.inStep, 0); assert.ok(M.L.stats().stale >= 1);
    // (and changed in the middle of being written, between two slices)
    const N = made(); try { N.L.install(N.R, N.city); N.L.on(); const c = N.thing('c', 'one'), write = N.R._nodes.getForRenderAsync; N.R._nodes.getForRenderAsync = async function (ro, rest) { const p = write.call(this, ro, rest); c.material.look = 'two'; c.material.version++; N.R._nodes.getForRenderAsync = write; return p; };
      N.frame([c]); await N.L.idle({ max: 3000 }); N.frame([c]); await N.L.idle({ max: 3000 }); assert.deepEqual(N.frame([c]), ['c']); assert.equal(N.log.drawn[0][1], 'two|ctx'); for (const [k, v] of N.R._nodes.nodeBuilderCache) assert.equal(v.vertexShader, 'v' + k); } finally { N.done(); }
  } finally { M.done(); }
});

test("a shader written in slices is its own material's, whatever the frames in between drew", async () => {
  const clock = { t: 0 }, M = made({ clock }); try {
    // (three's: one node for "this material's map", handed each material's in turn; and the text is put together last)
    const ref = { node: { value: null }, reference: null, updateReference(b) { this.reference = b.material; }, updateValue() { this.node.value = this.reference.map; } }, N = M.R._nodes; M.R.debug = { onNodeBuilderCreated: null };
    N.getForRenderAsync = async function (ro, rest) { const b = { material: ro.material, nodes: new Set([ref, { node: 1 }]) }; M.R.debug.onNodeBuilderCreated(b, ro); ref.updateReference(b); ref.updateValue(); for (let i = 0; i < 3; i++) { clock.t += 50; await rest(); } const s = { vertexShader: 'v' + ref.node.value, fragmentShader: 'f' + ro.initialCacheKey }; M.log.texts++; this.nodeBuilderCache.set(ro.initialCacheKey, s); ro._nodeBuilderState = s; return (N.get(ro).nodeBuilderState = s); };
    M.L.install(M.R, M.city); M.L.on(); const bag = M.thing('bag', 'leather'); bag.material.map = 'leather, filtered'; M.frame([bag]);
    const others = setInterval(() => { ref.node.value = 'another, nearest'; }, 1); assert.equal(await M.L.idle({ max: 1e9 }), true); clearInterval(others);
    assert.deepEqual([...N.nodeBuilderCache.values()].map((s) => s.vertexShader), ['vleather, filtered']); assert.deepEqual(M.frame([bag]), ['bag']);
  } finally { M.done(); }
});

test("a warm-up goes through the same queue, for the city's picture when none is named, and takes what is hidden or out of view too", async () => {
  const M = made(); try {
    const pic = { name: 'the city' }, outputs = { name: 'one' }; M.L.install(M.R, M.city, { target: () => pic, mrt: () => outputs }); M.L.on();
    const crew = { visible: true, children: [], traverse(f) { f(this); for (const c of this.children) c.traverse(f); } }, coat = M.thing('coat', 'fur'), car = M.thing('car', 'blue'), two = M.thing('second car', 'blue'); coat.visible = false; car.frustumCulled = true; crew.children = [coat, car, two];
    await M.R.compileAsync(crew, 'cam', M.city); assert.equal(coat.visible, false); assert.equal(car.frustumCulled, true, 'both put back'); assert.equal(M.R._renderTarget, null); assert.deepEqual(M.log.at, [pic, pic], 'built with the picture they are drawn into');
    coat.visible = true; car.frustumCulled = false; assert.deepEqual(M.frame([coat, car, two]), ['coat', 'car', 'second car']); assert.equal(M.log.inStep, 0); assert.equal(M.log.three, undefined);
  } finally { M.done(); }
});

test('it gives way to three: in a scene it was not given, in a shadow, where it is off; and never goes in without all it needs', async () => {
  const M = made(); try {
    M.L.install(M.R, M.city); M.L.on(); const sky = { isScene: true, name: 'PMREM', overrideMaterial: null }; assert.deepEqual(M.frame([M.thing('sky', 'blue')], sky), ['sky'], 'a picture drawn once has all of it in');
    assert.deepEqual(M.frame([M.thing('shade', 'depth')], { isScene: true, name: 'storyrun-set-cut', overrideMaterial: {} }), ['shade']); M.log.inStep = 0;
    assert.deepEqual(M.frame([M.thing('lamp', 'brass')], { isScene: true, name: 'storyrun-set-cut', overrideMaterial: null }), [], "a story's room is one of its own"); assert.deepEqual(M.frame([M.thing('sign', 'neon')], { isScene: true, name: 'StreetMirror', overrideMaterial: null }), []);
    M.L.off(); assert.deepEqual(M.frame([M.thing('late', 'new')]), ['late']);
    const N = made(); try { N.R.backend.isWebGPUBackend = false; assert.equal(N.L.install(N.R, N.city), false); assert.equal(N.L.on(), false); delete N.R._pipelines.isReady; N.R.backend.isWebGPUBackend = true; assert.equal(N.L.install(N.R, N.city), false, 'another three'); } finally { N.done(); }
    const O = made({ search: '?late=0' }); try { assert.equal(O.L.install(O.R, O.city), false); } finally { O.done(); }
  } finally { M.done(); }
});

test('its picture made anew while it waits, a tile laid out again or the canvas resized: it waits for that, and is drawn', async () => {
  const M = made(), tile = { depth: true, depthTexture: {}, textures: [{}], kind: 'depth32float', toString: () => 'tile' }; M.R.backend.utils = { getCurrentDepthStencilFormat: (c) => c.kind, getCurrentColorFormat: (c) => c.kind }; try {
    M.L.install(M.R, M.city); M.L.on(); M.R._currentRenderContext = tile; const skin = M.thing('skin', 'skin'); tile.kind = undefined; assert.deepEqual(M.frame([skin]), []);
    await M.wait(150); assert.equal(M.log.later, 0, 'nothing asked of the card while nobody can say what for'); assert.ok(M.L.pending > 0); tile.kind = 'depth32float'; assert.equal(await M.L.idle({ max: 3000 }), true); assert.deepEqual(M.frame([skin]), ['skin']);
    // (let go for longer than it waits: given up, so nobody who waits for the queue is kept; and asked for again by the first frame that draws it)
    const hair = M.thing('hair', 'hair'); tile.kind = undefined; assert.deepEqual(M.frame([hair]), []); const t0 = Date.now(); assert.equal(await M.L.idle({ max: 4000 }), true); assert.ok(Date.now() - t0 < 2500); tile.kind = 'depth32float';
    assert.deepEqual(M.frame([hair]), []); assert.equal(await M.L.idle({ max: 3000 }), true); assert.deepEqual(M.frame([hair]), ['hair']); assert.ok(M.L.stats().again >= 1);
  } finally { M.done(); }
});

test('refused by the card once: asked for again, and drawn; refused for good, it is not asked for at every frame', async () => {
  const M = made(); try {
    M.L.install(M.R, M.city); M.L.on(); const make = M.R.backend.createRenderPipeline; let no = 1, asked = 0;
    const eyes = M.thing('eyes', 'eyes'), P = M.R._pipelines, get0 = P.getForRender.bind(P); P.getForRender = function (ro, list) { asked++; if (no > 0) { no--; P.get(ro).pipeline = undefined; list?.push(new Promise((r) => setTimeout(r, 2))); return undefined; } return get0(ro, list); }; void make;
    assert.deepEqual(M.frame([eyes]), []); await M.L.idle({ max: 3000 }); assert.deepEqual(M.frame([eyes]), []); await M.L.idle({ max: 3000 }); assert.deepEqual(M.frame([eyes]), ['eyes']);
    const bad = M.thing('bad', 'bad'); no = 1e9; asked = 0; for (let i = 0; i < 12; i++) { assert.deepEqual(M.frame([bad]), []); await M.L.idle({ max: 3000 }); } assert.ok(asked >= 2 && asked <= 4, `${asked}`);
  } finally { M.done(); }
});

test('dry: what a pass would draw is asked for and none of it drawn', async () => {
  const M = made(); try {
    M.L.install(M.R, M.city); M.L.on(); const a = M.thing('a', 'x'), b = M.thing('b', 'y'); let seen = null; M.L.dry(() => { seen = M.frame([a, b]); }); assert.deepEqual(seen, []); assert.ok(M.L.pending > 0); await M.L.idle({ max: 3000 }); M.L.dry(() => { seen = M.frame([a, b]); }); assert.deepEqual(seen, []); assert.deepEqual(M.frame([a, b]), ['a', 'b']); assert.equal(M.log.inStep, 0);
  } finally { M.done(); }
});

test("the names of three's it leans on are those of the version the page loads", { skip: !process.env.THREE_MIN && 'THREE_MIN=<three.webgpu.min.js of the pinned version> to check' }, () => {
  const t = readFileSync(process.env.THREE_MIN, 'utf8'); for (const n of ['_renderObjectDirect', '_createObjectPipeline', '_precompilationState', 'nodeBuilderCache', 'getForRenderAsync', 'getForRenderCacheKey', 'initialCacheKey', 'initialGeometryCacheKey', 'needsGeometryUpdate', 'createRenderObject', 'getChainMap', 'updateSharedForRender', '_getRenderCacheKey', 'deleteVertexState', '_nodeBuilderState', '_activeCubeFace', '_activeMipmapLevel', '_callDepth']) assert.ok(t.includes(n), n);
  const pin = /three\.js@([0-9a-f]{40})\/build\/three\.webgpu\.min\.js/.exec(readFileSync(new URL('index.html', ROOT), 'utf8')); assert.equal(pin?.[1], 'bc7d0b3c3838d5da9495b5e603afd77ed3154d57', 'another three: read its RenderObjects.get and _renderObjectDirect against late-shaders.js, then this line');
});

test('the page pins the three this was written against', () => {
  const pin = /"three\/webgpu": "[^"]*three\.js@([0-9a-f]{40})\//.exec(readFileSync(new URL('index.html', ROOT), 'utf8'));
  assert.equal(pin?.[1], 'bc7d0b3c3838d5da9495b5e603afd77ed3154d57', "another three: read its RenderObjects.get and Renderer._renderObjectDirect against late-shaders.js's get() and draw() first");
});
