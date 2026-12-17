(function () {
// cities/sf/js/late-shaders.js (Goonstown, 16 Dec 2026): no shader is built inside a frame of play. A thing drawn for the
// first time (a story's car, the people in it, a shop's front, a new material driving into the road's mirror) had its
// shader written and compiled in that very frame, one after another, with the picture frozen: 13.8 s the first time the
// street's mirror came on, 15 s as a chase's crew took their seats, on a machine that had never drawn them. Here such a
// thing is left out of the picture until its shader is ready; the shader is made beside the game (a few ms of script a
// frame, the compile off the graphics thread), and the thing is drawn from then on. It comes a moment late; the game does
// not stop for it. A thing whose material changes while it stands there (a lamp's light put on a car's paint) keeps its
// old look until the new one is in.
//
// It stands in for two of three.js's own steps (the pinned version's: RenderObjects.get, and the draw that follows it) and
// gives way to them, unchanged, wherever it is off: in every world but one that asks for the night streets
// (StreetMirror.wanted), behind the loading screen before the city is up, in a shadow's pass, in a scene it was not given.
// compileAsync() over a scene it has goes through the same queue, each shader with the target and the outputs it was
// asked for (three reads those when it gets to the shader, by when they were another pass's).
// API, window.NYC.LateShaders:
//   install(renderer, scene, { target(), mrt() }) -> true   put in, off; false where it cannot be (WebGL 2, another three). The
//                     last: what the city is drawn into, for a compileAsync() that does not say
//   on()/off()        play: nothing built in a frame / as three has it
//   has(scene), add(scene)   whether a scene is one of those it works in; another one that is drawn every frame
//   hurry(on, who)    the screen is covered: make shaders at full speed, not between frames (until all who said so take it back)
//   press(on)         somebody waits for what he asked for (a chase about to begin, runner.js settle): more of each frame for it
//   room(ms)          what the game's own frame took of the processor: a slice is what that leaves, 2 to 6 ms
//   dry(fn)           run fn with nothing drawn, only what is missing put in the queue (the look's passes, before the title)
//   idle({ max, told }) -> Promise<bool>     until nothing is waiting (false: gave up after max ms); told(how many are left)
//   breath()          heavy work of somebody else's in pieces: await one between two of them (null where there is nothing to wait for)
//   need(roots)       people, or whatever a scene's shot is about: never left out of one. What was not ready in time is made in the
//                     frame that needs it, as three has it: a moment's stop on the cut, and not a shot with nobody in it
//   live, pending, waiting(), stats()
const S = { on: false, hurry: false, press: 0, dry: false, busy: 0, flying: 0, made: 0, until: 0, late: 0, built: 0, taken: 0, stale: 0, swaps: 0, toggles: 0, ms: 0, worst: 0, skipped: 0, forced: 0, force: false, inStep: 0, again: 0, collect: null };
let SLICE = 4; const SLICE_PRESSED = 9, SLICE_COVERED = 14, TWINS = 24, FLYING = 6, FLYING_PRESSED = 12; // (ms of script a frame in play; while the story waits for it; behind a cover, and not only one a frame. Changed materials looked at a frame. Compiles at once in play, where each takes a core from the game; and while waited for)
// (ms a frame of play gives to things whose shader is there but that were never drawn yet, each with its buffers and bindings to
// make: a street corner's worth at once was a quarter of a second. The city's own picture, and its reflections)
const ROOM = 9, ROOM_MIRROR = 3; let room = ROOM, roomMirror = ROOM_MIRROR, fresh = null;
let R = null, O = null, N = null, P = null, G = null, B = null, T = null, city = null, home = null;
const hurried = new Set(), scenes = new WeakSet(), K = [null, null, null, null], first = [], second = [], kinds = new Map(); // (the city's own picture first, then its reflections)

const FULL = 2, SHARED = 1, NONE = 0; // (three's RenderObjectRefreshType)
const now = () => performance.now();
const task = (() => { const c = typeof MessageChannel === 'function' ? new MessageChannel() : null, q = []; if (c) c.port1.onmessage = () => q.shift()?.(); return () => new Promise((r) => { if (c) { q.push(r); c.port2.postMessage(0); } else setTimeout(r, 0); }); })();
// (in play, a slice of the time after each frame's own work; a tab out of view gets no frames, so never only those)
const slot = async () => {
  if (!S.hurry && typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) await new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120); });
  await task(); S.until = now() + (S.hurry ? SLICE_COVERED : S.press > 0 ? SLICE_PRESSED : SLICE);
};

