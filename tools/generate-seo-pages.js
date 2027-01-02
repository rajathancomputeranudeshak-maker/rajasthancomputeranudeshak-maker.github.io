#!/usr/bin/env node
/* PYQ Ghar SEO static pages — paper / subject / current-affairs month / about.
   Data source (haath se koi ank nahi):
     data/tests.js (paper/topic test, qids), question bank chunks (namuna prashn),
     data/bank-index.js (vishay-vitaran pyqByPaper, subject ginati),
     data/site-counts.js (kul ginati), data/vacancy.js (bharti naam),
     data/questions-current.js (CA mahine).
   Chalao: node tools/generate-seo-pages.js [--date=YYYY-MM-DD]
   Bank/test badle to dobara chalao — page, sitemap aur manifest
   (tools/seo-pages-manifest.json) taaza ho jayenge. Student data nahi chhuta.
   Library wale paper (exam=library) ke page NAHI bante — bharti sambandh
   saaf nahi hai; unki suchi manifest me report hoti hai. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://pyqghar.com';
const CSS_VER = 'v=301';
const argDate = (process.argv.find(a => a.startsWith('--date=')) || '').slice(7);
const TODAY = argDate || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const TAGLINE = 'जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।';
const FREE_LINE = 'सब कुछ FREE है — आधे test बिना login, बाकी free login से। कोई पैसा नहीं लिया जाता।';

global.window = {};
const BANK_CHUNKS = ['data/questions-current.js', 'data/pyq.js',
  'data/questions-police-pyq.js', 'data/questions-police-pyq-b.js',
  'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
  'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js',
  'data/questions-library-pyq-2.js', 'data/questions-library-pyq-2b.js',
  'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
  'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js',
  'data/questions-library-pyq-5b.js', 'data/questions-library-pyq-6.js',
  'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
  'data/questions-library-pyq-9.js'];
BANK_CHUNKS.forEach(f => require(path.join(ROOT, f)));
require(path.join(ROOT, 'data/tests.js'));
require(path.join(ROOT, 'data/bank-index.js'));
require(path.join(ROOT, 'data/site-counts.js'));
require(path.join(ROOT, 'data/vacancy.js'));

const TESTS = window.TESTS, COUNTS = window.SITE_COUNTS, INDEX = window.BANK_INDEX;
const VAC = window.VACANCIES, ORDER = window.VACANCY_ORDER || Object.keys(VAC);
const REMOVED_SHAQ = new Set(require(path.join(ROOT,'data/removed-shaq.js')));
const BANK = [].concat(window.QUESTIONS_CURRENT || [], window.QUESTIONS_PYQ || [],
  window.QUESTIONS_POLICE_PYQ || [], window.QUESTIONS_PATWAR_PYQ || [],
  window.QUESTIONS_VDO_PYQ || [], window.QUESTIONS_LIBRARY_PYQ || []).filter(q => !REMOVED_SHAQ.has(q.id));
const BY_ID = {}; BANK.forEach(q => { BY_ID[q.id] = q; });

/* Bharti ke Roman + chhota Hindi naam (student jo search karta hai) */
const SEO = {
  chaturth: ['Rajasthan Chaturth Shreni', 'चतुर्थ श्रेणी'], cetgrad: ['Rajasthan CET Graduation', 'CET स्नातक'],
  cetsr: ['Rajasthan CET 12th', 'CET 12वीं'], grade2: ['Rajasthan 2nd Grade', 'वरिष्ठ अध्यापक'],
  lab: ['Rajasthan Lab Assistant', 'प्रयोगशाला सहायक'], jail: ['Rajasthan Jail Prahari', 'जेल प्रहरी'],
  lecturer: ['Rajasthan School Lecturer', 'स्कूल व्याख्याता'], vanrakshak: ['Rajasthan Van Rakshak', 'वन रक्षक'],
  vanpal: ['Rajasthan Vanpal', 'वनपाल'], agri: ['Rajasthan Agri Supervisor', 'कृषि पर्यवेक्षक'],
  mahila: ['Rajasthan Mahila Supervisor', 'महिला पर्यवेक्षक'], jracct: ['Rajasthan Junior Accountant', 'कनिष्ठ लेखाकार'],
  eoro: ['Rajasthan EO RO', 'EO/RO नगर निकाय'], ldc: ['Rajasthan LDC', 'LDC कनिष्ठ सहायक'],
  si: ['Rajasthan Police SI', 'पुलिस SI'], pashu: ['Rajasthan Pashu Parichar', 'पशु परिचर'],
  reet: ['Rajasthan REET', 'REET तृतीय श्रेणी'], ras: ['Rajasthan RAS Pre', 'RAS प्रारम्भिक'],
  suchna: ['Rajasthan Suchna Sahayak', 'सूचना सहायक'], anudeshak: ['Rajasthan Computer Anudeshak', 'कंप्यूटर अनुदेशक'],
  police: ['Rajasthan Police Constable', 'पुलिस कांस्टेबल'], patwar: ['Rajasthan Patwar', 'पटवार'],
  vdo: ['Rajasthan VDO', 'VDO ग्राम विकास अधिकारी']
};
/* Subject: [Roman, Hindi label] — label assets/js/common.js SUBJECTS se mel khata hai */
const SUBJECTS = {
  history: ['Rajasthan History', 'राजस्थान इतिहास'], geography: ['Rajasthan Geography', 'राजस्थान भूगोल'],
  district: ['Jila Vishesh', 'जिला विशेष'], culture: ['Rajasthan Kala Sanskriti', 'कला एवं संस्कृति'],
  polity: ['Rajasthan Rajniti', 'राजनीति एवं प्रशासन'], economy: ['Rajasthan Arthvyavastha', 'अर्थव्यवस्था एवं योजनाएँ'],
  law: ['Mahila Bal Kanoon', 'महिला/बाल अधिकार एवं कानून'], hindi: ['Hindi Vyakaran', 'सामान्य हिंदी'],
  english: ['General English', 'General English'], maths: ['Maths', 'गणित एवं DI'] /* v301 maths+numeracy ek naam */,
  sanskrit: ['Sanskrit', 'संस्कृत'], revenue: ['Bhu Abhilekh Rajsav', 'भूमि अभिलेख एवं राजस्व'],
  panchayat: ['Panchayati Raj', 'पंचायती राज एवं ग्रामीण विकास'], science: ['Samanya Vigyan', 'सामान्य विज्ञान'],
  reasoning: ['Reasoning', 'तर्कशक्ति (Reasoning)'], numeracy: ['Maths DI', 'गणित एवं DI'],
  fundamentals: ['Computer Fundamentals', 'Computer Fundamentals'], office: ['MS Office', 'MS Office / Data Processing'],
  programming: ['Programming', 'Programming (C/C++/Java/Python)'], dsa: ['Data Structures', 'Data Structures & Algorithms'],
  os: ['Operating System', 'OS & Computer Organization'], networks: ['Computer Networks', 'Computer Networks'],
  security: ['Network Security', 'Network Security'], dbms: ['DBMS', 'DBMS'],
  sad: ['System Analysis Design', 'System Analysis & Design'], web: ['Internet Web', 'Internet, Web & IoT'],
  itdev: ['IT Developments', 'IT Developments & Mental Ability'], pedagogy: ['Shikshashastra Pedagogy', 'शिक्षाशास्त्र (Pedagogy)'],
  current: ['Current Affairs', 'Current Affairs (ताज़ा महीने)'], 'rajasthan-gk': ['Rajasthan GK', 'राजस्थान GK (Rajasthan GK)'],
  'india-gk': ['India GK', 'भारत GK (India GK)']
};
const MONTH_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmt(n) { return Number(n || 0).toLocaleString('en-IN'); }
function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
/* Meta description ≤155 akshar (code point ginati) */
function desc155(s) {
  const a = Array.from(String(s).replace(/\s+/g, ' ').trim());
  if (a.length <= 155) return a.join('');
  return a.slice(0, 154).join('').replace(/[\s,;—-]+$/, '') + '…';
}
/* Vyakhya se kunji-milan wali safai line hatao (common.js cleanExplanation ka saral roop) */
function cleanExpl(txt) {
  let s = String(txt == null ? '' : txt);
  if (!s) return s;
  const SAF = /(answer key|final key|official (provisional|final|model)|provisional key|model key|primary key|cross[- ]?check|solved (paper|text)|मिलान हो गया|milan ho gaya|प्रोविजनल की|बोर्ड की अंतिम|कुंजी|सुधारा गया|उत्तर सुधारा|master-क्रम|विवादित)/i;
  s = s.replace(/\s*(Note|नोट):\s*[^।.]*?(answer key|key|कुंजी)[^।.]*[।.]?/gi, '');
  s = s.replace(/\s*\(([^()]*)\)/g, (m, inner) => SAF.test(inner) ? '' : m);
  const kept = [];
  s.split(/(?<=[।.])\s+/).forEach(p => {
    let t = p.trim(); if (!t) return;
    t = t.replace(/(स्रोत|आधिकारिक|अंतिम|प्रारंभिक|मॉडल)?\s*(उत्तर\s+)?answer key\s*(\([^)]*\)\s*)?(के\s+)?(अनुसार|अनुरूप)\s*/gi, '')
      .replace(/^(Trick:\s*)?(आधिकारिक\s+|बोर्ड\s+की\s+|बोर्ड\s+|परीक्षा\s+|स्रोत\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?(उत्तर\s*[- ]?)?कुंजी\s*(\([^)]*\)\s*)?(के\s+)?(अनुसार|अनुरूप)\s*/i, '$1')
      .replace(/^(आधिकारिक\s+|बोर्ड\s+की\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?कुंजी\s+में\s*/i, '');
    if (SAF.test(t)) {
      const cut = t.search(/\s*[;—-]\s*[^;—-]*(answer key|final key|cross[- ]?check|कुंजी|विवादित)/i);
      if (cut > 12) { kept.push(t.slice(0, cut).trim().replace(/[,;—-]+$/, '') + '।'); return; }
      if (t.length > 90 && !/^(आधिकारिक|official|note)/i.test(t)) { kept.push(t); return; }
      return;
    }
    kept.push(t);
  });
  s = kept.join(' ').replace(/\s+/g, ' ').replace(/\s+([।.,;])/g, '$1').trim();
  return s || String(txt);
}
function sampleQuestions(qids, n) {
  const qs = (qids || []).map(id => BY_ID[id]).filter(q => q && q.q && Array.isArray(q.options)
    && q.options.length >= 4 && q.options.length <= 5
    && typeof q.answer === 'number' && q.options[q.answer] != null
    && String(q.q).length <= 420 && !/<img|figure|आकृति.*देख/i.test(String(q.q))
    && cleanExpl(q.explanation).length >= 20);
  if (!qs.length) return [];
  const out = [], step = Math.max(1, Math.floor(qs.length / n));
  for (let i = 0; i < qs.length && out.length < n; i += step) out.push(qs[i]);
  for (let i = 0; out.length < Math.min(n, qs.length) && i < qs.length; i++) {
    if (!out.includes(qs[i])) out.push(qs[i]);
  }
  return out;
}
function sampleHtml(qs, sourceLine) {
  if (!qs.length) return '';
  const items = qs.map((q, i) => {
    /* v301: jawab khula nahi — toggle ke peeche, student pehle khud soche */
    const opts = q.options.map(o => '<li>' + esc(o) + '</li>').join('');
    let expl = cleanExpl(q.explanation);
    if (Array.from(expl).length > 620) expl = Array.from(expl).slice(0, 617).join('') + '…';
    return '<section class="panel" style="margin-top:14px"><h3>नमूना प्रश्न ' + (i + 1) + '</h3>' +
      '<p>' + esc(q.q) + '</p><ol>' + opts + '</ol>' +
      '<details class="ans-reveal"><summary>उत्तर देखें / Reveal Answer</summary>' +
      '<p class="ans-line"><b>सही उत्तर:</b> ' + esc(q.options[q.answer]) + '</p>' +
      '<p><b>व्याख्या:</b> ' + esc(expl) + '</p></details>' +
      (sourceLine ? '<p class="sub">' + esc(sourceLine(q)) + '</p>' : '') + '</section>';
  }).join('\n');
  return '<h2 class="sec">नमूना प्रश्न — व्याख्या के साथ</h2>\n' + items;
}

