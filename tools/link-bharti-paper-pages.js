#!/usr/bin/env node
/* Bharti pageon se paper pageon ke link jodo — MERGE SAMAY chalao.
   SEO bundle me bharti/*.html jaan-bujh kar nahi badli gayi (dusre batch se
   takraav na ho). Merge ke baad: node tools/link-bharti-paper-pages.js
   Idempotent hai: dobara chalane par purana section badal jaata hai,
   dohra nahi banta. Data: tools/seo-pages-manifest.json (generator banata hai).
   --dry-run: sirf batao kya badlega, file mat chhuo. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/seo-pages-manifest.json'), 'utf8'));
global.window = {};
require(path.join(ROOT, 'data/tests.js'));
const titleById = {};
window.TESTS.forEach(t => { titleById[t.id] = t.title; });
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const byExam = {};
manifest.paperPages.forEach(p => { (byExam[p.exam] = byExam[p.exam] || []).push(p); });

let changed = 0, skipped = [];
Object.keys(byExam).forEach(exam => {
  const file = path.join(ROOT, 'bharti', exam + '.html');
  if (!fs.existsSync(file)) { skipped.push(exam + ' (bharti page nahi mila)'); return; }
  let html = fs.readFileSync(file, 'utf8');
  const section = '<!-- seo-paper-links -->\n' +
    '  <h2 class="sec">इस भर्ती के PYQ paper</h2>\n' +
    '  <p>' + byExam[exam].map(p =>
      '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="../' + p.path + '">' +
      esc(titleById[p.testId] || p.title) + '</a>').join(' ') + '</p>\n' +
    '  <!-- /seo-paper-links -->\n';
  if (html.includes('<!-- seo-paper-links -->')) {
    html = html.replace(/<!-- seo-paper-links -->[\s\S]*?<!-- \/seo-paper-links -->\n?/, section);
  } else if (html.includes('<h2 class="sec">बाकी भर्तियाँ</h2>')) {
    html = html.replace('<h2 class="sec">बाकी भर्तियाँ</h2>', section + '  <h2 class="sec">बाकी भर्तियाँ</h2>');
  } else if (html.includes('</main>')) {
    html = html.replace('</main>', section + '</main>');
  } else { skipped.push(exam + ' (jodne ki jagah nahi mili)'); return; }
  changed++;
  if (!DRY) fs.writeFileSync(file, html);
  console.log((DRY ? '[dry] ' : '') + 'bharti/' + exam + '.html <- ' + byExam[exam].length + ' paper link');
});
console.log('kul bharti page:', changed, '| skipped:', skipped.join(', ') || 'koi nahi');