// ---------------------------------------------------------------- what is ready
// (the city, its reflections, street-mirror.js, and a story's rooms, storyrun/sets.js: scenes drawn every frame. Not one drawn
// once for a picture to keep, a sky's reflection, a call's tile put together: what it left out would stay out)
const has = (scene) => scenes.has(scene) || (!!scene && scene.isScene === true && /^(Street|storyrun-set-)/.test(scene.name || '') && (scenes.add(scene), true));
// its shader's text and its pipeline there already (its own, or another's of the same kind)
function ready(ro) {
  const st = N.get(ro).nodeBuilderState || N.nodeBuilderCache.get(N.getForRenderCacheKey(ro)); if (!st) return false;
  let p = P.get(ro).pipeline;
  if (!p) { const v = P.programs.vertex.get(st.vertexShader), f = P.programs.fragment.get(st.fragmentShader); if (!v || !f) return false; p = P.caches.get(P._getRenderCacheKey(ro, v, f)); }
  return !!p && R.backend.get(p).pipeline != null;
}
// (the city's own picture, or a room's, not a reflection's)
// (a reflection's until the city itself asks for it: the two share it, and the mirror is drawn first)
const main = (ro) => ro.mcMain === true || (ro.mcMain = !home || R._renderTarget === home.target());
const promote = (ro) => { if (ro.mcMain === true || !main(ro) || !ro.mcJob || ro.mcTwinOf !== undefined) return; const i = second.indexOf(ro.mcJob); ro.mcJob.q = first; if (i >= 0) { second.splice(i, 1); first.push(ro.mcJob); } };
const left = (ro) => S.hurry || S.dry || (main(ro) ? room : roomMirror) > 0;
// (those that wait for the same shader: one of them has it made, and the rest are drawn as it comes in)
function kindOf(ro) { const m = ro.material, k = `${N.getForRenderCacheKey(ro)}|${m.side}|${m.blending}|${m.transparent}|${m.depthWrite}|${m.depthTest}|${m.colorWrite}`; let g = kinds.get(k); if (!g) kinds.set(k, (g = { ready: false, lead: null })); return g; }
// (its shader made by now, for another like it: all that is left is its own buffers, which a frame can do. Not where a picture
// of its own has still to go to the card)
const take = (ro) => same(ro) && ready(ro) && !ro.getBindings().some((g) => g.bindings.some((b) => b.isSampledTexture && unsent(b.texture)));
const counted = (ro) => B.has(ro) && B.get(ro).initialized === true;
// a thing to be made: kept out of the picture till it is, with all that its pass had set when it was asked for
function wait(ro, passId, there = false) {
  ro.mcLate = true; S.late++; const kind = kindOf(ro); if (there) kind.ready = true;
  const j = { ro, kind, side: ro.material.side, target: R._renderTarget, mrt: R._mrt, face: R._activeCubeFace, mip: R._activeMipmapLevel, open: false, done: null }; j.promise = new Promise((r) => { j.done = r; });
  ro.mcJob = j; const kill = ro.onDispose;
  // (one let go before it was ever made: three would make it first, only to count what it holds)
  ro.onDispose = () => {
    // (three's own letting go takes it off the count of the buffers it shares with the rest, the lens's and the lamps': one that
    // never had its bindings made was never on it, and the count would run out under the others)
    ro.mcDead = true; if (counted(ro)) return kill();
    G.deleteVertexState(ro); P.delete(ro); N.delete(ro); if (ro.mcTwinOf === undefined) O.getChainMap(passId).delete(ro.getChainArray()); O._renderObjects.delete(ro);
  };
  j.near = near(ro); j.q = main(ro) && ro.mcTwinOf === undefined ? first : second; j.q.push(j); work(); return j;
}
// (the picture a thing is for has no textures of its own just now: grown, shrunk or let go and not drawn into since, as a call's
// tile is laid out anew or the canvas changes. Its kind cannot be told to the card, which refuses the shader; and refused once, the
// thing was never seen again: a caller without skin, eyes or hair)
const adrift = (ro) => { try { const c = ro.context, u = R.backend.utils; return (c.depth === true && !!c.depthTexture && u.getCurrentDepthStencilFormat(c) === undefined) || (!!c.textures && c.textures.length > 0 && u.getCurrentColorFormat(c) === undefined); } catch (e) { return false; } };
// (drawn again after it was given up, or refused: asked for again. One the card will not have for its own sake, three times and no more)
function again(ro) {
  const j = ro.mcJob; if (j.lost === 'refused' && (j.refused = (j.refused || 0) + 1) > 3) return; j.lost = null; j.tries = 0; j.after = 0; S.again++;
  j.target = R._renderTarget; j.mrt = R._mrt; j.face = R._activeCubeFace; j.mip = R._activeMipmapLevel; j.promise = new Promise((r) => { j.done = r; }); j.q.push(j); work();
}
// (how far off it stands, the nearest made first; a thing of many in one, or one with no size known, as if it were here)
const _c = { x: 0, y: 0, z: 0 };
function near(ro) {
  const o = ro.object, b = o.isInstancedMesh ? null : o.geometry && o.geometry.boundingSphere, c = ro.camera && ro.camera.matrixWorld; if (!b || !c) return 0;
  const e = o.matrixWorld.elements, m = c.elements, p = b.center; _c.x = e[0] * p.x + e[4] * p.y + e[8] * p.z + e[12] - m[12]; _c.y = e[1] * p.x + e[5] * p.y + e[9] * p.z + e[13] - m[13]; _c.z = e[2] * p.x + e[6] * p.y + e[10] * p.z + e[14] - m[14];
  return Math.max(0, Math.hypot(_c.x, _c.y, _c.z) - b.radius);
}
const free = (j) => !(j.after > now()) && (j.kind.ready || !j.kind.lead || j.ro.mcDead === true), later = (q) => q.some((j) => j.after > now());
function pick(q) { let k = -1; for (let i = 0; i < q.length; i++) if (free(q[i]) && (k < 0 || q[i].near < q[k].near)) k = i; if (k < 0) return null; const j = q[k]; q[k] = q[q.length - 1]; q.pop(); return j; }

