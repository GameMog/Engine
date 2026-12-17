(function () {
// cities/sf/js/street-mist.js (Goonstown, 16 Dec 2026): the night air. Every lamp and sign in the damp dark has light round
// it, in the air itself, and that is what makes a night street deep: the near glow in front of the far one, all of it
// behind whatever stands nearer. A point light's light scattered toward the eye along a ray has a closed form (the air
// taken as even): for a lamp h off the ray and b along it, seen to a wall L away,
//     (atan((L - b) / h) + atan(b / h)) / h
// so each pixel sums it for the N nearest lights, no marching, no noise to hide, in one pass at SCALE of the picture's
// size, ending at what the city drew there. The player's own headlamps are a beam, not a point: a few steps along the ray
// inside their cone. Put over the frame after its fog (post-processing.js), before the exposure and the bloom.
// Built only where the road's mirror is (StreetMirror.wanted). API, window.NYC.StreetMist:
//   wanted(), render(renderer, app) after the city's picture (main.js), tex (the picture), U.k,
//   set({ k, haze, lights, scale, beams }), add(id, fn): more lights, fn(put) each frame: put(x, y, z, r, g, b, power, size, down)
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, Loop, uniform, uniformArray, texture, uv, vec2, vec3, vec4, float, int, mix, max, min, clamp, smoothstep, length, dot, normalize, atan, sqrt, exp, sin, fract, floor } = T;
const MAX = 32, REACH = 210;
const wanted = () => !!window.NYC.StreetMirror?.wanted();
const U = { k: uniform(0), here: uniform(0), haze: uniform(1), n: uniform(0, 'int'), t: uniform(0),
  invP: uniform(new THREE.Matrix4()), world: uniform(new THREE.Matrix4()), eye: uniform(new THREE.Vector3()),
  beamAt: uniform(new THREE.Vector3()), beamTo: uniform(new THREE.Vector3(0, 0, 1)), beam: uniform(0) };
const P4 = Array.from({ length: MAX }, () => new THREE.Vector4()), C4 = Array.from({ length: MAX }, () => new THREE.Vector4());
let aP = null, aC = null;
const standIn = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); standIn.minFilter = standIn.magFilter = THREE.LinearFilter; standIn.generateMipmaps = false; standIn.needsUpdate = true;
const tex = texture(standIn);
const S = { on: false, scale: 0.5, lights: 28, beams: true, n: 0, ms: 0, sources: new Map() };
let rt = null, quad = null, w0 = 0, h0 = 0; const _size = new THREE.Vector2(), _cc = new THREE.Color();

// (a slow drift in the air: two sheets of smooth noise passing through each other, so the glow breathes and is never a disc)
const value = Fn(([p]) => { const i = floor(p), f = fract(p), u = f.mul(f).mul(float(3).sub(f.mul(2))), h = (q) => fract(sin(dot(q, vec2(127.1, 311.7))).mul(43758.5453)); return mix(mix(h(i), h(i.add(vec2(1, 0))), u.x), mix(h(i.add(vec2(0, 1))), h(i.add(vec2(1, 1))), u.x), u.y); });
function build(src) {
  rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  aP = uniformArray(P4, 'vec4'); aC = uniformArray(C4, 'vec4');
  const tDepth = texture(src.depthTexture);
  const m = new THREE.NodeMaterial(); m.name = 'StreetMist'; m.depthTest = m.depthWrite = false;
  m.fragmentNode = Fn(() => {
    const at = uv(), z = tDepth.sample(at).r.toVar(), ndc = vec2(at.x.mul(2).sub(1), float(1).sub(at.y.mul(2)));
    const v = U.invP.mul(vec4(ndc, max(z, 0.0000008), 1)).toVar(), vp = v.xyz.div(v.w).toVar();
    const L = min(length(vp), REACH).toVar(), d = normalize(U.world.mul(vec4(vp, 0)).xyz).toVar();
    const sum = vec3(0).toVar();
    Loop({ start: int(0), end: U.n, type: 'int', condition: '<' }, ({ i }) => {
      const p = aP.element(i), c = aC.element(i), q = p.xyz.sub(U.eye).toVar(), b = dot(q, d).toVar();
      // (size: how big the light itself is, so it has a soft heart and not a spike; a lamp's hood sends its light down)
      const size = p.w.abs(), h = sqrt(max(dot(q, q).sub(b.mul(b)), 0.0).add(size.mul(size))).toVar();
      const run = atan(L.sub(b).div(h)).add(atan(b.div(h)));
      const near = d.mul(clamp(b, 0.0, L)).sub(q), drop = near.y.div(length(near).add(0.2));
      const hood = mix(float(1), smoothstep(0.35, -0.55, drop).mul(0.85).add(0.15), smoothstep(0.0, 0.001, p.w));
      sum.addAssign(c.rgb.mul(run.div(h)).mul(hood));
    });
    // (the headlamps' beam: eight steps down the ray, the light in the cone falling off with its square)
    If(U.beam.greaterThan(0.001), () => {
      const far = min(L, 46.0), jit = fract(sin(dot(at, vec2(12.9898, 78.233))).mul(43758.5453)), acc = float(0).toVar();
      Loop({ start: int(0), end: int(8), type: 'int', condition: '<' }, ({ i }) => {
        const s = far.mul(float(i).add(jit).div(8)), x = U.eye.add(d.mul(s)).sub(U.beamAt), r = length(x).add(0.6), k = dot(x.div(r), U.beamTo);
        acc.addAssign(smoothstep(0.90, 0.985, k).mul(exp(r.mul(-0.045))).div(r.mul(0.35).add(1.0)));
      });
      sum.addAssign(vec3(1.0, 0.93, 0.8).mul(acc.mul(far).div(8)).mul(U.beam));
    });
    const air = value(vec2(d.x.mul(3.1).add(d.y.mul(1.7)).add(U.eye.x.mul(0.012)).add(U.t.mul(0.018)), d.z.mul(3.1).sub(d.y.mul(2.3)).add(U.eye.z.mul(0.012)).sub(U.t.mul(0.011)))).mul(0.5).add(0.72);
    return vec4(sum.mul(air).mul(U.haze), 1);
  })();
  quad = new THREE.QuadMesh(m);
}

