(function () {
// cities/sf/js/street-mirror.js (Goonstown, 16 Dec 2026): the wet road as a mirror. A soaked street at night is half the
// picture: the signs, the lit windows, the lamps and the cars' lights stand upside down in it. The road's own material had
// the pools and the film for that (tsl-materials.js roadWetMasks) and nothing to show in them below the high tier, so a
// soaked street drew as a flat black one.
//
// What it is: before the city's frame, the street drawn once more from the camera's mirror image under the road (a camera
// reflected in the road's plane at the player's car, the same lens), into a small target of its own: the buildings, the
// signs, the lamps and signals, the sky and the cars only, with no ground, no people, no effects. The road, its paint and
// the pavement look that picture up where they stand (their own point through the mirror camera), so it holds on a hill a
// little off the plane too. Two pictures of it: the sharp one, for standing water, and one drawn out along the view (two
// cheap passes at a quarter of its size), for the wet film on rough asphalt, which smears a light into the long streak a
// wet street has.
//
// It lists the street's objects in a scene of its own (they keep their parent: a scene's children are only walked), with
// the hemisphere light and no shadows, so the city's clustered lamps are not sized and filled again for it.
//
// Nothing of it is built unless a world asks (window.NYC.streetMirrorWanted, set from the address before the city's
// materials are made: index.html) on WebGPU on a computer, and U.k is 0 until the game turns it on (StreetMirror.set):
// the materials then take one branch on a uniform. API, window.NYC.StreetMirror:
//   wanted()                 the materials put the mirror's nodes in (decided once)
//   shade(P, o) -> vec3      the light the road sends back at P; o: { pool, film, fresnel } (nodes)
//   set({ k, scale, film, pool, every })   the knobs, live; k 0 stops drawing it
//   render(renderer, app)    from the scene pass, just before the city is drawn (main.js)
//   warm(renderer, app)      its pipelines built ahead of its first frame
//   stats()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, Loop, uniform, texture, vec2, vec3, vec4, float, int, mix, max, min, clamp, smoothstep, abs, length, dot, pow, exp, normalize, positionWorld, cameraPosition, uv, sin, cos, fract, floor, time } = T;

let _wanted = null;
function wanted() {
  if (_wanted === null) {
    const Q = window.NYC.quality;
    if (!Q || !Q.tier) return false;
    let off = false; try { off = new URLSearchParams(location.search).get('mirror') === '0'; } catch (e) { /* no URL */ }
    _wanted = !off && !!window.NYC.streetMirrorWanted && Q.backend !== 'webgl2' && !Q.phone;
  }
  return _wanted;
}

const U = {
  k: uniform(0),        // all of it: 0 off .. 1
  vp: uniform(new THREE.Matrix4()), // the mirrored camera's view-projection, of the picture in the target
  plane: uniform(new THREE.Vector4(0, 1, 0, 0)), // the road's plane: its normal, and its constant (n.P + w = m over it)
  film: uniform(0.9),   // the drawn-out picture on the wet film
  pool: uniform(1.15),  // the sharp one in standing water
  ripple: uniform(1),   // the water's own movement
  rain: uniform(0),     // 0..1: rings of falling rain in the pools
  fade: uniform(new THREE.Vector2(1.2, 4.5)), // m off the plane: whole .. gone
};
// (a stand-in for each picture until there is one: one each, or three binds the two reads as one texture, and filtered, as
// the targets are: three writes the sampling into the shader by what is there when it is built)
const standIn = () => { const t = new THREE.DataTexture(new Uint16Array([0, 0, 0, 0x3c00]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
const tSharp = texture(standIn()), tSoft = texture(standIn());

// ---------------------------------------------------------------- the materials' side
// a smooth cheap noise of its own (two octaves of value noise would cost the road more than the mirror's own samples)
const wave = (p, t) => sin(p.x.mul(1.9).add(p.y.mul(0.7)).add(t.mul(1.3))).add(sin(p.x.mul(-1.1).add(p.y.mul(2.3)).sub(t.mul(1.7)))).add(sin(p.x.mul(3.7).sub(p.y.mul(2.9)).add(t.mul(2.3))).mul(0.5)).mul(0.4);
const hash = (p) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453));
// a ring of falling rain in each 0.55 m cell, one at a time, its own clock: its slope across (x, z)
const rings = (p, t) => {
  const g = p.div(0.55), c = floor(g), f = fract(g).sub(0.5), h = hash(c), k = fract(t.mul(0.9).add(h.mul(7.13)));
  const o = vec2(hash(c.add(17.3)), hash(c.add(41.9))).sub(0.5).mul(0.5), d = f.sub(o), r = length(d).add(0.0001), R = k.mul(0.42);
  const w = sin(r.sub(R).mul(60)).mul(exp(abs(r.sub(R)).mul(-22))).mul(float(1).sub(k));
  return d.div(r).mul(w);
};
const shade = (P, { pool, film, fresnel }) => Fn(() => {
  const out = vec3(0).toVar();
  If(U.k.greaterThan(0.001), () => {
    const wet = max(pool, film).toVar();
    If(wet.greaterThan(0.01), () => {
      const off = abs(dot(U.plane.xyz, P).add(U.plane.w));
      const near = float(1).sub(smoothstep(U.fade.x, U.fade.y, off).mul(0.8)).mul(U.k).toVar(), clear = float(1).sub(smoothstep(0.35, 1.6, off));
      If(near.greaterThan(0.002), () => {
        const V = cameraPosition.sub(P).toVar(), D = length(V).toVar(), sinE = clamp(V.y.div(D), 0.02, 1), n = U.plane.xyz;
        // (off the plane a little, at a kerb or where the street bends away from it: where the reflected ray goes, not
        // this point's own place, the two the same on the plane itself)
        const ray = V.negate().div(D).toVar(), R = ray.sub(n.mul(dot(ray, n).mul(2))), far = min(off.mul(22), 26);
        const c = U.vp.mul(vec4(P.add(R.mul(far)), 1)).toVar(), q = c.xy.div(max(c.w, 0.001)).toVar();
        const at = vec2(q.x.mul(0.5).add(0.5), float(0.5).sub(q.y.mul(0.5))).toVar();
        // (the water's slope: long slow waves everywhere, finer ones close to, rings where it rains)
        const t = time, slope = vec2(wave(P.xz.mul(2.1), t), wave(P.zx.mul(2.4).add(7.7), t)).mul(0.0026).mul(U.ripple)
          .add(vec2(wave(P.xz.mul(9.3), t.mul(1.7)), wave(P.zx.mul(8.1).add(3.1), t.mul(1.9))).mul(0.0016).mul(smoothstep(26, 6, D)).mul(U.ripple)).toVar();
        If(U.rain.greaterThan(0.01).and(D.lessThan(30)), () => { slope.addAssign(rings(P.xz, t).mul(0.05).mul(U.rain).mul(smoothstep(30, 10, D))); });
        // (a slope tips the reflected ray twice as far: up and down by all of it, across by its share at a low angle)
        const jog = vec2(slope.x.mul(sinE).mul(1.2), slope.y.mul(2));
        const edge = smoothstep(0, 0.03, at.x).mul(smoothstep(1, 0.97, at.x));
        const soft = tSoft.sample(clamp(at.add(jog.mul(1.6)), 0.004, 0.996)).rgb.toVar();
        const sharp = mix(soft, tSharp.sample(clamp(at.add(jog), 0.002, 0.998)).rgb, clear);
        const F = clamp(fresnel, 0, 1);
        out.assign(sharp.mul(pool).mul(U.pool).mul(F.mul(0.94).add(0.06))
          .add(soft.mul(film).mul(float(1).sub(pool)).mul(U.film).mul(F.mul(0.72).add(0.05)))
          .mul(near).mul(edge.mul(0.8).add(0.2)));
      });
    });
  });
  return out;
})();

// ---------------------------------------------------------------- the picture
const S = { on: false, scale: 0.5, every: 1, n: 0, ms: 0, draws: 0, tris: 0, list: 0, w: 0, h: 0 };
let rt = null, rtA = null, rtB = null, quad = null, mA = null, mB = null, uSrcA = null, uSrcB = null, uPx = null;
let mscene = null, cam = null, mrt1 = null, listAt = -1, plain = null;
const _n = new THREE.Vector3(0, 1, 0), _pn = new THREE.Vector3(0, 1, 0), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _size = new THREE.Vector2(), _cc = new THREE.Color();
let planeY = null, planeW = 0;

function build() {
  const o = { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  rt = new THREE.RenderTarget(2, 2, { ...o, depthBuffer: true }); rt.texture.name = 'output';
  rtA = new THREE.RenderTarget(2, 2, o); rtB = new THREE.RenderTarget(2, 2, o);
  mscene = new THREE.Scene(); mscene.name = 'StreetMirror'; mscene.matrixWorldAutoUpdate = false; mscene.matrixAutoUpdate = false;
  cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false;
  mrt1 = T.mrt({ output: T.output });
  // the drawn-out picture: a long smear along the view (a sharp heart and a long tail, as rough wet stone spreads a
  // light), then a short one across it and along it again, at a quarter of the mirror's size
  uSrcA = texture(standIn()); uSrcB = texture(standIn()); uPx = uniform(new THREE.Vector2(1, 1));
  const smear = (src, along, n, sx, sy) => Fn(() => {
    const c = vec3(0).toVar(), w = float(0).toVar(), at = uv().toVar();
    Loop({ start: int(-n), end: int(n), type: 'int', condition: '<=' }, ({ i }) => {
      const f = float(i).div(n), g = along ? exp(f.mul(f).mul(-9)).mul(0.65).add(exp(f.mul(f).mul(-2.2)).mul(0.35)) : exp(f.mul(f).mul(-3));
      // (a peak's light held to 12 so one lamp's middle does not flash the whole streak from frame to frame)
      c.addAssign(min(src.sample(at.add(vec2(f.mul(sx), f.mul(sy)))).rgb, vec3(12)).mul(g)); w.addAssign(g);
    });
    return vec4(c.div(w), 1);
  })();
  mA = new THREE.NodeMaterial(); mA.name = 'StreetMirrorA'; mA.fragmentNode = smear(uSrcA, true, 9, 0, 0.17); mA.depthTest = mA.depthWrite = false;
  mB = new THREE.NodeMaterial(); mB.name = 'StreetMirrorB'; mB.fragmentNode = smear(uSrcB, false, 4, 0.014, 0.02); mB.depthTest = mB.depthWrite = false;
  quad = new THREE.QuadMesh(mA);
}

// What stands in the mirror: the city's buildings and landmarks, the signs, the lamps and the signals, the sky, and the
// cars. Gathered again about twice a second, since the game adds its cars as it goes
// (never anything that wears the road's, its paint's or the pavement's material: the target would be read while it is drawn)
const ROOTS = /^(SFLandmarks|SFTransit|HighwayTraffic|MainStreets|PlayerTaxiCar|neon-signs|neon-glow|neon-boards|neon-posts|lowsun-.*|wagmi-traffic-.*)$/;
const STREET = /^(LampHeads|SignalLenses|SignalHeads|MuniShelter(Adverts|Frames))$/;
const FRONTS = /^SF(Stoops|GarageDoors|Spires)$/; // (the fronts' small dressing: not seen in a reflection)
const NOT = /^(ShadowProxy|SF(Terrain|Ground|Region.*|GradeSeparation|Bridges)|TownFeatures|RoadMarkings.*|People.*|Player(Person|Cyclist|Helicopter)|StreetPeople.*|WeatherParticles|wagmi-(vapor|skids|marker.*|gps.*)|crash-(water|part-.*|key)|fight-.*|neon-spill)$/;
function gather(app) {
  const out = [], s = app.scene, isCar = (o) => !!(o.userData && (o.userData.car || o.userData.mirror));
  for (const o of s.children) {
    if (o.isLight || NOT.test(o.name)) continue;
    if (ROOTS.test(o.name) || isCar(o) || o === app.lightingSystem?.sky) { out.push(o); continue; }
    if (o.name === 'ManhattanCityBlocks') { for (const c of o.children) if (!FRONTS.test(c.name)) out.push(c); continue; }
    if (o.name === 'SFStreetDetails') { for (const c of o.children) if (STREET.test(c.name)) out.push(c); continue; }
    if (o.name === 'ManhattanTrafficAndPedestrians') { for (const c of o.children) if (!/^People/.test(c.name)) out.push(c); }
  }
  const extra = window.NYC.mirrorExtras; if (extra) for (const o of extra()) if (o && !out.includes(o)) out.push(o);
  mscene.children = out;
  // (the lights are pushed as they are walked: the hemisphere and the street's own, street-light.js)
  mscene.children = [app.lightingSystem?.hemiLight, window.NYC.StreetLight?.object?.(), ...out].filter(Boolean);
  S.list = mscene.children.length;
}

// the road's plane at the player's car (or under the lens, on foot): through the road there, its slope fitted from a little
// behind him to 60 m ahead, the nearest counting most; the roadway's own height (the terrain, a deck's floor), never the
// pavement's, so a kerb beside him does not roll it
const ALONG = [-5, 5, 11, 18, 27, 38, 50, 62], WEIGHT = ALONG.map((d) => 1 / (1 + (Math.max(0, d) / 16) ** 2));
function fitPlane(app, dt) {
  const cm = app.controllerManager, e = cm.getActiveEntity?.(), main = app.postFX?.scenePass?.camera || app.cameraSystem.camera;
  const near = e && Math.hypot(e.position.x - main.position.x, e.position.z - main.position.z) < 40, at = near ? e.position : main.position, inCar = near && cm.activeMode === 'car';
  let h = inCar ? e.heading : 0; if (!inCar) { main.getWorldDirection(_x); h = Math.atan2(_x.x, _x.z); }
  const N = window.NYC, fx = Math.sin(h), fz = Math.cos(h), lv = near ? e.position.y : main.position.y - 1.6;
  const g = (a, b) => { const x = at.x + fx * a + fz * b, z = at.z + fz * a - fx * b, d = N.GradeSeparation?.floorAt?.(x, z, lv); return d != null ? d : N.Terrain.groundAt(x, z); };
  const y0 = g(0, 0); let sw = 0, sxy = 0, sxx = 0; ALONG.forEach((d, i) => { const w = WEIGHT[i], y = g(d, 0) - y0; if (Math.abs(y) > 0.45 * Math.abs(d) + 0.3) return; sw += w; sxy += w * d * y; sxx += w * d * d; });
  const sa = sw > 0 ? Math.max(-0.35, Math.min(0.35, sxy / Math.max(1, sxx))) : 0, b1 = g(4, 2.6), b0 = g(4, -2.6), sb = Math.max(-0.12, Math.min(0.12, (b1 - b0) / 5.2));
  // (the normal of y = y0 + sa * along + sb * across)
  _pn.set(-(fx * sa + fz * sb), 1, -(fz * sa - fx * sb)).normalize();
  const k = planeY === null || Math.abs(y0 - planeY) > 3 ? 1 : 1 - Math.exp(-dt * 7); _n.lerp(_pn, k).normalize(); planeY = y0;
  // (its tilt is eased, its height never: the wheels stand on it)
  planeW = -(_n.x * at.x + _n.y * y0 + _n.z * at.z); U.plane.value.set(_n.x, _n.y, _n.z, planeW);
}

function placeCamera(main) {
  main.updateMatrixWorld(); const e = main.matrixWorld.elements, R = (v) => v.addScaledVector(_n, -2 * v.dot(_n));
  _x.set(e[0], e[1], e[2]); _y.set(e[4], e[5], e[6]); _z.set(e[8], e[9], e[10]); _p.set(e[12], e[13], e[14]);
  const d = _p.dot(_n) + planeW; R(_x).negate(); R(_y); R(_z); _p.addScaledVector(_n, -2 * d);
  // (x turned about, so the picture is drawn with its faces the right way round; the lookup goes through the same matrix)
  cam.matrixWorld.makeBasis(_x, _y, _z).setPosition(_p); cam.matrix.copy(cam.matrixWorld); cam.position.copy(_p); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  cam.coordinateSystem = main.coordinateSystem; cam._reversedDepth = main._reversedDepth; cam.near = main.near; cam.far = main.far; cam.fov = main.fov; cam.aspect = main.aspect;
  cam.projectionMatrix.copy(main.projectionMatrix); cam.projectionMatrix.elements[8] *= -1; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  U.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  return d;
}

function size(renderer) {
  renderer.getDrawingBufferSize(_size);
  const h = Math.max(240, Math.min(720, Math.round(_size.y * S.scale))), w = Math.max(2, Math.round(_size.x * h / Math.max(1, _size.y)));
  if (w !== S.w || h !== S.h) { S.w = w; S.h = h; rt.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 1); rtA.setSize(a, b); rtB.setSize(a, Math.max(2, h >> 2)); }
}

let last = 0;
function render(renderer, app) {
  if (!S.on || !(U.k.value > 0.001) || !app || app.lightingSystem == null) return false;
  if (S.every > 1 && S.n % S.every && rt) { S.n++; return false; }
  const t0 = performance.now(), dt = Math.min(0.1, (t0 - last) / 1000); last = t0;
  if (!rt) build();
  if (listAt < 0 || t0 - listAt > 450) { listAt = t0; gather(app); }
  size(renderer); fitPlane(app, dt);
  const main = app.postFX?.scenePass?.camera || app.cameraSystem.camera; placeCamera(main);
  // (what moves since the last frame drawn: its matrices are the city render's work, done here for these alone)
  for (const o of mscene.children) if (!o.isLight && o.matrixWorldAutoUpdate !== false && o.visible) o.updateMatrixWorld();
  mscene.environment = app.scene.environment; mscene.environmentIntensity = app.scene.environmentIntensity;
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear, c: renderer.getClearAlpha(), tm: renderer.toneMapping }; renderer.getClearColor(_cc);
  const info = renderer.info.render, d0 = info.drawCalls, tr0 = info.triangles;
  try {
    renderer.autoClear = true; renderer.setClearColor(0x05060c, 1);
    renderer.setMRT(mrt1); renderer.setRenderTarget(rt); renderer.render(mscene, cam);
    renderer.setMRT(null);
    uSrcA.value = rt.texture; quad.material = mA; renderer.setRenderTarget(rtA); quad.render(renderer);
    uSrcB.value = rtA.texture; quad.material = mB; renderer.setRenderTarget(rtB); quad.render(renderer);
    tSharp.value = rt.texture; tSoft.value = rtB.texture;
  } finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; renderer.setClearColor(_cc, R0.c); }
  S.draws = info.drawCalls - d0; S.tris = info.triangles - tr0; S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1;
  return true;
}

function set(o = {}) {
  if (o.k != null) { U.k.value = Math.max(0, Math.min(1, +o.k || 0)); S.on = U.k.value > 0; if (S.on) planeY = null; }
  if (o.scale > 0) S.scale = o.scale; if (o.every >= 1) S.every = o.every | 0;
  for (const k of ['film', 'pool', 'ripple', 'rain']) if (Number.isFinite(o[k])) U[k].value = o[k];
  return stats();
}
const stats = () => ({ on: S.on, k: U.k.value, scale: S.scale, size: [S.w, S.h], list: S.list, draws: S.draws, tris: S.tris, ms: +S.ms.toFixed(2), frames: S.n });

window.NYC.StreetMirror = { wanted, shade, set, render, stats, U, get rt() { return rt; }, get soft() { return rtB; }, get cam() { return cam; }, get scene() { return mscene; }, regather: () => { listAt = -1; } };
})();
