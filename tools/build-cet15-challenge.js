/* CET 15 Din Challenge — 15 Special Mock (Vishal aadesh 28 Dec 2026).
   Sirf asal PYQ (CA sirf May-Nov 2026, CA abhyaas nishan attempt.js me),
   AI prashn 0, 15 mock me duplicate 0, kunji-vivad/pending 0,
   vyakhya >12 shabd + har galat vikalp ki wajah (option-why) zaroori.
   Kathinai lakshya 25/40/35, asal ratio audit me.
   Chalao: node tools/build-cet15-challenge.js */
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
 'data/questions-library-pyq-8.js', 'data/questions-library-pyq-8.js', 'data/questions-library-pyq-9.js',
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
/* prashn kis asal paper/bharti se aaya (type=pyq test se) */
const paperExam = {}, occ = {};
allTests.forEach(t => (t.qids || []).forEach(id => {
  occ[id] = (occ[id] || 0) + 1;
  if (t.type === 'pyq' && !paperExam[id]) paperExam[id] = t.exam;
}));
/* Graduation star ke srot; CET 12th ke prashn seedhe nahi (trend topic
   Graduation star par), 10th star wali bharti (chaturth/police/reet/
   pashu/jail/vanrakshak) bhi nahi — level mix nahi. */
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
const QUOTA = [
  ['hindi', 'सामान्य हिंदी', 15], ['english', 'General English', 14],
  ['reasoning', 'तर्कशक्ति', 12], ['rajGeo', 'राजस्थान भूगोल', 12],
  ['indiaGeo', 'भारत भूगोल', 12], ['science', 'विज्ञान', 11],
  ['indiaHist', 'भारत इतिहास', 10], ['indiaEco', 'भारत अर्थव्यवस्था', 10],
  ['indiaPol', 'भारत राजनीति', 9], ['computer', 'कंप्यूटर', 9],
  ['maths', 'गणित', 7], ['rajCulture', 'राजस्थान कला-संस्कृति', 7],
  ['ca', 'Current Affairs (CA अभ्यास)', 6], ['rajEco', 'राजस्थान अर्थव्यवस्था', 5],
  ['rajHist', 'राजस्थान इतिहास', 4], ['rajPol', 'राजस्थान राजनीति', 3],
  ['healthCivic', 'जन स्वास्थ्य + नागरिक कर्तव्य', 4]
];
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
/* topic baar-baar aaya = master/predictable sanket */
const topicFreq = {};
bank.forEach(q => { const k = q.subject + '|' + q.topic; topicFreq[k] = (topicFreq[k] || 0) + 1; });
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
  sc += Math.min(30, (topicFreq[q.subject + '|' + q.topic] || 0) / 4);
  const kc = keyClass(q);
  sc += kc === 'final' ? 15 : kc === 'cross' ? 8 : kc === 'primary' ? 3 : 0;
  if ((occ[q.id] || 0) <= 1) sc += 12;
  sc += Math.min(10, words(q.explanation) / 12);
  /* CET 12th 2026 trend: Science, Jan Swasthya/CPR, Raj GK vajan */
  if (['science', 'healthCivic', 'rajGeo', 'rajCulture'].includes(bucket(q))) sc += 5;
  return sc;
}
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

const pools = {};
QUOTA.forEach(([b, , per]) => {
  let pool = bank.filter(q => bucket(q) === b && q.options && q.options.length === 4 &&
    q.answer >= 0 && q.answer <= 3 && words(q.explanation) > 12 && whyOk(q));
  if (b === 'ca') {
    /* 1 Apr-17 Dec 2026 ke andar pakka: May-Nov 2026 (Dec ke kuch
       prashn 17 Dec ke baad ke hain, isliye Dec poora chhoda) */
    pool = pool.filter(q => q.caMonth >= '2026-05' && q.caMonth <= '2026-11');
  } else {
    pool = pool.filter(q => q.source && q.source !== 'practice' && !BAD.test(q.q) &&
      ['final', 'cross', 'primary'].includes(keyClass(q)) &&
      GRAD.includes(paperExam[q.id]));
  }
  pool.sort((a, c) => score(c) - score(a) || hash(a.id) - hash(c.id));
  pools[b] = pool;
  console.log(b, 'chahiye', per * 15, 'quality pool', pool.length);
  if (pool.length < per * 15) { console.error('POOL KAM:', b); process.exit(1); }
});

