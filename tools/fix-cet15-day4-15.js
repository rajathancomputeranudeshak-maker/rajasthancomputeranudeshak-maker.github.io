/* CET15 Day4-15 quality sudhar (v307, 29 Dec 2026).
   Dusre Muse ki student jaanch + khud data audit: syllabus-bahar specialist
   prashn (Lab Paper-II, Agri pashu/krishi, Jr Accountant accountancy/GF&AR/
   seva-niyam, Anudeshak/Suchna DSA-DBMS-programming, BNS/BNSS/Municipal
   kanoon, shiksha-manovigyan/learning), passage-gayab/dohraav English,
   CA exact-ank aasan/madhyam — CET15 mock packs se hata kar asal
   CET-syllabus PYQ se badle. Bank se kuch delete nahi hota.
   Badlaav sirf Day4-15 me; Day1-3 achhoote. CET15 andar duplicate 0.
   Chalao: node tools/fix-cet15-day4-15.js  (phir generate-testpacks +
   generate-site-data chalao) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const window = {};
const ctx = vm.createContext({ window, console });
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
 'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
 'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js',
 'data/questions-library-pyq-4.js', 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js',
 'data/questions-library-pyq-5b.js', 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js',
 'data/questions-library-pyq-8.js', 'data/questions-library-pyq-9.js',
 'data/tests.js', 'data/gk-hub-data.js',
 'data/option-why.js', 'data/option-why-b.js', 'data/option-why-2.js', 'data/option-why-2b.js',
 'data/option-why-3.js', 'data/option-why-3b.js', 'data/option-why-4.js', 'data/option-why-4b.js', 'data/option-why-5.js', 'data/option-why-6.js', 'data/option-why-7.js', 'data/option-why-8.js'
].forEach(load);
const bank = [].concat(window.QUESTIONS_CURRENT || [], window.QUESTIONS_POLICE_PYQ || [],
  window.QUESTIONS_PATWAR_PYQ || [], window.QUESTIONS_VDO_PYQ || [],
  window.QUESTIONS_LIBRARY_PYQ || [], window.QUESTIONS_PYQ || []);
const byId = {}; bank.forEach(q => { byId[q.id] = q; });
const why = window.OPTION_WHY || {};
const allTests = (window.TESTS || []).concat(window.GK_HUB_TESTS || []);
const paperExam = {}, occ = {};
allTests.forEach(t => (t.qids || []).forEach(id => {
  occ[id] = (occ[id] || 0) + 1;
  if (t.type === 'pyq' && !paperExam[id]) paperExam[id] = t.exam;
}));
const GRAD = ['cetgrad', 'ldc', 'si', 'patwar', 'vdo', 'grade2', 'lecturer',
  'ras', 'eoro', 'jracct', 'mahila', 'agri', 'lab', 'vanpal', 'suchna', 'anudeshak'];
const RAJ = /राजस्थान|राजस्थानी|rajasthan|aravalli|अरावली|thar|थार|marwar|mewar|hadoti|shekhawati|bikaner|jaisalmer|jodhpur|udaipur|jaipur|ajmer|chambal|banas|mahi|luni|ghaggar|indira gandhi canal/i;
function bucket(q) {
  const s = q.subject, t = [q.topic, q.subtopic, q.q].join(' ');
  if (q.id.indexOf('ca-') === 0) return 'ca';
  if (s === 'hindi') return 'hindi';
  if (s === 'english') return 'english';
  if (s === 'reasoning') return 'reasoning';
  if (s === 'numeracy' || s === 'maths') return 'maths';
  if (['fundamentals', 'office', 'os', 'networks', 'security', 'web', 'dbms', 'dsa', 'programming', 'sad', 'itdev'].includes(s)) return 'computer';
  if (s === 'culture' || s === 'district') return 'rajCulture';
  if (s === 'geography') return RAJ.test(t) ? 'rajGeo' : 'indiaGeo';
  if (s === 'history') return RAJ.test(t) ? 'rajHist' : 'indiaHist';
  if (s === 'polity') return RAJ.test(t) ? 'rajPol' : 'indiaPol';
  if (s === 'economy') return RAJ.test(t) ? 'rajEco' : 'indiaEco';
  if (s === 'science') {
    if (/स्वास्थ्य|health|CPR|रोग|disease|vitamin|विटामिन|पोषण|nutrition|टीका|vaccine|प्राथमिक उपचार|रक्त|blood|हृदय|heart|human body/i.test(t)) return 'healthCivic';
    return 'science';
  }
  if (s === 'india-gk') return /कर्तव्य|duty|नागरिक|citizen/i.test(t) ? 'healthCivic' : 'indiaPol';
  if (s === 'law' || s === 'panchayat') return RAJ.test(t) ? 'rajPol' : 'healthCivic';
  return null;
}
const QUOTA = [['hindi', 15], ['english', 14], ['reasoning', 12], ['rajGeo', 12],
  ['indiaGeo', 12], ['science', 11], ['indiaHist', 10], ['indiaEco', 10],
  ['indiaPol', 9], ['computer', 9], ['maths', 7], ['rajCulture', 7], ['ca', 6],
  ['rajEco', 5], ['rajHist', 4], ['rajPol', 3], ['healthCivic', 4]];
function bucketPos(pos) { let s = 0; for (const [b, n] of QUOTA) { if (pos < s + n) return b; s += n; } return null; }
const words = x => String(x || '').trim().split(/\s+/).filter(Boolean).length;
function whyOk(q) {
  const w = why[q.id];
  return Array.isArray(w) && w.filter((x, i) => i !== q.answer && x && String(x).trim()).length >= 3;
}
function keyClass(q) {
  const s = String(q.source || '');
  if (/not (separately )?cross|pending|milan baki/i.test(s)) return 'pending';
  if (/final (answer )?key|अंतिम.*कुंजी/i.test(s)) return 'final';
  if (/primary|provisional|model/i.test(s)) return 'primary';
  if (/cross|solved|official.*key|answer key/i.test(s)) return 'cross';
  return 'unknown';
}
const BAD = /वर्तमान\s*(मुख्यमंत्री|राज्यपाल|अध्यक्ष|निदेशक|प्रधानमंत्री)|current (cm|governor|chairman)|इस समय.*कौन/i;
const exactAnk = q => q.options.filter(o => /\d/.test(o)).length >= 3 &&
  !/आदित्य|चंद्रयान|गगनयान/.test(q.options.join(' '));
/* Syllabus-bahar / toota prashn pehchan — Day4-15 audit ka niyam.
   Asal CET paper ka prashn (cetgrad srot) kabhi bahar nahi, chahe
   vishay pashu-rog hi kyun na ho — wo asal CET syllabus saboot hai. */
