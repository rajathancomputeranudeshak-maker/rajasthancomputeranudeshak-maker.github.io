#!/usr/bin/env node
/* Bharti page + bade page ke title/description garam karo (SEO v236).
   Garam shabd: PYQ, mock test, free test series, purane paper jawab sahit —
   Roman + Hindi dono. Jhootha daava nahi. Idempotent: dobara chalane par
   wahi title/desc rehta hai. --dry-run: sirf batao. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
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
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function setMeta(html, title, desc) {
  const t = esc(title), d = esc(desc);
  html = html.replace(/<title>[^<]*<\/title>/, '<title>' + t + '</title>');
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, '$1' + d + '$2');
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + t + '$2');
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + d + '$2');
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + t + '$2');
  html = html.replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + d + '$2');
  html = html.replace(/("name":\s*")[^"]*(",\s*\n?\s*"description")/, '$1' + title.replace(/"/g, '\\"') + '$2');
  html = html.replace(/("description":\s*")[^"]*(")/, '$1' + desc.replace(/"/g, '\\"') + '$2');
  return html;
}
let changed = 0;
Object.entries(SEO).forEach(([slug, seo]) => {
  const file = path.join(ROOT, 'bharti', slug + '.html');
  if (!fs.existsSync(file)) { console.log('nahi mila:', slug); return; }
  const title = seo[0] + ' PYQ Mock Test — ' + seo[1] + ' FREE test series | PYQ Ghar';
  const desc = seo[1] + ' FREE test series — purane paper jawab sahit, topic test aur full mock. ' +
    'Aadhe test bina login, baaki free login se, paisa kahin nahi.';
  const old = fs.readFileSync(file, 'utf8');
  const html = setMeta(old, title, desc);
  if (html !== old) { changed++; if (!DRY) fs.writeFileSync(file, html); }
  console.log((DRY ? '[dry] ' : '') + 'bharti/' + slug + '.html :: ' + title);
});
const MAIN = {
  'tests.html': ['Rajasthan Free Test Series — 23 भर्तियों के mock test | PYQ Ghar',
    'Rajasthan ki 23 bhartiyon ki FREE test series — topic test, full mock aur PYQ paper jawab sahit. Aadhe test bina login, baaki free login se.'],
  'pyq.html': ['Rajasthan PYQ Paper Jawab Sahit — पिछले वर्षों के paper | PYQ Ghar',
    'Rajasthan ki 23 bhartiyon ke purane PYQ paper jawab sahit — bharti aur saal se khojo, vyakhya ke saath FREE test do.'],
  'vacancy.html': ['Rajasthan Bharti PYQ — भर्ती-वार FREE test series | PYQ Ghar',
    'CET, Patwar, VDO, Police, Junior Accountant samet 23 Rajasthan bharti — har bharti ke purane paper, mock test aur topic test FREE.']
};
Object.entries(MAIN).forEach(([f, [title, desc]]) => {
  const file = path.join(ROOT, f);
  const old = fs.readFileSync(file, 'utf8');
  const html = setMeta(old, title, desc);
  if (html !== old) { changed++; if (!DRY) fs.writeFileSync(file, html); }
  console.log((DRY ? '[dry] ' : '') + f + ' :: ' + title);
});
console.log('kul badli file:', changed);
