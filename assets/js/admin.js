/* Admin panel — sirf Vishal ke email. Asal suraksha Supabase RLS/RPC me hai
   (tools/supabase-admin.sql); ye page sirf dikhawa hai, data server deta hai.
   Khatarnak kaam (delete/reset) yahan jaan-boojhkar nahi hai. */
(function(){
'use strict';
var ADMIN_EMAILS=['pyqghar@gmail.com','vishalvaishnav7023@gmail.com'];
var app=document.getElementById('admin-app');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function session(){try{return JSON.parse(localStorage.getItem('ssca_auth_session_v1'));}catch(e){return null;}}
var s=session(), email=s&&s.user&&String(s.user.email||'').toLowerCase();
if(!s||ADMIN_EMAILS.indexOf(email)===-1){
  app.innerHTML='<div class="ad-card"><h1>🔐 Admin Panel</h1><p>Ye page sirf website malik ke liye hai.</p>'
    +'<p><a href="login.html">Login karo</a> — malik wale email se login ke baad ye page khulega.</p></div>';
  return;
}
var c=window.AUTH_CONFIG||{}, base=String(c.url||'').replace(/\/+$/,'');
function api(path,opts){
  opts=opts||{};
  return fetch(base+path,{method:opts.method||'GET',
    headers:{'apikey':c.anonKey,'Authorization':'Bearer '+s.access_token,'Content-Type':'application/json','Prefer':'return=representation'},
    body:opts.body==null?undefined:JSON.stringify(opts.body)})
    .then(function(r){return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
      if(!r.ok)throw new Error((d&&(d.message||d.hint))||('HTTP '+r.status));return d;});});
}
app.innerHTML='<div class="ad-card"><h1>🔐 Admin Panel</h1><p>Namaste bhai 🙏 Data load ho raha hai…</p></div>';

Promise.all([
  api('/rest/v1/rpc/admin_stats',{method:'POST',body:{}}).catch(function(e){return{error:String(e.message||e)};}),
  api('/rest/v1/site_settings?key=eq.map_offer&select=value').catch(function(){return null;})
]).then(function(res){
  var st=res[0]||{}, set=(res[1]&&res[1][0]&&res[1][0].value)||
    {unlocked:false,telegramStart:89,telegramTarget:250,instagramStart:78,instagramTarget:250};
  var counts=window.SITE_COUNTS||{};
  var rows=(st.top_pages||[]).map(function(p){return '<tr><td>'+esc(p.page)+'</td><td>'+esc(p.views)+'</td></tr>';}).join('');
  app.innerHTML=
   '<div class="ad-card"><h1>🔐 Admin Panel</h1><p>'+esc(email)+' se login hai.</p>'
  +(st.error?'<p><b>⚠️ Server data nahi aaya:</b> '+esc(st.error)+'<br>Supabase me <b>tools/supabase-admin.sql</b> ek baar Run karna baaki ho sakta hai.</p>':'')
  +'<div class="ad-grid">'
  +'<div><div class="ad-num">'+esc(st.views_today==null?'—':st.views_today)+'</div>👀 Aaj ke views</div>'
  +'<div><div class="ad-num">'+esc(st.views_total==null?'—':st.views_total)+'</div>👀 Kul views</div>'
  +'<div><div class="ad-num">'+esc(st.students==null?'—':st.students)+'</div>🎓 Login student (progress wale)</div>'
  +'<div><div class="ad-num">'+esc(counts.testsTotal||750)+'</div>📝 Test ('+esc(counts.freeTests||376)+' bina login + '+esc(counts.loginTests||374)+' login)</div>'
  +'<div><div class="ad-num">'+esc(counts.total||20300)+'</div>❓ Kul prashn</div>'
  +'</div></div>'
  +(rows?'<div class="ad-card"><h2>📄 Sabse zyada khule page (7 din)</h2><table><tr><th>Page</th><th>Views</th></tr>'+rows+'</table></div>':'')
  +'<div class="ad-card"><h2>🗺️ Map Lock Target</h2>'
  +'<label>Telegram abhi kitne</label><input id="ad-tg" type="number" min="0" value="'+esc(set.telegramStart)+'">'
  +'<label>Telegram target</label><input id="ad-tgt" type="number" min="1" value="'+esc(set.telegramTarget)+'">'
  +'<label>Instagram abhi kitne</label><input id="ad-ig" type="number" min="0" value="'+esc(set.instagramStart)+'">'
  +'<label>Instagram target</label><input id="ad-igt" type="number" min="1" value="'+esc(set.instagramTarget)+'">'
  +'<label><input id="ad-unlock" type="checkbox" style="width:auto" '+(set.unlocked?'checked':'')+'> Map tala khol do (sabke liye FREE)</label>'
  +'<button id="ad-save" type="button">💾 Save karo</button><p id="ad-msg"></p>'
  +'<p>Save karte hi map page par nayi ginati dikhegi — card push ki zarurat nahi. 8 Jan 2027 ko tala waise bhi khul jayega.</p></div>'
  +'<div class="ad-card"><h2>🔗 Jaldi jaanch</h2><p>'
  +'<a href="index.html">Homepage</a> · <a href="rajasthan-map.html">Map page</a> · <a href="battle.html">Battle</a> · <a href="tests.html">Tests</a></p>'
  +'<p>Yahan delete/reset jaisa khatarnak button jaan-boojhkar nahi hai.</p></div>';
  document.getElementById('ad-save').addEventListener('click',function(){
    var v={unlocked:document.getElementById('ad-unlock').checked,
      telegramStart:+document.getElementById('ad-tg').value||0,
      telegramTarget:+document.getElementById('ad-tgt').value||250,
      instagramStart:+document.getElementById('ad-ig').value||0,
      instagramTarget:+document.getElementById('ad-igt').value||250};
    var msg=document.getElementById('ad-msg');msg.textContent='Save ho raha hai…';
    api('/rest/v1/site_settings?on_conflict=key',{method:'POST',
      body:[{key:'map_offer',value:v}]})
      .then(function(){msg.textContent='✅ Save ho gaya — map page par nayi ginati dikhegi.';})
      .catch(function(e){msg.textContent='⚠️ Save nahi hua: '+e.message+' (SQL Run baaki ho sakta hai)';});
  });
});
})();
