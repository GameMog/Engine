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
// It draws the city's own scene again, only what is on its layer (LAYER), with the same lights, into a target laid out as the
// city's own picture is: so every shader it needs is one the city already has, and nothing is built when it comes on or when
// a story brings a new car (drawn in a scene of its own with its own lights, it built a second set: 13.8 s the first time).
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

// the machine and the world it is for, the same for every part of it: asked for (index.html), WebGPU, a computer. Asked of the
// device and not of the tier it runs (a phone set to High is still a phone)
let _here = null, _wanted = null;
function here() {
  if (_here === null) {
    const Q = window.NYC.quality;
    if (!Q || !Q.tier) return false;
    let hand = !!(Q.phone || Q.probe?.phone); try { hand = hand || !!window.mcGfx?.isPhone?.() || matchMedia('(pointer: coarse)').matches; } catch (e) { /* no page */ }
    _here = !!window.NYC.streetMirrorWanted && Q.backend !== 'webgl2' && !hand;
  }
  return _here;
}
function wanted() {
  if (_wanted === null) {
    if (!window.NYC.quality?.tier) return false;
    let off = false; try { off = new URLSearchParams(location.search).get('mirror') === '0'; } catch (e) { /* no URL */ }
    _wanted = !off && here();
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
  lag: uniform(0),      // 1 in a frame that reads the last one's picture (S.every)
  eye: uniform(new THREE.Vector3()), // where that picture was drawn from, under the road
  open: uniform(1),     // 0 with him in a tunnel: the road there is dry, and the street over it is not in it
};
// (a stand-in for each picture until there is one: one each, or three binds the two reads as one texture, and filtered, as
// the targets are: three writes the sampling into the shader by what is there when it is built)
const standIn = () => { const t = new THREE.DataTexture(new Uint16Array([0, 0, 0, 0x3c00]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
const tSharp = texture(standIn()), tSoft = texture(standIn());

const hash = (p) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453));
// ---------------------------------------------------------------- the road's grain
// One small tiling picture of a worn road, made here as the city loads: the stones in the asphalt (r, g: the slope of the
// surface; b: its tone) and the cracks through it (a). What a wet road does to a light comes of it: each stone tips the
// light its own way, so a streak is made of glints and not of paint
const GRAIN = 512;
let grain = null;
function grainTexture() {
  if (grain) return grain;
  const S = GRAIN, H = new Float32Array(S * S), B = new Float32Array(S * S).fill(0.42), A = new Float32Array(S * S); let sd = 20261216; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 5200; k++) { const cx = rnd() * S, cy = rnd() * S, r = 2.2 + rnd() * rnd() * 6.5, h = 0.35 + rnd() * 0.65, tone = 0.3 + rnd() * 0.6, q = 0.65 + rnd() * 0.7, R = Math.ceil(r * 1.4);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i * q, j / q) / r; if (d >= 1) continue; const n = ((Math.floor(cy + j) % S + S) % S) * S + (Math.floor(cx + i) % S + S) % S, v = h * Math.sqrt(1 - d * d); if (v > H[n]) { H[n] = v; B[n] = tone; } } }
  // (the cracks: long wandering ones, branching)
  const crack = (x, y, a, len, w) => { for (let k = 0; k < len; k++) { a += (rnd() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a); const W = w * (0.6 + 0.8 * rnd()), R = Math.ceil(W + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j), v = Math.max(0, Math.min(1, W + 0.8 - d)), n = ((Math.floor(y + j) % S + S) % S) * S + (Math.floor(x + i) % S + S) % S; if (v > A[n]) A[n] = v; } if (w > 0.7 && rnd() < 0.012) crack(x, y, a + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.7), len * 0.3 * rnd(), w * 0.6); } };
  for (let k = 0; k < 7; k++) crack(rnd() * S, rnd() * S, rnd() * 6.283, 200 + rnd() * 300, 0.45 + rnd() * 0.55);
  const D = new Uint8Array(S * S * 4), at = (i, j) => H[((j + S) % S) * S + (i + S) % S] - A[((j + S) % S) * S + (i + S) % S] * 0.8;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const n = j * S + i, gx = (at(i + 1, j) - at(i - 1, j)) * 0.5, gy = (at(i, j + 1) - at(i, j - 1)) * 0.5; D[n * 4] = Math.max(0, Math.min(255, 128 + gx * 190)); D[n * 4 + 1] = Math.max(0, Math.min(255, 128 + gy * 190)); D[n * 4 + 2] = Math.max(0, Math.min(255, (B[n] * 0.6 + H[n] * 0.4) * 255)); D[n * 4 + 3] = A[n] * 255; }
  grain = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.minFilter = THREE.LinearMipmapLinearFilter; grain.magFilter = THREE.LinearFilter; grain.generateMipmaps = true; grain.anisotropy = 8; grain.needsUpdate = true;
  return grain;
}
// the grain at P: fine (2.1 m a tile) for its slope and its tone, and drawn large and turned (11 m) for the cracks, with the
// road's old repairs: { slope: vec2, tone, crack, patch } (nodes; each the material's own .toVar() to share)
const grainAt = (P) => {
  const t = grainTexture(), a = texture(t, P.xz.div(2.1)).toVar(), r = vec2(P.x.mul(0.80).add(P.z.mul(0.60)), P.z.mul(0.80).sub(P.x.mul(0.60))).div(11.0).toVar(), b = texture(t, r).toVar();
  // (a repair: a slab of newer, darker, smoother asphalt in one cell of nine, its edge sealed with tar)
  const g = vec2(P.x.mul(0.94).add(P.z.mul(0.34)).div(7.5), P.z.mul(0.94).sub(P.x.mul(0.34)).div(4.6)), c = floor(g), f = fract(g), h = hash(c.add(3.7)), w = hash(c.add(11.1)).mul(0.22).add(0.1), l = min(min(f.x.sub(w), float(1).sub(w).sub(f.x)).mul(7.5), min(f.y.sub(w), float(1).sub(w).sub(f.y)).mul(4.6)).toVar(), is = smoothstep(0.885, 0.89, h);
  return { slope: a.rg.sub(0.502).mul(2), tone: a.b, crack: max(b.a, a.a.mul(0.35)).mul(float(1).sub(is.mul(smoothstep(0.0, 0.05, l)))), patch: is.mul(smoothstep(-0.01, 0.03, l)), tar: is.mul(smoothstep(0.09, 0.03, abs(l))) };
};

