/* Top-10 + 3-hisse organisation: Aaj ki Padhai / Meri Bharti / Revision.
   Sab kuch asal progress data se; koi jhoothi rank/date nahi. */
(function(){'use strict';
var EXAMS={suchna:['सूचना सहायक',100],anudeshak:['कंप्यूटर अनुदेशक',200],police:['पुलिस कांस्टेबल',150],patwar:['पटवार',300],vdo:['VDO',200]};
function read(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function esc(s){return window.esc?window.esc(s):String(s==null?'':s);}
function dayKey(t){var d=t?new Date(t):new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
var exam=read('ssca_my_exam_v1',null); if(!EXAMS[exam])exam=null;
var attempts=window.Store?window.Store.attempts():[];
var wrong=window.Store?window.Store.wrongIds():[];
var due=(window.Coach&&window.Coach.dueCount)?window.Coach.dueCount():0;
var tests=window.TESTS||[]; var testById={}; tests.forEach(function(t){testById[t.id]=t;});

/* 9. Morning message */
var h=new Date().getHours();
var greet=h<12?'सुप्रभात':(h<17?'नमस्ते':'शुभ संध्या');
var el=document.getElementById('morning-msg');
if(el)el.innerHTML='<section class="panel morning"><h2>'+greet+'! आज का मिशन तैयार है।</h2><p>'+(attempts.length?'कल की पढ़ाई को आज आगे बढ़ाओ — पहले गलती वापसी, फिर नया टेस्ट।':'पहला कदम: अपनी भर्ती चुनो, फिर "आज का 1 घंटा" दबाओ — सोचना नहीं पड़ेगा।')+'</p></section>';

/* Updates strip */
var up=document.getElementById('updates-strip');
if(up)up.innerHTML='<section class="panel updates"><h3>🆕 नया क्या है</h3><ul>'+
 '<li><b>17 दिसंबर 2026:</b> ⏱ Result पर <b>समय का हिसाब</b> (विषय-वार समय + समय चोर प्रश्न), हल में <b>"बाकी विकल्प गलत क्यों?"</b> बटन, और मेरी भर्ती/प्रगति में <b>सिलेबस कितना हुआ %</b> जुड़ा।</li>' +
 '<li><b>17 दिसंबर 2026:</b> 📲 Website अब <b>App बनकर install</b> होती है — home page पर "App Install करो" बटन। Play Store के बिना, बिल्कुल free, icon home screen पर।</li>' +
 '<li><b>17 दिसंबर 2026:</b> <a href="omr-checker.html">CET OMR Marks Checker</a> जुड़ा — 150 उत्तर भरो, संभावित अंक + PDF scorecard, बिना login/mobile के। Answer key परीक्षा के बाद यहीं लगेगी।</li>' +
 '<li><b>17 दिसंबर 2026:</b> Final audit — सूचना सहायक Mock-2 जुड़ा (कुल 689 टेस्ट), पटवार mock पूरे 150 प्रश्न, VDO mock से reasoning हटाया, दिसंबर CA "अभी चल रहा है" साफ़ लिखा।</li>'+
 '<li><b>17 दिसंबर 2026:</b> वेबसाइट 3 हिस्सों में — आज की पढ़ाई, मेरी भर्ती, Revision। "आज का 1 घंटा", कमज़ोरी कार्ड, Score Ladder, Self-Race और करेंट अफेयर्स का अलग पेज जुड़ा।</li>'+
 '<li><b>17 दिसंबर 2026:</b> नया रूप (redesign) — पहली स्क्रीन पर भर्ती चुनना और आज की पढ़ाई।</li></ul></section>';

/* Weakness */
var weak=null;
if(window.Coach&&window.Coach.subjectStats){
 var stats=window.Coach.subjectStats(attempts);
 Object.keys(stats).forEach(function(s){var d=stats[s];
  if(d.total>=5&&(!weak||d.scorePct<weak.d.scorePct))weak={s:s,d:d};});
}
var weakHtml=weak
 ?'<h3>🎯 मेरी कमज़ोरी: '+esc(window.subjectLabel(weak.s))+'</h3><p>इस विषय में '+weak.d.correct+'/'+weak.d.total+' सही ('+Math.round(weak.d.scorePct*100)+'%) — सबसे कम। आज का टेस्ट यही रखो।</p><a class="btn small" href="tests.html?subject='+weak.s+'">आज का कमज़ोरी टेस्ट →</a>'
 :'<h3>🎯 मेरी कमज़ोरी</h3><p>अभी data नहीं है — एक-दो टेस्ट देते ही सबसे कमज़ोर विषय यहाँ अपने-आप दिखेगा।</p><a class="btn small" href="coach.html">स्तर जाँचो →</a>';

/* Score ladder */
var maxMarks=exam?EXAMS[exam][1]:200;
var bestPct=null;
attempts.forEach(function(a){var t=testById[a.testId];
 if(exam&&t&&t.exam!==exam&&t.exam!=='both')return;
 if(a.percent!=null&&(bestPct==null||a.percent>bestPct))bestPct=a.percent;});
var curMarks=bestPct==null?null:Math.round(bestPct/100*maxMarks);
var steps=[0.4,0.55,0.7,0.85].map(function(f){return Math.round(f*maxMarks);});
var ladder='<h3>🪜 Score Ladder'+(exam?' — '+EXAMS[exam][0]+' ('+maxMarks+' अंक)':'')+'</h3>'+
 (curMarks==null?'<p>पहला मॉक/पेपर देते ही तुम्हारी सीढ़ी यहाँ दिखेगी।</p>'
 :'<p>तुम्हारा सबसे अच्छा स्कोर: <b>'+curMarks+'/'+maxMarks+'</b> ('+bestPct+'%)</p>')+
 '<div class="ladder">'+steps.map(function(s){var done=curMarks!=null&&curMarks>=s;
  return '<span class="rung'+(done?' done':'')+'">'+(done?'✓ ':'')+s+'</span>';}).join('<span class="rung-arrow">→</span>')+'</div>'+
 '<p class="sub">सीढ़ियाँ: '+steps.join(' → ')+' अंक। अगली सीढ़ी ही अगला लक्ष्य है।</p>';

/* Self-race: last 7 din vs usse pehle 7 */
function qCount(from,to){var n=0;attempts.forEach(function(a){var d=dayKey(a.at);
 if(d>=from&&d<=to)n+=(a.correct||0)+(a.wrong||0);});return n;}
var today=new Date();function dk(off){var d=new Date(today);d.setDate(d.getDate()+off);return dayKey(d);}
var thisW=qCount(dk(-6),dk(0)), lastW=qCount(dk(-13),dk(-7));
var race='<h3>🏃 Self-Race — खुद से दौड़</h3><p>पिछले 7 दिन: <b>'+thisW+' प्रश्न</b> • उससे पहले 7 दिन: <b>'+lastW+' प्रश्न</b></p>'+
 '<p class="sub">'+(thisW>lastW?'पिछले हफ़्ते से आगे हो — यही रफ़्तार रखो!':thisW===lastW?'बराबरी पर हो — आज का 1 घंटा तुम्हें आगे करेगा।':'पिछले हफ़्ते से पीछे हो — आज का 1 घंटा शुरू करो, दौड़ फिर पकड़ोगे।')+' कोई झूठी rank नहीं, दौड़ सिर्फ़ खुद से है।</p>';

/* Countdown + Selection Tak plan (exam date student khud bharta hai) */
var dates=read('ssca_exam_date_v1',{});
var examDate=exam?(dates[exam]||''):'';
var daysLeft=null;
if(examDate){daysLeft=Math.ceil((new Date(examDate+'T00:00:00')-new Date(dayKey()+'T00:00:00'))/86400000);}
var examPyqQ=0; if(exam)tests.forEach(function(t){if(t.type==='pyq'&&t.exam===exam)examPyqQ+=t.qids.length;});
var dailyQ=daysLeft&&daysLeft>0?Math.max(20,Math.min(150,Math.ceil(examPyqQ/daysLeft))):null;
var countdown='<h3>⏳ Exam Countdown</h3>'+
 (examDate&&daysLeft!=null&&daysLeft>=0
  ?'<p class="count-big">'+(exam?EXAMS[exam][0]:'परीक्षा')+' में <b>'+daysLeft+' दिन</b> बाकी</p>'
  :'<p>परीक्षा की तारीख़ भरो — countdown और रोज़ का प्लान अपने-आप बनेगा। तारीख़ हम अंदाज़ से नहीं लिखते।</p>')+
 '<label>परीक्षा तारीख़ <input type="date" class="sel" id="top10-exam-date" value="'+esc(examDate)+'"></label> '+
 (examDate?'<button class="btn ghost small" type="button" id="top10-date-clear">हटाओ</button>':'')+
 (dailyQ?'<div class="selection-plan"><h4>🎯 Selection Tak प्लान</h4><ul>'+
   '<li>रोज़ का लक्ष्य: <b>'+dailyQ+' प्रश्न</b> ('+(exam?EXAMS[exam][0]:'')+' के '+examPyqQ+' PYQ प्रश्न '+daysLeft+' दिन में पूरे)</li>'+
   '<li>रोज़: आज का 1 घंटा (20 तथ्य + 1 टेस्ट + गलती वापसी)</li>'+
   '<li>'+(daysLeft>60?'पहले सिलेबस + टॉपिक टेस्ट, आख़िरी 30 दिन सिर्फ़ मॉक + Revision।':daysLeft>30?'टॉपिक टेस्ट के साथ हफ़्ते में 2 फुल मॉक शुरू करो।':'अब सिर्फ़ मॉक, गलती रजिस्टर और 1-Page Revision — नया विषय नहीं।')+'</li></ul></div>':'');

/* Galti Wapsi */
var galti='<h3>↩️ गलती वापसी</h3><p>'+(wrong.length||due
 ?'गलती रजिस्टर में <b>'+wrong.length+' प्रश्न</b>'+(due?', आज <b>'+due+' Revision due</b>':'')+' — कल की गलतियाँ आज सबसे पहले।'
 :'अभी कोई गलती दर्ज नहीं — टेस्ट देते ही गलत प्रश्न यहाँ अपने-आप आएँगे और दो बार सही होने तक लौटेंगे।')+'</p>'+
 (wrong.length?'<button class="btn small" type="button" id="galti-btn">गलतियाँ हल करो →</button> ':'')+
 '<a class="btn ghost small" href="progress.html#notebook">गलती रजिस्टर खोलो</a>';

/* Aaj ka 1 Ghanta flow */
var plan=read('ssca_hour_plan_v1',{});
if(plan.date!==dayKey()){plan={date:dayKey(),step:0};write('ssca_hour_plan_v1',plan);}
var hour='<h3>⏰ आज का 1 घंटा</h3><p>एक बटन — 20 तथ्य + 1 टॉपिक टेस्ट + गलती Revision। सोचना नहीं, बस शुरू करो।</p>'+
 '<ol class="hour-steps"><li class="'+(plan.step>0?'done':'')+'">20 तथ्य (5 मिनट)</li>'+
 '<li class="'+(plan.step>1?'done':'')+'">1 टॉपिक टेस्ट'+(weak?' ('+esc(window.subjectLabel(weak.s))+')':'')+'</li>'+
 '<li class="'+(plan.step>2?'done':'')+'">गलती Revision ('+wrong.length+' प्रश्न)</li></ol>'+
 (plan.step>=3?'<p><b>आज का 1 घंटा पूरा! 🎉</b></p>'
 :'<button class="btn hero-primary" type="button" id="hour-btn">'+(plan.step===0?'▶ आज का 1 घंटा शुरू करो':plan.step===1?'अगला: टॉपिक टेस्ट →':'अगला: गलती Revision →')+'</button>')+
 '<div id="hour-area"></div>';

var part1=document.getElementById('part-aaj');
if(part1){
 part1.innerHTML='<h2 class="sec part-head">1️⃣ आज की पढ़ाई</h2><div class="top10-grid">'+
  '<section class="panel">'+hour+'</section>'+
  '<section class="panel">'+countdown+'</section>'+
  '<section class="panel">'+weakHtml+'</section>'+
  '<section class="panel">'+galti+'</section>'+
  '<section class="panel">'+ladder+'</section>'+
  '<section class="panel">'+race+'</section></div>';
 var dc=document.getElementById('top10-exam-date');
 if(dc)dc.onchange=function(){if(!exam){alert('पहले नीचे अपनी भर्ती चुनो, फिर तारीख़ भरो।');return;}
  dates[exam]=dc.value;write('ssca_exam_date_v1',dates);location.reload();};
 var clr=document.getElementById('top10-date-clear');
 if(clr)clr.onclick=function(){delete dates[exam];write('ssca_exam_date_v1',dates);location.reload();};
 function launchWrong(){
  var btn=document.getElementById('galti-btn'); if(btn){btn.disabled=true;btn.textContent='लोड हो रहा है…';}
  window.loadBank().then(function(){
   var qs=wrong.map(function(id){return window.BANK_BY_ID[id];}).filter(Boolean).slice(0,30);
   if(!qs.length){location.href='progress.html#notebook';return;}
   window.launchCoachTest('galti-wapsi','गलती वापसी — '+qs.length+' प्रश्न',qs,Math.max(10,qs.length),0.3333,'कल की गलतियाँ आज पहले। दो बार सही होने तक ये लौटेंगी।');
  }).catch(function(){location.href='progress.html#notebook';});
 }
 var gb=document.getElementById('galti-btn'); if(gb)gb.onclick=launchWrong;
 var hb=document.getElementById('hour-btn');
 if(hb)hb.onclick=function(){
  if(plan.step===0){
   hb.disabled=true;hb.textContent='तथ्य लोड हो रहे हैं…';
   Promise.all([window.loadBank(),window.loadHindi?window.loadHindi().catch(function(){}):Promise.resolve()]).then(function(){
    var pool=(window.BANK||[]).filter(function(q){return q.source&&q.source!=='practice'&&q.explanation;});
    var seed=dayKey(),s=0;for(var i=0;i<seed.length;i++)s=(s*31+seed.charCodeAt(i))>>>0;
    var facts=[];for(var j=0;j<20&&pool.length;j++){s=(s*1103515245+12345)>>>0;facts.push(pool[s%pool.length]);}
    document.getElementById('hour-area').innerHTML='<h4>आज के 20 तथ्य</h4><ol class="fact-list">'+
     facts.map(function(q){return '<li><b>'+esc(window.displayQ?window.displayQ(q).q:q.q)+'</b><br>उत्तर: '+esc(window.displayQ?window.displayQ(q).options[q.answer]:q.options[q.answer])+'<br><span class="sub">'+esc(q.explanation)+' ('+esc(window.cleanSource ? window.cleanSource(q.source) : q.source)+')</span></li>';}).join('')+
     '</ol><button class="btn" type="button" id="hour-next">तथ्य पढ़ लिए — टॉपिक टेस्ट पर चलो →</button>';
    hb.style.display='none';
    document.getElementById('hour-next').onclick=function(){plan.step=1;write('ssca_hour_plan_v1',plan);location.reload();};
   }).catch(function(){hb.disabled=false;hb.textContent='फिर कोशिश करो';});
  }else if(plan.step===1){
   plan.step=2;write('ssca_hour_plan_v1',plan);
   location.href=weak?('tests.html?subject='+weak.s):(exam?('vacancy.html?exam='+exam):'tests.html?type=topic');
  }else{
   plan.step=3;write('ssca_hour_plan_v1',plan);
   if(wrong.length)launchWrong(); else location.reload();
  }
 };
}

/* Part 3: Revision */
var part3=document.getElementById('part-revision');
if(part3){
 part3.innerHTML='<h2 class="sec part-head">3️⃣ Revision</h2><div class="top10-grid">'+
  '<section class="panel"><h3>📕 गलती रजिस्टर</h3><p>'+wrong.length+' गलत प्रश्न — दो बार सही होने तक लौटते हैं।</p><a class="btn small" href="progress.html#notebook">खोलो →</a></section>'+
  '<section class="panel"><h3>⚡ रोज़ 20 तथ्य</h3><p>सबसे ज़्यादा दोहराए जाने वाले 20 तथ्य, 5 मिनट।</p><a class="btn small" href="coach.html#roz20-btn">आज के 20 खोलो →</a></section>'+
  '<section class="panel"><h3>📄 1-Page Revision</h3><p>हर विषय का एक पेज — परीक्षा से पहले वाली रात के लिए।</p><a class="btn small" href="revision.html">1-Page खोलो →</a></section>'+
  '<section class="panel"><h3>📰 करेंट अफेयर्स</h3><p>महीना-दर-महीना, राजस्थान + भारत। World CA नहीं।</p><a class="btn small" href="current-affairs.html">CA पेज खोलो →</a></section></div>';
}
})();
