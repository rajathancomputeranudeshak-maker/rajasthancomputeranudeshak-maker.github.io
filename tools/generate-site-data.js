/* Ginati + key-status + tests-meta ka EK auto-source.
   Chalao: node tools/generate-site-data.js
   Ye data/site-counts.js, data/key-status.js aur data/tests-meta.js asal
   bank/tests se gin kar dobara banata hai. Haath se ginati kahin mat likho —
   yahi P0 niyam hai. tests.js badle (CA/mock/topic) to ye chalana zaroori
   hai, warna meta purana reh jayega (tools/test-tests-meta.js pakad lega).
   Key-status har prashn ke source label se banta hai, andaaz se nahi:
   final-key shabd = final, primary/provisional/model = primary,
   pending/not-cross-checked ya koi spasht label nahi = milan baki. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
/* common.js BANK_CHUNKS wali hi suchi — v160 split ke -b hisse sahit */
const CHUNKS = ['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
 'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
 'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
 'data/questions-library-pyq-9.js'];
CHUNKS.forEach(load); load('data/tests.js'); load('data/gk-hub-data.js'); load('data/vacancy.js');
const REMOVED_SHAQ = new Set(require('../data/removed-shaq.js'));
const bankAll = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
const bank = bankAll.filter(q => !REMOVED_SHAQ.has(q.id));
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const ca = bank.filter(q => String(q.id).indexOf('ca-') === 0).length;
const tests = (window.TESTS||[]).concat(window.GK_HUB_TESTS||[]);
const byType = {}, pyqByExam = {};
tests.forEach(t => { byType[t.type] = (byType[t.type]||0)+1;
  if (t.type === 'pyq') pyqByExam[t.exam] = (pyqByExam[t.exam]||0)+1; });
function classify(q) {
  const s = String((q && (q.source || q.pyqPaper)) || '');
  if (/not (separately )?cross-?checked|milan (pending|baki|baaki)|key-list milan|pending/i.test(s)) return 'pending';
  if (/primary|provisional|model (answer )?key|preliminary|प्रारंभिक|मॉडल कुंजी/i.test(s)) return 'primary';
  if (/cross-?check|solved/i.test(s)) return 'cross';
  if (/final (answer )?key|अंतिम (उत्तर )?कुंजी/i.test(s) && !/uplabdh nahi|not available|publish nahi/i.test(s)) return 'final';
  if (/official[^.]*key|answer key/i.test(s) && !/uplabdh nahi|not available|publish nahi/i.test(s)) return 'cross';
  return 'pending';
}
const LABEL = { final:'अंतिम कुंजी से मिलान ✓', primary:'प्राथमिक/मॉडल कुंजी — अंतिम मिलान बाकी',
  cross:'cross-check मिलान ✓ (भरोसेमंद source)', pending:'कुंजी-मिलान बाकी' };
const keyStatus = {}, summary = { final:0, primary:0, cross:0, pending:0, papers:0 };
tests.filter(t => t.type === 'pyq').forEach(t => {
  const c = { final:0, primary:0, cross:0, pending:0 };
  t.qids.forEach(id => { c[classify(byId[id])]++; });
  const status = c.pending ? 'pending' : c.primary ? 'primary' : c.cross ? 'cross' : 'final';
  keyStatus[t.id] = { status, label: LABEL[status], counts: c, total: t.qids.length };
  summary[status]++; summary.papers++;
});
/* Hard Challenge pool: guide8 poolFor(bharti, [], true) + difficulty hard
   wala hi niyam — apne asal paper ke qids, allowed vishay, CA nahi. */
const hardPoolByExam = {};
Object.keys(window.VACANCIES || {}).forEach(exam => {
  const allowed = (window.VACANCIES[exam] && window.VACANCIES[exam].allowed) || [];
  const own = {};
  tests.forEach(t => { if (t.type === 'pyq' && t.exam === exam && t.qids) t.qids.forEach(id => { own[id] = 1; }); });
  const ownN = Object.keys(own).length;
  hardPoolByExam[exam] = bank.filter(q =>
    allowed.indexOf(q.subject) !== -1 && q.subject !== 'current' &&
    q.difficulty === 'hard' &&
    (ownN ? own[q.id] : (Array.isArray(q.exam) && q.exam.indexOf(exam) !== -1))).length;
});
/* Bina-login / free-login ginati: assets/js/focus.js ke niyam ki hubahu
   ginati (aadha-aadha baantwara + demo swap + CET15 pehle 5 bina login).
   Niyam badle to dono jagah badlo — ginati ka ek srot yahi file hai. */