// ---------------------------------------------------------------- the materials' side
// a smooth cheap noise of its own (two octaves of value noise would cost the road more than the mirror's own samples)
const wave = (p, t) => sin(p.x.mul(1.9).add(p.y.mul(0.7)).add(t.mul(1.3))).add(sin(p.x.mul(-1.1).add(p.y.mul(2.3)).sub(t.mul(1.7)))).add(sin(p.x.mul(3.7).sub(p.y.mul(2.9)).add(t.mul(2.3))).mul(0.5)).mul(0.4);
// a ring of falling rain in each 0.55 m cell, one at a time, its own clock: its slope across (x, z)
const rings = (p, t) => {
  const g = p.div(0.55), c = floor(g), f = fract(g).sub(0.5), h = hash(c), k = fract(t.mul(0.9).add(h.mul(7.13)));
  const o = vec2(hash(c.add(17.3)), hash(c.add(41.9))).sub(0.5).mul(0.5), d = f.sub(o), r = length(d).add(0.0001), R = k.mul(0.42);
  const w = sin(r.sub(R).mul(60)).mul(exp(abs(r.sub(R)).mul(-22))).mul(float(1).sub(k));
  return d.div(r).mul(w);
};
// (grit: the slope of the stones under the film, vec2: each tips the light its own way)
const shade = (P, { pool, film, fresnel, grit = null }) => Fn(() => {
  const out = vec3(0).toVar();
  If(U.k.greaterThan(0.001), () => {
    const wet = max(pool, film).toVar();
    If(wet.greaterThan(0.01), () => {
      const off = abs(dot(U.plane.xyz, P).add(U.plane.w));
      const near = float(1).sub(smoothstep(U.fade.x, U.fade.y, off).mul(0.8)).mul(U.k).mul(U.open).toVar(), clear = float(1).sub(smoothstep(0.35, 1.6, off));
      If(near.greaterThan(0.002), () => {
        const V = cameraPosition.sub(P).toVar(), D = length(V).toVar(), sinE = clamp(V.y.div(D), 0.02, 1), n = U.plane.xyz;
        // (off the plane a little, at a kerb or where the street bends away from it: where the reflected ray goes, not
        // this point's own place, the two the same on the plane itself)
        const ray = V.negate().div(D).toVar(), R = ray.sub(n.mul(dot(ray, n).mul(2))), far = min(off.mul(22), 26);
        const c = U.vp.mul(vec4(P.add(R.mul(far)), 1)).toVar(), q = c.xy.div(max(c.w, 0.001)).toVar();
        // (the picture of a frame ago: what stood here in it, how far on from this point of the road, and where that is seen
        // in it from here and now: a lamp keeps its place in the water, and does not ride on the road for a frame and jump back)
        If(U.lag.greaterThan(0.5), () => { const s = tSharp.sample(clamp(vec2(q.x.mul(0.5).add(0.5), float(0.5).sub(q.y.mul(0.5))), 0.002, 0.998)).a.sub(length(P.sub(U.eye))); c.assign(U.vp.mul(vec4(P.add(R.mul(clamp(s, far, 3000))), 1))); q.assign(c.xy.div(max(c.w, 0.001))); });
        const at = vec2(q.x.mul(0.5).add(0.5), float(0.5).sub(q.y.mul(0.5))).toVar();
        // (the water's slope: long slow waves everywhere, finer ones close to, rings where it rains)
        const t = time, slope = vec2(wave(P.xz.mul(2.1), t), wave(P.zx.mul(2.4).add(7.7), t)).mul(0.0026).mul(U.ripple)
          .add(vec2(wave(P.xz.mul(9.3), t.mul(1.7)), wave(P.zx.mul(8.1).add(3.1), t.mul(1.9))).mul(0.0016).mul(smoothstep(26, 6, D)).mul(U.ripple)).toVar();
        If(U.rain.greaterThan(0.01).and(D.lessThan(30)), () => { slope.addAssign(rings(P.xz, t).mul(0.05).mul(U.rain).mul(smoothstep(30, 10, D))); });
        // (a slope tips the reflected ray twice as far: up and down by all of it, across by its share at a low angle)
        const jog = vec2(slope.x.mul(sinE).mul(1.2), slope.y.mul(2));
        const edge = smoothstep(0, 0.03, at.x).mul(smoothstep(1, 0.97, at.x));
        const rough = grit ? vec2(grit.x.mul(0.016), grit.y.mul(0.075)).mul(smoothstep(46, 5, D)) : vec2(0);
        const soft = tSoft.sample(clamp(at.add(jog.mul(1.6)).add(rough), 0.004, 0.996)).rgb.toVar();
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
const LAYER = 9;
const S = { on: false, scale: 0.5, every: 1, n: 0, ms: 0, draws: 0, tris: 0, list: 0, w: 0, h: 0 };
let rt = null, rtC = null, rtA = null, rtB = null, quad = null, mC = null, mA = null, mB = null, uSrcA = null, uSrcB = null;
const uInv = uniform(new THREE.Matrix4()), uEye = U.eye, PEAK = 5; // (the mirrored lens's way back to the world; the most a light may be in the water: a headlamp head on was a white column)
let cam = null, listAt = -1;
const _n = new THREE.Vector3(0, 1, 0), _pn = new THREE.Vector3(0, 1, 0), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _size = new THREE.Vector2(), _cc = new THREE.Color();
let planeY = null, planeW = 0;

function build() {
  const o = { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  rtA = new THREE.RenderTarget(2, 2, o); rtB = new THREE.RenderTarget(2, 2, o); rtC = new THREE.RenderTarget(2, 2, o);
  cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; cam.layers.set(LAYER);
  // the drawn-out picture: a long smear along the view (a sharp heart and a long tail, as rough wet stone spreads a
  // light), then a short one across it and along it again, at a quarter of the mirror's size
  uSrcA = texture(standIn()); uSrcB = texture(standIn());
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
// the target laid out as the city's own picture (its attachments, its samples, its depth), so it takes the city's shaders
function target(src) {
  if (rt && rt.textures.length === src.textures.length && rt.samples === src.samples) return;
  rt?.dispose(); rt = src.clone(); rt.storeMultisampledColorBuffer = src.storeMultisampledColorBuffer; S.w = 0;
  // (the picture finished: the night's air between the lens and what stands in it, street-sky.js, as over the street itself. Laid on
  // here, in a pass of its own: as the scene's fog it would be a second set of every shader in the city)
  mC?.dispose(); mC = new THREE.NodeMaterial(); mC.name = 'StreetMirrorAir'; mC.depthTest = mC.depthWrite = false; const tC = texture(rt.textures[0]), tZ = rt.depthTexture ? texture(rt.depthTexture) : null, SKY = window.NYC.StreetSky?.wanted?.() ? window.NYC.StreetSky : null;
  mC.fragmentNode = Fn(() => {
    const at = uv(), c = tC.sample(at).rgb.toVar(); c.mulAssign(min(float(1), float(PEAK).div(max(max(c.r, max(c.g, c.b)), 0.001))));
    // (and in its alpha how far off each thing in it stands, for the frame that reads it late)
    const far = float(3000).toVar();
    if (tZ) { const z = tZ.sample(at).r.toVar(); If(z.greaterThan(0), () => { const p = uInv.mul(vec4(at.x.mul(2).sub(1), float(1).sub(at.y.mul(2)), z, 1)).toVar(), W = p.xyz.div(p.w).toVar(); far.assign(min(length(W.sub(uEye)), 3000)); if (SKY) If(SKY.U.air.greaterThan(0.001), () => { c.assign(SKY.reflected(c, W, uEye)); }); }); }
    return vec4(c, far);
  })();
}

// What stands in the mirror: the city's buildings and landmarks, the signs, the lamps and the signals, the sky, and the
// cars. Looked over again about twice a second, since the game adds its cars as it goes
// (never anything that wears the road's, its paint's or the pavement's material: the target would be read while it is drawn)
const ROOTS = /^(SFLandmarks|SFTransit|HighwayTraffic|MainStreets|PlayerTaxiCar|neon-signs|neon-glow|neon-boards|neon-posts|lowsun-.*|wagmi-traffic-.*)$/;
const STREET = /^(LampHeads|SignalLenses|SignalHeads|MuniShelter(Adverts|Frames))$/;
// (the game's own, which come and go: every car it drives, chases with or parks, the story's blocks and its smashed shop front)
const LIVE = /^(lowsun-|wagmi-(traffic-|chase|parked|hw-left|knocked|suv|mack-car|van$|roadster$)|hw-(scene-|parked-|block|rowhouse|front-door)|rampage-(storefront|neon))/;
const FRONTS = /^SF(Stoops|GarageDoors|Spires)$/; // (the fronts' small dressing: not seen in a reflection)
const NOT = /^(ShadowProxy|SF(Terrain|Ground|Region.*|GradeSeparation|Bridges)|TownFeatures|RoadMarkings.*|People.*|Player(Person|Cyclist|Helicopter)|StreetPeople.*|WeatherParticles|wagmi-(vapor|skids|marker.*|gps.*)|crash-(water|part-.*|key)|fight-.*|neon-spill|hero-light.*)$/;
const still = new WeakSet(), list = [], kept = new Set(), hidden = []; // (kept: the scene's own children with anything of the mirror's in them)
const reads = (o) => [].concat(o.material || []).some((m) => m && m.userData && m.userData.readsMirror);
function put(root, live) {
  list.push(root); if (!live && still.has(root)) return; if (!live) still.add(root);
  // (a thing left out is left out whole: the cards inside a car's painted lights have no name of their own)
  const walk = (o) => { if (o.isLight || NOT.test(o.name)) return; if (!reads(o)) o.layers.enable(LAYER); for (const c of o.children) walk(c); }; walk(root);
}
// (a chunk of the street far down it is a few pixels of water: its layer put on and off by how far it stands)
const _s = new THREE.Sphere(), FAR = { lamps: 190, signals: 150, fronts: 420 };
function within(o, at, far) {
  let on = true; const g = o.boundingSphere || o.geometry?.boundingSphere; if (g) { _s.copy(g).applyMatrix4(o.matrixWorld); on = _s.center.distanceTo(at) - _s.radius < far; }
  if (!on) { o.layers.disable(LAYER); still.delete(o); return; } put(o);
}
function gather(app) {
  list.length = 0; const s = app.scene, at = app.cameraSystem.camera.position, isCar = (o) => !!(o.userData && (o.userData.car || o.userData.mirror));
  for (const o of s.children) {
    if (o.isLight || NOT.test(o.name)) continue;
    if (isCar(o) || o.name === 'PlayerTaxiCar' || LIVE.test(o.name)) { put(o, true); continue; }
    if (ROOTS.test(o.name) || o === app.lightingSystem?.sky) { put(o); continue; }
    if (o.name === 'ManhattanCityBlocks') { for (const c of o.children) if (!FRONTS.test(c.name)) within(c, at, FAR.fronts); continue; }
    if (o.name === 'SFStreetDetails') { for (const c of o.children) if (STREET.test(c.name)) within(c, at, /^Signal/.test(c.name) ? FAR.signals : FAR.lamps); continue; }
    if (o.name === 'ManhattanTrafficAndPedestrians') { for (const c of o.children) if (!/^People/.test(c.name)) put(c); }
  }
  // (what is only for the mirror: the near cars' one-piece images, wagmi/storyrun/carfinish.js. In the city's scene, on this layer alone)
  const extra = window.NYC.mirrorExtras; if (extra) for (const o of extra()) if (o && !list.includes(o)) { if (!o.parent) s.add(o); list.push(o); }
  kept.clear(); for (let o of list) { while (o.parent && o.parent !== s) o = o.parent; kept.add(o); } S.list = list.length;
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
  U.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); uEye.value.copy(_p);
  return d;
}

function size(renderer) {
  renderer.getDrawingBufferSize(_size);
  const h = Math.max(240, Math.min(720, Math.round(_size.y * S.scale))), w = Math.max(2, Math.round(_size.x * h / Math.max(1, _size.y)));
  if (w !== S.w || h !== S.h) { S.w = w; S.h = h; rt.setSize(w, h); rtC.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 1); rtA.setSize(a, b); rtB.setSize(a, Math.max(2, h >> 2)); }
}

let last = 0;
function render(renderer, app) {
  if (!S.on || !(U.k.value > 0.001) || !app || app.lightingSystem == null) return false;
  if (S.every > 1 && S.n % S.every && rt) { S.n++; U.lag.value = 1; return false; }
  const sp = app.postFX?.scenePass, src = sp?.renderTarget; if (!src || !(src.width > 1)) return false; // (the city's own picture first: this one is laid out after it)
  const t0 = performance.now(), dt = Math.min(0.1, (t0 - last) / 1000); last = t0;
  U.lag.value = 0; if (!cam) build(); target(src);
  if (listAt < 0 || t0 - listAt > 450) { listAt = t0; gather(app); }
  const lens = (sp.camera || app.cameraSystem.camera).position, roof = window.NYC.GradeSeparation?.roofAt?.(lens.x, lens.z, lens.y), under = Number.isFinite(roof);
  U.open.value += ((under ? 0 : 1) - U.open.value) * Math.min(1, dt * 4); if (under && U.open.value < 0.02) { U.open.value = 0; return false; }
  size(renderer); fitPlane(app, dt); placeCamera(sp.camera || app.cameraSystem.camera);
  // (the same lights as the city's frame, all of them: with one missing the two would each rebuild what the other built)
  const sc = app.scene, ln = renderer.lighting?.getNode?.(sc); for (const l of ln?.materialLights || ln?.getLights?.() || []) l.layers.enable(LAYER);
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear, c: renderer.getClearAlpha() }; renderer.getClearColor(_cc);
  // (the scene's own calls before a render are for the city's lens: the trees', the runner's guard on it)
  const own = Object.prototype.hasOwnProperty.call(sc, 'onBeforeRender'), obr = sc.onBeforeRender; sc.onBeforeRender = () => {};
  const info = renderer.info.render, d0 = info.drawCalls, tr0 = info.triangles;
  // (and what is not in the mirror is put away whole while it is drawn: three would walk through every part of it to find that out)
  for (const o of sc.children) if (o.visible && !o.isLight && !kept.has(o)) { o.visible = false; hidden.push(o); }
  // (the sun's shadow maps are the city's lens's: three would fit and draw them again for this one, sky-occlusion.js's trap)
  const sh = app.lightingSystem.sunLight?.shadow, au = sh?.autoUpdate; if (sh) sh.autoUpdate = false;
  try {
    renderer.autoClear = true; renderer.setClearColor(0x05060c, 1);
    renderer.setMRT(sp.getMRT()); renderer.setRenderTarget(rt); renderer.render(sc, cam);
    renderer.setMRT(null);
    quad.material = mC; renderer.setRenderTarget(rtC); quad.render(renderer);
    uSrcA.value = rtC.texture; quad.material = mA; renderer.setRenderTarget(rtA); quad.render(renderer);
    uSrcB.value = rtA.texture; quad.material = mB; renderer.setRenderTarget(rtB); quad.render(renderer);
    tSharp.value = rtC.texture; tSoft.value = rtB.texture;
  } finally { for (const o of hidden) o.visible = true; hidden.length = 0; if (sh) sh.autoUpdate = au; if (own) sc.onBeforeRender = obr; else delete sc.onBeforeRender; renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; renderer.setClearColor(_cc, R0.c); }
  S.draws = info.drawCalls - d0; S.tris = info.triangles - tr0; S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1;
  return true;
}

function set(o = {}) {
  if (o.k != null) { const was = S.on; U.k.value = Math.max(0, Math.min(1, +o.k || 0)); S.on = U.k.value > 0; if (S.on && !was) { planeY = null; S.n = 0; } } // (coming on it is drawn at once, never read from before)
  if (o.scale > 0) S.scale = o.scale; if (o.every >= 1) S.every = o.every | 0;
  for (const k of ['film', 'pool', 'ripple', 'rain']) if (Number.isFinite(o[k])) U[k].value = o[k];
  return stats();
}
const stats = () => ({ on: S.on, k: U.k.value, scale: S.scale, size: [S.w, S.h], list: S.list, draws: S.draws, tris: S.tris, ms: +S.ms.toFixed(2), frames: S.n });

window.NYC.StreetMirror = { here, wanted, shade, grainAt, grainTexture, set, render, stats, U, get rt() { return rt; }, get soft() { return rtB; }, get cam() { return cam; }, LAYER, list, regather: () => { listAt = -1; } };
})();
