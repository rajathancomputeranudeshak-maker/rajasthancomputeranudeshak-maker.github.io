#!/usr/bin/env node
/* Static bharti pages (SEO/share) — v181 launch batch.
   WhatsApp/Google crawler JS nahi padhta, isliye har bharti ka apna static
   HTML page: title/meta/og/twitter/canonical/JSON-LD sab static.
   Data source: data/vacancy.js (label/pattern/sections/important) +
   data/site-counts.js (ginati — haath se koi ank nahi).
   Chalao: node tools/generate-bharti-pages.js
   Ginati ya syllabus badle to dobara chalao; sitemap.xml bhi yahi update
   karta hai (vacancy.html?exam= wali purani entry bharti/<slug>.html se
   badal jaati hai). Student data isse chhua nahi jaata. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://pyqghar.com';
const VER = 'v299';

global.window = {};
require(path.join(ROOT, 'data/vacancy.js'));
require(path.join(ROOT, 'data/site-counts.js'));
const VACANCIES = window.VACANCIES;
const ORDER = window.VACANCY_ORDER || Object.keys(VACANCIES);
const COUNTS = window.SITE_COUNTS;
if (!VACANCIES || ORDER.length !== 23) {
  console.error('VACANCIES/order sahi nahi mila:', ORDER.length);
  process.exit(1);
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function fmt(n) { return Number(n || 0).toLocaleString('en-IN'); }
/* v299 guard: Devanagari ke beech English 'status' ghusne par page mat banao
   (bigda hua mishrit shabd dobara na aaye). Meta wala
   apple-mobile-web-app-status-bar-style isse bahar hai. */
function assertNoStatusBug(html, slug) {
  const bad = html.match(/[\u0900-\u097F]status|status-[\u0900-\u097F]|status[\u0900-\u097F]/g);
  if (bad) { console.error('STATUS-BUG', slug, bad); process.exit(1); }
}


const SEO = {
  chaturth:['Rajasthan Chaturth Shreni','चतुर्थ श्रेणी'], cetgrad:['Rajasthan CET Graduation','CET स्नातक'],
  cetsr:['Rajasthan CET 12th','CET 12वीं'], grade2:['Rajasthan 2nd Grade','वरिष्ठ अध्यापक'],
  lab:['Rajasthan Lab Assistant','प्रयोगशाला सहायक'], jail:['Rajasthan Jail Prahari','जेल प्रहरी'],
  lecturer:['Rajasthan School Lecturer','स्कूल व्याख्याता'], vanrakshak:['Rajasthan Van Rakshak','वन रक्षक'],
  vanpal:['Rajasthan Vanpal','वनपाल'], agri:['Rajasthan Agri Supervisor','कृषि पर्यवेक्षक'],
  mahila:['Rajasthan Mahila Supervisor','महिला पर्यवेक्षक'], jracct:['Rajasthan Junior Accountant','कनिष्ठ लेखाकार'],
  eoro:['Rajasthan EO RO','EO/RO नगर निकाय'], ldc:['Rajasthan LDC','LDC कनिष्ठ सहायक'],
  si:['Rajasthan Police SI','पुलिस SI'], pashu:['Rajasthan Pashu Parichar','पशु परिचर'],
  reet:['Rajasthan REET','REET तृतीय श्रेणी'], ras:['Rajasthan RAS Pre','RAS प्रारम्भिक'],
  suchna:['Rajasthan Suchna Sahayak','सूचना सहायक'], anudeshak:['Rajasthan Computer Anudeshak','कंप्यूटर अनुदेशक'],
  police:['Rajasthan Police Constable','पुलिस कांस्टेबल'], patwar:['Rajasthan Patwar','पटवार'],
  vdo:['Rajasthan VDO','VDO ग्राम विकास अधिकारी']
};