// ---------------------------------------------------------------- the two steps of three's
function get(object, material, scene, camera, lightsNode, context, clip, passId) {
  if (!S.on || R._precompilationState || scene.overrideMaterial || !has(scene)) return O.mcGet(object, material, scene, camera, lightsNode, context, clip, passId);
  const map = O.getChainMap(passId); K[0] = object; K[1] = material; K[2] = context; K[3] = lightsNode;
  let ro = map.get(K);
  if (ro === undefined) { ro = O.mcGet(object, material, scene, camera, lightsNode, context, clip, passId); const there = ready(ro); if (!there || !left(ro)) wait(ro, passId, there); else fresh = ro; return ro; }
  ro.camera = camera; ro.updateClipping(clip); if (ro.mcLate === true) { promote(ro); return ro; }
  let force = false;
  if (ro.needsGeometryUpdate) { ro.setGeometry(object.geometry); if (ro.initialGeometryCacheKey !== ro.getGeometryCacheKey()) force = true; }
  if (ro.version !== material.version || ro.needsUpdate || force) {
    const t = ro.mcTwin;
    if (t !== undefined && t !== null) {
      if (t.mcDead) { ro.mcTwin = null; return ro; }
      if (t.mcLate && !P.isReady(t)) { if (t.mcJob.lost) again(t); if (!t.mcJob.kind.ready || !left(ro) || !take(t)) return ro; S.taken++; fresh = t; }
      // (the new look is in: it takes the old one's place)
      ro.mcTwin = null; t.mcLate = false; t.mcTwinOf = undefined; ro.dispose(); map.set([object, material, context, lightsNode], t); S.swaps++; return t;
    }
    if (S.made >= TWINS) return ro; // (more changed at once than a frame can look at: the rest next frame)
    S.made++;
    if (ro.initialCacheKey === ro.getCacheKey()) { ro.version = material.version; return ro; }
    if (force) { ro.dispose(); ro = O.mcGet(object, material, scene, camera, lightsNode, context, clip, passId); if (!ready(ro)) wait(ro, passId); return ro; } // (other corners altogether: the old shader cannot draw it)
    const n = O.createRenderObject(N, G, R, object, material, scene, camera, lightsNode, context, clip, passId); n.drawRange = object.geometry.drawRange; n.group = ro.group;
    n.mcMain = ro.mcMain; if (ready(n)) { n.mcTwinOf = undefined; ro.dispose(); map.set([object, material, context, lightsNode], n); S.swaps++; return n; }
    n.mcTwinOf = ro; const kill = n.onDispose; n.onDispose = () => { n.mcDead = true; if (n.mcTwinOf === undefined && counted(n)) return kill(); G.deleteVertexState(n); P.delete(n); if (counted(n)) B.deleteForRender(n); N.delete(n); O._renderObjects.delete(n); };
    ro.mcTwin = n; wait(n, passId);
  }
  return ro;
}
function draw(object, material, scene, camera, lightsNode, group, clip, passId) {
  fresh = null; const ro = this._objects.get(object, material, scene, camera, lightsNode, this._currentRenderContext, clip, passId);
  ro.drawRange = object.geometry.drawRange; ro.group = group; let t0 = fresh === ro ? now() : 0;
  let forced = false;
  if (ro.mcLate === true) {
    if (P.isReady(ro)) { ro.mcLate = false; ro.mcJob = null; }
    // (one half made just now, between two frames, is left to it: it is the next to come in)
    else if (must.has(object) && !S.dry && !S.hurry && ro.mcJob && !ro.mcJob.open && ro.mcTwinOf === undefined && main(ro) && !!window.WAGMI?.cutscene) { ro.mcLate = false; ro.mcJob = null; forced = S.force = true; S.forced++; }
    else if (ro.mcJob.lost) { again(ro); S.skipped++; return; }
    else if (ro.mcJob.kind.ready && left(ro)) { const t = now(); if (take(ro)) { ro.mcLate = false; ro.mcJob = null; S.taken++; t0 = t; } else { spend(ro, t); S.skipped++; return; } }
    else { S.skipped++; return; }
  }
  if (S.dry && S.on && has(scene)) return;
  if (this._currentRenderBundle !== null) { this.backend.get(this._currentRenderBundle).renderObjects.push(ro); ro.bundle = this._currentRenderBundle.bundleGroup; }
  // (from here as three has it: what changed since it was last drawn, then the draw)
  const kind = N.needsRefresh(ro);
  if (kind === FULL) { N.updateBefore(ro); G.updateForRender(ro); N.updateForRender(ro); B.updateForRender(ro); }
  else if (kind === SHARED) { N.updateBefore(ro); N.updateForRender(ro); B.updateSharedForRender(ro); }
  // (one whose compile is already on its way is waited for no more than one not begun: made again, here)
  try { P.updateForRender(ro); if (forced && ro.pipeline && !P.isReady(ro)) this.backend.createRenderPipeline(ro, null); } finally { if (forced) S.force = false; }
  if (P.isReady(ro)) { this.backend.draw(ro, this.info); if (kind !== NONE) N.updateAfter(ro); }
  if (t0) spend(ro, t0);
}
const must = new WeakSet(), need = (roots) => { for (const r of roots || []) r?.traverse?.((o) => { if (o.isMesh) must.add(o); }); };
const spend = (ro, t0) => { const d = now() - t0; if (main(ro)) room -= d; else roomMirror -= d; };

