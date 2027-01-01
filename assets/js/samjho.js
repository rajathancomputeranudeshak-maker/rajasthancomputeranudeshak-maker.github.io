/* Samjho section — 10 study tareeke, apne notes data se. ChatGPT/AI nahi,
   AI prashn nahi. Quiz asal PYQ test par jaata hai. */
(function(){
'use strict';
var app=document.getElementById('samjho-app'); if(!app)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function subjects(){
  var out=[],seen={};
  [window.NOTES_INDIA,window.NOTES].forEach(function(src){
    if(!src)return;
    Object.keys(src).forEach(function(k){
      var d=src[k];
      if(seen[k]||!d||!d.sections||!d.sections.length)return;
      seen[k]=1; out.push({k:k,title:d.title||k,sections:d.sections});
    });
  });
  return out;
}
var SUBS=subjects();
if(!SUBS.length){app.innerHTML='';return;}
var MODES=[
 ['eli5','आसान भाषा','मुश्किल topic बिल्कुल आसान शब्दों में, एक-एक point'],
 ['8020','80/20','सबसे ज़्यादा पूछे जाने वाले topic पहले'],
 ['sticky','Sticky Note','अपने revision card बनाओ, phone में saved'],
 ['feynman','Feynman','खुद समझाकर लिखो, फिर notes से मिलाओ'],
 ['mindmap','Mind Map','Topic की शाखाएँ एक नज़र में'],
 ['quiz','Quiz Me','उसी विषय के असली PYQ test दो'],
 ['onepage','One Page Note','पूरा topic एक page में revision'],
 ['first','First Principle','बुनियाद से कदम-दर-कदम समझो'],
 ['socrates','Socrates','सवाल पूछ-पूछकर doubt साफ़ करो'],
 ['schematic','Schematic','Table में topic का ढाँचा देखो']
];
var mode='eli5', sub=SUBS[0].k, sec=0, step=0;
function curSub(){return SUBS.filter(function(s){return s.k===sub;})[0]||SUBS[0];}
function curSec(){var s=curSub();return s.sections[Math.min(sec,s.sections.length-1)];}
function stickies(){try{var v=JSON.parse(localStorage.getItem('ssca_sticky_v1')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
function saveStickies(v){try{localStorage.setItem('ssca_sticky_v1',JSON.stringify(v));}catch(e){}}

function pointsHtml(points){
  return '<ul class="samjho-points">'+points.map(function(p,i){
    return '<li>'+esc(p)+' <button type="button" class="samjho-pin" data-pin="'+i+'" aria-label="Sticky note me jodo">📌</button></li>';
  }).join('')+'</ul>';
}
function body(){
  var s=curSub(), c=curSec(), pts=c.points||[];
  if(mode==='eli5'){
    var i=Math.min(step,pts.length-1);
    return '<p class="samjho-big">'+esc(pts[i]||'')+'</p>'+
      '<p class="samjho-count">Point '+(i+1)+' / '+pts.length+'</p>'+
      '<div class="samjho-row"><button type="button" data-act="prev"'+(i===0?' disabled':'')+'>← पिछला</button>'+
      '<button type="button" data-act="next"'+(i>=pts.length-1?' disabled':'')+'>अगला →</button></div>';
  }
  if(mode==='8020'){
    return '<p>नीचे 80/20 notes में वही topic सबसे पहले हैं जिनसे सबसे ज़्यादा PYQ आते हैं। विषय चुनकर सीधे पढ़ो:</p>'+
      '<div class="samjho-chips">'+SUBS.map(function(x){
        return '<a class="samjho-chip" href="notes.html#'+esc(x.k)+'">'+esc(x.title.split('—')[0].trim())+'</a>';
      }).join('')+'</div>';
  }
  if(mode==='sticky'){
    var st=stickies();
    return '<p>किसी भी point के 📌 पर दबाओ, वो यहाँ card बनकर saved रहेगा।</p>'+pointsHtml(pts)+
      '<h3>मेरे Sticky Note ('+st.length+')</h3>'+
      (st.length?'<div class="samjho-cards">'+st.map(function(t,i){
        return '<div class="samjho-card">'+esc(t)+'<button type="button" data-del="'+i+'" aria-label="Hatao">✕</button></div>';
      }).join('')+'</div>':'<p>अभी कोई card नहीं है।</p>');
  }
  if(mode==='feynman'){
    return '<p><b>'+esc(c.h)+'</b> को अपने शब्दों में, जैसे किसी दोस्त को समझा रहे हो, यहाँ लिखो:</p>'+
      '<textarea id="samjho-write" rows="5" placeholder="अपने शब्दों में समझाओ..."></textarea>'+
      '<div class="samjho-row"><button type="button" data-act="check">Notes से मिलाओ</button></div>'+
      '<div id="samjho-check"></div>';
  }
  if(mode==='mindmap'){
    return '<div class="samjho-map"><b>'+esc(s.title)+'</b><ul>'+
      s.sections.map(function(x,i){return '<li><button type="button" data-sec="'+i+'">'+esc(x.h)+'</button> <span>('+(x.points||[]).length+' point)</span></li>';}).join('')+
      '</ul></div><p>राजस्थान भूगोल का पूरा नक्शा: <a href="rajasthan-map.html">Rajasthan Map खोलो</a></p>';
  }
  if(mode==='quiz'){
    return '<p>पढ़ने के बाद जाँच असली PYQ से ही होगी — AI प्रश्न नहीं।</p>'+
      '<div class="samjho-row"><a class="samjho-btn" href="tests.html">विषय के test दो</a>'+
      '<a class="samjho-btn" href="meri-padhai.html">गलती खाता देखो</a></div>';
  }
  if(mode==='onepage'){
    return '<div class="samjho-onepage"><h3>'+esc(s.title)+' — '+esc(c.h)+'</h3>'+pointsHtml(pts)+'</div>'+
      '<p>हर विषय का 1-page revision: <a href="revision.html">1-Page Revision खोलो</a></p>';
  }
  if(mode==='first'){
    return '<p>बुनियाद से शुरू करो — हर कदम पिछले कदम पर टिका है:</p><ol class="samjho-points">'+
      pts.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ol>';
  }
  if(mode==='socrates'){
    var qs=['"'+c.h+'" क्या है, अपने शब्दों में?','ये क्यों ज़रूरी है — परीक्षा में कैसे पूछा जाता है?','इसका एक उदाहरण दो।','इसमें सबसे आम गलती क्या होती है?'];
    return qs.map(function(q,i){
      return '<div class="samjho-q"><p><b>सवाल '+(i+1)+':</b> '+esc(q)+'</p>'+
        '<button type="button" data-reveal="'+i+'">जवाब notes में देखो</button>'+
        '<div class="samjho-ans" id="samjho-ans-'+i+'" hidden>'+pointsHtml(pts)+'</div></div>';
    }).join('');
  }
  if(mode==='schematic'){
    return '<div class="samjho-tablewrap"><table class="samjho-table"><thead><tr><th>Topic</th><th>Point</th><th>पहला मुख्य तथ्य</th></tr></thead><tbody>'+
      s.sections.map(function(x,i){
        return '<tr><td><button type="button" data-sec="'+i+'">'+esc(x.h)+'</button></td><td>'+(x.points||[]).length+'</td><td>'+esc((x.points||[])[0]||'')+'</td></tr>';
      }).join('')+'</tbody></table></div>';
  }
  return '';
}
function render(){
  var s=curSub();
  app.innerHTML=
   '<h2>समझो — 10 तरीक़े, एक ही topic</h2>'+
   '<p class="samjho-sub">ChatGPT नहीं चाहिए। यही notes, यही असली PYQ — बस पढ़ने का तरीक़ा बदलो।</p>'+
   '<div class="samjho-modes" role="tablist">'+MODES.map(function(m){
      return '<button type="button" role="tab" aria-selected="'+(mode===m[0])+'" class="samjho-mode'+(mode===m[0]?' on':'')+'" data-mode="'+m[0]+'"><b>'+esc(m[1])+'</b><span>'+esc(m[2])+'</span></button>';
    }).join('')+'</div>'+
   '<div class="samjho-row"><label>विषय <select id="samjho-sub">'+SUBS.map(function(x){
      return '<option value="'+esc(x.k)+'"'+(x.k===sub?' selected':'')+'>'+esc(x.title)+'</option>';
    }).join('')+'</select></label>'+
   '<label>Topic <select id="samjho-sec">'+s.sections.map(function(x,i){
      return '<option value="'+i+'"'+(i===sec?' selected':'')+'>'+esc(x.h)+'</option>';
    }).join('')+'</select></label></div>'+
   '<div class="samjho-body">'+body()+'</div>';
  bind();
}
function bind(){
  app.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){mode=b.getAttribute('data-mode');step=0;render();};});
  var ss=document.getElementById('samjho-sub');
  if(ss)ss.onchange=function(){sub=ss.value;sec=0;step=0;render();};
  var sc=document.getElementById('samjho-sec');
  if(sc)sc.onchange=function(){sec=+sc.value;step=0;render();};
  app.querySelectorAll('[data-sec]').forEach(function(b){b.onclick=function(){sec=+b.getAttribute('data-sec');step=0;mode='eli5';render();};});
  app.querySelectorAll('[data-pin]').forEach(function(b){b.onclick=function(){
    var p=(curSec().points||[])[+b.getAttribute('data-pin')]; if(!p)return;
    var st=stickies(); if(st.indexOf(p)===-1){st.push(p);saveStickies(st);}
    b.textContent='✅';
  };});
  app.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){
    var st=stickies(); st.splice(+b.getAttribute('data-del'),1); saveStickies(st); render();
  };});
  app.querySelectorAll('[data-reveal]').forEach(function(b){b.onclick=function(){
    var d=document.getElementById('samjho-ans-'+b.getAttribute('data-reveal'));
    if(d){d.hidden=!d.hidden;}
  };});
  app.querySelectorAll('[data-act]').forEach(function(b){b.onclick=function(){
    var a=b.getAttribute('data-act');
    if(a==='next'){step++;render();}
    if(a==='prev'){step=Math.max(0,step-1);render();}
    if(a==='check'){
      var t=(document.getElementById('samjho-write')||{}).value||'';
      var pts=curSec().points||[];
      var words={};
      pts.join(' ').split(/[\s,।:;()\-–—]+/).forEach(function(w){if(w.length>3)words[w]=1;});
      var hit=Object.keys(words).filter(function(w){return t.indexOf(w)!==-1;}).length;
      var box=document.getElementById('samjho-check');
      if(box)box.innerHTML='<p>तुमने notes के <b>'+hit+'</b> मुख्य शब्द अपने आप लिखे। अब नीचे के point से मिलाओ — जो छूटा, वही कमज़ोर हिस्सा है:</p>'+pointsHtml(pts);
      bindPinsOnly();
    }
  };});
}
function bindPinsOnly(){
  app.querySelectorAll('#samjho-check [data-pin]').forEach(function(b){b.onclick=function(){
    var p=(curSec().points||[])[+b.getAttribute('data-pin')]; if(!p)return;
    var st=stickies(); if(st.indexOf(p)===-1){st.push(p);saveStickies(st);}
    b.textContent='✅';
  };});
}
render();
})();