function pageHtml(slug) {
  const v = VACANCIES[slug];
  const url = SITE + '/bharti/' + slug + '.html';
  const seo = SEO[slug] || [v.label, v.label];
  const title = seo[0] + ' PYQ Mock Test — ' + seo[1] + ' FREE test series | PYQ Ghar';
  const desc = seo[1] + ' FREE test series — purane paper jawab sahit, topic test aur full mock. Aadhe test bina login, baaki free login se, paisa kahin nahi.';
  const pyqPapers = (COUNTS.pyqByExam && COUNTS.pyqByExam[slug]) || 0;
  const shareText = '📚 ' + v.label + ' की मुफ़्त तैयारी — सिलेबस, टॉपिक टेस्ट, फुल मॉक और असली PYQ पेपर एक ही जगह। PYQ Ghar पर बिल्कुल FREE:';
  const waShare = 'https://wa.me/?text=' + encodeURIComponent(shareText + '\n' + url);
  const tgShare = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(shareText);

  const sectionsHtml = v.sections.map(function (sec) {
    return '    <section class="panel" style="margin-top:14px"><h3>' + esc(sec.title) + '</h3>\n' +
      '      <ul class="note-points">' + sec.topics.map(function (t) {
        return '<li>' + esc(t) + '</li>';
      }).join('') + '</ul></section>';
  }).join('\n');

  const otherLinks = ORDER.filter(function (k) { return k !== slug; }).map(function (k) {
    return '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="' + k + '.html">' +
      esc(VACANCIES[k].label) + '</a>';
  }).join(' ');

  const faq = [
    {
      q: v.label + ' का परीक्षा पैटर्न क्या है?',
      a: v.pattern + '। अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें।'
    },
    {
      q: 'क्या यह तैयारी सच में मुफ़्त है?',
      a: 'हाँ — टॉपिक टेस्ट, फुल मॉक, असली PYQ पेपर और नोट्स FREE हैं — demo बिना login, पूरा content free login से। पेमेंट नहीं है।'
    },
    {
      q: 'तैयारी कहाँ से शुरू करूँ?',
      a: 'ऊपर “तैयारी शुरू करो” से इस भर्ती का पूरा पेज खोलो — सिलेबस के हर खंड के टॉपिक टेस्ट, फुल मॉक और PYQ पेपर वहीं मिलेंगे, सिर्फ़ इसी भर्ती के level पर।'
    }
  ];
  const faqHtml = faq.map(function (f) {
    return '    <details class="panel" style="margin-top:10px"><summary><b>' + esc(f.q) + '</b></summary>' +
      '<p style="margin-top:8px">' + esc(f.a) + '</p></details>';
  }).join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url: url,
        name: title,
        description: desc,
        inLanguage: 'hi',
        isPartOf: { '@type': 'WebSite', name: 'PYQ Ghar', url: SITE + '/' },
        about: { '@type': 'Thing', name: v.label }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'होम', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'भर्ती-वार तैयारी', item: SITE + '/vacancy.html' },
          { '@type': 'ListItem', position: 3, name: v.label, item: url }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map(function (f) {
          return {
            '@type': 'Question', name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          };
        })
      }
    ]
  };

  return '<!DOCTYPE html>\n<html lang="hi">\n<head>\n' +