/* Kathinai: har mock easy 38 / medium 60 / hard 52 (25.3/40/34.7%).
   Bucket ke andar difficulty quota global hisaab se baanto: pehle har
   bucket se uske pool-anupaat me, phir kami-beshi sabse bade pool se. */
const DIFF_TARGET = { easy: 38 * 15, medium: 60 * 15, hard: 52 * 15 };
const chosen = {}; /* bucket -> [ids] */
const used = new Set();
QUOTA.forEach(([b, , per]) => { chosen[b] = []; });
/* Pehle difficulty-wise chunaav: har bucket me target anupaat rakho,
   jo bucket me hard kam hai wahan medium/easy se bharo aur doosre
   bucket me hard zyada lo — kul ratio pakka rakho. */
const bucketDiffQuota = {};
QUOTA.forEach(([b, , per]) => {
  const total = per * 15;
  bucketDiffQuota[b] = {
    easy: Math.round(total * 0.253), medium: Math.round(total * 0.40), hard: 0
  };
  bucketDiffQuota[b].hard = total - bucketDiffQuota[b].easy - bucketDiffQuota[b].medium;
});
function take(b, diff, n) {
  const got = [];
  for (const q of pools[b]) {
    if (got.length >= n) break;
    if (used.has(q.id) || q.difficulty !== diff) continue;
    used.add(q.id); got.push(q.id);
  }
  return got;
}
const shortfall = { easy: 0, medium: 0, hard: 0 };
QUOTA.forEach(([b]) => {
  ['easy', 'medium', 'hard'].forEach(d => {
    const got = take(b, d, bucketDiffQuota[b][d]);
    chosen[b].push(...got);
    shortfall[d] += bucketDiffQuota[b][d] - got.length;
  });
});
/* Kami doosre bucketon se: pehle usi bucket ki doosri difficulty se
   bucket quota poora karo, phir kul ratio ke liye badlaav ginati rakho */
QUOTA.forEach(([b, , per]) => {
  const need = per * 15 - chosen[b].length;
  if (need > 0) {
    for (const d of ['medium', 'easy', 'hard']) {
      if (chosen[b].length >= per * 15) break;
      chosen[b].push(...take(b, d, per * 15 - chosen[b].length));
    }
  }
});
/* Kul hard lakshya ke liye badlaav: jis bucket me unused hard bacha hai,
   wahan sabse kam score wale easy/medium se badlo (bucket quota wahi). */
