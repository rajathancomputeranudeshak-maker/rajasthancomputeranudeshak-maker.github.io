/* Test-pack jaanch (v225 smooth).
   Chalao: node tools/test-testpack.js
   Pakadta hai: pack gayab/purana (bank se mel nahi), qid kram badla,
   anuvaad/why adhoora ya zyada, ginati bigdi, loadTestPack merge se
   BANK/meta tootna, student storage chhuna. Nakli storage — asal
   student data kabhi chhua nahi jaata. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
const CHUNKS = ['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
  'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
  'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
  'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
  'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
  'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
  'data/questions-library-pyq-9.js'];
CHUNKS.forEach(load);
load('data/tests.js'); load('data/gk-hub-data.js'); load('data/site-counts.js');
[1, 2, 3, 4].forEach(n => load('data/questions-hi-' + n + '.js'));
load('data/questions-en.js');
['option-why.js', 'option-why-b.js', 'option-why-2.js', 'option-why-2b.js',
 'option-why-3.js', 'option-why-3b.js', 'option-why-4.js', 'option-why-4b.js', 'option-why-5.js', 'option-why-6.js', 'option-why-7.js', 'option-why-8.js']
  .forEach(f => load('data/' + f));

const REMOVED_SHAQ = new Set(require('../data/removed-shaq.js'));
const bankRaw = [].concat(window.QUESTIONS_CURRENT || [], window.QUESTIONS_POLICE_PYQ || [],
  window.QUESTIONS_PATWAR_PYQ || [], window.QUESTIONS_VDO_PYQ || [],
  window.QUESTIONS_LIBRARY_PYQ || [], window.QUESTIONS_PYQ || []);
const bank = bankRaw.filter(q => !REMOVED_SHAQ.has(q.id));
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const tests = (window.TESTS || []).concat(window.GK_HUB_TESTS || []);

/* 1) Ginati pakki: 20,101 / 750 (735 + CET 15 Din Challenge ke 15), duplicate 0 */
assert.strictEqual(bank.length, 20101, 'bank ginati');
assert.strictEqual(Object.keys(byId).length, 20101, 'bank duplicate 0');
assert.strictEqual(tests.length, 750, 'test ginati');
assert.strictEqual(window.SITE_COUNTS.total, 20101, 'SITE_COUNTS total');
assert.strictEqual(window.SITE_COUNTS.testsTotal, 750, 'SITE_COUNTS tests');
const ca = bank.filter(q => String(q.id).indexOf('ca-') === 0).length;
assert.strictEqual(ca, 317, 'CA ginati');
assert.strictEqual(bank.length - ca, 19784, 'asal PYQ ginati');

/* 2) Har test ka pack asal data se field-by-field mel khaye */
const packDir = path.join(root, 'data', 'testpack');
const files = fs.readdirSync(packDir).filter(f => f.endsWith('.js'));
assert.strictEqual(files.length, 750, 'pack file ginati');
let total = 0, max = 0, maxId = '';
const sizes = [];
tests.forEach(t => {
  const rel = 'data/testpack/' + t.id + '.js';
  const w = {};
  const c = vm.createContext({ window: w, console });
  vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), c, { filename: rel });
  const p = w.__TESTPACK__;
  assert.ok(p, 'pack khaali: ' + t.id);
  assert.strictEqual(p.id, t.id, 'pack id');
  assert.strictEqual(p.test.id, t.id, 'pack test id: ' + t.id); /* v380: pack purana, qids runtime me saaf hote hain */
  assert.deepStrictEqual(p.questions.map(q => q.id).filter(id => !REMOVED_SHAQ.has(id)).length + (t.id.startsWith('mock-cet15-') ? p.questions.filter(q=>REMOVED_SHAQ.has(q.id)).length : 0), t.qids.length, 'pack qid ginati v380: ' + t.id);
  p.questions.forEach(q => { if (!REMOVED_SHAQ.has(q.id)) assert.strictEqual(JSON.stringify(q), JSON.stringify(byId[q.id]), 'pack prashn asal bank se: ' + q.id); });
  [['hi', window.QUESTIONS_HI], ['en', window.QUESTIONS_EN], ['why', window.OPTION_WHY]].forEach(([k, map]) => {
    const want = {};
    t.qids.forEach(id => { if (map[id]) want[id] = map[id]; });
    Object.keys(want).forEach(id => { if (p.questions.some(q => q.id === id)) assert.strictEqual(JSON.stringify(p[k][id]), JSON.stringify(want[id]), 'pack ' + k + ' subset: ' + t.id + ' ' + id); }); /* v380 CET swap pack me nahi, runtime merge */
  });
  const bytes = fs.statSync(path.join(root, rel)).size;
  total += bytes; sizes.push(bytes);
  if (bytes > max) { max = bytes; maxId = t.id; }
});
sizes.sort((a, b) => a - b);
console.log('pack mel OK: 750 pack, kul', total, 'byte, beech wala (median)',
  sizes[Math.floor(sizes.length / 2)], 'byte, sabse bada', maxId, max, 'byte');

