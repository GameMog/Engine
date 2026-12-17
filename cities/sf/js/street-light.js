(function () {
// cities/sf/js/street-light.js (Goonstown, 16 Dec 2026): the street's own light. San Francisco's lamps were glowing heads
// that lit nothing, and the neon a picture of a sign: at night the whole street stood in one even violet from the sky, the
// same on a wall, a face and a car. Here every lamp, sign and beacon round the player is painted, seen from above, into
// one small picture of the light on the ground (SIZE px over SPAN m, additive, one instanced draw a frame), and the
// city's materials read it where they stand: a pool under each lamp, the neon's colour on the pavement, on the people
// and cars that pass through it, on the foot of a wall. A few dozen real lights would cost each pixel a loop; this costs
// it three reads of one texture, however many lamps there are.
//
// What a point gets: the picture's value under it, E (the light on level ground), turned for its own slope. The picture's
// own gradient says where the light comes from and how low it stands (for a lamp h up and r off, dE/dr / E = 3r / (r² +
// h²)), so a wall or a car's side is lit on the side that faces the lamp. Over ceiling height it fades: nothing of the
// street's light reaches a fourth floor.
//
// Built only for a world that asks (window.NYC.streetMirrorWanted, as street-mirror.js), on WebGPU on a computer; U.k is
// 0 until the game turns it on. API, window.NYC.StreetLight:
//   wanted()            a world asked for it, on a machine for it (decided once)
//   object()            the light itself, for a scene
//   set({ k, gain, lamp })   live knobs
//   add(id, fn)         a source: fn(put, window) each frame; put({ x, z, kind, hx, hz, a, h, r, g, b, dark })
//   render(renderer, app)    before the city's frame (main.js)
//   lamps               [{ x, y, z }] every street lamp, for the mist (street-mist.js)
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, uniform, texture, attribute, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, abs, length, dot, pow, normalize, positionGeometry, positionWorld, normalWorldGeometry, cameraViewMatrix, varying, select } = T;

const SIZE = 512, SPAN = 320, CAP = 420, AHEAD = 92;
let _wanted = null;
function wanted() {
  if (_wanted === null) {
    const Q = window.NYC.quality; if (!Q || !Q.tier) return false;
    let off = false; try { off = new URLSearchParams(location.search).get('streetlight') === '0'; } catch (e) { /* no URL */ }
    _wanted = !off && !!window.NYC.StreetMirror?.here();
  }
  return _wanted;
}

const U = {
  k: uniform(0), gain: uniform(1), org: uniform(new THREE.Vector2(0, 0)), // the window's low corner, world m
  fill: uniform(0.2),  // what reaches a face turned away from the light (bounced off the street)
  wall: uniform(1.15), // a wall's share
};
// (a filtered stand-in until the picture is drawn: three writes the sampling into the shader by what is there when it is built)
const standIn = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); standIn.minFilter = standIn.magFilter = THREE.LinearFilter; standIn.generateMipmaps = false; standIn.needsUpdate = true;
const tL = texture(standIn);

