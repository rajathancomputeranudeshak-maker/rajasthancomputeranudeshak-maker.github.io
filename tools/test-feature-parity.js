/* Feature parity jaanch (v182+v183): High-Yield 23/23, Analysis data 23/23,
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
 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
 'data/questions-library-pyq-9.js', 'data/vacancy.js', 'data/tests.js',
 'data/pyq-repeat.js', 'data/master-pack.js', 'data/bank-index.js', 'data/site-counts.js',
 'assets/js/coach-core.js', 'assets/js/app-features.js'].forEach(load);
const REMOVED_SHAQ = new Set(require('../data/removed-shaq.js'));
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]).filter(q => !REMOVED_SHAQ.has(q.id));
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

/* 5. Repeat max-2 poori website me. CET 15 Din Challenge (Vishal aadesh
   28 Dec 2026, 15x150=2250 prashn) isse alag hai: uske andar duplicate 0
   pakka, par quality pool (vyakhya+option-why+Graduation star) me
   repeat-safe prashn itne nahi the — sach report me likha hai. */
const occ = {};
tests.filter(t => t.challenge !== 'cet15').forEach(t => (t.qids || []).forEach(id => { occ[id] = (occ[id] || 0) + 1; }));
const over = Object.keys(occ).filter(id => occ[id] > 2);
check('Repeat max-2 (CET15 chhodkar)', over.length === 0, over.length + ' prashn 2 se zyada baar');
const cet15 = tests.filter(t => t.challenge === 'cet15');
const cet15Ids = cet15.flatMap(t => t.qids || []);
check('CET15 Challenge 15 mock x 150, duplicate 0',
  cet15.length === 15 && cet15.every(t => t.qids.length === 150) &&
  new Set(cet15Ids).size === cet15Ids.length,
  cet15.length + ' mock, ' + cet15Ids.length + ' prashn, unique ' + new Set(cet15Ids).size);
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

/* 8. v183 bharti-lock: Pattern/Trap Drill, Roz 20, Kamzor Upvishay Drill
   sab 23 bharti (+both) par sirf apne asal PYQ, AI/CA 0, drill ke andar
   repeat 0, pool chhota ho to imaandar chhoti drill (bahar se bharai nahi) */
const Coach = window.Coach, AppF = window.AppF;
check('v183 Coach/AppF load', !!(Coach && Coach.bhartiPool && Coach.roz20Questions && AppF && AppF.patternOf));
const TRACKS = EXAMS.concat(['both']);
const ownOf = e => e === 'both'
  ? new Set([...ownIds.suchna, ...ownIds.anudeshak]) : ownIds[e];
