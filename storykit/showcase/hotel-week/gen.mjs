// Hotel Week: writes storykit/packs/hotel-week.json (Story Kit v2, a showcase on Mog City's San Francisco, sf-mogcity-1)
// from the screenplay (script/: every spoken line, written once) and the campaign (campaign.mjs: the clock, the light,
// objectives and state). Fourteen missions and seven nights in three acts; the nights are missions of their own (N1..N7)
// so each has its countdown, its ritual and its checkpoint. Every person and business in it is invented; every brand is a
// real name the owner licensed in writing (the pack's `licensed`; HotelWeek/SUBSTITUTIONS.md). Run from the GameMog checkout:
//   node storykit/showcase/hotel-week/sheets.mjs     # writes sheets/
//   node storykit/showcase/hotel-week/gen.mjs        # writes the pack
//   node --import ./scripts/ts-resolve.mjs scripts/storykit-showcase-hotel.ts --gate
// Jake's body is a private premium asset (made with his real-life counterpart's consent), never in this repo.
import { readFileSync, writeFileSync } from 'node:fs';
import { byId, spoken, words, LICENSED } from './script/index.mjs';
import { UNITS, LIGHTS, FAVORS, WEEK } from './campaign.mjs';
import { VOICES } from './sheets.mjs';

const HERE = 'storykit/showcase/hotel-week', OUT = 'storykit/packs/hotel-week.json';
const sheet = (id) => JSON.parse(readFileSync(`${HERE}/sheets/${id}.json`, 'utf8'));
const P = 'player', HERO = 'jake';

// ── cast ──
const SPEECH = {
  jake: { rhythm: 'quick and dry, jokes when nervous', habit: '"Okay." before he disagrees', jokes: 'dry understatement, games', never: 'threatens anyone', motifs: ['thirteen years', 'the countdown', 'on mute', 'the avocados'] },
  dana: { rhythm: 'quick, exact, lists', habit: 'teases him to tell him the truth', jokes: 'deadpan about his hobbies', never: 'begs', motifs: ['vegetables', 'timestamps', 'the fridge', '"five more minutes"'] },
  doug: { rhythm: 'unhurried; first names; questions he knows the answers to', habit: '"Hotel Guy"', jokes: 'jokes that are tests', never: 'raises his voice before the last ride', motifs: ['the neighborhood', 'arrangements', 'how this looks', 'iced coffee'] },
  victor: { rhythm: 'few words, long pauses', habit: 'answers the question under the question', jokes: 'bone dry', never: 'explains twice', motifs: ['the book', 'avocados', 'I wrote it down'] },
  mercer: { rhythm: 'fast, sweating, always explaining', habit: 'says your name twice', jokes: 'none', never: 'finishes calm', motifs: ['two kids', 'a conversation', 'the book'] },
  'masked-man': { rhythm: 'fast, muffled', habit: 'explains too much for a robber', jokes: 'none', never: 'says his name', motifs: ['the paper', 'Price'] },
  kessler: { rhythm: 'clipped orders', habit: 'none', jokes: 'none', never: 'explains', motifs: ['down'] },
  boyd: { rhythm: 'few flat words', habit: 'none', jokes: 'none', never: 'hurries', motifs: ['the job'] },
  price: { rhythm: 'smooth, trailing', habit: 'never finishes a threat', jokes: 'self-deprecating, rehearsed', never: 'says the last word of a threat', motifs: ['trust is infrastructure', 'the bridge lights', 'a safer city'] },
  park: { rhythm: 'precise, level', habit: 'lists what she has', jokes: 'dry', never: 'promises what she cannot deliver', motifs: ['a time on it', 'the numbers', 'the fifth line'] },
  ruiz: { rhythm: 'quiet, short', habit: '"sir"', jokes: 'none', never: 'raises his voice, until he does', motifs: ['the uniform', 'his mother', 'he drew'] },
  priya: { rhythm: 'brisk', habit: 'talks on mute', jokes: 'none', never: 'admits the number moved', motifs: ['the number'] },
  marcus: { rhythm: 'easy', habit: 'his kid', jokes: 'teasing', never: 'gets angry', motifs: ['the post', 'the roadmap'] },
  hoang: { rhythm: 'short and warm', habit: 'both hands round yours', jokes: 'mild', never: 'charges Doug, until he does', motifs: ['the bill', 'the coffee'] },
  teo: { rhythm: 'none', habit: 'none', jokes: 'none', never: 'speaks', motifs: ['the jacket'] },
  auntie: { rhythm: 'flat, final', habit: 'prices everything', jokes: 'the arithmetic of it', never: 'hurries a decision', motifs: ['the envelope', 'nobody'] },
  sal: { rhythm: 'one word', habit: 'asks the obvious', jokes: 'accidental', never: 'says two sentences', motifs: ['who?'] },
  junie: { rhythm: 'fast, delighted', habit: 'holds the phone up', jokes: 'the post', never: 'lets it go', motifs: ['the lock screen', 'launch day'] },
  rosa: { rhythm: 'plain and quick', habit: 'wipes her hands', jokes: 'about the television', never: 'gossips about Victor', motifs: ['the gray van', 'the permit'] },
  advocate: { rhythm: 'clear', habit: 'the question under the proposal', jokes: 'none', never: 'shouts', motifs: ['who checks the company'] },
  jensen: { rhythm: 'quick and warm, a showman', habit: 'answers the question you did not ask', jokes: 'generous ones, with a hook in them', never: 'asks for anything back out loud', motifs: ['the company', 'the car', 'passengers'] },
  ocampo: { rhythm: 'wry and slow', habit: '"How long now?"', jokes: 'his grandson', never: 'asks the wrong question', motifs: ['Mr. Fourteen-twelve', 'the crossword'] },
  chair: { rhythm: 'official', habit: 'two minutes each', jokes: 'none', never: 'takes a side', motifs: ['the clock'] },
  anchor: { rhythm: 'bright, even', habit: 'turns everything into a headline', jokes: 'none', never: 'pauses', motifs: ['Hotel Guy'] },
  // (Goonstown Phase C)
  mandi: { rhythm: 'low, unbothered, Chicago-blunt: few words, all final', habit: 'calls Jake "Hotel"; "Cute."', jokes: 'funnier, never louder, when she is scared', never: 'says please', motifs: ['the coat', 'tyres', 'the car', 'her abuelo'] },
  // (Goonstown C3: Jay's crew, the women in white; voices stubbed until the owner casts them (ElevenLabs))
  w1: { rhythm: 'few words, flat and level, a driver calling a road', habit: 'reads every sign out loud', jokes: 'bone dry', never: 'hurries, or follows anyone', motifs: ['arrows', 'the line', 'white car'] },
  w2: { rhythm: 'quick, a grin in it', habit: 'calls the men by their first names, slowly', jokes: 'at the men', never: 'lets a "champ" go', motifs: ['back home', 'round two', 'the coat'] },
  w3: { rhythm: 'precise, unhurried, a nurse at three a.m.', habit: 'counts what she stitched', jokes: 'clinical', never: 'raises her voice', motifs: ['the book', 'stitches', 'the coins'] },
  duke: { rhythm: 'a big friendly bass, laughing mid-line', habit: 'calls everyone "champ"', jokes: 'delighted to be hit', never: 'stops smiling', motifs: ['sunflower seeds', 'round two', 'Goonstown'] },
  lucy: { rhythm: 'precise and fast, a boardroom cadence', habit: '"Two things."; calls Jenna "babe"', jokes: 'answers feelings with numbers', never: 'raises her voice: she gets more polite', motifs: ['two things', 'the pilot', 'trust me', 'the El tracks'] },
  che: { rhythm: 'soft and slow, paternal', habit: 'never hurries anyone', jokes: 'none', never: 'raises his voice', motifs: ['upstairs', 'breathe out slower'] },
  mayor: { rhythm: 'sings the ends of sentences; purr, roar, then very soft', habit: 'calls everyone baby; "our guest" for Jake', jokes: 'murder as admin', never: 'takes the mask off', motifs: ['casting', 'the poll', 'Chat decides', 'the parade'] },
  gary: { rhythm: 'hesitant, then exact', habit: 'writes tickets by reflex', jokes: 'accidental', never: 'breaks a parking rule', motifs: ['the red zone', 'the boot', 'road closures'] },
  driftline: { rhythm: 'calm, synthetic', habit: 'announces what it is doing', jokes: 'none, which is the joke', never: 'breaks the law', motifs: ['red lights', 'I will wait'] },
};
const COLOR = { jake: '#3E7CB1', dana: '#D98E04', doug: '#B23A48', victor: '#6B8F3C', mercer: '#8C6A5D', kessler: '#4A4E54', boyd: '#556B4F', price: '#1E2A44',
  park: '#7A7F8C', ruiz: '#2F4A7A', priya: '#2F4858', marcus: '#7D8B99', hoang: '#C8A97E', teo: '#C23B22', auntie: '#3D4A57', sal: '#5B5F63', junie: '#4C6A92',
  rosa: '#7E9C6B', mandi: '#F2EFE8', duke: '#2E2A26', w1: '#F4F4F2', w2: '#EDEBE6', w3: '#E6E4E0', lucy: '#E9E4D8', che: '#2B2F3A', 'che-voice': '#2B2F3A', sedan: '#DDE6F0', dispatch: '#9AA4B0', advocate: '#5A3A4A', mayor: '#FF3DB0', gary: '#7C7660', ocampo: '#3A2A2E', jensen: '#6A2FB0', 'masked-man': '#222222', chair: '#8A8A8A', anchor: '#E0B0FF', driftline: '#E8F1F5' };
const ANCHOR = { jake: 'office-worker', dana: 'young-mother', doug: 'cop', victor: 'grandfather', mercer: 'cop', kessler: 'cop', boyd: 'cop', price: 'old-boss',
  park: 'office-worker', ruiz: 'cop', priya: 'office-worker', marcus: 'office-worker', hoang: 'chef', teo: 'teen', auntie: 'mechanic', sal: 'mechanic', junie: 'teen',
  rosa: 'street-vendor', advocate: 'office-worker', ocampo: 'doorman', jensen: 'old-boss', mandi: 'young-hero', duke: 'cop', lucy: 'office-worker', w1: 'young-hero', w2: 'young-hero', w3: 'office-worker', mayor: 'old-boss', gary: 'office-worker' };
const HEARD = { 'masked-man': ['Masked man', 'one of the robbers, behind a mask'], chair: ['The Chair', 'chairs the hearing'], anchor: ['News anchor', 'the evening news'],
  driftline: [words('{WAYMO}'), "the robotaxi's voice"],
  // (Goonstown C2: the calm voice behind Lucy's call, unnamed until the man upstairs is revealed (T3))
  'che-voice': ['A calm voice', 'on a speakerphone; in the room behind Lucy'],
  // (Goonstown C4, Story v2: the police dispatcher, a flat calm radio alto, heard on Doug's dash and Jenna's scanner app)
  dispatch: ['Dispatch', 'the police radio'],
  // (Goonstown C3: Lucy's car's own voice, distinct from the robotaxi's)
  sedan: ['The car', "Lucy's company car's own voice"] };
// (the calm voice is Che's own voice in HotelWeek's renders (its reference is che's); its fallback block here is its own,
// as the gate wants every cast voice distinct)
const VOICE_OF = (id) => VOICES[id] || (id === 'che-voice' ? { id: 'che-voice-v1', blend: { am_echo: 0.6, am_fenrir: 0.4 }, speed: 0.88, pitch: -1.4, description: 'a calm man of sixty on a speakerphone, soft and slow, very low' }
  : id === 'dispatch' ? { id: 'dispatch-v1', blend: { af_nicole: 0.6, af_sarah: 0.4 }, speed: 1.0, pitch: -0.6, description: 'a police dispatcher on the radio, a flat calm alto, never hurried' } : undefined);
const cast = [
  ...Object.keys(ANCHOR).map((id) => ({ id, color: COLOR[id], anchor: ANCHOR[id], sheet: sheet(id), voice: VOICES[id], speech: SPEECH[id] })),
  // (Goonstown C3: Police Chief Augustin Che on Mog City's Mr. Big (the owner's plan: "Mog City's Mr. Big body (an original
  // character)"), renamed; his voice HotelWeek's own (che-v1). Seen in public as the reformer; heard on the terrace and
  // behind Lucy's call as 'A calm voice' (che-voice, his voice, no name) until Act III says who he is)
  { id: 'che', model: 'mogcity/mrbig', name: 'Chief Che', role: 'the Chief of Police', color: COLOR.che, voice: VOICES.che, speech: SPEECH.che },
  ...Object.entries(HEARD).map(([id, [name, role]]) => ({ id, color: COLOR[id], voiceOnly: true, name, role, voice: VOICE_OF(id), speech: SPEECH[id] || SPEECH.che })),
];
const VOICE_ONLY = new Set(Object.keys(HEARD));

// ── places: the city's own keys (cities.ts PLACES.sf, Hotel Week's with them: HOTEL_WEEK_SF) and two aliases of them ──
const places = {
  // (the story's places that Mog City's place library has no key of its own for: each an existing San Francisco key)
  station: { '@': 'goldengate_ave', name: 'the district station lot, Golden Gate Ave' },
  'hyde-st': { '@': 'goldengate_ave', name: 'Hyde St at Golden Gate Ave' },
  'polk-block': { '@': 'larkin_eddy', name: 'round the block from Larkin & Eddy' },
  'market-st': { '@': 'market', name: 'Market St' },
  'water-edge': { '@': 'pier48', name: "the water's edge, the end of the pier" },
  'corner-grocery': { '@': 'valencia_15', name: 'the grocery on Valencia St' },
  // (the seawall's path out of the lot, walked to in the fog: a sub-place of the lot)
  'bridge-path': { '@': 'bridge-lot', name: 'the path along the seawall', offset: { right: 0, fwd: 55 } },
  // (Park's borrowed office: the floor above the clinic)
  'park-office': { '@': 'post-clinic', name: "Park's borrowed office, above the clinic" },
  // (the cold-storage building's side door, the one with no handle on the outside: round the building from the dock)
  'cold-side-door': { '@': 'cold-storage-dock', name: 'the side door with no handle on the outside', offset: { right: 14, fwd: 6 } },
  // (Night Five: where the night bus put him down, along Geary from the hotel's door; he walks the rest: the owner, 30 Nov,
  // no view of Jake riding anywhere)
  // (Goonstown C3: the Goon Squad's tow yard under the freeway, Duke's lot: "Goonstown")
  'goon-yard': { '@': 'under280', name: 'the tow yard under the freeway' },
  // (Goonstown C3: the red light on Van Ness where the robotaxi stops and Mandi's car comes through Mercer's)
  // (Goonstown C3: where Jake leaves Mercer's car, out of the Presidio's fog)
  'dump-spot': { '@': 'broadway', name: 'a dark block of Broadway by the Presidio wall' },
  ditch: { '@': 'vn_broadway', name: 'the red light at Van Ness and Broadway' },
  'night-stop': { '@': 'halcyon', name: 'the night bus stop on Geary St', offset: { right: 40, fwd: 6 } },
};

// ── vehicles: Doug's unmarked sedan, Ruiz's patrol car, Jake's own car (Mission 14 and free roam) ──
const BASE = JSON.parse(readFileSync('storykit/vehicles/sheets/black-sedan.json', 'utf8'));
const car = (o) => ({ ...BASE, ...o, story: { ...BASE.story, ...o.story } });
// (Oaktown's Blackout, its sheet's look and feel: gamemog.com/g/oaktown's world, the car's sheet word for word but its story)
const BLACKOUT = { noun: 'coupe', family: 'car4', class: 'muscle', era: 1970, condition: 'daily', proportions: { length: 0.2, rideHeight: -0.2, wheelSize: 0.2, bonnet: 0.5 },
  body: { rear: 'fastback', doors: 2, roof: 'fixed', crease: 'muscle-hips', hood: 'scoop', aero: 'ducktail', trim: 'black' },
  face: { lamps: 'round-pair', grille: 'horizontal-bars', bumper: 'chrome-blade', fog: false }, tail: { lamps: 'bars', exhaust: 'twin', plate: 'bumper' },
  paint: { base: '#141414', finish: 'matte', stripes: 'none', livery: null }, wheels: { style: 'five-spoke', finish: 'black', tyre: 'low-profile' },
  interior: { seat: '#3A2A1E', material: 'leather', dash: 'analog', wheel: 'three-spoke' }, props: [], sound: { engine: 'v8-cammed', character: 0.8, gears: 4 },
  handling: { pace: 0.3, pull: 0.5, grip: -0.2, weight: 0.3, turnIn: -0.1, brakes: -0.2, character: 'tail-happy' }, abilities: ['boost'] };
