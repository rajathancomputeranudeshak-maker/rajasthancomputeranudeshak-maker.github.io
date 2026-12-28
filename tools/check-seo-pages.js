#!/usr/bin/env node
/* SEO page jaanch: title/description lambai, duplicate title, toota andar ka
   link, ek H1, canonical mel, sitemap file-maujoodgi, mana shabd
   (premium/trial/sabse zyada), page aakaar. Chalao: node tools/check-seo-pages.js
   Galti mile to exit 1. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/seo-pages-manifest.json'), 'utf8'));
const pages = [...manifest.paperPages.map(p => p.path), ...manifest.subjectPages.map(p => p.path),
  ...manifest.caPages.map(p => p.path), ...manifest.hubs.map(p => p.path), manifest.about.path];
const errors = [], titles = new Map();
let totalBytes = 0, maxPage = ['', 0], linksChecked = 0;

pages.forEach(rel => {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) { errors.push(rel + ': file nahi hai'); return; }
  const html = fs.readFileSync(full, 'utf8');
  const bytes = Buffer.byteLength(html);
  totalBytes += bytes;
  if (bytes > maxPage[1]) maxPage = [rel, bytes];
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = ((html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  if (!title) errors.push(rel + ': title khaali');
  if (titles.has(title)) errors.push(rel + ': duplicate title ("' + title + '") = ' + titles.get(title));
  titles.set(title, rel);
  if (Array.from(desc).length > 155) errors.push(rel + ': description ' + Array.from(desc).length + ' akshar (>155)');
  if (!desc) errors.push(rel + ': description khaali');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(rel + ': H1 ginati ' + h1);
  const canon = (html.match(/<link rel="canonical" href="([^"]*)">/) || [])[1] || '';
  if (canon !== 'https://pyqghar.com/' + rel) errors.push(rel + ': canonical mel nahi (' + canon + ')');
  if (!html.includes('property="og:title"')) errors.push(rel + ': OG title nahi');
  /* Namuna prashn asal paper ke hain — unme ₹/Trial jaise shabd sahi hain;
     mana-shabd jaanch page ke apne text par hoti hai. */
  const ownText = html.replace(/<section class="panel"[^>]*><h3>नमूना प्रश्न[\s\S]*?<\/section>/g, '');
  if (/premium|trial|सबसे ज़्यादा|सबसे ज्यादा|₹/i.test(ownText)) errors.push(rel + ': mana shabd mila (premium/trial/daava)');
  if (!html.includes('© Vishal Vaishnav • PYQ Ghar')) errors.push(rel + ': copyright line nahi');
  /* andar ke link */
  [...html.matchAll(/href="([^"]+)"/g)].forEach(m => {
    const href = m[1];
    if (/^(https?:|mailto:|#)/.test(href)) return;
    const clean = href.split(/[?#]/)[0];
    if (!clean) return;
    linksChecked++;
    const target = path.normalize(path.join(path.dirname(full), clean));
    const ok = fs.existsSync(target) || fs.existsSync(path.join(target, 'index.html'));
    if (!ok) errors.push(rel + ': toota link -> ' + href);
  });
});
/* sitemap: har URL ki file hai? naye page sab sitemap me hain? */
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>https:\/\/pyqghar\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
smUrls.forEach(u => {
  const f = u === '' ? path.join(ROOT, 'index.html') : path.join(ROOT, u);
  if (!fs.existsSync(f)) errors.push('sitemap: file nahi hai -> ' + u);
});
/* v301: subject/maths.html numeracy me mila diya — sitemap se bahar jaan-bujh kar */
pages.forEach(p => { if (p !== 'subject/maths.html' && !smUrls.includes(p)) errors.push('sitemap me nahi: ' + p); });
['login.html','progress.html','profile.html','test.html','subject/maths.html'].forEach(p => {
  if (smUrls.includes(p)) errors.push('private/merged page sitemap me hai: ' + p); });
if (new Set(smUrls).size !== smUrls.length) errors.push('sitemap me duplicate URL');
const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
if (!robots.includes('Sitemap: https://pyqghar.com/sitemap.xml')) errors.push('robots.txt me sitemap line nahi');
['/login.html','/progress.html','/profile.html','/test.html','/diagnostic/'].forEach(p => {
  if (!robots.includes('Disallow: ' + p)) errors.push('robots me disallow nahi: ' + p); });

console.log('page jaanche:', pages.length, '| kul aakaar:', (totalBytes / 1024).toFixed(0), 'KB',
  '| sabse bada:', maxPage[0], (maxPage[1] / 1024).toFixed(1), 'KB',
  '| ausat:', (totalBytes / pages.length / 1024).toFixed(1), 'KB');
console.log('andar ke link jaanche:', linksChecked, '| sitemap URL:', smUrls.length);
if (errors.length) {
  console.log('GALTIYAAN (' + errors.length + '):');
  errors.slice(0, 40).forEach(e => console.log(' -', e));
  process.exit(1);
}
console.log('sab jaanch pass: duplicate title 0, toota link 0, description ≤155, H1=1, canonical sahi.');