// ---------------------------------------------------------------- the work
function begin(j) {
  const ro = j.ro; open = j; j.was = [R._renderTarget, R._mrt, R._currentRenderContext, R._activeCubeFace, R._activeMipmapLevel, ro.material.side]; j.open = true;
  R._renderTarget = j.target; R._mrt = j.mrt; R._currentRenderContext = ro.context; R._activeCubeFace = j.face; R._activeMipmapLevel = j.mip; ro.material.side = j.side; R._callDepth++; j.t0 = now();
}
function finish(j) {
  if (!j.open) return; j.open = false; open = null; const w = j.was, ms = now() - j.t0; S.ms += ms; S.worst = Math.max(S.worst, ms);
  R._renderTarget = w[0]; R._mrt = w[1]; R._currentRenderContext = w[2]; R._activeCubeFace = w[3]; R._activeMipmapLevel = w[4]; j.ro.material.side = w[5]; R._callDepth--;
}
async function breathe(j) { if (now() < S.until) return; finish(j); await slot(); begin(j); own(j); }
// (the nodes that stand for "this material's map", "this material's colour" are one set for every material there is, each
// handed its own as it is drawn. The frames that went by in the middle of writing this shader left another's in them: its
// picture's kind would be written into this one's text (a sampler too many, and the card refuses it). So its own again)
function own(j) { const b = j.builder; if (b && b.nodes) for (const n of b.nodes) if (n.node && typeof n.updateReference === 'function' && typeof n.updateValue === 'function') { n.updateReference(b); n.updateValue(); } }
let open = null;
const unsent = (t) => !!t && !t.isRenderTargetTexture && !t.isDepthTexture && !t.isFramebufferTexture && !t.isStorageTexture && !t.isExternalTexture && t.version > 0 && t.image && t.image.complete !== false && T.get(t).initialized !== true;
// (three writes a shader in the same breath as it works out the key to keep it under. Here the thing may have changed while it
// waited its turn, a picture put on its material: built then, the new shader would be kept under the old one's key, and handed
// to whatever has that key by right. So one that is not as it was is let go, and asked for again as it is now)
const same = (ro) => ro.material.version === ro.version || ro.initialCacheKey === ro.getCacheKey();
// -> true while its pipeline is still being compiled: done(), when that is
async function build(j) {
  const ro = j.ro, list = []; if (!same(ro)) { S.stale++; ro.dispose(); return false; } ro.version = ro.material.version; begin(j);
  try {
    if (!N.get(ro).nodeBuilderState) {
      const key = N.getForRenderCacheKey(ro), v = ro.material.version, had = N.nodeBuilderCache.has(key); await N.getForRenderAsync(ro, () => breathe(j));
      if (ro.material.version !== v && !same(ro)) { if (!had) N.nodeBuilderCache.delete(key); S.stale++; finish(j); if (!ro.mcDead) ro.dispose(); return false; }
    }
    if (ro.mcDead) return false;
    // (its pictures one at a time, each a few ms of its own to hand over)
    for (const g of ro.getBindings()) for (const b of g.bindings) if (b.isSampledTexture && unsent(b.texture)) { T.updateTexture(b.texture); await breathe(j); if (ro.mcDead) return false; }
    G.updateForRender(ro); await breathe(j); if (ro.mcDead) return false;
    N.updateForRender(ro); B.updateForRender(ro); if (adrift(ro)) { j.lost = 'adrift'; return false; } P.getForRender(ro, list); S.built++;
  } finally { finish(j); }
  if (!list.length) { if (P.isReady(ro)) { j.kind.ready = true; return false; } if (S.flying) { soon.push(j); return true; } return false; } // (another's, the same to the letter, and still compiling)
  S.flying++; Promise.all(list).catch(() => {}).then(() => { S.flying--; landed(j); wake(); }); return true; // (its compile on its way)
}
const soon = [], landed = (j) => { if (j.ro.mcDead || P.isReady(j.ro)) j.kind.ready = true; else j.lost = 'refused'; if (j.kind.lead === j) j.kind.lead = null; j.done(); };
let sleeper = null;
function wake() {
  for (let i = soon.length; i--;) if (!S.flying || soon[i].ro.mcDead || P.isReady(soon[i].ro)) landed(soon.splice(i, 1)[0]);
  if (sleeper) { const f = sleeper; sleeper = null; f(); }
}
async function work() {
  if (S.busy) return; S.busy = 1;
  try {
    await slot();
    while (first.length || second.length) {
      const j = pick(first) || pick(second);
      // (all that is left waits for shaders on their way)
      if (!j) { if (S.flying) await new Promise((r) => { sleeper = r; }); else if (later(first) || later(second)) await new Promise((r) => setTimeout(r, 20)); else for (const x of [...first, ...second]) x.kind.lead = null; continue; }
      if (j.ro.mcDead || P.isReady(j.ro)) { j.done(); continue; }
      // (its picture being made anew: after a moment; half a second of that, and it is left until somebody draws it again)
      if (adrift(j.ro)) { if ((j.tries = (j.tries || 0) + 1) > 10) { j.lost = 'adrift'; j.done(); } else { j.after = now() + 50; j.q.push(j); } continue; }
      if (!j.kind.ready) j.kind.lead = j;
      while (S.flying >= (S.hurry || S.press > 0 ? FLYING_PRESSED : FLYING)) await new Promise((r) => { sleeper = r; });
      if (now() >= S.until) await slot();
      // (one that will not be made this way is three's again, in its next frame, rather than never seen)
      let away = false; try { away = await build(j); } catch (e) { console.warn('[late shaders]', j.ro.material?.name || j.ro.material?.type, e); j.ro.mcLate = false; } if (!away) { if (j.kind.lead === j) j.kind.lead = null; if (!j.lost && j.ro.mcLate === true && !j.ro.mcDead && !P.isReady(j.ro)) j.lost = 'refused'; j.done(); }
    }
  } finally { S.busy = 0; }
}
// (for the heavy work of others, in pieces: nothing to wait for where this is off, or while the screen is covered; else the next frame gone by)
const breath = () => (!S.on || S.hurry ? null : new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; setTimeout(r, 0); } }; requestAnimationFrame(go); setTimeout(go, 120); }));
const pending = () => first.length + second.length + soon.length + S.busy + S.flying;
async function idle({ max = 1e9, told = null } = {}) { const t0 = now(); while (pending()) { if (now() - t0 > max) return false; told?.(pending()); await new Promise((r) => setTimeout(r, 8)); } return true; }

