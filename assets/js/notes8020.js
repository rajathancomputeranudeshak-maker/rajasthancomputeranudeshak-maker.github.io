/* 80/20 Notes — page-wise, one topic per page. India GK first (weak subject focus). */
(function(){
'use strict';
var ORDER=[
 ['india_polity','भारत राजव्यवस्था','★★★'],['india_history','भारत इतिहास','★★★'],['india_geography','भारत भूगोल','★★★'],['india_science','भारत विज्ञान','★★★'],['science','सामान्य विज्ञान (मक्खन)','★★★'],['india_economy','भारत अर्थव्यवस्था','★★'],
 ['geography','राजस्थान भूगोल','★★★'],['culture','राजस्थान कला-संस्कृति','★★★'],['history','राजस्थान इतिहास','★★★'],['polity','राजव्यवस्था','★★★'],['district','जिला विशेष','★★'],
 ['reasoning','तर्कशक्ति','★★★'],['numeracy','गणित (चुनिंदा)','★★'],['hindi','हिंदी','★★★'],['english','English','★★'],['fundamentals','कंप्यूटर मूलभूत','★★★'],['office','MS Office','★★★'],['programming','Programming','★★★'],['dbms','DBMS','★★★'],['networks','Networks','★★'],['os','OS','★★'],['dsa','DSA','★★'],['security','Network Security','★★'],['sad','System Analysis & Design','★'],['web','Internet/Web/IoT','★★'],['pedagogy','शिक्षाशास्त्र','★★'],['itdev','IT Developments','★'],['economy','राजस्थान अर्थव्यवस्था/योजना','★★'],['current','करेंट अफेयर्स','★★'],['panchayat','पंचायती राज','★★'],['law','कानून (पुलिस)','★★'],['revenue','भूमि अभिलेख/राजस्व','★'],['makkhan','मास्टर चेकलिस्ट','★★']];
function data(k){return (window.NOTES_INDIA&&window.NOTES_INDIA[k])||(window.NOTES&&window.NOTES[k]);}
var app=document.getElementById('notes-app'); if(!app)return;
var heroStats=document.getElementById('notes-hero-stats');
if(heroStats){
 var avail=ORDER.filter(function(o){return data(o[0]);});
 var secs=0,pts=0;avail.forEach(function(o){var d=data(o[0]);secs+=d.sections.length;d.sections.forEach(function(s){pts+=s.points.length;});});
 heroStats.innerHTML='<div class="hero-stats"><div class="hstat"><b>'+avail.length+'</b><span>विषय</span></div><div class="hstat"><b>'+secs+'</b><span>पेज (टॉपिक)</span></div><div class="hstat"><b>'+pts+'</b><span>शॉर्ट नोट पॉइंट</span></div></div>';
}
var cur=ORDER[0][0], page=0, PER=12; function pages(d){var out=[];d.sections.forEach(function(sec){for(var i=0;i<sec.points.length;i+=PER)out.push({h:sec.h,points:sec.points.slice(i,i+PER)});});return out;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function render(){
 var chips=ORDER.filter(function(o){return data(o[0]);}).map(function(o){
  return '<button class="chip'+(o[0]===cur?' active':'')+'" data-sub="'+o[0]+'" style="margin:3px">'+o[2]+' '+o[1]+'</button>';}).join('');
 var d=data(cur), PGS=pages(d), total=PGS.length; if(page>=total)page=total-1; if(page<0)page=0;
 var s=PGS[page];
 var topics=PGS.map(function(x,i){return '<button class="chip'+(i===page?' active':'')+'" data-page="'+i+'" style="margin:2px;font-size:.85em">'+(i+1)+'. '+esc(x.h)+'</button>';}).join('');
 app.innerHTML='<div class="panel"><h2>विषय चुनें (80/20 क्रम — भारत GK पहले)</h2><label>विषय: <select id="n-subsel" class="sel">'+ORDER.filter(function(o){return data(o[0]);}).map(function(o){return '<option value="'+o[0]+'"'+(o[0]===cur?' selected':'')+'>'+o[2]+' '+o[1]+'</option>';}).join('')+'</select></label><details><summary>सभी विषय बटन से चुनो</summary><div>'+chips+'</div></details></div>'
 +'<div class="panel"><h2>'+esc(d.title)+'</h2><div>'+topics+'</div>'
 +'<h3 style="margin-top:14px">पेज '+(page+1)+' / '+total+' — '+esc(s.h)+'</h3><ul>'
 +s.points.map(function(p){return '<li style="margin:8px 0;line-height:1.7">'+esc(p)+'</li>';}).join('')+'</ul>'
 +'<div style="display:flex;justify-content:space-between;margin-top:16px">'
 +'<button class="btn" id="n-prev" '+(page===0?'disabled':'')+'>← पिछला पेज</button>'
 +'<span>पेज '+(page+1)+' / '+total+'</span>'
 +'<button class="btn" id="n-next" '+(page>=total-1?'disabled':'')+'>अगला पेज →</button></div></div>';
 var sel=document.getElementById('n-subsel'); if(sel)sel.onchange=function(){cur=sel.value;page=0;render();}; app.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){cur=b.dataset.sub;page=0;render();window.scrollTo(0,0);};});
 app.querySelectorAll('[data-page]').forEach(function(b){b.onclick=function(){page=+b.dataset.page;render();};});
 var pv=document.getElementById('n-prev'),nx=document.getElementById('n-next');
 if(pv)pv.onclick=function(){page--;render();window.scrollTo(0,0);};
 if(nx)nx.onclick=function(){page++;render();window.scrollTo(0,0);};
}
render();
})();
