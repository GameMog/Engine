// Mog City story runner: STREETS (Goonstown, the Mayor cut, the owner 16 Dec, on a report that set the game's night streets
// beside a driving game's: "spare no expense let's go"). A soaked street at night is the world's picture, and it drew as a
// flat black one under an even violet sky. This turns on, with the night, the engine's parts that make it one:
//   the road as a mirror                (cities/sf/js/street-mirror.js)
//   the lamps' and the signs' own light (cities/sf/js/street-light.js)
//   the car's reflections of it all     (cities/sf/js/street-probe.js)
// and takes the night's even light down to let them read (clock.js STREETS). cine.streets in the pack asks for it; ?streets=1
// tries it on any world, ?streets=0 is without. Nothing of it is there on a phone, on WebGL 2 or in another world: those
// parts are never built (StreetMirror.wanted). Gone by day and in a set room, eased with the city's own night.
//   createStreets(W) -> { night, k, set({ level }), stats() } | null
export function streetsWanted(def) {
  let q = null; try { q = new URLSearchParams(location.search).get('streets'); } catch { /* no page */ }
  return q === '0' ? false : q != null || !!def?.cine?.streets;
}
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
export function createStreets(W) {
  const N = window.NYC, M = N?.StreetMirror, L = N?.StreetLight, P = N?.StreetProbe; if (!M?.wanted?.() || !L || !P) return null;
  const S = { night: 0, k: 0, level: 1, stopped: false };
  const tick = () => {
    if (S.stopped) return; requestAnimationFrame(tick); if (W.paused) return;
    const glow = N.cityUniforms?.uInteriorGlow?.value ?? 0, inSet = !!W.hwInSet?.();
    S.night = smooth((glow - 0.8) / 0.4); const want = inSet ? 0 : S.night * S.level;
    // (eased by the clock, not by the frame: on a slow frame rate it comes on no slower)
    // (into a room or out of one is a cut: the street's light, its grade and all, changes on it whole)
    const now = performance.now(), dt = Math.min(0.25, (now - (S.t || now)) / 1000), cut = S.inSet !== undefined && S.inSet !== inSet; S.t = now; S.inSet = inSet;
    if (cut) { S.k = want; if (W.hwClock) { W.hwClock.streets = S.k; try { W.hwClock.apply(true); } catch { /* no clock yet */ } } } else S.k += (want - S.k) * (1 - Math.exp(-dt * (want > S.k ? 3.6 : 7.5))); if (Math.abs(want - S.k) < 0.004) S.k = want;
    if (W.hwClock) W.hwClock.streets = S.k;
    const wx = N.Weather?.state, rain = wx?.mode === 'rain' ? wx.intensity ?? 1 : wx?.mode === 'drizzle' ? (wx.intensity ?? 1) * 0.5 : 0;
    M.set({ k: S.k, film: 2.2, pool: 1, rain }); L.set({ k: S.k, lamp: 2 }); P.set({ k: S.k, gain: 1.6 }); N.StreetMist?.set({ k: S.k, haze: 0.045 + 0.02 * rain }); N.StreetBlur?.set({ k: S.k > 0.5 && !W.cutscene ? 1 : 0 });
  };
  // (the cars kept sharp while the street streams by: his, and the ones he is after)
  if (N.StreetBlur) N.StreetBlur.boxes = () => {
    const out = [], c = W.car, ground = (x, z, y) => N.GradeSeparation?.floorAt?.(x, z, y) ?? N.Terrain?.groundAt?.(x, z) ?? y, slope = (p, h, y) => { const s = Math.sin(h) * 2.4, k = Math.cos(h) * 2.4; return Math.atan2(ground(p.x + s, p.z + k, y) - ground(p.x - s, p.z - k, y), 4.8); };
    // (the box stands level: on a hill it is as much taller as the car's length takes it up and down)
    const add = (x, y, z, h, b, pitch = 0) => { const z0 = b?.z0 ?? -2.6, z1 = b?.z1 ?? 2.6, m = (z0 + z1) / 2, t = b?.top || 2.1; out.push({ x: x + Math.sin(h) * m, y: y + t / 2 + 0.06, z: z + Math.cos(h) * m, hx: (b?.hx || 1.05) + 0.12, hy: t / 2 + 0.12 + Math.min(1.1, Math.abs(Math.sin(pitch || 0)) * (z1 - z0) / 2), hz: (z1 - z0) / 2 + 0.2, h }); };
    if (c?.position && W.app?.controllerManager?.activeMode === 'car') add(c.position.x, c.position.y, c.position.z, c.heading || 0, c.body, c.terrainPitch);
    const after = W.rampage?.chase?.cars || W.pursuit?.chase?.cars || []; for (const q of after) { const p = q?.position || q, h = q?.heading ?? q?.h; if (out.length < 4 && p && !q.gone && Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(h) && c?.position && Math.hypot(p.x - c.position.x, p.z - c.position.z) < 90) add(p.x, ground(p.x, p.z, Number.isFinite(p.y) ? p.y : c.position.y), p.z, h, q.body, slope(p, h, Number.isFinite(p.y) ? p.y : c.position.y)); }
    return out;
  };
  // (steam in the streets, and the law's lights on the walls)
  import('./streetlife.js').then((m) => { S.life = m.createStreetLife(W, { k: () => S.k }); }).catch((e) => console.warn('[streets] life', e));
  requestAnimationFrame(tick);
  return { get night() { return S.night; }, get k() { return S.k; }, get life() { return S.life; }, set: (o = {}) => { if (Number.isFinite(o.level)) S.level = o.level; }, stats: () => ({ night: S.night, k: S.k, level: S.level, life: S.life?.stats?.(), mirror: M.stats(), light: L.stats(), probe: P.stats() }), stop() { S.stopped = true; M.set({ k: 0 }); L.set({ k: 0 }); P.set({ k: 0 }); } };
}
