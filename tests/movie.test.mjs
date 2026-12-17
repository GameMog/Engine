// The story watched like a film (?movie=1: wagmi/storyrun/movie.js, the watch page watch/): without the switch nothing of it runs and nothing changes; with it the
// address gets the test drive's switches at a player's pace, and the film keeps its own save, never a player's.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const at = (f) => new URL('../' + f, import.meta.url), read = (f) => fs.readFileSync(at(f), 'utf8');
const html = read('index.html'), head = html.slice(html.indexOf('// ?movie=1: the story plays itself')); const script = head.slice(0, head.indexOf('</script>'));
function run(search, shell = false) {
  const calls = [], location = { search, pathname: '/', hash: '' }, window = {}; window.parent = shell ? { navigator: { userActivation: { hasBeenActive: true } } } : window;
  const navigator = {}; vm.runInNewContext(script, { location, window, navigator, URLSearchParams, history: { replaceState: (a, b, u) => calls.push(u) } }); return { calls, navigator };
}
test('without ?movie the address stays as it is and nothing is set', () => { for (const s of ['', '?city=sf', '?city=sf&pack=https%3A%2F%2Fgamemog.com%2Fstorykit%2Ff%2Fa.json&host=https%3A%2F%2Fgamemog.com&game=x', '?autopilot=1']) { const r = run(s); assert.deepEqual(r.calls, []); assert.equal(r.navigator.userActivation, undefined); } });
test('?movie=1 turns into the test drive at a player\'s pace, the pack kept whole, no results sent', () => {
  const r = run('?city=sf&pack=https%3A%2F%2Fgamemog.com%2Fstorykit%2Ff%2Fabc.json&host=https%3A%2F%2Fgamemog.com&game=x&movie=1'); assert.equal(r.calls.length, 1); const q = new URLSearchParams(r.calls[0].split('?')[1]);
  assert.equal(q.get('pack'), 'https://gamemog.com/storykit/f/abc.json'); for (const k of ['autopilot', 'realpace', 'autocontinue', 'missionsecs', 'autochoose']) assert.ok(q.has(k), k); assert.equal(q.has('host'), false); assert.equal(q.has('game'), false);
  assert.equal(run('?movie=1&autopilot=1').calls.length, 0, 'set once only'); });
test('in the watch page the click given there counts', () => { assert.equal(run('?movie=1&shell=1&nogate', true).navigator.userActivation?.hasBeenActive, true); });
test('movie.js is only loaded with the switch, and the film keeps its own save', () => {
  const s = read('wagmi/storyrun/index.js'); assert.match(s, /const movie = Q\.has\('movie'\) \? \(await importRetry\(\(\) => import\('\.\/movie\.js'\)\)\)\.createMovie/); assert.equal((s.match(/movie\.js'\)/g) || []).length, 1);
  assert.equal((s.match(/mc\.pack\.\$\{def\.id\}\$\{Q\.has\('movie'\) \? '\.movie' : ''\}\.v1/g) || []).length, 2); assert.match(read('wagmi/game.js'), /mc\.pack\.\$\{d\.id\}\$\{q\.has\('movie'\) \? '\.movie' : ''\}\.v1/);
  for (const f of ['game.js', 'storyrun/runner.js', 'storyrun/hw-drive.js', 'storyrun/autopilot.js']) assert.doesNotMatch(read('wagmi/' + f), /movie\.js'\)/, f); });
test('every place the film changes asks for it first', () => {
  const only = (f, re) => { for (const l of read('wagmi/storyrun/' + f).split('\n').filter((x) => re.test(x))) assert.match(l, /W\.movie|film\(\)|movie\?|\(movie|if \(movie|&& movie|movie \?|^\s*\/\//, `${f}: ${l.trim().slice(0, 120)}`); };
  only('runner.js', /movie/); only('hw-drive.js', /movie/); only("index.js", /\bmovie\.(?!js\b)/); });
test('the watch page: the story of its address, no search engine, one frame a chapter', () => { const w = read('watch/index.html'); assert.match(w, /<meta name="robots" content="noindex">/); assert.match(w, /movie=1&shell=1&nogate/); assert.match(w, /window\.mcWatch = \{ on\(/); const s = w.slice(w.lastIndexOf('<script>') + 8, w.lastIndexOf('</script>')); assert.doesNotThrow(() => new vm.Script(s)); });
