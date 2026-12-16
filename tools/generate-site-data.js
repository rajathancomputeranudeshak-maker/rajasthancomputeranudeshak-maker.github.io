/* Ginati + key-status ka EK auto-source.
   Chalao: node tools/generate-site-data.js
   Ye data/site-counts.js aur data/key-status.js asal bank/tests se gin kar
   dobara banata hai. Haath se ginati kahin mat likho — yahi P0 niyam hai.
   Key-status har prashn ke source label se banta hai, andaaz se nahi:
   final-key shabd = final, primary/provisional/model = primary,
   pending/not-cross-checked ya koi spasht label nahi = milan baki. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
const CHUNKS = ['data/questions-current.js','data/pyq.js','data/questions-police-pyq.js',
 'data/questions-patwar-pyq.js','data/questions-vdo-pyq.js','data/questions-library-pyq.js',
 'data/questions-library-pyq-2.js','data/questions-library-pyq-3.js','data/questions-library-pyq-4.js',
 'data/questions-library-pyq-5.js','data/questions-library-pyq-6.js','data/questions-library-pyq-7.js',
 'data/questions-library-pyq-8.js','data/questions-library-pyq-9.js'];
CHUNKS.forEach(load); load('data/tests.js'); load('data/gk-hub-data.js');
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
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
  if (/final (answer )?key|अंतिम (उत्तर )?कुंजी/i.test(s)) return 'final';
  if (/cross-?check|official[^.]*key|answer key|solved/i.test(s)) return 'cross';
  return 'pending';
}
const LABEL = { final:'अंतिम कुंजी से मिलान ✓', primary:'प्राथमिक/मॉडल कुंजी — अंतिम मिलान बाकी',
  cross:'आधिकारिक कुंजी से cross-check', pending:'कुंजी-मिलान बाकी' };
const keyStatus = {}, summary = { final:0, primary:0, cross:0, pending:0, papers:0 };
tests.filter(t => t.type === 'pyq').forEach(t => {
  const c = { final:0, primary:0, cross:0, pending:0 };
  t.qids.forEach(id => { c[classify(byId[id])]++; });
  const status = c.pending ? 'pending' : c.primary ? 'primary' : c.cross ? 'cross' : 'final';
  keyStatus[t.id] = { status, label: LABEL[status], counts: c, total: t.qids.length };
  summary[status]++; summary.papers++;
});
const counts = { total: bank.length, pyqTotal: bank.length - ca, caTotal: ca,
  testsTotal: tests.length, byType, pyqByExam, keySummary: summary,
  generatedFrom: 'tools/generate-site-data.js' };
const head = '/* AUTO-GENERATED — haath se mat badlo. node tools/generate-site-data.js chalao. */\n';
fs.writeFileSync(path.join(root,'data/site-counts.js'), head + 'window.SITE_COUNTS = ' + JSON.stringify(counts) + ';\n');
fs.writeFileSync(path.join(root,'data/key-status.js'), head + 'window.KEY_STATUS = ' + JSON.stringify(keyStatus) + ';\nwindow.KEY_STATUS_SUMMARY = ' + JSON.stringify(summary) + ';\n');
console.log(JSON.stringify(counts, null, 1));
