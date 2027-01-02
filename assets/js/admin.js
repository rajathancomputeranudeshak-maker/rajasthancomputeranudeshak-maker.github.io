/* Admin Panel FULL — sirf Vishal ke 2 email. Asal suraksha Supabase RLS/RPC me
   hai (tools/supabase-admin-full.sql); ye page sirf dikhawa hai, data server
   deta hai. Har badlav/khatarnak kaam se pehle WARNING aati hai — asa karne
   se kya hoga, saaf likha. Warning ke baad malik ki marji: "meri marji hai,
   karo" dabate hi kaam hoga, koi kaam mana/limit nahi hai. Khatarnak kaam
   par sirf email OTP chabi lagti hai (galti/hacker rokne ke liye, malik ke
   apne email par aati hai). Har khatarnak kaam admin_audit me likha jata hai. */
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
var freshToken=null;
function api(path,opts){
  opts=opts||{};
  return fetch(base+path,{method:opts.method||'GET',
    headers:{'apikey':c.anonKey,'Authorization':'Bearer '+(opts.token||s.access_token),'Content-Type':'application/json','Prefer':opts.prefer||'return=representation'},
    body:opts.body==null?undefined:JSON.stringify(opts.body)})
    .then(function(r){return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
      if(!r.ok)throw new Error((d&&(d.message||d.hint))||('HTTP '+r.status));return d;});});
}
function saveSetting(key,value){
  /* Upsert: on_conflict ke saath resolution=merge-duplicates header zaroori
     hai, warna PostgREST plain INSERT karta hai aur maujooda key par
     duplicate key error aata hai (31 Dec 2026 Map Lock Target save bug). */
  if(!freshToken)return Promise.reject(new Error('Pehle neeche Khatarnak section me OTP pushti karo — setting badalna OTP ke baad hoga.'));
  return api('/rest/v1/site_settings?on_conflict=key',{method:'POST',token:freshToken,
    prefer:'resolution=merge-duplicates,return=representation',
    body:[{key:key,value:value}]});
}
app.innerHTML='<div class="ad-card"><h1>🔐 Admin Panel</h1><p>Namaste bhai 🙏 Data load ho raha hai…</p></div>';
Promise.all([
  api('/rest/v1/rpc/admin_stats',{method:'POST',body:{}}).catch(function(e){return{error:String(e.message||e)};}),
  api('/rest/v1/site_settings?select=key,value,updated_at&order=key').catch(function(){return null;}),
  Promise.resolve(null), /* audit OTP ke baad (PII detail ho sakta hai) */
  Promise.resolve(null), /* student PII OTP ke baad hi */
  api('/rest/v1/rpc/admin_views',{method:'POST',body:{}}).catch(function(){return null;})
]).then(function(res){
  var st=res[0]||{}, all=res[1]||[], audit=res[2]||[], stu=res[3]||{}, views30=res[4]||[];
  var byKey={}; all.forEach(function(r){byKey[r.key]=r.value;});
  var set=byKey.map_offer||{unlocked:false,telegramStart:89,telegramTarget:250,instagramStart:78,instagramTarget:250};
  var ann=byKey.announcement||{enabled:false,text:'',link:''};
  var counts=window.SITE_COUNTS||{};
  var rows=(st.top_pages||[]).map(function(p){return '<tr><td>'+esc(p.page)+'</td><td>'+esc(p.views)+'</td></tr>';}).join('');
  var setRows=all.map(function(r){
    return '<div style="border-top:1px solid var(--line,#eee);padding:10px 0"><b>'+esc(r.key)+'</b>'
      +' <small>'+esc(String(r.updated_at||'').slice(0,16).replace('T',' '))+'</small>'
      +'<textarea id="set-'+esc(r.key)+'" rows="3" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc)">'+esc(JSON.stringify(r.value,null,1))+'</textarea>'
      +'<button type="button" data-save-set="'+esc(r.key)+'">💾 '+esc(r.key)+' save karo</button></div>';
  }).join('')||'<p>Koi setting nahi mili — SQL Run baaki ho sakta hai.</p>';
  var auditRows=(audit||[]).map(function(a){
    return '<tr><td>'+esc(String(a.at||'').slice(0,16).replace('T',' '))+'</td><td>'+esc(a.who)+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.detail)+'</td></tr>';
  }).join('');
  function dt(v){return v?esc(String(v).slice(0,16).replace('T',' ')):'—';}
  var stuList=stu.students||[];
  var stuRows=stuList.map(function(u,i){
    var khoj=esc(((u.student_code||'')+' '+(u.naam||'')+' '+(u.email||'')+' '+(u.bharti||'')+' '+(u.jila||'')+' '+(u.mobile||'')).toLowerCase());
    return '<div class="ad-stu" data-khoj="'+khoj+'" style="border-top:1px solid var(--line,#eee);padding:12px 0">'
      +'<b>'+esc(u.student_code||'ID nahi bani')+'</b> · '+esc(u.naam||'(naam nahi)')
      +(u.block_hai?' <span style="color:#e03131;font-weight:800">🚫 BLOCK</span>':' <span style="color:#2b8a3e;font-weight:800">✅ Chalu</span>')+'<br>'
      +'📧 '+esc(u.email)+'<br>'
      +'🎯 Bharti: '+esc(u.bharti||'—')+' · 📍 Jila: '+esc(u.jila||'—')+' · 🎓 '+esc(u.shiksha||'—')
      +(u.mobile?' · 📱 '+esc(u.mobile):'')+'<br>'
      +'<small>Join: '+dt(u.join_taarikh)+' · Aakhri login: '+dt(u.aakhri_login)
      +' · Progress taaza: '+dt(u.progress_taaza)+' ('+esc(u.progress_size||0)+' byte)</small><br>'
      +'<button type="button" data-stu-data="'+i+'">👁️ Data dekho / edit karo</button> '
      +(u.block_hai
        ?'<button type="button" data-stu-block="'+i+'" data-block="0">✅ Unblock karo</button> '
        :'<button type="button" data-stu-block="'+i+'" data-block="1" style="background:#e8590c">🚫 Block karo</button> ')
      +'<button type="button" data-stu-del="'+i+'" style="background:#e03131">🗑️ Delete karo</button>'
      +'</div>';
  }).join('');
  var viewRows=(views30||[]).map(function(v){
    return '<tr><td>'+esc(v.day)+'</td><td>'+esc(v.page)+'</td><td>'+esc(v.views)+'</td></tr>';
  }).join('');
  app.innerHTML=
   '<div class="ad-card"><h1>🔐 Admin Panel — Full Access</h1><p>'+esc(email)+' se login hai. Sab setting yahin se badal sakte ho.</p>'
  +(st.error?'<p><b>⚠️ Server data nahi aaya:</b> '+esc(st.error)+'<br>SQL Run baaki ho sakta hai — Muse se bolo.</p>':'')
  +'<div class="ad-grid">'
  +'<div><div class="ad-num">'+esc(st.views_today==null?'—':st.views_today)+'</div>👀 Aaj ke views</div>'
  +'<div><div class="ad-num">'+esc(st.views_total==null?'—':st.views_total)+'</div>👀 Kul views</div>'
  +'<div><div class="ad-num">'+esc(st.students==null?'—':st.students)+'</div>🎓 Login student (progress wale)</div>'
  +'<div><div class="ad-num">'+esc(counts.testsTotal||750)+'</div>📝 Test ('+esc(counts.freeTests||376)+' bina login + '+esc(counts.loginTests||374)+' login)</div>'
  +'<div><div class="ad-num">'+esc(counts.total||20049)+'</div>❓ Kul prashn</div>'
  +'</div></div>'
  +(rows?'<div class="ad-card"><h2>📄 Sabse zyada khule page (7 din)</h2><table><tr><th>Page</th><th>Views</th></tr>'+rows+'</table></div>':'')
  +'<div class="ad-card"><h2>🌐 Poori Website View (malik ke liye sab khula)</h2>'
  +'<p>Map ka tala aapke login par apne aap khula dikhega — student ke liye band rahega. Har page yahin se kholo aur jaancho:</p><p>'
  +'<a href="index.html">🏠 Homepage</a> · <a href="rajasthan-map.html">🗺️ Rajasthan Map (malik view)</a> · '
  +'<a href="tests.html">📝 Tests</a> · <a href="battle.html">⚔️ Battle</a> · <a href="coach.html">🧭 Coach</a> · '
  +'<a href="notes.html">📚 Notes</a> · <a href="current-affairs.html">📰 Current Affairs</a> · '
  +'<a href="login.html">🔑 Login</a> · <a href="profile.html">👤 Profile</a> · <a href="progress.html">📊 Progress</a> · '
  +'<a href="yaad-karo.html">🧠 Yaad Karo</a> · <a href="omr-checker.html">⭕ OMR Checker</a> · <a href="about.html">ℹ️ About</a></p>'
  +'<p>Setting/banner/map-target yahin neeche se edit hota hai. Prashn/test ka matter card push se badalta hai — wo kaam Muse karega, aap bas bolo.</p></div>'
  +'<div class="ad-card"><h2>🎓 Student Suchi — kis id se login kiya</h2>'
  +'<div id="ad-stu-body"><p>🔒 Naam/email/mobile wali suchi suraksha ke liye <b>OTP pushti ke baad</b> khulti hai — session chori ho jaye to bhi PII nahi milega.</p>'
  +'<button id="ad-goto-otp" type="button">📩 OTP pushti par jao</button></div>'
  +'<div id="ad-stu-detail"></div><p id="ad-stu-msg"></p></div>'
  +(viewRows?'<div class="ad-card"><h2>👀 Views ka poora record (30 din)</h2><div style="max-height:320px;overflow:auto"><table><tr><th>Din</th><th>Page</th><th>Views</th></tr>'+viewRows+'</table></div></div>':'')
  +'<div class="ad-card"><h2>📢 Ghoshna Banner (sab page par upar)</h2>'
  +'<label>Ghoshna likho</label><input id="ad-ann-text" maxlength="160" value="'+esc(ann.text)+'" placeholder="Jaise: 1 Jan se CET 15 Din Challenge FREE">'
  +'<label>Link (chaaho to)</label><input id="ad-ann-link" maxlength="200" value="'+esc(ann.link)+'" placeholder="https://t.me/Pyqghar">'
  +'<label><input id="ad-ann-on" type="checkbox" style="width:auto" '+(ann.enabled?'checked':'')+'> Banner dikhao</label>'
  +'<button id="ad-ann-save" type="button">💾 Ghoshna save karo</button><p id="ad-ann-msg"></p></div>'
  +'<div class="ad-card"><h2>🗺️ Map Lock Target</h2>'
  +'<label>Telegram abhi kitne</label><input id="ad-tg" type="number" min="0" value="'+esc(set.telegramStart)+'">'
  +'<label>Telegram target</label><input id="ad-tgt" type="number" min="1" value="'+esc(set.telegramTarget)+'">'
  +'<label>Instagram abhi kitne</label><input id="ad-ig" type="number" min="0" value="'+esc(set.instagramStart)+'">'
  +'<label>Instagram target</label><input id="ad-igt" type="number" min="1" value="'+esc(set.instagramTarget)+'">'
  +'<label><input id="ad-unlock" type="checkbox" style="width:auto" '+(set.unlocked?'checked':'')+'> Map tala khol do (sabke liye FREE)</label>'
  +'<button id="ad-save" type="button">💾 Save karo</button><p id="ad-msg"></p>'
  +'<p>Save karte hi map page par nayi ginati dikhegi — card push ki zarurat nahi. 8 Jan 2027 ko tala waise bhi khul jayega.</p></div>'
  +'<div class="ad-card"><h2>⚙️ Sab Settings (full edit)</h2><p>Har setting ka JSON yahan badal kar save kar sakte ho. Galat JSON save nahi hoga.</p>'
  +setRows
  +'<label>Nayi setting ka naam</label><input id="ad-new-key" placeholder="jaise: notice">'
  +'<label>Nayi setting ki value (JSON)</label><input id="ad-new-val" placeholder=\'{"enabled":true,"text":"..."}\'>'
  +'<button id="ad-new-save" type="button">➕ Nayi setting jodo</button><p id="ad-set-msg"></p></div>'
  +'<div class="ad-card" style="border-color:#e03131"><h2>⚠️ Khatarnak Kaam (OTP pushti bina nahi hoga)</h2>'
  +'<p>Button dabane par pehle <b>warning</b> aayegi — asa karne se kya hoga, saaf likha hoga. Phir aapki marji: "meri marji hai, karo" dabate hi kaam ho jayega, koi limitation nahi. Sirf apne email ki OTP chabi ek baar lagti hai (10 minute chalti hai) taaki galti se ya koi aur na daba de. Har kaam audit me likha jayega.</p>'
  +'<button id="ad-otp-send" type="button">📩 Mere email par OTP bhejo</button>'
  +'<label>Email par aaya code</label><input id="ad-otp-code" inputmode="numeric" autocomplete="one-time-code" placeholder="8 ankon ka code">'
  +'<button id="ad-otp-verify" type="button">✅ OTP pushti karo</button><p id="ad-otp-msg"></p>'
  +'<label>Setting mitani hai to uska naam likho</label>'
  +'<input id="ad-del-key" placeholder="setting ka naam">'
  +'<button id="ad-del-set" type="button" style="background:#e03131">🗑️ Setting mitao</button>'
  +'<label>Views ginati zero karni hai</label>'
  +'<button id="ad-zero" type="button" style="background:#e03131">🗑️ Views ginati zero karo</button>'
  +'<label>Student progress mitani hai to user_id likho</label>'
  +'<input id="ad-del-user" placeholder="student user_id">'
  +'<button id="ad-del-progress" type="button" style="background:#e03131">🗑️ Student progress mitao</button>'
  +'<p id="ad-danger-msg"></p></div>'
  +'<div class="ad-card"><h2>🧾 Audit — khatarnak kaam ka record</h2>'
  +'<div id="ad-audit-body"><p>🔒 Audit record OTP pushti ke baad dikhega.</p></div></div>'
  +'';
  function $(id){return document.getElementById(id);}
  var gotoOtp=$('ad-goto-otp'); if(gotoOtp)gotoOtp.addEventListener('click',function(){var b=$('ad-otp-send'); if(b){b.scrollIntoView({behavior:'smooth',block:'center'}); b.focus();}});
  /* WARNING box: asa karne se kya hoga saaf dikhao, phir malik ki marji.
     "Meri marji hai, karo" hamesha chalu hai — koi limitation nahi. */
  function warn(title,lines,dangerYes,onYes){
    var old=$('ad-warn'); if(old)old.remove();
    var box=document.createElement('div'); box.id='ad-warn';
    box.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
    box.innerHTML='<div style="background:var(--card,#fff);color:var(--text,#111);max-width:460px;width:100%;border-radius:16px;padding:20px;max-height:88vh;overflow:auto">'
      +'<h2 style="margin:0 0 10px">⚠️ Warning — '+esc(title)+'</h2>'
      +'<p style="margin:0 0 8px"><b>Asa karne se ye hoga:</b></p><ul style="margin:0 0 14px;padding-left:20px">'
      +lines.map(function(l){return '<li style="margin:6px 0">'+esc(l)+'</li>';}).join('')+'</ul>'
      +(freshToken?'':'<p style="margin:0 0 14px">🔑 OTP pushti abhi baaki hai — pehle neeche Khatarnak section me OTP pushti karo, phir ye kaam hoga.</p>')
      +'<p style="margin:0 0 14px">Aap malik ho — warning ke baad aapki marji, koi limitation nahi.</p>'
      +'<button id="ad-warn-no" type="button" style="margin-right:8px">✋ Ruko, nahi karna</button>'
      +'<button id="ad-warn-yes" type="button"'+(dangerYes?' style="background:#e03131"':'')+'>✅ Samajh gaya — meri marji hai, karo</button></div>';
    document.body.appendChild(box);
    $('ad-warn-no').addEventListener('click',function(){box.remove();});
    box.addEventListener('click',function(e){if(e.target===box)box.remove();});
    $('ad-warn-yes').addEventListener('click',function(){box.remove();onYes();});
  }
  $('ad-save').addEventListener('click',function(){
    var v={unlocked:$('ad-unlock').checked,telegramStart:+$('ad-tg').value||0,
      telegramTarget:+$('ad-tgt').value||250,instagramStart:+$('ad-ig').value||0,
      instagramTarget:+$('ad-igt').value||250};
    var lines=['Map page par nayi ginati turant dikhegi — Telegram '+v.telegramStart+'/'+v.telegramTarget+', Instagram '+v.instagramStart+'/'+v.instagramTarget+'.',
      v.unlocked?'Map ka tala KHUL jayega — har student bina target poora kiye map FREE khol payega, share/target wala offer khatm ho jayega. Wapas tala lagana ho to yahin se band karke save kar sakte ho.'
                :'Map tala band rahega — target poora hone ya 8 Jan 2027 tak student map nahi khol payega.'];
    warn('Map Lock Target badalna',lines,v.unlocked,function(){
      $('ad-msg').textContent='Save ho raha hai…';
      saveSetting('map_offer',v).then(function(){$('ad-msg').textContent='✅ Save ho gaya.';})
        .catch(function(e){$('ad-msg').textContent='⚠️ Save nahi hua: '+e.message;});
    });
  });
  $('ad-ann-save').addEventListener('click',function(){
    var v={enabled:$('ad-ann-on').checked,text:$('ad-ann-text').value.trim(),link:$('ad-ann-link').value.trim()};
    var lines=[v.enabled?('Ye ghoshna website ke SAB page par upar har student ko dikhegi: "'+(v.text||'(khaali)')+'"'+(v.link?' — dabane par link khulega: '+v.link:''))
                         :'Ghoshna banner band ho jayega — kisi page par nahi dikhega.',
      'Galat ghoshna gayi to yahin se badal/band karke turant theek kar sakte ho.'];
    warn('Ghoshna Banner',lines,false,function(){
      $('ad-ann-msg').textContent='Save ho raha hai…';
      saveSetting('announcement',v).then(function(){$('ad-ann-msg').textContent='✅ Ghoshna save ho gayi.';})
        .catch(function(e){$('ad-ann-msg').textContent='⚠️ Save nahi hua: '+e.message;});
    });
  });
  app.querySelectorAll('[data-save-set]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var key=btn.getAttribute('data-save-set'), v;
      try{v=JSON.parse(document.getElementById('set-'+key).value);}
      catch(e){$('ad-set-msg').textContent='⚠️ '+key+' ka JSON galat hai, save nahi kiya.';return;}
      warn('"'+key+'" setting badalna',['Nayi value turant live ho jayegi — is setting wala feature (map/banner/jo bhi) naye hisaab se chalega.',
        'Value galat hui to woh feature band ya gadbad ho sakta hai. Purani value yahin dobara likh kar save karne se wapas theek ho jayega.'],false,function(){
        $('ad-set-msg').textContent=key+' save ho raha hai…';
        saveSetting(key,v).then(function(){$('ad-set-msg').textContent='✅ '+key+' save ho gaya.';})
          .catch(function(e){$('ad-set-msg').textContent='⚠️ Save nahi hua: '+e.message;});
      });
    });
  });
  $('ad-new-save').addEventListener('click',function(){
    var key=$('ad-new-key').value.trim(), v;
    if(!/^[a-z0-9_]{2,40}$/.test(key)){$('ad-set-msg').textContent='⚠️ Naam sirf chhote akshar/ank/_ me rakho.';return;}
    try{v=JSON.parse($('ad-new-val').value);}
    catch(e){$('ad-set-msg').textContent='⚠️ Value ka JSON galat hai.';return;}
    warn('Nayi setting "'+key+'" jodna',['Server me nayi setting ban jayegi. Website code use padhe tabhi asar hoga, warna kuch nahi badlega.',
      'Pasand na aaye to khatarnak section se mita sakte ho.'],false,function(){
      saveSetting(key,v).then(function(){$('ad-set-msg').textContent='✅ '+key+' jud gaya — page refresh karo.';})
        .catch(function(e){$('ad-set-msg').textContent='⚠️ Nahi juda: '+e.message;});
    });
  });
  $('ad-otp-send').addEventListener('click',function(){
    $('ad-otp-msg').textContent='OTP bheja ja raha hai…';
    fetch(base+'/auth/v1/otp',{method:'POST',
      headers:{'apikey':c.anonKey,'Content-Type':'application/json'},
      body:JSON.stringify({email:email,create_user:false})})
      .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);
        $('ad-otp-msg').textContent='📩 OTP '+email+' par bheja — code daal kar pushti karo.';})
      .catch(function(e){$('ad-otp-msg').textContent='⚠️ OTP nahi gaya: '+e.message;});
  });
  $('ad-otp-verify').addEventListener('click',function(){
    var code=$('ad-otp-code').value.trim();
    if(!code){$('ad-otp-msg').textContent='⚠️ Pehle code daalo.';return;}
    $('ad-otp-msg').textContent='Pushti ho rahi hai…';
    fetch(base+'/auth/v1/verify',{method:'POST',
      headers:{'apikey':c.anonKey,'Content-Type':'application/json'},
      body:JSON.stringify({type:'email',email:email,token:code})})
      .then(function(r){return r.json().then(function(d){
        if(!r.ok||!d.access_token)throw new Error((d&&(d.msg||d.message))||'code galat/expire');
        freshToken=d.access_token;
        $('ad-otp-msg').textContent='✅ OTP pushti ho gayi — 10 minute ke andar khatarnak kaam ho sakta hai. Student suchi load ho rahi hai…';
        loadPii();
      });})
      .catch(function(e){freshToken=null;$('ad-otp-msg').textContent='⚠️ Pushti nahi hui: '+e.message;});
  });
  function danger(title,lines,fnName,body,word,msgId,onDone){
    var msg=$(msgId||'ad-danger-msg');
    warn(title,lines.concat(['Ye kaam audit record me likha jayega — kisne, kab, kya kiya.',
      freshToken?'OTP chabi lagi hui hai, "karo" dabate hi turant ho jayega.'
                :'OTP chabi abhi nahi lagi — "karo" ke baad pehle apne email par OTP mangakar pushti karni hogi, phir ye button dobara dabana hoga.']),true,function(){
      if(!freshToken){msg.textContent='⚠️ Pehle upar OTP mangao aur pushti karo, phir ye button dobara dabao — kaam aapki marji se hi hoga.';return;}
      msg.textContent='Ho raha hai…';
      body.p_confirm=word;
      api('/rest/v1/rpc/'+fnName,{method:'POST',body:body,token:freshToken})
        .then(function(d){msg.textContent='✅ Ho gaya: '+JSON.stringify(d)+' — audit me likh gaya. Suchi taaza karne ko page refresh karo.';if(onDone)onDone(d);})
        .catch(function(e){msg.textContent='⚠️ Nahi hua: '+e.message+' (OTP purana ho to dobara pushti; SQL Run baaki ho sakta hai)';});
    });
  }
  $('ad-del-set').addEventListener('click',function(){
    var key=$('ad-del-key').value.trim();
    if(!key){$('ad-danger-msg').textContent='⚠️ Pehle mitani wali setting ka naam likho.';return;}
    var asar=key==='map_offer'?'Map lock target mit jayega — map page purani/default ginati par chala jayega, offer gadbad ho sakta hai.'
            :key==='announcement'?'Ghoshna banner mit jayega — sab page se banner hat jayega.'
            :'Is setting wala feature default/band ho sakta hai.';
    danger('"'+key+'" setting mitana',['Setting "'+key+'" server se hamesha ke liye mit jayegi.',asar,
      'Wapas chahiye to nayi setting me wahi naam/value dobara jod sakte ho.'],
      'admin_delete_setting',{p_key:key},'MITAO');});
  $('ad-zero').addEventListener('click',function(){
    danger('Views ginati zero karna',['Aaj ke '+(st.views_today==null?'?':st.views_today)+' aur kul '+(st.views_total==null?'?':st.views_total)+' views ka record hamesha ke liye mit jayega — ginati 0 se dobara shuru hogi.',
      'Purani ginati wapas nahi aayegi. Student/test par koi asar nahi padega.'],
      'admin_reset_views',{},'ZERO');});
  $('ad-del-progress').addEventListener('click',function(){
    var uid=$('ad-del-user').value.trim();
    if(!uid){$('ad-danger-msg').textContent='⚠️ Pehle student ka user_id likho.';return;}
    danger('Student progress mitana',['Is student ('+uid+') ka server par saved progress — test record, streak, galti wala data — hamesha ke liye mit jayega.',
      'Student ko dobara shuru se padhai record banana padega. Uska account/login nahi mitega, sirf progress mitega.'],
      'admin_delete_progress',{p_user_id:uid},'MITAO');});
  /* ---- Student suchi: OTP ke baad hi load (PII) ---- */
  function renderStudents(stu){
    stuList=(stu&&stu.students)||[];
    var body=$('ad-stu-body'); if(!body)return;
    if(!stu||stu.error){body.innerHTML='<p><b>⚠️ Student data nahi aaya:</b> '+esc((stu&&stu.error)||'jawab khaali')+'<br>OTP purana ho to dobara pushti karo; SQL Run baaki ho to Muse se bolo.</p>';return;}
    var rowsHtml=stuList.map(function(u,i){
      var khoj=esc(((u.student_code||'')+' '+(u.naam||'')+' '+(u.email||'')+' '+(u.bharti||'')+' '+(u.jila||'')+' '+(u.mobile||'')).toLowerCase());
      return '<div class="ad-stu" data-khoj="'+khoj+'" style="border-top:1px solid var(--line,#eee);padding:12px 0">'
        +'<b>'+esc(u.student_code||'ID nahi bani')+'</b> · '+esc(u.naam||'(naam nahi)')
        +(u.block_hai?' <span style="color:#e03131;font-weight:800">🚫 BLOCK</span>':' <span style="color:#2b8a3e;font-weight:800">✅ Chalu</span>')+'<br>'
        +'📧 '+esc(u.email)+'<br>'
        +'🎯 Bharti: '+esc(u.bharti||'—')+' · 📍 Jila: '+esc(u.jila||'—')+' · 🎓 '+esc(u.shiksha||'—')
        +(u.mobile?' · 📱 '+esc(u.mobile):'')+'<br>'
        +'<small>Join: '+dt(u.join_taarikh)+' · Aakhri login: '+dt(u.aakhri_login)
        +' · Progress taaza: '+dt(u.progress_taaza)+' ('+esc(u.progress_size||0)+' byte)</small><br>'
        +'<button type="button" data-stu-data="'+i+'">👁️ Data dekho / edit karo</button> '
        +(u.block_hai
          ?'<button type="button" data-stu-block="'+i+'" data-block="0">✅ Unblock karo</button> '
          :'<button type="button" data-stu-block="'+i+'" data-block="1" style="background:#e8590c">🚫 Block karo</button> ')
        +'<button type="button" data-stu-del="'+i+'" style="background:#e03131">🗑️ Delete karo</button>'
        +'</div>';
    }).join('');
    body.innerHTML='<p>Kul registered: <b>'+esc(stu.total==null?'—':stu.total)+'</b> · Block: <b>'+esc(stu.blocked==null?'—':stu.blocked)+'</b>'
      +(stuList.length?' · Neeche '+stuList.length+' student (aakhri login wale pehle)':'')+'</p>'
      +'<label>Khojo (naam / email / Student ID / bharti / jila / mobile)</label>'
      +'<input id="ad-stu-khoj" placeholder="likhte hi suchi chhanti jayegi">'
      +(rowsHtml||'<p>Abhi koi student nahi mila.</p>');
    bindStudents();
  }
  function loadPii(){
    if(!freshToken)return;
    api('/rest/v1/rpc/admin_students',{method:'POST',body:{},token:freshToken})
      .then(renderStudents)
      .catch(function(e){renderStudents({error:String(e.message||e)});});
    api('/rest/v1/rpc/admin_audit_list',{method:'POST',body:{},token:freshToken})
      .then(function(audit){
        var rows=(audit||[]).map(function(a){
          return '<tr><td>'+esc(String(a.at||'').slice(0,16).replace('T',' '))+'</td><td>'+esc(a.who)+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.detail)+'</td></tr>';
        }).join('');
        var ab=$('ad-audit-body');
        if(ab)ab.innerHTML=rows?'<table><tr><th>Samay</th><th>Kisne</th><th>Kaam</th><th>Detail</th></tr>'+rows+'</table>':'<p>Abhi koi record nahi.</p>';
      }).catch(function(){});
  }
  function bindStudents(){
  var khojBox=$('ad-stu-khoj');
  if(khojBox)khojBox.addEventListener('input',function(){
    var q=khojBox.value.trim().toLowerCase();
    app.querySelectorAll('.ad-stu').forEach(function(el){
      el.style.display=(!q||el.getAttribute('data-khoj').indexOf(q)>-1)?'':'none';
    });
  });
  app.querySelectorAll('[data-stu-block]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var u=stuList[+btn.getAttribute('data-stu-block')], block=btn.getAttribute('data-block')==='1';
      var pehchan=(u.student_code||'')+' '+u.email;
      if(block){
        danger('Student BLOCK karna — '+pehchan,
          ['Ye student ('+pehchan+') ab login nahi kar payega — email/Google/OTP sab band.',
           'Agar wo abhi login hai to uska chalu session turant khatm ho jayega, website se bahar ho jayega.',
           'Uska data/progress nahi mitega. Unblock karte hi wapas sab chalu ho jayega.'],
          'admin_block_student',{p_user_id:u.user_id,p_block:true},'BLOCK','ad-stu-msg');
      }else{
        danger('Student UNBLOCK karna — '+pehchan,
          ['Ye student ('+pehchan+') dobara login kar payega, uska purana data/progress waisa hi milega.'],
          'admin_block_student',{p_user_id:u.user_id,p_block:false},'BLOCK','ad-stu-msg');
      }
    });
  });
  app.querySelectorAll('[data-stu-del]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var u=stuList[+btn.getAttribute('data-stu-del')];
      var pehchan=(u.student_code||'')+' '+u.email;
      danger('Student DELETE karna — '+pehchan,
        ['Is student ('+pehchan+') ka account hamesha ke liye mit jayega — login, Student ID, profile, progress, streak sab.',
         'Ye wapas NAHI aayega. Wahi email dobara register kare to naya account banega, purana data nahi milega.',
         'Sirf rokna hai to Delete ki jagah Block karo — data surakshit rahega.'],
        'admin_delete_student',{p_user_id:u.user_id},'MITAO','ad-stu-msg');
    });
  });
  app.querySelectorAll('[data-stu-data]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var u=stuList[+btn.getAttribute('data-stu-data')], box=$('ad-stu-detail');
      box.innerHTML='<p>Data load ho raha hai…</p>';
      api('/rest/v1/rpc/admin_student_data',{method:'POST',body:{p_user_id:u.user_id},token:freshToken})
      .then(function(d){
        if(!d||d.error)throw new Error((d&&d.error)||'data nahi mila');
        var p=d.profile||{};
        box.innerHTML='<div style="border:2px solid var(--teal,#0ca678);border-radius:14px;padding:14px;margin-top:14px">'
          +'<h3>👁️ '+esc(d.student_code||'')+' · '+esc(d.email)+(d.block_hai?' 🚫 BLOCK':'')+'</h3>'
          +'<p><small>Join: '+dt(d.join_taarikh)+' · Aakhri login: '+dt(d.aakhri_login)+' · Progress taaza: '+dt(d.progress_taaza)+'</small></p>'
          +'<label>Naam</label><input id="ad-sd-naam" maxlength="60" value="'+esc(p.display_name||'')+'">'
          +'<label>Bharti</label><input id="ad-sd-bharti" maxlength="40" value="'+esc(p.exam||'')+'">'
          +'<label>Jila</label><input id="ad-sd-jila" maxlength="60" value="'+esc(p.district||'')+'">'
          +'<label>Shiksha</label><input id="ad-sd-shiksha" maxlength="40" value="'+esc(p.education||'')+'">'
          +'<label>Mobile (10 ank, khaali bhi chalega)</label><input id="ad-sd-mobile" maxlength="10" inputmode="numeric" value="'+esc(p.mobile||'')+'">'
          +'<button id="ad-sd-save" type="button">💾 Profile edit save karo</button>'
          +'<label>Progress data (poora JSON — test record, streak, galti sab isme hai)</label>'
          +'<textarea id="ad-sd-progress" rows="10" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc)">'
          +esc(JSON.stringify(d.progress||{},null,1))+'</textarea>'
          +'<button id="ad-sd-progress-save" type="button" style="background:#e8590c">⚠️ Progress data badlo (OTP lagega)</button>'
          +'<p id="ad-sd-msg"></p></div>';
        box.scrollIntoView({behavior:'smooth',block:'nearest'});
        $('ad-sd-save').addEventListener('click',function(){
          var mob=$('ad-sd-mobile').value.trim();
          if(mob&&!/^[6-9][0-9]{9}$/.test(mob)){$('ad-sd-msg').textContent='⚠️ Mobile 10 ank ka sahi number rakho ya khaali chhodo.';return;}
          warn('Student profile edit — '+d.email,
            ['Naam/bharti/jila/shiksha/mobile turant badal jayega, student ko apni profile me naya dikhega.',
             'Galat ho jaye to yahin se dobara edit karke theek kar sakte ho.'],false,function(){
            $('ad-sd-msg').textContent='Save ho raha hai…';
            if(!freshToken){$('ad-sd-msg').textContent='⚠️ OTP pushti purani ho gayi — dobara OTP pushti karke save karo.';return;}
            api('/rest/v1/rpc/admin_update_student',{method:'POST',token:freshToken,body:{
              p_user_id:u.user_id,p_naam:$('ad-sd-naam').value.trim(),p_bharti:$('ad-sd-bharti').value.trim(),
              p_jila:$('ad-sd-jila').value.trim(),p_shiksha:$('ad-sd-shiksha').value.trim(),p_mobile:mob}})
              .then(function(){$('ad-sd-msg').textContent='✅ Profile save ho gaya — audit me likh gaya.';})
              .catch(function(e){$('ad-sd-msg').textContent='⚠️ Save nahi hua: '+e.message+' (SQL Run baaki ho sakta hai)';});
          });
        });
        $('ad-sd-progress-save').addEventListener('click',function(){
          var v;
          try{v=JSON.parse($('ad-sd-progress').value);}
          catch(e){$('ad-sd-msg').textContent='⚠️ Progress JSON galat hai, save nahi kiya.';return;}
          if(!v||typeof v!=='object'||Array.isArray(v)){$('ad-sd-msg').textContent='⚠️ Progress JSON object { } hona chahiye.';return;}
          danger('Student progress badalna — '+d.email,
            ['Is student ka server progress upar wale JSON se badal jayega — test record, streak, galti wala data naya wala ho jayega.',
             'Purana progress wapas nahi aayega. JSON galat hua to student ka record gadbad dikh sakta hai.',
             'Student ke phone ka local data agli sync par isse mil sakta hai.'],
            'admin_set_progress',{p_user_id:u.user_id,p_data:v},'BADLO','ad-sd-msg');
        });
      })
      .catch(function(e){box.innerHTML='<p>⚠️ Data nahi aaya: '+esc(e.message)+' (OTP purana ya SQL Run baaki ho sakta hai)</p>';});
    });
  });
  }
});
})();
