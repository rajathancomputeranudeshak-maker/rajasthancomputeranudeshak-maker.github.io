/* Test-wise chhota pack generator (v225 smooth, 2026-12-27).
   Har test ka ek pack: data/testpack/<test-id>.js — sirf usi test ke
   prashn (asal bank object jyon ke tyon) + unhi ke Hindi/English
   anuvaad + unhi ki option-why. Test khulne par poora chunk
   (0.45–2.33 MB) aur Hindi filein (2.56 MB) nahi aati.
   Chalao: node tools/generate-testpacks.js
   Niyam: bank/tests/anuvaad/why badle to ye dobara chalao aur
   common.js me DATA_VER badhao (warna purana pack cache se chalega).
   Pack haath se mat badlo — tools/test-testpack.js pakad lega.
   © Vishal Vaishnav • PYQ Ghar • pyqghar.com */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
/* common.js BANK_CHUNKS wali hi suchi */
const CHUNKS = ['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
  'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
  'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
  'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
  'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
  'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
  'data/questions-library-pyq-9.js'];
CHUNKS.forEach(load);
load('data/tests.js'); load('data/gk-hub-data.js');
[1, 2, 3, 4].forEach(n => load('data/questions-hi-' + n + '.js'));
load('data/questions-en.js');
['option-why.js', 'option-why-b.js', 'option-why-2.js', 'option-why-2b.js',
 'option-why-3.js', 'option-why-3b.js', 'option-why-4.js', 'option-why-4b.js', 'option-why-5.js', 'option-why-6.js', 'option-why-7.js', 'option-why-8.js']
  .forEach(f => load('data/' + f));

const REMOVED_SHAQ = new Set(require('../data/removed-shaq.js'));
const bankAll = [].concat(window.QUESTIONS_CURRENT || [], window.QUESTIONS_POLICE_PYQ || [],
  window.QUESTIONS_PATWAR_PYQ || [], window.QUESTIONS_VDO_PYQ || [],
  window.QUESTIONS_LIBRARY_PYQ || [], window.QUESTIONS_PYQ || []);
const bank = bankAll.filter(q => !REMOVED_SHAQ.has(q.id));
const byId = {};
bank.forEach(q => {
  if (byId[q.id]) throw new Error('duplicate bank id: ' + q.id);
  byId[q.id] = q;
});
const tests = (window.TESTS || []).concat(window.GK_HUB_TESTS || []);
const seenTest = {};
tests.forEach(t => {
  if (!/^[a-z0-9-]+$/.test(t.id)) throw new Error('pack file ke liye unsafe test id: ' + t.id);
  if (seenTest[t.id]) throw new Error('duplicate test id: ' + t.id);
  seenTest[t.id] = 1;
  (t.qids || []).forEach(id => {
    if (!byId[id]) throw new Error(t.id + ' ka qid bank me nahi: ' + id);
  });
});

const outDir = path.join(root, 'data', 'testpack');
fs.mkdirSync(outDir, { recursive: true });
/* Purane pack (test hat gaya ho) saaf karo — stale pack kabhi na chale */
fs.readdirSync(outDir).forEach(f => {
  if (f.endsWith('.js') && !seenTest[f.slice(0, -3)]) fs.unlinkSync(path.join(outDir, f));
});

function subset(map, qids) {
  const out = {};
  qids.forEach(id => { if (map && map[id]) out[id] = map[id]; });
  return out;
}
const manifest = { generatedFrom: 'tools/generate-testpacks.js', bank: bank.length, tests: tests.length, packs: {} };
let total = 0, max = 0, maxId = '';
tests.forEach(t => {
  const pack = {
    id: t.id,
    test: t,
    questions: t.qids.map(id => byId[id]),
    hi: subset(window.QUESTIONS_HI, t.qids),
    en: subset(window.QUESTIONS_EN, t.qids),
    why: subset(window.OPTION_WHY, t.qids)
  };
  const json = JSON.stringify(pack).replace(/<\//g, '<\\/');
  const body = '/* AUTO-GENERATED test pack — haath se mat badlo. node tools/generate-testpacks.js chalao. © Vishal Vaishnav • PYQ Ghar • pyqghar.com */\n' +
    'window.__TESTPACK__=' + json + ';\n';
  fs.writeFileSync(path.join(outDir, t.id + '.js'), body);
  const bytes = Buffer.byteLength(body);
  total += bytes; if (bytes > max) { max = bytes; maxId = t.id; }
  manifest.packs[t.id] = {
    q: t.qids.length, bytes,
    sha256: crypto.createHash('sha256').update(body).digest('hex').slice(0, 16)
  };
});
manifest.totalBytes = total;
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log('testpack OK:', tests.length, 'pack, bank', bank.length,
  'kul', total, 'byte, sabse bada', maxId, max, 'byte');