'<meta charset="UTF-8">\n' +
'<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
'<title>' + esc(title) + '</title>\n' +
'<meta name="description" content="' + esc(desc) + '">\n' +
'<link rel="canonical" href="' + url + '">\n' +
'<meta property="og:url" content="' + url + '">\n' +
'<meta property="og:type" content="website">\n' +
'<meta property="og:title" content="' + esc(title) + '">\n' +
'<meta property="og:description" content="' + esc(desc) + '">\n' +
'<meta property="og:image" content="' + SITE + '/assets/og-image.png">\n' +
'<meta property="og:image:type" content="image/png">\n' +
'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n' +
'<meta property="og:site_name" content="PYQ Ghar">\n' +
'<meta property="og:locale" content="hi_IN">\n' +
'<meta name="twitter:card" content="summary_large_image">\n' +
'<meta name="twitter:title" content="' + esc(title) + '">\n' +
'<meta name="twitter:description" content="' + esc(desc) + '">\n' +
'<meta name="twitter:image" content="' + SITE + '/assets/og-image.png">\n' +
'<meta name="theme-color" content="#0b4f8a">\n' +
'<link rel="icon" href="../favicon.svg" type="image/png" sizes="any">\n' +
'<link rel="manifest" href="../manifest.webmanifest">\n' +
'<meta name="mobile-web-app-capable" content="yes">\n' +
'<meta name="apple-mobile-web-app-capable" content="yes">\n' +
'<meta name="apple-mobile-web-app-status-bar-style" content="default">\n' +
'<meta name="apple-mobile-web-app-title" content="PYQ Ghar">\n' +
'<link rel="apple-touch-icon" href="../assets/icons/icon.svg">\n' +
'<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
'<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700;800&family=Poppins:wght@700;800&display=swap" rel="stylesheet">\n' +
'<script>try{var _p=JSON.parse(localStorage.getItem(\'ssca_prefs_v1\')||\'{}\');document.documentElement.setAttribute(\'data-theme\',_p.themeChosen&&(_p.theme===\'dark\'||_p.theme===\'sepia\')?_p.theme:\'light\');document.documentElement.style.setProperty(\'--fs\',[0.92,1,1.14,1.28].indexOf(_p.font)!==-1?_p.font:1);}catch(e){}</script>\n' +
'<link rel="stylesheet" href="../assets/css/style.css?' + VER + '">\n' +
'<script type="application/ld+json">' + JSON.stringify(jsonLd) + '</script>\n' +
'</head>\n<body>\n' +
'<header class="site"><div class="wrap"><div class="header-in">' +
'<a class="logo" href="../"><img class="logo-mark" src="../assets/logo-mark.svg" alt="PYQ Ghar — तेईस भर्तियाँ, असली पेपर, रोज़ की पढ़ाई" width="174" height="60"></a>' +
'</div></div></header>\n' +
'<main><div class="wrap">\n' +
'  <p class="sub" style="margin-top:0"><a href="../">होम</a> › <a href="../vacancy.html">भर्ती-वार तैयारी</a> › ' + esc(v.label) + '</p>\n' +
'  <h1 class="sec" style="margin-top:0">' + esc(v.label) + ' — मुफ़्त टेस्ट सीरीज़</h1>\n' +
'  <p class="sub">परीक्षा पैटर्न: <b>' + esc(v.pattern) + '</b></p>\n' +
'  <p>इस भर्ती के <b><span data-exam-pyq="' + slug + '">' + fmt(pyqPapers) + '</span> असली PYQ पेपर</b> ' +
'और सिलेबस-आधारित टॉपिक टेस्ट व फुल मॉक यहाँ हैं — सिर्फ़ इसी भर्ती के level पर, दूसरी भर्ती से mix नहीं। ' +
'पूरी वेबसाइट पर <b><span data-count="testsTotal">' + fmt(COUNTS.testsTotal) + '</span> टेस्ट</b> और ' +
'<b><span data-count="total">' + fmt(COUNTS.total) + '</span> प्रश्न</b> ' +
'(<span data-count="pyqTotal">' + fmt(COUNTS.pyqTotal) + '</span> असली PYQ + ' +
'<span data-count="caTotal">' + fmt(COUNTS.caTotal) + '</span> करेंट अफेयर्स) हैं। Demo FREE, पूरा content free login से — पेमेंट नहीं।</p>\n' +
'  <div class="btn-row" style="margin:16px 0">\n' +
'    <a class="btn" href="../vacancy.html?exam=' + slug + '">▶ ' + esc(v.label) + ' की तैयारी शुरू करो</a>\n' +
'    <a class="btn ghost" href="../tests.html?exam=' + slug + '">सभी टेस्ट</a>\n' +
'    <a class="btn ghost" href="../pyq.html">PYQ पेपर</a>\n' +
'    <a class="btn ghost" href="../syllabus.html">सिलेबस</a>\n' +
'    <a class="btn ghost" href="../coach.html">चयन कोच</a>\n' +
'    <a class="btn telegram" href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer"><svg class="tg-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.2 11.8c-1-.3-1-1 .2-1.4l17.3-6.7c.8-.3 1.5.2 1.2.9z"/></svg> Telegram Channel Join करो</a>\n' +
'  </div>\n' +
(v.important
  ? '  <section class="panel"><h3>PYQ पेपर से सीख — कहाँ सबसे ज़्यादा अंक हैं</h3><p>' + esc(v.important) + '</p></section>\n'
  : '') +
