(function () {
// cities/sf/js/street-blur.js (Goonstown, 16 Dec 2026): speed in the lens. At 70 mph the street smeared nowhere: every brick
// as sharp as parked. A camera's shutter is open for part of the frame: each pixel's own point of the street, worked out
// from the depth, is found again in the last frame's view, and the picture is gathered along the way it came. The street
// streams past and what he looks at stays still: the car he drives, and the cars he is after, boxes in the world whose
// own pixels are left as they are (they move with the lens; the street does not).
// Off at a cut, in a set room, standing still, and where the system asks for reduced motion. Built only where the road's
// mirror is. API, window.NYC.StreetBlur: wanted(), source(tex) -> the node the frame's grade reads, render(renderer, app)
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
    // (and nothing nearer than arm's length is the street: a caller's picture on the car's screen, drawn at the lens)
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
let last = 0;
function render(renderer, app) {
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
function away(app) { const src = app?.postFX?.scenePass?.renderTarget; if (tOut && src && S.drew) { tOut.value = src.textures[0]; S.drew = false; } have = false; }
function set(o = {}) { if (o.k != null) { S.k = Math.max(0, Math.min(1, +o.k || 0)); S.on = S.k > 0; } if (Number.isFinite(o.shutter)) S.shutter = o.shutter; return stats(); }
const stats = () => ({ on: S.on, k: S.k, shutter: S.shutter, drew: S.drew, calm, ms: +S.ms.toFixed(2), frames: S.n });
window.NYC.StreetBlur = { wanted, source, render, away, set, stats, U, boxes: null, cut: () => { have = false; } };
})();
