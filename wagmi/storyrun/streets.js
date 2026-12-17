// Mog City story runner: STREETS (Goonstown, the Mayor cut, the owner 16 Dec, on a report that set the game's night streets
// beside a driving game's: "spare no expense let's go"). A soaked street at night is the world's picture, and it drew as a
// flat black one under an even violet sky. This turns on, with the night, the engine's parts that make it one:
//   the road as a mirror                (cities/sf/js/street-mirror.js)
//   the lamps' and the signs' own light (cities/sf/js/street-light.js)
//   the lit cloud and the bank of fog   (cities/sf/js/street-sky.js)
//   the light in the damp air           (cities/sf/js/street-mist.js)
//   the rain, when it rains             (cities/sf/js/street-rain.js)
//   the street's speed in the lens, and a scene's focus           (cities/sf/js/street-blur.js; runner.js focusOn)
//   the cars' finish, what they mirror, their lamps and their light on the road   (carfinish.js, carstreet.js; a live cube,
//   cities/sf/js/street-probe.js, is kept for a look beside it: ?carcube=1)
//   the shops, the bills, the awnings   (cities/sf/js/street-front.js, street-dress.js: these by day as well)
//   steam, and the law's lights on the walls                      (streetlife.js)
// and takes the night's even light down to let them read (clock.js STREETS). cine.streets in the pack asks for it; ?streets=1
// tries it on any world, ?streets=0 is without. Nothing of it is there on a phone, on WebGL 2 or in another world: those
// parts are never built (StreetMirror.wanted). Gone by day and in a set room, eased with the city's own night.
// How much of it this machine draws, and when it draws less, is looks.js's: what is asked for here every frame is the whole
// night's strength, and each part's set() is held to the rung it is on (S.level is all of it, on or off).
//   createStreets(W) -> { night, k, cars, dress, life, set({ level }), stats() } | null
import { importRetry } from '../net.js';
import { startCars } from './carfinish.js';
export function streetsWanted(def) {
  let q = null; try { q = new URLSearchParams(location.search).get('streets'); } catch { /* no page */ }
  return q === '0' ? false : q != null || !!def?.cine?.streets;
}
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
export function createStreets(W) {
  const N = window.NYC, M = N?.StreetMirror, L = N?.StreetLight, P = N?.StreetProbe, K = N?.StreetSky, A = N?.StreetMist, R = N?.StreetRain, B = N?.StreetBlur; if (!M?.wanted?.() || !L || !P) return null;
  const S = { night: 0, k: 0, sky: 0, level: 1, rain: 0, inSet: false, stopped: false, cut: 4, scene: 0 }, ls = W.app?.lightingSystem, cube = /[?&]carcube=1\b/.test(location.search); let last = performance.now(), T0 = null;
  N.Looks?.play?.(W, S);
  let cars = null; try { cars = startCars(W); } catch (e) { console.warn('[streets] cars', e); }
  let dress = null; if (N.StreetFront?.wanted?.()) importRetry(() => import('./street-dress.js')).then((m) => { if (!S.stopped) dress = m.createDress(W); }).catch((e) => console.warn('[streets] dress', e));
  let life = null; importRetry(() => import('./streetlife.js')).then((m) => { if (!S.stopped) life = m.createStreetLife(W, { k: () => S.k }); }).catch((e) => console.warn('[streets] life', e));
  // (a set's rooms keep the clear night they were made under: their own bake of it, lighting.js bakeRooms)
  if (ls && K) ls.roomsOn = () => (W.hwInSet?.() ? true : W.storySets?.feeding ? 'both' : false);
  for (const m of [A, R]) m?.warm?.(W.app); // (their shaders made now, behind the cover, not as the night or the rain comes on)
  const tick = () => { if (S.stopped) return; requestAnimationFrame(tick); if (!W.paused) step(); };
  const step = () => {
    const glow = N.cityUniforms?.uInteriorGlow?.value ?? 0, inSet = !!W.hwInSet?.();
    const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000), T = W.hwClock?.T; last = t;
    S.night = smooth((glow - 0.8) / 0.4); const on = S.night * S.level, want = inSet ? 0 : on, ease = (a, b) => { const c = a + (b - a) * (1 - Math.exp(-dt * (b > a ? 3.6 : 7))); return Math.abs(b - c) < 0.004 ? b : c; };
    // (into a room or out of one is a cut, and so is the story's clock put to another hour: the street is there whole, no
    // fading up in front of him)
    if (inSet !== S.inSet || (T != null && Math.abs(T - (T0 ?? T)) > 0.12)) S.cut = 4; T0 = T; S.k = S.cut > 0 ? (S.cut--, want) : ease(S.k, want); S.inSet = inSet; if (!inSet) S.sky = Math.max(S.k, W.hwClock?.eve || 0); // (a story's own evening: all of its sky, however few of the lamps are on)
    if (W.hwClock) W.hwClock.streets = S.k;
    const room = inSet || !!W.storySets?.feeding; if (room && !S.room && ls?.roomTarget) ls.roomEnvironment(); S.room = room; // (as a room or a caller's office comes up, its light is this hour's)
    S.scene += ((W.cutscene ? 1 : 0) - S.scene) * (S.cut > 0 ? 1 : 1 - Math.exp(-dt * 9)); // (a scene's own lens: nightlit.js holds the glow for it)
    const wx = N.Weather?.state; S.rain = wx && (wx.mode === 'rain' || wx.mode === 'drizzle') ? wx.intensity * (1 - (wx.shelter || 0)) * (wx.mode === 'rain' ? 1 : 0.5) : 0;
    M.set({ k: S.k, film: 2.2, pool: 1, rain: S.rain }); L.set({ k: S.k, lamp: 1.7 }); P.set({ k: cube || !cars ? S.k : 0, gain: 1.6 });
    K?.set({ k: S.sky }); A?.set({ k: S.k, s: 0.022 + 0.02 * (K?.thick || 0) }); R?.set({ k: S.k }); B?.set({ k: S.k > 0.5 && !W.cutscene ? 1 : 0 });
  };
  // (the cars kept sharp while the street streams by: his, as the chase view knows it (wagmi/tailcam.js) or by its own body, and
  // the ones he is after)
  if (B) B.boxes = () => {
    const out = [], c = W.car, ground = (x, z, y) => N.GradeSeparation?.floorAt?.(x, z, y) ?? N.Terrain?.groundAt?.(x, z) ?? y, slope = (p, h, y) => { const s = Math.sin(h) * 2.4, k = Math.cos(h) * 2.4; return Math.atan2(ground(p.x + s, p.z + k, y) - ground(p.x - s, p.z - k, y), 4.8); };
    // (the box stands level: on a hill it is as much taller as the car's length takes it up and down)
    const add = (x, y, z, h, b, pitch = 0) => { const z0 = b?.z0 ?? -2.6, z1 = b?.z1 ?? 2.6, m = (z0 + z1) / 2, t = b?.top || 2.1; out.push({ x: x + Math.sin(h) * m, y: y + t / 2 + 0.06, z: z + Math.cos(h) * m, hx: (b?.hx || 1.05) + 0.12, hy: t / 2 + 0.12 + Math.min(1.1, Math.abs(Math.sin(pitch || 0)) * (z1 - z0) / 2), hz: (z1 - z0) / 2 + 0.2, h }); };
    if (c?.position && W.app?.controllerManager?.activeMode === 'car') {
      let q = null; try { q = W.tailcam?.box?.(); } catch { /* no such view */ } if (q?.cut) B.cut();
      if (q?.on && q.half?.x > 0) out.push({ x: q.center.x, y: q.center.y, z: q.center.z, hx: q.half.x + 0.12, hy: q.half.y + 0.12 + Math.min(1.1, Math.abs(Math.sin(q.pitch || 0)) * q.half.z), hz: q.half.z + 0.2, h: q.heading }); else add(c.position.x, c.position.y, c.position.z, c.heading || 0, c.body, c.terrainPitch);
    }
    const after = W.rampage?.chase?.cars || W.pursuit?.chase?.cars || []; for (const q of after) { const p = q?.position || q, h = q?.heading ?? q?.h; if (out.length < 4 && p && !q.gone && Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(h) && c?.position && Math.hypot(p.x - c.position.x, p.z - c.position.z) < 90) { const y = Number.isFinite(p.y) ? p.y : c.position.y; add(p.x, ground(p.x, p.z, y), p.z, h, q.body, slope(p, h, y)); } }
    return out;
  };
  requestAnimationFrame(tick);
  return {
    get night() { return S.night; }, get k() { return S.k; }, get scene() { return S.scene; }, get cars() { return cars; }, get dress() { return dress; }, get life() { return life; },
    set: (o = {}) => { if (Number.isFinite(o.level)) S.level = o.level; },
    /** A room has just been left (sets.js): the street's light worked out now and not after its first frame. */
    cut() { if (!S.stopped) try { step(); W.hwClock?.apply?.(); } catch (e) { console.warn('[streets] cut', e); } },
    stats: () => ({ night: S.night, k: S.k, sky: S.sky, level: S.level, rain: S.rain, look: N.Looks?.stats?.(), mirror: M.stats(), light: L.stats(), probe: P.stats(), dome: K?.stats(), mist: A?.stats(), drops: R?.stats(), blur: B?.stats(), cars: cars?.stats(), dress: dress?.stats(), life: life?.stats?.() }),
    stop() { S.stopped = true; if (ls) ls.roomsOn = null; cars?.stop(); dress?.stop(); life?.stop?.(); if (B) B.boxes = null; for (const m of [M, L, P, K, A, R, B]) m?.set({ k: 0 }); },
  };
}
