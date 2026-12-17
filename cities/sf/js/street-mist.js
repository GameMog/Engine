(function () {
// cities/sf/js/street-mist.js (Goonstown, 16 Dec 2026): light in the night's air. The fog (street-sky.js) had its colour from
// the town as a whole, and a lamp hung in it as if in a clear room. Damp air round a lamp is lit by it: a soft ball of
// light, brighter under the head than over it, and round a neon sign its own colour. Worked out, not marched: how much of a
// lamp's light the air sends to the lens along one line of sight has an answer in closed form (two arctangents, of how near
// the line passes the lamp and how far it goes), so each lamp is one small quad in one draw.
//
// They are drawn just after the city, into a small picture of their own (H px high whatever the screen's), each line of sight
// ending at what the city's own depth has there, so a car or a corner in front of a lamp stands dark against its light; the
// post pass lays the picture over the frame with the fog, matched by distance so the light keeps to its side of an edge.
//
// Built only for a world that asks (as street-mirror.js), on WebGPU on a computer; nothing is drawn while k is 0.
// API, window.NYC.StreetMist:
//   wanted()             a world asked for it, on a machine for it
//   at(dist) -> vec3     the lit air before a point dist metres off, for the post pass (street-sky.js over)
//   set({ k, s, lamp })  how much; how much of its light a metre of air sends on; the lamps' strength
//   add(id, fn, live)    lights of somebody's own (the signs, neon.js): fn(put, x, z, range); put({ x, y, z, R, e, r, g, b, down }). live:
//                        ones that move (the law's, streetlife.js), asked for every frame and not five times a second
//   warm(app)            its shaders made behind the cover
//   stats()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, uniform, texture, attribute, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, abs, length, dot, exp, sqrt, atan, floor, fract, screenUV, positionGeometry, varying, select } = T;
const wanted = () => !!window.NYC.StreetMirror?.wanted();
const H = 288, CAP = 240, RANGE = 190, FAR = 2600;
const U = {
  k: uniform(0), s: uniform(0.022), lamp: uniform(1), haze: uniform(0.002), size: uniform(new THREE.Vector2(2, 2)),
  view: uniform(new THREE.Matrix4()), proj: uniform(new THREE.Vector4(1, 1, 0, 0)), z: uniform(new THREE.Vector2(0, 1)), up: uniform(new THREE.Vector3(0, 1, 0)), // the lens: its way in, its spread, its depth, which way is up in it
};
const S = { k: 0, n: 0, ms: 0, count: 0, sources: new Map(), w: 0, h: 0 };
// (a filtered stand-in until the picture is drawn: three writes the sampling into the shader by what is there when it is built)
const standIn = new THREE.DataTexture(new Uint16Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); standIn.minFilter = standIn.magFilter = THREE.LinearFilter; standIn.generateMipmaps = false; standIn.needsUpdate = true;
const tM = texture(standIn);

// ---------------------------------------------------------------- the post pass's side
// the four nearest of the picture's pixels, those that looked as far as this one counting most
const at = (dist) => {
  const p = screenUV.mul(U.size).sub(0.5).toVar(), i = floor(p).toVar(), f = fract(p).toVar(), sum = vec3(0).toVar(), w = float(0).toVar();
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const m = tM.sample(i.add(vec2(a + 0.5, b + 0.5)).div(U.size)).level(0).toVar();
    const k = (a ? f.x : float(1).sub(f.x)).mul(b ? f.y : float(1).sub(f.y)).add(0.02).div(abs(m.a.sub(dist)).div(dist.mul(0.06).add(0.4)).add(0.05)).toVar();
    sum.addAssign(m.rgb.mul(k)); w.addAssign(k);
  }
  return sum.div(w);
};

// ---------------------------------------------------------------- the picture
let rt = null, scene = null, cam = null, aP = null, aC = null, geo = null;
function build(app) {
  rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rt.texture.name = 'StreetMist';
  const depthTex = app.postFX.scenePass.renderTarget.depthTexture;
  // (how far the city goes on that way, m: its depth as the post pass reads it)
  const goes = (ndc, st, line) => { const z = texture(depthTex, st).r; return select(z.lessThanEqual(0), float(FAR), min(U.z.y.div(z.add(U.z.x)).mul(length(line)), FAR)); };
  const line = (ndc) => vec3(ndc.add(U.proj.zw).mul(U.proj.xy), -1);
  const base = new THREE.NodeMaterial(); base.name = 'StreetMistFar'; base.depthTest = base.depthWrite = false; base.vertexNode = vec4(positionGeometry.xy, 0.5, 1);
  { const ndc = varying(positionGeometry.xy); base.fragmentNode = Fn(() => vec4(0, 0, 0, goes(ndc, vec2(ndc.x.mul(0.5).add(0.5), float(0.5).sub(ndc.y.mul(0.5))), line(ndc))))(); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), base); back.frustumCulled = false; back.renderOrder = 0;
  geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const dyn = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; }; aP = dyn(); aC = dyn(); geo.setAttribute('aP', aP); geo.setAttribute('aC', aC); geo.instanceCount = 0;
  const m = new THREE.NodeMaterial(); m.name = 'StreetMistLamp'; m.depthTest = m.depthWrite = false; m.transparent = true; m.side = THREE.DoubleSide;
  m.blending = THREE.CustomBlending; m.blendEquation = m.blendEquationAlpha = THREE.AddEquation; m.blendSrc = m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  // aP: where it hangs, and how far its light is followed; aC: its colour, and how big it is (its sign: under 0, a lamp that throws down)
  const P = attribute('aP', 'vec4'), C = attribute('aC', 'vec4'), c = U.view.mul(vec4(P.xyz, 1)).xyz.toVar(), R = P.w, far = length(c);
  // (the edges of a ball as the lens sees it, side to side and up and down)
  const edge = (u, w, p, o) => { const q2 = max(u.mul(u).add(w.mul(w)), 0.0001), si = R.div(sqrt(q2)), co = sqrt(max(q2.sub(R.mul(R)), 0).div(q2)), w1 = w.mul(co).sub(u.mul(si)), w0 = w.mul(co).add(u.mul(si)), inside = q2.lessThanEqual(R.mul(R));
    return vec2(select(inside.or(w0.lessThan(0.05)), float(-1.2), clamp(u.mul(co).sub(w.mul(si)).div(max(w0, 0.05)).div(p).sub(o), -1.2, 1.2)), select(inside.or(w1.lessThan(0.05)), float(1.2), clamp(u.mul(co).add(w.mul(si)).div(max(w1, 0.05)).div(p).sub(o), -1.2, 1.2))); };
  const w = c.z.negate(), ex = edge(c.x, w, U.proj.x, U.proj.z), ey = edge(c.y, w, U.proj.y, U.proj.w), spot = vec2(mix(ex.x, ex.y, positionGeometry.x), mix(ey.x, ey.y, positionGeometry.y));
  // (the fog before it)
  const down = C.w.lessThan(0), fog = exp(U.haze.mul(far).pow(2).negate());
  const seen = fog.mul(smoothstep(RANGE, RANGE * 0.7, far)).mul(smoothstep(-0.2, 0.6, w.div(R)));
  m.vertexNode = select(w.lessThan(R.negate()), vec4(2, 2, 2, 1), vec4(spot, 0.5, 1));
  const vN = varying(spot), vB = varying(vec4(c, R)), vC = varying(vec4(C.rgb.mul(seen), abs(C.w))), vD = varying(select(down, float(1), float(0)));
  m.fragmentNode = Fn(() => {
    const ray = line(vN).toVar(), len = length(ray).toVar(), dir = ray.div(len).toVar(), L = goes(vN, vec2(vN.x.mul(0.5).add(0.5), float(0.5).sub(vN.y.mul(0.5))), ray).toVar();
    const b = dot(vB.xyz, dir).toVar(), off = vB.xyz.sub(dir.mul(b)).toVar(), h2 = dot(off, off).toVar(), R2 = vB.w.mul(vB.w), rim = max(float(1).sub(h2.div(R2)), 0).toVar();
    // (followed no further than its own reach either way, so it ends without an edge)
    const reach = sqrt(max(R2.sub(h2), 0)), h = sqrt(h2.add(vC.w.mul(vC.w))).toVar(), s1 = clamp(L.sub(b), reach.negate(), reach), s0 = clamp(b, reach.negate(), reach);
    const lit = atan(s1.div(h)).add(atan(s0.div(h))).div(h).toVar();
    // (a street lamp throws down: what passes under its head is in its cone, what passes over it has only its glow)
    const under = dot(off, U.up).div(h), cone = mix(float(1), smoothstep(-0.35, 0.85, under).mul(0.95).add(0.16), vD);
    return vec4(vC.rgb.mul(max(lit, 0)).mul(cone).mul(rim.mul(rim)).mul(U.s).mul(U.k).mul(0.0796), 0);
  })();
  const lamps = new THREE.Mesh(geo, m); lamps.frustumCulled = false; lamps.renderOrder = 1;
  scene = new THREE.Scene(); scene.add(back, lamps); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
}
let count = 0; const tired = [];
function put(p) { if (count >= CAP) return; const i = count++ * 4, A = aP.array, B = aC.array; A[i] = p.x; A[i + 1] = p.y; A[i + 2] = p.z; A[i + 3] = p.R || 8; B[i] = p.r; B[i + 1] = p.g; B[i + 2] = p.b; B[i + 3] = (p.e || 0.4) * (p.down ? -1 : 1); }
function gather(x, z) {
  count = 0; tired.length = 0; const L = window.NYC.StreetLight, k = 100 * U.lamp.value;
  L?.eachLamp?.(x - RANGE, z - RANGE, x + RANGE, z + RANGE, (l) => { if (Math.hypot(l.x - x, l.z - z) > RANGE) return; const y = l.o.instanceMatrix.array[l.i * 16 + 13]; if (Math.abs(y - l.y) > 0.6) return; if (l.f < 0.09 && count < CAP) tired.push({ i: count * 4, f: l.f, k }); put({ x: l.x, y: l.y + 0.2, z: l.z, R: 13, e: 0.45, r: k, g: 0.72 * k, b: 0.42 * k, down: true }); });
  for (const s of S.sources.values()) if (!s.live) { try { s.fn(put, x, z, RANGE); } catch (e) { /* one source never stops the others */ } }
  still = count; for (const a of [aP, aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, CAP * 4); a.needsUpdate = true; } geo.instanceCount = S.count = count;
}
// (what moves, after what stands)
let still = 0;
function moving(x, z) {
  let any = S.count !== still; for (const s of S.sources.values()) if (s.live) any = true; if (!any) return; count = still;
  for (const s of S.sources.values()) if (s.live) { try { s.fn(put, x, z, RANGE); } catch (e) { /* nor here */ } }
  if (count === still && S.count === still) return; for (const a of [aP, aC]) a.needsUpdate = true; geo.instanceCount = S.count = count;
}
// (one lamp in eleven has a tired ballast, street-light.js: the air round it goes with its pool on the road)
function flicker(t) { if (!tired.length) return; const B = aC.array; for (const l of tired) { const q = window.NYC.StreetLight.dip(l.f, t); B[l.i] = l.k * q; B[l.i + 1] = 0.72 * l.k * q; B[l.i + 2] = 0.42 * l.k * q; } aC.needsUpdate = true; }
const _cc = new THREE.Color(), _up = new THREE.Vector3(), _s = new THREE.Vector2(); let gatherAt = 0;
function render(renderer, app, lens, now = false) {
  if ((!(S.k > 0.001) && !now) || !app?.postFX?.scenePass) return false;
  const t0 = performance.now(); if (!rt) build(app);
  renderer.getDrawingBufferSize(_s); const w = Math.max(2, Math.round(H * _s.x / Math.max(1, _s.y))); if (w !== S.w) { S.w = w; S.h = H; rt.setSize(w, H); U.size.value.set(w, H); }
  const p = lens.projectionMatrix.elements, e = lens.matrixWorld.elements; U.view.value.copy(lens.matrixWorldInverse); U.proj.value.set(1 / p[0], 1 / p[5], p[8], p[9]); U.z.value.set(p[10], p[14]);
  U.up.value.copy(_up.set(0, 1, 0).transformDirection(lens.matrixWorldInverse)); U.haze.value = window.NYC.StreetSky?.U.haze.value ?? 0.002;
  if (!now && t0 - gatherAt > 180) { gatherAt = t0; gather(e[12], e[14]); } if (!now) moving(e[12], e[14]); flicker(t0 / 1000);
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear, c: renderer.getClearAlpha() }; renderer.getClearColor(_cc);
  try { renderer.autoClear = true; renderer.setClearColor(0x000000, 0); renderer.setMRT(null); renderer.setRenderTarget(rt); renderer.render(scene, cam); tM.value = rt.texture; }
  finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; renderer.setClearColor(_cc, R0.c); }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