/* rel: page ka root se sambandh ('../' ya '') */
function pageShell(o) {
  const url = SITE + '/' + o.path;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url, url: url, name: o.title, description: o.desc,
        inLanguage: 'hi', isPartOf: { '@type': 'WebSite', name: 'PYQ Ghar', url: SITE + '/' } },
      { '@type': 'BreadcrumbList', itemListElement: o.crumbs.map((c, i) => ({
          '@type': 'ListItem', position: i + 1, name: c[0],
          item: c[1] ? SITE + '/' + c[1] : url })) }
    ]
  };
  /* v382: FAQ schema sirf tab, jab wahi prashn-uttar page par dikhai bhi dein */
  if (o.faq && o.faq.length) {
    jsonLd['@graph'].push({ '@type': 'FAQPage', mainEntity: o.faq.map(f => ({
      '@type': 'Question', name: f[0],
      acceptedAnswer: { '@type': 'Answer', text: f[1] } })) });
  }
  return '<!DOCTYPE html>\n<html lang="hi">\n<head>\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src \'self\'; script-src \'self\' \'unsafe-inline\' https://www.googletagmanager.com https://challenges.cloudflare.com https://checkout.razorpay.com; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src \'self\' https://fonts.gstatic.com data:; img-src \'self\' data: blob: https:; connect-src \'self\' https://yenqyilddlxlohgyqqky.supabase.co wss://yenqyilddlxlohgyqqky.supabase.co https://*.google-analytics.com https://www.googletagmanager.com https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com https://checkout.razorpay.com; object-src \'none\'; base-uri \'self\'; form-action \'self\'; manifest-src \'self\'; worker-src \'self\' blob:; media-src \'self\' blob: data:\">\n<meta name=\"referrer\" content=\"strict-origin-when-cross-origin\">\n\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(o.title) + '</title>\n' +
    '<meta name="description" content="' + esc(o.desc) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:url" content="' + url + '">\n<meta property="og:type" content="website">\n' +
    '<meta property="og:title" content="' + esc(o.title) + '">\n' +
    '<meta property="og:description" content="' + esc(o.desc) + '">\n' +
    '<meta property="og:image" content="' + SITE + '/assets/og-image.png">\n' +
    '<meta property="og:image:type" content="image/png">\n' +
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n' +
    '<meta property="og:image:alt" content="PYQ Ghar — राजस्थान 23 भर्तियों की FREE test series, असली PYQ पेपर">\n' +
    '<meta property="og:site_name" content="PYQ Ghar">\n<meta property="og:locale" content="hi_IN">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="twitter:title" content="' + esc(o.title) + '">\n' +
    '<meta name="twitter:description" content="' + esc(o.desc) + '">\n' +
    '<meta name="twitter:image" content="' + SITE + '/assets/og-image.png">\n' +
    '<meta name="theme-color" content="#0b4f8a">\n' +
    '<link rel="icon" href="' + o.rel + 'favicon.svg" type="image/svg+xml" sizes="any">\n' +
    '<link rel="manifest" href="' + o.rel + 'manifest.webmanifest">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700;800&family=Poppins:wght@700;800&display=optional" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700;800&family=Poppins:wght@700;800&display=optional" rel="stylesheet"></noscript>\n' +
    '<style>/*v233 CLS reserve*/body{margin:0}header.site{min-height:142px;background:#073a66}footer.site{min-height:220px}@media(max-width:720px){header.site{min-height:89px}body{padding-bottom:64px}body.test-mode{padding-bottom:0}}#onboard:empty,#daily-hub:empty{min-height:180px}#morning-msg:empty,#today-path:empty,#personal-report:empty,#part-aaj:empty,#part-revision:empty{min-height:120px}#hero-stats{min-height:76px}</style>\n' +
    "<script>try{var _p=JSON.parse(localStorage.getItem('ssca_prefs_v1')||'{}');document.documentElement.setAttribute('data-theme',_p.themeChosen&&(_p.theme==='dark'||_p.theme==='sepia')?_p.theme:'light');document.documentElement.style.setProperty('--fs',[0.92,1,1.14,1.28].indexOf(_p.font)!==-1?_p.font:1);}catch(e){}</script>\n" +
    '<link rel="stylesheet" href="' + o.rel + 'assets/css/style.css?' + CSS_VER + '">\n' +
    '<script type="application/ld+json">' + JSON.stringify(jsonLd) + '</script>\n</head>\n<body>\n' +
    '<header class="site"><div class="wrap"><div class="header-in"><a class="logo" href="' + o.rel + '"><img class="logo-mark" src="' + o.rel + 'assets/logo-mark.svg" alt="PYQ Ghar — ' + TAGLINE + '" width="174" height="60"></a></div></div></header>\n' +
    '<main><div class="wrap">\n' +
    '<p class="sub" style="margin-top:0">' + o.crumbs.map((c, i) => i === o.crumbs.length - 1
      ? esc(c[0]) : '<a href="' + o.rel + (c[1] || '') + '">' + esc(c[0]) + '</a>').join(' › ') + '</p>\n' +
    o.body + '\n</div></main>\n' +
    '<footer class="site"><div class="wrap">' +
    '<p><b>' + TAGLINE + '</b></p>' +
    '<p class="disclaimer">यह एक स्वतंत्र अभ्यास website है। इसका RSSB / RPSC या राजस्थान सरकार से कोई संबंध नहीं है। परीक्षा pattern, syllabus और तिथियों की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें।</p>' +
    '<p><b>© Vishal Vaishnav • PYQ Ghar</b> • pyqghar.com • Telegram: <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">t.me/Pyqghar</a> — बिना अनुमति नकल करना या बेचना मना है।</p>' +
    '<p><a href="' + o.rel + 'about.html">PYQ Ghar के बारे में</a> • <a href="' + o.rel + 'privacy.html">गोपनीयता</a> • <a href="' + o.rel + 'legal.html">नियम व अस्वीकरण</a></p>' +
    '</div></footer>\n' +
    '<script src="' + o.rel + 'data/analytics-config.js" defer></script>\n' +
    '<script src="' + o.rel + 'assets/js/analytics.js" defer></script>\n</body>\n</html>\n';
}
function writePage(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  return Buffer.byteLength(html);
}

