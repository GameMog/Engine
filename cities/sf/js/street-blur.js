(function () {
// cities/sf/js/street-blur.js (Goonstown, 16 Dec 2026): speed in the lens. At 70 mph the street smeared nowhere: every brick
// as sharp as parked. A camera's shutter is open for part of the frame: each pixel's own point of the street, worked out
// from the depth, is found again in the last frame's view, and the picture is gathered along the way it came. The street
// streams past and what he looks at stays still: the car he drives, and the cars he is after, boxes in the world whose
// own pixels are left as they are (they move with the lens; the street does not).
// Off at a cut, in a set room, standing still, and where the system asks for reduced motion. Built only where the road's
// mirror is.
// And the same glass held still: in a cutscene the lens has a focus, focus(metres), on whoever is speaking (runner.js), and
// what stands off it goes soft, a lamp or a sign behind them a disc of its own light. One gather at half the picture's size
// (out from each pixel in a sunflower, a neighbour counted where its own disc reaches this far, the near edge of a shoulder
// let out over what is sharp behind it), laid back over the sharp picture by how far off the focus each point is.
// API, window.NYC.StreetBlur: wanted(), source(tex) -> the node the frame's grade reads, render(renderer, app)
// after the city's picture (main.js), set({ k, shutter }), boxes: fn() -> [{ x, y, z, hx, hy, hz, h }] (MAX of them), cut()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, Loop, uniform, uniformArray, texture, uv, vec2, vec3, vec4, float, int, max, min, clamp, smoothstep, length, dot, abs, sin, fract, step } = T;
const MAX = 4, TAPS = 9;
let calm = false; try { const q = matchMedia('(prefers-reduced-motion: reduce)'); calm = q.matches; q.addEventListener?.('change', (e) => { calm = e.matches; }); } catch (e) { /* old */ }
const wanted = () => !!window.NYC.StreetMirror?.wanted();
const U = { k: uniform(0), now: uniform(new THREE.Matrix4()), was: uniform(new THREE.Matrix4()), most: uniform(0.045), n: uniform(0, 'int'), eye: uniform(new THREE.Vector3()) };
const A4 = Array.from({ length: MAX }, () => new THREE.Vector4()), B4 = Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, 0, 1)); let aA = null, aB = null;
const S = { on: false, k: 0, shutter: 0.5, n: 0, ms: 0, drew: false };
let rt = null, quad = null, tOut = null, tIn = null, tDepth = null, have = false; const _size = new THREE.Vector2(), _vp = new THREE.Matrix4(), _was = new THREE.Matrix4(), _p = new THREE.Vector3(), _pw = new THREE.Vector3(), _q = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _s = new THREE.Vector3(), _inv = new THREE.Matrix4();