function outReason(q, b) {
  const src = paperExam[q.id];
  if (/psychology|मनोविज्ञान/i.test(q.topic || '')) return 'shiksha-manovigyan-learning';
  if (b === 'science' && /lab2026-p2|lab2022sci-p2|sci2022p2|sci2026p2/.test(q.id)) return 'lab-paper2-specialist';
  if (b === 'science' && src === 'agri') return 'agri-specialist';
  if (b === 'healthCivic' && src === 'agri' && /animal|पशु|शस्य|plant|microbio|दुग्ध/i.test(q.topic || '')) return 'pashu-krishi-health';
  if (b === 'healthCivic' && /BNS|BNSS|Municipal/i.test(q.topic || '')) return 'kanoon-specialist';
  if (b === 'healthCivic' && /lab2026-p2|lab2022sci-p2/.test(q.id)) return 'lab-paper2-specialist';
  if (b === 'healthCivic' && /मैलवेयर|malware/i.test(q.q)) return 'galat-bucket-computer';
  if (b === 'indiaEco' && src === 'jracct' && q.topic !== 'भारतीय अर्थव्यवस्था') return 'accountancy-gfar-audit';
  if (b === 'indiaEco' && /Accounting history/i.test(q.topic || '')) return 'accountancy-gfar-audit';
  if (b === 'indiaEco' && q.id === 'vdop2021s2-011') return 'pashu-nasl-specialist';
  if (b === 'rajEco' && q.topic === 'राजस्थान सेवा नियम') return 'rajasthan-seva-niyam';
  if (b === 'computer' && ['dsa', 'programming', 'dbms', 'sad'].includes(q.subject)) return 'computer-specialist-' + q.subject;
  if (b === 'computer' && ['os', 'networks', 'security', 'web'].includes(q.subject) &&
      ['anudeshak', 'suchna'].includes(src)) return 'computer-specialist-' + q.subject;
  if (['cet2022-grad-131a-q141', 'cet2022-grad-131a-q142', 'vdom2021-026'].includes(q.id)) return 'passage-gayab';
  if (['pat2025s1-121', 'pat2025s1-124', 'pat2025s1-125'].includes(q.id)) return 'passage-dohraav-airmail';
  if (['vdo2025-002', 'vdo2025-003'].includes(q.id)) return 'passage-dohraav-learning';
  if (b === 'ca' && q.difficulty !== 'hard' && exactAnk(q)) return 'ca-exact-ank-' + q.difficulty;
  return null;
}
const EXPECT = { hindi: ['hindi'], english: ['english'], reasoning: ['reasoning'],
  rajGeo: ['geography', 'district'], indiaGeo: ['geography'], science: ['science'],
  indiaHist: ['history'], indiaEco: ['economy'], indiaPol: ['polity', 'india-gk'],
  computer: ['fundamentals', 'office'], maths: ['numeracy', 'maths'],
  rajCulture: ['culture', 'district'], ca: ['current'], rajEco: ['economy'],
  rajHist: ['history'], rajPol: ['polity', 'law'],
  healthCivic: ['science', 'law', 'panchayat', 'india-gk'] };
