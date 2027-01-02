/* 80/20 Notes — page-wise, one topic per page. India GK first (weak subject focus). */
(function(){
'use strict';
var ORDER=[
 ['india_polity','भारत राजव्यवस्था','★★★'],['india_history','भारत इतिहास','★★★'],['india_geography','भारत भूगोल','★★★'],['india_science','भारत विज्ञान','★★★'],['science','सामान्य विज्ञान (मक्खन)','★★★'],['india_economy','भारत अर्थव्यवस्था','★★'],
 ['geography','राजस्थान भूगोल','★★★'],['culture','राजस्थान कला-संस्कृति','★★★'],['history','राजस्थान इतिहास','★★★'],['polity','राजव्यवस्था','★★★'],['district','जिला विशेष','★★'],
 ['reasoning','तर्कशक्ति','★★★'],['numeracy','गणित एवं DI','★★'],['hindi','हिंदी','★★★'],['english','English','★★'],['fundamentals','कंप्यूटर मूलभूत','★★★'],['office','MS Office','★★★'],['programming','Programming','★★★'],['dbms','DBMS','★★★'],['networks','Networks','★★'],['os','OS','★★'],['dsa','DSA','★★'],['security','Network Security','★★'],['sad','System Analysis & Design','★'],['web','Internet/Web/IoT','★★'],['pedagogy','शिक्षाशास्त्र','★★'],['itdev','IT Developments','★'],['economy','राजस्थान अर्थव्यवस्था/योजना','★★'],['current','Current Affairs','★★'],['panchayat','पंचायती राज','★★'],['law','कानून (पुलिस)','★★'],['revenue','भूमि अभिलेख/राजस्व','★'],['makkhan','मास्टर चेकलिस्ट','★★']];
function data(k){return (window.NOTES_INDIA&&window.NOTES_INDIA[k])||(window.NOTES&&window.NOTES[k]);}
var app=document.getElementById('notes-app'); if(!app)return;
var heroStats=document.getElementById('notes-hero-stats');
if(heroStats){
 var avail=ORDER.filter(function(o){return data(o[0]);});
 var secs=0,pts=0;avail.forEach(function(o){var d=data(o[0]);var cp=cleanPoints(d);secs+=cp.length;cp.forEach(function(s){pts+=s.points.length;});});
 heroStats.innerHTML='<div class="hero-stats"><div class="hstat"><b>'+avail.length+'</b><span>विषय</span></div><div class="hstat"><b>'+secs+'</b><span>page (topic)</span></div><div class="hstat"><b>'+pts+'</b><span>शॉर्ट नोट पॉइंट</span></div></div>';
}
var cur=ORDER[0][0], page=0, PER=12, lastQuery='';
var hashSub=(location.hash||'').replace('#',''); if(hashSub&&data(hashSub))cur=hashSub;
function bookmarks(){try{var v=JSON.parse(localStorage.getItem('ssca_notes_bookmarks_v1')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
function saveBookmarks(b){try{localStorage.setItem('ssca_notes_bookmarks_v1',JSON.stringify(b.slice(0,100)));}catch(e){}}
var ROMAN_MAP={jheel:'झील',nadi:'नदी',anuchhed:'अनुच्छेद',samvidhan:'संविधान',rajasthan:'राजस्थान',bharat:'भारत',itihaas:'इतिहास',itihas:'इतिहास',bhugol:'भूगोल',ganit:'गणित',hindi:'हिंदी',vigyan:'विज्ञान',yojana:'योजना',kila:'किला',mela:'मेला',nritya:'नृत्य',lok:'लोक',janajati:'जनजाति',pahar:'पहाड़',parvat:'पर्वत',jila:'जिला',zila:'जिला',samiti:'समिति',andolan:'आंदोलन',yuddh:'युद्ध',sangram:'संग्राम',rajdhani:'राजधानी',bhasha:'भाषा',boli:'बोली',tyohar:'त्योहार',vastra:'वस्त्र',aabhushan:'आभूषण',chitra:'चित्र',mandir:'मंदिर',sant:'संत',sampraday:'सम्प्रदाय'};
function normTxt(s){return String(s).toLowerCase().replace(/[़ँ]/g,'').replace(/ं/g,'न').replace(/\s+/g,' ');}
function searchNotes(q){
 q=normTxt(q.trim()); if(q.length<2)return{total:0,hits:[]};
 var words=q.split(' ').map(function(w){return ROMAN_MAP[w]?normTxt(ROMAN_MAP[w]):w;}), out=[];
 ORDER.forEach(function(o){var d=data(o[0]); if(!d)return;
  d.sections.forEach(function(sec,si){sec.points.forEach(function(p){
   var hay=normTxt(o[1]+' '+sec.h+' '+p);
   if(words.every(function(w){return hay.indexOf(w)!==-1;}))
    out.push({sub:o[0],label:o[1],sec:si,h:sec.h,point:p});
  });});
 });
 return{total:out.length,hits:out.slice(0,30)};
}
function partCount(n){return Math.max(1,Math.ceil(n/PER));}
function gotoSection(sub,secIdx){
 cur=sub; var d=data(cur), acc=0, target=0;
 for(var i=0;i<d.sections.length;i++){var n=partCount(d.sections[i].points.length);
  if(i===secIdx){target=acc;break;} acc+=n;}
 page=target; render(); window.scrollTo(0,0);
} function cleanPoints(d){/* v301: ek hi bullet do baar na dikhe; Hindi spacing (space pehle comma/danda baad) saaf */
 var seen={},out=[];
 d.sections.forEach(function(sec){var pts=[];
  sec.points.forEach(function(p){var t=String(p).replace(/\s+/g,' ').replace(/\s+([।,;:!?])/g,'$1').trim();
   if(t&&!seen[t]){seen[t]=1;pts.push(t);}});
  if(pts.length)out.push({h:sec.h,points:pts});});
 return out;}
function pages(d){var out=[];cleanPoints(d).forEach(function(sec,si){var n=sec.points.length,parts=partCount(n),base=Math.floor(n/parts),rem=n%parts,start=0;
 for(var pi=0;pi<parts;pi++){var size=base+(pi<rem?1:0);out.push({h:sec.h+(parts>1?' (भाग '+(pi+1)+'/'+parts+')':''),secH:sec.h,secIdx:si,points:sec.points.slice(start,start+size)});start+=size;}});return out;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function render(){
 var chips=ORDER.filter(function(o){return data(o[0]);}).map(function(o){
  return '<button class="chip'+(o[0]===cur?' active':'')+'" data-sub="'+o[0]+'" style="margin:3px">'+o[2]+' '+o[1]+'</button>';}).join('');
 var d=data(cur), PGS=pages(d), total=PGS.length; if(page>=total)page=total-1; if(page<0)page=0;
 var s=PGS[page];
 var topics=PGS.map(function(x,i){return '<button class="chip'+(i===page?' active':'')+'" data-page="'+i+'" style="margin:2px;font-size:.85em">'+(i+1)+'. '+esc(x.h)+'</button>';}).join('');
 var bm=bookmarks();
 var bmHtml=bm.length?'<div class="panel"><h2> मेरे Bookmark ('+bm.length+')</h2>'+bm.map(function(b,i){
   return '<button class="note-hit" data-bm="'+i+'"><b>'+esc(b.label)+'</b> — '+esc(b.h)+'<br><small>'+esc(b.point||'')+'</small></button>';
 }).join('')+'</div>':'';
 app.innerHTML='<div class="panel"><h2> notes में खोजो</h2><div class="notes-tools">'+
  '<input type="search" id="n-search" value="'+esc(lastQuery)+'" placeholder="शब्द लिखो — जैसे: अनुच्छेद 370, झील, संधि" aria-label="notes खोजो">'+
  '<span class="sub" id="n-search-count"></span></div><div id="n-results"></div></div>'+bmHtml+
  '<div class="panel"><h2>विषय चुनें (80/20 क्रम — भारत GK पहले)</h2><label>विषय: <select id="n-subsel" class="sel">'+ORDER.filter(function(o){return data(o[0]);}).map(function(o){return '<option value="'+o[0]+'"'+(o[0]===cur?' selected':'')+'>'+o[2]+' '+o[1]+'</option>';}).join('')+'</select></label><details><summary>सभी विषय बटन से चुनो</summary><div>'+chips+'</div></details></div>'
 +'<div class="panel"><h2>'+esc(d.title)+'</h2><div>'+topics+'</div>'
 +'<h3 style="margin-top:14px">page '+(page+1)+' / '+total+' — '+esc(s.h)+'</h3>'+
 '<p><button class="btn ghost small" id="n-bookmark" type="button"> इस page को Bookmark करो</button></p><ul>'
 +s.points.map(function(p){return '<li style="margin:8px 0;line-height:1.7">'+esc(p)+'</li>';}).join('')+'</ul>'
 +'<div style="display:flex;justify-content:space-between;margin-top:16px">'
 +'<button class="btn" id="n-prev" '+(page===0?'disabled':'')+'>← पिछला page</button>'
 +'<span>page '+(page+1)+' / '+total+'</span>'
 +'<button class="btn" id="n-next" '+(page>=total-1?'disabled':'')+'>अगला page →</button></div></div>';
 var searchEl=document.getElementById('n-search');
 if(searchEl){var runSearch=function(){
  lastQuery=searchEl.value;
  var res=searchNotes(searchEl.value), hits=res.hits;
  document.getElementById('n-search-count').textContent=searchEl.value.trim().length<2?'':res.total+' परिणाम'+(res.total>hits.length?' (पहले '+hits.length+' दिख रहे हैं — शब्द और जोड़ो)':'');
  document.getElementById('n-results').innerHTML=hits.map(function(h,i){
   return '<button class="note-hit" data-hit="'+i+'"><b>'+esc(h.label)+'</b> — '+esc(h.h)+'<br>'+esc(h.point)+'</button>';
  }).join('')||(searchEl.value.trim().length>=2?'<p class="sub">कोई नोट नहीं मिला — शब्द बदलकर देखो।</p>':'');
  app.querySelectorAll('[data-hit]').forEach(function(b){b.onclick=function(){var h=hits[+b.dataset.hit];gotoSection(h.sub,h.sec);};});
 };searchEl.oninput=runSearch;if(lastQuery.trim().length>=2)runSearch();}
 app.querySelectorAll('[data-bm]').forEach(function(b){b.onclick=function(){var x=bookmarks()[+b.dataset.bm];if(x)gotoSection(x.sub,x.sec);};});
 var bmBtn=document.getElementById('n-bookmark');
 if(bmBtn)bmBtn.onclick=function(){
  var label=(ORDER.filter(function(o){return o[0]===cur;})[0]||[])[1]||cur;
  var list=bookmarks().filter(function(x){return !(x.sub===cur&&x.h===s.secH);});
  list.unshift({sub:cur,label:label,sec:s.secIdx,h:s.secH,point:(s.points[0]||'').slice(0,120),at:Date.now()});
  saveBookmarks(list); bmBtn.textContent='✓ Bookmark हो गया';
 };
 var sel=document.getElementById('n-subsel'); if(sel)sel.onchange=function(){cur=sel.value;page=0;render();}; app.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){cur=b.dataset.sub;page=0;render();window.scrollTo(0,0);};});
 app.querySelectorAll('[data-page]').forEach(function(b){b.onclick=function(){page=+b.dataset.page;render();};});
 var pv=document.getElementById('n-prev'),nx=document.getElementById('n-next');
 if(pv)pv.onclick=function(){page--;render();window.scrollTo(0,0);};
 if(nx)nx.onclick=function(){page++;render();window.scrollTo(0,0);};
}
render();
})();
