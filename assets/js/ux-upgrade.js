/* UX upgrade: onboarding, daily habit hub. Sirf maujuda data/progress use hota hai. */
(function(){'use strict';
var EXAMS=(window.VACANCY_ORDER||['suchna','anudeshak','police','patwar','vdo']).map(function(k){return [k,window.VACANCIES?window.VACANCIES[k].label:k];});
function read(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function dayKey(t){var d=t?new Date(t):new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
/* Exam chunav sync: home (ssca_my_exam_v1) <-> Selection Coach profile
   (ssca_coach_profile_v1.track) — ek jagah badlo, dusri jagah automatic. */
function validExam(e){return EXAMS.some(function(x){return x[0]===e;});}
function syncCoach(exam){
 if(!validExam(exam))return;
 var p=read('ssca_coach_profile_v1',null)||{};
 p.track=exam; if(!p.hours)p.hours=4;
 if(!p.startDate)p.startDate=dayKey();
 write('ssca_coach_profile_v1',p);
}
var myExamRaw=null; try{myExamRaw=localStorage.getItem('ssca_my_exam_v1');}catch(e){}
var myExam=read('ssca_my_exam_v1',null);
if(!validExam(myExam)){
 myExam=null;
 /* Home par kabhi chuna hi nahi (key absent) aur coach me pehle se hai
    to coach wala chunav home par le aao. Explicit null = user ne
    'bharti badlo' kiya hai, use wapas mat lao. */
 if(myExamRaw===null){
  var cp=read('ssca_coach_profile_v1',null);
  if(cp&&validExam(cp.track)){myExam=cp.track;write('ssca_my_exam_v1',myExam);}
 }
}else{
 syncCoach(myExam); /* purana mismatch ho to home ka chunav coach me pakka karo */
}
var ob=document.getElementById('onboard');
function renderOnboard(){
 if(!ob)return;
 if(myExam){var label=(EXAMS.filter(function(e){return e[0]===myExam;})[0]||[])[1]||myExam;
  ob.innerHTML='<section class="panel onboard"><h2>तुम्हारी भर्ती: '+label+'</h2><p>पहला कदम: स्तर जाँच (डायग्नोस्टिक) → notes → एक topic test। स्तर के हिसाब से test कोच बताएगा।</p><div class="btn-row"><a class="btn" href="vacancy.html?exam='+myExam+'">मेरी भर्ती के test</a><a class="btn ghost" href="coach.html">स्तर जाँचो</a><button class="btn ghost" id="ob-change" type="button">भर्ती बदलो</button></div></section>';
  document.getElementById('ob-change').onclick=function(){myExam=null;write('ssca_my_exam_v1',null);renderOnboard();};
 }else{
  ob.innerHTML='<section class="panel onboard"><h2>किस भर्ती की तैयारी कर रहे हो?</h2><p>एक चुनो — उसी के test और रोज़ का plan सबसे ऊपर दिखेगा। बाद में बदल सकते हो।</p><div class="btn-row">'+EXAMS.map(function(e){return '<button class="btn ghost ob-exam" data-exam="'+e[0]+'" type="button">'+e[1]+'</button>';}).join('')+'</div><p class="sub">PYQ = पिछले साल के असली पेपर • GK Hub = सामान्य ज्ञान के mock • चयन कोच = रोज़ का plan बनाने वाला सहायक</p></section>';
  ob.querySelectorAll('.ob-exam').forEach(function(b){b.onclick=function(){myExam=b.dataset.exam;write('ssca_my_exam_v1',myExam);syncCoach(myExam);renderOnboard();};});
 }
}
renderOnboard();

var hub=document.getElementById('daily-hub'); if(!hub)return;
/* v410: coach-core idle par aata hai — tab tak jhootha mission 0/0 nahi,
   imaandar placeholder. Coach aane par home.js is file ko dobara chalata hai. */
if(!window.Coach){hub.innerHTML='<section class="panel daily-hub"><h2>आज का mission</h2><p class="sub">Mission load हो रहा है…</p></section>';return;}
var attempts=(window.Store?window.Store.attempts():[]);
var streak=(window.Coach&&window.Coach.streak)?window.Coach.streak(attempts,dayKey()):0;
var today=dayKey(), doneToday=attempts.filter(function(a){return dayKey(a.at)===today;}).length;
var galti=window.Coach&&window.Coach.galtiState?window.Coach.galtiState():{open:0,due:0};
var wrong=galti.open;
/* Ek canonical mission (coach wala hi): home par alag /3 ginati nahi.
   Purane daily/hour kadam Coach.mergeMissionStates se mirror hote hain. */
var mt=window.Coach&&window.Coach.missionToday?window.Coach.missionToday({track:myExam||undefined,attempts:attempts}):null;
var missionItems=mt?mt.items:[];
var doneCount=mt?mt.done:0, missionTotal=mt?mt.total:0;
function missionLink(item){
 if(item.kind==='roz20')return 'coach.html#roz20-btn';
 if(item.kind==='study')return 'tests.html?type=topic&subject='+item.subject+(myExam?'&exam='+myExam:'');
 /* Revision kadam asal attempt se pura hota hai (v168): notebook sirf
    dekhne se nahi — galti ho to wrong-retry, warna coach revision. */
 if(item.kind==='revision')return galti.open>0?'test.html?id=wrong-retry':'coach.html';
 if(item.kind==='typing')return 'coach.html#typing';
 if(item.kind==='mock')return 'tests.html?type=mock'+(myExam?'&exam='+myExam:'');
 return 'coach.html';
}
var tasks=missionItems.map(function(item){
 var label=item.kind==='study'?item.title+': '+window.subjectLabel(item.subject):item.title;
 if(item.kind==='revision')label+=' ('+galti.open+' गलती खुले, '+galti.due+' आज due)';
 return [item.id,label+' — '+item.detail,missionLink(item),window.Coach.missionItemDone(item,mt.ctx)];
});
/* Score graph: last 10 attempts percent, inline SVG */
var last=attempts.slice(-10);
var graph='';
if(last.length){
 var lo=Math.min(0,Math.min.apply(null,last.map(function(a){return a.percent||0;})));
 lo=Math.max(-50,Math.floor(lo/10)*10);
 var yOf=function(p){return 8+(100-Math.max(lo,Math.min(100,p)))/(100-lo)*58;};
 var pts=last.map(function(a,i){var x=last.length===1?150:18+i*(264/(last.length-1));return {x:x,y:yOf(a.percent||0),p:a.percent||0};});
 graph='<svg viewBox="0 0 300 84" class="score-graph" role="img" aria-label="स्कोर ग्राफ">'
  +'<line x1="10" x2="290" y1="'+yOf(0)+'" y2="'+yOf(0)+'" stroke-dasharray="4 3" class="graph-zero"/>'
  +'<text x="12" y="'+(yOf(0)-3)+'" class="graph-label">0%</text>'
  +'<polyline fill="none" points="'+pts.map(function(q){return q.x+','+q.y;}).join(' ')+'"/>'
  +pts.map(function(q){return '<circle cx="'+q.x+'" cy="'+q.y+'" r="4"'+(q.p<0?' class="graph-neg"':'')+'><title>'+q.p+'%</title></circle>'
    +'<text x="'+q.x+'" y="'+(q.y+(q.p<0?13:-8))+'" text-anchor="middle" class="graph-label">'+Math.round(q.p)+'%</text>';}).join('')
  +'</svg><p class="sub">आख़िरी '+last.length+' test का स्कोर %। 0% से नीचे (लाल बिंदु) मतलब negative marking में अंक कटे — अगली बार अंदाज़ा लगाने की जगह विकल्प E / प्रश्न छोड़ना बेहतर रहेगा।</p>';
}else graph='<p class="sub">पहला test देते ही यहाँ स्कोर ग्राफ बनेगा।</p>';
var encourage=attempts.length===0?'पहला कदम आज ही उठाओ — एक छोटा test ही शुरुआत है।':streak>=3?'लगातार '+streak+' दिन! यही रफ़्तार Selection तक ले जाती है।':doneToday>0?'आज पढ़ाई हो चुकी है — mission पूरा करके दिन पक्का करो।':'कल की पढ़ाई को आज आगे बढ़ाओ, streak मत टूटने दो।';
hub.innerHTML='<section class="panel daily-hub"><h2> '+streak+' दिन की streak • आज का mission '+doneCount+'/'+missionTotal+'</h2><p class="encourage">'+encourage+'</p>'
+(doneCount<missionTotal?'<p class="sub">आज का mission बाकी है — कोच वाला ही mission, यहाँ भी वही गिनती।</p>':'<p class="sub">आज का mission पूरा! कल फिर मिलते हैं।</p>')
+'<ul class="mission-list">'+tasks.map(function(t){return '<li><span class="mission-status">'+(t[3]?'':'○')+'</span> '+t[1]+' <a href="'+t[2]+'">खोलो →</a></li>';}).join('')+'</ul><p class="sub">टिक भरना नहीं है — काम होते ही mission अपने आप पूरा दिखेगा।</p>'
+graph
+'<p class="sub">रैंक/percentile नहीं दिखाया जाता — सबके अंक एक जगह नहीं गिने जाते, इसलिए झूठी रैंक नहीं बनाई गई। अपनी प्रगति ऊपर ग्राफ में देखो।</p></section>';
})();