// the lights nearest what he is looking at: those ahead before those behind, each eased out toward the edge of its reach so
// none appears or goes with a step
let n = 0; const cand = [], pool = []; let used = 0; const _f = new THREE.Vector3(), _c = new THREE.Vector3();
function put(x, y, z, r, g, b, power = 1, size = 0.4, down = false) {
  const dx = x - _c.x, dy = y - _c.y, dz = z - _c.z, d = Math.hypot(dx, dy, dz); if (d > REACH) return; const ahead = dx * _f.x + dy * _f.y + dz * _f.z; if (ahead < -18) return;
  const o = pool[used] || (pool[used] = {}); used++; o.x = x; o.y = y; o.z = z; o.r = r; o.g = g; o.b = b; o.p = power; o.s = down ? size : -size; o.d = d + Math.max(0, 8 - ahead) * 2.4; cand.push(o);
}
function render(renderer, app) {
  U.here.value = 0; if (!S.on || !(U.k.value > 0.001)) return false; const sp = app.postFX?.scenePass, src = sp?.renderTarget; if (!src?.depthTexture) return false;
  const t0 = performance.now(); if (!rt) build(src); const cam = sp.camera || app.cameraSystem.camera, SL = window.NYC.StreetLight;
  U.invP.value.copy(cam.projectionMatrixInverse); U.world.value.copy(cam.matrixWorld); _c.setFromMatrixPosition(cam.matrixWorld); U.eye.value.copy(_c); cam.getWorldDirection(_f); U.t.value = (t0 / 1000) % 4096;
  cand.length = 0; used = 0; const W = SL ? [1.0, 0.64, 0.32] : null;
  if (SL) SL.eachLamp(_c.x - 130 + _f.x * 70, _c.z - 130 + _f.z * 70, _c.x + 130 + _f.x * 70, _c.z + 130 + _f.z * 70, (l) => put(l.x, l.y - 0.15, l.z, W[0], W[1], W[2], 1.15, 0.5, true));
  for (const fn of S.sources.values()) { try { fn(put); } catch (e) { /* one source never stops the others */ } }
  cand.sort((a, b) => a.d - b.d); const N = Math.min(S.lights, MAX, cand.length), edge = cand.length > N ? cand[N].d : REACH;
  for (let i = 0; i < N; i++) { const o = cand[i], k = o.p * Math.min(1, Math.max(0, (edge - o.d) / (edge * 0.3 + 1))); P4[i].set(o.x, o.y, o.z, o.s); C4[i].set(o.r * k, o.g * k, o.b * k, 1); }
  U.n.value = N; n = N;
  // (his headlamps, from the car as it stands)
  const cm = app.controllerManager, e = cm?.getActiveEntity?.(), inCar = S.beams && cm?.activeMode === 'car' && e?.mesh?.visible; U.beam.value += ((inCar ? 0.05 : 0) - U.beam.value) * 0.1;
  if (inCar) { const h = e.heading, z1 = e.body?.z1 || 2.3; U.beamAt.value.set(e.position.x + Math.sin(h) * z1, e.position.y + 0.65, e.position.z + Math.cos(h) * z1); const M = window.NYC.StreetMirror.U.plane.value, s = -(Math.sin(h) * M.x + Math.cos(h) * M.z) / (M.y || 1); U.beamTo.value.set(Math.sin(h), s - 0.045, Math.cos(h)).normalize(); }
  renderer.getDrawingBufferSize(_size); const hh = Math.max(180, Math.min(620, Math.round(_size.y * S.scale))), ww = Math.max(2, Math.round(_size.x * hh / Math.max(1, _size.y))); if (ww !== w0 || hh !== h0) { w0 = ww; h0 = hh; rt.setSize(ww, hh); }
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear }; try { renderer.autoClear = true; renderer.setMRT(null); renderer.setRenderTarget(rt); quad.render(renderer); tex.value = rt.texture; U.here.value = 1; } finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
function set(o = {}) { if (o.k != null) { U.k.value = Math.max(0, Math.min(1, +o.k || 0)); S.on = U.k.value > 0; } if (Number.isFinite(o.haze)) U.haze.value = o.haze; if (o.lights >= 0) S.lights = Math.min(MAX, o.lights | 0); if (o.scale > 0) S.scale = o.scale; if (o.beams != null) S.beams = !!o.beams; return stats(); }
const stats = () => ({ on: S.on, k: U.k.value, haze: U.haze.value, lights: n, size: [w0, h0], ms: +S.ms.toFixed(2), frames: S.n });
// (over the frame: its glow, in scene light)
const over = () => Fn(() => { const c = vec3(0).toVar(); If(U.k.mul(U.here).greaterThan(0.001), () => { c.assign(tex.sample(T.screenUV).rgb.mul(U.k).mul(U.here)); const C = window.NYC.StreetBlur; if (C && C.onCard) c.mulAssign(float(1).sub(C.onCard(T.screenUV))); /* (not over a caller's picture) */ }); return c; })();
// (another scene in the pass, a room, a call's grid: the street's air stays outside)
const away = () => { U.here.value = 0; };
window.NYC.StreetMist = { wanted, render, away, set, stats, over, tex, U, add: (id, fn) => { S.sources.set(id, fn); return () => S.sources.delete(id); }, get rt() { return rt; } };
})();
