/* PYQ repeat ranking dobara ginna: paanch bharti (Suchna, Anudeshak, Police,
   Patwar, VDO) ke asal PYQ paper tests ke unique prashn. Library shamil nahi.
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
 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-4.js',
 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
 'data/questions-library-pyq-9.js', 'data/tests.js'].forEach(load);
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const EXAMS = ['anudeshak','suchna','police','patwar','vdo'];
const seen = new Map(); // qid -> {exam, paper}
(window.TESTS||[]).filter(t => t.type === 'pyq' && EXAMS.includes(t.exam)).forEach(t => {
  t.qids.forEach(id => { if (!seen.has(id)) seen.set(id, { exam: t.exam, paper: t.id }); });
});
const exams = {}; EXAMS.forEach(e => { exams[e] = 0; });
function agg(keyFn, fields) {
  const map = new Map();
  seen.forEach((meta, id) => {
    const q = byId[id]; if (!q) return;
    const key = keyFn(q); if (key == null) return;
    if (!map.has(key)) map.set(key, { ...fields(q), total: 0, byExam: {}, papers: new Set() });
    const row = map.get(key);
    row.total++; row.byExam[meta.exam] = (row.byExam[meta.exam]||0) + 1; row.papers.add(meta.paper);
  });
  return [...map.values()].map(r => ({
    ...Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'papers')),
    examCount: Object.keys(r.byExam).length, paperCount: r.papers.size
  })).sort((a,b) => b.total - a.total);
}
seen.forEach(meta => { exams[meta.exam]++; });
const out = {
  generatedFrom: seen.size,
  exams,
  subjects: agg(q => q.subject, q => ({ subject: q.subject })),
  topics: agg(q => q.subject + '|' + q.topic, q => ({ subject: q.subject, topic: q.topic })),
  subtopics: agg(q => q.subject + '|' + q.subtopic, q => ({ subject: q.subject, subtopic: q.subtopic }))
};
const head = '/* PYQ repeat ranking — paanchon bharti ke ' + seen.size + ' asal PYQ se gin kar (node tools/generate-pyq-repeat.js). Library shamil nahi. */\n';
fs.writeFileSync(path.join(root,'data/pyq-repeat.js'), head + 'window.PYQ_REPEAT = ' + JSON.stringify(out) + ';\n');
console.log(JSON.stringify({ generatedFrom: out.generatedFrom, exams, subjects: out.subjects.length, topics: out.topics.length, subtopics: out.subtopics.length }));
