/* Phase-4 jaanch (v301, 29 Dec 2026): point 16-19.
   Chalao: node tools/test-phase4.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name); }
}
const list = (dir) => fs.readdirSync(path.join(root, dir))
  .filter(f => f.endsWith('.html')).map(f => dir + '/' + f);

/* 16) Paper/CA SEO page: jawab toggle ke peeche, khula nahi */
const seoPages = [...list('paper'), ...list('current-affairs')];
let toggles = 0, openAns = 0, openExpl = 0, togglePages = 0;
seoPages.forEach(p => {
  const s = read(p);
  const t = (s.match(/<details class="ans-reveal"><summary>उत्तर देखें \/ Reveal Answer<\/summary>/g) || []).length;
  toggles += t; if (t) togglePages++;
  openAns += (s.match(/— सही उत्तर<\/li>/g) || []).length;
  /* vyakhya sirf details ke andar ho */
  const outside = s.replace(/<details class="ans-reveal">[\s\S]*?<\/details>/g, '');
  openExpl += (outside.match(/<p><b>व्याख्या:<\/b>/g) || []).length;
});
ok(toggles === 900 && togglePages === 180,
  '16: toggle ' + toggles + ' prashn / ' + togglePages + ' page (172 paper + 8 CA mahina page)');
ok(openAns === 0 && openExpl === 0,
  '16: khula sahi-uttar option 0, toggle ke bahar vyakhya 0');
const css = read('assets/css/style.css');
ok(css.includes('.ans-reveal summary{min-height:48px'),
  '16: toggle summary 48px touch target');

/* 17) Sitemap data se + robots private disallow */
const allHtml = [...fs.readdirSync(root).filter(f => f.endsWith('.html')),
  ...list('bharti'), ...list('paper'), ...list('subject'),
  ...list('current-affairs'), ...list('diagnostic')];