function candidateOk(q, b, cetIds) {
  if (cetIds.has(q.id) || bucket(q) !== b) return false;
  if (!EXPECT[b].includes(q.subject)) return false;
  if (!(q.options && q.options.length === 4 && q.answer >= 0 && q.answer <= 3)) return false;
  if (words(q.explanation) <= 12 || !whyOk(q)) return false;
  if (outReason(q, b)) return false;
  if (b === 'ca') return q.caMonth >= '2026-05' && q.caMonth <= '2026-11' && !exactAnk(q);
  if (!(q.source && q.source !== 'practice' && !BAD.test(q.q))) return false;
  if (!['final', 'cross', 'primary'].includes(keyClass(q))) return false;
  if (!GRAD.includes(paperExam[q.id])) return false;
  if (b === 'english' && /given in the passage|passage given in|airmail|Self-directed learning/i.test(q.q)) return false;
  return true;
}
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function yearOf(q) {
  const m = String(q.source || q.paper || '').match(/(20\d\d)/g);
  return m ? Math.max(...m.map(Number)) : 0;
}
function score(q) {
  let sc = 0;
  const ex = paperExam[q.id];
  if (ex === 'cetgrad') sc += 100;
  else if (['ldc', 'si', 'patwar', 'vdo'].includes(ex)) sc += 40;
  else if (GRAD.includes(ex)) sc += 25;
  const y = yearOf(q);
  if (y >= 2025) sc += 30; else if (y === 2024) sc += 20; else if (y >= 2022) sc += 8;
  const kc = keyClass(q);
  sc += kc === 'final' ? 15 : kc === 'cross' ? 8 : kc === 'primary' ? 3 : 0;
  if ((occ[q.id] || 0) <= 1) sc += 12; else if (occ[q.id] === 2) sc += 4;
  sc += Math.min(10, words(q.explanation) / 12);
  return sc;
}
const cet15 = (window.TESTS || []).filter(t => t.challenge === 'cet15')
  .sort((a, b) => a.day - b.day);
const cetIds = new Set(cet15.flatMap(t => t.qids));
const pools = {};
QUOTA.forEach(([b]) => {
  pools[b] = bank.filter(q => candidateOk(q, b, cetIds))
    .sort((a, c) => score(c) - score(a) || hash(a.id) - hash(c.id));
  console.log(b, 'badlaav pool', pools[b].length,
    JSON.stringify(pools[b].reduce((m, q) => (m[q.difficulty] = (m[q.difficulty] || 0) + 1, m), {})));
});
const DIFF_ORDER = { easy: ['easy', 'medium', 'hard'], medium: ['medium', 'easy', 'hard'],
  hard: ['hard', 'medium', 'easy'] };