// ---------------------------------------------------------------- the materials' side
// A light of its own kind, put in the city's scene: every lit material there takes it, the city's, the cars', the
// people's, whatever a story adds, through three's own lighting (so a coat of paint or a wet kerb has its glint of it),
// and nothing else has to know. At each point it is one lamp: from where the picture's slope says, as strong as it says
const LAMP_H = 7.6, luma = (c) => dot(c, vec3(0.3, 0.55, 0.15));
// the light at P on a face whose own normal is Ng: its colour (for a face square to it) into `col`, the way to it into `way`
function streetAt(P, Ng, above, col, way) {
  Fn(() => {
    If(U.k.greaterThan(0.001).and(above.lessThan(13.0)).and(above.greaterThan(-2.5)), () => { // (not in a tunnel under the street)
      // (read a stride out from a wall, where the light on it passes, not under its own foot)
      const q = P.xz.add(Ng.xz.mul(1.15)).sub(U.org).div(SPAN).toVar();
      const e = min(min(q.x, q.y), min(float(1).sub(q.x), float(1).sub(q.y))), edge = smoothstep(0.0, 0.07, e).toVar();
      If(edge.greaterThan(0.001), () => {
        const s = 1.5 / SPAN, c = tL.sample(q).level(0).rgb.toVar(), l0 = luma(c).toVar();
        If(l0.greaterThan(0.0015), () => {
          const g = vec2(luma(tL.sample(q.add(vec2(s, 0))).level(0).rgb).sub(luma(tL.sample(q.sub(vec2(s, 0))).level(0).rgb)), luma(tL.sample(q.add(vec2(0, s))).level(0).rgb).sub(luma(tL.sample(q.sub(vec2(0, s))).level(0).rgb))).div(3.0);
          const lean = g.div(l0.add(0.02)).mul(LAMP_H / 3).toVar(), len = length(lean).toVar(), t = min(len, 1.6).toVar();
          const dir = vec3(lean.x.div(max(len, 0.0001)).mul(t), 1.0, lean.y.div(max(len, 0.0001)).mul(t)).toVar();
          // (up a wall: whole at head height, a little more toward the lamp's own, gone over the second floor)
          const up = smoothstep(12.0, 3.5, above).mul(clamp(above, 0.0, 6.0).mul(0.06).add(1.0));
          const n = length(dir).toVar();
          way.assign(dir.div(n)); col.assign(c.mul(n).mul(up).mul(edge).mul(U.k).mul(U.gain));
        });
      });
    });
  }, 'void')();
}
const aboveGround = () => (window.NYC.groundHeightNode ? positionWorld.y.sub(window.NYC.groundHeightNode(positionWorld.xz)) : float(0.5));
class StreetGlow extends THREE.Light { constructor() { super(0xffffff, 1); this.type = 'StreetGlow'; this.isStreetGlow = true; this.name = 'StreetGlow'; } }
class StreetGlowNode extends THREE.AnalyticLightNode {
  static get type() { return 'StreetGlowNode'; }
  setupDirect(builder) {
    const col = vec3(0).toVar(), way = vec3(0, 1, 0).toVar();
    streetAt(positionWorld, normalWorldGeometry, aboveGround(), col, way);
    // (what reaches a face turned away: the street's own bounce, under the city's occlusion like the sky's light)
    builder.context.irradiance.addAssign(col.mul(U.fill));
    return { lightDirection: cameraViewMatrix.mul(vec4(way, 0)).xyz, lightColor: col };
  }
}
let light = null;
// the light itself, for the city's scene (main.js) and the mirror's (street-mirror.js); null where no world asked
function object() {
  if (!wanted()) return null;
  if (!light) { if (typeof THREE.Light.registerNode === 'function') StreetGlow.registerNode(StreetGlowNode); else window.NYC.streetGlowRegister = (r) => r.library.addLight(StreetGlowNode, StreetGlow); light = new StreetGlow(); }
  return light;
}