// (all of a thing in view and none of it hidden, for the moment three takes to list it: it lists only what the lens would see
// now, so a car warmed round the corner, or a coat not put on yet, had nothing made for it. The trees, who look at every
// camera that asks, are kept out of it) -> puts it back
function shown(o, into) {
  const was = []; o.traverse((x) => { if (x.isLight || x.isScene || (x.visible && !x.frustumCulled)) return; was.push(x, x.visible, x.frustumCulled); x.visible = true; x.frustumCulled = false; });
  const before = into.onBeforeRender; into.onBeforeRender = () => {};
  return () => { into.onBeforeRender = before; for (let i = 0; i < was.length; i += 3) { was[i].visible = was[i + 1]; was[i].frustumCulled = was[i + 2]; } };
}

// ---------------------------------------------------------------- putting it in
function install(renderer, scene, picture = null) {
  if (R) return R === renderer;
  const o = renderer && renderer._objects, n = renderer && renderer._nodes, p = renderer && renderer._pipelines;
  if (!renderer?.backend?.isWebGPUBackend || !o?.getChainMap || !o.createRenderObject || !n?.nodeBuilderCache || !n.getForRenderAsync || !p?.caches || !p.isReady || !p._getRenderCacheKey || typeof renderer._renderObjectDirect !== 'function' || typeof renderer._createObjectPipeline !== 'function' || !renderer._textures?.updateTexture) return false;
  let off = false; try { off = new URLSearchParams(location.search).get('late') === '0'; } catch (e) { /* no URL */ } if (off) return false;
  R = renderer; O = o; N = n; P = p; G = renderer._geometries; B = renderer._bindings; T = renderer._textures; city = scene; home = picture; scenes.add(scene);
  O.mcGet = O.get; O.get = get; R._renderObjectDirect = draw;
  // (the writer of the shader being made here, own())
  const told0 = R.debug?.onNodeBuilderCreated; if (R.debug) R.debug.onNodeBuilderCreated = (b, ro) => { told0?.(b, ro); if (open && open.ro === ro) open.builder = b; };
  // (a thing drawn a moment ago with other blending, or its other side: the same shader, a pipeline of its own. Made off the
  // frame, and it keeps the last one until then)
  const make = R.backend.createRenderPipeline;
  R.backend.createRenderPipeline = function (ro, promises) {
    if (promises || !S.on || S.force || !has(ro.scene) || ro.scene.overrideMaterial) { if (S.on && !promises) S.inStep++; return make.call(this, ro, promises); }
    const was = P.get(ro).pipeline, last = was ? this.get(was).pipeline : null, list = []; make.call(this, ro, list); S.toggles++;
    if (last && ro.pipeline) this.get(ro.pipeline).pipeline = last;
    S.flying += list.length; for (const q of list) q.catch(() => {}).then(() => { S.flying--; wake(); });
  };
  // (compileAsync() over one of these scenes: into the same queue)
  const queue = R._createObjectPipeline, compile = R.compileAsync;
  R._createObjectPipeline = function (object, material, sc, camera, lightsNode, group, clip, passId) {
    if (!S.on || sc.overrideMaterial || !has(sc)) return queue.call(this, object, material, sc, camera, lightsNode, group, clip, passId);
    // (one that is drawn already is left to its next frame: changed since, it keeps its old look till then)
    let ro = O.getChainMap(passId).get([object, material, this._currentRenderContext, lightsNode]);
    if (ro === undefined) { ro = O.mcGet(object, material, sc, camera, lightsNode, this._currentRenderContext, clip, passId); ro.drawRange = object.geometry.drawRange; ro.group = group; if (!ready(ro)) wait(ro, passId); }
    if (ro.mcJob && S.collect) { ro.mcJob.near = -1; S.collect.push(ro.mcJob.promise); } // (asked for by name: before what only came into view)
  };
  R.compileAsync = function (object, camera, into = null, told = null) {
    if (!S.on || !has(into || object)) return compile.call(this, object, camera, into, told);
    // (asked for with no target set, as most of the story's own warm-ups are, three makes it for the page's canvas, which the
    // city is never drawn into: the work was thrown away, and the thing made again in its first frame. Those mean the city's picture)
    const t0 = this._renderTarget, m0 = this._mrt, bare = t0 === null && home && (into || object) === city; if (bare) { this._renderTarget = home.target(); this._mrt = home.mrt(); }
    const back = shown(object, into || object), mine = S.collect = []; let p0 = null;
    try { p0 = compile.call(this, object, camera, into, told); } finally { S.collect = null; back(); if (bare) { this._renderTarget = t0; this._mrt = m0; } }
    // (and a turn of the page's loop after the last: the queue's next job may still be open, with the renderer in its hands)
    return p0.then(() => Promise.all(mine)).then(task);
  };
  // (the changed materials looked at, counted a frame at a time)
  const tick = () => { S.made = 0; room = ROOM; roomMirror = ROOM_MIRROR; requestAnimationFrame(tick); }; if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tick);
  return true;
}
function dry(fn) { const was = S.dry; S.dry = true; try { return fn(); } finally { S.dry = was; } }
// (what is waiting, by name: object / material, * in a reflection)
const waiting = () => [...first, ...second].map(({ ro }) => `${ro.object.name || ro.object.type}/${ro.material.name || ro.material.type}${ro.scene === city ? '' : '*'}`);
function stats() { return { on: S.on, pending: pending(), late: S.late, built: S.built, taken: S.taken, kinds: kinds.size, stale: S.stale, swaps: S.swaps, toggles: S.toggles, inStep: S.inStep, skipped: S.skipped, forced: S.forced, again: S.again, ms: Math.round(S.ms), worstMs: +S.worst.toFixed(1) }; }

window.NYC.LateShaders = { install, need, breath, waiting, has, add: (s) => { if (s) scenes.add(s); }, dry, idle, stats, room: (work) => { SLICE = Math.max(2, Math.min(6, 13 - work)); }, press: (on) => { S.press = Math.max(0, S.press + (on ? 1 : -1)); }, hurry: (on, who = '') => { if (on) hurried.add(who); else hurried.delete(who); S.hurry = hurried.size > 0; }, on: () => { if (R) S.on = true; return S.on; }, off: () => { S.on = false; }, get live() { return S.on; }, get pending() { return pending(); } };
})();