const vehicles = [
  car({ id: 'doug-car', label: "Doug's police car", noun: 'sedan', class: 'sedan', condition: 'tired', paint: { base: '#3A3F46', finish: 'matte' },
    body: { ...BASE.body, roof: 'fixed', trim: 'black' }, wheels: { style: 'steel-hubcap', finish: 'black', tyre: 'road' }, interior: { ...BASE.interior, seat: '#2B2B2B', material: 'cloth' },
    story: { owner: 'doug', nickname: 'the cruiser', oneLine: 'A marked police Interceptor with a radio under the dash and two iced coffees in the cup holders.' }, plate: '7DGX 412' }),
  car({ id: 'ruiz-car', label: 'Patrol car', noun: 'sedan', class: 'cruiser', condition: 'daily', paint: { base: '#F2F2F0', finish: 'gloss' },
    body: { ...BASE.body, roof: 'fixed', trim: 'black' }, wheels: { style: 'steel-hubcap', finish: 'black', tyre: 'road' }, interior: { ...BASE.interior, seat: '#1F1F1F', material: 'cloth' },
    story: { owner: 'ruiz', nickname: 'the patrol car', oneLine: 'A white patrol sedan, no crest, the light bar dark until it is needed.' }, plate: '9PTL 220' }),
  // (the owner, 30 Nov: Det. Doug drives two cars, both played: the marked Interceptor from Mission 02 to 09, then from
  // Mission 10 his own, a look-alike of the Training Day car; the switch after M09 'A Wanted Man' (the news shows Jake at
  // the wheel of a police vehicle: the department car is too hot). Structure only, no new words. The engine draws it on a
  // stand-in model, hotel/doug-coupe, until the owner buys one)
  // (Goonstown, the owner 2 Dec: "Jake's car is the Oaktown coupe in matte black, replacing the current Monte Carlo". The
  // Monte Carlo look-alike (hotel/doug-coupe) is gone everywhere it was: the coupe from Mission 10 and Jake's own car are
  // Oaktown's Blackout, a matte black 1970 fastback (gamemog.com/g/oaktown, its sheet as that world has it), built from
  // its sheet: no badge, low specular, high roughness)
  car({ id: 'doug-coupe', ...BLACKOUT, label: "Doug's coupe", story: { owner: 'doug', nickname: 'the coupe', oneLine: 'A matte black 1970 fastback coupe, a scoop on the hood and a ducktail; no badges.' }, plate: '4LOW 778' }),
  car({ id: 'jakes-car', ...BLACKOUT, label: "Jake's car", story: { owner: 'jake', nickname: 'the Blackout', oneLine: 'A matte black 1970 fastback coupe, a scoop on the hood and a ducktail; no badges.' }, plate: '8JKE 013' }),
  // (the supercar Jensen Wong hands Jake in Act III: Jensen Return's lime supercar in purple. Its sheet is the fallback an
  // engine without the model draws; Mog City wears the model, hotel-cars.js 'jensen-wedge')
  // (Goonstown Phase C: Lucy Navarro's company sedan, the Mega Corp fleet's white electric fastback, Mandi's car all of Act
  // II. Its sheet is the fallback an engine without the model draws; Mog City builds it from its own sheet, hotel-cars.js
  // 'lucy-sedan'; no maker's name or badge)
  car({ id: 'lucy-sedan', label: 'The white sedan', noun: 'sedan', class: 'sedan', condition: 'showroom', era: 2025, paint: { base: '#E9EAE7', finish: 'pearl' },
    body: { ...BASE.body, rear: 'fastback', doors: 4, roof: 'fixed', trim: 'black' }, wheels: { style: 'turbine', finish: 'gunmetal', tyre: 'low-profile' }, interior: { ...BASE.interior, seat: '#E6E2DA', material: 'leather' },
    handling: { ...BASE.handling, pace: 0.6, pull: 0.9, grip: 0.45, weight: 0.4, turnIn: 0.3, brakes: 0.5, character: 'planted' },
    story: { owner: 'mandi', nickname: 'the sedan', oneLine: "Lucy's company car: a white electric fastback, silent, a screen that wakes up and says good morning to her." }, plate: 'MEGA 7' }),
  car({ id: 'jensen-car', label: 'The purple supercar', noun: 'coupe', class: 'supercar', condition: 'showroom', era: 2025, paint: { base: '#5E1FA6', finish: 'gloss' },
    body: { ...BASE.body, rear: 'fastback', doors: 2, roof: 'fixed', trim: 'black' }, wheels: { style: 'five-spoke', finish: 'black', tyre: 'low-profile' }, interior: { ...BASE.interior, seat: '#141414', material: 'leather' },
    handling: { ...BASE.handling, pace: 0.9, pull: 0.85, grip: 0.7, weight: 0.3, turnIn: 0.4, brakes: 0.7, character: 'planted' },
    story: { owner: 'jake', nickname: 'the purple car', oneLine: 'A purple mid-engined supercar on loan from the man who signs his checks; no badge anywhere.' }, plate: 'MEGA 1' }),
];

// ── helpers ──
const unit = (id) => UNITS.find((u) => u.id === id);
const lightOf = (l) => LIGHTS[l];
const setLight = (l) => ({ dawn: 'day', midday: 'day', golden: 'golden', twilight: 'night', midnight: 'night' })[lightOf(l).time];
const objective = (u, k) => { const o = u.objectives.find(([id]) => id === k); if (!o) throw new Error(`${u.id}: no objective ${k}`); return o[1]; };
const lines = (sid, from = 0, to = Infinity) => spoken(byId(sid)).slice(from, to);
const sayStep = (l, extra = {}) => ({ type: 'say', who: l.who, text: l.text, ...(l.how ? { how: l.how } : {}), ...(l.pre ? { pre: l.pre } : {}), wait: true, ...extra });
const SAYAT = (at, l) => ({ type: 'say', at, who: l.who, text: l.text, ...(l.how ? { how: l.how } : {}), wait: false });
const countdown = (u) => ({ type: 'countdown', at: u.countdown, glance: 3.5 });
// the day a unit's clock time falls on (a night after midnight is the next calendar day)
const dayAt = (u, hhmm) => (u.kind === 'night' && Number(hhmm.slice(0, 2)) < 12 ? u.day + 1 : u.day);
let CUR = null; // (the unit being built: its time steps carry its day)
// the clock moved on (Mog City's time step): a cut (blend 0) or a sweep; light names the story's light for the reader
const clock = (to, light, blend = 0) => ({ type: 'time', at: `D${dayAt(CUR, to)} ${to}`, blend, light, ...(SKY[CUR.day] && to >= '06:00' ? { sky: SKY[CUR.day] } : {}), ...(blend ? { wait: true } : {}) });
// the day's sky (the master prompt, section 8): Day Five's overcast hangover, Day Six's storm
const SKY = { 5: 'overcast', 6: 'storm' };

// a set: its fallback room and Hotel Week's interior, its light and its people (the hero first, the others in an arc facing him)
// the story's interiors: the places crew's room where Mog City has one (rooms-hw.js), else an older room with the wanted interior named
const ROOMS = { 'hotel-room': 'room-1412', 'room-1413': 'room-1413', 'hotel-lobby': 'hotel-lobby', 'hotel-bar': 'hotel-lobby', 'hotel-corridor': 'hotel-hallway-14', market: 'reyes-market',
  'noodle-counter': 'noodle-counter', 'glass-house': 'glass-house-reception', 'body-shop': 'body-shop-booth', 'paint-booth': 'body-shop-booth',
  'hospital-room': 'hospital-room', 'hearing-room': 'city-hall-rotunda', rotunda: 'city-hall-rotunda', bakery: 'bakery', kitchen: 'jake-kitchen', 'cold-storage': 'cold-storage-office' };
const OLDER = { 'car-garage': 'garage', 'flower-shop': 'pizzeria', station: 'bank-office', restaurant: 'pizzeria', clinic: 'bank-office', office: 'office-exec', 'night-bus': 'office-van' };
const HOTEL = new Set(['hotel-room', 'hotel-lobby', 'hotel-bar', 'hotel-corridor']);
// each room's state in a scene (rooms-hw.js reads them: the night's chain, the glass of water, the note, the sign...)
const STATE = { 'N3.ritual': { bar: 'low' }, 'M09.news': { water: true, note: true, mussed: true }, 'N7.ritual': { dnd: true, tv: true, ultrasound: 'tv' },
  'M02.towel': { after: true }, 'M02.doug': { after: true }, 'M02.favor1': { after: true }, 'M13.falls': { bill: true }, 'M06.dinner': { dinner: true, ultrasound: false },
  'M06.video': { dinner: true, ultrasound: false }, 'M14.home': { ultrasound: 'fridge' }, 'M14.counter': { ultrasound: 'fridge', groceries: true }, 'M13.victor': { victor: true }, 'M13.carry': { victor: true },
  'N6.ritual': { chair: true }, 'N4.ritual': { mussed: true } };
// where people stand in the places crew's rooms (their marks, rooms-hw.js: [x, z] from the room's middle), and how
const STAND = {
  // (C4: the rescue in Room 1413 (Mog City rooms-hw.js room1413: the door at [0.9, 3.2], Dana's armchair at [1.55, -2.0], the
  // bed along the left wall): Jake and Jenna just inside the door, the women between them and Dana, Doug in from the door)
  'room-1413': { jake: { at: [0.15, 2.15], face: 'w1' }, mandi: { at: [0.95, 2.45], face: 'w1' }, dana: { at: [1.55, -2.0], pose: 'sit' }, w1: { at: [-0.9, -1.4] }, w2: { at: [-0.25, -0.1] }, w3: { at: [1.75, -0.45] }, doug: { at: [0.75, 1.25] } },
  'hotel-lobby': { ocampo: { at: [4.3, 1.6], face: 'jake' }, jake: { at: [2.9, 1.6], face: 'ocampo' }, doug: { at: [-3.6, -0.85], pose: 'leanBar', face: 'jake' } },
  'reyes-market': { victor: { at: [2.9, -1.4] }, jake: { at: [-0.15, -2.0] }, mercer: { at: [1.7, -1.4] }, kessler: { at: [1.2, 1.6] }, doug: { at: [1.6, -0.6] } },
  'noodle-counter': { hoang: { at: [-1.2, 0.6] }, doug: { at: [-0.05, -0.55], pose: 'sit' }, jake: { at: [-0.05, 0.3], pose: 'sit' } },
  'jake-kitchen': { dana: { at: [-0.2, -0.05], pose: 'sit' }, jake: { at: [0.8, 1.25], pose: 'sit' } },
  'hospital-room': { victor: { at: [-0.6, -0.3], pose: 'sit' }, jake: { at: [0.95, 0.4], pose: 'sit' } },
  bakery: { park: { at: [-0.6, -2.9], pose: 'sit' }, jake: { at: [-0.6, -1.7], pose: 'sit' } },
  // (Goonstown C3: Chief Che up from the front row beside the dais, facing the room)
  'city-hall-rotunda': { che: { at: [1.6, -1.7], face: 'jake' }, price: { at: [0, -1.6] }, rosa: { at: [-1.4, -1.2] }, advocate: { at: [1.4, -1.2] }, doug: { at: [6.6, -2.0] }, mercer: { at: [7.4, -2.0] },
    jake: { at: [-1.0, 7.2] }, park: { at: [-0.1, 3.0] } },
  'body-shop-booth': { jake: { at: [0, -0.6], pose: 'kneel' }, doug: { at: [0, 2.2] } },
  // (Jensen's garage: Jensen by the purple car's nose, Jake across the pool of light from him)
  garage: { jensen: { at: [-0.2, 1.3], face: 'jake' }, jake: { at: [1.2, 3.3], face: 'jensen' } },
};
function setOf(interior, light, people, sid) {
  const others = people.filter((p) => p !== HERO);
  const room = ROOMS[interior] || OLDER[interior] || interior;
  const def = { room, light: setLight(light), people: [] };
  if (OLDER[interior]) def.interior = interior;
  if (people.includes(HERO)) def.people.push({ who: HERO, at: [0, 1.2], face: others[0] || 0, pose: 'idle', look: others[0] || 'lens' });
  others.forEach((p, i) => def.people.push({ who: p, at: [Math.round(((i - (others.length - 1) / 2) * 1.5) * 10) / 10, -0.6], face: people.includes(HERO) ? HERO : 0, pose: 'talk' }));
  const sc = sid ? byId(sid) : null;
  if (sc && CUR) { def.time = sc.clock; def.day = dayAt(CUR, sc.clock); if (CUR.weather === 'rain') def.weather = 'rain'; else if (CUR.weather === 'mist') def.weather = 'fog'; }
  if (HOTEL.has(interior) && CUR) def.night = CUR.kind === 'night' ? Number(CUR.id.slice(1)) : Math.max(1, CUR.day - 1);
  if (sc && STATE[sc.id]) Object.assign(def, STATE[sc.id]);
  // (on the room's marks where the places crew gave them: the counter, the stools, the kitchen table, the lectern)
  for (const p of def.people) { const m = STAND[room]?.[p.who]; if (m) { p.at = m.at; if (m.pose) p.pose = m.pose; if (m.face && people.includes(m.face)) p.face = m.face; } }
  // (in the rotunda the hearing's Jake is at the back and Park's is on the aisle: two people, one mark each)
  if (room === 'city-hall-rotunda' && people.includes('park')) { const j = def.people.find((p) => p.who === HERO); if (j) j.at = [0.8, 3.0]; }
  if (room === 'stage') def.house = 'calm';
  return def;
}
const close = (who) => ({ cam: { rel: who, right: 0.35, up: 0.05, fwd: 1.4 }, look: { rel: who }, fov: 38 });
const wideOn = (who, at) => ({ cam: { rel: who, right: 2.4, up: 1.5, fwd: 3.6 }, look: { rel: at || who }, fov: 50, dur: 2.8 });
const shotLine = (l) => ({ say: l.who, line: l.text, ...(l.how ? { how: l.how } : {}), ...(l.pre ? { pre: l.pre } : {}) });
// a scene's lines (or a slice of them) as cutscenes in a set: an establishing shot, then each line on its speaker (a voice
// that is heard and never seen is played over whoever it is said to); at most 12 shots a cutscene
function setScene(id, sid, { interior, people, from = 0, to = Infinity, light, stand = {}, sting, first = true, extra } = {}) {
  const sc = byId(sid), ls = lines(sid, from, to), lit = light || sc.light;
  const set = setOf(interior, lit, people, sid);
  const shots = first ? [wideOn(people.includes(HERO) ? HERO : people[0], people.find((p) => p !== HERO) || people[0])] : [];
  for (const l of ls) {
    const on = stand[l.who] || (VOICE_ONLY.has(l.who) || !people.includes(l.who) ? (people.includes(HERO) ? HERO : people[0]) : l.who);
    shots.push({ ...close(on), ...shotLine(l) });
  }
  if (extra) shots.push(...extra);
  const out = [];
  for (let i = 0; i < shots.length; i += 12) out.push({ type: 'cutscene', id: `${id}${i ? '-' + i / 12 : ''}`, set, shots: shots.slice(i, i + 12), ...(i === 0 && sting ? { sting } : {}) });
  return out;
}
// a scene on the street, at its place: its people stood beside the hero first (npc steps), framed by grammar
function streetScene(id, sid, { people, from = 0, to = Infinity, at, sting, first = true, keep = false } = {}) {
  const sc = byId(sid), ls = lines(sid, from, to);
  const others = people.filter((p) => p !== HERO);
  const steps = others.map((who, i) => ({ type: 'npc', who, at: { rel: 'player', right: Math.round((1.6 + i * 1.4) * (i % 2 ? -1 : 1) * 10) / 10, fwd: 2.6 + i * 0.6 } }));
  const listener = others[0];
  const shots = first && listener ? [{ frame: 'two', on: P, at: listener, dur: 2.6 }] : [];
  for (const l of ls) {
    if (l.who === HERO) shots.push(listener ? { frame: 'ots', on: listener, at: P, ...shotLine(l) } : { frame: 'close', on: P, ...shotLine(l) });
    else if (VOICE_ONLY.has(l.who) || !others.includes(l.who)) shots.push({ frame: 'close', on: P, ...shotLine(l) });
    else shots.push({ frame: 'ots', on: P, at: l.who, ...shotLine(l) });
  }
  for (let i = 0; i < shots.length; i += 12) steps.push({ type: 'cutscene', id: `${id}${i ? '-' + i / 12 : ''}`, place: `@${at || sc.where}`, shots: shots.slice(i, i + 12), ...(i === 0 && sting ? { sting } : {}) });
  if (!keep) for (const who of others) steps.push({ type: 'npc', who, remove: who });
  return steps;
}
// (the Mayor cut: GOON ZOOM, the owner's name for it: the same grid as Jake's work call. tiles: [who, office, label, sub, opts])
const goonZoom = (id, sid, tiles, { ev = {}, as = {}, title = 'GOON ZOOM · Town hall (recurring)', end = 'drop' } = {}) => ({ type: 'vcall', id, title, device: 'laptop', layout: 'speaker', end, time: 'night',
  people: tiles.map(([who, office, label, sub, o]) => ({ who, office, label, sub, ...(o || {}) })),
  lines: lines(sid).flatMap((l, i) => [...(ev[i] || []), { who: as[l.who] || l.who, line: l.text, ...(l.how ? { how: l.how } : {}), ...(l.muted ? { muted: true } : {}), ...(l.pre ? { pre: l.pre } : {}) }]).concat(ev.end || []) });