'  <h2 class="sec">सिलेबस के खंड</h2>\n' +
sectionsHtml + '\n' +
'  <h2 class="sec">आम सवाल</h2>\n' +
faqHtml + '\n' +
'  <section class="wrap" aria-label="दोस्तों को भेजो"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:14px 0">' +
'<a class="btn small telegram" target="_blank" rel="noopener noreferrer" href="https://t.me/Pyqghar"><svg class="tg-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.2 11.8c-1-.3-1-1 .2-1.4l17.3-6.7c.8-.3 1.5.2 1.2.9z"/></svg> Channel Join करो</a>' +
'<span style="font-weight:700">📤 दोस्तों को भेजो — मुफ़्त है:</span>' +
'<a class="btn small" style="background:#25d366;color:#fff" target="_blank" rel="noopener noreferrer" href="' + esc(waShare) + '">WhatsApp</a>' +
'<a class="btn small" style="background:#229ed9;color:#fff" target="_blank" rel="noopener noreferrer" href="' + esc(tgShare) + '">Telegram पर भेजो</a>' +
'<button type="button" class="btn ghost small" id="share-copy">🔗 Link Copy</button>' +
'</div></section>\n' +
'  <h2 class="sec">बाकी भर्तियाँ</h2>\n  <p>' + otherLinks + '</p>\n' +
'</div></main>\n' +
'<footer class="site"><div class="wrap">' +
'<p class="disclaimer">यह एक स्वतंत्र अभ्यास वेबसाइट है। इसका RSSB / RPSC / राजस्थान पुलिस या राजस्थान सरकार से कोई संबंध नहीं है। ' +
'परीक्षा पैटर्न, सिलेबस और तिथियों की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें।</p>' +
'<p><b>© Vishal Vaishnav • PYQ Ghar</b> • pyqghar.com • Telegram: <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">t.me/Pyqghar</a> — बिना अनुमति copy/बेचना मना है।</p><p>संपर्क: WhatsApp <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer">6367180391</a> • ' +
'Instagram <a href="https://www.instagram.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a> • ' +
'Telegram <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a> • ' +
'<a href="../privacy.html">Privacy</a> • <a href="../legal.html">नियम व Disclaimer</a></p>' +
'</div></footer>\n' +
'<script defer src="../data/site-counts.js?' + VER + '"></script>\n' +
'<script>document.addEventListener("DOMContentLoaded",function(){' +
'var c=window.SITE_COUNTS;if(c){var map={total:c.total,pyqTotal:c.pyqTotal,caTotal:c.caTotal,testsTotal:c.testsTotal};' +
'document.querySelectorAll("[data-count]").forEach(function(el){var n=map[el.getAttribute("data-count")];' +
'if(n!=null)el.textContent=Number(n).toLocaleString("en-IN");});' +
'document.querySelectorAll("[data-exam-pyq]").forEach(function(el){var n=c.pyqByExam&&c.pyqByExam[el.getAttribute("data-exam-pyq")];' +
'if(n!=null)el.textContent=Number(n).toLocaleString("en-IN");});}' +
'var b=document.getElementById("share-copy");if(b)b.addEventListener("click",function(){' +
'var done=function(){b.textContent="✅ Copy हो गया";};' +
'if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(location.href).then(done,done);else done();});' +
'});</script>\n' +
'</body>\n</html>\n';
}

const outDir = path.join(ROOT, 'bharti');
fs.mkdirSync(outDir, { recursive: true });
let totalBytes = 0;
ORDER.forEach(function (slug) {
  const html = pageHtml(slug);
  assertNoStatusBug(html, slug);
  fs.writeFileSync(path.join(outDir, slug + '.html'), html);
  totalBytes += Buffer.byteLength(html);
  console.log('bharti/' + slug + '.html', Buffer.byteLength(html), 'bytes');
});
console.log('kul', ORDER.length, 'page,', totalBytes, 'bytes');

/* Sitemap: purani vacancy.html?exam= entry hatao, bharti page jodo.
   Baaki URL jaise hain waise; lastmod aaj ki taareekh (sirf sitemap me). */
const today = new Date().toISOString().slice(0, 10);
const smPath = path.join(ROOT, 'sitemap.xml');
let urls = [];
if (fs.existsSync(smPath)) {
  const old = fs.readFileSync(smPath, 'utf8');
  urls = Array.from(old.matchAll(/<loc>([^<]+)<\/loc>/g)).map(function (m) { return m[1]; })
    .filter(function (u) { return u.indexOf('vacancy.html?exam=') === -1 && u.indexOf('/bharti/') === -1; });
}
ORDER.forEach(function (slug) { urls.push(SITE + '/bharti/' + slug + '.html'); });
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(function (u) {
    return '  <url><loc>' + u + '</loc><lastmod>' + today + '</lastmod></url>';
  }).join('\n') + '\n</urlset>\n';
fs.writeFileSync(smPath, sitemap);
console.log('sitemap.xml:', urls.length, 'URL (lastmod ' + today + ')');