(function balanceHard() {
  let hardNow = Object.values(chosen).flat().filter(id => byId[id].difficulty === 'hard').length;
  let guard = 0;
  while (hardNow < DIFF_TARGET.hard && guard++ < 500) {
    let swapped = false;
    for (const [b] of QUOTA) {
      const unusedHard = pools[b].find(q => !used.has(q.id) && q.difficulty === 'hard');
      if (!unusedHard) continue;
      /* badalne ke liye easy pehle, phir medium — sabse kam score wala */
      const cand = chosen[b].filter(id => byId[id].difficulty !== 'hard')
        .sort((a, c) => (byId[a].difficulty === 'easy' ? 0 : 1) - (byId[c].difficulty === 'easy' ? 0 : 1) ||
          score(byId[a]) - score(byId[c]))[0];
      if (!cand) continue;
      chosen[b][chosen[b].indexOf(cand)] = unusedHard.id;
      used.delete(cand); used.add(unusedHard.id);
      hardNow++; swapped = true;
      if (hardNow >= DIFF_TARGET.hard) break;
    }
    if (!swapped) break;
  }
  console.log('hard balance ke baad:', hardNow, '/', DIFF_TARGET.hard);
})();
/* Easy lakshya: medium se badlaav, hard achhoota */
(function balanceEasy() {
  let easyNow = Object.values(chosen).flat().filter(id => byId[id].difficulty === 'easy').length;
  let guard = 0;
  while (easyNow < DIFF_TARGET.easy && guard++ < 500) {
    let swapped = false;
    for (const [b] of QUOTA) {
      const unusedEasy = pools[b].find(q => !used.has(q.id) && q.difficulty === 'easy');
      if (!unusedEasy) continue;
      const cand = chosen[b].filter(id => byId[id].difficulty === 'medium')
        .sort((a, c) => score(byId[a]) - score(byId[c]))[0];
      if (!cand) continue;
      chosen[b][chosen[b].indexOf(cand)] = unusedEasy.id;
      used.delete(cand); used.add(unusedEasy.id);
      easyNow++; swapped = true;
      if (easyNow >= DIFF_TARGET.easy) break;
    }
    if (!swapped) break;
  }
  console.log('easy balance ke baad:', easyNow, '/', DIFF_TARGET.easy);
})();
const diffCount = { easy: 0, medium: 0, hard: 0 };
Object.values(chosen).flat().forEach(id => { diffCount[byId[id].difficulty]++; });
console.log('difficulty kul', JSON.stringify(diffCount), 'lakshya', JSON.stringify(DIFF_TARGET),
  'kami', JSON.stringify(shortfall));

/* 15 mock me baanto: har bucket ke prashn score-kram me round-robin,
   taaki har mock me master prashn barabar bantein; mock ke andar
   bucket kram (report ke liye), student ko shuffle milega. */
const mocks = Array.from({ length: 15 }, () => []);
QUOTA.forEach(([b, , per]) => {
  const ids = chosen[b];
  /* difficulty santulan ke liye ids ko difficulty ke hisaab se ghumao */
  const byD = { easy: [], medium: [], hard: [] };
  ids.forEach(id => byD[byId[id].difficulty].push(id));
  const seq = [];
  let i = 0;
  while (seq.length < ids.length) {
    ['medium', 'hard', 'easy'].forEach(d => { if (byD[d][i]) seq.push(byD[d][i]); });
    i++;
  }
  for (let m = 0; m < 15; m++) mocks[m].push(...seq.slice(m * per, (m + 1) * per));
});

/* Har mock ka ratio santulan: ek hi bucket ke prashn mockon ke beech
   badlo (bucket quota achhoota), lakshya easy38/medium60/hard52. */
(function balanceMocks() {
  const TARGET = { easy: 38, medium: 60, hard: 52 };
  const bucketOf = {};
  QUOTA.forEach(([b, , per], bi) => {
    const start = QUOTA.slice(0, bi).reduce((a, x) => a + x[2], 0);
    mocks.forEach(m => m.slice(start, start + per).forEach(id => { bucketOf[id] = b; }));
  });
  function counts(m) { const c = { easy: 0, medium: 0, hard: 0 }; m.forEach(id => c[byId[id].difficulty]++); return c; }
  function err(c) { return Math.abs(c.easy - TARGET.easy) + Math.abs(c.medium - TARGET.medium) + Math.abs(c.hard - TARGET.hard); }
  for (let iter = 0; iter < 3000; iter++) {
    let best = null;
    for (let a = 0; a < 15; a++) for (let b = a + 1; b < 15; b++) {
      const ca = counts(mocks[a]), cb = counts(mocks[b]);
      const base = err(ca) + err(cb);
      if (!base) continue;
      for (let i = 0; i < 150; i++) for (let j = 0; j < 150; j++) {
        const qa = mocks[a][i], qb = mocks[b][j];
        if (bucketOf[qa] !== bucketOf[qb]) continue;
        const da = byId[qa].difficulty, db = byId[qb].difficulty;
        if (da === db) continue;
        const na = { ...ca }, nb = { ...cb };
        na[da]--; na[db]++; nb[db]--; nb[da]++;
        const gain = base - err(na) - err(nb);
        if (gain > 0 && (!best || gain > best.gain)) best = { a, b, i, j, gain };
      }
    }
    if (!best) break;
    const tmp = mocks[best.a][best.i];
    mocks[best.a][best.i] = mocks[best.b][best.j];
    mocks[best.b][best.j] = tmp;
  }
  mocks.forEach((m, i) => console.log('mock', i + 1, JSON.stringify(counts(m))));
})();