const TALK = (ls) => ls.map((l) => ({ ...l, ...(l.pre ? { pause: l.pre } : {}) }));
const callStep = (sid, who, extra = {}) => ({ type: 'call', who, lines: lines(sid, extra.from || 0, extra.to ?? Infinity), ring: 4, ...Object.fromEntries(Object.entries(extra).filter(([k]) => !['from', 'to'].includes(k))) });
const rel = (meters) => ({ type: 'set', set: { meters: Object.fromEntries(Object.entries(meters).map(([k, v]) => [k, { add: v }])) } });
const dayCard = (u) => { const w = WEEK.find((d) => d.day === u.day); return { type: 'transition', kicker: `DAY ${['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'][u.day - 1]}`, text: w.name, sub: `${w.weekday} · ${u.clock.start} · ${u.countdown} to launch`, secs: 4, clock: u.clock.start, time: lightOf(u.lights[0][1]).time }; };
// the nightly ritual: its beats in order, each with the night's own steps (or the engine's default), what breaks tonight
const ritual = (u, breaks, beats, extra = {}) => ({ type: 'ritual', night: Number(u.id.slice(1)), breaks, note: u.ritual.breaks, beats, ...extra });
const PLACE_NAME = { 'reyes-market': 'Ellis St', 'hyde-st': 'Hyde St', 'cold-storage': 'Terry A. Francois Blvd', 'polk-block': 'Polk St', 'soma-building': 'Folsom St' };
const favor = (id, extra = {}) => { const f = FAVORS.find((x) => x.id === id); return { type: 'favor', id, label: f.label, verb: f.verb, filmedBy: f.filmedBy, where: PLACE_NAME[f.place], ...extra }; };

// (Goonstown C2: the Hyde Street Jump's talk held for its moments (the ride's set piece: hyde-jump.js W.storyEvents), and
// Mandi's barks as she shoots, the bible's section 6)
const JUMP_AT = { "There's a cable car!": 'crest', 'Clip that! Somebody clip that!': 'landed', 'Piers. A hundred buildings with no windows.': 'gate' };
const GUNNER_BARKS = [{ who: 'mandi', text: 'Tire.', on: 'hit', how: 'deadpan' }, { who: 'mandi', text: "That's one.", on: 'hit' }, { who: 'mandi', text: 'Hold it steady, Hotel.', on: 'hit' },
  { who: 'mandi', text: 'Nice.', on: 'wreck', how: 'deadpan' }];

// ── the opening: San Francisco from the air, then Larkin Street, then the title (C3.1: Room 1412 and the kitchen cut) ──
// (C5: the opening speaks no line now: M01.open's two are out of the campaign)
const opening = {
  place: '@halcyon', time: 'dawn',
  // (C4.1, the owner, 5 Dec: "delete opening scene with Det Doug and chef": the noodle counter's set and its chef cut. Doug
  // is met on the street instead: alone at the kerb on Hyde Street at dawn, a slow push in on him, Hoang heard from the
  // window off-screen, his own card. The same two voiced lines, no new takes)
  // (C5, the owner 7 Dec: "delete Det. Doug from opening cutscene, go straight to Mega Corp conference call": his Hyde Street
  // shots and his card cut; the air, Jake's card and the title, then Mission 1's call)
  shots: [
    { cam: 'bridge-west-span', look: 'bridge-mid', fov: 50, dur: 7, where: { name: 'Yay Area, CA', sub: 'The Golden Gate · 8:00 AM · June' } },
    { cam: { rel: 'player', right: -30, up: 90, fwd: -80 }, to: { rel: 'player', right: -10, up: 60, fwd: -70 }, look: 'player', fov: 55, dur: 7 },
    { cam: { rel: 'player', right: 6, up: 40, fwd: -30 }, look: { rel: 'player' }, fov: 48, dur: 5,
      card: { who: HERO, is: 'hero', role: 'Hotel Guy. Thirteen years. Do not disturb.' } },
    // (C3.1, the owner: Room 1412's morning news and Dana's kitchen card cut. Jake's own card stays, on the hotel's lit window)
    { cam: { rel: 'player', right: -8, up: 6, fwd: -22 }, look: 'player', fov: 50, dur: 5, title: true },
  ],
};

// ── the comment feeds under the post (names and words invented) ──
const FEED_LEGEND = [
  { user: 'nightowl_88', text: 'HOTEL GUY IS A LEGEND', likes: '48.2k' }, { user: 'mira.k', text: "bro booked a whole week. a WEEK", likes: '21.9k' },
  { user: 'dadjokes_dave', text: 'his wife is a saint and I want to hear her side', likes: '33.1k' }, { user: 'quietpixel', text: '13 years. respect.', likes: '18.8k' },
  { user: 'kevin_r', text: 'is this a cry for help', likes: '9.1k' }, { user: 'lunchbreak', text: "honestly I'd do the same and I'm not even sorry", likes: '7.4k' },
  { user: 'saltydog', text: 'cheating 100%. nobody needs seven nights', likes: '2.3k' }, { user: 'grandma_pat', text: 'Does he have enough socks', likes: '15.6k' },
];
const FEED_TURNED = [
  { user: 'nightowl_88', text: 'deleting my last comment. what is happening', likes: '30.9k' }, { user: 'mira.k', text: 'the envelope. THE ENVELOPE', likes: '25.1k' },
  { user: 'saltydog', text: 'told you. nobody needs seven nights', likes: '19.8k' }, { user: 'factcheck_fran', text: 'everyone calm down, it is one news report', likes: '4.2k' },
  { user: 'kevin_r', text: 'it WAS a cry for help', likes: '12.7k' }, { user: 'grandma_pat', text: 'I knew about the socks', likes: '8.8k' },
];
const FEED_ASKING = [
  { user: 'nightowl_88', text: 'DID HE MAKE IT', likes: '61.2k' }, { user: 'mira.k', text: 'four minutes. FOUR MINUTES', likes: '40.4k' },
  { user: 'junie.wrenches', text: 'he made it. trust me. I know a guy', likes: '77.7k' }, { user: 'grandma_pat', text: 'Hope he got some sleep', likes: '22.1k' },
  { user: 'kevin_r', text: 'not a cry for help. a cry for a week. understood', likes: '31.3k' },
];

// ═══ the missions ═══
const M = {};
const mission = (id, o) => {
  const u = unit(id);
  const day = dayAt(u, u.clock.start);
  M[id] = { id, title: u.title, vehicle: o.vehicle || 'on-foot', start: o.start, time: `D${day} ${u.clock.start}`, ...(u.weather && u.weather !== 'clear' ? { weather: u.weather } : {}),
    clock: { ...(SKY[u.day] ? { sky: SKY[u.day] } : {}), day, start: u.clock.start, end: u.clock.end === '24:00' ? '23:59' : u.clock.end, light: u.lights[0][1] },
    card: 'slam', ...(o.verbs ? { verbs: o.verbs } : {}), stakes: o.stakes, passLine: o.passLine, steps: o.steps };
  return M[id];
};

// ── M01 · Out of Office ──
{
  const u = unit('M01'); CUR = u;
  mission('M01', { start: '@halcyon', stakes: 'Seven nights, one game, thirteen years of waiting. And an errand.', passLine: 'The robotaxi waits at the curb with its hazards on.',
    steps: [
      countdown(u),
      // (the Mayor cut, the owner 16 Dec: "let's get him early meeting Det. Doug & City offiical in a back alley")
      ...setScene('alley', 'M01.alley', { interior: 'alley', people: ['mayor', 'doug', 'gary', 'kessler'], light: 'night' }).map((c, i) => ({ ...c, set: { ...c.set, time: '02:40' }, ...(i ? {} : { shots: c.shots.map((s, k) => (k ? s : { ...s, caption: 'Later that night' })) }) })),
      { type: 'vcall', id: 'leadership', title: 'Mega Corp Inc. · Leadership weekly', layout: 'grid', end: 'leave', time: 'day', people: [
        { who: P, office: 'study', label: 'Jake', sub: 'Room 1412' },
        { who: 'priya', office: 'startup', label: 'Priya', sub: 'Mega Corp Inc. · finance', muted: true },
        { who: 'marcus', office: 'kitchen', label: 'Marcus', sub: 'Mega Corp Inc. · operations' }],
        lines: lines('M01.call').map((l) => ({ who: l.who === HERO ? P : l.who, line: l.text, ...(l.how && l.how !== 'muted' ? { how: l.how } : {}), ...(l.muted ? { muted: true } : {}), ...(l.pre ? { pre: l.pre } : {}) }))
          .flatMap((l, i) => (i === 1 ? [l, { do: 'unmute', who: 'priya' }] : [l])) },
      clock('19:30', 'dusk', 0),
      // (owner, 1 Dec: the look round Room 1412 is cut, the time straight to Dana's call. The call is a video call in the
      // played world (Dana on her webcam: Mog City tools/storyrun/hw-world.mts, the gate keeps 'video' for car phones))
      callStep('M01.dana', 'dana', { pickup: true }),
      // (the Mayor cut: the first ride is the first chase: the road closures are Gary's, the grey van is Duke wanting a picture)
      { type: 'robotaxi', id: 'ride1', from: '@halcyon', to: '@reyes-market', via: ['@unionsquare', '@civiccenter'], closure: '@powell', voice: words('{WAYMO}'),
        chaser: 'The Goon Squad', chaserCar: 'gray-van', why: 'They want a picture.', hazards: true, talk: TALK(lines('M01.ride')), objective: '**Reach** Reyes Market in the Waymo, with a fan on your bumper', checkpoint: true, sting: 'screech',
        during: [{ type: 'feed', at: 34, title: 'Thirteen years. Do not disturb.', views: '4.1M', comments: FEED_LEGEND, every: 1.2 },
          { type: 'dm', at: 60, name: 'Marcus', text: 'Priya says the number didn\'t move. It was always that number.', secs: 4 }] },
      { type: 'search', at: '@reyes-market', label: 'pick out the vegetables', secs: 2.5, prop: 'crate', objective: '**Collect** broccoli, tomatoes, peppers and avocados' },
    ] });
}

// ── M02 · The Witness ──
{
  const u = unit('M02'); CUR = u;
  mission('M02', { vehicle: 'doug-car', verbs: ['drive', 'tail'], start: '@reyes-market', stakes: 'A grocery errand. Six blocks from the hotel.', passLine: 'The player knows what Jake does not: Doug is tied to the shooter.',
    steps: [
      countdown(u),
      ...setScene('aisle', 'M02.aisle', { interior: 'market', people: [HERO, 'victor'] }),
      ...setScene('robbery', 'M02.robbery', { interior: 'market', people: [HERO, 'victor', 'mercer', 'kessler'], stand: { 'masked-man': 'mercer' }, sting: 'boom' }),
      { type: 'search', at: '@reyes-market', label: 'film through the window', secs: 4, prop: false, objective: '**Film** the man outside the window', checkpoint: true },
      ...setScene('towel', 'M02.towel', { interior: 'market', people: [HERO, 'victor'] }),
      // (Story v2, D1: Doug's dash radio, ninety seconds too early)
      ...lines('M02.d1').map((l) => sayStep(l)),
      ...setScene('doug', 'M02.doug', { interior: 'market', people: [HERO, 'doug', 'victor'] }),
      { type: 'car', name: 'dougcar', car: 'doug-car', at: '@reyes-market', back: 8 },
      ...setScene('favor1', 'M02.favor1', { interior: 'market', people: [HERO, 'doug'] }),
      favor('recorder', { to: '@reyes-market', objective: '**Carry** the recorder out to Doug\'s car' }),
      ...streetScene('ridein', 'M02.ridein', { people: [HERO, 'doug'] }),
      { type: 'robotaxi', id: 'end1', dismiss: true, wait: false },
      ...setScene('witness', 'M02.witness', { interior: 'office-car', people: ['mercer'], light: 'golden' }),
      { type: 'car', name: 'dougcar', remove: true },
      // (the Mayor cut: one drive: the friendly patrol is a hunt, then the runner throws itself round, brings a friend, and hunts them)
      { type: 'ridealong', id: 'circle', driver: 'doug', car: 'doug-car', route: ['@goldengate_ave', '@jake-house'], driveOff: false,
        quarry: { car: 'goon-car', name: 'The runner', alert: 'Run it down.', flip: 34, backup: ['gray-van'], hits: 6 }, heat: 3, why: 'The runner caught you.',
        talk: [...TALK(lines('M02.circle')), ...TALK(lines('M02.flip')).map((l, i) => (i === 0 ? { ...l, after: 'flip' } : l))],
        objective: '**Chase** the runner through the Tenderloin', checkpoint: true, sting: 'siren' },
      rel({ doug: 2 }),
      ...streetScene('door', 'M02.door', { people: [HERO, 'dana', 'doug'] }),
      rel({ dana: -1 }),
    ] });
}

// ── N1 · Night One ──
{
  const u = unit('N1'); CUR = u;
  mission('N1', { start: '@halcyon', stakes: 'Lobby, elevator, key card, room, countdown, window.', passLine: 'He does not sleep.',
    steps: [
      countdown(u),
      goonZoom('zoom1', 'N1.zoom', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['duke', 'lot', 'Duke', 'the yard'], ['boyd', 'car', 'Jay', 'merging'], ['gary', 'startup', 'Gary (Parking)', 'sideways'], ['doug', 'car', 'Detective', 'late', { late: true }]],
        { ev: { 5: [{ do: 'join', who: 'doug' }], end: [{ do: 'freeze', who: 'duke' }] } }),
      ritual(u, 'window', {
        lobby: setScene('lobby1', 'N1.ritual', { interior: 'hotel-lobby', people: [HERO, 'ocampo'] }),
        call: [{ type: 'dm', from: 'dana', text: 'The avocados are perfect. Who is that man?', secs: 6 }],
        // (C5, the owner 7 Dec: "when Jake is looking out Hotel windows pauses or freezes a bit too long": the night's sweep at
        // the window 6 s, as Night Two's, and Night Five's dawn 8 s (were 20 and 30))
        window: [clock('03:40', 'night', 6)] }, { visitor: 'doug', objective: '**Go up** to 1412' }),
    ] });
}

// ── M03 · The Passenger Seat ──
{
  const u = unit('M03'); CUR = u;
  const F = lines('M03.favors');
  mission('M03', { vehicle: 'doug-car', start: '@halcyon', verbs: ['drive'], stakes: 'They picked somebody up overnight. Doug needs your eyes.', passLine: "That's why you're still useful.",
    steps: [
      dayCard(u), countdown(u),
      ...streetScene('coffee', 'M03.coffee', { people: [HERO, 'doug'] }),
      { type: 'ridealong', id: 'five', driver: 'doug', car: 'doug-car', route: ['@noodle-counter'], talk: TALK(lines('M03.ride')),
        drink: { prompt: 'Drink the iced coffee', dosed: false, flag: 'coffee day two' }, objective: '**Drive** through the neighborhoods' },
      ...setScene('noodle', 'M03.noodle', { interior: 'noodle-counter', people: [HERO, 'doug', 'hoang'] }),
      clock('20:18', 'night', 0),
      { type: 'ridealong', id: 'to-hyde', driver: 'doug', car: 'doug-car', route: ['@hyde-st'], talk: TALK(lines('M03.tohyde')), objective: '**Drive** to Hyde Street', checkpoint: true },
      sayStep(F[0]), favor('envelope', { secs: 10, objective: '**Hold** the envelope' }), sayStep(F[1]), sayStep(F[2]),
      { type: 'ridealong', id: 'to-dock', driver: 'doug', car: 'doug-car', from: '@channel_4th', route: ['@cold-storage'], talk: TALK(lines('M03.todock')), objective: '**Drive** to the waterfront' },
      sayStep(F[3]), favor('horn', { cue: 6, objective: '**Tap the horn twice** if anyone comes out of the side door' }), sayStep(F[4]), sayStep(F[5]), sayStep(F[6]),
      // (the Mayor cut: the horn lets the wrong men out: hunted along the bay, the Mayor on a loudspeaker; then they run and Jake hunts)
      { type: 'ridealong', id: 'dockrun', driver: HERO, car: 'doug-car', passenger: 'doug', from: '@cold-storage', route: ['@emb_bryant'], driveOff: false,
        quarry: { car: 'kastell', name: 'The Kastell', flee: 44, hits: 5, crew: [{ who: 'boyd', seat: 'driver' }, { who: 'mayor', seat: 'passenger' }] },
        chaser: 'The Goon Squad', chaserCars: ['gray-van', 'goon-blue'], chaserCount: 2, heat: 3, lose: false, why: 'The whole dock caught you.',
        talk: [...TALK(lines('M03.dockrun')), ...TALK(lines('M03.dockflip')).map((l, i) => (i === 0 ? { ...l, after: 'flee' } : l))],
        objective: '**Get away** from the dock, along the water', checkpoint: true, sting: 'roar' },
      clock('21:10', 'night', 0),
      sayStep(F[7]), favor('block', { to: '@emb_bryant', where: 'The Embarcadero', objective: '**Pull it around the block** for Doug' }),
      sayStep(F[8]), sayStep(F[9]), sayStep(F[10]),
      // (Story v2, D2: the fake log)
      ...lines('M03.d2').map((l) => sayStep(l)),
      rel({ doug: 2 }),
      clock('21:30', 'night', 0),
      ...streetScene('lineup', 'M03.lineup', { people: [HERO, 'doug', 'teo', 'boyd'], from: 0, to: 1, keep: true }),
      { type: 'choice', prompt: 'That him?', who: 'doug', timeout: 15, default: 0, options: [{ text: 'No.' }, { text: 'Not even close.' }] },
      ...streetScene('lineup2', 'M03.lineup', { people: [HERO, 'doug', 'teo', 'boyd'], from: 2, first: false }),
    ] });
}