// ---------------------------------------------------------------- the picture
const S = { on: false, n: 0, ms: 0, lampsN: 0, sources: new Map(), warm: [1.0, 0.66, 0.33], lamp: 1 };
let rt = null, scene = null, cam = null, mesh = null, aA = null, aB = null, aC = null, mrt0 = null;
const win = { x: 0, z: 0, x0: 0, z0: 0, x1: 0, z1: 0 };
function build() {
  rt = new THREE.RenderTarget(SIZE, SIZE, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rt.texture.wrapS = rt.texture.wrapT = THREE.ClampToEdgeWrapping;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const dyn = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(CAP * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  aA = dyn(4); aB = dyn(4); aC = dyn(4); g.setAttribute('aA', aA); g.setAttribute('aB', aB); g.setAttribute('aC', aC); g.instanceCount = 0;
  const m = new THREE.NodeMaterial(); m.name = 'StreetLightSplat'; m.depthTest = m.depthWrite = false; m.transparent = true; m.side = THREE.DoubleSide;
  m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendDst = m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor; m.blendEquationAlpha = THREE.AddEquation;
  // aA: its middle (x, z) and half sizes; aB: sin, cos of its turn, its kind, its height; aC: its colour, its dark
  const A = attribute('aA', 'vec4'), B = attribute('aB', 'vec4'), C = attribute('aC', 'vec4');
  const l = positionGeometry.xy.mul(A.zw), w = vec2(l.x.mul(B.y).add(l.y.mul(B.x)), l.y.mul(B.y).sub(l.x.mul(B.x))).add(A.xy), q = w.sub(U.org).div(SPAN);
  m.vertexNode = vec4(q.x.mul(2).sub(1), float(1).sub(q.y.mul(2)), 0.5, 1);
  const L = varying(l), HF = varying(A.zw), K = varying(B.zw), V = varying(C);
  m.fragmentNode = Fn(() => {
    const n = L.div(HF), h = K.y, h2 = h.mul(h);
    // (0: a lamp, a pool all round. 1: a sign or a lit front on a wall, out from its back edge only. 2: the dark under
    // something. 3: a lamp's throw along +y from its back edge, headlamps and tail lamps)
    const r2 = dot(n, n), rim = max(float(1).sub(r2), 0.0), pool = pow(h2.div(h2.add(dot(L, L))), 1.5).mul(rim.mul(rim));
    const d = L.y.add(HF.y), off = n.y.mul(0.5).add(0.5), side = max(float(1).sub(n.x.mul(n.x)), 0.0);
    const wall = pow(h2.div(h2.add(d.mul(d)).add(L.x.mul(L.x).mul(0.45))), 1.5).mul(side).mul(smoothstep(1.0, 0.55, off)).mul(smoothstep(0.0, 0.06, off));
    const dark = rim.mul(rim);
    const wide = off.mul(0.75).add(0.25), across = n.x.div(wide), throwK = pow(max(float(1).sub(across.mul(across)), 0.0), 2.0).mul(smoothstep(0.0, 0.08, off)).mul(pow(max(float(1).sub(off), 0.0), 1.5));
    const k = K.x, e = select(k.lessThan(0.5), pool, select(k.lessThan(1.5), wall, select(k.lessThan(2.5), float(0), throwK)));
    return vec4(V.rgb.mul(e), V.a.mul(dark));
  })();
  mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  scene = new THREE.Scene(); scene.add(mesh); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
}

let count = 0;
function put(p) {
  if (count >= CAP) return; const hx = p.hx || 10, hz = p.hz || hx, R = Math.max(hx, hz);
  if (p.x + R < win.x0 || p.x - R > win.x1 || p.z + R < win.z0 || p.z - R > win.z1) return;
  const i = count++ * 4, a = p.a || 0, A = aA.array, B = aB.array, C = aC.array;
  A[i] = p.x; A[i + 1] = p.z; A[i + 2] = hx; A[i + 3] = hz; B[i] = Math.sin(a); B[i + 1] = Math.cos(a); B[i + 2] = p.kind || 0; B[i + 3] = p.h || LAMP_H;
  C[i] = p.r || 0; C[i + 1] = p.g || 0; C[i + 2] = p.b || 0; C[i + 3] = p.dark || 0;
}

// the street lamps: where their heads hang, in cells, read again as they stand (a knocked-over lamp's head goes with it)
const CELL = 64, cells = new Map(), lamps = [];
function findLamps(app) {
  const root = app.scene.getObjectByName('SFStreetDetails'); if (!root) return false;
  root.traverse((o) => { if (!o.isInstancedMesh || o.name !== 'LampHeads') return; const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14]; if (!x && !z) continue; const L = { x, y, z, o, i, f: Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 }; lamps.push(L); const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; (cells.get(k) || cells.set(k, []).get(k)).push(L); } });
  S.lampsN = lamps.length; return lamps.length > 0;
}
function eachLamp(x0, z0, x1, z1, fn) { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const c = cells.get(`${a},${b}`); if (c) for (const L of c) fn(L); } }