/* Subject page kin ke banege: topic test wale + bank me ≥20 prashn wale */
const subjectPageSet = new Set(TESTS.filter(t => t.type === 'topic' && t.subject).map(t => t.subject));
Object.entries(INDEX.bySubject || {}).forEach(([s, n]) => { if (n >= 20) subjectPageSet.add(s); });

const manifest = { generated: TODAY, counts: {}, paperPages: [], libraryPapers: [],
  subjectPages: [], caPages: [], hubs: [], notes: [] };
const sitemapNew = [];

/* ---------- 1. Paper page (sirf 23 bharti se jude) ---------- */
const pyqTests = TESTS.filter(t => t.type === 'pyq');
const bhartiPapers = pyqTests.filter(t => ORDER.includes(t.exam));
const libraryPapers = pyqTests.filter(t => !ORDER.includes(t.exam));
manifest.libraryPapers = libraryPapers.map(t => ({ id: t.id, title: t.title, exam: t.exam, qcount: (t.qids || []).length }));

function paperYear(t) {
  const m = String(t.title).match(/\b(19|20)\d{2}\b/) || String(t.id).match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : '';
}
function paperDist(t) {
  /* bank-index pyqByPaper: test ke prashno ka sabse aam pyqPaper key */
  const keyCount = {};
  (t.qids || []).forEach(id => { const q = BY_ID[id]; if (q && q.pyqPaper) keyCount[q.pyqPaper] = (keyCount[q.pyqPaper] || 0) + 1; });
  const keys = Object.keys(keyCount).sort((a, b) => keyCount[b] - keyCount[a]);
  if (keys.length && INDEX.pyqByPaper && INDEX.pyqByPaper[keys[0]]) {
    return { dist: INDEX.pyqByPaper[keys[0]], source: 'bank-index pyqByPaper:' + keys[0] };
  }
  const dist = {};
  (t.qids || []).forEach(id => { const q = BY_ID[id]; if (q && q.subject) dist[q.subject] = (dist[q.subject] || 0) + 1; });
  return { dist: dist, source: 'bank direct count (pyqByPaper key nahi mila)' };
}