// ── M04 · Friends in High Places ──
{
  const u = unit('M04'); CUR = u;
  const C = lines('M04.chase');
  mission('M04', { vehicle: 'doug-car', start: '@fidi-restaurant', verbs: ['drive', 'tail'], stakes: 'Dinner with a friend of the city.', passLine: 'You want the paperwork to look perfect, or you want the city to work?',
    steps: [
      countdown(u),
      ...setScene('lunch', 'M04.lunch', { interior: 'restaurant', people: [HERO, 'doug', 'price'] }),
      clock('22:40', 'night', 0),
      { type: 'ridealong', id: 'to-soma', driver: 'doug', car: 'doug-car', from: '@market-st', route: ['@soma-building'], talk: TALK(lines('M04.tosoma')), objective: '**Drive** to the building in SoMa' },
      ...streetScene('van', 'M04.call', { people: [HERO, 'doug'] }),
      // (the Mayor cut: the polite follow is a chase: the van itself, run down through SoMa, nobody to be spotted by)
      { type: 'ridealong', id: 'whitevan', driver: HERO, car: 'doug-car', passenger: 'doug', from: '@soma-building', route: ['@harrison_8th', '@ramp101'], driveOff: false,
        quarry: { car: 'white-van', name: 'The white van', alert: 'Stay on him.', hits: 9 }, heat: 3, why: 'You lost the van.', talk: TALK(C),
        objective: '**Run down** the white van', checkpoint: true, sting: 'screech' },
      favor('pursuit', { to: '@ramp101' }),
      ...streetScene('bag', 'M04.bag', { people: [HERO, 'doug'], at: 'ramp101' }),
      // (Story v2: Jenna's entrance in the paper (S1), then R1, the Kastell's debut on Market (D3); C4.3, the owner 5 Dec
      // ('Yes, add to R1'): R1 ends with the crash-and-switch, the crew ditching the wrecked Kastell for the blue Oaktown
      // coupe, the Oaktown's on-screen debut)
      ...streetScene('entrance', 'M04.entrance', { people: [HERO, 'doug', 'mandi'], at: 'ramp101', sting: 'hit' }),
      { type: 'rampage', id: 'r1', anchor: 'market-4th', act: 'smash', car: 'kastell', switchTo: 'goon-blue', crew: ['boyd', 'duke'], playAs: 'jake', passenger: 'doug', goal: 'chase', cap: 120,
        objective: '**Chase** the black SUV down Market St, with Doug coaching',
        lines: (() => { const R = lines('M04.r1'); const at = ['start', 'smash', 1.5, 7, 10, 17, 24, 'mouth', 'end']; return R.slice(0, 9).map((l, i) => ({ who: l.who, text: l.text, at: at[i], ...(i === 0 || i === 7 ? { radio: true } : {}) })); })(),
        outcomes: { kept: { flags: ['r1_saw_doug_let_go'], meters: { doug: -1 } }, lost: { flags: ['r1_lost_them'], meters: { doug: 1 } } } },
      sayStep(lines('M04.r1')[9]),
      rel({ doug: 1 }),
    ] });
}

// ── N2 · Night Two ──
{
  const u = unit('N2'); CUR = u;
  mission('N2', { start: '@halcyon', stakes: 'Hands still buzzing from the wheel.', passLine: 'For the first time he wonders whether it is all one story.',
    steps: [
      countdown(u),
      goonZoom('zoom2', 'N2.zoom', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['duke', 'lot', 'Duke', 'the yard'], ['boyd', 'car', 'Jay', 'merging'], ['gary', 'startup', 'Gary (Parking)', 'sideways'], ['price', 'boardroom', 'Nolan Price', 'a friend of the city'], ['che', 'exec', 'FIFTH FLOOR', 'camera: ceiling']],
        { as: { 'che-voice': 'che' }, ev: { 9: [{ do: 'freeze', who: 'price' }] } }),
      ritual(u, 'window', {
        lobby: setScene('lobby2', 'N2.ritual', { interior: 'hotel-lobby', people: [HERO, 'ocampo'], from: 0, to: 3 }),
        room: setScene('news2', 'N2.ritual', { interior: 'hotel-room', people: [HERO], from: 3, to: 4 }),
        call: [callStep('N2.ritual', 'dana', { from: 4, pickup: true })],
        window: [clock('01:58', 'night', 6)] }, { caller: 'dana' }),
      rel({ dana: 1 }),
    ] });
}

// ═══ ACT II (Goonstown Story v2, C4): HotelWeek/SCREENPLAY-V2-ACT2.md, the owner's answers of 4 Dec. Day Three ends with the
// women in white out of the yard's dark; Day Four they take Dana (off screen, never harmed) while Jake rides with Doug, and
// run him round the city with rules and timers while Doug "helps" on the radio; Day Five the puzzle call, the laundromat,
// Mercer under the bridge; the act ends with the chime through 1412's wall. The new steps (rampage, taunt, goosechase,
// card, wallchime) are Mog City's (wagmi/storyrun: rampage.js, taunt.js, goosechase.js, avocado.js, act2.js), their
// fields as MogCity tools/storyrun/act2-demo.mjs plays them. Line numbers below are ACT2-LINES.csv's `order` (1-based).
const PK = (sid, ns, extra = {}) => { const L = lines(sid); return ns.map((n) => { const l = L[n - 1]; if (!l) throw new Error(`${sid}: no line ${n}`); return { who: l.who, text: l.text, ...extra }; }); };
const PR = (sid, a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SAYS = (sid, ns, extra = {}) => PK(sid, ns).map((l) => sayStep(l, extra));
const RADIO = (sid, ns) => PK(sid, ns, { radio: true });
const AT = (sid, map) => Object.entries(map).map(([n, at]) => ({ ...PK(sid, [Number(n)])[0], at }));
const ATR = (sid, map, radio = []) => Object.entries(map).map(([n, at]) => ({ ...PK(sid, [Number(n)])[0], at, ...(radio.includes(Number(n)) ? { radio: true } : {}) }));
// (the women on Dana's phone: the FaceTime over the screen, masked; the clue layers faint under it, never under Dana)
const TAUNT = (id, sid, ns, { caller = 'w1', rule, ruleN, timer, layers = ['chime'], dana, extra = {} } = {}) => {
  const ls = PK(sid, ns);
  return { type: 'taunt', id, caller, from: 'Dana', order: 'lines', lines: ls, ...(ruleN ? { rule: { text: PK(sid, [ruleN])[0].text, ...(timer ? { timer, flag: `${id}_late`, timeout: PK('M06.barks', [18, 19]) } : {}) } } : {}),
    layers, office: 'hideout', light: 'day', ...extra };
};
const BARKS = { far: PK('M06.barks', [1, 2, 10], { radio: true }), near: PK('M06.barks', [6, 7]), heat: PK('M06.barks', [3, 4], { radio: true }), clear: PK('M06.barks', [5], { radio: true }),
  cover: PK('M06.barks', [8, 9]), gunner: PK('M06.barks', [11, 12, 13]), jake: PK('M06.barks', [14, 15]), goons: PK('M06.barks', [16, 17]) };

// (the Mayor cut, Act II: BURY HIM. Every drive is a hunt, a flight or both: a `quarry` out in front that turns round, or
// police; talk and calls are taken at the wheel. after('flip' | 'flee'): a scene's first line waits for the car to turn)
const AFTER = (sid, on) => TALK(lines(sid)).map((l, i) => (i === 0 ? { ...l, after: on } : l));
const T = (sid, a = 0, b = Infinity) => TALK(lines(sid, a, b));
// (a scene first voiced without its delivery in the clip's key keeps that clip)
const PLAIN = (sid, a = 0, b = Infinity) => T(sid, a, b).map(({ how, ...l }) => l);
// (later in a long chase: a scene's lines at their seconds, beside the ride's talk)
const LATER = (sid, at) => lines(sid).map((l, i) => SAYAT(at[i], l));
const COPS = { chaser: 'The police', chaserCar: 'doug-interceptor', chaserCars: ['doug-interceptor', 'doug-interceptor', 'doug-interceptor'], chaserCount: 3, lose: false };

// ── M05 · Fur Coat, June ──
{
  const u = unit('M05'); CUR = u;
  const W = lines('M05.wake');
  mission('M05', { start: '@halcyon', stakes: 'Big day at City Hall. Wear a jacket.', passLine: 'Across the rotunda, only Doug\'s eyes change.',
    steps: [
      dayCard(u), countdown(u),
      { type: 'voicemail', id: 's2-voicemail', who: 'doug', text: W[0].text, secs: 5, time: '19:40' }, ...W.slice(1).map((l, i) => ({ ...sayStep(l), id: `wake-${i + 1}` })),
      // (Fur Coat, June: their second meeting (the freeway, M04); Jenna at the Clift's desk, the Goon Squad at the kerb)
      clock('19:48', 'dusk', 0),
      ...setScene('fur', 'M05.lobby', { interior: 'hotel-lobby', people: [HERO, 'ocampo', 'mandi'] }),
      clock('19:52', 'dusk', 0),
      ...streetScene('curb', 'M05.curb', { people: [HERO, 'mandi', 'kessler', 'duke'], at: 'halcyon', sting: 'hit' }),
      { type: 'ridealong', id: 'sedan1', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', from: '@halcyon', screen: 'Good evening, Lucy', electric: true, route: ['@hospital'], driveOff: false,
        chaser: 'The Goon Squad', chaserCar: 'gray-van', chaserCars: ['gray-van', 'goon-car', 'mercer-sedan'], chaserCount: 3, heat: 3, lose: false, gunner: { max: 16, every: 2.2, barks: GUNNER_BARKS },
        why: 'The Goon Squad boxed you in.', checkpoint: true, sting: 'screech',
        talk: TALK(lines('M05.chase')).map((l) => (/personality/.test(l.text) ? { ...l, shoot: true } : l)),
        objective: '**Lose** the Goon Squad: Jenna shoots their tires. Get to the hospital' },
      clock('20:10', 'dusk', 0),
      ...setScene('victor', 'M05.victor', { interior: 'hospital-room', people: [HERO, 'victor'] }),
      clock('20:18', 'dusk', 0),
      // (the Mayor cut: Duke kept his slipper: Jake hunts the van for it, the van turns round, and Doug rings in the middle)
      { type: 'ridealong', id: 'slipper', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', electric: true, from: '@hospital', route: ['@city-hall'], driveOff: false,
        quarry: { car: 'gray-van', name: 'The gray van', alert: 'It has your slipper.', flip: 24, backup: ['goon-blue'], hits: 8, crew: [{ who: 'boyd', seat: 'driver' }, { who: 'duke', seat: 'passenger' }] },
        heat: 3, gunner: { max: 12, every: 2.4, barks: GUNNER_BARKS }, why: 'They boxed you in. They kept the slipper.', checkpoint: true, sting: 'screech',
        talk: [...T('M05.car'), ...T('M05.slipper'), ...AFTER('M05.turn', 'flip'), ...T('M05.corridor'), ...T('M05.shoe')],
        objective: '**Chase** the gray van: they have your slipper' },
      clock('20:35', 'night', 0),
      ...setScene('hearing', 'M05.hearing', { interior: 'hearing-room', people: [HERO, 'rosa', 'advocate', 'price', 'doug', 'mercer', 'che'], stand: { chair: HERO } }),
      // (the Mayor cut: he takes over the city's own broadcast: the first time the whole town sees him)
      ...setScene('pink', 'M05.pink', { interior: 'office-backstage', people: ['mayor'], light: 'night', first: false, sting: 'boom' }),
      ...setScene('kids', 'M05.kids', { interior: 'hearing-room', people: [HERO, 'doug'], first: false }),
      { type: 'search', id: 'mercer-wall', at: '@city-hall', label: 'look at the officer by the wall', secs: 2, prop: false, objective: '**Notice** the officer by the wall', checkpoint: true },
      clock('20:50', 'night', 0),
      ...setScene('park', 'M05.park', { interior: 'rotunda', people: [HERO, 'park', 'doug'] }),
      rel({ park: 1, doug: -1 }),
    ] });
}

// ── M06 · Thirteen More Years (R2, Polk Street Drive-By; the women's debut) ──
{
  const u = unit('M06'); CUR = u;
  mission('M06', { vehicle: 'lucy-sedan', start: '@halcyon', stakes: 'Dana needs to talk. He assumes he is in trouble.', passLine: "Tonight's a rehearsal.",
    steps: [
      countdown(u),
      // (the Mayor cut: Dana rings while the Goon Squad is on the bumper: "That pothole had a horn.")
      { type: 'ridealong', id: 'home', driver: 'mandi', car: 'lucy-sedan', electric: true, route: ['@vanness'], talk: [], rain: true, objective: '**Take** Jake home: you are Jenna at the wheel, and you have company',
        chaser: 'The Goon Squad', chaserCar: 'gray-van', chaserCars: ['gray-van', 'goon-car'], chaserCount: 2, heat: 3, lose: false, why: 'They boxed Jenna in.', checkpoint: true, sting: 'screech',
        during: [{ ...callStep('M06.ask', 'dana'), lines: [...lines('M06.ask'), ...lines('M06.pothole')], at: 4, pickup: true }] },
      clock('21:30', 'night', 0),
      // (R2: the men's last run in the Kastell, Jay driving, Duke shooting; Jenna the gunner, the run-flats hold; the red at
      // Pacific; Doug first on scene, the casings in his coat (D4). The Mayor cut: it turns round and comes back for them)
      { type: 'rampage', id: 'r2', anchor: 'polk-clay', act: 'driveby', car: 'kastell', switchTo: false, crew: ['boyd', 'duke'], playAs: 'jake', passenger: 'mandi', gunner: 'mandi', goal: 'intercept', cap: 90,
        flip: { at: 26, secs: 22, line: PK('M06.back', [1])[0] },
        objective: '**Stop** the black SUV on Polk: Jenna shoots, you drive', barks: BARKS,
        lines: [...AT('M06.polk', { 5: 'duke', 12: 'hi', 13: 'mands' }), ...ATR('M06.polk', { 1: 1, 2: 3, 3: 4.5, 4: 6, 6: 8, 7: 12, 8: 16, 9: 20, 10: 23, 11: 25, 14: 31, 15: 34, 16: 37, 17: 40, 18: 43 }, [1])],
        outcomes: { stopped: { flags: ['r2_stopped'] }, escaped: { flags: ['r2_escaped', 'm06_late_dinner'] } } },
      ...streetScene('polk', 'M06.polk', { people: [HERO, 'mandi', 'doug'], at: 'polk-block', from: 18 }),
      { type: 'place', id: 'm06-home', at: { '@': 'jake-house', mode: 'walk' } },
      clock('21:55', 'golden', 0),
      ...setScene('dinner', 'M06.dinner', { interior: 'kitchen', people: [HERO, 'dana'] }),
      ...setScene('video', 'M06.video', { interior: 'kitchen', people: [HERO, 'dana'], to: 10 }),
      { type: 'call', id: 'doug-rings', who: 'doug', ring: 6, decline: { meters: { doug: { add: -2 } } }, voicemail: { text: "Jake. It's me. Call me back.", secs: 3 } },
      clock('22:25', 'night', 0),
      ...streetScene('door', 'M06.door', { people: [HERO, 'dana'] }),
      // (the Mayor cut: the goon car exists now, and it was never running from them: "He was walking the dog." Gary's closures)
      { type: 'ridealong', id: 'dogwalk', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', from: '@jake-house', electric: true, rain: true, driveOff: false, route: ['@mission_14', '@goon-yard'],
        quarry: { car: 'goon-car', name: 'The goon car', alert: 'Follow it. Respect it less.', flip: 38, backup: ['gray-van', 'goon-blue'], hits: 9, crew: [{ who: 'kessler', seat: 'driver' }], flipLine: { who: 'kessler', text: 'Three. Two.' } },
        heat: 3, gunner: { max: 16, every: 2.2, barks: GUNNER_BARKS }, why: 'You were the dog.', checkpoint: true, sting: 'screech',
        talk: [...T('M06.tail'), ...AFTER('M06.dog', 'flip')], during: LATER('M06.signs', [88, 96, 101]), objective: '**Follow** the goon car to wherever it goes' },
      clock('22:40', 'night', 0),
      ...streetScene('yard', 'M06.yard', { people: [HERO, 'mandi', 'duke'], at: 'goon-yard', sting: 'hit' }),
      // (the debut: Jay in the grey van, two taps answered from the dark; the three of them behind the Kastell's windshield;
      // the avocado on the MEGA 7's hood)
      ...kastellDebut(streetScene('debut', 'M06.debut', { people: [HERO, 'mandi', 'boyd', 'kessler', 'duke'], at: 'goon-yard', sting: 'boom' })),
      { type: 'card', id: 'm06-card', at: '@goon-yard', on: 'hood', reveal: true, note: 'Nice to meet you, Hotel.\nSee you tomorrow.' },
      rel({ dana: 2, park: 1 }),
      // (the Mayor cut: Goon Zoom three: Doug says the wrong thing off mute)
      goonZoom('zoom3', 'M06.zoom', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['w2', 'car', 'Rocky', 'new hire'], ['w1', 'car', 'Whiteout', 'new hire'], ['w3', 'car', 'Stitch', 'minutes'], ['duke', 'lot', 'Duke', 'snacks'], ['doug', 'car', 'Detective', 'not on mute']],
        { title: 'GOON ZOOM · New hires', ev: { 3: [{ do: 'hand', who: 'w3' }], end: [{ do: 'freeze', who: 'doug' }] } }),
    ] });
}