const replacements = [];
cet15.filter(t => t.day >= 4).forEach(t => {
  const mockTopics = {};
  t.qids.forEach(id => { const q = byId[id]; mockTopics[q.subject + '|' + q.topic] = 1; });
  t.qids = t.qids.map((id, i) => {
    const q = byId[id], b = bucketPos(i), r = outReason(q, b);
    if (!r) return id;
    let pick = null;
    for (const d of DIFF_ORDER[q.difficulty]) {
      const cands = pools[b].filter(c => c.difficulty === d && !cetIds.has(c.id));
      /* usi mock me wahi topic dohraaye nahi, pehle aisa ummeedvaar */
      pick = cands.find(c => !mockTopics[c.subject + '|' + c.topic]) || cands[0] || null;
      if (pick) break;
    }
    if (!pick) { console.error('POOL KHATAM:', t.day, b, id); process.exit(1); }
    cetIds.add(pick.id);
    mockTopics[pick.subject + '|' + pick.topic] = 1;
    replacements.push({ day: t.day, pos: i + 1, bucket: b, reason: r,
      out: id, outDiff: q.difficulty, outSource: paperExam[id] || 'ca',
      in: pick.id, inDiff: pick.difficulty, inSource: paperExam[pick.id] || 'ca',
      inTopic: pick.topic });
    return pick.id;
  });
});
/* Note: difficulty 38/60/52 daava + scoring dohraav hatao; pehle 5 mock
   bina login (Vishal niyam). Scoring sirf intro pattern list me ek jagah. */
cet15.forEach(t => {
  t.note = 'CET Graduation असली pattern: 150 प्रश्न • 300 अंक • 3 घंटे • ' +
    'सारे प्रश्न असली PYQ (Current Affairs के 6 प्रश्न CA अभ्यास हैं)' +
    (t.day <= 5 ? ' • यह mock बिना login FREE है' : ' • यह mock free login से खुलेगा, पैसा कहीं नहीं') +
    ' • © 2026 PYQ Ghar | www.pyqghar.com | Telegram: t.me/Pyqghar | Vishal Vaishnav';
});
/* Audit */
const allIds = cet15.flatMap(t => t.qids);
const diffCount = { easy: 0, medium: 0, hard: 0 };
allIds.forEach(id => { diffCount[byId[id].difficulty]++; });
const audit = {
  mocks: cet15.length, perMock: cet15.map(t => t.qids.length),
  totalQ: allIds.length, unique: new Set(allIds).size,
  duplicate: allIds.length - new Set(allIds).size,
  ca: allIds.filter(id => id.indexOf('ca-') === 0).length,
  ai: allIds.filter(id => !id.startsWith('ca-') && (!byId[id].source || byId[id].source === 'practice')).length,
  shortExpl: allIds.filter(id => words(byId[id].explanation) <= 12).length,
  noWhy: allIds.filter(id => !whyOk(byId[id])).length,
  pendingKey: allIds.filter(id => !id.startsWith('ca-') && !['final', 'cross', 'primary'].includes(keyClass(byId[id]))).length,
  diff: diffCount, perMockDiff: cet15.map(t => {
    const d = { easy: 0, medium: 0, hard: 0 };
    t.qids.forEach(id => { d[byId[id].difficulty]++; }); return d;
  }),
  keyClass: {}, sourceExam: {}, occHist: {},
  day4to15Replacements: replacements.length
};
allIds.forEach(id => {
  if (!id.startsWith('ca-')) {
    audit.keyClass[keyClass(byId[id])] = (audit.keyClass[keyClass(byId[id])] || 0) + 1;
    audit.sourceExam[paperExam[id]] = (audit.sourceExam[paperExam[id]] || 0) + 1;
  }
  const o = occ[id] || 0; audit.occHist[o] = (audit.occHist[o] || 0) + 1;
});
console.log(JSON.stringify(audit, null, 1));
console.log('badlaav kul:', replacements.length,
  JSON.stringify(replacements.reduce((m, r) => (m[r.reason] = (m[r.reason] || 0) + 1, m), {})));
if (audit.duplicate || audit.perMock.some(n => n !== 150) || audit.ai || audit.pendingKey) {
  console.error('AUDIT FAIL'); process.exit(1);
}
fs.writeFileSync(path.join(root, 'data/tests.js'),
  'window.TESTS = ' + JSON.stringify(window.TESTS) + ';\n');
fs.writeFileSync(path.join(root, 'tools/cet15-audit.json'), JSON.stringify(audit, null, 1) + '\n');
fs.writeFileSync(path.join(root, 'tools/cet15-day4-15-replacements.json'),
  JSON.stringify(replacements, null, 1) + '\n');
console.log('tests kul:', window.TESTS.length);
