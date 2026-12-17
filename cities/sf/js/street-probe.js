(function () {
// cities/sf/js/street-probe.js (Goonstown, 16 Dec 2026): what the player's car reflects. Its paint, chrome and glass had the
// baked night sky to mirror, one even slate, so the car drove through a neon street without a sign of it. Here the same
// list of things the wet road mirrors (street-mirror.js: the buildings, the signs, the lamps, the cars) is drawn round
// the car into a small cube, PER faces a frame of six, the car itself left out, with its mips for the rougher paints.
// The car's own materials read it in place of the sky (dress), and the lit windows, the neon and the dark between them
// slide over its boot and roof as it goes. (After sky-occlusion.js's hero probe, the high tier's, which draws the whole
// city a face at a time; this one draws ~30 things a face and runs wherever the mirror does, so that one stands down.)
// (Since carfinish.js and carstreet.js the cars work their street out where the paint is, for every car and with nothing drawn: this
// is turned on by ?carcube=1 alone, to look at the two side by side.)
// API, window.NYC.StreetProbe: set({ k, gain, per }), render(renderer, app), dress(root) -> materials dressed, env, stats()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, uniform, vec3, float, mix, max, min, clamp, smoothstep } = T;
const SIZE = 96, MIPS = Math.log2(SIZE), UP = 1.0;
const U = { k: uniform(0), gain: uniform(1.6), floor: uniform(0.35) };
const S = { on: false, per: 2, face: 0, n: 0, ms: 0, full: false, dressed: 0 };
let rt = null, cam = null, env = null, mrt1 = null, node = null;
const wanted = () => !!window.NYC.StreetMirror?.wanted();
function build() {
  rt = new THREE.CubeRenderTarget(SIZE, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.name = 'output';
  cam = new THREE.CubeCamera(0.4, 250000, rt); for (const c of cam.children) c.layers.set(window.NYC.StreetMirror.LAYER); mrt1 = T.mrt({ output: T.output }); node = T.cubeTexture(rt.texture);
  // (through three's own questions to an environment: the direction and the level it wants, see sky-occlusion.js H.env)
  env = Fn((_, builder) => {
    const c = builder.context, dir = c.getUV ? c.getUV(node, builder) : T.reflectVector, level = float(c.getTextureLevel ? c.getTextureLevel(node, builder) : 0);
    const street = node.sample(dir).level(level.mul(MIPS)).rgb.mul(U.gain), sky = window.__NYC_APP?.lightingSystem?.envRenderTarget?.texture;
    // (a soft knee on the brightest: a lamp's head close by is a highlight on the paint, not a hole burnt in it)
    const lit = street.div(max(max(street.r, max(street.g, street.b)).mul(0.16), 1.0));
    return sky ? mix(T.pmremTexture(sky, dir, level), max(lit, T.pmremTexture(sky, dir, level).mul(U.floor)), U.k) : lit.mul(U.k);
  })();
}
const ORDER = [2, 5, 4, 2, 0, 1, 2, 5, 4, 3]; // (+y, what the boot, the roof and the glass see from behind, oftenest)
const _p = new THREE.Vector3();
function render(renderer, app) {
  if (window.NYC.afterMirror) window.NYC.afterMirror(); // (the road's picture is drawn: the cars left out of it back, wagmi/storyrun/carfinish.js)
  if (!S.on || !S.dressed || !(U.k.value > 0.001) || !app?.controllerManager) return false; // (and only for a car that wears it)
  const cm = app.controllerManager, e = cm.getActiveEntity?.(), M = window.NYC.StreetMirror; if (cm.activeMode !== 'car' || !e?.mesh || !M?.cam || M.list.length < 5) return false;
  const t0 = performance.now(); if (!rt) build();
  e.mesh.getWorldPosition(_p); cam.position.set(_p.x, _p.y + UP, _p.z); cam.updateMatrixWorld(true);
  if (cam.coordinateSystem !== renderer.coordinateSystem) { cam.coordinateSystem = renderer.coordinateSystem; cam.updateCoordinateSystem(); }
  const vis = e.mesh.visible, R0 = { t: renderer.getRenderTarget(), f: renderer.getActiveCubeFace(), mip: renderer.getActiveMipmapLevel(), m: renderer.getMRT(), a: renderer.autoClear }; e.mesh.visible = false;
  try {
    renderer.autoClear = true; renderer.setMRT(mrt1); const faces = S.full ? Array.from({ length: S.per }, () => ORDER[S.face++ % ORDER.length]) : [0, 1, 2, 3, 4, 5]; S.full = true;
    const gm = rt.texture.generateMipmaps; faces.forEach((f, i) => { rt.texture.generateMipmaps = i === faces.length - 1 ? gm : false; renderer.setRenderTarget(rt, f); renderer.render(app.scene, cam.children[f]); }); rt.texture.generateMipmaps = gm;
  } finally { renderer.setMRT(R0.m); renderer.setRenderTarget(R0.t, R0.f, R0.mip); renderer.autoClear = R0.a; e.mesh.visible = vis; }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
// the car's own lit materials, glass and all, given the cube (the driver's skin and clothes left as they are)
const done = new WeakSet();
function dress(root) {
  if (!wanted() || !root) return 0; if (!env) build(); let n = 0;
  root.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh) return; for (let m of [].concat(o.material || [])) { if (!m || done.has(m) || !m.isMeshStandardNodeMaterial || m.isSkinMaterial || /skin|eyes|teeth|hair|lashes|clothes/i.test(m.name || '')) continue; if (o.userData.shared && o.name !== 'fleet-body' && !Array.isArray(o.material)) { m = o.material = m.clone(); } /* (a wheel's or a window's is every car's: one of its own, or the cube would be read by a car drawn into it) */ done.add(m); m.envNode = env; m.needsUpdate = true; n++; } });
  S.dressed += n; return n;
}
function set(o = {}) { if (o.k != null) { U.k.value = Math.max(0, Math.min(1, +o.k || 0)); const was = S.on; S.on = U.k.value > 0; if (S.on && !was) S.full = false; } if (Number.isFinite(o.gain)) U.gain.value = o.gain; if (Number.isFinite(o.floor)) U.floor.value = o.floor; if (o.per >= 1) S.per = o.per | 0; if (window.NYC.HQL) window.NYC.HQL.heroOff = S.on; return stats(); }
const stats = () => ({ on: S.on, k: U.k.value, per: S.per, dressed: S.dressed, ms: +S.ms.toFixed(2), frames: S.n });
window.NYC.StreetProbe = { wanted, set, render, dress, stats, U, get env() { if (!env && wanted()) build(); return env; }, get rt() { return rt; } };
})();
