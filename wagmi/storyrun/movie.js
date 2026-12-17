// movie.js: the story watched like a film (?movie=1): it plays itself from the first scene to the credits and begins again.
// Loaded by index.js only with that switch; without it nothing of this runs. It stands on the test drive (autopilot.js, at a player's own pace:
// index.html adds its switches to the address) and adds what a film needs:
//   - the chases driven (the test drive stands still in a `rampage`) and the boost held while somebody is after the car;
//   - the cameras of a film on the rides and on foot (director());
//   - a clean picture: the titles, the bars, the calls and the phones stay, whatever asks a player to do something goes;
//   - a cut instead of a jump: wherever somebody is put further along, it happens under a short dip to black (cut());
//   - a chapter a page: after each mission the page is loaded afresh (a whole story in one page grows past what a browser keeps), behind a
//     chapter card; after the credits the film begins again from the top;
//   - a watch over it: nothing new for too long, or a lost fight, and the chapter starts again (the second time it goes on to the next).
// Two ways to see it. In the watch page (watch/index.html), which holds the click, the sound, the full screen and the chapter cards and shows the
// game in a frame of its own: ?movie=1&shell=1, told everything through window.parent.mcWatch. Or the game's own address with &movie=1: then this
// file brings a small bar of its own (sound, subtitles, full screen, the next chapter, play it yourself) and keeps every other key and click from the game.
// Its progress is kept apart from a player's own (index.js: the save's key gets '.movie').
const SS = { get(k) { try { return sessionStorage.getItem('mc.movie.' + k); } catch { return null; } }, set(k, v) { try { if (v == null) sessionStorage.removeItem('mc.movie.' + k); else sessionStorage.setItem('mc.movie.' + k, String(v)); } catch {} } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const shellOf = () => { try { const p = window.parent; return p !== window && p.location.origin === location.origin && p.mcWatch ? p.mcWatch : null; } catch { return null; } };

// ---- the picture: what a viewer should not see ----
const HIDE = ['#btn-pause', '#btn-brief', '#btn-toggle-hud', '#hud-toolbar', '#hud-cluster', '#hud-controls-hint', '#hud-speed', '#hud-location', '#minimap-card', '#mode-switch', '#camera-switch', '#camera-popover', '#teleport-popover', '#fullmap-modal',
  '#touch-controls', '#wg-touch', '#wg-prompt', '#wg-drive', '#wg-tick', '#wg-heat', '#wg-thr', '#wg-toast', '#wg-padsound', '#wg-pause', '#wg-photo', '#wg-crashbars', '#wg-snd', '#sr-speed', '#sr-ptr', '#sr-guide', '#sr-juice', '#sr-pulse', '#a2-hud', '#a2-rec', '#hw-prox', '#rampage-devline',
  '.hud', '.wg-turn', '.wg-landmark', '.wg-track', '.wg-obj', '.wg-help', '.wg-skip', '.wg-offer', '.wg-ostrip', '.wg-line', '.wg-htimer', '.wg-hold', '.wg-count', '.wg-rot', '.sr-bar', '.sr-meters', '.sr-timer', '.sr-choice', '.coach', '.hw-carcard', '.hw-explore', '.hw-honk', '.hw-watch-dot', '.wr-card', '.m4-pad', '.touch-look-hint'];
const CSS = `${HIDE.map((s) => 'html.mc-movie ' + s).join(', ')}, html.mc-movie #hw-phone .chip, html.mc-movie #hw-phone .sheet, html.mc-movie #hw-phone .toast, html.mc-movie .wg-fold kbd, html.mc-movie .sr-roll .sk, html.mc-movie #wf > :not(.wf-vig, .wf-slow),
html.mc-movie .wg-big .choices, html.mc-movie .wg-big .tip, html.mc-movie body::before, html.mc-movie body::after, html.mc-movie.mc-movie-on .wg-gate .go, html.mc-movie.mc-movie-on .wg-boot-go { display: none !important; }
html.mc-movie.mc-movie-on:not(.mc-movie-awake), html.mc-movie.mc-movie-on:not(.mc-movie-awake) * { cursor: none !important; }
html.mc-movie #canvas-container { cursor: default !important; }
#mc-movie { position: fixed; right: 18px; bottom: 16px; z-index: 2147483000; display: flex; gap: 8px; align-items: center; font: 600 14px/1 Inter, system-ui, sans-serif; color: #fff; opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .25s; pointer-events: none; }
html.mc-movie-awake #mc-movie, #mc-movie.need { opacity: 1; transform: none; pointer-events: auto; }
#mc-movie .t { padding: 0 6px; max-width: 34vw; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 3px #000; }
#mc-movie button { appearance: none; border: 0; border-radius: 999px; padding: 12px 16px; min-height: 44px; background: rgba(18, 12, 18, .78); color: #fff; font: inherit; cursor: pointer; backdrop-filter: blur(6px); }
#mc-movie button:hover, #mc-movie button:focus-visible, #mc-movie.need .snd, #mc-movie .lit { background: #ff8ac9; color: #1d0f19; outline: none; }
#mc-movie:not(.need) .snd.on { display: none; }
html:not(.mc-movie-awake) #mc-movie.need > :not(.snd) { display: none; }
html:not(.mc-movie-on) #mc-movie { display: none; }
@media (max-width: 760px) { #mc-movie .t, #mc-movie .play { display: none; } #mc-movie button { padding: 10px 12px; } }
`;
// (a rule of the page's own that puts one of these back with more weight than the sheet above: taken down on the element itself)
function tidy() { for (const e of document.querySelectorAll(HIDE.join(', '))) if (e.style.getPropertyPriority('display') !== 'important') e.style.setProperty('display', 'none', 'important'); }
// the way's marks in the street (the gold arrows before a corner, the rings and beacons over a place): a player's, not a film's. Kept invisible whatever shows them
const MARKS = /^(wagmi-gps-chevrons|wagmi-marker|wagmi-marker-guide|wagmi-chevron)$/, hid = new WeakSet();
function unmark(W) { try { W.app.scene.traverse((o) => { if (hid.has(o) || !MARKS.test(o.name || '')) return; hid.add(o); Object.defineProperty(o, 'visible', { configurable: true, get: () => false, set() {} }); }); } catch {} }

export function createMovie(W, { ui, sfx, def, key }) {
  const H = document.documentElement, shell = shellOf(); H.classList.add('mc-movie');
  const st = document.createElement('style'); st.id = 'mc-movie-css'; st.textContent = CSS; document.head.appendChild(st);
  const M = { W, shell, log: [], runner: null, order: [], started: performance.now() };
  const note = (M.note = (s) => { M.log.push([Math.round(performance.now() / 1000), s]); if (M.log.length > 200) M.log.shift(); console.info('[movie]', s); });
  const tellShell = (type, d = {}) => { try { shell?.on?.(type, { story: def.id, key, ...d }); } catch (e) { console.warn('[movie] shell', e); } };
  const fadeOf = () => { const f = document.querySelector('#wg .wg-fade'); return f ? +getComputedStyle(f).opacity || 0 : 0; };

  // ---- the sound: asked for at once (the watch page, or the same page loaded again after a click, may play; a stream's browser always may), else one click anywhere ----
  const unlock = (M.unlock = () => { try { W.audio?.unlock?.(); } catch {} try { sfx?.unlock?.(); } catch {} });
  const sounding = (M.sounding = () => { const c = W.audio?.ctx; return !!c && c.state === 'running'; });
  // (no sound yet: the lines go on at their own pace and do not wait for a voice that cannot play)
  try { const V = W.voice, left = V?.left; if (left) V.left = function (...a) { return sounding() ? left.apply(this, a) : 0; }; } catch {}
  M.subs = (on) => { document.body.classList.toggle('wg-subs', !!on); };
  M.hold = (on) => { try { ui.pause?.hold?.(!!on); } catch {} };

  // ---- a cut: what would be a jump, under a short dip to black ----
  let dipping = false;
  M.cut = (fn) => { if (dipping) return false; if (W.cutscene) { fn(); return true; } dipping = true; ui.fade(1, 0.25); setTimeout(() => { try { fn(); } catch (e) { console.warn('[movie] cut', e); } setTimeout(() => { ui.fade(0, 0.35); dipping = false; }, 220); }, 290); return true; };
  Object.defineProperty(M, 'dipping', { get: () => dipping });

  // ---- starting the page again: the next chapter, the same one, or the whole film ----
  let leaving = false;
  const leave = async (why) => { if (leaving) return new Promise(() => {}); leaving = true; note(`loading again: ${why}`); try { await ui.fade(1, 0.4); } catch {}
    if (shell) return new Promise(() => {}); // (the watch page takes this frame away)
    const u = new URL(location.href); u.searchParams.delete('mission'); u.searchParams.delete('step'); location.replace(u.href); return new Promise(() => {}); };
  const saved = () => { try { return JSON.parse(localStorage.getItem(key) || 'null') || { v: 1, done: [] }; } catch { return { v: 1, done: [] }; } };
  const markDone = (id) => { const s = saved(); s.done = [...new Set([...(s.done || []), id])]; try { localStorage.setItem(key, JSON.stringify({ ...s, resume: null, at: Date.now() })); } catch {} };
  const count = (id) => { const k = 'fail.' + id, n = +(SS.get(k) || 0) + 1; SS.set(k, n >= 2 ? null : n); return n; };
  M.chapter = (next) => { tellShell('done', { id: W.mission?.id || null, next: next?.id || null }); SS.set('restarts', 1); return leave(`the next chapter, ${next?.id}`); };
  M.again = (id, why) => { const n = count(id); if (n >= 2) markDone(id); tellShell('again', { id, why, n }); SS.set('restarts', 1); return leave(`${why} (${id}, ${n}. time)`); };
  const losses = new Map(); M.lost = async (e, m, i) => { const k = `${m.id}:${i}`, n = (losses.get(k) || 0) + 1; losses.set(k, n); note(`lost: ${e?.reason || e?.kind} at ${k}`); try { await ui.fade(1, 0.3); } catch {} await sleep(500); setTimeout(() => { if (!W.cutscene) ui.fade(0, 0.5); }, 1600); return n >= 2 || ['place', 'reach', 'timeout'].includes(e?.kind) ? 'skip' : 'retry'; };
  M.skipChapter = (why = 'asked for') => { const id = W.mission?.id || M.order.find((o) => !saved().done?.includes(o.def.id))?.def.id; if (id) markDone(id); tellShell('done', { id, skipped: true }); SS.set('restarts', 1); return leave(`next chapter: ${why}`); };
  M.end = async () => { try { localStorage.removeItem(key); } catch {} SS.set('loops', +(SS.get('loops') || 0) + 1); SS.set('restarts', null); await sleep(1200); tellShell('end'); return leave('the film is over: from the top'); };
  addEventListener('mc:gpu-lost', () => { const clear = () => { try { sessionStorage.removeItem('mc.gpu.lost'); } catch {} }; clear(); setTimeout(() => { clear(); if (shell) tellShell('again', { id: W.mission?.id || null, why: 'the graphics card reset', n: 1 }); else location.replace(location.href); }, 1200); });

  // ---- the start ----
  if (shell) { // in the watch page: at once; it is told when there is a picture, and how the film is getting on
    M.startGate = async () => { for (let i = 0; i < 1800 && !W.app?.ready; i++) await sleep(100); H.classList.add('mc-movie-on'); unlock(); note('started in the watch page');
      let shown = false; const iv = setInterval(() => { const title = document.querySelector('.sr-card.on'), up = !!title || (fadeOf() < 0.5 && (W.cutscene || (W.mission && W.app?.controllerManager?.activeMode === 'car'))); if (up && !shown) { shown = true; clearInterval(iv); tellShell('picture', { id: W.mission?.id || null }); } }, 100); };
    // (black for longer than a cut: the next scene is being built. The watch page shows a quiet sign of life until the picture is back)
    let blackT = 0, dark = false; setInterval(() => { const b = fadeOf() > 0.9 && !document.querySelector('.sr-card.on, .wg-big.on'); blackT = b ? blackT + 0.2 : 0; const on = blackT > 1.8; if (on !== dark) { dark = on; tellShell('dark', { on }); } }, 200);
    setInterval(() => { const r = M.runner?.M, e = W.app?.controllerManager?.getActiveEntity?.()?.position; tellShell('beat', { id: W.mission?.id || null, i: r?.i ?? null, ready: !!W.app?.ready, sound: sounding(), at: e ? [Math.round(e.x), Math.round(e.z)] : null, line: document.querySelector('#wg .wg-sub')?.textContent?.slice(0, 60) || '', title: M.order.find((o) => o.def.id === W.mission?.id)?.def.title || null }); if (!sounding()) unlock(); }, 1000);
  } else standalone(W, M, { ui, def, unlock, sounding });

  // ---- once the story runs ----
  M.attach = (runner, order) => { M.runner = runner; M.order = order; tellShell('order', { order: order.map((o) => ({ id: o.def.id, title: o.def.title, act: o.act?.name || '' })) });
    // (lost for good, or stopped: the chapter again, never a card that waits for somebody)
    ui.failed = (why) => { M.again(W.mission?.id || order[0]?.def.id, String(why || 'lost').slice(0, 80)); return new Promise(() => {}); }; try { if (ui.pause) ui.pause.pausable = () => false; } catch {}
    // (a mission's end card, its time and its statistics: a player's. A film goes to black; the story's own last card stays)
    const hud = W.storyrun?.hud, passed = hud?.passed; if (passed) hud.passed = (c, secs) => (c?.head === 'STORY COMPLETE' ? passed.call(hud, c, secs) : ui.fade(1, 0.6));
    driver(W, M); director(W, M); watch(W, M, note); setInterval(() => { unmark(W); tidy(); }, 1000); unmark(W); tidy(); };
  W.movie = M;
  return M;
}

// the game's own address with &movie=1: one click on the title gives the sound, a small bar, the keys and the mouse kept from the game
function standalone(W, M, { ui, def, unlock, sounding }) {
  const H = document.documentElement;
  for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, (e) => { if (e.isTrusted) unlock(); }, { capture: true, passive: true });
  const bar = document.createElement('div'); bar.id = 'mc-movie';
  bar.innerHTML = '<button type="button" class="snd">Click for sound</button><span class="t"></span><button type="button" class="subs">Subtitles</button><button type="button" class="next">Next chapter</button><button type="button" class="full">Full screen</button><button type="button" class="play">Play it yourself</button>';
  document.body.appendChild(bar); const q = (s) => bar.querySelector(s);
  for (const ev of ['pointerdown', 'mousedown', 'click']) bar.addEventListener(ev, (e) => e.stopPropagation());
  const subs = (on) => { M.subs(on); q('.subs').classList.toggle('lit', on); SS.set('subs', on ? 1 : null); }; if (SS.get('subs')) subs(true);
  q('.snd').addEventListener('click', unlock); q('.subs').addEventListener('click', () => subs(!document.body.classList.contains('wg-subs'))); q('.next').addEventListener('click', () => M.skipChapter());
  q('.full').addEventListener('click', () => { try { document.fullscreenElement ? document.exitFullscreen() : H.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch {} });
  q('.play').addEventListener('click', () => { const u = new URL(location.href); for (const k of ['movie', 'autopilot', 'realpace', 'autocontinue', 'autochime', 'autochoose', 'missionsecs', 'pace', 'mission', 'step']) u.searchParams.delete(k); location.assign(u.href); });
  let awakeT = 0; addEventListener('mousemove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) < 1) return; H.classList.add('mc-movie-awake'); clearTimeout(awakeT); awakeT = setTimeout(() => H.classList.remove('mc-movie-awake'), 2600); }, { passive: true });
  setInterval(() => { const on = sounding(); bar.classList.toggle('need', !on && performance.now() - M.started > 4000); q('.snd').classList.toggle('on', on); const i = M.order.findIndex((o) => o.def.id === W.mission?.id); q('.t').textContent = i >= 0 ? `${i + 1} of ${M.order.length}: ${M.order[i].def.title}` : def.title || ''; if (!on && performance.now() - M.started > 1500) unlock(); }, 1000);
  // (nothing the viewer touches reaches the game: a key would walk him off, a click would take the pointer. The automatic player's own keys are not trusted events and pass)
  const guard = () => { for (const ev of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'wheel', 'touchstart', 'touchmove', 'touchend']) addEventListener(ev, (e) => { if (!e.isTrusted || bar.contains(e.target)) return;
    if (ev === 'keydown') { if (e.code === 'KeyF') q('.full').click(); else if (e.code === 'KeyN') q('.next').click(); if (e.metaKey || e.ctrlKey || /^F\d+$/.test(e.code) || e.code === 'Escape') { e.stopImmediatePropagation(); return; } }
    e.stopImmediatePropagation(); if (e.cancelable && ev !== 'touchstart' && ev !== 'touchmove') e.preventDefault(); }, { capture: true, passive: false }); };
  const awakeScreen = () => { const ask = () => { try { if (!document.hidden) navigator.wakeLock?.request?.('screen').catch(() => {}); } catch {} }; ask(); document.addEventListener('visibilitychange', () => { ask(); M.hold(document.hidden); }); };
  // (one click on the title, or by itself: at once when the film goes on or begins again, after a while when nobody is there)
  M.startGate = async () => { const t0 = performance.now(), again = !!(SS.get('loops') || SS.get('restarts')), hold = again ? 2500 : 5500, alone = again || navigator.userActivation?.hasBeenActive || sounding() ? hold : 16000;
    const go = document.querySelector('#wg .wg-gate .go') || document.querySelector('#wg-boot .wg-boot-go'); if (go && !again) { const t = go.querySelector('.k-pill') || go.querySelector('span'); if (t) t.textContent = 'Click to watch'; for (const x of go.querySelectorAll('span')) if (x !== t) x.remove(); }
    let clicked = false; const on = (e) => { if (e.isTrusted) clicked = true; }; for (const ev of ['pointerup', 'keyup']) addEventListener(ev, on, { capture: true, passive: true });
    for (let i = 0; i < 1800 && !W.app?.ready; i++) await sleep(100); while (document.body.classList.contains('wg-gating') && !clicked && performance.now() - t0 < alone) await sleep(100); while (performance.now() - t0 < hold) await sleep(100);
    H.classList.add('mc-movie-on'); for (let i = 0; i < 60 && document.body.classList.contains('wg-gating'); i++) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); await sleep(400); }
    for (const ev of ['pointerup', 'keyup']) removeEventListener(ev, on, { capture: true }); unlock(); guard(); awakeScreen(); M.note(`started${clicked ? ' with a click' : ''}`); };
}