// (drawn right after the city, once its depth is there, whatever lens it was drawn with; never after a set's room)
let hooked = null;
function hook(app) {
  const sp = app?.postFX?.scenePass; if (!sp || hooked === sp) return; hooked = sp; const draw = sp.updateBefore.bind(sp);
  sp.updateBefore = (frame) => { const r = draw(frame); if (S.k > 0.001 && sp.scene === app.scene) { try { render(frame.renderer, app, sp.camera); } catch (e) { console.warn('[streets] mist', e); set({ k: 0 }); } } return r; };
}
// (its shaders made ahead of its first night, streets.js: one empty frame of it)
function warm(app) { if (!wanted() || rt || !app?.postFX?.scenePass?.renderTarget?.depthTexture) return; try { build(app); hook(app); geo.instanceCount = 1; render(app.renderer, app, app.cameraSystem.camera, true); gatherAt = 0; } catch (e) { console.warn('[streets] mist', e); } }
function set(o = {}) { if (o.k != null) { S.k = Math.max(0, Math.min(1, +o.k || 0)); U.k.value = S.k; if (S.k > 0) hook(window.__NYC_APP); else tM.value = standIn; /* (not its last picture, stuck to the glass) */ } if (Number.isFinite(o.s)) U.s.value = o.s; if (Number.isFinite(o.lamp)) U.lamp.value = o.lamp; return stats(); }
const stats = () => ({ k: S.k, s: U.s.value, lights: S.count, size: [S.w, S.h], ms: +S.ms.toFixed(2), frames: S.n });
window.NYC.StreetMist = { wanted, at, set, warm, stats, U, add: (id, fn, live = false) => { S.sources.set(id, { fn, live }); return () => S.sources.delete(id); }, get rt() { return rt; } };
})();
