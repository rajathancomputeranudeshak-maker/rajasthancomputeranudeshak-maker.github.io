/* Current Affairs page: month-wise tests + 5 mixed mocks, data/tests.js se. */
(function(){'use strict';
var tests=window.TESTS||[];
var months=tests.filter(function(t){return /^ca-\d{4}-\d\d$/.test(t.id);})
 .sort(function(a,b){return b.id.localeCompare(a.id);});
var mixed=tests.filter(function(t){return /^ca-mixed-\d$/.test(t.id);});
var hn=document.getElementById('ca-hero-note');
if(hn)hn.textContent=(window.caNote?window.caNote():'Current Affairs')+' • राजस्थान + भारत, World Current Affairs नहीं।';
var m=document.getElementById('ca-months');
if(m)m.innerHTML=months.length?months.map(window.testCard).join(''):'<div class="empty">अभी कोई महीना test नहीं है।</div>';
var x=document.getElementById('ca-mixed');
if(x)x.innerHTML=mixed.length?mixed.map(window.testCard).join(''):'<div class="empty">Mixed Mock जल्द आएँगे।</div>';

/* Bharti-bhaar: pakki sankhya jahan syllabus me hai wahan, varna imaandari se GK ke andar */
var W={chaturth:'10 प्रश्न',grade2:'10 प्रश्न',lecturer:'10 प्रश्न',vanrakshak:'15 प्रश्न',vanpal:'15 प्रश्न',vdo:'GK के 20 अंक के अंदर 10 अंक'};
var exam=null; try{exam=JSON.parse(localStorage.getItem('ssca_my_exam_v1'));}catch(e){}
var bh=document.getElementById('ca-bharti');
if(bh){
  var label=(window.VACANCIES&&window.VACANCIES[exam])?window.VACANCIES[exam].label:null;
  bh.innerHTML=label?(' <b>'+label+'</b> में Current Affairs: <b>'+(W[exam]||'सामान्य ज्ञान खंड के अंदर आता है — pakki sankhya syllabus me alag se nahi hai')+'</b>। नीचे Rajasthan + India theory महीना-दर-महीना है, भर्ती बदलनी हो तो <a href="profile.html">Profile</a> से बदलो।')
    :'अपनी भर्ती <a href="profile.html">Profile</a> में चुनो — यहाँ दिखेगा कि उसमें Current Affairs कितना आता है। नीचे Rajasthan + India theory महीना-दर-महीना है।';
}
/* Theory accordion: har point prashn ki verified vyakhya se.
   v300: 'स्मरण-बिंदु: सही उत्तर …' wali line theory me nahi dikhegi —
   test se pehle jawab khula mil jaata tha. Tathya waisa hi rahega,
   jawab test ke baad vyakhya me milega. */
function theoryText(t){
  return String(t||'')
    .replace(/^\s*सही उत्तर\s*:[^।]*।\s*/,'')
    .replace(/\s*स्मरण-बिंदु:\s*सही उत्तर[^।]*।/g,'')
    .replace(/\s*सही उत्तर\s*['‘][^'’]*['’]\s*है।/g,'')
    .replace(/\s*(अन्य विकल्प|बाकी विकल्प)[^।]*।/g,'')
    .replace(/^\s*कारण:\s*/,'')
    .replace(/\s+/g,' ').trim();
}
var th=document.getElementById('ca-theory'), pts=window.CA_THEORY||[];
if(th&&pts.length){
  var months=[...new Set(pts.map(function(p){return p.m;}))].sort().reverse();
  var MN={'01':'जनवरी','02':'फरवरी','03':'मार्च','04':'अप्रैल','05':'मई','06':'जून','07':'जुलाई','08':'अगस्त','09':'सितंबर','10':'अक्टूबर','11':'नवंबर','12':'दिसंबर'};
  th.innerHTML=months.map(function(m,i){
    var mp=pts.filter(function(p){return p.m===m;});
    var cats={}; mp.forEach(function(p){(cats[p.c]=cats[p.c]||[]).push(p);});
    return '<details'+(i===0?' open':'')+' style="margin:10px 0;border:1px solid var(--line,#d8e2ee);border-radius:14px;padding:12px 16px">'+
      '<summary style="font-weight:800;cursor:pointer;min-height:48px">'+MN[m.slice(5)]+' '+m.slice(0,4)+' — '+mp.length+' theory point</summary>'+
      Object.keys(cats).map(function(c){
        return '<h3>'+window.esc(c)+' ('+cats[c].length+')</h3><ul>'+
          cats[c].map(function(p){return '<li>'+window.esc(theoryText(p.t))+' <span class="sub">['+(p.r==='rajasthan'?'राजस्थान':'भारत')+']</span></li>';}).join('')+'</ul>';
      }).join('')+
      '<p><a class="btn" href="test.html?id=ca-'+m+'">इस महीने का test दो →</a></p></details>';
  }).join('');
}
})();