// ── N3 · Night Three ──
{
  const u = unit('N3'); CUR = u;
  mission('N3', { start: '@halcyon', stakes: 'Jake walks in holding the ultrasound.', passLine: 'He checks the hallway in both directions before he closes the door.',
    steps: [
      countdown(u),
      ritual(u, 'room', {
        lobby: setScene('bar', 'N3.ritual', { interior: 'hotel-bar', people: [HERO, 'doug', 'ocampo', 'mandi'] }),
        room: [{ type: 'cutscene', id: 'hallway3', set: setOf('hotel-corridor', 'night', [HERO]), shots: [
          { cam: { rel: HERO, right: 0.4, up: 0.1, fwd: 1.3 }, look: { rel: HERO, right: -3 }, fov: 40, dur: 1.4 },
          { cam: { rel: HERO, right: -0.4, up: 0.1, fwd: 1.3 }, look: { rel: HERO, right: 3 }, fov: 40, dur: 1.4 }] }] }, { visitor: 'doug' }),
      rel({ doug: -2 }),
    ] });
}

// ── M07 · One Last Ride (R4 as Doug, THE TAKING, the six minutes, R3, the police, rule two on Polk, the crooked block) ──
{
  const u = unit('M07'); CUR = u;
  const RP = 'M07.replay', SX = 'M07.sixmin';
  mission('M07', { vehicle: 'doug-coupe', start: '@halcyon', verbs: ['drive'], stakes: 'One last ride. Then they call from Dana\'s phone.', passLine: 'Drink what you\'re handed.',
    steps: [
      dayCard(u), countdown(u),
      { type: 'ridealong', id: 'last', driver: 'doug', car: 'doug-coupe', from: '@market', route: ['@soma-building'], talk: TALK(lines('M07.ride')),
        objective: '**Drive** Doug\'s car through SoMa: one last ride', checkpoint: true },
      clock('19:52', 'dusk', 0),
      // (R4 as Doug: be seen, don't catch them; the COVER band; Che in his earbud; the rail crossing ends it (D5))
      ...SAYS('M07.hijack', [1]), ...SAYS('M07.hijack', [2]),
      { type: 'rampage', id: 'r4', anchor: 'fourth-brannan', act: 'hijack', car: 'ironbay', cars: ['ironbay', 'gray-van'], switchTo: false, crew: ['boyd', 'kessler'], playAs: 'doug', passenger: HERO, goal: 'coverChase', cap: 120,
        objective: '**Stay on** the armored truck in Doug\'s car: be seen, don\'t catch it',
        barks: { far: [...PK('M06.barks', [1, 2, 10], { radio: true }), ...RADIO('M07.hijack', [9, 20])], near: [...PK('M06.barks', [6, 7]), ...PK('M07.hijack', [11, 21])], heat: PK('M06.barks', [3, 4], { radio: true }) },
        lines: [...ATR('M07.hijack', { 3: 2, 4: 6, 5: 10, 6: 14, 7: 16, 8: 18, 10: 24, 12: 30, 13: 36, 14: 41, 15: 46, 16: 50, 17: 56, 18: 61, 19: 68 }, [10, 13, 14]), ...ATR('M07.hijack', { 22: 'train' }, [22])],
        outcomes: { clean: { flags: ['r4_cover_clean'] }, noticed: { flags: ['r4_cover_noticed'] }, tooClose: { flags: ['r4_cover_close'] } } },
      ...SAYS('M07.hijack', [23, 24]),
      clock('20:00', 'dusk', 0),
      // (THE TAKING: Dana's phone, a stranger on it; Dana's one line (the silver lid); the chime and Ocampo far off under it)
      sayStep(PK('M07.taking', [1])[0]),
      TAUNT('m07-taking', 'M07.taking', [2, 3, 4, 5, 6, 8, 9, 10], { caller: 'w2', ruleN: 8, layers: ['chime', 'ocampo'] }),
      ...SAYS('M07.taking', PR('M07.taking', 11, 13)),
      rel({ doug: 2 }),
      ...streetScene('leash', 'M07.leash', { people: [HERO, 'mandi', 'doug'], at: 'fourth_mb' }),
      // (Doug's first lead, wrong on purpose: the Ferry Building in six minutes. The Mayor cut: the men hunt him all the way
      // there while the women count: two crews, two sets of orders)
      { type: 'timer', id: 'ferry-clock', name: 'ferry', seconds: 240, label: 'FERRY BUILDING', fail: 'soft', flag: 'sixmin_late', lateLabel: 'LATE' },
      { type: 'ridealong', id: 'sixmin', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', electric: true, from: '@fourth_mb', route: ['@emb_bryant', '@ferry'], driveOff: false,
        chaser: 'Kessler and Jay', chaserCar: 'gray-van', chaserCars: ['gray-van', 'goon-blue'], chaserCount: 2, heat: 4, lose: false, gunner: { max: 16, every: 2.2, barks: GUNNER_BARKS },
        why: 'The men got to you before the women did.', checkpoint: true, sting: 'screech',
        talk: [...T(RP, 0, 3), ...PLAIN(SX, 0, 4), ...T('M07.bosses'), ...T(RP, 3), ...PLAIN(SX, 4)],
        objective: '**Drive** to the Ferry Building before the clock runs out, with the men on your bumper' },
      { type: 'timer', id: 'ferry-stop', name: 'ferry', stop: true },
      { ...sayStep(lines('M07.late')[0]), id: 'early', if: '!sixmin_late' },
      ...SAYS('M06.barks', [18, 19]),
      // (R3: Rocky drives the Kastell at the farmers' market; box it into the pile before the stalls; nobody is hit. The Mayor
      // cut: Kessler's van is on his own bumper while he does it)
      { type: 'rampage', id: 'r3', anchor: 'embarcadero-ferry', act: 'ram', car: 'kastell', switchTo: false, crew: ['w2', 'duke'], playAs: 'jake', passenger: 'mandi', profile: 'jay', goal: 'protect', cap: 90,
        hunters: ['gray-van'], huntHeat: 3,
        objective: '**Box** the black SUV in before the market stalls', barks: BARKS,
        lines: [...AT('M07.ram', { 1: 'rocky', 2: 'duke', 4: 'stalls' }), ...ATR('M07.ram', { 3: 0.4, 5: 2, 6: 6, 7: 10, 8: 14, 9: 18, 10: 22, 11: 26, 12: 30 }, [5])],
        outcomes: { boxed: { flags: ['r3_boxed'] }, through: { flags: ['r3_through'] } } },
      { type: 'card', id: 'r3-card', at: '@ferry', on: 'kerb', reveal: true, note: 'DING.\nToo slow, Jaaake.' },
      ...SAYS('M07.ram', [13, 14, 15, 16, 17]),
      clock('20:24', 'night', 0),
      // (the Mayor cut: he saves the market, so the police chase him for it; Lucy and Park ring at the wheel: the bakery is gone)
      { type: 'ridealong', id: 'cops', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', electric: true, from: '@unionsquare', route: ['@vanness'], driveOff: false, ...COPS, heat: 3,
        why: 'The police boxed in the man who saved the market.', checkpoint: true, sting: 'siren',
        talk: [...T('M07.cops'), ...T('M07.lucy'), ...T('M07.park')], objective: '**Outrun** the police' },
      rel({ park: 1 }),
      clock('20:40', 'night', 0),
      // (rule two on Polk: the anchor, Doug's lead, the three-way call; the coat in the window; then the women's Kastell up
      // Polk at the speed limit: hold alongside while Jenna films (polkClip); the car wash)
      ...SAYS('M07.polk', [1, 2]),
      TAUNT('m07-rule2', 'M07.polk', [3, 4, 5, 6, 7, 8, 9], { caller: 'w1', ruleN: 3 }),
      { type: 'rampage', id: 'm07-polk', anchor: 'polk-north', act: 'polk', car: 'kastell', switchTo: false, crew: ['w1', 'w2'], playAs: 'jake', passenger: 'mandi', profile: 'women', goal: 'record', cap: 120,
        hunters: ['goon-blue'], huntHeat: 2,
        objective: '**Hold** beside the black SUV while Jenna films it',
        record: { secs: 8, side: 'passenger', flag: 'polkClip', success: PK('M07.polk', [21, 22, 23]), fail: PK('M07.polk', [24]) },
        barks: { recHold: PK('M07.polk', [20]), recBreak: PK('M07.polk', [19]) },
        lines: [...AT('M07.polk', { 25: 'wash' }), ...AT('M07.polk', { 10: 1, 11: 6, 12: 9, 13: 13, 14: 15, 15: 17, 16: 21, 17: 24, 18: 40 })],
        outcomes: { filmed: { flags: ['m07_polk_filmed'] }, missed: { flags: ['m07_polk_missed'] } } },
      ...SAYS('M07.polk', [26, 27]),
      { type: 'card', id: 'polk-card', at: '@polk-block', on: 'ground', reveal: true, note: 'Wash and wax.\nYou\'re welcome, Hotel.' },
      // (Lombard: soft beds, motels. The Mayor cut: an ambush on the crooked block; rule three rings on the car's own speakers
      // while it happens; the Sea Cliff ride is the same drive)
      clock('21:05', 'night', 0),
      ...SAYS('M07.lombard', [1, 2, 3]),
      { type: 'ridealong', id: 'crooked', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', from: '@lombard', route: ['@vn_broadway', '@glass-house'], electric: true, driveOff: false,
        chaser: 'Every parked car on Lombard', chaserCar: 'goon-car', chaserCars: ['goon-car', 'goon-blue', 'gray-van'], chaserCount: 3, heat: 4, lose: false, gunner: { max: 20, every: 2.2, barks: GUNNER_BARKS },
        during: [{ type: 'roadblock', at: '@vn_broadway', kind: 'crew', cars: 2, text: 'Closed by order of the Mayor of Goonstown' }],
        why: 'The parking caught you.', checkpoint: true, sting: 'roar',
        talk: [...PLAIN('M07.lombard', 3), ...T('M07.crooked'), ...PLAIN('M07.rule3', 0, 1), ...T('M07.pulse'), ...PLAIN('M07.rule3', 1), ...T('M07.seacliff')],
        objective: '**Get off** Lombard Street, and hear rule three' },
    ] });
}

// ── M08 · The Arrangement (rule three: he drinks what he's handed, knowing) ──
{
  const u = unit('M08'); CUR = u;
  const E = lines('M08.escape');
  mission('M08', { start: '@glass-house', verbs: ['fight'], stakes: 'Rule three. Drink what you\'re handed.', passLine: 'She goes. At the corner she says his plate out loud, once.',
    steps: [
      countdown(u),
      ...setScene('party', 'M08.reception', { interior: 'glass-house', people: [HERO, 'doug', 'price'], to: 5 }),
      { type: 'choice', id: 'drink-it', prompt: 'Rule three', who: 'doug', timeout: 12, default: 0, options: [{ text: 'Drink it. For Dana.' }, { text: 'Drink it.' }] },
      ...setScene('toast', 'M08.reception', { interior: 'glass-house', people: [HERO, 'doug', 'price'], from: 5, first: false }),
      // (the Mayor cut: the second glass on the tray was dosed too, and Price takes it)
      ...setScene('tray', 'M08.tray', { interior: 'glass-house', people: ['price', 'doug', HERO], first: false }),
      clock('22:30', 'night', 0),
      { type: 'impair', id: 'dose', level: 0.75, fade: 45 },
      ...setScene('terrace', 'M08.terrace', { interior: 'glass-house', people: [HERO, 'mercer', 'doug', 'price'] }),
      { type: 'search', id: 'shoe-film', at: '@glass-house', label: 'record on your phone', secs: 3, prop: false, objective: '**Record** what they are saying', checkpoint: true },
      ...setScene('door', 'M08.door', { interior: 'glass-house', people: [HERO, 'mercer'] }),
      { type: 'fight', id: 'mercer-fight', enemies: ['mercer'], arena: '@glass-house', win: 'survive', timer: 25, rules: 'lesson', hp: 100, barks: lines('M08.fight').map((l, i) => ({ ...l, at: [1.5, 7.5, 14][i] ?? 18 + i * 3 })), objective: '**Survive** Mercer', why: 'Mercer caught him at the door.', sting: 'hit', checkpoint: true },
      clock('23:08', 'night', 0),
      { type: 'robotaxi', id: 'escape', from: '@glass-house', to: '@ditch', voice: words('{WAYMO}'),
        chaser: 'Mercer', chaserCar: 'mercer-sedan', why: 'Mercer got the door open.', talk: TALK(E), objective: '**Escape** Mercer in the Waymo', checkpoint: true, sting: 'screech' },
      ...streetScene('ditch', 'M08.ditch', { people: [HERO, 'mandi', 'mercer'], at: 'ditch', sting: 'boom' }),
      // (the Mayor cut: Mercer again, and behind him Nolan Price on the other glass, finishing his sentences out of the window)
      { type: 'ridealong', id: 'getaway', driver: 'mandi', car: 'lucy-sedan', from: '@ditch', electric: true, route: ['@halcyon'], chaser: 'Mercer', chaserCar: 'mercer-sedan', chaserCars: ['mercer-sedan', 'price-saloon'], chaserCount: 2, heat: 3, lose: false,
        why: 'Mercer caught up with you.', talk: [...T('M08.getaway', 0, 7), ...T('M08.honest'), ...T('M08.getaway', 7)], objective: '**Get** Jake to the Clift: you are Jenna at the wheel, Mercer on your bumper', checkpoint: true, sting: 'screech' },
      { type: 'impair', id: 'dose-fades', level: 0.4, fade: 5 },
      ...streetScene('curb8', 'M08.curb', { people: [HERO, 'doug', 'mandi'], at: 'halcyon' }),
    ] });
}

// ── N4 · Night Four ──
{
  const u = unit('N4'); CUR = u;
  mission('N4', { start: '@halcyon', stakes: 'He has lost three hours.', passLine: 'The ritual does not happen at all tonight.',
    steps: [
      countdown(u), { type: 'impair', level: 0.9, fade: 2 },
      ...setScene('lobby4', 'N4.ritual', { interior: 'hotel-lobby', people: [HERO, 'ocampo'], from: 0, to: 3 }),
      ...setScene('hall4', 'N4.ritual', { interior: 'hotel-corridor', people: [HERO, 'doug'], from: 3 }),
      ritual(u, 'all', {}, { visitor: 'doug' }),
      { type: 'impair', level: 0 },
    ] });
}

