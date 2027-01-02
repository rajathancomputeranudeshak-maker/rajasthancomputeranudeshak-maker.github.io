/* Login page ka mukhya code — pehle login.html ke andar inline tha.
   v198 me lagi CSP (script-src 'self') ne inline script rok diya,
   isliye saare dabbe chhupe reh gaye aur khaali dabba dikha.
   Ab ye bahari file hai, CSP suraksha waisi hi rahegi. */
(function () {
  'use strict';
  var mode = 'login';
  /* Email OTP chalu ho (config flag) to email raasta password ki jagah
     code wala: pehle OTP bhejo, phir 8 ank jaancho. Flag band ho to
     purana password flow jaisa tha waisa hi — kuch nahi toot-ta. */
  var otpMode = !!(window.Auth && window.Auth.emailOtpEnabled && window.Auth.emailOtpEnabled());
  var otpEmail = '', otpCooldownUntil = 0;
  function $(id) { return document.getElementById(id); }
  function show(id) {
    ['setup-box', 'account-box', 'auth-box', 'recovery-box'].forEach(function (x) {
      $(x).hidden = x !== id;
    });
  }
  function msg(id, text, ok) {
    var el = $(id);
    el.textContent = text;
    el.className = 'msg ' + (ok ? 'ok' : 'err');
  }

  /* Turnstile captcha — sirf config me site key ho tabhi script load hota
     hai aur widget dikhta hai. Key na ho to kuch load nahi, kuch toot-ta
     nahi. Token ek-baar ka hai: har koshish ke baad reset. */
  var captchaToken = '', captchaWidget = null;
  function captchaReady() {
    return !window.Auth || !window.Auth.turnstileSiteKey || !window.Auth.turnstileSiteKey() || !!captchaToken;
  }
  function captchaReset() {
    captchaToken = '';
    if (captchaWidget !== null && window.turnstile) {
      try { window.turnstile.reset(captchaWidget); } catch (e) {}
    }
  }
  function initCaptcha() {
    var key = window.Auth && window.Auth.turnstileSiteKey ? window.Auth.turnstileSiteKey() : '';
    if (!key) return;
    $('turnstile-box').hidden = false;
    var sc = document.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    sc.async = true;
    sc.onload = function () {
      captchaWidget = window.turnstile.render('#turnstile-box', {
        sitekey: key, theme: 'auto', language: 'hi',
        callback: function (t) { captchaToken = t; },
        'expired-callback': function () { captchaToken = ''; },
        'error-callback': function () { captchaToken = ''; }
      });
    };
    document.head.appendChild(sc);
  }

  /* Password-reset link: URL hash me access_token + type=recovery aata hai */
  var hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  var recoveryToken = hash.get('type') === 'recovery' ? hash.get('access_token') : null;
  var hashError = hash.get('error_description') || hash.get('error');

  if (!window.Auth || !window.Auth.configured()) { show('setup-box'); return; }
  if (recoveryToken) {
    history.replaceState(null, '', location.pathname); /* token URL me na pada rahe */
    show('recovery-box');
    $('recovery-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('new-password').value.length < 8) {
        msg('recovery-msg', 'नया password कम से कम 8 अक्षर का रखो — अक्षर + अंक मिलाकर मज़बूत बनेगा।', false);
        $('new-password').focus(); return;
      }
      if ($('new-password').value !== $('new-password2').value) {
        msg('recovery-msg', 'दोनों password एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false); return;
      }
      var rbtn = e.target.querySelector('button[type="submit"]');
      rbtn.disabled = true;
      window.Auth.updatePassword($('new-password').value, recoveryToken).then(function () {
        history.replaceState(null, '', location.pathname);
        show('auth-box');
        msg('auth-msg', 'password बदल गया ✓ अब नए password से login करो। बाकी phone बंद कर दिए गए हैं।', true);
      }).catch(function (err) { rbtn.disabled = false; msg('recovery-msg', err.message, false); });
    });
    return;
  }

  /* Google se wapas aaye ho to hash wala token session banta hai,
     phir page reload hokar account box dikhata hai (next surakshit). */
  if (window.Auth.handleOAuthReturn && hash.get('access_token') && !recoveryToken) {
    show('auth-box');
    msg('auth-msg', 'Google login हो रहा है, रुको…', true);
    window.Auth.handleOAuthReturn().then(function () {
      /* Google wala naam profile me pehle se bhar do — guest ki purani
         profile/progress kuch nahi mit-ti, sirf khaali naam bharta hai.
         Bharti na chuni ho to biodata setup par le jao (email signup
         jaisa hi flow), warna seedha padhai/next page par. */
      try {
        var gu = window.Auth.user();
        var gname = gu && gu.user_metadata && (gu.user_metadata.full_name || gu.user_metadata.name);
        if (gname) {
          var gp = {};
          try { gp = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {}; } catch (e) {}
          if (!gp.name) {
            gp.name = String(gname).slice(0, 60); gp.updatedAt = Date.now();
            localStorage.setItem('ssca_profile_v1', JSON.stringify(gp));
            if (window.Auth.saveProfile) window.Auth.saveProfile(gp);
          }
        }
      } catch (e) {}
      var nx = new URLSearchParams(location.search).get('next');
      var dest = (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//') === -1) ? nx
        : (knownExam() ? 'index.html' : 'login.html?setup=1');
      location.href = dest;
    }).catch(function () {
      msg('auth-msg', 'Google login पूरा नहीं हो पाया। दोबारा कोशिश करो, या email से login करो — बिना login पढ़ाई जारी है।', false);
    });
    return;
  }

  var user = window.Auth.user();
  if (user) {
    show('account-box');
    $('account-email').textContent = user.email || '';
    var prof = {};
    try { prof = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {}; } catch (e) {}
    var myExam = null;
    try { myExam = JSON.parse(localStorage.getItem('ssca_my_exam_v1')); } catch (e) {}
    /* Google naam auto-fill: profile me naam khaali ho to Google wala
       naam bhar do aur save bhi kar do (purana naam kabhi nahi badlega) */
    if (!prof.name && user.user_metadata) {
      var gname2 = user.user_metadata.full_name || user.user_metadata.name;
      if (gname2) {
        prof.name = String(gname2).slice(0, 60); prof.updatedAt = Date.now();
        try {
          localStorage.setItem('ssca_profile_v1', JSON.stringify(prof));
          if (window.Auth.saveProfile) window.Auth.saveProfile(prof);
        } catch (e) {}
      }
    }
    $('profile-name').value = prof.name || ''; $('profile-district').value = prof.district || '';
    $('profile-education').value = prof.education || ''; $('profile-mobile').value = prof.mobile || '';
    $('profile-birthyear').value = prof.birthYear || '';
    function biodataState(p) {
      var fields = [p.name, p.exam, p.district, p.education, p.mobile, p.birthYear];
      var done = fields.filter(function (x) { return !!x; }).length;
      $('biodata-state').textContent = 'बायोडाटा ' + done + '/6 पूरा है' +
        (done < 6 ? ' — बाकी जानकारी भरने से report और मार्गदर्शन आपके हिसाब से बनेगा।' : ' ✓ पूरा है।');
    }
    biodataState(prof);
    if (new URLSearchParams(location.search).get('setup')) {
      msg('account-msg', 'स्वागत है ✓ अब अपनी भर्ती चुनकर बायोडाटा सहेजो — उसके बाद Home पर सिर्फ़ आपकी भर्ती का mission, test, असली पेपर और report तैयार मिलेगा।', true);
    } else {
      /* Pehle se login ho to saaf batao — dobara login ki chetaavni nahi */
      var nx0 = new URLSearchParams(location.search).get('next');
      var backDest = (nx0 && /^[a-z0-9._/?=&%#-]+$/i.test(nx0) && nx0.indexOf('//') === -1) ? nx0 : 'index.html';
      msg('account-msg', 'आप पहले से login हो ✓ दोबारा login करने की ज़रूरत नहीं है। प्रगति सुरक्षित है — नीचे से पढ़ाई पर वापस जाओ, या यहीं बायोडाटा देखो।', true);
      var backLink = document.querySelector('#account-box a.guest');
      if (backLink) { backLink.href = backDest; backLink.textContent = 'पढ़ाई पर वापस जाओ →'; }
    }
    var examSel = $('profile-exam');
    examSel.innerHTML = '<option value="">— भर्ती चुनो —</option>' + (window.VACANCY_ORDER || []).map(function (k) {
      return '<option value="' + k + '">' + window.VACANCIES[k].label + '</option>';
    }).join('');
    examSel.value = prof.exam || myExam || '';
    $('profile-save').addEventListener('click', function () {
      var name = $('profile-name').value.trim().slice(0, 60);
      var exam = examSel.value;
      var bio = { name: name, exam: exam, district: $('profile-district').value.trim().slice(0, 60),
        education: $('profile-education').value, mobile: $('profile-mobile').value.replace(/[\s-]/g, ''),
        birthYear: $('profile-birthyear').value.trim() };
      if (window.Auth.validateBiodata) {
        var bioBad = window.Auth.validateBiodata(bio);
        if (bioBad) { msg('account-msg', bioBad, false); return; }
      }
      try {
        var old={}; try{old=JSON.parse(localStorage.getItem('ssca_profile_v1')||'{}')||{};}catch(e){} old.name=name; old.exam=exam; old.district=bio.district; old.education=bio.education; old.mobile=bio.mobile; old.birthYear=bio.birthYear; old.updatedAt=Date.now(); biodataState(old); localStorage.setItem('ssca_profile_v1', JSON.stringify(old)); if(window.Auth.saveProfile)window.Auth.saveProfile(old);
        if (exam) localStorage.setItem('ssca_my_exam_v1', JSON.stringify(exam));
        else localStorage.removeItem('ssca_my_exam_v1');
      } catch (e) {}
      msg('account-msg', 'सहेजा गया ✓ बायोडाटा आपके account से जुड़ गया है। कुछ भी मिटा नहीं।', true);
      if (window.Auth.scheduleSync) window.Auth.scheduleSync();
    });
    document.querySelector('[data-auth-status]').textContent = window.Auth.statusText();
    window.Auth.syncNow().then(function () {
      document.querySelector('[data-auth-status]').textContent = window.Auth.statusText();
      if (document.activeElement === $('profile-name') || document.activeElement === examSel) return;
      var p2 = {};
      try { p2 = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {}; } catch (e) {}
      if (p2.name) $('profile-name').value = p2.name;
      if (p2.exam) examSel.value = p2.exam;
    }).catch(function () {});
    $('sync-btn').addEventListener('click', function () {
      var btn = $('sync-btn'); btn.disabled = true;
      window.Auth.syncNow().then(function (r) {
        btn.disabled = false;
        msg('account-msg', 'हो गया ✓ कुल ' + (r ? r.mergedKeys : 0) + ' प्रगति हिस्से सुरक्षित हैं, ' +
          (r ? r.attempts : 0) + ' test प्रयास समेत। कुछ भी मिटा नहीं।', true);
      }).catch(function (err) { btn.disabled = false; msg('account-msg', err.message, false); });
    });
    $('change-password-btn').addEventListener('click', function () {
      var np = $('change-password').value;
      if (np.length < 8) {
        msg('account-msg', 'नया password कम से कम 8 अक्षर का रखो — अक्षर + अंक मिलाकर मज़बूत बनेगा।', false);
        $('change-password').focus(); return;
      }
      if (np !== $('change-password2').value) {
        msg('account-msg', 'दोनों password एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false); return;
      }
      var cbtn = $('change-password-btn'); cbtn.disabled = true;
      window.Auth.changePassword(np).then(function () {
        cbtn.disabled = false;
        $('change-password').value = ''; $('change-password2').value = '';
        msg('account-msg', 'password बदल गया ✓ बाकी सभी phone बंद कर दिए गए हैं।', true);
      }).catch(function (err) { cbtn.disabled = false; msg('account-msg', err.message, false); });
    });
    $('logout-btn').addEventListener('click', function () {
      var lb = $('logout-btn');
      lb.disabled = true; lb.textContent = 'लॉगआउट हो रहा है…';
      window.Auth.signOut().then(function () {
        try { sessionStorage.setItem('ssca_logged_out_v1', '1'); } catch (e) {}
        location.reload();
      }).catch(function () {
        try { sessionStorage.setItem('ssca_logged_out_v1', '1'); } catch (e) {}
        location.reload();
      });
    });
    return;
  }

  show('auth-box');
  try {
    if (sessionStorage.getItem('ssca_logged_out_v1')) {
      sessionStorage.removeItem('ssca_logged_out_v1');
      msg('auth-msg', 'लॉगआउट हो गया ✓ आपकी प्रगति इस phone में सुरक्षित है, कुछ मिटा नहीं। दोबारा login करने पर वही प्रगति मिलेगी। बिना login भी आधी पढ़ाई चालू है।', true);
    } else if (sessionStorage.getItem('ssca_kicked_v1') || new URLSearchParams(location.search).get('kicked')) {
      sessionStorage.removeItem('ssca_kicked_v1');
      /* ?kicked=1 URL me na pada rahe — refresh par purani chetaavni
         dobara nahi aayegi */
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      msg('auth-msg', 'इस account से दूसरे phone पर login हो गया है, इसलिए यहाँ बंद हो गया। एक account एक ही phone पर चलता है। आपकी प्रगति इस phone में सुरक्षित है — दोबारा login करने पर यही phone चालू हो जाएगा और दूसरा बंद।', false);
    }
  } catch (e) {}
  if ((window.PYQEnv && PYQEnv.isWebView) || /FBAN|FBAV|Instagram|Telegram|WhatsApp|Messenger|Line\/|; wv\)/i.test(navigator.userAgent)) { var _gb=$('google-box'); if(_gb)_gb.hidden=true; msg('auth-msg','App के अंदर Google login नहीं चलता — email OTP से login करो, या link copy करके Chrome/Safari में खोलो: ' + location.origin + location.pathname, false); }
  else if (window.Auth.googleEnabled && window.Auth.googleEnabled()) {
    $('google-box').hidden = false;
    $('google-btn').addEventListener('click', function () { if($('google-btn').disabled)return; $('google-btn').disabled=true; setTimeout(function(){$('google-btn').disabled=false;},5000);
      var nx = new URLSearchParams(location.search).get('next');
      window.Auth.signInWithGoogle(
        (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//') === -1) ? nx : '');
    });
  }
  initCaptcha();
  if (hashError) {
    history.replaceState(null, '', location.pathname);
    msg('auth-msg', 'login पूरा नहीं हो पाया — लिंक पुराना हो गया है या Google login बीच में रुक गया। दोबारा कोशिश करो, या email से login करो। बिना login पढ़ाई जारी है, प्रगति सुरक्षित है।', false);
  }
  /* Naya khata: naam + bharti pehle. Bharti chunte hi uska pattern aur
     syllabus dikhta hai, khata bante hi profile + bharti-focus save —
     home par sirf usi bharti ka mission/test/PYQ/report taiyaar. */
  var signupExam = $('signup-exam');
  signupExam.innerHTML = '<option value="">— भर्ती चुनो —</option>' + (window.VACANCY_ORDER || []).map(function (k) {
    return '<option value="' + k + '">' + window.VACANCIES[k].label + '</option>';
  }).join('');
  try {
    var oldProf = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {};
    var oldExam = JSON.parse(localStorage.getItem('ssca_my_exam_v1'));
    if (oldProf.name) $('signup-name').value = oldProf.name;
    if (oldProf.district) $('signup-district').value = oldProf.district;
    if (oldProf.education) $('signup-education').value = oldProf.education;
    signupExam.value = oldProf.exam || oldExam || '';
  } catch (e) {}
  function bhartiReady() {
    var box = $('bharti-ready'), v = window.VACANCIES && window.VACANCIES[signupExam.value];
    if (!v) { box.hidden = true; box.innerHTML = ''; return; }
    var secs = (v.sections || []).map(function (x) { return '<li>' + x.title + '</li>'; }).join('');
    box.innerHTML = '<b>आपका पढ़ाई तैयार ✓</b><br>' + v.label + '<br>' + (v.pattern || '') +
      (secs ? '<ul>' + secs + '</ul>' : '') +
      '<p style="margin:8px 0 0">account बनते ही Home पर सिर्फ़ इसी भर्ती का रोज़ का mission, test, असली पेपर, notes और report मिलेगा — दूसरी भर्ती का फ़ालतू सामान नहीं। भर्ती बाद में Profile से बदल सकते हो।</p>';
    box.hidden = false;
  }
  signupExam.addEventListener('change', bhartiReady);
  bhartiReady();
  function saveSignupProfile() {
    var bio = { name: $('signup-name').value.trim().slice(0, 60), exam: signupExam.value,
      district: $('signup-district').value.trim().slice(0, 60), education: $('signup-education').value };
    try {
      var old = {}; try { old = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {}; } catch (e) {}
      old.name = bio.name; old.exam = bio.exam; old.district = bio.district; old.education = bio.education;
      old.updatedAt = Date.now();
      localStorage.setItem('ssca_profile_v1', JSON.stringify(old));
      if (bio.exam) localStorage.setItem('ssca_my_exam_v1', JSON.stringify(bio.exam));
      if (window.Auth.saveProfile) window.Auth.saveProfile(old);
      if (window.Auth.scheduleSync) window.Auth.scheduleSync();
    } catch (e) {}
    return bio;
  }
  function knownExam() {
    try {
      var e = JSON.parse(localStorage.getItem('ssca_my_exam_v1'));
      if (e && window.VACANCIES && window.VACANCIES[e]) return e;
      var pr = JSON.parse(localStorage.getItem('ssca_profile_v1') || '{}') || {};
      if (pr.exam && window.VACANCIES && window.VACANCIES[pr.exam]) return pr.exam;
    } catch (err) {}
    return '';
  }
  function setMode(m) {
    mode = m;
    $('tab-login').setAttribute('aria-selected', m === 'login' ? 'true' : 'false');
    $('tab-signup').setAttribute('aria-selected', m === 'signup' ? 'true' : 'false');
    $('auth-title').textContent = m === 'login' ? 'वापस स्वागत है' : 'free account बनाओ';
    $('submit-btn').textContent = m === 'login' ? 'login करो' : 'account बनाओ — FREE';
    $('password').setAttribute('autocomplete', m === 'login' ? 'current-password' : 'new-password');
    if (m === 'signup') { $('password').setAttribute('minlength', '8'); $('password').placeholder = 'कम से कम 8 अक्षर'; }
    else { $('password').removeAttribute('minlength'); $('password').placeholder = 'अपना password'; }
    $('pw-hint').hidden = m !== 'signup';
    $('confirm-row').hidden = m !== 'signup';
    $('signup-fields').hidden = m !== 'signup';
    if (m === 'signup') bhartiReady();
    $('reset-btn').hidden = m !== 'login';
    $('submit-btn').hidden = false;
    if (otpMode) {
      /* OTP chalu hai to password ka shabd hi nahi — student confuse
         hota tha ki password likhe ya code */
      var pp = $('point-password');
      if (pp) pp.textContent = 'password याद रखने की ज़रूरत नहीं — email पर आया OTP code ही login है, code किसी को मत बताओ।';
      var pwLabel = document.querySelector('label[for="password"]');
      if (pwLabel) pwLabel.hidden = true;
      $('password').closest('.pw-row').hidden = true;
      $('password').required = false;
      $('confirm-row').hidden = true;
      $('reset-btn').hidden = true;
      $('resend-btn').hidden = true;
      $('submit-btn').textContent = 'email पर OTP code भेजो';
      var on = $('otp-note'); if (on) on.hidden = false;
    }
  }
  setMode('login'); /* pehli baar bhi OTP/password sahi roop dikhe */
  $('tab-login').addEventListener('click', function () { setMode('login'); });
  $('tab-signup').addEventListener('click', function () { setMode('signup'); });
  $('pw-toggle').addEventListener('click', function () {
    var p = $('password');
    p.type = p.type === 'password' ? 'text' : 'password';
    $('pw-toggle').textContent = p.type === 'password' ? 'दिखाओ' : 'छिपाओ';
  });

  $('auth-form').addEventListener('submit', function (e) {
    e.preventDefault();
    /* OTP box khula ho to Enter = code jaancho, naya code mat bhejo */
    if (otpMode && !$('otp-box').hidden) { $('otp-verify-btn').click(); return; }
    var email = $('email').value.trim().toLowerCase();
    var password = $('password').value;
    /* Galat koshishon par thodi der rok (is device par) — password
       andaza lagane walo ke liye; asal seema server par bhi hai. */
    var lock = 0, fails = 0;
    try { lock = +localStorage.getItem('ssca_login_lock_v1') || 0; fails = +localStorage.getItem('ssca_login_fails_v1') || 0; } catch (e) {}
    if (Date.now() < lock) {
      msg('auth-msg', 'बहुत बार गलत कोशिश हो गई। ' + Math.ceil((lock - Date.now()) / 1000) + ' सेकंड रुककर दोबारा कोशिश करो — तब तक Demo पढ़ाई चालू है।', false);
      return;
    }
    if (!email) {
      msg('auth-msg', 'पहले अपना email लिखो — जैसे naam@gmail.com', false);
      $('email').focus(); return;
    }
    if (!otpMode && !password) {
      msg('auth-msg', 'password लिखो।', false);
      $('password').focus(); return;
    }
    if (window.Auth.validateEmail) {
      var bad = window.Auth.validateEmail(email, mode === 'signup') ||
        (!otpMode && mode === 'signup' && window.Auth.validatePassword ? window.Auth.validatePassword(password, email) : '');
      if (bad) { msg('auth-msg', bad, false); return; }
    }
    if (mode === 'signup') {
      if ($('signup-name').value.trim().length < 2) {
        msg('auth-msg', 'पहले अपना पूरा नाम लिखो — report और Profile उसी नाम से बनेगी।', false);
        $('signup-name').focus(); return;
      }
      if (!signupExam.value) {
        msg('auth-msg', 'पहले अपनी भर्ती चुनो — उसी के हिसाब से आपका पूरी पढ़ाई तैयार होगा।', false);
        signupExam.focus(); return;
      }
    }
    if (!otpMode && mode === 'signup' && $('password2').value !== password) {
      msg('auth-msg', 'दोनों password एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false);
      $('password2').focus(); return;
    }
    if (!captchaReady()) { msg('auth-msg', 'पहले नीचे वाली सुरक्षा जाँच पूरी करो, फिर दोबारा दबाओ।', false); return; }
    if (otpMode) { sendOtp(email); return; }
    var btn = $('submit-btn'); btn.disabled = true;
    btn.textContent = 'रुको, हो रहा है…';
    var work = mode === 'login' ? window.Auth.signIn(email, password, captchaToken) : window.Auth.signUp(email, password, captchaToken);
    captchaReset(); /* token ek-baar ka — agli koshish ke liye naya */
    work.then(function (r) {
      try { localStorage.removeItem('ssca_login_fails_v1'); localStorage.removeItem('ssca_login_lock_v1'); } catch (e) {}
      if (mode === 'signup') saveSignupProfile();
      if (r && r.confirmEmail) {
        btn.disabled = false; setMode('login');
        msg('auth-msg', 'account बन गया ✓ अपने email में आया पुष्टि वाला लिंक दबाओ, फिर यहाँ login करो। आपकी भर्ती और नाम इस phone में सहेज लिए हैं — login होते ही पढ़ाई तैयार मिलेगा।', true);
        return;
      }
      msg('auth-msg', r && r.syncError
        ? 'login हो गया ✓ प्रगति अभी सर्वर पर नहीं गई — वह इस phone में सुरक्षित है, बाद में अपने आप जाएगी। पढ़ाई पर ले जा रहे हैं…'
        : 'हो गया ✓ प्रगति सुरक्षित हो गई, कुछ भी मिटा नहीं। पढ़ाई पर ले जा रहे हैं…', true);
      var nx=new URLSearchParams(location.search).get('next');
      var dest = (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//')===-1) ? nx
        : (knownExam() ? 'index.html' : 'login.html?setup=1');
      setTimeout(function () { location.href = dest; }, 900);
    }).catch(function (err) {
      btn.disabled = false; setMode(mode);
      try {
        var f = (+localStorage.getItem('ssca_login_fails_v1') || 0) + 1;
        localStorage.setItem('ssca_login_fails_v1', String(f));
        if (f >= 5) {
          localStorage.setItem('ssca_login_lock_v1', String(Date.now() + 60000));
          localStorage.setItem('ssca_login_fails_v1', '0');
        }
      } catch (e) {}
      msg('auth-msg', err.message, false);
    });
  });

  function otpDest() {
    var nx = new URLSearchParams(location.search).get('next');
    return (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//') === -1) ? nx
      : (knownExam() ? 'index.html' : 'login.html?setup=1');
  }
  var otpSending=false;
  function sendOtp(email) { if(otpSending)return; otpSending=true; var _rb=$('otp-resend-btn'); if(_rb)_rb.disabled=true;
    if (Date.now() < otpCooldownUntil) {
      msg('auth-msg', 'code भेजा जा चुका है — ' + Math.ceil((otpCooldownUntil - Date.now()) / 1000) + ' सेकंड बाद नया code माँग सकते हो। email देखो, स्पैम वाला खाना भी।', false);
      otpSending=false; var _rb0=$('otp-resend-btn'); if(_rb0)_rb0.disabled=false; return;
    }
    var btn = $('submit-btn'); btn.disabled = true; btn.textContent = 'code भेजा जा रहा है…';
    var w = window.Auth.sendEmailOtp(email, captchaToken); captchaReset();
    w.then(function () { otpSending=false; var _rb2=$('otp-resend-btn'); if(_rb2)_rb2.disabled=false;
      otpEmail = email;
      otpCooldownUntil = Date.now() + 60000;
      btn.disabled = false; setMode(mode);
      btn.hidden = true; /* ab kaam sirf code likhna hai */
      $('otp-box').hidden = false;
      updateOtpCount();
      $('otp-code').value = ''; $('otp-code').focus();
      msg('auth-msg', 'OTP code आपके email पर भेज दिया ✓ email खोलकर 8 अंकों का पूरा code नीचे लिखो। code किसी को मत बताओ।', true);
    }).catch(function (err) { otpSending=false; var _rb3=$('otp-resend-btn'); if(_rb3)_rb3.disabled=false;
      btn.disabled = false; setMode(mode);
      msg('auth-msg', err.message, false);
    });
  }
  $('otp-resend-btn').addEventListener('click', function () {
    var email = $('email').value.trim().toLowerCase() || otpEmail;
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना email लिखो।', false); return; }
    if (!captchaReady()) { msg('auth-msg', 'पहले सुरक्षा जाँच पूरी करो, फिर नया code मँगाओ।', false); return; }
    sendOtp(email);
  });
  function updateOtpCount() {
    var n = $('otp-code').value.replace(/\D/g, '').length;
    var el = $('otp-count');
    if (el) el.textContent = n + '/8 अंक लिखे हैं' +
      (n === 8 ? ' ✓ अब नीचे वाला button दबाओ।' : n > 8 ? ' — code 8 अंकों का होता है, email वाला पूरा code जाँचो।' : ' — पूरे 8 अंक लिखो।');
    return n;
  }
  $('otp-code').addEventListener('input', function () {
    /* Chup-chaap kaatna band: jo ank likhe wo dikhenge, ginati neeche
       saaf dikhti hai. Sirf ank ke alawa wala akshar hat-ta hai. */
    var v = $('otp-code').value.replace(/\D/g, '');
    if ($('otp-code').value !== v) $('otp-code').value = v;
    updateOtpCount();
  });
  $('otp-verify-btn').addEventListener('click', function () {
    var email = otpEmail || $('email').value.trim().toLowerCase();
    var code = $('otp-code').value.replace(/\D/g, '');
    /* Adhoora code galat koshish nahi gina jayega — saaf Hindi error */
    if (code.length < 6 || code.length > 10) {
      msg('auth-msg', 'OTP code email में 8 अंकों का आया होगा — अभी ' + code.length +
        ' अंक लिखे हैं। email में आया पूरा code लिखो, कोई अंक छूटे नहीं।', false);
      $('otp-code').focus(); return;
    }
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना email लिखो और OTP code मँगाओ।', false); return; }
    var lock = 0;
    try { lock = +localStorage.getItem('ssca_login_lock_v1') || 0; } catch (e) {}
    if (Date.now() < lock) {
      msg('auth-msg', 'बहुत बार गलत कोशिश हो गई। ' + Math.ceil((lock - Date.now()) / 1000) + ' सेकंड रुककर दोबारा कोशिश करो — तब तक बिना login पढ़ाई जारी है।', false);
      return;
    }
    var btn = $('otp-verify-btn'); btn.disabled = true; btn.textContent = 'code जाँचा जा रहा है…';
    window.Auth.verifyEmailOtp(email, code).then(function (r) {
      try { localStorage.removeItem('ssca_login_fails_v1'); localStorage.removeItem('ssca_login_lock_v1'); } catch (e) {}
      if (mode === 'signup') saveSignupProfile();
      msg('auth-msg', r && r.syncError
        ? 'login हो गया ✓ प्रगति अभी सर्वर पर नहीं गई — वह इस phone में सुरक्षित है, बाद में अपने आप जाएगी। पढ़ाई पर ले जा रहे हैं…'
        : 'हो गया ✓ email की पुष्टि हो गई, प्रगति सुरक्षित है, कुछ भी मिटा नहीं। पढ़ाई पर ले जा रहे हैं…', true);
      setTimeout(function () { location.href = otpDest(); }, 900);
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = 'code जाँचकर login करो';
      try {
        var f = (+localStorage.getItem('ssca_login_fails_v1') || 0) + 1;
        localStorage.setItem('ssca_login_fails_v1', String(f));
        if (f >= 5) {
          localStorage.setItem('ssca_login_lock_v1', String(Date.now() + 60000));
          localStorage.setItem('ssca_login_fails_v1', '0');
        }
      } catch (e) {}
      msg('auth-msg', err.message, false);
    });
  });

  $('resend-btn').addEventListener('click', function () {
    var email = $('email').value.trim().toLowerCase();
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना email लिखो, फिर पुष्टि वाला email दोबारा मँगाओ।', false); $('email').focus(); return; }
    if (!captchaReady()) { msg('auth-msg', 'पहले सुरक्षा जाँच पूरी करो।', false); return; }
    var b = $('resend-btn'); b.disabled = true;
    var w = window.Auth.resendConfirmation(email, captchaToken); captchaReset();
    w.then(function () { otpSending=false; var _rb2=$('otp-resend-btn'); if(_rb2)_rb2.disabled=false;
      msg('auth-msg', 'पुष्टि वाला email भेज दिया ✓ अपना email देखो (स्पैम वाला खाना भी), लिंक दबाकर फिर login करो।', true);
      setTimeout(function () { b.disabled = false; }, 60000);
    }).catch(function (err) { b.disabled = false; msg('auth-msg', err.message, false); });
  });
  $('reset-btn').addEventListener('click', function () {
    var email = $('email').value.trim().toLowerCase();
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना email लिखो, फिर "password भूल गए?" दबाओ।', false); $('email').focus(); return; }
    if (!captchaReady()) { msg('auth-msg', 'पहले नीचे वाली सुरक्षा जाँच पूरी करो, फिर "password भूल गए?" दबाओ।', false); return; }
    var rbtn = $('reset-btn');
    rbtn.disabled = true; rbtn.textContent = 'लिंक भेजा जा रहा है…';
    var resetWork = window.Auth.resetPassword(email, captchaToken); captchaReset(); resetWork.then(function () {
      msg('auth-msg', 'अगर इस email से account है तो password बदलने का लिंक भेज दिया ✓ email देखो (स्पैम वाला खाना भी)। लिंक न आए तो एक घंटे बाद दोबारा कोशिश करो — email भेजने की सीमा होती है, बार-बार दबाने से लिंक और देर से आएगा।', true);
      setTimeout(function () { rbtn.disabled = false; rbtn.textContent = 'password भूल गए?'; }, 60000);
    }).catch(function (err) {
      rbtn.disabled = false; rbtn.textContent = 'password भूल गए?';
      msg('auth-msg', err.message, false);
    });
  });
})();