// the chases at the wheel (a `rampage`: the play-through tool of the tests drove them from outside the page; here inside it), and the boost on every ride with somebody after the car.
// He keeps the distance that makes the road last as long as the talk (the crew's car goes by how close he is: rampage-rules.js leadSpeed), so that no line of it is lost
function driver(W, M) {
  const keys = ['forward', 'backward', 'left', 'right', 'boost'], now = () => W.clock?.now?.() ?? performance.now(); let raw = null, mine = false, rs = null;
  const stepNow = () => { const r = M.runner?.M; return r?.def?.steps?.[r.i] || null; };
  const tick = () => { requestAnimationFrame(tick); const R = W.rampage, cm = W.app?.controllerManager, car = W.car; if (!cm || !car) return;
    // (the wheel is this driver's while it drives: the test drive lets go of every key each frame)
    if (!raw) { raw = cm.setTouchInput.bind(cm); cm.setTouchInput = (k, v) => (mine ? undefined : raw(k, v)); }
    const P = R?.state === 'event' && R.route && !W.cutscene && !W.paused && cm.activeMode === 'car' ? R.chase?.car?.(0) : null;
    if (!P) { if (mine) { mine = false; rs = null; for (const k of keys) raw(k, 0); } const d = stepNow(); if (d?.chaserCar && W.hwDrive?.state === 'driving' && !W.cutscene && Math.abs(car.angularVel || 0) < 0.35) raw('boost', 1); return; }
    if (!mine) { mine = true; rs = { s: null, t0: now() }; }
    const d = stepNow(), rt = R.route, s = (rs.s = rt.nearest(car.position.x, car.position.z, rs.s, 200)), v = car.speed || 0, p = rt.at(s + clamp(v * 0.8 + 7, 9, 22)), polk = R.act === 'polk', ram = R.act === 'ram', turned = P.script === false;
    const px = p.x + (polk ? Math.cos(p.h) * -4.4 : 0), pz = p.z - (polk ? Math.sin(p.h) * -4.4 : 0), err = wrap(Math.atan2(px - car.position.x, pz - car.position.z) - car.heading), steer = clamp(err * 2.2, -1, 1), gap = (P.s ?? 0) - s;
    let back = R.act === 'hijack' ? 45 : ram ? -4 : polk ? 0 : 20;
    if (!polk && !ram && !turned && rt.len) { const el = (now() - rs.t0) / 1000, last = Math.max(0, ...(d?.lines || []).map((l) => (typeof l.at === 'number' ? l.at : 0))), tl = Math.min(last, d?.flip?.at ?? Infinity) + 3 - el, need = (rt.len - 25 - (P.s ?? 0)) / Math.max(1, tl); back = tl <= 0 || need >= 25 ? 20 : clamp(clamp(9 + v * 0.6, 9, 26) + (25 - need) / 0.3, 20, 95); }
    const vt = (turned ? 30 : clamp((P.speed || 0) + (gap - back) * 0.6, polk || gap < back - 10 ? 0 : 5, 46)) * (Math.abs(err) > 0.6 ? 0.55 : 1);
    let ped = false; try { const fx = Math.sin(car.heading), fz = Math.cos(car.heading); for (const o of W.street.crowd.around(car.position.x, car.position.z, 22, [])) { const dx = o.x - car.position.x, dz = o.z - car.position.z, al = dx * fx + dz * fz; if (al > 0 && al < 6 + v * 0.9 && Math.abs(dx * fz - dz * fx) < 2.2) ped = true; } } catch {}
    raw('left', steer > 0 ? steer : 0); raw('right', steer < 0 ? -steer : 0); raw('forward', !ped && v < vt ? 1 : 0); raw('backward', ped ? (v > 1 ? 1 : 0) : v > vt + 3 ? 0.7 : 0); raw('boost', !ped && (gap > back + 12 || (turned && v < 28)) && Math.abs(err) < 0.2 ? 1 : 0); };
  requestAnimationFrame(tick);
}