const usedTitles = new Set(), usedSlugs = new Set();
const paperByExam = {}, paperDistMap = {};
bhartiPapers.forEach(t => { (paperByExam[t.exam] = paperByExam[t.exam] || []).push(t); });

bhartiPapers.forEach(t => {
  const seo = SEO[t.exam], year = paperYear(t);
  let slug = slugify(t.id.replace(/^pyq-/, ''));
  if (usedSlugs.has(slug)) slug = slug + '-' + slugify(t.exam);
  usedSlugs.add(slug);
  const paperLabel = (t.paper && !/^(लिखित पेपर|PYQ|पेपर)$/.test(t.paper)) ? t.paper : '';
  let title = seo[0] + (year ? ' ' + year : '') + ' Paper' +
    (paperLabel && !paperLabel.includes(year) ? ' ' + paperLabel : '') +
    ' — ' + seo[1] + ' PYQ उत्तर सहित FREE | PYQ Ghar';
  if (usedTitles.has(title)) {
    const tail = String(t.title).replace(/^[^—–-]*[—–-]\s*/, '').replace(/\s*PYQ.*$/, '').trim();
    title = seo[0] + (year ? ' ' + year : '') + ' Paper ' + (tail || slug) + ' — ' + seo[1] + ' PYQ उत्तर सहित FREE | PYQ Ghar';
  }
  if (usedTitles.has(title)) title = title.replace(' | PYQ Ghar', ' (' + slug + ') | PYQ Ghar');
  usedTitles.add(title);

  const qcount = (t.qids || []).length;
  const desc = desc155(seo[0] + (year ? ' ' + year : '') + ' purana paper jawab sahit — ' + qcount +
    ' prashn, vyakhya ke saath FREE mock test. Aadhe test bina login, baaki free login se.');
  const { dist, source } = paperDist(t);
  paperDistMap[t.id] = dist;
  const distRows = Object.entries(dist).sort((a, b) => b[1] - a[1]);
  const distTotal = distRows.reduce((s, r) => s + r[1], 0);
  const distHtml = distRows.length
    ? '<h2 class="sec">इस paper में विषय-वार प्रश्न</h2>\n<section class="panel"><ul class="note-points">' +
      distRows.map(([s, n]) => '<li>' + (subjectPageSet.has(s)
        ? '<a href="../subject/' + s + '.html">' + esc((SUBJECTS[s] || [s, s])[1]) + '</a>'
        : esc((SUBJECTS[s] || [s, s])[1])) + ' — ' + n + ' प्रश्न' +
        (distTotal ? ' (' + Math.round(n * 1000 / distTotal) / 10 + '%)' : '') + '</li>').join('') +
      '</ul></section>'
    : '';
  const samples = sampleQuestions(t.qids, 5);
  const related = (paperByExam[t.exam] || []).filter(x => x.id !== t.id).slice(0, 8);
  const relSlug = x => slugify(x.id.replace(/^pyq-/, ''));
  const body =
    '<h1 class="sec" style="margin-top:0">' + esc(t.title) + '</h1>\n' +
    '<p>यह <b>' + esc(VAC[t.exam].label) + '</b>' + (year ? ' (' + year + ')' : '') +
    ' का असली पिछला paper है। इस test में <b>' + qcount + ' प्रश्न</b> हैं' +
    (t.minutes ? ', समय <b>' + t.minutes + ' मिनट</b>' : '') +
    (t.negative ? ', गलत उत्तर पर <b>−' + t.negative + '</b> अंक' : '') +
    '। हर प्रश्न के साथ व्याख्या मिलेगी, ताकि गलती से सीखकर अगला paper बेहतर हो। ' + FREE_LINE + '</p>\n' +
    '<div class="btn-row" style="margin:16px 0">' +
    '<a class="btn" href="../test.html?id=' + encodeURIComponent(t.id) + '">पूरा test FREE दो</a>' +
    '<a class="btn ghost" href="../bharti/' + t.exam + '.html">' + esc(seo[1]) + ' की पूरी तैयारी</a>' +
    '<a class="btn ghost" href="../pyq.html">सभी PYQ paper</a></div>\n' +
    distHtml + '\n' +
    sampleHtml(samples, () => esc(VAC[t.exam].label) + (year ? ' • ' + year : '')) + '\n' +
    (related.length ? '<h2 class="sec">' + esc(seo[1]) + ' के बाकी PYQ paper</h2>\n<p>' +
      related.map(x => '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="' +
        relSlug(x) + '.html">' + esc(x.title) + '</a>').join(' ') + '</p>\n' : '') +
    '<h2 class="sec">आगे की तैयारी</h2>\n<p>' +
    ['cetgrad','patwar','vdo','jracct','police'].filter(e => e !== t.exam).map(e =>
      '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="../bharti/' + e + '.html">' +
      esc(SEO[e][0]) + ' PYQ</a>').join(' ') +
    ' <a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="../subject/index.html">विषय-वार topic test</a>' +
    ' <a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="../current-affairs/index.html">Current Affairs test</a></p>\n' +
    '<p class="sub">पूरी website पर <b>' + fmt(COUNTS.testsTotal) + ' test</b> और <b>' + fmt(COUNTS.total) +
    ' प्रश्न</b> (' + fmt(COUNTS.pyqTotal) + ' असली PYQ + ' + fmt(COUNTS.caTotal) + ' Current Affairs) हैं।</p>';
  const relPath = 'paper/' + slug + '.html';
  const bytes = writePage(relPath, pageShell({
    path: relPath, rel: '../', title: title, desc: desc, body: body,
    crumbs: [['Home', ''], ['भर्ती-वार तैयारी', 'vacancy.html'], [VAC[t.exam].label, 'bharti/' + t.exam + '.html'], [t.title, '']]
  }));
  sitemapNew.push(relPath);
  manifest.paperPages.push({ testId: t.id, exam: t.exam, year: year, path: relPath, title: title,
    qcount: qcount, samples: samples.length, distSource: source, bytes: bytes });
});