function source(t) { tOut = texture(t); tIn = t; return tOut; }
function build(src) {
  rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  aA = uniformArray(A4, 'vec4'); aB = uniformArray(B4, 'vec4'); tDepth = texture(src.depthTexture); const tC = texture(src.textures[0]);
  const m = new THREE.NodeMaterial(); m.name = 'StreetBlur'; m.depthTest = m.depthWrite = false;
  m.fragmentNode = Fn(() => {
    const at = uv(), mid = tC.sample(at).toVar(), z = tDepth.sample(at).r.toVar(), out = mid.toVar();
    // (now: this frame's clip space to the last one's by way of the world: one matrix)
    const ndc = vec4(at.x.mul(2).sub(1), float(1).sub(at.y.mul(2)), max(z, 0.0000005), 1), w4 = U.now.mul(ndc).toVar(), P = w4.xyz.div(w4.w).toVar();
    // (and nothing nearer than arm's length is the street: a caller's picture on the car's screen, which stands at the lens,
    // wagmi/storyrun/vcall-draw.js)
    const still = step(length(P.sub(U.eye)), 1.8).toVar();
    Loop({ start: int(0), end: U.n, type: 'int', condition: '<' }, ({ i }) => {
      const a = aA.element(i), b = aB.element(i), d = P.sub(a.xyz), x = d.x.mul(b.w).sub(d.z.mul(b.z)), y = d.z.mul(b.w).add(d.x.mul(b.z));
      still.assign(max(still, step(abs(x), b.x).mul(step(abs(y), b.y)).mul(step(abs(d.y), a.w)).mul(step(0.0000001, z))));
    });
    const c = U.was.mul(vec4(P, 1)).toVar(), was = c.xy.div(max(c.w, 0.01)), uvWas = vec2(was.x.mul(0.5).add(0.5), float(0.5).sub(was.y.mul(0.5)));
    const v = at.sub(uvWas).mul(U.k).toVar(), len = length(v).toVar(); v.mulAssign(min(float(1), U.most.div(max(len, 0.00001))));
    If(still.lessThan(0.5).and(len.greaterThan(0.0009)), () => {
      const jit = fract(sin(dot(at, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5), sum = mid.rgb.toVar(), w = float(1).toVar();
      Loop({ start: int(0), end: int(TAPS), type: 'int', condition: '<' }, ({ i }) => {
        const q = at.sub(v.mul(float(i).add(0.5).add(jit).div(TAPS).sub(0.5))), on = clamp(q, 0.001, 0.999), zi = tDepth.sample(on).r;
        // (nothing nearer than this point lends it colour: the car's edge does not bleed into the street behind it)
        const g = float(1).sub(smoothstep(z.mul(1.12), z.mul(1.35).add(0.0000005), zi));
        sum.addAssign(min(tC.sample(on).rgb, vec3(24)).mul(g)); w.addAssign(g);
      });
      out.assign(vec4(sum.div(w), mid.a));
    });
    return out;
  })();
  quad = new THREE.QuadMesh(m);
}
// ------------------------------------------------------------------ the focus
const L = { f: null, k: 0, on: false, open: 0.0165, drew: 0 }, UL = { f: uniform(3), open: uniform(0.0165), nf: uniform(new THREE.Vector2(0.35, 60000)), k: uniform(0), px: uniform(new THREE.Vector2(1, 1)) };
let rtH = null, rtD = null, quadH = null, quadD = null, quadC = null;
function buildLens(src) {
  const half = () => new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rtH = half(); rtD = half();
  const tC = texture(src.textures[0]), tH = texture(rtH.texture), tZ = texture(src.depthTexture), tD = texture(rtD.texture), MAXR = 9.5; // (px of the half picture)
  // (the picture at half its size first, each of its points the mean of sixteen: gathered from that, a disc fills in whole
  // instead of as a spray of dots)
  { const m = new THREE.NodeMaterial(); m.name = 'LensHalf'; m.depthTest = m.depthWrite = false; m.fragmentNode = Fn(() => { const at = uv(), e = vec2(0.5).div(UL.px), c = (x, y) => min(tC.sample(at.add(vec2(x, y).mul(e))).rgb, vec3(16)); return vec4(c(-0.5, -0.5).add(c(0.5, -0.5)).add(c(-0.5, 0.5)).add(c(0.5, 0.5)).mul(0.25), 1); })(); quadH = new THREE.QuadMesh(m); }
  // (metres off; the disc a point that far is drawn as, px of the half picture, behind the focus + and before it -; a face's own depth all sharp)
  // (what stands at the lens itself is a picture on the screen, a caller's: sharp whatever the focus is on)
  const far = (at) => { const d = max(tZ.sample(at).r, 0.0000001); return T.select(d.greaterThan(0.9), UL.f, UL.nf.x.mul(UL.nf.y).div(UL.nf.x.add(d.mul(UL.nf.y.sub(UL.nf.x))))); };
  const disc = (z) => { const o = z.sub(UL.f), q = UL.f.add(T.sign(o).mul(max(abs(o).sub(UL.f.mul(0.07).add(0.16)), 0))); return clamp(UL.open.mul(UL.px.y).mul(float(1).div(UL.f).sub(float(1).div(max(q, 0.12)))), -MAXR, MAXR).mul(UL.k); };
  const g = new THREE.NodeMaterial(); g.name = 'LensGather'; g.depthTest = g.depthWrite = false;
  g.fragmentNode = Fn(() => {
    const at = uv(), zc = far(at).toVar(), c0 = disc(zc).toVar(), mine = abs(c0).toVar(), sum = tH.sample(at).rgb.toVar(), w = float(1).toVar(), nearW = float(0).toVar(), r = float(1).toVar(), a = float(0).toVar();
    const texel = vec2(1).div(UL.px);
    Loop({ start: int(0), end: int(46), type: 'int', condition: '<' }, () => {
      const q = clamp(at.add(vec2(T.cos(a), sin(a)).mul(r).mul(texel)), 0.001, 0.999), zi = far(q).toVar(), ci = disc(zi).toVar(), size = abs(ci).toVar();
      // (a point behind this one spreads no further over it than this one is itself out of focus: a sharp face keeps its edge)
      size.assign(T.select(zi.greaterThan(zc.mul(1.02)), min(size, mine.mul(2)), size));
      const m = smoothstep(r.sub(0.6), r.add(0.6), size); sum.addAssign(T.mix(sum.div(w), tH.sample(q).rgb, m)); w.addAssign(1);
      nearW.addAssign(m.mul(step(0.4, ci.negate())));
      r.addAssign(float(0.98).div(r)); a.addAssign(2.39996323);
    });
    return vec4(sum.div(w), clamp(nearW.div(w).mul(2.2), 0, 1));
  })();
  quadD = new THREE.QuadMesh(g);
  const c = new THREE.NodeMaterial(); c.name = 'LensLay'; c.depthTest = c.depthWrite = false;
  c.fragmentNode = Fn(() => { const at = uv(), e = vec2(0.85).div(UL.px), d = (x, y) => tD.sample(at.add(vec2(x, y).mul(e))), sharp = tC.sample(at), soft = d(-1, -0.4).add(d(0.4, -1)).add(d(1, 0.4)).add(d(-0.4, 1)).mul(0.25), off = abs(disc(far(at))); return vec4(T.mix(sharp.rgb, soft.rgb, max(smoothstep(0.35, 1.5, off), soft.a)), sharp.a); })();
  quadC = new THREE.QuadMesh(c);
}
// the lens drawn over the picture just made, the city's or a set's; its eye the pass's own
function lens(renderer, app) {
  const sp = app.postFX?.scenePass, src = sp?.renderTarget, cam = sp?.camera; if (!tOut || !src || !cam?.isPerspectiveCamera || !(L.f > 0)) return false;
  if (!rt) build(src); if (!rtD) buildLens(src);
  renderer.getDrawingBufferSize(_size); if (rt.width !== _size.x || rt.height !== _size.y) rt.setSize(_size.x, _size.y); const h = Math.max(2, Math.min(720, _size.y >> 1)), w = Math.max(2, Math.round(_size.x * h / _size.y)); if (rtD.width !== w || rtD.height !== h) { rtD.setSize(w, h); rtH.setSize(w, h); }
  UL.f.value = L.f; UL.open.value = L.open * Math.min(1.6, Math.max(0.6, 40 / (cam.fov || 40))); UL.k.value = 1; UL.px.value.set(w, h); UL.nf.value.set(cam.near, cam.far);
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear }; try { renderer.autoClear = true; renderer.setMRT(null); renderer.setRenderTarget(rtH); quadH.render(renderer); renderer.setRenderTarget(rtD); quadD.render(renderer); renderer.setRenderTarget(rt); quadC.render(renderer); tOut.value = rt.texture; S.drew = true; L.drew++; } finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; }
  have = false; return true;
}
// metres to what is sharp, or null: no focus, everything is
function focus(m, { open } = {}) { L.f = m > 0.2 && Number.isFinite(m) ? m : null; if (Number.isFinite(open)) L.open = open; L.at = performance.now(); }
const focused = () => L.f != null && (!!window.WAGMI?.cutscene || performance.now() - L.at < 400); // (asked again every frame while a shot is up; a scene paused, or held on its last frame, keeps it)

