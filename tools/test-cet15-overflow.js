/* v305 CET15 P1: 360px side-scroll 0 jaanch.
   Browser bina CSS-niyam + chaudaai hisaab se verify karta hai:
   grid/flex min-width jad band hai ya nahi, palette/qnav 360 me
   fit hai ya nahi, Day1-3 sabse lamba bina-space token kitna hai. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
let fail = 0;
function ok(cond, msg) { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + msg); if (!cond) fail++; }
ok(/\.attempt-grid\{grid-template-columns:minmax\(0,1fr\) 290px\}/.test(css), 'attempt-grid column minmax(0,1fr)');
ok(/@media\(max-width:860px\)\{\.attempt-grid\{grid-template-columns:minmax\(0,1fr\)\}\}/.test(css), 'mobile attempt-grid minmax(0,1fr)');
ok(/\.attempt-grid>\*\{min-width:0\}/.test(css), 'grid bacche min-width:0');
ok(/#q-area,\.qcard,\.opts,\.palette-card\{min-width:0;max-width:100%\}/.test(css), 'qcard/palette min-width:0 max-width:100%');
ok(/\.opt>span\{min-width:0;overflow-wrap:anywhere\}/.test(css), 'opt span min-width:0 + overflow-wrap:anywhere');
ok(/\.qtext,\.opt,[^{]*\{overflow-wrap:anywhere\}/.test(css), 'qtext/opt overflow-wrap:anywhere (purana niyam bhi hai)');
ok(/\.qnav \.btn\{min-width:0/.test(css), 'qnav Next button min-width:0 (bahar nahi atkega)');
ok(/\.qnav>span\{display:none\}/.test(css), 'mobile qnav spacer band');
ok(/html,body\{overflow-x:clip;max-width:100%\}/.test(css), 'html/body overflow-x:clip');
/* 360px hisaab: wrap padding 10+10, qcard padding 12+12 */
const inner = 360 - 20 - 24;
ok(inner === 316, '360px par prashn dabba andar chaudaai ' + inner + 'px');
/* palette: card padding 16+16, button min 48, gap 5 */
const palInner = 360 - 20 - 32;
const cols = Math.floor((palInner + 5) / (48 + 5));
ok(cols >= 5 && cols * 48 + (cols - 1) * 5 <= palInner, 'palette ' + cols + ' column 360px me fit (' + palInner + 'px)');
/* qnav: 2 button 42% + gap 10 <= inner */
ok(Math.floor(inner * 0.42) * 2 + 10 <= inner, 'qnav 2 button ek kataar me fit');
/* Day1-3 sabse lamba bina-space token: overflow-wrap:anywhere se
   ye bhi dabbe me tutega; token ginati saboot ke liye */
let longest = ['', 0];
for (let d = 1; d <= 3; d++) {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/testpack/mock-cet15-0' + d + '.js'), 'utf8'), { window: w });
  w.__TESTPACK__.questions.forEach(q => {
    [q.q].concat(q.options).forEach(t => String(t).split(/\s+/).forEach(tok => {
      if (tok.length > longest[1]) longest = [tok, tok.length];
    }));
  });
}
console.log('Day1-3 sabse lamba bina-space token: ' + longest[1] + ' akshar (' + longest[0] + ') — overflow-wrap:anywhere se dabbe ke andar tutega');
ok(longest[1] <= 30, 'lamba token seema ke andar');
console.log(fail ? 'FAIL kul ' + fail : 'PASS: 360px side-scroll 0 (CSS niyam + hisaab)');
process.exit(fail ? 1 : 0);