let poolDetail = [], rozOk = true, trapDetail = [], patOk = true, weakOk = true;
TRACKS.forEach(e => {
  const own = ownOf(e);
  const pool = Coach.bhartiPool(bank, e);
  const poolIds = pool.map(q => q.id);
  if (!(pool.length > 0 && new Set(poolIds).size === pool.length &&
        poolIds.every(id => own.has(id)) &&
        pool.every(q => q.source !== 'practice' && String(q.id).indexOf('ca-') !== 0))) poolDetail.push(e);
  const roz = Coach.roz20Questions(bank, e, '2026-12-25', 20);
  const roz2 = Coach.roz20Questions(bank, e, '2026-12-25', 20);
  if (!(roz.length === 20 && new Set(roz.map(q => q.id)).size === 20 &&
        roz.every(q => own.has(q.id) && q.subject !== 'current') &&
        roz.map(q => q.id).join() === roz2.map(q => q.id).join())) rozOk = false;
  const trap = pool.filter(q => AppF.isTrap(q));
  const trapQs = AppF.seededShuffle(trap, 'trap:' + e + ':2026-12-25').slice(0, 10);
  if (!(trapQs.length === Math.min(10, trap.length) &&
        new Set(trapQs.map(q => q.id)).size === trapQs.length &&
        trapQs.every(q => own.has(q.id)))) trapDetail.push('FAIL-' + e);
  trapDetail.push(e + ':' + trapQs.length + '/' + trap.length);
  Object.keys(AppF.PATTERNS).forEach(p => {
    const pp = pool.filter(q => AppF.patternOf(q) === p);
    if (!pp.every(q => own.has(q.id))) patOk = false;
  });
  /* Kamzor: apni 3 galti + dusri bharti ki 3 galti — soochi/drill sirf apni */
  const mine = pool.filter(q => q.subtopic).slice(0, 3);
  const otherExam = EXAMS.find(x => x !== e && ownOf(e) && ![...own].some(id => ownIds[x].has(id) && false)) || 'police';
  const alien = bank.filter(q => q.subtopic && !own.has(q.id) && ownIds[otherExam] && ownIds[otherExam].has(q.id)).slice(0, 3);
  const wrong = mine.map(q => q.id).concat(alien.map(q => q.id));
  const queue = {}; alien.forEach(q => { queue[q.id] = { stage: 0 }; });
  const wrongBefore = wrong.join(), queueBefore = JSON.stringify(queue);
  const weak = Coach.weakSubtopics(byId, wrong, [], queue, 8, Coach.ownQids(e));
  const weakOwn = weak.every(w => mine.some(q => q.subject === w.subject && q.subtopic === w.subtopic));
  let drillOk = true;
  if (weak.length) {
    const drill = Coach.subtopicDrillQuestions(bank, weak[0].subject, weak[0].subtopic, 20, {},
      'test:' + e, Coach.ownQids(e));
    drillOk = drill.length > 0 && drill.length <= 20 &&
      new Set(drill.map(q => q.id)).size === drill.length &&
      drill.every(q => own.has(q.id) && String(q.id).indexOf('ca-') !== 0 && q.source !== 'practice');
  }
  /* Purani pragati na mite: input wrong/queue bilkul waisa ka waisa */
  if (!(weak.length && weakOwn && drillOk && wrong.join() === wrongBefore &&
        JSON.stringify(queue) === queueBefore)) weakOk = false;
});
check('v183 bhartiPool 23+both sirf apne PYQ, AI/CA 0, repeat 0', poolDetail.length === 0,
  poolDetail.join(',') || TRACKS.map(e => e + ':' + Coach.bhartiPool(bank, e).length).join(' '));
check('v183 Roz 20 har bharti me 20, apne PYQ, current-vishay 0, seed pakka', rozOk);
check('v183 Pattern pool har bharti me apne PYQ ke andar', patOk);
check('v183 Trap drill aakaar pool ke hisaab se (chhota pool = chhoti drill)', !trapDetail.some(x => x.indexOf('FAIL-') === 0), trapDetail.join(' '));
check('v183 Kamzor Upvishay sirf apni galti/drill, purani pragati surakshit', weakOk);
/* Fail-closed: tests-meta (qids bina) par pool khaali, dusri bharti se bharai nahi */
const savedTests = window.TESTS;
window.TESTS = savedTests.map(t => ({ id: t.id, type: t.type, exam: t.exam }));
check('v183 qids bina pool band (fail-closed)', Coach.bhartiPool(bank, 'police').length === 0 &&
  Coach.roz20Questions(bank, 'police', '2026-12-25', 20).length === 0);
window.TESTS = savedTests;
/* Code guard: purana poora-bank pool kahin bacha to nahi */
const appF = fs.readFileSync(path.join(root, 'assets/js/app-features.js'), 'utf8');
const coachJs = fs.readFileSync(path.join(root, 'assets/js/coach.js'), 'utf8');
const top10 = fs.readFileSync(path.join(root, 'assets/js/top10.js'), 'utf8');
check('v183 code guard: pattern/trap/roz/kamzor lock bandha hai',
  appF.includes('ownPool().filter(function (q) { return patternOf(q) === p; })') &&
  appF.includes('ownPool().filter(isTrap)') &&
  appF.includes('Coach.roz20Questions(window.BANK, track, today, 20)') &&
  !appF.includes('window.BANK.filter(function (q) { return patternOf') &&
  !appF.includes('window.BANK.filter(isTrap)') &&
  coachJs.includes('Coach.weakSubtopics(window.BANK_BY_ID') && coachJs.includes(', ownSet)') &&
  top10.includes('Coach.roz20Questions(window.BANK,exam,dayKey(),20)') &&
  appF.includes("roz20: 'ssca_roz20_v1'") && appF.includes("master: 'ssca_master_v1'"));

console.log(fail ? ('\n' + fail + ' FAIL') : '\nALL PASS');
process.exit(fail ? 1 : 0);
