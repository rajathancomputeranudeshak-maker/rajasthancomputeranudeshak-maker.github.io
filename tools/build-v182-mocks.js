/* v182: 6 bharti ke 7 mock (Junior Accountant ke 2 paper alag) — sirf usi
   bharti ke asal PYQ se, repeat max-2 tode bina. Naye mock me sirf wahi
   prashn jaata hai jo abhi poori website me sirf 1 baar (apne asal paper
   me) aaya hai. Pool chhota hai isliye mock imaandar chhote hain, naam me
   "full" nahi, wajah note me saaf. AI/CA prashn bilkul nahi.
   Idempotent: purane v182 mock hata kar dobara banata hai.
   Chalao: node tools/build-v182-mocks.js */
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
 'data/questions-library-pyq-9.js', 'data/tests.js'].forEach(load);
const bank = [].concat(window.QUESTIONS_CURRENT||[], window.QUESTIONS_POLICE_PYQ||[],
  window.QUESTIONS_PATWAR_PYQ||[], window.QUESTIONS_VDO_PYQ||[],
  window.QUESTIONS_LIBRARY_PYQ||[], window.QUESTIONS_PYQ||[]);
const byId = {}; bank.forEach(q => { byId[q.id] = q; });

const SPECS = [
  { id: 'mock-grade2-p1-1', exam: 'grade2', paperTest: null,
    title: 'वरिष्ठ अध्यापक / 2nd Grade Paper-I GK मॉक 1 (50 प्रश्न)',
    quota: { easy: 10, medium: 20, hard: 20 }, perQ: 2, negative: 0.6667, minutes: 60,
    pattern: 'असली Paper-I 100 प्रश्न/200 अंक/2 घंटे का है' },
  { id: 'mock-eoro-1', exam: 'eoro', paperTest: null,
    title: 'EO / RO मॉक 1 (60 प्रश्न)',
    quota: { easy: 0, medium: 20, hard: 40 }, perQ: 1, negative: 0.3333, minutes: 60,
    pattern: 'असली पेपर 120 प्रश्न/120 अंक/2 घंटे का है (भाग-A GK 80 + भाग-B नगरपालिका अधिनियम व योजनाएँ 40); आसान प्रश्नों का repeat-safe pool 0 बचा था, इसलिए यह मॉक मध्यम+कठिन का है' },
  { id: 'mock-jracct-p2-1', exam: 'jracct', paperTest: 'pyq-lib-junior-accountant-2023-paper-ii',
    title: 'कनिष्ठ लेखाकार Paper-II मॉक 1 (100 प्रश्न)',
    quota: { easy: 22, medium: 38, hard: 40 }, perQ: 3, negative: 1, minutes: 100,
    pattern: 'असली Paper-II 150 प्रश्न/450 अंक/2.5 घंटे का है' },
  { id: 'mock-jracct-p1-1', exam: 'jracct', paperTest: 'pyq-lib-junior-accountant-2023-paper-i',
    title: 'कनिष्ठ लेखाकार Paper-I मॉक 1 (22 प्रश्न)',
    quota: { easy: 1, medium: 2, hard: 19 }, perQ: 3, negative: 1, minutes: 22,
    pattern: 'असली Paper-I 150 प्रश्न/450 अंक/2.5 घंटे का है; कंप्यूटर खंड समेत ज़्यादातर प्रश्न पहले से 2 बार आ चुके हैं, इसलिए यह छोटा hard-झुकाव वाला मॉक है' },
  { id: 'mock-mahila-1', exam: 'mahila', paperTest: null,
    title: 'महिला पर्यवेक्षक मॉक 1 (13 प्रश्न)',
    quota: { easy: 2, medium: 3, hard: 8 }, perQ: 1.3333, negative: 0.4444, minutes: 16,
    pattern: 'असली पेपर 150 प्रश्न/200 अंक/3 घंटे का है; repeat max-2 नियम में सिर्फ़ 13 प्रश्न बचे थे, इसलिए यह छोटा मॉक है — नए असली पेपर जुड़ने पर बढ़ेगा' },
  { id: 'mock-pashu-1', exam: 'pashu', paperTest: null,
    title: 'पशु परिचर मॉक 1 (35 प्रश्न)',
    quota: { easy: 7, medium: 14, hard: 14 }, perQ: 1, negative: 0.25, minutes: 42,
    pattern: 'असली पेपर 150 प्रश्न/150 अंक/3 घंटे का है; विज्ञान/गणित के प्रश्न पहले से 2 बार आ चुके हैं, इसलिए इस मॉक में वे खंड नहीं हैं' },
  { id: 'mock-vanpal-1', exam: 'vanpal', paperTest: null,
    title: 'वनपाल (Forester) मॉक 1 (25 प्रश्न)',
    quota: { easy: 5, medium: 3, hard: 17 }, perQ: 1, negative: 0.3333, minutes: 30,
    pattern: 'असली पेपर 100 प्रश्न/100 अंक/2 घंटे का है; मध्यम प्रश्नों का repeat-safe pool सिर्फ़ 3 बचा था, इसलिए यह hard-झुकाव वाला मॉक है' }
];
const NEW_IDS = new Set(SPECS.map(s => s.id));
const tests = (window.TESTS || []).filter(t => !NEW_IDS.has(t.id));
/* Repeat ginati naye mockon ke bina — sirf 1 baar aaya prashn hi chalega */
const occ = {};
tests.forEach(t => (t.qids || []).forEach(id => { occ[id] = (occ[id] || 0) + 1; }));
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

