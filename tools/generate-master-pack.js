/* 80/20 Master Pack — bharti-lock (v182).
   Har bharti ka Master Pack sirf usi bharti ke asal PYQ paperon se banta
   hai; dusri bharti ke prashn nahi milte (level mix nahi). Kram: usi
   bharti me upvishay/vishay kitni baar aaya (repeat-score), zyada wala
   pehle. Aakaar: apne pool ka ~40%, zyada se zyada 300, kam se kam 50
   (pool 50 se kam ho to poora pool). Set 50-50 ke.
   Chalao: node tools/generate-master-pack.js */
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
 'data/questions-library-pyq-9.js', 'data/vacancy.js', 'data/tests.js'].forEach(load);
const REMOVED_SHAQ = new Set(require('../data/removed-shaq.js'));
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]).filter(q => !REMOVED_SHAQ.has(q.id));
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const EXAMS = (window.VACANCY_ORDER || []).slice();
if (EXAMS.length !== 23) { console.error('VACANCY_ORDER 23 nahi:', EXAMS.length); process.exit(1); }

const byExam = {};
let grandTotal = 0;
EXAMS.forEach(exam => {
  const papers = (window.TESTS || []).filter(t => t.type === 'pyq' && t.exam === exam);
  const ids = [...new Set(papers.flatMap(t => t.qids || []))].filter(id => byId[id]);
  /* Usi bharti ke andar upvishay/vishay ki baar-baar ginati */
  const subCount = {}, subjCount = {};
  ids.forEach(id => {
    const q = byId[id];
    subCount[q.subject + '|' + q.subtopic] = (subCount[q.subject + '|' + q.subtopic] || 0) + 1;
    subjCount[q.subject] = (subjCount[q.subject] || 0) + 1;
  });
  const scored = ids.map(id => {
    const q = byId[id];
    const score = Math.round((subCount[q.subject + '|' + q.subtopic] * 2 + subjCount[q.subject] * 0.1) * 10) / 10;
    return { id, score };
  }).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  const size = Math.min(ids.length, Math.max(Math.min(50, ids.length), Math.min(300, Math.round(ids.length * 0.4))));
  const picked = scored.slice(0, size);
  const maxScore = picked.length ? picked[0].score : 1;
  const scores = {};
  picked.forEach(p => {
    const stars = Math.max(1, Math.min(5, Math.ceil(p.score / maxScore * 5)));
    scores[p.id] = [p.score, stars];
  });
  const sets = [];
  for (let i = 0; i < picked.length; i += 50) sets.push(picked.slice(i, i + 50).map(p => p.id));
  byExam[exam] = { pool: ids.length, papers: papers.length, total: picked.length, scores, sets };
  grandTotal += picked.length;
});
const out = {
  generatedFrom: bank.length,
  total: grandTotal,
  formula: 'Har bharti ka apna Master Pack: sirf usi bharti ke asal PYQ, usi bharti me upvishay/vishay dohraav ke kram se top ~40% (zyada se zyada 300, kam se kam 50), 50-50 ke set',
  byExam
};
const head = '/* Master Pack bharti-lock — har bharti sirf apne asal PYQ se (node tools/generate-master-pack.js). */\n';
fs.writeFileSync(path.join(root, 'data/master-pack.js'), head + 'window.MASTER_PACK = ' + JSON.stringify(out) + ';\n');
console.log(JSON.stringify(Object.fromEntries(EXAMS.map(e => [e, byExam[e].pool + '->' + byExam[e].total + '/' + byExam[e].sets.length + 'set']))));
console.log('grandTotal (bharti-war yog, ek prashn do bharti me ho to dono me):', grandTotal);