/* Paper hub */
{
  const HOT = ['cetgrad','patwar','vdo','jracct','police'];
  const groups = [...HOT, ...ORDER.filter(e => !HOT.includes(e))].filter(e => paperByExam[e]).map(e =>
    /* v257: paper list band box me — scroll kam, link HTML me (SEO barkarar) */
    '<details class="panel paper-group" style="margin-top:14px"><summary><b>' + esc(VAC[e].label) +
    '</b> — ' + paperByExam[e].length + ' paper <span class="paper-hint">· खोलकर paper चुनो</span></summary>' +
    '<p class="sub" style="margin:10px 0"><a href="../bharti/' + e + '.html">' + esc(VAC[e].label) +
    ' — भर्ती page खोलो</a></p><ul class="note-points">' +
    paperByExam[e].map(t => '<li><a href="' + slugify(t.id.replace(/^pyq-/, '')) + '.html">' + esc(t.title) +
      '</a> (' + (t.qids || []).length + ' प्रश्न)</li>').join('') + '</ul></details>').join('\n');
  const title = 'Rajasthan PYQ Paper Jawab Sahit — पुराने paper FREE test | PYQ Ghar';
  const desc = desc155('Rajasthan ke ' + bhartiPapers.length + ' purane PYQ paper jawab sahit — CET, Patwar, VDO, Police, Junior Accountant samet 23 bharti, FREE mock test.');
  const body = '<h1 class="sec" style="margin-top:0">असली PYQ paper — भर्ती-वार</h1>\n' +
    '<p>यहाँ 23 भर्तियों के <b>' + bhartiPapers.length + ' असली पिछले paper</b> हैं। अपना paper चुनो, ' +
    'पूरे test की तरह दो, और हर गलती की व्याख्या पढ़ो। ' + FREE_LINE + '</p>\n' + groups;
  const bytes = writePage('paper/index.html', pageShell({ path: 'paper/index.html', rel: '../', title, desc, body,
    crumbs: [['Home', ''], ['PYQ paper', '']] }));
  sitemapNew.push('paper/index.html');
  manifest.hubs.push({ path: 'paper/index.html', bytes });
}

/* ---------- 2. Subject page ---------- */
const topicTests = TESTS.filter(t => t.type === 'topic');
const bySubject = {};
topicTests.forEach(t => { if (t.subject) (bySubject[t.subject] = bySubject[t.subject] || []).push(t); });
/* Jin bade subject ke topic test nahi hain (DSA/SAD/Rajasthan GK) unke bhi
   page bante hain (subjectPageSet upar bana hai), warna paper page ke
   vishay-link toot-te hain. */
