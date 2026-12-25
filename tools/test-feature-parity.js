/* Feature parity jaanch (v182): High-Yield 23/23, Analysis data 23/23,
   6 bharti ke 7 mock sirf apne asal PYQ se, repeat max-2, kathinai note
   se mel, Master Pack har bharti me sirf apne PYQ aur khaali nahi.
   Chalao: node tools/test-feature-parity.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
 'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
 'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-4.js',
 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
 'data/questions-library-pyq-9.js', 'data/vacancy.js', 'data/tests.js',
 'data/pyq-repeat.js', 'data/master-pack.js', 'data/bank-index.js', 'data/site-counts.js'].forEach(load);
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const EXAMS = window.VACANCY_ORDER || [];
const tests = window.TESTS || [];
let fail = 0;
function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) fail++;
}
check('23 bharti', EXAMS.length === 23, EXAMS.length);

/* Har bharti ke apne asal PYQ (paper tests se) */
const ownIds = {};
EXAMS.forEach(e => {
  ownIds[e] = new Set(tests.filter(t => t.type === 'pyq' && t.exam === e).flatMap(t => t.qids || []));
});

/* 1. High-Yield 23/23 */
const R = window.PYQ_REPEAT || {};
check('High-Yield exams 23/23', EXAMS.every(e => (R.exams || {})[e] === ownIds[e].size),
  EXAMS.map(e => e + ':' + ((R.exams || {})[e] || 0) + '/' + ownIds[e].size).join(' '));
check('High-Yield subjects har bharti me', EXAMS.every(e =>
  (R.subjects || []).some(s => (s.byExam || {})[e] > 0)));
check('High-Yield subtopics har bharti me', EXAMS.every(e =>
  (R.subtopics || []).some(s => (s.byExam || {})[e] > 0)));

/* 2. Analysis data 23/23 (pyqByTest har paper, ginati qids se mel) */
const byTest = (window.BANK_INDEX || {}).pyqByTest || {};
const pyqTests = tests.filter(t => t.type === 'pyq' && EXAMS.includes(t.exam));
check('Analysis pyqByTest saare paper', pyqTests.every(t => {
  const c = byTest[t.id]; if (!c) return false;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  return total === new Set(t.qids).size;
}), pyqTests.length + ' paper');
check('Analysis har bharti ke paper', EXAMS.every(e =>
  pyqTests.some(t => t.exam === e && byTest[t.id])));

/* 3. Har bharti ka kam se kam 1 mock */
check('Mock har bharti me', EXAMS.every(e =>
  tests.some(t => t.type === 'mock' && t.exam === e)),
  EXAMS.filter(e => !tests.some(t => t.type === 'mock' && t.exam === e)).join(',') || 'sab me hai');

/* 4. Naye 7 mock: sirf apne PYQ, CA/AI nahi, kathinai note se mel */
const NEW = ['mock-grade2-p1-1','mock-eoro-1','mock-jracct-p2-1','mock-jracct-p1-1',
  'mock-mahila-1','mock-pashu-1','mock-vanpal-1'];
NEW.forEach(id => {
  const t = tests.find(x => x.id === id);
  if (!t) { check(id, false, 'mila hi nahi'); return; }
  const own = t.qids.every(qid => ownIds[t.exam].has(qid));
  const noCa = t.qids.every(qid => String(qid).indexOf('ca-') !== 0 && byId[qid]);
  const diff = { easy: 0, medium: 0, hard: 0 };
  t.qids.forEach(qid => { diff[byId[qid].difficulty]++; });
  const noteOk = t.note.includes('आसान ' + diff.easy + ' / मध्यम ' + diff.medium + ' / कठिन ' + diff.hard);
  const marksOk = Math.abs(t.marks - t.qids.length * t.perQ) < 0.02;
  check(id, own && noCa && noteOk && marksOk,
    t.qids.length + ' prashn, kathinai ' + diff.easy + '/' + diff.medium + '/' + diff.hard +
    (own ? '' : ' DUSRI BHARTI KA PRASHN') + (noteOk ? '' : ' NOTE MEL NAHI') + (marksOk ? '' : ' ANK MEL NAHI'));
});

/* 5. Repeat max-2 poori website me */
const occ = {};
tests.forEach(t => (t.qids || []).forEach(id => { occ[id] = (occ[id] || 0) + 1; }));
const over = Object.keys(occ).filter(id => occ[id] > 2);
check('Repeat max-2', over.length === 0, over.length + ' prashn 2 se zyada baar');
const missing = Object.keys(occ).filter(id => !byId[id]);
check('Missing qid 0', missing.length === 0, missing.length + ' missing');
const dupTestId = tests.length - new Set(tests.map(t => t.id)).size;
check('Duplicate test id 0', dupTestId === 0, dupTestId + ' duplicate');

/* 6. Master Pack bharti-lock */
const mp = window.MASTER_PACK || {};
check('Master byExam 23/23', !!mp.byExam && EXAMS.every(e => mp.byExam[e] && mp.byExam[e].total > 0 && mp.byExam[e].sets.length > 0),
  EXAMS.map(e => e + ':' + ((mp.byExam || {})[e] ? mp.byExam[e].total : 0)).join(' '));
check('Master sirf apne PYQ', EXAMS.every(e =>
  Object.keys(mp.byExam[e].scores).every(id => ownIds[e].has(id))));
check('Master set = scores, 50 se bade nahi', EXAMS.every(e => {
  const flat = mp.byExam[e].sets.flat();
  return flat.length === mp.byExam[e].total &&
    new Set(flat).size === flat.length &&
    mp.byExam[e].sets.every(s => s.length <= 50) &&
    flat.every(id => mp.byExam[e].scores[id]);
}));

/* 7. Ginati ek srot */
const SC = window.SITE_COUNTS || {};
check('Site counts mel', SC.total === bank.length && SC.testsTotal === tests.length + 18,
  'bank ' + SC.total + '/' + bank.length + ', tests ' + SC.testsTotal + ' (tests.js ' + tests.length + ' + GK Hub 18)');

console.log(fail ? ('\n' + fail + ' FAIL') : '\nALL PASS');
process.exit(fail ? 1 : 0);