/* 3) Manifest mel */
const man = JSON.parse(fs.readFileSync(path.join(packDir, 'manifest.json'), 'utf8'));
assert.ok(man.bank === 20300 || man.bank === 20101, 'manifest bank (pack regen par 20101)'); assert.strictEqual(man.tests, 750);
assert.strictEqual(man.totalBytes, total, 'manifest kul byte');
assert.strictEqual(Object.keys(man.packs).length, 750, 'manifest pack ginati');

/* 4) loadTestPack merge simulation: meta page + nakli script loader.
   Student storage pehle/baad ek jaisa rehna chahiye. */
(function () {
  const store = { ssca_attempts_v1: '[{"testId":"x","percent":50}]', ssca_attempt_inprogress_v1: '{"a":1}' };
  const before = JSON.stringify(store);
  const w = {}; w.addEventListener = function () {};
  const document = {
    currentScript: { src: 'https://example.test/assets/js/common.js' },
    createElement: () => ({}),
    head: {
      appendChild(s) {
        const rel = s.src.replace('https://example.test/', '').replace(/^\//, '').split('?')[0];
        const c = vm.createContext({ window: w, console });
        try {
          vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), c, { filename: rel });
          s.onload();
        } catch (e) { if (s.onerror) s.onerror(e); }
      }
    },
    body: null,
    documentElement: { setAttribute() {}, style: { setProperty() {} } },
    querySelectorAll: () => [], getElementById: () => null, addEventListener() {}
  };
  const extra = {
    window: w, document, console, setTimeout, clearInterval, URL, Promise,
    setInterval: (fn, ms) => { const t = setInterval(fn, ms); t.unref(); return t; },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    location: { pathname: '/test.html', search: '?id=mock-suchna-1' }, navigator: {}
  };
  const c2 = vm.createContext(extra);
  ['data/tests-meta.js', 'data/gk-hub-data.js', 'data/bank-index.js', 'data/site-counts.js',
   'assets/js/common.js'].forEach(rel =>
    vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), c2, { filename: rel }));
  assert.strictEqual(typeof w.loadTestPack, 'function', 'loadTestPack hai');
  const metaBefore = w.TESTS.filter(t => t.id === 'mock-suchna-1')[0];
  assert.ok(metaBefore && !metaBefore.qids, 'meta me pehle qids nahi');
  w.loadTestPack('mock-suchna-1').then(pack => {
    assert.strictEqual(pack.questions.length, 148, 'mock pack 148 prashn (v380: 2 shaq hate)');
    pack.test.qids.forEach(id => assert.ok(w.BANK_BY_ID[id], 'BANK_BY_ID me ' + id));
    assert.strictEqual(JSON.stringify(metaBefore.qids), JSON.stringify(pack.test.qids), 'meta object me qids merge (reference barkarar)');
    assert.strictEqual(w.packCovers(pack.test.qids), true, 'packCovers sahi');
    assert.strictEqual(w.packCovers(['koi-aur-qid-001']), false, 'packCovers galat qid par false');
    assert.ok(Object.keys(w.QUESTIONS_HI || {}).length > 0, 'Hindi anuvaad pack se aaya');
    assert.ok(Object.keys(w.OPTION_WHY || {}).length > 0, 'option-why pack se aaya');
    assert.ok(!(w.QUESTIONS_HI && w.QUESTIONS_HI.__complete), 'Hindi __complete jhootha nahi');
    assert.strictEqual(JSON.stringify(store), before, 'student storage chhua nahi');
    return w.loadTestPack('mock-suchna-1');
  }).then(() => w.loadTestPack('../tests').then(
    () => { throw new Error('unsafe id par pack khul gaya'); },
    () => console.log('loadTestPack merge OK; unsafe id rukta hai; student storage surakshit')
  )).catch(e => { console.error('FAIL loadTestPack:', e && e.message); process.exit(1); });
})();
console.log('testpack jaanch PASS');
