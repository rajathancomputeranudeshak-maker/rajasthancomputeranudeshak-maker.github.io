#!/usr/bin/env node
/* Content validation (v299 Phase-2) — chalao: node tools/validate-content.js
   Pakadta hai: Devanagari ke beech English 'status' bug, test/CA ginati
   takraav, adhoora-paper paperTotal, accuracy formula, galti ek-ginati.
   Student data nahi chhuta; sirf file padhta hai. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
function load(rel) { const w = {}; vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), vm.createContext({ window: w, console })); return w; }
let checks = 0;
function ok(cond, msg) { assert.ok(cond, msg); checks++; }

/* 1) status bug: poora codebase (meta status-bar chhodkar) */
const BAD = /[ऀ-ॿ]status|status-[ऀ-ॿ]|status[ऀ-ॿ]/;
let scanned = 0, badHits = [];
(function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== '.git') walk(p); return; }
    if (!/\.(html|js|md|json|xml|txt)$/.test(e.name)) return;
    if (p.includes('validate-content.js')) return; /* khud ke regex/udahaaran */
    const t = fs.readFileSync(p, 'utf8').replace(/apple-mobile-web-app-status-bar-style/g, '');
    scanned++;
    const m = t.match(BAD);
    if (m) badHits.push(path.relative(root, p) + ' :: ' + m[0]);
  });
})(root);
ok(badHits.length === 0, 'status bug mila: ' + badHits.join(' | '));
console.log('status-bug scan OK:', scanned, 'file, 0 hit');

/* 2) Ginati ek: site-counts == tests+gk, Dec CA ek */
const counts = load('data/site-counts.js').SITE_COUNTS;
const tests = load('data/tests.js').TESTS;
const gk = load('data/gk-hub-data.js').GK_HUB_TESTS || [];
ok(counts.testsTotal === tests.length + gk.length, 'testsTotal takraav');
ok(counts.testsTotal === 750, 'kul test 750 hona chahiye, hai ' + counts.testsTotal);
const caDec = tests.find(t => t.id === 'ca-2026-12');
const caDec2 = tests.find(t => t.id === 'ca-2026-12b');
ok(caDec && caDec.qids.length === 40 && caDec2 && caDec2.qids.length === 40, 'Dec CA qids 40+40');
ok(caDec.title.includes('(40 प्रश्न)') && caDec.marks === 40 && caDec.minutes === 40, 'Dec CA title/marks 40');
const caPage = fs.readFileSync(path.join(root, 'current-affairs/2026-12.html'), 'utf8');
ok(caPage.includes('80 Current Affairs प्रश्न (राजस्थान 52, भारत 28)'), 'Dec CA page 80/52/28');
ok(!caPage.includes('44 Current Affairs'), 'Dec CA page purani 44 ginati');
console.log('ginati OK: test 750, Dec CA 40+40=80 (Raj 52 + Bharat 28)');

/* 3) Adhoora paper: Police/Patwar/CET/Computer paperTotal + note ginati */
let badge = 0;
tests.filter(t => t.type === 'pyq' && ['police', 'patwar', 'cetgrad', 'cetsr', 'anudeshak', 'suchna'].includes(t.exam))
  .forEach(t => {
    ok(t.paperTotal > 0, 'paperTotal gayab: ' + t.id);
    if (t.qids.length < t.paperTotal) badge++;
    const m = (t.note || '').match(/(\d+)\s*\/\s*(\d+)\s*प्रश्न/);
    if (m) ok(+m[1] === t.qids.length && +m[2] === t.paperTotal, 'note ginati takraav: ' + t.id);
  });
ok(badge >= 40, 'badge wale paper kam: ' + badge);
const cards = fs.readFileSync(path.join(root, 'assets/js/cards.js'), 'utf8');
ok(cards.includes('paperTotal') && cards.includes('मूल पेपर के'), 'cards badge code gayab');
console.log('adhoora-paper badge OK:', badge, 'paper par lagega');

/* 4) Accuracy: kul prashnon par, 1/25 = 4% (100% nahi) */
const attempt = fs.readFileSync(path.join(root, 'assets/js/attempt.js'), 'utf8');
ok(attempt.includes('correct / questions.length'), 'accuracy formula kul-prashn par nahi');
ok(!/var accuracy = attempted \?/.test(attempt), 'purana attempted-accuracy formula bacha hai');
console.log('accuracy OK: 1/25 = 4%');

/* 5) Galti ek ginati: notebook openCount == unified open */
const coach = fs.readFileSync(path.join(root, 'assets/js/coach-core.js'), 'utf8');
ok(coach.includes('openCount: uni.open'), 'notebook openCount unified se nahi');
console.log('galti ginati OK: homepage == Error Notebook (uni.open)');

/* 6) Police 2025 telecom label + Hindi vyakhya position-free */
const pol = tests.find(t => t.id === 'pyq-police-2025-13s2');
ok(pol.title.includes('दूरसंचार') && pol.note.includes('48/141'), 'Police telecom label gayab');
const lib5 = fs.readFileSync(path.join(root, 'data/questions-library-pyq-5.js'), 'utf8');
ok(!lib5.includes('चौथे वाक्य में विराम-चिह्न सही है'), 'Hindi vyakhya position-wali bachi hai');
ok(lib5.includes('मानव-शरीर दुर्लभ है'), 'Hindi sahi vakya gayab');
console.log('police-telecom + hindi-vyakhya OK');

console.log('validate-content: SAB OK (' + checks + ' check)');
