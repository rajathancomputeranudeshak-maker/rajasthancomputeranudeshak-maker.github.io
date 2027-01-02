/* PYQ repeat ranking dobara ginna: sab 23 bharti ke asal PYQ paper tests ke
   prashn. Ek prashn jis bharti ke asal paper me aaya, usi bharti me gina
   jaata hai; do bharti me aaya to dono me (sach ke saath). Library (28
   paper) shamil nahi — wo kisi ek bharti ke nahi hain.
   Chalao: node tools/generate-pyq-repeat.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
/* common.js BANK_CHUNKS wali hi suchi — v160 split ke -b hisse sahit */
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
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const EXAMS = (window.VACANCY_ORDER || []).slice();
if (EXAMS.length !== 23) { console.error('VACANCY_ORDER 23 nahi:', EXAMS.length); process.exit(1); }
/* qid -> { exams:Set, papers:Set } — ek prashn kai bharti/paper me ho sakta hai */
const seen = new Map();
(window.TESTS||[]).filter(t => t.type === 'pyq' && EXAMS.includes(t.exam)).forEach(t => {
  [...new Set(t.qids || [])].forEach(id => {
    if (!seen.has(id)) seen.set(id, { exams: new Set(), papers: new Set() });
    const m = seen.get(id); m.exams.add(t.exam); m.papers.add(t.id);
  });
});
const exams = {}; EXAMS.forEach(e => { exams[e] = 0; });
let appearances = 0;
seen.forEach(m => { m.exams.forEach(e => { exams[e]++; appearances++; }); });
function agg(keyFn, fields) {
  const map = new Map();
  seen.forEach((meta, id) => {
    const q = byId[id]; if (!q) return;
    const key = keyFn(q); if (key == null) return;
    if (!map.has(key)) map.set(key, { ...fields(q), total: 0, byExam: {}, papers: new Set() });
    const row = map.get(key);
    meta.exams.forEach(e => { row.total++; row.byExam[e] = (row.byExam[e]||0) + 1; });
    meta.papers.forEach(p => row.papers.add(p));
  });
  return [...map.values()].map(r => ({
    ...Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'papers')),
    examCount: Object.keys(r.byExam).length, paperCount: r.papers.size
  })).sort((a,b) => b.total - a.total);
}
/* File halki rakho: topics/subtopics me har bharti ke top wale + kul top-30.
   Ginati (subjects/exams) poori rehti hai; sirf lambi poonchh katti hai. */
function trimTop(rows, perExam, overall) {
  const keep = new Set(rows.slice(0, overall));
  EXAMS.forEach(e => {
    rows.filter(r => (r.byExam[e] || 0) > 0)
      .sort((a, b) => (b.byExam[e] || 0) - (a.byExam[e] || 0) || b.total - a.total)
      .slice(0, perExam).forEach(r => keep.add(r));
  });
  return rows.filter(r => keep.has(r));
}
const out = {
  generatedFrom: seen.size,       /* unique asal PYQ prashn (23 bharti ke paperon me) */
  appearances,                   /* bharti-war ginati ka kul (do bharti wala prashn dono me) */
  exams,
  subjects: agg(q => q.subject, q => ({ subject: q.subject })),
  topics: trimTop(agg(q => q.topic ? q.subject + '|' + q.topic : null, q => ({ subject: q.subject, topic: q.topic })), 20, 30),
  subtopics: trimTop(agg(q => q.subtopic ? q.subject + '|' + q.subtopic : null, q => ({ subject: q.subject, subtopic: q.subtopic })), 40, 30)
};
const head = '/* PYQ repeat ranking — sab 23 bharti ke ' + seen.size + ' unique asal PYQ se gin kar (node tools/generate-pyq-repeat.js). Library shamil nahi. */\n';
fs.writeFileSync(path.join(root,'data/pyq-repeat.js'), head + 'window.PYQ_REPEAT = ' + JSON.stringify(out) + ';\n');
console.log(JSON.stringify({ generatedFrom: out.generatedFrom, appearances, exams, subjects: out.subjects.length, topics: out.topics.length, subtopics: out.subtopics.length }));