const sm = read('sitemap.xml');
const smUrls = [...sm.matchAll(/<loc>https:\/\/pyqghar\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
const PRIVATE = ['404.html', 'login.html', 'profile.html', 'progress.html',
  'test.html', 'diagnostic/index.html', 'subject/maths.html'];
ok(allHtml.length === 261, '17: kul HTML file data se ' + allHtml.length + ' (prompt 261)');
ok(smUrls.length === 254 && smUrls.length === allHtml.length - PRIVATE.length,
  '17: sitemap ' + smUrls.length + ' URL = 261 - 7 private/merged');
ok(PRIVATE.every(p => !smUrls.includes(p)), '17: private/merged page sitemap me 0');
ok(new Set(smUrls).size === smUrls.length, '17: sitemap duplicate URL 0');
ok(smUrls.every(u => u === '' || fs.existsSync(path.join(root, u))),
  '17: sitemap ki har file maujood');
const lastmods = [...sm.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map(m => m[1]);
ok(lastmods.length === smUrls.length &&
   lastmods.every(d => d === '2026-12-27' || d === '2026-12-29') &&
   lastmods.filter(d => d === '2026-12-29').length === 183,
  '17: asli lastmod — badle 183 page 2026-12-29, baaki 2026-12-27, bhavishya 0');
const robots = read('robots.txt');
ok(['/login.html', '/progress.html', '/profile.html', '/test.html', '/diagnostic/', '/tools/']
     .every(p => robots.includes('Disallow: ' + p)) &&
   robots.includes('Sitemap: https://pyqghar.com/sitemap.xml'),
  '17: robots login/progress/private disallow + sitemap line');

/* 18) Subject consolidation + notes duplicate/spacing */
const subjIdx = read('subject/index.html');
ok((subjIdx.match(/subject-group/g) || []).length === 4 &&
   subjIdx.includes('Computer — सभी topic एक जगह'),
  '18: subject/index 4 samooh, Computer ke topic ek box me');
const compBlock = subjIdx.split('Computer — सभी topic एक जगह')[1].split('</section>')[0];
ok(['fundamentals', 'office', 'programming', 'dsa', 'os', 'networks',
    'security', 'dbms', 'sad', 'web'].every(s => compBlock.includes('href="' + s + '.html"')),
  '18: Computer box me 10/10 topic');
ok(!subjIdx.includes('href="maths.html"') &&
   subjIdx.includes('numeracy.html">गणित एवं DI</a> — 41 topic test, bank में 1,457 प्रश्न'),
  '18: maths alag entry nahi, numeracy kul 41 test / 1,457 prashn (40+1, 1450+7)');
const numeracy = read('subject/numeracy.html');
ok(numeracy.includes('topic-pyq-maths-1') && numeracy.includes('<b>41 topic test</b>') &&
   numeracy.includes('<b>1,457 प्रश्न</b>'),
  '18: numeracy page par maths wala test bhi, ginati kul wali');
ok(read('subject/maths.html').includes('गणित अब गणित एवं DI के साथ एक ही विषय है'),
  '18: purana maths link toota nahi, merge note + rasta hai');
const common = read('assets/js/common.js');
ok(common.includes("window.SITE_VER = 'v301'"), '18/19: SITE_VER v301');
ok((common.match(/label: 'गणित एवं DI'/g) || []).length === 2 &&
   common.includes('maths:') && common.includes('numeracy:'),
  '18: maths+numeracy ek hi naam, dono key surakshit (test/bank nahi toota)');
const notesJs = read('assets/js/notes8020.js');
ok(notesJs.includes('function cleanPoints') && notesJs.includes('seen[t]') &&
   notesJs.includes("['numeracy','गणित एवं DI'"),
  '18: notes render me duplicate bullet guard + spacing saaf + naam ek');
/* asal notes data: duplicate bullet ginati */
const win = {};
new Function('window', read('data/notes.js'))(win);
new Function('window', read('data/notes-india.js'))(win);
let pts = 0, dup = 0;
[win.NOTES, win.NOTES_INDIA].forEach(obj => {
  Object.values(obj).forEach(v => {
    const seen = new Set();
    (v.sections || []).forEach(sec => (sec.points || []).forEach(p => {
      pts++; const n = p.trim().replace(/\s+/g, ' ');
      if (seen.has(n)) dup++; seen.add(n);
    }));
  });
});
ok(dup === 0, '18: notes data me duplicate bullet 0/' + pts + ' point (data se gina)');
ok(!read('data/notes.js').includes('(A,E,I,O,U)'),
  '18: Hindi spacing typo (A,E,I,O,U) theek');

/* 19) 4G performance: critical CSS inline, poori CSS async, hero halka */
const index = read('index.html');
ok(index.includes('/*v301 critical CSS') && index.includes('.first-screen{') &&
   index.includes('.fs-stat{'),
  '19: homepage critical CSS inline (pehli screen)');
ok(index.includes('<link rel="preload" as="style" href="assets/css/style.css?v=301"') &&
   index.includes('<noscript><link rel="stylesheet" href="assets/css/style.css?v=301">') &&
   !index.includes('<link rel="stylesheet" href="assets/css/style.css?v=300">'),
  '19: poori style.css (87KB) render-blocking nahi, async + noscript fallback');
ok(!index.includes('favicon.ppm'),
  '19: 105KB favicon.ppm link hata (browser use hi nahi karta tha)');
ok((index.match(/<h1/g) || []).length === 1 &&
   index.includes('data-count="testsTotal">750<') &&
   index.includes('id="guest-bharti"'),
  '19: working feature surakshit — H1/ginati/bharti chunav waise hi');
const sw = read('sw.js');
ok(sw.includes("var CACHE = 'ssca-test-series-v302'") &&
   sw.includes("'assets/css/style.css?v=301'") &&
   sw.includes("'assets/js/common.js?v=301'"),
  '19: sw cache v302, badli asset ke version precache me taaza');

console.log('\nPhase-4 test: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