// ── M09 · A Wanted Man (the police, R5, the Hyde Street Jump, rule five: the puzzle call, the escort, rule six: the laundromat) ──
{
  const u = unit('M09'); CUR = u;
  const N = lines('M09.note');
  mission('M09', { vehicle: 'lucy-sedan', start: '@halcyon', stakes: 'Forty-one missed calls. The video is gone. And a tray he didn\'t order.', passLine: 'Laundry.',
    steps: [
      dayCard(u), countdown(u),
      { type: 'explore', id: 's2-explore', interior: 'hotel-room', objective: '**Read** the note, then lift the lid', items: [{ id: 'note', label: 'the note', say: N[0], need: true }, { id: 'phone', label: 'the phone', say: N[1], need: true },
        { id: 'tray', label: 'the room-service tray', say: N[2], need: true }, { id: 'lid', label: 'the silver lid', say: N[3], need: true }] },
      { type: 'card', id: 'tray-card', at: '@halcyon', on: 'ground', reveal: true, note: 'Room service.\nYou looked terrible, Hotel.' },
      { type: 'favor', newsReplay: true, title: 'BREAKING', line: 'Viral hotel guest linked to string of incidents',
        extra: [{ label: 'Swinging at an off-duty officer at a private reception, then falling into a car', where: 'Broadway', filmedBy: 'a guest at the reception' }] },
      ...setScene('news', 'M09.news', { interior: 'hotel-room', people: [HERO] }),
      clock('20:02', 'night', 0),
      // (the Mayor cut: out of the hotel with the police behind him; Doug's call and Park's are taken at the wheel)
      { type: 'ridealong', id: 'wanted', driver: 'mandi', car: 'lucy-sedan', electric: true, from: '@halcyon', route: ['@larkin-coffee', '@post-clinic'], ...COPS, heat: 3, why: 'The police got to the clinic first.', checkpoint: true, sting: 'siren',
        talk: [...T('M09.three'), ...T('M09.doug'), ...T('M09.park'), ...T('M09.dontrun')], objective: '**Lose** the police and get Jake to the clinic: you are Jenna',
        during: [{ type: 'feed', at: 12, title: 'Thirteen years. Do not disturb.', views: '9.8M', comments: FEED_TURNED, every: 1.2 }] },
      ...lines('M09.post', 0, 3).map((l) => sayStep(l)),
      { type: 'search', id: 'blood', at: '@post-clinic', label: 'give blood', secs: 3, prop: false, objective: '**Give blood** at the clinic', checkpoint: true },
      ...SAYS('M09.post', [4]),
      clock('20:25', 'night', 0),
      // (R5: the women hitting for themselves, the ATM on a chain; Jake wanted (HEAT); Doug's coupe the third car, hunting Jake)
      ...SAYS('M09.atm', [1]),
      { type: 'rampage', id: 'r5', anchor: 'larkin-geary', act: 'atm', car: 'kastell', switchTo: false, crew: ['w2', 'duke', 'kessler'], playAs: 'jake', passenger: 'mandi', gunner: 'mandi', goal: 'intercept', heat: true, cap: 120,
        hunters: ['goon-blue', 'gray-van'], huntHeat: 3,
        objective: '**Stop** the black SUV with the ATM: the police are after you too', barks: BARKS,
        lines: [...AT('M09.atm', { 2: 'chain', 3: 'rip' }), ...ATR('M09.atm', { 4: 1, 5: 4, 6: 7, 7: 11, 8: 15, 9: 19, 10: 22, 11: 28, 12: 32, 13: 36, 14: 44 }, [6, 8, 10, 14])],
        outcomes: { stopped: { flags: ['r5_stopped'] }, escaped: { flags: ['r5_escaped'] } } },
      ...SAYS('M09.atm', [15]), ...SAYS('M09.atm', [16, 17]),
      { type: 'voicemail', id: 'rule-four', who: 'w1', text: lines('M09.rule4')[0].text, secs: 5, time: '20:38' },
      { type: 'ridealong', id: 'market', driver: 'mandi', car: 'lucy-sedan', electric: true, route: ['@reyes-market'], ...COPS, chaserCount: 2, heat: 3, why: 'The police boxed you in.', checkpoint: true, sting: 'siren',
        talk: TALK(lines('M09.tomarket')), objective: '**Lose** the police, then Reyes Market: you are Jenna' },
      ...streetScene('florist', 'M09.market', { people: [HERO, 'mandi', 'rosa'] }),
      { type: 'time', at: 'D5 20:55', blend: 0, sky: 'storm', fog: 'marine', light: 'night-fog' },
      // (THE HYDE STREET JUMP: Rocky drives the Kastell; it is wrecked at the bottom, no fire; Jay's blue coupe takes her)
      { type: 'ridealong', id: 'hyde', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', from: '@reyes-market', electric: true, driveOff: false,
        route: ['@hyde-union', '@hyde-filbert', '@port-gate'], chaser: 'The Goon Squad', chaserCar: 'gray-van', chaserCars: ['gray-van', 'goon-car', 'goon-car'], chaserCount: 3, heat: 2, lose: false,
        setpiece: 'hyde-jump', gunner: { max: 16, every: 2.4, barks: GUNNER_BARKS }, why: 'The Goon Squad boxed you in.', checkpoint: true, sting: 'screech',
        talk: TALK(lines('M09.jump')).map((l) => ({ ...l, ...(JUMP_AT[l.text] ? { after: JUMP_AT[l.text] } : {}), ...(/^Don't say "we"/.test(l.text) ? { screen: 'Partner access · Office of the Chief · Live' } : {}), ...(/^Then climb it/.test(l.text) ? { shoot: true } : {}) })),
        during: [{ ...callStep('M09.navarro', 'lucy'), auto: true, on: 'screen' }],
        objective: '**Chase** the van up Hyde St: boost over the top at Filbert' },
      ...streetScene('fuse', 'M09.fuse', { people: [HERO, 'mandi'], at: 'port-gate' }),
      clock('21:05', 'night', 0),
      // (rule five: the puzzle call; the replay's chips (the chime: BRANCH A, Ocampo, the register; missed: BRANCH B); Doug says
      // Pier Fourteen, Dana says Fourteenth and Mission)
      { type: 'goosechase', id: 'm09-goose', stops: [
        { id: 'puzzle', play: 'puzzle', lead: 'dana', drive: false, radio: [], card: false,
          puzzle: { prompt: 'Where is she?', timeout: 20,
            taunt: { ...TAUNT('m09-rule5', 'M09.puzzle', [1, 2, 3, 4, 5, 6], { caller: 'w1' }), type: undefined, id: undefined },
            replay: { words: ['fourteen', 'weeks', 'thirteen', 'years', 'counting'], need: ['fourteen', 'thirteen'], secs: 9 },
            after: [...PK('M09.puzzle', [7, 8, 9, 10]), ...RADIO('M09.puzzle', [11]), ...PK('M09.puzzle', [12])],
            branch: {
              A: [...PK('M09.puzzle', [13, 14, 15, 16]), { register: { text: '1413 · MEGA CORP BLOCK · VIP · PRIVACY REQUESTED', secs: 3.2 } }, ...PK('M09.puzzle', [17], { phone: true }), ...PK('M09.puzzle', [18]),
                { taunt: { ...TAUNT('m09-rule5b', 'M09.puzzle', [19, 20, 21], { caller: 'w1', layers: ['none'] }), type: undefined, id: undefined, ring: 1.4 } }, ...PK('M09.puzzle', [22, 23])],
              B: PK('M09.puzzle', [24, 25]),
            },
            join: PK('M09.puzzle', [26, 27, 28, 29]),
            options: [{ text: 'Pier Fourteen', to: '@pier24', from: 'doug' }, { text: 'Fourteenth and Mission', to: '@mission_14', from: 'dana' }] } },
      ] },
      clock('21:14', 'night', 0),
      // (the Mayor cut: the dash to Fourteenth and Mission: the whole police department behind him and the Goon Squad in front,
      // knocking the road clear, because the Mayor wants him on time)
      // (the chime caught: he has phoned the Clift, so the company's block and her screen's twelve minutes are his to know; the chime missed: neither)
      ...lines('M09.tomission').slice(4).map((l) => sayStep(l, { if: '!chime_missed' })),
      { type: 'timer', id: 'screen-clock', name: 'screen', seconds: 720, label: 'LIVE SCREEN', fail: 'soft', flag: 'live_screen_late', lateLabel: 'LATE', if: '!chime_missed' },
      { type: 'ridealong', id: 'escort', driver: HERO, car: 'lucy-sedan', passenger: 'mandi', electric: true, from: '@civiccenter', route: ['@octavia', '@mission_14'], driveOff: false, ...COPS, heat: 4,
        quarry: { car: 'goon-blue', name: 'Jay', alert: 'He is clearing the road. Stay behind him.', hits: 12, crew: [{ who: 'boyd', seat: 'driver' }] },
        why: 'The police boxed you in, escort and all.', checkpoint: true, sting: 'siren',
        talk: [...T('M09.escort', 0, 6), ...T('M09.tomission', 0, 4), ...T('M09.escort', 6)], during: LATER('M09.thanks', [66, 72, 75]), objective: '**Get** to Fourteenth and Mission: it is a trap, and it has an escort' },
      { type: 'timer', id: 'screen-stop', name: 'screen', stop: true },
      { ...TAUNT('m09-rule6a', 'M09.laundromat', [1, 2, 4, 5], { caller: 'w1', layers: ['none'] }), if: '!chime_missed' },
      { ...TAUNT('m09-rule6b', 'M09.laundromat', [1, 2, 3, 5], { caller: 'w1', layers: ['none'] }), if: 'chime_missed' },
      { type: 'goosechase', id: 'm09-dryers', stops: [
        { id: 'laundromat', play: 'fight', lead: 'dana', drive: false, to: '@mission_14', name: 'Fourteenth and Mission', objective: '**Lose slowly**', radio: [],
          fight: { enemies: ['duke'], arena: '@mission_14', win: 'survive', timer: 26, hp: 100, objective: '**Lose slowly**', why: 'Duke caught him at the dryers.',
            barks: PK('M09.laundromat', PR('M09.laundromat', 6, 13)).map((l, i) => ({ ...l, at: 1 + i * 3 })) },
          card: { reveal: true }, after: PK('M09.laundromat', PR('M09.laundromat', 14, 18)) },
      ] },
      TAUNT('m09-dana', 'M09.laundromat', [19, 20], { caller: 'w1', layers: ['chime'] }),
      ...lines('M09.signed').map((l) => sayStep(l)),
      ...SAYS('M09.laundromat', [21, 22, 23]),
    ] });
}

// ── M10 · The Men Behind the Badge (Goon Zoom four; the scheme; Mercer under the bridge; the fog) ──
{
  const u = unit('M10'); CUR = u;
  const MC = lines('M10.mercer');
  mission('M10', { start: '@reyes-market', stakes: "There's only one sixty-one.", passLine: 'To bed, Doug.',
    steps: [
      countdown(u),
      // (the Mayor cut: Goon Zoom four, in place of the noodle counter and the yard: the new poll)
      goonZoom('zoom4', 'M10.zoom', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['gary', 'startup', 'Gary (Parking)', 'has the numbers'], ['duke', 'lot', 'Duke', 'ice pack'], ['doug', 'car', 'Detective', 'on the dash'], ['che', 'exec', 'FIFTH FLOOR', 'camera: ceiling'], ['kessler', 'van', 'Kessler', 'counting']],
        { title: 'GOON ZOOM · Emergency session', as: { 'che-voice': 'che' }, ev: { 3: [{ do: 'hand', who: 'duke' }], end: [{ do: 'freeze', who: 'gary' }] } }),
      clock('22:00', 'night', 0),
      // (the Mayor cut: the scheme explained in a moving car, with the police behind an inspector of police)
      { type: 'ridealong', id: 'scheme-run', driver: HERO, car: 'lucy-sedan', passenger: 'park', electric: true, from: '@reyes-market', route: ['@vanness', '@reyes-market'], driveOff: false, ...COPS, chaserCount: 2, heat: 3,
        why: 'The police boxed in an inspector of police.', checkpoint: true, sting: 'siren', talk: [...T('M10.lilies'), ...T('M10.scheme')], objective: '**Lose** the police, and work out the scheme with Park, Rosa and Jenna in the back' },
      ...streetScene('ruiz', 'M10.ruiz', { people: [HERO, 'ruiz'] }),
      rel({ ruiz: 2 }),
      clock('22:24', 'night-fog', 0),
      { type: 'call', id: 'mercer-call', who: 'mercer', ring: 5, lines: MC.slice(0, 4), pickup: true },
      { ...callStep('M10.navarro', 'lucy', { pickup: true }), id: 'navarro' },
      // (the Mayor cut: he calls Park from the road with two cars on his bumper: "Is that an engine?")
      { type: 'ridealong', id: 'bridge', driver: HERO, car: 'lucy-sedan', from: '@vanness', electric: true, driveOff: false, route: ['@bridge-lot'],
        chaser: 'Two sets of headlights', chaserCar: 'gray-van', chaserCars: ['gray-van', 'goon-car'], chaserCount: 2, heat: 3, lose: false, why: 'They stopped you before the bridge.',
        talk: [...TALK(MC.slice(4, 10)), ...T('M10.engine'), ...TALK(MC.slice(10)), ...T('M10.alone')], during: LATER('M10.stealth', [66, 76]),
        objective: '**Take** Jenna\'s car to the lot under the bridge. You are not alone', checkpoint: true, sting: 'screech' },
      ...lines('M10.gate').map((l) => sayStep(l)),
      clock('22:45', 'fog-sodium', 0),
      ...streetScene('lot', 'M10.bridge', { people: [HERO, 'mercer'], from: 0, to: 5, keep: true }),
      { type: 'search', id: 'seawall', at: '@bridge-lot', label: 'start recording', secs: 2, prop: false, objective: '**Hide** behind the seawall and record', checkpoint: true },
      ...streetScene('shot', 'M10.bridge', { people: [HERO, 'mercer', 'doug', 'ruiz'], from: 5, first: false, sting: undefined }),
      rel({ doug: -5 }),
      // (the fog: the van, the goon car and Jay's blue coupe on him, a loudspeaker somewhere in it; then they break off and the
      // blue coupe runs, and he hunts it; Doug on the radio sends him after it; Jake hangs up on him for the first time)
      { type: 'ridealong', id: 'fog', driver: HERO, car: 'mercer-sedan', from: '@bridge-lot', route: ['@dump-spot'], chaser: 'Kessler', chaserCar: 'goon-car', chaserCars: ['gray-van', 'goon-car'], chaserCount: 2, heat: 4, lose: false,
        quarry: { car: 'goon-blue', name: 'The blue coupe', flee: 90, hits: 12, crew: [{ who: 'boyd', seat: 'driver' }] },
        why: 'Kessler boxed you in.', talk: [...T('M10.fog', 0, 6), ...T('M10.baby'), ...AFTER('M10.wife', 'flee'), ...T('M10.fog', 6)], during: LATER('M10.honk', [46, 54, 58, 72]), objective: '**Survive** the fog: get clear of the Presidio', checkpoint: true, sting: 'screech' },
    ] });
  // (the lot's Mercer keeps the mark the shipped game gave him, 11 m off for the long lens: hw-world.mts STAGING 'M10/s18-npc')
  { const k = M.M10.steps.findIndex((s) => s.id === 'lot'); for (let i = k - 1; i > 0; i--) if (M.M10.steps[i].type === 'npc' && M.M10.steps[i].who === 'mercer') { M.M10.steps[i].id = 's18-npc'; break; } }
  const shot = M.M10.steps.find((s) => s.type === 'cutscene' && s.id === 'shot');
  if (shot) shot.sting = 'boom';
}

// ── N5 · Night Five (END OF ACT II: the chime, twice) ──
{
  const u = unit('N5'); CUR = u;
  const R = lines('N5.ritual');
  mission('N5', { start: '@night-stop', stakes: 'Salt and rust on his hands.', passLine: 'Fourteen-thirteen.',
    steps: [
      countdown(u),
      clock('03:00', '2am', 0),
      sayStep(R[0], { wait: false }),
      ritual(u, 'countdown', {
        lobby: setScene('lobby5', 'N5.ritual', { interior: 'hotel-lobby', people: [HERO, 'ocampo'], from: 1, to: 2 }),
        room: [{ type: 'explore', interior: 'hotel-room', objective: '**Chain** the door and hide the recording', items: [{ id: 'chain', label: 'the door chain', need: true }, { id: 'console', label: words('the {PS5}'), say: R[2], need: true }] }],
        countdown: [{ type: 'countdown', at: '43:00:00', glance: 6 }],
        window: [clock('05:20', 'dawn', 8)] }, {}),
      { ...callStep('N5.mandi', 'mandi', { pickup: true }), id: 's4-call' },
      ...setScene('lucy5', 'N5.lucy', { interior: 'office', people: ['lucy'] }),
      // (the Mayor cut: who was in the room with the Chief)
      ...setScene('desk5', 'N5.office', { interior: 'office-exec', people: ['mayor', 'che'], light: 'night', sting: 'hit' }),
      clock('05:40', 'dawn', 0),
      { type: 'wallchime', id: 'n5-chime', time: '05:40', day: 6, who: 'w1', lines: PK('N5.chime', PR('N5.chime', 1, 8)), at: 2.2, after: PK('N5.chime', [9]), black: true },
    ] });
}
// (every Act II step has a name of its own: a step named by its place in the list takes another scene's staging when one moves)
for (const id of ['M05', 'M06', 'M07', 'M08', 'M09', 'M10']) { const n = {}; for (const s of M[id].steps) if (!s.id) { n[s.type] = (n[s.type] || 0) + 1; s.id = `${id.toLowerCase()}-${s.type}-${n[s.type]}`; } }

// (C4, the lead: 1413 at the clock's 06:15, the pre-dawn: no set light given, so the room's own phase (Mog City setkit.js
// phaseOf 'dawn': a cool blue-to-rose sky in the curtains' seam, the warm practicals inside) lights it)
const dawn1413 = (c) => (c && c.set ? { ...c, set: (({ light, ...rest }) => rest)(c.set) } : c);
// (C4, the lead: the women's entrance SEEN: the Kastell out of the yard's dark, headlamps on, the three of them in their
// look behind the glass (Mog City debut.js: the `kastell` step parks it with the crew seated and lit), each one's line on
// a close of her through the windshield, then the car pulls away before the avocado)
function kastellDebut(steps) {
  // (each woman through the windshield from outside, the bonnet low in the frame: Whiteout at the wheel, Rocky beside her;
  // Stitch in the back seen between the two front heads, the three in one frame)
  const LENS = {
    w1: { cam: { rel: 'w1', fwd: 2.7, right: -0.35, up: 0.12 }, look: { rel: 'w1', up: -0.05 }, fov: 30 },
    w2: { cam: { rel: 'w2', fwd: 2.7, right: 0.35, up: 0.12 }, look: { rel: 'w2', up: -0.05 }, fov: 30 },
    w3: { cam: { rel: 'w1', fwd: 3.4, right: 0.55, up: 0.4 }, look: { rel: 'w3', up: -0.05 }, fov: 34 },
  };
  const ID = { Whiteout: 'w1', Rocky: 'w2', Stitch: 'w3' }, who = (sh) => (LENS[sh.say] ? sh.say : ID[(sh.sub || [])[0]] || null);
  const out = steps.map((st) => (st.type === 'cutscene' ? { ...st, shots: st.shots.map((sh) => (who(sh) ? (({ at, frame, on, cam, look, fov, ...r }) => ({ ...r, ...LENS[who(sh)] }))(sh) : sh)) } : st));
  // (Duke stood level with Jake on his left, never behind Jenna on the two-shot's line: he read as standing inside her)
  for (let i = 0; i < out.length; i++) if (out[i].type === 'npc' && out[i].who === 'duke' && out[i].at?.rel === 'player') out[i] = { ...out[i], at: { rel: 'player', right: -4.2, fwd: 0.6 } };
  const first = out.findIndex((st) => st.type === 'cutscene'), last = out.map((st) => st.type).lastIndexOf('cutscene');
  out.splice(last + 1, 0, { type: 'kastell', id: 'debut-car-off', leave: true, secs: 4 });
  out.splice(first, 0, { type: 'kastell', id: 'debut-car', crew: ['w1', 'w2', 'w3'], at: { rel: 'player', fwd: 13, right: 3.2 } });
  return out;
}

// ── M11 · No More Passenger Seat ──
// (the Mayor cut, 16 Dec: Act III, KILL HIM. Every ride is a hunt that turns round: quarry.js `flee` (they hunt him, then run) or
// `flip` (he hunts one, then it turns on him); each is one drive, no black between the halves)
{
  const u = unit('M11'); CUR = u;
  // (the turns come early on purpose: a ride reached its end before its turn would hold its waiting lines; a late line only plays late)
  // (the talk of a ride in two halves: the second half's first line waits for the turn)
  const turn = (ls, n, ev) => TALK(ls).map((l, i) => (i === n ? { ...l, after: ev } : l));
  // (the raid in the Clift's lobby: the women on the open floor, Doug between them and the camera, Jenna by the door)
  const RAID = { doug: [0.3, 0.8, 'w1'], w1: [-1.3, -0.7, 'doug'], w2: [0, -0.9, 'doug'], w3: [1.3, -0.7, 'dana'], mandi: [1.9, 0.5, 'doug'], dana: [2.6, 0.7, 'jake'] };
  const inLobby = (c) => ({ ...c, set: { ...c.set, people: c.set.people.map((p) => (RAID[p.who] ? { ...p, at: RAID[p.who].slice(0, 2), face: RAID[p.who][2], pose: 'idle' } : p)) } });
  mission('M11', { vehicle: 'jensen-car', start: '@halcyon', verbs: ['fight', 'drive'], stakes: 'Six o\'clock. Bring a pen.', passLine: "I said 'he drew' once. I'm not saying it again.",
    steps: [
      dayCard(u), countdown(u),
      ...setScene('key', 'M11.key', { interior: 'hotel-lobby', people: [HERO, 'ocampo', 'mandi'] }),
      { type: 'search', id: 'cart11', at: '@halcyon', label: 'push the room-service cart to 1413', secs: 2.5, prop: false, objective: '**Take** the room-service cart up to 1413', checkpoint: true },
      ...setScene('next', 'M11.next', { interior: 'room-1413', people: [HERO, 'mandi', 'dana', 'w1', 'w2', 'w3'] }).map(dawn1413),
      { type: 'fight', id: 'snacks', enemies: ['duke'], arena: '@halcyon', win: 'survive', timer: 12, rules: 'lesson', hp: 100, barks: lines('M11.snacks').map((l, i) => ({ ...l, at: [0.6, 3.4, 6, 9][i] })),
        objective: '**Get past** Duke. He has the toast', why: 'Duke sat on you. He was very sorry.', sting: 'hit', checkpoint: true },
      // (Dana in the passenger seat, never hurt: hunted by the Kastell, then she orders him after it)
      { type: 'ridealong', id: 'dawnrun', driver: HERO, passenger: 'dana', car: 'lucy-sedan', electric: true, screen: 'PASSENGERS DETECTED: 3', insert: false, from: '@halcyon', route: ['@leavenworth_eddy', '@post-clinic', '@halcyon'], driveOff: false,
        quarry: { car: 'kastell', name: 'The Kastell', flee: 28, hits: 6, crew: [{ who: 'w1', seat: 'driver' }, { who: 'w2', seat: 'passenger' }, { who: 'w3', seat: 'rear' }] },
        chaser: 'The Goon Squad', chaserCars: ['gray-van'], chaserCount: 1, heat: 3, lose: false, why: 'They walked Dana back upstairs. She was furious.',
        talk: turn(lines('M11.dawnrun'), 9, 'flee'), objective: '**Get Dana away** from the Kastell', checkpoint: true, sting: 'screech' },
      ...setScene('raid', 'M11.raid', { interior: 'hotel-lobby', people: [HERO, 'doug', 'mandi', 'dana', 'w1', 'w2', 'w3'], sting: 'hit' }).map(dawn1413).map(inLobby),
      ...setScene('curb11', 'M11.curb', { interior: 'hotel-lobby', people: [HERO, 'park', 'dana'] }).map(dawn1413),
      rel({ dana: 2, park: 1 }),
      clock('17:00', 'rain-dusk', 0),
      // (the offer on wheels: the Waymo keeps the law, the van does not; Doug rings in the middle of it)
      { type: 'robotaxi', id: 'offertaxi', from: '@halcyon', to: '@park-office', via: ['@larkin_eddy'], voice: words('{WAYMO}'), chaser: 'The Goon Squad', chaserCar: 'gray-van', why: 'They took you out of the taxi.', hazards: true, talk: TALK(lines('M11.taxi')),
        objective: "**Reach** Park's office. The Waymo will not speed", checkpoint: true, sting: 'hit', during: [{ ...callStep('M11.offer', 'doug'), at: 3, pickup: true }] },
      ...setScene('watch', 'M11.watch', { interior: 'office', people: [HERO, 'park'] }),
      ...setScene('keys', 'M11.jensen', { interior: 'car-garage', people: [HERO, 'jensen'] }),
      clock('17:42', 'rain-dusk', 0),
      // (the supercar's first drive: Jay out in front on a dare, then round, and the van with him)
      { type: 'ridealong', id: 'jayrace', driver: HERO, car: 'jensen-car', rain: true, from: '@emb_mission', route: ['@folsom_2nd', '@market-st'], driveOff: false,
        quarry: { car: 'goon-blue', name: 'Jay', alert: 'Green light, Hotel.', flip: 26, hits: 8, backup: ['gray-van', 'mercer-sedan'], crew: [{ who: 'boyd', seat: 'driver' }] }, heat: 3, why: 'Jay put you in a wall, politely.',
        talk: turn(lines('M11.jayrace'), 8, 'flip'), objective: '**Beat Jay** to Market Street', checkpoint: true, sting: 'roar' },
      ...streetScene('grab', 'M11.grab', { people: [HERO, 'kessler'] }),
      // (the last ride: Doug's argument word for word, with the Mayor's truck in the boot of it; then Doug goes after his own guy)
      { type: 'ridealong', id: 'lastride', driver: 'doug', car: 'doug-coupe', rain: true, from: '@market-st', route: ['@sixth_folsom', '@body-shop'], driveOff: true,
        quarry: { car: 'kastell', name: "The Mayor's truck", flee: 62, hits: 5, crew: [{ who: 'kessler', seat: 'driver' }, { who: 'mayor', seat: 'passenger' }] },
        chaser: "The Mayor's people", chaserCars: ['gray-van', 'goon-blue'], chaserCount: 2, heat: 4, lose: false, why: 'The Mayor got there before the body shop did.',
        talk: turn(lines('M11.ride'), 18, 'flee'), objective: "**Outrun** the Mayor's truck, as Doug", checkpoint: true, sting: 'crash' },
      ...setScene('shop', 'M11.shop', { interior: 'body-shop', people: [HERO, 'doug', 'auntie', 'sal', 'junie'] }),
      { type: 'fight', id: 'struggle', enemies: ['sal'], arena: '@body-shop', win: 'survive', timer: 12, rules: 'lesson', hp: 100, barks: lines('M11.struggle').map((l, i) => ({ ...l, at: [1, 6][i] ?? 9 })), objective: '**Struggle**', why: 'Sal walked him into the paint booth.' },
      // (two steps by hand: the second one's shots are staged by number, from "I have four million people")
      ...setScene('booth', 'M11.booth', { interior: 'paint-booth', people: [HERO, 'junie', 'auntie', 'sal'], to: 9 }),
      ...setScene('booth-1', 'M11.booth', { interior: 'paint-booth', people: [HERO, 'junie', 'auntie', 'sal'], from: 9, first: false }),
      ...streetScene('rain1', 'M11.rain', { people: [HERO, 'kessler', 'boyd'], from: 0, to: 2, keep: true }),
      { type: 'fight', id: 'rainfight', enemies: ['kessler', 'boyd'], arena: '@body-shop', win: 'survive', timer: 15, rules: 'full', hp: 70, barks: lines('M11.rainfight').map((l, i) => ({ ...l, at: [1.2, 5.5, 8.5][i] ?? 10 + i * 3 })), objective: '**Survive** until help comes', why: 'They came for him in the rain.', sting: 'hit', checkpoint: true },
      ...streetScene('ruiz11', 'M11.rain', { people: [HERO, 'ruiz', 'kessler', 'boyd'], from: 2, first: false }),
      rel({ ruiz: 3, doug: -5 }),
    ] });
}

// ── M12 · The Call ──
{
  const u = unit('M12'); CUR = u;
  const live = goonZoom('twist', 'M12.twist', [['mayor', 'backstage', 'The Mayor', 'every screen in the city'], ['player', 'car', 'HOTEL GUY', 'episode six']],
    { title: 'GOON ZOOM · LIVE', as: { [HERO]: 'player' }, ev: { 3: [{ do: 'share', who: 'mayor', slide: { title: 'TONIGHT\'S VOTE', lines: ['KILL HIM', 'Let him cook: 12%'], big: '88%' } }], 6: [{ do: 'unshare', who: 'mayor' }] } });
  const bus = lines('M12.bus');
  mission('M12', { start: '@body-shop', stakes: 'Dana is not answering. The whole city is.', passLine: 'It waited for me the whole time.',
    steps: [
      countdown(u),
      // (the city hunts him: its sweeper, its patrol cars; Park's call as Ruiz pulls away; the raised bridge's barrier to go through)
      { type: 'ridealong', id: 'cityhunt', driver: 'ruiz', car: 'ruiz-car', rain: true, from: '@body-shop', route: ['@channel_4th', '@king_4th'], driveOff: false,
        chaser: 'San Francisco', chaserCars: ['white-van', 'ruiz-car', 'ironbay'], chaserCount: 3, heat: 4, lose: false, why: 'You were removed while in motion.',
        talk: TALK(lines('M12.hunt')), objective: '**Outrun the city** to King and Fourth', checkpoint: true, sting: 'siren',
        during: [{ ...callStep('M12.missing', 'park'), at: 1, pickup: true }, { type: 'roadblock', at: '@channel_4th', kind: 'police', cars: 2, crew: 0, ram: true, ramSpeed: 11, text: 'The bridge is **closed**. Go through it' }] },
      ...streetScene('gary12', 'M12.gary', { people: [HERO, 'gary', 'ruiz'] }),
      // (the purple car: he hunts the Mayor's truck; every screen turns pink (the live call, over the drive); the truck turns round;
      // Dana rings from the hood of her car. The turn comes after the twist's last line)
      { type: 'ridealong', id: 'mychat', driver: HERO, car: 'jensen-car', rain: true, from: '@king_4th', route: ['@sixth_folsom', '@larkin_eddy', '@city-hall'], driveOff: false,
        quarry: { car: 'kastell', name: 'The Mayor', alert: 'Black truck. Dead ahead.', flip: 40, hits: 9, backup: ['goon-blue', 'gray-van'], crew: [{ who: 'kessler', seat: 'driver' }, { who: 'mayor', seat: 'passenger' }] }, heat: 4, why: 'Chat decided.',
        talk: TALK(lines('M12.mychat')).map((l, i) => (i === 2 ? { ...l, after: 'flip' } : l)), objective: "**Hunt** the Mayor's truck", checkpoint: true, sting: 'roar',
        during: [{ ...live, live: true, at: 11 }, { ...callStep('M12.dana', 'dana'), at: 52, pickup: true }] },
      // (the bus, at last: heard and felt as the car stops)
      { ...sayStep(bus[0]), id: 'bus', sting: 'crash', shake: 1, slowmo: 1.6 },
      { ...sayStep(bus[1]), id: 'bus-1' },
      ...streetScene('stock', 'M12.stock', { people: [HERO, 'park', 'dana', 'ruiz'] }),
      rel({ dana: 2, park: 2, ruiz: 1 }),
    ] });
}

// ── N6 · Night Six ──
{
  const u = unit('N6'); CUR = u;
  mission('N6', { start: '@halcyon', stakes: 'Nobody goes back to the hotel on the news.', passLine: 'The television was never off.',
    steps: [
      countdown(u),
      callStep('N6.ritual', 'park', { to: 1, pickup: true }),
      ritual(u, 'call', {
        room: setScene('hall6', 'N6.ritual', { interior: 'hotel-corridor', people: [HERO, 'ruiz'], from: 1, to: 5 }),
        call: [{ type: 'call', who: 'doug', ring: 4, lines: lines('N6.ritual', 5), pickup: true, role: 'the room phone' }] }, { visitor: 'ruiz', caller: 'doug' }),
      // (the Mayor cut: the hotel television wakes up pink: the two of them alone, for the first time)
      goonZoom('tv6', 'N6.tv', [['mayor', 'backstage', 'The Mayor', 'on your television'], ['player', 'study', 'Jake', 'Room 1412']],
        { title: 'CHANNEL 1 · GOONSTOWN', as: { [HERO]: 'player' }, ev: { end: [{ do: 'freeze', who: 'mayor' }, { do: 'wait', secs: 0.8 }] } }),
    ] });
}

// ── M13 · The City Doesn't Belong to You ──
{
  const u = unit('M13'); CUR = u;
  const turn = (ls, n, ev) => TALK(ls).map((l, i) => (i === n ? { ...l, after: ev } : l));
  mission('M13', { vehicle: 'jensen-car', start: '@halcyon', verbs: ['fight', 'drive'], stakes: 'Three crews, one pier, eight o\'clock.', passLine: 'Ask me in thirteen years.',
    steps: [
      dayCard(u), countdown(u),
      goonZoom('zoom5', 'M13.zoom', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['doug', 'car', 'Detective', 'late'], ['price', 'boardroom', 'Nolan Price', 'a friend of the city'], ['che', 'exec', 'FIFTH FLOOR', 'camera: ceiling', { blur: true }], ['gary', 'startup', 'Gary (Parking)', 'sideways'], ['kessler', 'van', 'Kessler', 'counting']],
        { as: { 'che-voice': 'che' }, title: 'GOON ZOOM · The pier (recurring)', ev: { 4: [{ do: 'freeze', who: 'price' }] } }),
      ...setScene('bill', 'M13.falls', { interior: 'noodle-counter', people: ['hoang', 'doug'] }),
      clock('18:10', 'golden-hard', 0),
      ...setScene('table', 'M13.table', { interior: 'office', people: [HERO, 'dana', 'park'] }),
      ...setScene('footage', 'M13.footage', { interior: 'office', people: [HERO, 'park', 'dana'] }),
      clock('18:50', 'golden-hard', 0),
      // (both at once: he hunts the cold truck, the department hunts him. Nobody can take the truck out: it reaches its dock)
      { type: 'ridealong', id: 'truckrun', driver: HERO, passenger: 'ruiz', car: 'jensen-car', from: '@emb_bryant', route: ['@mission_rock', '@cold-storage'], driveOff: false,
        quarry: { car: 'white-van', name: 'The cold truck', alert: 'Victor is the next box on it.', hits: 12 },
        chaser: 'Every unit in the city', chaserCars: ['ruiz-car', 'ruiz-car', 'mercer-sedan'], chaserCount: 3, heat: 4, lose: false, why: 'The hostage was rescued.',
        talk: TALK(lines('M13.truckrun')), objective: '**Hunt** the cold truck to the pier', checkpoint: true, sting: 'siren',
        during: [{ ...callStep('M13.stitch', 'w3'), at: 12, pickup: true }] },
      // (BRIEF 4c: the rescue. Jake goes in alone, with what he knows: the truck's cold, the robotaxis, Doug's knock, a game player's map)
      clock('19:20', 'golden-hard', 0),
      ...streetScene('dock', 'M13.dock', { people: [HERO, 'ruiz'] }),
      { type: 'search', id: 'taxis13', at: '@cold-storage', label: 'book four robotaxis to the gate', secs: 3, prop: false, objective: '**Block** the gate: four robotaxis', checkpoint: true },
      // (Kessler finishes his count)
      ...streetScene('one', 'M13.one', { people: [HERO, 'mayor', 'gary', 'kessler'] }),
      { type: 'ridealong', id: 'onerun', driver: HERO, car: 'jensen-car', from: '@cold-storage', route: ['@third_16', '@mission_rock', '@cold-storage'], driveOff: false,
        quarry: { car: 'kastell', name: 'The Mayor', flee: 30, hits: 4, crew: [{ who: 'mayor', seat: 'driver' }], out: lines('M13.onerun')[11] },
        chaser: 'Everybody', chaserCars: ['gray-van', 'ruiz-car', 'doug-sedan'], chaserCount: 3, heat: 5, lose: false, why: 'Everything hit you.',
        talk: turn(lines('M13.onerun', 0, 11), 8, 'flee'), objective: '**Drag all three crews** off the dock', checkpoint: true, sting: 'crash', shake: 1, slowmo: 1.8,
        during: [{ type: 'roadblock', at: '@mission_rock', kind: 'police', cars: 3, crew: 0, ram: true, ramSpeed: 11, text: 'Pier **closed**. Go through it' }] },
      clock('19:38', 'golden-hard', 0),
      // (Goonstown C3: Mandi's Act III: the dock, Duke's round two and Rocky, her match; she sends Jake to the door)
      ...streetScene('rocky', 'M13.rocky', { people: [HERO, 'mandi', 'duke', 'w2'], sting: 'hit' }),
      ...streetScene('knock', 'M13.door', { people: [HERO, 'ruiz'], first: false }),
      { type: 'fight', id: 'count', enemies: ['kessler'], arena: '@cold-storage', win: 'survive', timer: 13, rules: 'full', hp: 80, barks: lines('M13.count').map((l, i) => ({ ...l, at: [0.8, 4.2, 7.6, 10.2][i] })),
        objective: '**Get past** Kessler. He has lost count', why: 'Kessler counted you out.', sting: 'hit', checkpoint: true },
      ...setScene('floor', 'M13.victor', { interior: 'cold-storage', people: [HERO], to: 1 }),
      { type: 'search', id: 'office13', at: '@cold-storage', label: 'find the office, up by the stairs', secs: 3, prop: false, objective: '**Find** the office over the floor' },
      ...setScene('victor13', 'M13.victor', { interior: 'cold-storage', people: [HERO, 'victor'], from: 1 }),
      { type: 'search', id: 'lift13', at: '@cold-storage', label: 'lift Victor', secs: 3, prop: false, objective: '**Lift** Victor' },
      ...setScene('carry', 'M13.carry', { interior: 'cold-storage', people: [HERO, 'victor'], to: 2, first: false }),
      { type: 'npc', id: 'doug-far', who: 'doug', at: { rel: 'player', right: 0, fwd: 20 } },
      ...streetScene('dock2', 'M13.carry', { people: [HERO, 'mandi', 'ruiz', 'victor'], from: 2, at: 'cold-side-door' }),
      { type: 'npc', id: 'doug-gone', who: 'doug', remove: 'doug' },
      clock('19:54', 'violent-dusk', 0),
      // (the last chase: one car, one man)
      { type: 'ridealong', id: 'bookrun', driver: HERO, car: 'jensen-car', from: '@cold-storage', route: ['@third_16', '@mission_rock'],
        chaser: 'Det. Doug', chaserCar: 'doug-black', chaserCount: 1, heat: 5, lose: false, why: 'Doug took the book.',
        talk: TALK(lines('M13.bookrun')), objective: '**Lead Doug away** from Victor, to the water', checkpoint: true, sting: 'roar' },
      ...streetScene('edge', 'M13.edge', { people: [HERO, 'doug'], keep: true }),
      { type: 'fight', id: 'dougfight', enemies: ['doug'], arena: '@water-edge', win: 'ko-all', rules: 'full', hp: 70, climax: true, barks: lines('M13.fight').map((l, i) => ({ ...l, at: [0.6, 5, 10, 15, 21, 27][i] ?? 30 + i * 5 })), objective: '**Defeat Doug** without killing him', why: 'Doug was the stronger man. Jake has to last.', checkpoint: true, sting: 'hit' },
      // (Z6: Doug's phone, Stitch's link: Jake is let in, and it goes out to every screen in the city)
      goonZoom('zoom6', 'M13.waiting', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['w3', 'boardroom', 'Stitch (minutes)', 'holding cell two'], ['price', 'greenroom', 'Nolan Price', 'signing in one minute'], ['che', 'exec', 'FIFTH FLOOR', 'camera: ceiling', { blur: true }], ['gary', 'startup', 'Gary (Parking)', 'sideways'], ['player', 'lot', 'Hotel Guy', 'waiting to be let in', { late: true }]],
        { as: { 'che-voice': 'che', [HERO]: 'player' }, title: 'HOTEL GUY IS WAITING TO BE LET IN', ev: {
          3: [{ do: 'join', who: 'player' }], 7: [{ do: 'share', who: 'w3', slide: { title: 'LIVE ON EVERY SCREEN IN THE CITY', lines: ['Recorded', 'Minuted', 'Eleven million watching'], big: 'LIVE' } }], 9: [{ do: 'unshare', who: 'w3' }],
          10: [{ do: 'unblur', who: 'che' }], 14: [{ do: 'share', who: 'w3', slide: { title: 'LET HIM COOK', lines: ['Kill him: 3%'], big: '97%' } }], 15: [{ do: 'unshare', who: 'w3' }], end: [{ do: 'drop', who: 'mayor' }, { do: 'wait', secs: 0.6 }] } }),
      ...streetScene('knees', 'M13.knees', { people: [HERO, 'doug', 'park', 'ruiz', 'dana'], first: false }),
      rel({ dana: 2 }),
    ] });
}

// ── M14 · Hotel Week ──
{
  const u = unit('M14'); CUR = u;
  const D = byId('M14.drive'), DL = lines('M14.drive').filter((l) => l.who === 'victor'), JL = lines('M14.drive').filter((l) => l.who === 'mandi');
  // (Goonstown: Act III's car legs in the purple supercar)
  mission('M14', { vehicle: 'jensen-car', start: '@jake-house', verbs: ['drive'], stakes: 'One hour.', passLine: 'Each one is only a place again.',
    steps: [
      countdown(u),
      ...setScene('home14', 'M14.home', { interior: 'kitchen', people: [HERO, 'dana'] }),
      { type: 'drive', to: '@corner-grocery', radius: 10, objective: '**Drive** to the grocery on Valencia Street' },
      { type: 'search', at: '@corner-grocery', label: 'buy broccoli and avocados', secs: 2.5, prop: 'crate', objective: '**Buy** the vegetables' },
      { type: 'drive', to: '@jake-house', radius: 10, objective: '**Double back** home' },
      ...setScene('counter', 'M14.counter', { interior: 'kitchen', people: [HERO, 'dana'] }),
      clock('23:20', 'clear-night', 0),
      // (Story v2, S12: Jenna at the market's grille turns round and smiles)
      ...JL.map((l) => sayStep(l, { wait: false })),
      { type: 'drive', to: ['@reyes-market', '@city-hall', '@emb_mission', '@halcyon'], radius: 14, objective: words('**Drive** to {CLIFT}'), bonus: 0,
        during: [{ type: 'voicemail', at: 30, who: 'victor', text: DL[0].text, secs: 6 }, { type: 'dm', at: 70, from: 'park', text: "Statement typed. It's five lines long.", secs: 6 }] },
    ] });
  void D;
}

// ── N7 · Night Seven ──
{
  const u = unit('N7'); CUR = u;
  mission('N7', { start: '@halcyon', stakes: 'Four minutes.', passLine: 'He waited thirteen years. He spent a week living it.',
    steps: [
      countdown(u),
      ritual(u, 'none', {
        lobby: setScene('lobby7', 'N7.ritual', { interior: 'hotel-lobby', people: [HERO, 'ocampo'], from: 0, to: 3 }),
        room: [{ type: 'feed', title: 'Thirteen years. Do not disturb.', views: '14M', comments: FEED_ASKING, every: 1.2 }],
        call: [callStep('N7.ritual', 'dana', { from: 3, pickup: true })] }, { caller: 'dana' }),
      { type: 'cutscene', id: 'zero', set: setOf('hotel-room', 'clear-night', [HERO]), shots: [
        { cam: { rel: HERO, right: 1.2, up: 0.5, fwd: 2.0 }, look: { rel: HERO }, fov: 40, dur: 3, caption: '00:00:03' },
        { cam: { rel: HERO, right: 0.4, up: 0.1, fwd: 1.2 }, look: { rel: HERO }, fov: 34, dur: 1.2, caption: '00:00:02' },
        { cam: { rel: HERO, right: 0.2, up: 0.05, fwd: 1.0 }, look: { rel: HERO }, fov: 30, dur: 1.2, caption: '00:00:01' },
        { cam: { rel: HERO, right: -0.3, up: 0.05, fwd: 1.1 }, look: { rel: HERO }, fov: 30, dur: 6, warm: true },
      ] },
      // (the owner, 2 Dec: whoever beats Goonstown knows there is more coming: after the last scene a beat of black, then
      // TO BE CONTINUED... in the title's violet chrome (Mog City cinegrade.js styles the cards), held, then the credits)
      { type: 'wait', secs: 1.2 },
      // (the Mayor cut: House Cleaning, after the laugh: the tiles go black one by one; Hotel Guy was never the target)
      goonZoom('rollcall', 'N7.roll', [['mayor', 'backstage', 'The Mayor', 'Goonstown'], ['price', 'boardroom', 'Nolan Price', 'in custody'], ['che', 'exec', 'FIFTH FLOOR', 'in custody'], ['doug', 'car', 'Detective', 'in custody'], ['kessler', 'lot', 'Kessler', 'in custody'], ['gary', 'startup', 'Gary (Parking)', 'sideways']],
        { title: 'GOON ZOOM · Leadership weekly', ev: { 1: [{ do: 'drop', who: 'price' }], 2: [{ do: 'drop', who: 'che' }], 3: [{ do: 'drop', who: 'doug' }], 4: [{ do: 'drop', who: 'kessler' }, { do: 'wait', secs: 0.8 }] } }),
      { type: 'transition', text: 'TO BE CONTINUED...', secs: 4, sting: 'whoosh' },
      { type: 'actEnd', title: 'GOONSTOWN', heading: words('He waited 13 years to play {GTA}. He spent a week living it.'),
        story: ['Doug, Price and the Chief are in custody. Victor reopens on Saturday, and his book is in evidence.', 'The man in the pink mask was a stunt double. The countdown reached zero with Jake in Room 1412, laughing.'],
        stats: [{ label: 'Nights', value: '7' }, { label: 'Favors filmed', value: String(FAVORS.length) }, { label: 'Made it with', value: '4 minutes' }, { label: 'Waited', value: '13 years' }] },
    ] });
}

// ── acts ──
const ACTS = [
  { id: 'act-1', name: 'ACT I · THE RIDE', missions: ['M01', 'M02', 'N1', 'M03', 'M04', 'N2'],
    end: { title: 'END OF ACT I', heading: 'THE PASSENGER SEAT', story: ['Jake watched a man shot over a produce counter, and rode for two days beside the officer who answered the call.', 'Every favor he did for Doug was filmed by a stranger.'],
      stats: [{ label: 'Countdown', value: '118:00:00' }, { label: 'Favors', value: '5' }], cliff: { kicker: 'DAY THREE · 2:00 AM', text: 'IT WAS ONE STORY.', sub: 'The robbery, the dinner and the bag in the trunk.' } } },
  { id: 'act-2', name: 'ACT II · THE ARRANGEMENT', missions: ['M05', 'M06', 'N3', 'M07', 'M08', 'N4', 'M09', 'M10', 'N5'],
    end: { title: 'END OF ACT II', heading: 'THE PRICE OF KNOWING', story: ['The internet\'s favorite hotel guest is its favorite suspect. Victor is missing.', 'Under the bridge, Doug waited for the foghorn.'],
      stats: [{ label: 'Countdown', value: '42:15:00' }, { label: 'Copies of the video left', value: '1' }], cliff: { kicker: 'DAY SIX · 5:45 AM', text: 'A DEADLINE.', sub: 'The countdown has stopped being a treat.' } } },
  { id: 'act-3', name: 'ACT III · CHECKOUT', missions: ['M11', 'M12', 'N6', 'M13', 'M14', 'N7'] },
];
const acts = ACTS.map((a) => ({ id: a.id, name: a.name, missions: a.missions.map((id) => M[id]), ...(a.end ? { end: a.end } : {}) }));
// (each mission's next is the one after it: the campaign's order)
const order = ACTS.flatMap((a) => a.missions);
order.forEach((id, i) => { if (order[i + 1]) M[id].next = order[i + 1]; });
// (undefined fields out)
const clean = (v) => (Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, clean(x)])) : v);