// the cameras of a film on the rides and on foot: the game's own view most of the time, and between it the car from the side, from the front, from a drone, low at the wheel, and
// from the roadside as it comes past; a car that waits while its people talk is gone round slowly; somebody who stands and talks is looked in the face. Laid over the game's view
// after it has been worked out (js/cameras.js makes its own afresh every frame from what it keeps), so the driving never knows of it. A scene, a call with its own picture, a crash
// and a fight keep theirs
function director(W, M) {
  const cs = W.app?.cameraSystem, cm = W.app?.controllerManager, cam = cs?.camera; if (!cs || !cam || typeof cs.update !== 'function') return;
  const V = cam.position.constructor, up0 = cs.update, S = { kind: 'game', t: 0, until: 6, n: 0, h: 0, side: 1, pin: null, y: null, foot: false, a: 0, idle: 0 }, look = new V(), pos = new V();
  const ground = (x, z, y) => { try { const g = cm.getGroundHeight(x, z, 'person'); return Number.isFinite(g) ? g : y; } catch { return y; } };
  const clear = (x, y, z, r = 0.7) => { try { return !(cm.nearColliders(x, z, r + 0.6) || []).some((c) => (c.maxY ?? 99) > y - 0.2 && (c.minY ?? -99) < y + 0.4 && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r); } catch { return true; } };
  const route = () => { const R = W.rampage; if (R?.state === 'event' && R.route?.at) { const s = R.route.nearest(W.car.position.x, W.car.position.z, null, 200); return (a) => R.route.at(s + a); }
    const r = W.gps?.route; if (!r || r.length < 2) return null; return (a) => { let px = W.car.position.x, pz = W.car.position.z, bi = 1, bd = Infinity; for (let i = 1; i < r.length; i++) { const d = Math.hypot(r[i][0] - px, r[i][1] - pz); if (d < bd) { bd = d; bi = i; } } let left = a; for (let i = bi; i < r.length; i++) { const L = Math.hypot(r[i][0] - px, r[i][1] - pz); if (L >= left && L > 0.01) { const k = left / L, h = Math.atan2(r[i][0] - px, r[i][1] - pz); return { x: px + (r[i][0] - px) * k, z: pz + (r[i][1] - pz) * k, h }; } left -= L; px = r[i][0]; pz = r[i][1]; } return null; }; };
  const CAR = ['game', 'side', 'game', 'pass', 'high', 'game', 'front', 'game', 'wheel', 'pass', 'game', 'side', 'high'], FOOT = ['game', 'lead', 'game', 'beside'], SECS = { game: 8, side: 6, front: 5.5, high: 6.5, wheel: 4.5, pass: 9, lead: 5, beside: 5, round: 14, face: 7 };
  const to = (kind, foot) => { S.kind = kind; S.t = 0; S.until = SECS[kind] * (0.85 + ((S.n * 37) % 30) / 100); S.side = (S.n * 7) % 3 === 0 ? -1 : 1; S.pin = null; S.y = null; S.a = 0;
    if (kind === 'pass') { const at = route(), v = Math.abs(W.car.speed || 0), q = at?.(clamp(v * 3.2, 32, 70)); if (!q) return to('game', foot); for (const off of [-6.4, -5.2, 6.2]) { const x = q.x + Math.cos(q.h) * off, z = q.z - Math.sin(q.h) * off, y = ground(x, z, W.car.position.y) + 1.35; if (clear(x, y, z)) { S.pin = new V(x, y, z); break; } } if (!S.pin) to('game', foot); } };
  const next = (foot) => { S.n++; const L = foot ? FOOT : CAR; to(L[S.n % L.length], foot); };
  const talking = () => { try { return (W.voice?.left?.() || 0) > 0.15 || !!W.calls?.talking; } catch { return false; } };
  cs.update = function (dt, elapsed) { const out = up0.call(this, dt, elapsed);
    try { const car = W.car, foot = cm.activeMode !== 'car', P = foot ? W.person : car, v = Math.abs(P?.speed || 0), still = !P || v < (foot ? 0.8 : 2.5);
      const off = W.cutscene || W.directed || W.paused || M.dipping || cm.activeMode === 'helicopter' || document.body.classList.contains('wg-cine') || W.crash?.director?.on || (W.combat?.enemies || []).some?.((e) => e.alive && !e.out);
      if (off || !P) { if (S.kind !== 'game') to('game', foot); S.t = 0; S.idle = 0; return out; }
      if (S.foot !== foot) { S.foot = foot; to('game', foot); } const d = Math.min(0.1, dt); S.t += d; S.idle = still ? S.idle + d : 0;
      if (still) { const k = foot ? 'face' : 'round'; if (S.kind !== k && S.idle > 1.6 && (talking() || S.idle > 5)) to(k, foot); else if (S.kind !== 'game' && S.kind !== k && S.kind !== 'pass' && S.t > 2.5) to('game', foot); }
      else if (S.kind === 'face' || S.kind === 'round') to('game', foot); else if (S.t > S.until) next(foot);
      const h1 = P.heading || 0; S.h = S.t <= d + 1e-6 ? h1 : S.h + wrap(h1 - S.h) * Math.min(1, dt * 3.2); if (S.kind === 'game') return out;
      const fx = Math.sin(S.h), fz = Math.cos(S.h), lx = Math.cos(S.h), lz = -Math.sin(S.h), x = P.position.x, y = P.position.y, z = P.position.z; let fov = 45, hi = 1.6;
      const set = (a, b, u, A, B, U, f) => { pos.set(x + fx * a + lx * b, y + u, z + fz * a + lz * b); look.set(x + fx * A + lx * B, y + U, z + fz * A + lz * B); fov = f; hi = u; };
      if (S.kind === 'side') set(0.9, 5.0, 1.9, 0.7, 0, 0.75, 44); else if (S.kind === 'front') set(7.6, 1.5 * S.side, 1.75, 0, 0, 0.8, 42); else if (S.kind === 'high') set(-15, 2.5 * S.side, 12.5, 9, 0, 0, 50); else if (S.kind === 'wheel') set(-1.2, 2.05, 0.95, 5, 1.15, 0.75, 58);
      else if (S.kind === 'lead') set(3.1, 0.9 * S.side, 1.55, 0, 0, 1.45, 38); else if (S.kind === 'beside') set(0.7, 3.2 * S.side, 1.35, 0.4, 0, 1.15, 42);
      else if (S.kind === 'round') { S.a += d * 0.1; const a = S.h + 0.75 + S.a; pos.set(x + Math.sin(a) * 6.6, y + 1.5, z + Math.cos(a) * 6.6); look.set(x, y + 0.75, z); fov = 40; hi = 1.5; }
      else if (S.kind === 'face') { S.a += d * 0.05; const a = S.h + (0.42 + S.a) * S.side; pos.set(x + Math.sin(a) * 2.3, y + 1.62, z + Math.cos(a) * 2.3); look.set(x, y + 1.55, z); fov = 34; hi = 1.62; }
      else if (S.kind === 'pass') { pos.copy(S.pin); look.set(x, y + 0.8, z); const dd = pos.distanceTo(look), past = (pos.x - x) * fx + (pos.z - z) * fz < 0; fov = clamp(2 * Math.atan(5.2 / Math.max(4, dd)) * 57.3, 13, 52); hi = null; if ((past && dd > 34) || dd > 110) { next(foot); return out; } }
      if (hi != null) { const g = ground(pos.x, pos.z, y) + Math.min(hi, 0.6); S.y = S.y == null ? Math.max(pos.y, g) : S.y + (Math.max(pos.y, g) - S.y) * Math.min(1, dt * 6); pos.y = Math.max(S.y, g); if (S.kind !== 'high' && !clear(pos.x, pos.y, pos.z, 0.45)) { if (S.kind === 'round' || S.kind === 'face') { S.side = -S.side; S.a += 0.9; return out; } to('game', foot); return out; } }
      cam.position.copy(pos); cam.up?.set?.(0, 1, 0); cam.lookAt(look); const f = this.fitFov ? this.fitFov(fov) : fov; if (Math.abs(cam.fov - f) > 1e-3) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true);
    } catch (e) { if (!S.err) { S.err = 1; console.warn('[movie] camera', e); } } return out; };
  M.shot = S;
}