// ------------------------------------------------------------------ the grain of the picture
// (on a screen of two pixels to a point the canvas has one and a quarter, looks.js: the rest is the browser's stretching, and soft.
// What stands out from its four neighbours stands out a little more, never past the brightest or the darkest of them, so no
// edge has a ring round it; none of it where the canvas is as fine as the screen)
const uCrisp = uniform(0), crisp = (src) => Fn(() => {
  const c = src.rgb.toVar();
  If(uCrisp.greaterThan(0.01), () => {
    const at = T.screenUV, e = vec2(1).div(T.screenSize), even = (v) => v.div(max(v.r, max(v.g, v.b)).add(1)), near = (x, y) => even(max(tOut.sample(at.add(e.mul(vec2(x, y)))).rgb, vec3(0))).toVar();
    const a = even(max(c, vec3(0))).toVar(), n = near(0, -1), s = near(0, 1), w = near(-1, 0), o = near(1, 0), lo = min(a, min(min(n, s), min(w, o))), hi = max(a, max(max(n, s), max(w, o)));
    const b = clamp(a.add(a.sub(n.add(s).add(w).add(o).mul(0.25)).mul(uCrisp)), lo, hi).toVar(); c.assign(b.div(max(float(1).sub(max(b.r, max(b.g, b.b))), 0.002)));
  });
  return c;
})();
function fine(renderer) { const k = renderer.getPixelRatio?.() || 1, d = window.devicePixelRatio || 1; uCrisp.value = d > k + 0.02 ? Math.min(0.75, 0.75 * (d / k - 1)) : 0; }