const NEW = mocks.map((qids, i) => {
  const day = i + 1;
  const dc = { easy: 0, medium: 0, hard: 0 };
  qids.forEach(id => dc[byId[id].difficulty]++);
  return {
    id: 'mock-cet15-' + String(day).padStart(2, '0'),
    title: 'CET 15 दिन Challenge — दिन ' + day + ' Mock (150 प्रश्न)',
    type: 'mock', exam: 'cetgrad', subject: null, paper: '15 दिन Challenge',
    challenge: 'cet15', day: day,
    bucketQuota: QUOTA.map(([b, label, per]) => [label, per]),
    qids, marks: 300, minutes: 180, negative: 0.6667, perQ: 2,
    /* v307: difficulty daava + scoring dohraav note me nahi (intro pattern
       list me ek jagah); pehle 5 mock bina login. Day4-15 specialist
       sudhar ke liye iske baad tools/fix-cet15-day4-15.js chalana zaroori. */
    note: 'CET Graduation असली pattern: 150 प्रश्न • 300 अंक • 3 घंटे • ' +
      'सारे प्रश्न असली PYQ (Current Affairs के 6 प्रश्न CA अभ्यास हैं)' +
      (day <= 5 ? ' • यह mock बिना login FREE है' : ' • यह mock free login से खुलेगा, पैसा कहीं नहीं') +
      ' • © 2026 PYQ Ghar | www.pyqghar.com | Telegram: t.me/Pyqghar | Vishal Vaishnav'
  };
});
/* Audit */
const allIds = NEW.flatMap(t => t.qids);
const audit = {
  mocks: NEW.length, perMock: NEW.map(t => t.qids.length),
  totalQ: allIds.length, unique: new Set(allIds).size,
  duplicate: allIds.length - new Set(allIds).size,
  ca: allIds.filter(id => id.indexOf('ca-') === 0).length,
  ai: allIds.filter(id => !id.startsWith('ca-') && (!byId[id].source || byId[id].source === 'practice')).length,
  shortExpl: allIds.filter(id => words(byId[id].explanation) <= 12).length,
  noWhy: allIds.filter(id => !whyOk(byId[id])).length,
  pendingKey: allIds.filter(id => !id.startsWith('ca-') && !['final', 'cross', 'primary'].includes(keyClass(byId[id]))).length,
  diff: diffCount,
  keyClass: {}, sourceExam: {}, occHist: {}
};
allIds.forEach(id => {
  if (!id.startsWith('ca-')) {
    audit.keyClass[keyClass(byId[id])] = (audit.keyClass[keyClass(byId[id])] || 0) + 1;
    audit.sourceExam[paperExam[id]] = (audit.sourceExam[paperExam[id]] || 0) + 1;
  }
  const o = occ[id] || 0; audit.occHist[o] = (audit.occHist[o] || 0) + 1;
});
console.log(JSON.stringify(audit, null, 1));
if (audit.duplicate || audit.perMock.some(n => n !== 150)) { console.error('AUDIT FAIL'); process.exit(1); }

const tests = (window.TESTS || []).filter(t => String(t.id).indexOf('mock-cet15-') !== 0).concat(NEW);
fs.writeFileSync(path.join(root, 'data/tests.js'), 'window.TESTS = ' + JSON.stringify(tests) + ';\n');
fs.writeFileSync(path.join(root, 'tools/cet15-audit.json'), JSON.stringify(audit, null, 1) + '\n');
console.log('tests kul:', tests.length, '(naye', NEW.length + ')');