// the watch: the step it is on, its log, the words said and the ground covered. None of them new for too long: the scene is ended, or the next step taken; still nothing: the chapter again
function watch(W, M, note) {
  let key = '', t = performance.now(), rung = 0;
  setInterval(() => { const r = M.runner?.M, n = performance.now(); if (document.hidden || W.paused || !r?.def || r.tok?.dead) { t = n; return; }
    const e = W.app?.controllerManager?.getActiveEntity?.()?.position, k = [r.def.id, r.i, r.log?.length, W.storySub?.id || '', W.shotNow?.si, document.querySelector('#wg .wg-sub')?.textContent || '', e ? Math.round(e.x / 6) + ',' + Math.round(e.z / 6) : ''].join('|');
    let voice = 0; try { voice = W.voice?.left?.() || 0; } catch {} if (k !== key || voice > 0) { if (k !== key) rung = 0; key = k; t = n; return; }
    if (n - t < 120000) return; t = n - 90000; rung++; note(`nothing new at ${r.def.id}:${r.i} (${rung})`);
    if (rung === 1 && W.cutscene && W.cineSkip?.()) return; if (rung <= 2) { const x = r.def.steps?.[r.i + 1]; if (x) r.gotoNow = x.id; else r.endNow = true; return; } M.again(r.def.id, 'stood still'); }, 1000);
}
