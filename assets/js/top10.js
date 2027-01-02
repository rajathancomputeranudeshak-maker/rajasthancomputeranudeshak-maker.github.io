/* Top-10 + 3-hisse organisation: Aaj ki Padhai / Meri Bharti / Revision.
   Sab kuch asal progress data se; koi jhoothi rank/date nahi. */
(function(){'use strict';
var EXAMS={suchna:['सूचना सहायक',100],anudeshak:['कंप्यूटर अनुदेशक',200],police:['पुलिस कांस्टेबल',150],patwar:['पटवार',300],vdo:['VDO',200]};
(window.VACANCY_ORDER||[]).forEach(function(k){if(!EXAMS[k]){var pat=(window.TESTS||[]).filter(function(x){return x.type==='mock'&&x.exam===k;})[0]||(window.TESTS||[]).filter(function(x){return x.type==='pyq'&&x.exam===k;})[0];EXAMS[k]=[window.VACANCIES[k].label,pat?pat.marks:100];}});
function read(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function esc(s){return window.esc?window.esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function dayKey(t){var d=t?new Date(t):new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
var exam=read('ssca_my_exam_v1',null); if(!EXAMS[exam])exam=null;
var attempts=window.Store?window.Store.attempts():[];
var galtiState=window.Coach&&window.Coach.galtiState?window.Coach.galtiState():{openIds:window.Store?window.Store.wrongIds():[],open:0,due:0};
var wrong=galtiState.openIds; /* ek khata: wrong+queue(E)+kism, due pehle */
var due=(window.Coach&&window.Coach.dueCount)?window.Coach.dueCount():0;
var tests=window.TESTS||[]; var testById={}; tests.forEach(function(t){testById[t.id]=t;});

/* 9. Morning message */
var h=new Date().getHours();
var greet=(h>=5&&h<12)?'सुप्रभात':(h>=12&&h<17)?'नमस्ते':(h>=17&&h<22)?'शुभ संध्या':'शुभ रात्रि';
var el=document.getElementById('morning-msg');
if(el)el.innerHTML='<section class="panel morning"><h2>'+greet+'! आज का mission तैयार है।</h2><p>'+(attempts.length?'कल की पढ़ाई को आज आगे बढ़ाओ — पहले गलती वापसी, फिर नया test।':'पहला कदम: अपनी भर्ती चुनो, फिर "आज का 1 घंटा" दबाओ — सोचना नहीं पड़ेगा।')+'</p></section>';

/* Weakness */
var weak=null;
if(window.Coach&&window.Coach.subjectStats){
 var stats=window.Coach.subjectStats(attempts);
 Object.keys(stats).forEach(function(s){var d=stats[s];
  if((d.attempted!=null?d.attempted:d.total)>=5&&(!weak||d.scorePct<weak.d.scorePct))weak={s:s,d:d};});
}
var weakHtml=weak
 ?'<h3> मेरी कमज़ोरी: '+esc(window.subjectLabel(weak.s))+'</h3><p>इस विषय में '+weak.d.correct+'/'+(weak.d.total-(weak.d.e||0))+' सही ('+Math.round(weak.d.scorePct*100)+'%, विकल्प E बाहर) — सबसे कम। आज का test यही रखो।</p><a class="btn small" href="tests.html?type=topic&subject='+weak.s+'">आज का कमज़ोरी test →</a>'
 :'<h3> मेरी कमज़ोरी</h3><p>अभी data नहीं है — एक-दो test देते ही सबसे कमज़ोर विषय यहाँ अपने-आप दिखेगा।</p><a class="btn small" href="coach.html">स्तर जाँचो →</a>';

/* Score ladder */
var maxMarks=exam?EXAMS[exam][1]:200;
var bestPct=null;
attempts.forEach(function(a){var t=testById[a.testId];
 if(exam&&t&&t.exam!==exam&&t.exam!=='both')return;
 if(a.percent!=null&&(bestPct==null||a.percent>bestPct))bestPct=a.percent;});
var curMarks=bestPct==null?null:Math.round(bestPct/100*maxMarks);
var steps=[0.4,0.55,0.7,0.85].map(function(f){return Math.round(f*maxMarks);});
var ladder='<h3> Score Ladder'+(exam?' — '+EXAMS[exam][0]+' ('+maxMarks+' अंक)':'')+'</h3>'+
 (curMarks==null?'<p>पहला mock/पेपर देते ही तुम्हारी सीढ़ी यहाँ दिखेगी।</p>'
 :'<p>तुम्हारा सबसे अच्छा स्कोर: <b>'+curMarks+'/'+maxMarks+'</b> ('+bestPct+'%)</p>')+
 '<div class="ladder">'+steps.map(function(s){var done=curMarks!=null&&curMarks>=s;
  return '<span class="rung'+(done?' done':'')+'">'+(done?'✓ ':'')+s+'</span>';}).join('<span class="rung-arrow">→</span>')+'</div>'+
 '<p class="sub">सीढ़ियाँ: '+steps.join(' → ')+' अंक। अगली सीढ़ी ही अगला लक्ष्य है।</p>';

/* Self-race: last 7 din vs usse pehle 7 */
function qCount(from,to){var n=0;attempts.forEach(function(a){var d=dayKey(a.at);
 if(d>=from&&d<=to)n+=(a.correct||0)+(a.wrong||0);});return n;}
var today=new Date();function dk(off){var d=new Date(today);d.setDate(d.getDate()+off);return dayKey(d);}
var thisW=qCount(dk(-6),dk(0)), lastW=qCount(dk(-13),dk(-7));
var race='<h3> Self-Race — खुद से दौड़</h3><p>पिछले 7 दिन: <b>'+thisW+' प्रश्न</b> • उससे पहले 7 दिन: <b>'+lastW+' प्रश्न</b></p>'+
 '<p class="sub">'+(thisW>lastW?'पिछले हफ़्ते से आगे हो — यही रफ़्तार रखो!':thisW===lastW?'बराबरी पर हो — आज का 1 घंटा तुम्हें आगे करेगा।':'पिछले हफ़्ते से पीछे हो — आज का 1 घंटा शुरू करो, दौड़ फिर पकड़ोगे।')+' कोई झूठी rank नहीं, दौड़ सिर्फ़ खुद से है।</p>';

/* Countdown + Selection Tak plan (exam date student khud bharta hai) */
var dates=read('ssca_exam_date_v1',{});
var examDate=exam?(dates[exam]||''):'';
var daysLeft=null;
if(examDate){daysLeft=Math.ceil((new Date(examDate+'T00:00:00')-new Date(dayKey()+'T00:00:00'))/86400000);}
var examPyqQ=0; if(exam)tests.forEach(function(t){if(t.type==='pyq'&&t.exam===exam)examPyqQ+=(window.testQCount?window.testQCount(t):(t.qids||[]).length);});
var dailyQ=daysLeft&&daysLeft>0?Math.max(20,Math.min(150,Math.ceil(examPyqQ/daysLeft))):null;
var countdown='<h3>⏳ Exam Countdown</h3>'+
 (examDate&&daysLeft!=null&&daysLeft>=0
  ?'<p class="count-big">'+(exam?EXAMS[exam][0]:'परीक्षा')+' में <b>'+daysLeft+' दिन</b> बाकी</p>'
  :'<p>परीक्षा की तारीख़ भरो — countdown और रोज़ का plan अपने-आप बनेगा। तारीख़ हम अंदाज़ से नहीं लिखते।</p>')+
 (exam?'<label>परीक्षा तारीख़ <input type="date" class="sel" id="top10-exam-date" min="'+dayKey()+'" value="'+esc(examDate)+'"></label> ':'<p class="sub">पहले नीचे अपनी भर्ती चुनो — फिर यहाँ परीक्षा तारीख़ भरने का खाना खुलेगा।</p>')+
 (examDate?'<button class="btn ghost small" type="button" id="top10-date-clear">हटाओ</button>':'')+
 (dailyQ?'<div class="selection-plan"><h4> Selection Tak plan</h4><ul>'+
   '<li>रोज़ का लक्ष्य: <b>'+dailyQ+' प्रश्न</b> ('+(exam?EXAMS[exam][0]:'')+' के '+examPyqQ+' PYQ प्रश्न '+daysLeft+' दिन में पूरे)</li>'+
   '<li>रोज़: आज का 1 घंटा (20 तथ्य + 1 test + गलती वापसी)</li>'+
   '<li>'+(daysLeft>60?'पहले syllabus + topic test, आख़िरी 30 दिन सिर्फ़ mock + Revision।':daysLeft>30?'topic test के साथ हफ़्ते में 2 full mock शुरू करो।':'अब सिर्फ़ mock, गलती register और 1-Page Revision — नया विषय नहीं।')+'</li></ul></div>':'');

/* Galti Wapsi */
var galti='<h3>↩ गलती वापसी</h3><p>'+(wrong.length||due
 ?'गलती register में <b>'+wrong.length+' प्रश्न</b>'+(due?', आज <b>'+due+' Revision due</b>':'')+' — कल की गलतियाँ आज सबसे पहले।'
 :'अभी कोई गलती दर्ज नहीं — test देते ही गलत/E प्रश्न यहाँ अपने-आप आएँगे और कल, 3रे व 7वें दिन लौटेंगे।')+'</p>'+
 (wrong.length?'<button class="btn small" type="button" id="galti-btn">गलतियाँ हल करो →</button> ':'')+
 '<a class="btn ghost small" href="progress.html#notebook">गलती register खोलो</a>';

/* Aaj ka 1 Ghanta flow */
var plan=window.Coach&&window.Coach.mergeMissionStates?window.Coach.mergeMissionStates(dayKey()).hour:read('ssca_hour_plan_v1',{date:dayKey(),step:0});
var mtHour=window.Coach&&window.Coach.missionToday?window.Coach.missionToday({track:exam||undefined,attempts:attempts}):null;
var hour='<h3>⏰ आज का 1 घंटा</h3><p>एक बटन — 20 तथ्य + 1 topic test + गलती Revision। सोचना नहीं, बस शुरू करो।'+
 (mtHour?' यह ऊपर वाले आज के mission ('+mtHour.done+'/'+mtHour.total+') का ही छोटा रास्ता है, अलग गिनती नहीं।':'')+'</p>'+
 '<ol class="hour-steps"><li class="'+(plan.step>0?'done':'')+'">20 तथ्य (5 मिनट)</li>'+
 '<li class="'+(plan.step>1?'done':'')+'">1 topic test'+(weak?' ('+esc(window.subjectLabel(weak.s))+')':'')+'</li>'+
 '<li class="'+(plan.step>2?'done':'')+'">गलती Revision ('+wrong.length+' प्रश्न)</li></ol>'+
 ((plan.step>=3||(plan.step===2&&!wrong.length&&!due))?'<p><b>आज का 1 घंटा पूरा! </b>'+(plan.step===2&&!wrong.length&&!due?' गलती/Revision कुछ बाकी नहीं है।':'')+'</p>'
 :'<button class="btn hero-primary" type="button" id="hour-btn">'+(plan.step===0?'▶ आज का 1 घंटा शुरू करो':plan.step===1?'अगला: topic test →':'अगला: गलती Revision →')+'</button>')+
 '<div id="hour-area"></div>';

var part1=document.getElementById('part-aaj');
if(part1){
 part1.innerHTML='<h2 class="sec part-head">1⃣ आज की पढ़ाई</h2><div class="top10-grid">'+
  '<section class="panel mission-main">'+hour+'</section>'+
  '<section class="panel mission-extra">'+countdown+'</section>'+
  '<section class="panel mission-extra">'+weakHtml+'</section>'+
  '<section class="panel mission-extra">'+galti+'</section>'+
  '<section class="panel mission-extra">'+ladder+'</section>'+
  '<section class="panel mission-extra">'+race+'</section></div>';
 var dc=document.getElementById('top10-exam-date');
 if(dc)dc.onchange=function(){if(!exam)return;
  if(dc.value&&dc.value<dayKey()){window.PYQDialog.alert('बीती हुई तारीख़ नहीं चलेगी — आज या आगे की परीक्षा तारीख़ चुनो।');dc.value=examDate;return;}
  dates[exam]=dc.value;write('ssca_exam_date_v1',dates);location.reload();};
 var clr=document.getElementById('top10-date-clear');
 if(clr)clr.onclick=function(){delete dates[exam];write('ssca_exam_date_v1',dates);location.reload();};
 function launchWrong(){
  var btn=document.getElementById('galti-btn'); if(btn){btn.disabled=true;btn.textContent='load हो रहा है…';}
  (window.loadForQids?window.loadForQids(wrong.slice(0,30)):window.loadBank()).then(function(){
   var qs=wrong.map(function(id){return window.BANK_BY_ID[id];}).filter(Boolean).slice(0,30);
   if(!qs.length){location.href='progress.html#notebook';return;}
   window.launchCoachTest('galti-wapsi','गलती वापसी — '+qs.length+' प्रश्न',qs,Math.max(10,qs.length),0.3333,'कल की गलतियाँ आज पहले। Galti loop: कल, फिर 3रे और 7वें दिन।');
  }).catch(function(){location.href='progress.html#notebook';});
 }
 var gb=document.getElementById('galti-btn'); if(gb)gb.onclick=launchWrong;
 var hb=document.getElementById('hour-btn');
 if(hb)hb.onclick=function(){
  if(plan.step===0){
   hb.disabled=true;hb.textContent='तथ्य लोड हो रहे हैं…';
   Promise.all([window.loadBank(),window.loadTestsFull?window.loadTestsFull().catch(function(){}):Promise.resolve(),window.loadHindi?window.loadHindi().catch(function(){}):Promise.resolve()]).then(function(){
    /* Bharti-lock Roz 20 (v183): sirf chuni bharti ke asal PYQ, coach wala
       hi pool + seed — home aur coach ke 20 tathya ek hi. Bharti na chuni
       ho to dusri bharti ke tathya nahi dikhenge, kadam pura nahi ginega.
       Dikhaye gaye tathya ssca_roz20_v1 me gin kar likhe jate hain. */
    var facts=(exam&&window.Coach&&window.Coach.roz20Questions)?window.Coach.roz20Questions(window.BANK,exam,dayKey(),20):[];
    if(!facts.length){
     document.getElementById('hour-area').innerHTML='<p>पहले अपनी भर्ती चुनो — रोज़ के 20 तथ्य सिर्फ़ <b>आपकी भर्ती के अपने असली PYQ</b> से आते हैं, दूसरी भर्ती के नहीं।</p><a class="btn small" href="#onboard">भर्ती चुनो →</a>';
     hb.disabled=false;hb.textContent='▶ आज का 1 घंटा शुरू करो';return;
    }
    var rozSeen=read('ssca_roz20_v1',{});facts.forEach(function(q){rozSeen[q.id]=dayKey();});write('ssca_roz20_v1',rozSeen);
    if(window.Coach&&window.Coach.mergeMissionStates)window.Coach.mergeMissionStates(dayKey());
    document.getElementById('hour-area').innerHTML='<h4>आज के '+facts.length+' तथ्य — '+esc(EXAMS[exam][0])+' के असली PYQ से</h4><ol class="fact-list">'+
     facts.map(function(q){return '<li><b>'+esc(window.displayQ?window.displayQ(q).q:q.q)+'</b><br>उत्तर: '+esc(window.displayQ?window.displayQ(q).options[q.answer]:q.options[q.answer])+'<br><span class="sub">'+esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation)+'</span></li>';}).join('')+
     '</ol><button class="btn" type="button" id="hour-next">तथ्य पढ़ लिए — topic test पर चलो →</button>';
    hb.style.display='none';
    document.getElementById('hour-next').onclick=function(){location.reload();};
   }).catch(function(){hb.disabled=false;hb.textContent='फिर कोशिश करो';});
  }else if(plan.step===1){
   /* Test diye bina kadam pura nahi: wapas aane par aaj ke attempt se tick hoga */
   location.href=weak?('tests.html?type=topic&subject='+weak.s):(exam?('vacancy.html?exam='+exam):'tests.html?type=topic');
  }else{
   if(wrong.length)launchWrong();
   else{location.href='coach.html';}
  }
 };
}

/* Part 3: Revision */
var part3=document.getElementById('part-revision');
if(part3){
 /* v258: khule bade card band box me (Vishal aadesh) — summary par
    naam + hint, kholne par pura card; link/ginati sab barkarar. */
 part3.innerHTML='<h2 class="sec part-head">3⃣ Revision</h2><div class="top10-grid">'+
  '<details class="panel home-box"><summary><b>गलती register</b> <span class="paper-hint">— '+wrong.length+' खुली गलती, खोलो</span></summary><p>'+wrong.length+' खुली गलती — कल, 3रे और 7वें दिन लौटती हैं।</p><a class="btn small" href="progress.html#notebook">खोलो →</a></details>'+
  '<details class="panel home-box"><summary><b>रोज़ 20 तथ्य</b> <span class="paper-hint">— 5 मिनट, खोलो</span></summary><p>'+(exam?esc(EXAMS[exam][0])+' के अपने असली PYQ से 20 तथ्य, 5 मिनट।':'आपकी भर्ती के अपने असली PYQ से 20 तथ्य, 5 मिनट।')+'</p><a class="btn small" href="coach.html#roz20-btn">आज के 20 खोलो →</a></details>'+
  '<details class="panel home-box"><summary><b>1-Page Revision</b> <span class="paper-hint">— हर विषय एक page, खोलो</span></summary><p>हर विषय का एक page — परीक्षा से पहले वाली रात के लिए।</p><a class="btn small" href="revision.html">1-Page खोलो →</a></details>'+
  '<details class="panel home-box"><summary><b>Current Affairs</b> <span class="paper-hint">— महीना-दर-महीना, खोलो</span></summary><p>महीना-दर-महीना, राजस्थान + भारत। World CA नहीं।</p><a class="btn small" href="current-affairs.html">CA page खोलो →</a></details></div>';
}
})();
