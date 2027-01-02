/* tests-meta sync + lazy-load logic test.
   Chalao: node tools/test-tests-meta.js
   Pakadta hai: meta purana (tests.js badla, generate-site-data nahi chala),
   qcount/unique galat, meta page par card/caCounts tootna, loadTestsFull
   merge se reference tootna. Student data chhua nahi jaata (nakli storage). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
function loadInto(window, rel, extra) {
  const ctx = vm.createContext(Object.assign({ window, console }, extra || {}));
  vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
  return ctx;
}

/* 1) Meta == full se derived, field-by-field */
const wFull = {}; loadInto(wFull, 'data/tests.js');
const wMeta = {}; loadInto(wMeta, 'data/tests-meta.js');
assert.strictEqual(wMeta.TESTS_META_ONLY, true);
assert.strictEqual(wMeta.TESTS.length, wFull.TESTS.length, 'meta test ginati');
wFull.TESTS.forEach((f, i) => {
  const m = wMeta.TESTS[i];
  assert.strictEqual(m.id, f.id, 'kram/id ' + i);
  assert.strictEqual(m.qcount, f.qids.length, 'qcount ' + f.id);
  assert.strictEqual(m.unique, new Set(f.qids).size, 'unique ' + f.id);
  assert.ok(!('qids' in m) && !('note' in m), 'meta me qids/note nahi: ' + f.id);
  Object.keys(f).forEach(k => {
    if (k === 'qids' || k === 'note') return;
    assert.strictEqual(JSON.stringify(m[k]), JSON.stringify(f[k]), k + ' ' + f.id);
  });
});
console.log('meta sync OK:', wMeta.TESTS.length, 'tests');

/* 2) Meta page simulation: common + cards bina qids ke */
function fakeBrowser(seen) {
  const store = { ssca_seen_v1: JSON.stringify(seen || {}) };
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  const document = {
    currentScript: { src: 'https://example.test/assets/js/common.js' },
    createElement: () => ({ style: {}, classList: { add() {} }, setAttribute() {}, addEventListener() {} }),
    head: { appendChild() {} },
    body: null,
    documentElement: { setAttribute() {}, style: { setProperty() {} } },
    querySelectorAll: () => [],
    getElementById: () => null,
    addEventListener() {}
  };
  return { localStorage, document, location: { pathname: '/', search: '' }, navigator: {} };
}
const w = {};
loadInto(w, 'data/tests-meta.js');
loadInto(w, 'data/site-counts.js');
const extra = fakeBrowser({});
extra.window = w; w.addEventListener = function () {};
const ctx = vm.createContext(Object.assign({ console, setTimeout, clearInterval, URL, Promise,
  setInterval: (fn, ms) => { const t = setInterval(fn, ms); t.unref(); return t; } }, extra));
['assets/js/common.js', 'assets/js/cards.js'].forEach(rel =>
  vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }));
assert.strictEqual(w.TESTS_FULL, false, 'meta page par TESTS_FULL false');
const mock = w.TESTS.find(t => t.id === 'mock-police-1');
assert.strictEqual(w.testQCount(mock), 147); /* v380+v382+v386: shaq prashn hate */
let uu = w.testUniqueUnseen(mock);
assert.deepStrictEqual([uu.total, uu.unique, uu.unseen, uu.seen], [147, 147, 147, 0],
  'seen khaali = unseen pakka');
w.Store = { bestFor: () => null, attemptsFor: () => [] };
let card = w.testCard(mock);
assert.ok(card.includes('<b>147</b> प्रश्न') && card.includes('Unique प्रश्न <b>147</b>') &&
  card.includes('नए <b>147</b>'), 'meta card ginati');
const ca = w.caCounts();
assert.strictEqual(ca.total, 317, 'caCounts total meta par');
assert.strictEqual(ca.caTests, 13, 'caCounts tests meta par');
assert.ok(ca.pyqTopicQ > 0 && ca.latestQ === 7, 'caCounts qcount fallback: ' + JSON.stringify(ca));
console.log('meta card + caCounts OK:', JSON.stringify(ca));

/* seen bhara ho to unseen andaz nahi — null */
const w2 = {};
loadInto(w2, 'data/tests-meta.js');
const extra2 = fakeBrowser({ 'pol2020s1-001': 1 });
extra2.window = w2; w2.addEventListener = function () {};
const ctx2 = vm.createContext(Object.assign({ console, setTimeout, clearInterval, URL, Promise,
  setInterval: (fn, ms) => { const t = setInterval(fn, ms); t.unref(); return t; } }, extra2));
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/common.js'), 'utf8'), ctx2, { filename: 'common.js' });
uu = w2.testUniqueUnseen(w2.TESTS.find(t => t.id === 'mock-police-1'));
assert.strictEqual(uu.unseen, null, 'seen bhara = unseen null (andaz nahi)');
console.log('unseen imaandari OK');

/* 3) loadTestsFull merge: wahi object reference, qids+note bhar jaayein */
let appended = null;
extra.document.createElement = () => ({});
extra.document.head.appendChild = s => { appended = s; };
const heldRef = mock; /* home/tests ki tarah pehle se pakda reference */
const p = w.loadTestsFull();
assert.ok(appended && /data\/tests\.js\?/.test(appended.src), 'full script src: ' + (appended && appended.src));
loadInto(w, 'data/tests.js'); /* asal file jo karti hai wahi: window.TESTS badal deti hai */
appended.onload();
p.then(() => {
  assert.strictEqual(w.TESTS_FULL, true);
  assert.strictEqual(w.TESTS.find(t => t.id === 'mock-police-1'), heldRef, 'object reference wahi');
  assert.strictEqual(heldRef.qids.length, 147, 'merge qids');
  assert.ok(typeof heldRef.note === 'string' && heldRef.note.length > 0, 'merge note');
  assert.strictEqual(w.TESTS.length, wFull.TESTS.length, 'merge ke baad ginati');
  uu = w.testUniqueUnseen(heldRef);
  assert.strictEqual(uu.unseen, 147, 'full ke baad unseen asal');
  console.log('loadTestsFull merge OK');
  console.log('ALL PASS');
}).catch(e => { console.error(e); process.exit(1); });