const subjectList = [...subjectPageSet].sort();
subjectList.forEach(subj => {
  const [roman, hindi] = SUBJECTS[subj] || [subj, subj];
  const tests = (bySubject[subj] || []).slice().sort((a, b) => (b.qids || []).length - (a.qids || []).length);
  const qTotal = (INDEX.bySubject && INDEX.bySubject[subj]) || 0;
  const relPapers = bhartiPapers.filter(t => (paperDistMap[t.id] || {})[subj])
    .sort((a, b) => paperDistMap[b.id][subj] - paperDistMap[a.id][subj]).slice(0, 10);
  const exams = [...new Set([...tests.map(t => t.exam), ...relPapers.map(t => t.exam)]
    .filter(e => ORDER.includes(e)))];
  /* v382: title/meta me asal ginati (subject + kul bank), FAQ niche dikhai ke saath */
  const uniqueTopicQ = new Set();
  tests.forEach(x => (x.qids || []).forEach(id => uniqueTopicQ.add(id)));
  const title = roman + ' PYQ Test — ' + (tests.length
    ? tests.length + ' topic test, ' + fmt(qTotal) + ' प्रश्न'
    : fmt(qTotal) + ' PYQ प्रश्न') + ' FREE | PYQ Ghar';
  const desc = desc155(roman + ' PYQ test — ' + hindi + (tests.length ? ' ke ' + tests.length + ' topic test, ' : ' ke ') +
    fmt(qTotal) + ' purane paper ke prashn vyakhya sahit. Kul bank ' + fmt(COUNTS.total) + ' prashn, sab FREE.');
  const faq = [
    [hindi + ' ke kitne test aur prashn hain?',
     tests.length
       ? hindi + ' ke ' + tests.length + ' topic test hain, jinme ' + fmt(uniqueTopicQ.size) +
         ' alag prashn hain. Poore prashn bank me is vishay ke kul ' + fmt(qTotal) + ' prashn hain' +
         (qTotal > uniqueTopicQ.size ? ' — baaki prashn PYQ paper aur mock test me aate hain.' : '.')
       : 'Poore prashn bank me ' + hindi + ' ke kul ' + fmt(qTotal) +
         ' asal PYQ prashn hain. Is vishay ka alag topic test abhi nahi hai; prashn PYQ paper aur mock test me aate hain.'],
    ['Kya ye test FREE hain?',
     'Haan, sab kuch FREE hai — aadhe test bina login, baaki free login se. Koi paisa nahi liya jata.'],
    ['PYQ Ghar par kul kitne prashn hain?',
     'PYQ Ghar ke prashn bank me kul ' + fmt(COUNTS.total) + ' prashn hain — ' + fmt(COUNTS.pyqTotal) +
     ' asal PYQ aur ' + fmt(COUNTS.caTotal) + ' Current Affairs, kul ' + fmt(COUNTS.testsTotal) + ' test ke saath.']
  ];
  const body =
    '<h1 class="sec" style="margin-top:0">' + esc(hindi) + (tests.length ? ' — topic test' : ' — PYQ प्रश्न') + '</h1>\n' +
    '<p>' + (tests.length
      ? 'इस विषय के <b>' + tests.length + ' topic test</b> हैं और प्रश्न bank में इस विषय के <b>' + fmt(qTotal) +
        ' प्रश्न</b> हैं। topic test असली PYQ प्रश्नों से बने हैं — पहले topic पक्का करो, फिर full mock और paper दो। '
      : 'प्रश्न bank में इस विषय के <b>' + fmt(qTotal) + ' असली PYQ प्रश्न</b> हैं। इस विषय का अलग topic test ' +
        'अभी नहीं है — नीचे के paper में यह विषय सबसे अधिक आया है, वहीं से अभ्यास करो। ') + FREE_LINE + '</p>\n' +
    '<div class="btn-row" style="margin:16px 0"><a class="btn" href="../tests.html">सभी test देखो</a>' +
    '<a class="btn ghost" href="../paper/index.html">PYQ paper</a></div>\n' +
    (tests.length ? '<h2 class="sec">' + esc(hindi) + ' के topic test</h2>\n<section class="panel"><ul class="note-points">' +
      tests.map(t => '<li><a href="../test.html?id=' + encodeURIComponent(t.id) + '">' + esc(t.title) + '</a> (' +
        (t.qids || []).length + ' प्रश्न' + (ORDER.includes(t.exam) ? ' • ' + esc(SEO[t.exam][1]) : '') + ')</li>').join('') +
      '</ul></section>\n' : '') +
    (relPapers.length ? '<h2 class="sec">जिन paper में यह विषय आया</h2>\n<section class="panel"><ul class="note-points">' +
      relPapers.map(t => '<li><a href="../paper/' + slugify(t.id.replace(/^pyq-/, '')) + '.html">' + esc(t.title) +
        '</a> — इस विषय के ' + paperDistMap[t.id][subj] + ' प्रश्न</li>').join('') + '</ul></section>\n' : '') +
    (exams.length ? '<h2 class="sec">यह विषय किन भर्तियों में आता है</h2>\n<p>' +
      exams.map(e => '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="../bharti/' +
        e + '.html">' + esc(VAC[e].label) + '</a>').join(' ') + '</p>\n' : '') +
    '<h2 class="sec">आम सवाल (FAQ)</h2>\n<section class="panel">' +
    faq.map(f => '<h3>' + esc(f[0]) + '</h3><p>' + esc(f[1]) + '</p>').join('') + '</section>\n' +
    '<h2 class="sec">बाकी विषय</h2>\n<p>' +
    subjectList.filter(s => s !== subj).map(s =>
      '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="' + s + '.html">' +
      esc((SUBJECTS[s] || [s, s])[1]) + '</a>').join(' ') + '</p>';
  const relPath = 'subject/' + subj + '.html';
  const bytes = writePage(relPath, pageShell({ path: relPath, rel: '../', title, desc, body, faq,
    crumbs: [['Home', ''], ['विषय-वार test', 'subject/index.html'], [hindi, '']] }));
  sitemapNew.push(relPath);
  manifest.subjectPages.push({ subject: subj, path: relPath, title, topicTests: tests.length, bankQuestions: qTotal, bytes });
});
{
  const title = 'Rajasthan Subject-wise PYQ Test — विषय-वार topic test FREE | PYQ Ghar';
  const desc = desc155(subjectList.length + ' विषयों के ' + topicTests.length +
    ' topic test — असली PYQ से अभ्यास, व्याख्या के साथ। ' + FREE_LINE);
  const body = '<h1 class="sec" style="margin-top:0">विषय-वार topic test</h1>\n' +
    '<p>कमज़ोर विषय चुनो और उसी के topic test से शुरुआत करो। ' + FREE_LINE + '</p>\n' +
    '<section class="panel"><ul class="note-points">' +
    subjectList.map(s => '<li><a href="' + s + '.html">' + esc((SUBJECTS[s] || [s, s])[1]) +
      '</a> — ' + (bySubject[s] || []).length + ' topic test, bank में ' + fmt((INDEX.bySubject || {})[s] || 0) + ' प्रश्न</li>').join('') +
    '</ul></section>';
  const bytes = writePage('subject/index.html', pageShell({ path: 'subject/index.html', rel: '../', title, desc, body,
    crumbs: [['Home', ''], ['विषय-वार test', '']] }));
  sitemapNew.push('subject/index.html');
  manifest.hubs.push({ path: 'subject/index.html', bytes });
}