let last = 0;
function render(renderer, app) {
  fine(renderer);
  if (focused() && lens(renderer, app)) return true;
  const sp = app.postFX?.scenePass, src = sp?.renderTarget; if (!tOut || !src) return false; const cam = sp.camera || app.cameraSystem.camera, t0 = performance.now(), dt = Math.min(0.1, Math.max(0.002, (t0 - last) / 1000)); last = t0;
  _vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); cam.matrixWorld.decompose(_p, _q, _s);
  // (a cut: the lens somewhere else, or turned hard round: nothing to smear from)
  const cut = !have || _p.distanceTo(_pw) > 6 + 70 * dt || Math.abs(_q.dot(_qw)) < 0.985, want = S.on && !calm && !cut ? S.k : 0;
  U.k.value = want * S.shutter * Math.min(2, (1 / 60) / dt) ; U.was.value.copy(_was); U.now.value.copy(_inv.copy(_vp).invert());
  U.eye.value.copy(_p); const moving = want > 0 && _p.distanceTo(_pw) > 0.006; _was.copy(_vp); _pw.copy(_p); _qw.copy(_q); have = true;
  if (!moving) { if (S.drew) { tOut.value = src.textures[0]; S.drew = false; } return false; }
  if (!rt) build(src);
  const bx = (window.NYC.StreetBlur.boxes?.() || []).slice(0, MAX); bx.forEach((b, i) => { A4[i].set(b.x, b.y, b.z, b.hy); B4[i].set(b.hx, b.hz, Math.sin(b.h), Math.cos(b.h)); }); U.n.value = bx.length;
  renderer.getDrawingBufferSize(_size); if (rt.width !== _size.x || rt.height !== _size.y) rt.setSize(_size.x, _size.y);
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear }; try { renderer.autoClear = true; renderer.setMRT(null); renderer.setRenderTarget(rt); quad.render(renderer); tOut.value = rt.texture; S.drew = true; } finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
// (another scene in the pass, a room, a call's grid: its own picture, never the street's last blurred one)
function away(app, renderer) { if (renderer) fine(renderer); if (renderer && focused() && lens(renderer, app)) return; const src = app?.postFX?.scenePass?.renderTarget; if (tOut && src && S.drew) { tOut.value = src.textures[0]; S.drew = false; } have = false; }
function set(o = {}) { if (o.k != null) { S.k = Math.max(0, Math.min(1, +o.k || 0)); S.on = S.k > 0; } if (Number.isFinite(o.shutter)) S.shutter = o.shutter; return stats(); }
const stats = () => ({ on: S.on, k: S.k, shutter: S.shutter, drew: S.drew, focus: L.f, lens: L.drew, calm, ms: +S.ms.toFixed(2), frames: S.n });
window.NYC.StreetBlur = { wanted, source, crisp, render, away, focus, set, stats, U, boxes: null, cut: () => { have = false; } };
})();