const DEMO = { chaturth:'pyq-lib-fourth-ds22', cetgrad:'pyq-lib-cet-grad-2024',
  cetsr:'pyq-lib-cet-sr-2024', grade2:'pyq-lib-sr-teacher-2024-gk-group-a',
  lab:'pyq-lib-lab-assistant-2026-p1', jail:'pyq-lib-jail2025-s1',
  lecturer:'pyq-lib-school-lecturer-paper-i-ga-gs-group-a-2022-11-10-2022',
  vanrakshak:'pyq-lib-van-rakshak-130a', vanpal:'pyq-lib-vanpal-2026-g12p',
  agri:'pyq-lib-agri-supervisor-2026', mahila:'pyq-lib-supervisor-woman-2026-4hj3',
  jracct:'pyq-lib-junior-accountant-2023-paper-i', eoro:'pyq-lib-eo-ro-re-exam-2025',
  ldc:'pyq-lib-ldc2026-p1', si:'pyq-lib-si-2021-paper-ii-gk-gs-13-09-2021',
  pashu:'pyq-lib-animal-attendant-2024-a13', reet:'pyq-lib-reet-mains-2025-l2sm',
  ras:'pyq-lib-ras-pre-2023', suchna:'pyq-suchna2023', anudeshak:'pyq-anu2026p1',
  police:'pyq-police-2025-13s2', patwar:'pyq-patwar-2025s1', vdo:'pyq-vdo2025' };
function freeTestCount() {
  const groups = {};
  tests.forEach(t => {
    if (!t || !t.id || String(t.id).indexOf('mock-cet15-') === 0) return;
    const k = t.exam + '|' + t.type + '|' + (t.type === 'topic' ? (t.subject || '') : '');
    (groups[k] = groups[k] || []).push(t.id);
  });
  const set = {};
  Object.keys(groups).forEach(k => {
    let h = 0; for (let i = 0; i < k.length; i++) h = ((h * 31) + k.charCodeAt(i)) >>> 0;
    groups[k].slice().sort().forEach((id, i) => { if ((i + (h % 2)) % 2 === 0) set[id] = 1; });
  });
  const demoIds = ['ca-2026-12'].concat(Object.values(DEMO));
  demoIds.forEach(id => {
    if (set[id]) return;
    const t = tests.filter(x => x.id === id)[0];
    if (t) {
      const k = t.exam + '|' + t.type + '|' + (t.type === 'topic' ? (t.subject || '') : '');
      const swap = (groups[k] || []).filter(x => set[x] && demoIds.indexOf(x) === -1)[0];
      if (swap) delete set[swap];
    }
    set[id] = 1;
  });
  return Object.keys(set).length + 5; /* CET15 din 1-5 bina login */
}
const freeTests = freeTestCount();
const counts = { total: bank.length, pyqTotal: bank.length - ca, caTotal: ca,
  testsTotal: tests.length, freeTests, loginTests: tests.length - freeTests,
  byType, pyqByExam, hardPoolByExam, keySummary: summary,
  generatedFrom: 'tools/generate-site-data.js' };
const head = '/* AUTO-GENERATED — haath se mat badlo. node tools/generate-site-data.js chalao. */\n';
fs.writeFileSync(path.join(root,'data/site-counts.js'), head + 'window.SITE_COUNTS = ' + JSON.stringify(counts) + ';\n');
fs.writeFileSync(path.join(root,'data/key-status.js'), head + 'window.KEY_STATUS = ' + JSON.stringify(keyStatus) + ';\nwindow.KEY_STATUS_SUMMARY = ' + JSON.stringify(summary) + ';\n');
/* tests-meta: data/tests.js (942 KB) ka halka roop — qids aur note nahi,
   unki jagah qcount + unique (asal qids se gina). List/count wale page
   yahi load karte hain; qids chahiye to common.js loadTestsFull() se
   asal data/tests.js lazy-load hokar inhi objects me merge ho jaata hai.
   Field kram asal test jaisa hi, qcount/unique aakhir me. */
const meta = (window.TESTS || []).map(t => {
  const m = {};
  Object.keys(t).forEach(k => { if (k !== 'qids' && k !== 'note') m[k] = t[k]; });
  m.qcount = t.qids.length;
  m.unique = new Set(t.qids).size;
  return m;
});
fs.writeFileSync(path.join(root, 'data/tests-meta.js'),
  head + '/* qids/note nahi — sirf metadata + qcount/unique. Poora data: data/tests.js (loadTestsFull). */\n' +
  'window.TESTS = ' + JSON.stringify(meta) + ';\nwindow.TESTS_META_ONLY = true;\n');
console.log(JSON.stringify(counts, null, 1));
console.log('tests-meta:', meta.length, 'tests');