/* ---------- 3. Current Affairs month page ---------- */
const caQs = window.QUESTIONS_CURRENT || [];
const caByMonth = {};
caQs.forEach(q => { if (q.caMonth) (caByMonth[q.caMonth] = caByMonth[q.caMonth] || []).push(q); });
const months = Object.keys(caByMonth).sort().reverse(); /* taaza pehle */
const [todayY, todayM] = TODAY.split('-').map(Number);
months.forEach((m, idx) => {
  const [y, mo] = m.split('-').map(Number);
  const qs = caByMonth[m];
  const raj = qs.filter(q => q.caRegion === 'rajasthan').length;
  const ind = qs.filter(q => q.caRegion === 'india').length;
  const cats = {};
  qs.forEach(q => { const c = String(q.subtopic || '').split('•')[0].trim(); if (c) cats[c] = (cats[c] || 0) + 1; });
  const catRows = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const ageMonths = (todayY - y) * 12 + (todayM - mo);
  const testId = 'ca-' + m;
  const hasTest = TESTS.some(t => t.id === testId);
  const title = 'Rajasthan Current Affairs ' + MONTH_EN[mo - 1] + ' ' + y + ' — ' + MONTH_HI[mo - 1] + ' करेंट अफेयर्स FREE Test | PYQ Ghar';
  const desc = desc155(MONTH_HI[mo - 1] + ' ' + y + ' के ' + qs.length + ' Current Affairs प्रश्न (राजस्थान ' + raj +
    ', भारत ' + ind + '), व्याख्या के साथ FREE test। ' + FREE_LINE);
  const samples = sampleQuestions(qs.map(q => q.id), 5);
  const newer = months[idx - 1], older = months[idx + 1];
  const body =
    '<h1 class="sec" style="margin-top:0">' + MONTH_HI[mo - 1] + ' ' + y + ' Current Affairs</h1>\n' +
    '<p>इस महीने के <b>' + qs.length + ' प्रश्न</b> हैं — राजस्थान के <b>' + raj + '</b> और भारत के <b>' + ind +
    '</b>। योजनाएँ, budget और ताज़ा सरकारी आँकड़ों पर ज़ोर है; विश्व Current Affairs यहाँ नहीं है। ' + FREE_LINE + '</p>\n' +
    (ageMonths > 8 ? '<p><b>सीमा:</b> यह महीना ' + ageMonths + ' महीने पुराना है। परीक्षा के लिए सबसे ताज़ा महीनों को पहले पढ़ो; पुराना महीना सिर्फ़ दोहराव के लिए रखो।</p>\n' : '') +
    '<div class="btn-row" style="margin:16px 0">' +
    (hasTest ? '<a class="btn" href="../test.html?id=' + testId + '">इस महीने का test FREE दो</a>' : '') +
    '<a class="btn ghost" href="../current-affairs.html">Current Affairs का पूरा page</a></div>\n' +
    (catRows.length ? '<h2 class="sec">इस महीने के मुख्य विषय</h2>\n<section class="panel"><ul class="note-points">' +
      catRows.map(([c, n]) => '<li>' + esc(c) + ' — ' + n + ' प्रश्न</li>').join('') + '</ul></section>\n' : '') +
    sampleHtml(samples, q => 'Current Affairs • ' + MONTH_HI[mo - 1] + ' ' + y +
      (q.caRegion === 'rajasthan' ? ' • राजस्थान' : ' • भारत')) + '\n' +
    '<div class="btn-row" style="margin:16px 0">' +
    (newer ? '<a class="btn ghost" href="' + newer + '.html">अगला महीना</a>' : '') +
    (older ? '<a class="btn ghost" href="' + older + '.html">पिछला महीना</a>' : '') +
    '<a class="btn ghost" href="index.html">सभी महीने</a></div>';
  const relPath = 'current-affairs/' + m + '.html';
  const bytes = writePage(relPath, pageShell({ path: relPath, rel: '../', title, desc, body,
    crumbs: [['Home', ''], ['Current Affairs', 'current-affairs/index.html'], [MONTH_HI[mo - 1] + ' ' + y, '']] }));
  sitemapNew.push(relPath);
  manifest.caPages.push({ month: m, path: relPath, title, questions: qs.length, rajasthan: raj, india: ind, ageMonths, bytes });
});
{
  const title = 'Rajasthan Current Affairs Month-wise FREE Test — महीने-वार करेंट अफेयर्स | PYQ Ghar';
  const desc = desc155('राजस्थान + भारत Current Affairs, महीने-वार test और व्याख्या के साथ। कुल ' +
    fmt(COUNTS.caTotal) + ' प्रश्न। ' + FREE_LINE);
  const body = '<h1 class="sec" style="margin-top:0">Current Affairs — महीने-वार</h1>\n' +
    '<p>सबसे ताज़ा महीना पहले है। राजस्थान और भारत के प्रश्न हैं, विश्व Current Affairs नहीं। ' + FREE_LINE + '</p>\n' +
    '<section class="panel"><ul class="note-points">' +
    months.map(m => { const [y, mo] = m.split('-').map(Number);
      return '<li><a href="' + m + '.html">' + MONTH_HI[mo - 1] + ' ' + y + '</a> — ' + caByMonth[m].length + ' प्रश्न</li>'; }).join('') +
    '</ul></section>\n<div class="btn-row" style="margin:16px 0">' +
    '<a class="btn" href="../current-affairs.html">Current Affairs का पूरा page</a></div>';
  const bytes = writePage('current-affairs/index.html', pageShell({ path: 'current-affairs/index.html', rel: '../', title, desc, body,
    crumbs: [['Home', ''], ['Current Affairs', '']] }));
  sitemapNew.push('current-affairs/index.html');
  manifest.hubs.push({ path: 'current-affairs/index.html', bytes });
}