const pack = clean({
  storykit: 2, id: 'hotel-week', title: 'Goonstown', kicker: 'YAY AREA, CA', tagline: words('He waited 13 years to play {GTA}. He spent a week living it.'),
  credits: { lines: [
    'Every person, company and officer in this story is invented. The task force, the security contractor and every business are fictional.',
    'Jake is a stylized original model, made with the permission of the man who inspired him.',
    'GTA VI, PlayStation, Waymo and the Clift Royal Sonesta are named with permission. No GTA VI gameplay, footage or artwork is shown.',
    'The story and its events are fiction. San Francisco is real.',
  ], cast: [
    { name: 'Jake', role: 'Hotel Guy' }, { name: 'Dana', role: 'his wife' }, { name: 'Det. Doug', role: 'a friend of the city' },
    { name: 'Victor Reyes', role: 'Reyes Market' }, { name: 'Inspector Elena Park', role: 'investigator' }, { name: 'Officer Mateo Ruiz', role: 'a young officer' },
    { name: 'Ray Mercer', role: 'task force' }, { name: 'Nolan Price', role: 'a safer San Francisco' }, { name: 'Auntie', role: 'the body shop' },
    { name: 'Junie', role: 'a fan' }, { name: 'Sal', role: 'the body shop' }, { name: 'Mr. Hoang', role: 'the noodle counter' },
    { name: 'Rosa', role: 'the flower shop' }, { name: 'Mr. Ocampo', role: 'the night desk' }, { name: 'Jensen Wong', role: 'Mega Corp' },
    { name: 'Jenna Reyes', role: 'the getaway driver' }, { name: 'The Mayor', role: 'of Goonstown' }, { name: 'Gary Plum', role: 'Parking and Traffic' },
    { name: 'Chief Che', role: 'the fifth floor' }, { name: 'Lucy Navarro', role: 'Mega Corp' }, { name: 'Jay', role: 'the wheelman' },
    { name: 'Duke', role: 'snacks' }, { name: 'Kessler', role: 'the lookout' }, { name: 'Whiteout, Rocky and Stitch', role: 'new hires' }] },
  calls: { ringOut: 'decline', style: 'fold' },
  look: 'cinematic',
  base: { engine: 'mogcity-1', city: 'sf', cityBuild: 'sf-mogcity-1' },
  dressing: { time: 'golden', season: 'summer', weather: 'clear', holiday: [], nightWeather: 'mist' },
  hero: HERO, ride: 'jakes-car', opening,
  clock: { unlock: 'D7 24:00', start: '160:00:00', sunrise: '05:48', sunset: '20:35' },
  hud: { calm: true, meters: ['doug', 'dana', 'park', 'ruiz'].map((id) => ({ id, label: id.toUpperCase(), kind: 'hidden', start: id === 'dana' ? 5 : 0, min: -20, max: 20 })) },
  // (Goonstown, the owner 2 Dec: every cutscene in the dark underworld grade, and no walking anywhere: Mog City cinegrade.js, runner.js)
  cine: { drift: 'push', room: true, grade: 'underworld', noWalk: true },
  places, cast, vehicles, acts,
  licensed: LICENSED,
});
writeFileSync(OUT, JSON.stringify(pack, null, 1) + '\n');
console.log('wrote', OUT, JSON.stringify(pack).length, 'bytes,', order.length, 'missions');