// (a tired lamp's dips: never more than three in one second, nor any for a player whose system asks for less motion. street-mist.js's air too)
let calm = false; try { const q = matchMedia('(prefers-reduced-motion: reduce)'); calm = q.matches; q.addEventListener?.('change', (e) => { calm = e.matches; }); } catch (e) { /* old */ }
const dip = (f, t) => (!calm && Math.sin(t * (5 + f * 30)) + Math.sin(t * 13.1 + f * 90) > 0.9 ? 0.25 : 1);

const _d = new THREE.Vector3(), _cc = new THREE.Color();
function render(renderer, app) {
  if (!S.on || !(U.k.value > 0.001) || !app?.scene) return false;
  const t0 = performance.now(); if (!rt) build(); if (!lamps.length) findLamps(app);
  // (the window ahead of the lens, moved by whole texels so nothing in it crawls)
  const c = app.cameraSystem.camera; c.getWorldDirection(_d); const n = Math.hypot(_d.x, _d.z) || 1, px = SPAN / SIZE;
  const cx = c.position.x + (_d.x / n) * AHEAD, cz = c.position.z + (_d.z / n) * AHEAD;
  win.x0 = Math.round((cx - SPAN / 2) / px) * px; win.z0 = Math.round((cz - SPAN / 2) / px) * px; win.x1 = win.x0 + SPAN; win.z1 = win.z0 + SPAN; win.x = cx; win.z = cz; U.org.value.set(win.x0, win.z0);
  count = 0; const t = t0 / 1000, W = S.warm;
  eachLamp(win.x0 - 20, win.z0 - 20, win.x1 + 20, win.z1 + 20, (L) => {
    const e = L.o.instanceMatrix.array, y = e[L.i * 16 + 13]; if (Math.abs(y - L.y) > 0.6) return; // (knocked down)
    // (one lamp in eleven has a tired ballast)
    const tired = L.f < 0.09 ? dip(L.f, t) : 1, k = 5.2 * S.lamp * (0.85 + L.f * 0.3) * tired;
    put({ x: L.x, z: L.z, hx: 21, kind: 0, h: 6.2, r: W[0] * k, g: W[1] * k, b: W[2] * k });
  });
  for (const fn of S.sources.values()) { try { fn(put, win, t); } catch (e) { /* one source never stops the others */ } }
  for (const a of [aA, aB, aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, count * 4); a.needsUpdate = true; } mesh.geometry.instanceCount = count;
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear, c: renderer.getClearAlpha() }; renderer.getClearColor(_cc);
  try { renderer.autoClear = true; renderer.setClearColor(0x000000, 0); renderer.setMRT(null); renderer.setRenderTarget(rt); renderer.render(scene, cam); tL.value = rt.texture; }
  finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; renderer.setClearColor(_cc, R0.c); }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
function set(o = {}) { if (o.k != null) { U.k.value = Math.max(0, Math.min(1, +o.k || 0)); S.on = U.k.value > 0; } if (Number.isFinite(o.gain)) U.gain.value = o.gain; if (Number.isFinite(o.lamp)) S.lamp = o.lamp; if (Number.isFinite(o.fill)) U.fill.value = o.fill; if (Number.isFinite(o.wall)) U.wall.value = o.wall; if (Array.isArray(o.warm)) S.warm = o.warm; return stats(); }
const stats = () => ({ on: S.on, k: U.k.value, gain: U.gain.value, count, lamps: S.lampsN, ms: +S.ms.toFixed(2), sources: [...S.sources.keys()] });

// (the light over a place, for what is not a lit surface, a puff of steam: its colour, the window's edge faded; xz a vec2 node)
const sample = (xz) => Fn(() => { const q = xz.sub(U.org).div(SPAN), e = min(min(q.x, q.y), min(float(1).sub(q.x), float(1).sub(q.y))); return tL.sample(q).level(0).rgb.mul(smoothstep(0.0, 0.07, e)).mul(U.k).mul(U.gain); })();
window.NYC.StreetLight = { wanted, dip, get calm() { return calm; }, object, sample, set, render, stats, U, lamps, eachLamp, add: (id, fn) => { S.sources.set(id, fn); return () => S.sources.delete(id); }, get rt() { return rt; }, get win() { return win; } };
})();