/* ---------- 4. About page ---------- */
{
  const title = 'About PYQ Ghar — Vishal Vaishnav | PYQ Ghar';
  const desc = desc155('PYQ Ghar क्या है, किसने बनाया और सब FREE कैसे है — ' + fmt(COUNTS.total) +
    ' प्रश्न, ' + fmt(COUNTS.testsTotal) + ' test, 23 भर्तियाँ। संपर्क: Telegram t.me/Pyqghar');
  const body =
    '<h1 class="sec" style="margin-top:0">PYQ Ghar के बारे में</h1>\n' +
    '<p><b>' + TAGLINE + '</b></p>\n' +
    '<p>PYQ Ghar राजस्थान की सरकारी भर्तियों की तैयारी के लिए बनी एक स्वतंत्र अभ्यास website है। ' +
    'इसे <b>Vishal Vaishnav</b> ने बनाया है — सोच यही है कि छात्र को असली पिछले paper (PYQ) से अभ्यास मिले, ' +
    'हर गलती की साफ़ व्याख्या मिले, और तैयारी बिना पैसे की चिंता के हो।</p>\n' +
    '<section class="panel"><h3>यहाँ क्या मिलता है</h3><ul class="note-points">' +
    '<li><b>' + fmt(COUNTS.total) + ' प्रश्न</b> — ' + fmt(COUNTS.pyqTotal) + ' असली PYQ + ' + fmt(COUNTS.caTotal) + ' Current Affairs</li>' +
    '<li><b>' + fmt(COUNTS.testsTotal) + ' test</b> — PYQ paper, topic test और full mock</li>' +
    '<li><b>23 भर्तियाँ</b>, हर भर्ती अपने syllabus और अपने स्तर पर — स्तर आपस में नहीं मिलाया जाता</li>' +
    '<li>हर प्रश्न के साथ व्याख्या, ताकि सही उत्तर के साथ वजह भी समझ आए</li>' +
    '<li>राजस्थान + भारत Current Affairs, महीने-वार; विश्व Current Affairs नहीं</li></ul></section>\n' +
    '<section class="panel" style="margin-top:14px"><h3>सब FREE — सच यही है</h3>' +
    '<p>' + FREE_LINE + ' PYQ पढ़ना और test देना — किसी के लिए पैसा नहीं माँगा जाता। ' +
    'login सिर्फ़ इसलिए है ताकि आपकी प्रगति, गलती-notebook और report आपके खाते में सुरक्षित रहे।</p></section>\n' +
    '<section class="panel" style="margin-top:14px"><h3>संपर्क और गलती बताना</h3>' +
    '<p>कोई प्रश्न, उत्तर या व्याख्या गलत लगे, या website में कोई दिक्कत आए, तो बताओ — सुधार ही इस website की पहचान है।</p>' +
    '<ul class="note-points">' +
    '<li>Telegram: <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">t.me/Pyqghar</a></li>' +
    '<li>Email: pyqghar [at] gmail.com</li>' +
    '<li>YouTube: <a href="https://youtube.com/@pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
    '<li>Instagram: <a href="https://www.instagram.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
    '<li>Facebook: <a href="https://facebook.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
    '<li>X: <a href="https://x.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li></ul>' +
    '<p><a href="https://docs.google.com/forms/d/e/1FAIpQLSfm-MNonFCOEcWi-eQjthQLHrUyJzV_T69Adtcqwf0JX-Cw5Q/viewform" target="_blank" rel="noopener noreferrer"><b>Galti Report / Feedback form भरो</b></a> — नाम या mobile देना ज़रूरी नहीं है।</p>' +
    '<p>गलती बताते समय भर्ती का नाम, paper का साल और प्रश्न लिखकर भेजो, ताकि जाँच जल्दी हो सके।</p></section>\n' +
    '<div class="btn-row" style="margin:16px 0">' +
    '<a class="btn" href="vacancy.html">अपनी भर्ती चुनो</a>' +
    '<a class="btn ghost" href="paper/index.html">PYQ paper</a>' +
    '<a class="btn ghost" href="tests.html">सभी test</a></div>\n' +
    '<p class="sub">यह website RSSB / RPSC या राजस्थान सरकार से जुड़ी नहीं है। परीक्षा की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें।</p>';
  const bytes = writePage('about.html', pageShell({ path: 'about.html', rel: '', title, desc, body,
    crumbs: [['Home', ''], ['PYQ Ghar के बारे में', '']] }));
  sitemapNew.push('about.html');
  manifest.about = { path: 'about.html', title, bytes };
}

/* ---------- 5. Sitemap ---------- */
{
  const smPath = path.join(ROOT, 'sitemap.xml');
  const old = fs.existsSync(smPath) ? fs.readFileSync(smPath, 'utf8') : '';
  const oldUrls = [...old.matchAll(/<loc>https:\/\/pyqghar\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
  /* v301: private/merged page sitemap me nahi (robots me bhi disallow) */
  const PRIVATE = ['404.html','login.html','profile.html','progress.html','test.html',
    'diagnostic/index.html','subject/maths.html'];
  const kept = oldUrls.filter(u => !PRIVATE.includes(u));
  const all = [...new Set([...kept, ...sitemapNew])].filter(u => !PRIVATE.includes(u) && !(/^current-affairs\/\d{4}-\d{2}\.html$/.test(u) && !sitemapNew.includes(u)));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    all.map(u => { const HOTB = ['bharti/cetgrad.html','bharti/patwar.html','bharti/vdo.html','bharti/jracct.html','bharti/police.html'];
      const pr = u === '' ? '1.0' : HOTB.includes(u) ? '0.9' : /^(paper|subject|current-affairs|bharti)\//.test(u) ? '0.8' : '0.6';
      const cf = u === '' || u.startsWith('current-affairs') ? 'daily' : 'weekly';
      return '  <url><loc>' + SITE + '/' + u + '</loc><lastmod>' + TODAY + '</lastmod><changefreq>' + cf + '</changefreq><priority>' + pr + '</priority></url>'; }).join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(smPath, xml);
  manifest.sitemap = { before: oldUrls.length, after: all.length, removed: oldUrls.filter(u => !all.includes(u)) };
}

manifest.counts = {
  pyqTestsTotal: pyqTests.length, paperPages: manifest.paperPages.length,
  libraryPapers: libraryPapers.length, subjectPages: manifest.subjectPages.length,
  caPages: manifest.caPages.length, hubs: manifest.hubs.length,
  newPagesTotal: sitemapNew.length, bankLoaded: BANK.length,
  siteCounts: { total: COUNTS.total, pyqTotal: COUNTS.pyqTotal, caTotal: COUNTS.caTotal, testsTotal: COUNTS.testsTotal },
  testsInData: TESTS.length
};
fs.writeFileSync(path.join(ROOT, 'tools/seo-pages-manifest.json'), JSON.stringify(manifest, null, 1));
console.log(JSON.stringify(manifest.counts, null, 1));
console.log('sitemap', JSON.stringify(manifest.sitemap));
console.log('dist sources:', [...new Set(manifest.paperPages.map(p => p.distSource.split(':')[0]))].join(', '),
  '| fallback:', manifest.paperPages.filter(p => p.distSource.startsWith('bank direct')).length);
console.log('samples<5:', manifest.paperPages.filter(p => p.samples < 5).map(p => p.testId + ':' + p.samples).join(', ') || 'none');