const made = [];
SPECS.forEach(spec => {
  const papers = spec.paperTest
    ? tests.filter(t => t.id === spec.paperTest)
    : tests.filter(t => t.type === 'pyq' && t.exam === spec.exam);
  if (!papers.length) { console.error('paper nahi mila:', spec.id); process.exit(1); }
  const poolIds = [...new Set(papers.flatMap(t => t.qids || []))]
    .filter(id => byId[id] && occ[id] === 1 && String(id).indexOf('ca-') !== 0);
  const byDiff = { easy: [], medium: [], hard: [] };
  poolIds.forEach(id => { (byDiff[byId[id].difficulty] || byDiff.medium).push(id); });
  Object.keys(byDiff).forEach(d => byDiff[d].sort((a, b) => hash(spec.id + ':' + a) - hash(spec.id + ':' + b)));
  const qids = [];
  ['easy', 'medium', 'hard'].forEach(d => {
    if (byDiff[d].length < spec.quota[d]) {
      console.error(spec.id, d, 'pool', byDiff[d].length, 'chahiye', spec.quota[d]); process.exit(1);
    }
    qids.push(...byDiff[d].slice(0, spec.quota[d]));
  });
  /* Kram ghumao taaki kathinai ke khand alag-alag na dikhein (seeded, stable) */
  qids.sort((a, b) => hash(spec.id + ':order:' + a) - hash(spec.id + ':order:' + b));
  const n = qids.length;
  const diffText = 'आसान ' + spec.quota.easy + ' / मध्यम ' + spec.quota.medium + ' / कठिन ' + spec.quota.hard;
  made.push({
    id: spec.id, title: spec.title, type: 'mock', exam: spec.exam, subject: null,
    paper: spec.paperTest ? (spec.id.indexOf('-p1-') !== -1 ? 'Paper-I' : 'Paper-II') : null,
    qids, marks: Math.round(n * spec.perQ * 100) / 100, minutes: spec.minutes,
    negative: spec.negative, perQ: spec.perQ,
    note: 'सिर्फ़ इसी भर्ती के असली PYQ से बना मॉक • ' + spec.pattern +
      ' • repeat max-2 नियम के कारण यह मॉक ' + n + ' प्रश्न का है (हर प्रश्न पूरी वेबसाइट में ज़्यादा से ज़्यादा 2 बार: पेपर + यह मॉक) • कठिनाई: ' + diffText
  });
  console.log(spec.id, n, 'prashn, pool-safe', poolIds.length, JSON.stringify(spec.quota));
});
const out = tests.concat(made);
fs.writeFileSync(path.join(root, 'data/tests.js'), 'window.TESTS = ' + JSON.stringify(out) + ';\n');
console.log('tests kul:', out.length, '(naye mock', made.length + ')');
