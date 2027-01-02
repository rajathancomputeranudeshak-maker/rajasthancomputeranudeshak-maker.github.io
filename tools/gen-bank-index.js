const fs=require('fs'),path=require('path'),vm=require('vm');
/* Chalao: node tools/gen-bank-index.js [root] [out] — bina arg apni staging. */
const root=process.argv[2]||path.join(__dirname,'..');
const out=process.argv[3]||path.join(root,'data/bank-index.js');
const window={}; const ctx=vm.createContext({window,console});
const CHUNKS=['data/questions-current.js','data/pyq.js','data/questions-police-pyq.js','data/questions-police-pyq-b.js','data/questions-patwar-pyq.js','data/questions-vdo-pyq.js','data/questions-library-pyq.js','data/questions-library-pyq-b.js','data/questions-library-pyq-2.js','data/questions-library-pyq-2b.js','data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js','data/questions-library-pyq-4.js','data/questions-library-pyq-4b.js','data/questions-library-pyq-5.js','data/questions-library-pyq-5b.js','data/questions-library-pyq-6.js','data/questions-library-pyq-7.js','data/questions-library-pyq-8.js','data/questions-library-pyq-9.js'];
CHUNKS.forEach(r=>vm.runInContext(fs.readFileSync(path.join(root,r),'utf8'),ctx,{filename:r}));
vm.runInContext(fs.readFileSync(path.join(root,'data/bank-index.js'),'utf8'),ctx);
const old=window.BANK_INDEX;
const REMOVED_SHAQ=new Set(require('../data/removed-shaq.js'));
const bank=[].concat(window.QUESTIONS_CURRENT||[],window.QUESTIONS_POLICE_PYQ||[],window.QUESTIONS_PATWAR_PYQ||[],window.QUESTIONS_VDO_PYQ||[],window.QUESTIONS_LIBRARY_PYQ||[],window.QUESTIONS_PYQ||[]).filter(q=>!REMOVED_SHAQ.has(q.id));
const bySubject={},pyqBySubject={},pyqByPaper={}; let pyqTotal=0;
bank.forEach(q=>{ bySubject[q.subject]=(bySubject[q.subject]||0)+1;
  if(q.pyqPaper){ pyqTotal++; pyqBySubject[q.subject]=(pyqBySubject[q.subject]||0)+1;
    const p=pyqByPaper[q.pyqPaper]=pyqByPaper[q.pyqPaper]||{}; p[q.subject]=(p[q.subject]||0)+1; }});
function eq(a,b){ const ka=Object.keys(a).sort(),kb=Object.keys(b).sort();
  return ka.length===kb.length && ka.every((k,i)=>k===kb[i]&&a[k]===b[k]); }
console.log('total',bank.length,'old',old.total,'match',bank.length===old.total);
console.log('pyqTotal',pyqTotal,'old',old.pyqTotal,'match',pyqTotal===old.pyqTotal);
console.log('bySubject match',eq(bySubject,old.bySubject),'pyqBySubject match',eq(pyqBySubject,old.pyqBySubject));
console.log('papers',Object.keys(pyqByPaper).length);
// preserve old field order/values, append pyqByPaper
// v168: pyqByExamSubject — har bharti ke asal PYQ paper (tests.js) se
// vishay-ginati; coach generic weights bank load bina bhi PYQ-bhaar se banein.
vm.runInContext(fs.readFileSync(path.join(root,'data/tests.js'),'utf8'),ctx);
const byId={}; bank.forEach(q=>byId[q.id]=q);
const pyqByExamSubject={};
/* v182: pyqByTest — har PYQ paper-test ki vishay-ginati (test id se).
   Analysis/vacancy page isi se har bharti ka paper-war hisaab banate hain,
   poora bank load kiye bina; PAPER_MAP ke adhoore nakse par nirbharta khatm. */
const pyqByTest={};
(window.TESTS||[]).forEach(t=>{ if(t.type!=='pyq')return;
  const m=pyqByExamSubject[t.exam]=pyqByExamSubject[t.exam]||{};
  const tm=pyqByTest[t.id]={};
  [...new Set(t.qids||[])].forEach(id=>{ const q=byId[id]; if(q){m[q.subject]=(m[q.subject]||0)+1; tm[q.subject]=(tm[q.subject]||0)+1;} }); });
const idx={total:bank.length,pyqTotal,bySubject,pyqBySubject,pyqByPaper,pyqByExamSubject,pyqByTest};
const head='/* Lightweight bank index — counts only. v168: bank se dobara gina; pyqByExamSubject sahit; kul ginati site-counts.js se jaancho.\n   FIX (P0 2026-12-25): pyqByPaper wapas joda — vacancy.js/analysis.js isi se PYQ\n   analysis banate hain; iske bina vacancy.html poora khaali pad jaata tha.\n   Bank badle to ye file pyqByPaper sahit dobara banao (scratch gen script). */\n';
fs.writeFileSync(out, head+'window.BANK_INDEX = '+JSON.stringify(idx)+';\n');
console.log('wrote',out,fs.statSync(out).size,'bytes');
