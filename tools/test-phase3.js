/* Phase-3 jaanch (v300, 29 Dec 2026): point 9-15.
   Chalao: node tools/test-phase3.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name); }
}

/* 9) Touch target 48px + zero horizontal scroll */
const css = read('assets/css/style.css');
const cssTail = css.slice(css.lastIndexOf('v300 Phase-3'));
ok(/\.pal,\.pref-btn,\.chip\{min-height:48px\}/.test(cssTail), '9: .pal/.pref-btn/.chip min-height 48px (antim block)');
ok(cssTail.includes('.pal{min-width:48px}'), '9: .pal min-width 48px');
ok(/html,body\{overflow-x:clip/.test(cssTail), '9: html,body overflow-x clip (page side-scroll band)');

/* 10) Homepage pehli screen */
const index = read('index.html');
ok((index.match(/<h1/g) || []).length === 1, '10: homepage par ek hi H1');
const fsAt = index.indexOf('first-screen'), resumeAt = index.indexOf('id="resume-card"'),
  boxAt = index.indexOf('आप क्या करना चाहते हैं');
ok(fsAt > 0 && fsAt < resumeAt && fsAt < boxAt, '10: H1 strip resume/4-box se pehle');
ok(index.includes('<b>23</b><span>भर्तियाँ</span>') &&
   index.includes('data-count="testsTotal">750<') &&
   index.includes('data-count="total">20,300<'), '10: 23 bharti / 750 test / 20,300 prashn pehli screen par');
const counts = JSON.parse(read('data/site-counts.js').match(/= (\{.*\});/)[1]);
ok(counts.testsTotal === 750 && counts.total === 20300, '10: ginati site-counts se mel (750/20300)');

/* 11) Guest bharti selector + choice save */
ok(index.includes('id="guest-bharti"'), '11: guest bharti selector pehli screen par');
const organise = read('assets/js/organise.js');
ok(organise.includes("localStorage.setItem('ssca_my_exam_v1', JSON.stringify(v))") &&
   organise.includes('ssca_coach_profile_v1') &&
   organise.includes("location.href = 'vacancy.html?exam='"), '11: chunav save + coach sync + bharti hub');

/* 12) Search synonyms + back sync */
const testsJs = read('assets/js/tests.js');
const block = testsJs.match(/\/\* PHASE3-SEARCH-START[\s\S]*?\/\* PHASE3-SEARCH-END \*\//)[0];
const searchMatch = new Function(block + '; return searchMatch;')();
const geoHay = 'राजस्थान भूगोल topic test rajasthan-gk';
ok(searchMatch(geoHay, 'भूगोल') && searchMatch(geoHay, 'geography') && searchMatch(geoHay, 'bhugol'),
  '12: भूगोल/geography/bhugol teeno ek hi test');
ok(searchMatch('पुलिस कांस्टेबल full mock police', 'police mock') &&
   !searchMatch('पुलिस कांस्टेबल topic test police', 'police mock'),
  '12: police mock = dono shabd zaroori');
ok(searchMatch('पटवार पेपर patwar pyq', 'patwar paper') && searchMatch('इतिहास history', 'itihas'),
  '12: patwar paper / itihas paryaay');
ok(!searchMatch('education pedagogy शिक्षा', 'ca'), '12: ca chhota shabd har jagah nahi ghusta');
ok(testsJs.includes("history.pushState({ pyqTests: 1 }") &&
   testsJs.includes("window.addEventListener('popstate'") &&
   testsJs.includes('syncUrl(false)'), '12: back sync (pushState + popstate + pehli haalat)');

/* 13) English toggle / mishran / CA Hindi / theory jawab */
const common = read('assets/js/common.js');
ok(common.includes("window.SITE_VER = 'v301'"), '13: SITE_VER v301 (Phase-4 me badha)');
ok(!common.includes('pref-lang') && common.includes("prefs.lang = 'hi'"),
  '13: aadha English screen toggle hataya, screen Hindi');
const attempt = read('assets/js/attempt.js');
ok(attempt.includes("var isCaTest = test.subject === 'current'") &&
   attempt.includes("var qlang = isCaTest ? 'hi'"), '13: CA default Hindi');
ok(attempt.includes('langNoteHtml') && attempt.includes('English अनुवाद उपलब्ध नहीं') &&
   attempt.includes('हिंदी अनुवाद उपलब्ध नहीं'), '13: anuvaad na mile to saaf note (mishran chhupa nahi)');
const caPage = read('assets/js/ca-page.js');
const theoryText = new Function(
  caPage.match(/function theoryText\(t\)\{[\s\S]*?\n\}/)[0] + '; return theoryText;')();
const windowStub = {};
new Function('window', read('data/ca-theory.js'))(windowStub);
const pts = windowStub.CA_THEORY || [];
const leaked = pts.filter((p) => /सही उत्तर|अन्य विकल्प|बाकी विकल्प/.test(theoryText(p.t)));
ok(pts.length > 0 && leaked.length === 0,
  '13: theory me jawab-label 0/' + pts.length + ' (tathya bacha hai)');

/* 14) Back warning modal + timer auto-submit */
const testHtml = read('test.html');
ok(testHtml.includes('id="back-bg"') && testHtml.includes('id="back-stay"') &&
   testHtml.includes('id="back-leave"'), '14: back warning modal test.html me');
ok(attempt.includes('armBackGuard()') && attempt.includes("window.addEventListener('popstate'") &&
   attempt.includes('test छोड़कर') === false && attempt.includes('back-text'),
  '14: back par modal + guard dobara');
ok(attempt.includes('timerInt = setInterval(tick, 1000)') &&
   attempt.includes('remain <= 0 && !finished) finish(true)') &&
   attempt.includes('समय समाप्त — test जमा हो गया'),
  '14: timer 1s tick, samay khatm = auto-submit + sandesh');

/* 15) OTP/login UX */
const loginHtml = read('login.html'), loginPage = read('assets/js/login-page.js'),
  auth = read('assets/js/auth.js');
ok(loginPage.includes("setMode('login'); /* pehli baar"), '15: OTP mode pehli baar se sahi (password field chhupa)');
ok(loginHtml.includes('id="otp-count"') && loginPage.includes("n + '/6 अंक लिखे हैं'"),
  '15: 6-digit counter');
ok(loginPage.includes('code.length !== 6') && loginPage.includes('पूरे 6 अंकों का होता है'),
  '15: adhoora code = saaf Hindi error, galat koshish nahi ginti');
ok(loginHtml.includes('<form id="auth-form" novalidate>') &&
   loginPage.includes('पहले अपना email लिखो'), '15: Hindi validation (browser angrezi bubble band)');
ok(auth.includes('user_metadata') && loginPage.includes('Google naam auto-fill'),
  '15: Google naam auto-fill (session me naam bachta hai)');
ok(loginPage.includes('आप पहले से login हो'), '15: logged-in par saaf sandesh, chetaavni nahi');
ok(loginPage.includes('ssca_logged_out_v1') && loginPage.includes('लॉगआउट हो गया'),
  '15: logout ke baad sandesh');

/* Cache */
ok(read('sw.js').includes("var CACHE = 'ssca-test-series-v302'"), 'cache v302 (Phase-4, sw.js aakhir me jayega)');

console.log('\nPhase-3 jaanch: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
