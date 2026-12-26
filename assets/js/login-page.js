/* Login page ka mukhya code — pehle login.html ke andar inline tha.
   v198 me lagi CSP (script-src 'self') ne inline script rok diya,
   isliye saare dabbe chhupe reh gaye aur khaali dabba dikha.
   Ab ye bahari file hai, CSP suraksha waisi hi rahegi. */
(function () {
  'use strict';
  var mode = 'login';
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
      if ($('new-password').value !== $('new-password2').value) {
        msg('recovery-msg', 'दोनों पासवर्ड एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false); return;
      }
      var rbtn = e.target.querySelector('button[type="submit"]');
      rbtn.disabled = true;
      window.Auth.updatePassword($('new-password').value, recoveryToken).then(function () {
        history.replaceState(null, '', location.pathname);
        show('auth-box');
        msg('auth-msg', 'पासवर्ड बदल गया ✓ अब नए पासवर्ड से लॉगिन करो। बाकी फ़ोन बंद कर दिए गए हैं।', true);
      }).catch(function (err) { rbtn.disabled = false; msg('recovery-msg', err.message, false); });
    });
    return;
  }

  /* Google se wapas aaye ho to hash wala token session banta hai,
     phir page reload hokar account box dikhata hai (next surakshit). */
  if (window.Auth.handleOAuthReturn && hash.get('access_token') && !recoveryToken) {
    show('auth-box');
    msg('auth-msg', 'Google लॉगिन हो रहा है, रुको…', true);
    window.Auth.handleOAuthReturn().then(function () {
      var nx = new URLSearchParams(location.search).get('next');
      location.href = (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//') === -1) ? nx : 'login.html';
    }).catch(function () {
      msg('auth-msg', 'Google लॉगिन पूरा नहीं हो पाया। दोबारा कोशिश करो, या ईमेल से लॉगिन करो — बिना लॉगिन पढ़ाई जारी है।', false);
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
    $('profile-name').value = prof.name || ''; $('profile-district').value = prof.district || '';
    $('profile-education').value = prof.education || ''; $('profile-mobile').value = prof.mobile || '';
    $('profile-birthyear').value = prof.birthYear || '';
    function biodataState(p) {
      var fields = [p.name, p.exam, p.district, p.education, p.mobile, p.birthYear];
      var done = fields.filter(function (x) { return !!x; }).length;
      $('biodata-state').textContent = 'बायोडाटा ' + done + '/6 पूरा है' +
        (done < 6 ? ' — बाकी जानकारी भरने से रिपोर्ट और मार्गदर्शन आपके हिसाब से बनेगा।' : ' ✓ पूरा है।');
    }
    biodataState(prof);
    if (new URLSearchParams(location.search).get('setup')) {
      msg('account-msg', 'स्वागत है ✓ अब अपनी भर्ती चुनकर बायोडाटा सहेजो — उसके बाद होम पर सिर्फ़ आपकी भर्ती का मिशन, टेस्ट, असली पेपर और रिपोर्ट तैयार मिलेगा।', true);
    } if(window.Auth.photoUrl)window.Auth.photoUrl().then(function(u){if(u){var im=$('profile-photo');im.src=u;im.style.display='block';}});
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
      msg('account-msg', 'सहेजा गया ✓ बायोडाटा आपके खाते से जुड़ गया है। कुछ भी मिटा नहीं।', true);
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
    $('profile-photo-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      msg('account-msg', 'फ़ोटो सुरक्षित हो रही है…', true);
      window.Auth.uploadPhoto(f).then(function (path) {
        var old={}; try{old=JSON.parse(localStorage.getItem('ssca_profile_v1')||'{}')||{};}catch(x){}
        old.photoPath=path; old.updatedAt=Date.now();
        try{localStorage.setItem('ssca_profile_v1',JSON.stringify(old));}catch(x){}
        if(window.Auth.saveProfile)window.Auth.saveProfile(old);
        return window.Auth.photoUrl();
      }).then(function(u){ if(u){var im=$('profile-photo');im.src=u;im.style.display='block';}
        msg('account-msg','फ़ोटो सुरक्षित हो गई ✓',true);
      }).catch(function(err){ msg('account-msg', err.message, false); });
    });
    $('sync-btn').addEventListener('click', function () {
      var btn = $('sync-btn'); btn.disabled = true;
      window.Auth.syncNow().then(function (r) {
        btn.disabled = false;
        msg('account-msg', 'हो गया ✓ कुल ' + (r ? r.mergedKeys : 0) + ' प्रगति हिस्से सुरक्षित हैं, ' +
          (r ? r.attempts : 0) + ' टेस्ट प्रयास समेत। कुछ भी मिटा नहीं।', true);
      }).catch(function (err) { btn.disabled = false; msg('account-msg', err.message, false); });
    });
    $('change-password-btn').addEventListener('click', function () {
      var np = $('change-password').value;
      if (np !== $('change-password2').value) {
        msg('account-msg', 'दोनों पासवर्ड एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false); return;
      }
      var cbtn = $('change-password-btn'); cbtn.disabled = true;
      window.Auth.changePassword(np).then(function () {
        cbtn.disabled = false;
        $('change-password').value = ''; $('change-password2').value = '';
        msg('account-msg', 'पासवर्ड बदल गया ✓ बाकी सभी फ़ोन बंद कर दिए गए हैं।', true);
      }).catch(function (err) { cbtn.disabled = false; msg('account-msg', err.message, false); });
    });
    $('logout-btn').addEventListener('click', function () {
      window.Auth.signOut().then(function () { location.reload(); });
    });
    return;
  }

  show('auth-box');
  try {
    if (sessionStorage.getItem('ssca_kicked_v1') || new URLSearchParams(location.search).get('kicked')) {
      sessionStorage.removeItem('ssca_kicked_v1');
      msg('auth-msg', 'इस खाते से दूसरे फ़ोन पर लॉगिन हो गया है, इसलिए यहाँ बंद हो गया। एक खाता एक ही फ़ोन पर चलता है। आपकी प्रगति इस फ़ोन में सुरक्षित है — दोबारा लॉगिन करने पर यही फ़ोन चालू हो जाएगा और दूसरा बंद।', false);
    }
  } catch (e) {}
  if (window.Auth.googleEnabled && window.Auth.googleEnabled()) {
    $('google-box').hidden = false;
    $('google-btn').addEventListener('click', function () {
      var nx = new URLSearchParams(location.search).get('next');
      window.Auth.signInWithGoogle(
        (nx && /^[a-z0-9._/?=&%#-]+$/i.test(nx) && nx.indexOf('//') === -1) ? nx : '');
    });
  }
  initCaptcha();
  if (hashError) {
    history.replaceState(null, '', location.pathname);
    msg('auth-msg', 'ईमेल वाला लिंक पुराना हो गया है या पहले इस्तेमाल हो चुका है। नीचे ईमेल लिखकर "पासवर्ड भूल गए?" से नया लिंक मँगाओ।', false);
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
    box.innerHTML = '<b>आपका अध्ययन तैयार ✓</b><br>' + v.label + '<br>' + (v.pattern || '') +
      (secs ? '<ul>' + secs + '</ul>' : '') +
      '<p style="margin:8px 0 0">खाता बनते ही होम पर सिर्फ़ इसी भर्ती का रोज़ का मिशन, टेस्ट, असली पेपर, नोट्स और रिपोर्ट मिलेगा — दूसरी भर्ती का फ़ालतू सामान नहीं। भर्ती बाद में प्रोफ़ाइल से बदल सकते हो।</p>';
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
    $('auth-title').textContent = m === 'login' ? 'वापस स्वागत है 👋' : 'मुफ़्त खाता बनाओ 🎯';
    $('submit-btn').textContent = m === 'login' ? 'लॉगिन करो' : 'खाता बनाओ — मुफ़्त';
    $('password').setAttribute('autocomplete', m === 'login' ? 'current-password' : 'new-password');
    if (m === 'signup') { $('password').setAttribute('minlength', '8'); $('password').placeholder = 'कम से कम 8 अक्षर'; }
    else { $('password').removeAttribute('minlength'); $('password').placeholder = 'अपना पासवर्ड'; }
    $('pw-hint').hidden = m !== 'signup';
    $('confirm-row').hidden = m !== 'signup';
    $('signup-fields').hidden = m !== 'signup';
    if (m === 'signup') bhartiReady();
    $('reset-btn').hidden = m !== 'login';
  }
  $('tab-login').addEventListener('click', function () { setMode('login'); });
  $('tab-signup').addEventListener('click', function () { setMode('signup'); });
  $('pw-toggle').addEventListener('click', function () {
    var p = $('password');
    p.type = p.type === 'password' ? 'text' : 'password';
    $('pw-toggle').textContent = p.type === 'password' ? 'दिखाओ' : 'छिपाओ';
  });

  $('auth-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('email').value.trim().toLowerCase();
    var password = $('password').value;
    /* Galat koshishon par thodi der rok (is device par) — password
       andaza lagane walo ke liye; asal seema server par bhi hai. */
    var lock = 0, fails = 0;
    try { lock = +localStorage.getItem('ssca_login_lock_v1') || 0; fails = +localStorage.getItem('ssca_login_fails_v1') || 0; } catch (e) {}
    if (Date.now() < lock) {
      msg('auth-msg', 'बहुत बार गलत कोशिश हो गई। ' + Math.ceil((lock - Date.now()) / 1000) + ' सेकंड रुककर दोबारा कोशिश करो — तब तक डेमो पढ़ाई चालू है।', false);
      return;
    }
    if (window.Auth.validateEmail) {
      var bad = window.Auth.validateEmail(email, mode === 'signup') ||
        (mode === 'signup' && window.Auth.validatePassword ? window.Auth.validatePassword(password, email) : '');
      if (bad) { msg('auth-msg', bad, false); return; }
    }
    if (mode === 'signup') {
      if ($('signup-name').value.trim().length < 2) {
        msg('auth-msg', 'पहले अपना पूरा नाम लिखो — रिपोर्ट और प्रोफ़ाइल उसी नाम से बनेगी।', false);
        $('signup-name').focus(); return;
      }
      if (!signupExam.value) {
        msg('auth-msg', 'पहले अपनी भर्ती चुनो — उसी के हिसाब से आपका पूरा अध्ययन तैयार होगा।', false);
        signupExam.focus(); return;
      }
    }
    if (mode === 'signup' && $('password2').value !== password) {
      msg('auth-msg', 'दोनों पासवर्ड एक जैसे नहीं हैं — दोबारा ध्यान से लिखो।', false);
      $('password2').focus(); return;
    }
    if (!captchaReady()) { msg('auth-msg', 'पहले नीचे वाली सुरक्षा जाँच पूरी करो, फिर दोबारा दबाओ।', false); return; }
    var btn = $('submit-btn'); btn.disabled = true;
    btn.textContent = 'रुको, हो रहा है…';
    var work = mode === 'login' ? window.Auth.signIn(email, password, captchaToken) : window.Auth.signUp(email, password, captchaToken);
    captchaReset(); /* token ek-baar ka — agli koshish ke liye naya */
    work.then(function (r) {
      try { localStorage.removeItem('ssca_login_fails_v1'); localStorage.removeItem('ssca_login_lock_v1'); } catch (e) {}
      if (mode === 'signup') saveSignupProfile();
      if (r && r.confirmEmail) {
        btn.disabled = false; setMode('login');
        msg('auth-msg', 'खाता बन गया ✓ अपने ईमेल में आया पुष्टि वाला लिंक दबाओ, फिर यहाँ लॉगिन करो। आपकी भर्ती और नाम इस फ़ोन में सहेज लिए हैं — लॉगिन होते ही अध्ययन तैयार मिलेगा।', true);
        return;
      }
      msg('auth-msg', r && r.syncError
        ? 'लॉगिन हो गया ✓ प्रगति अभी सर्वर पर नहीं गई — वह इस फ़ोन में सुरक्षित है, बाद में अपने आप जाएगी। पढ़ाई पर ले जा रहे हैं…'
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

  $('resend-btn').addEventListener('click', function () {
    var email = $('email').value.trim().toLowerCase();
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना ईमेल लिखो, फिर पुष्टि वाला ईमेल दोबारा मँगाओ।', false); $('email').focus(); return; }
    if (!captchaReady()) { msg('auth-msg', 'पहले सुरक्षा जाँच पूरी करो।', false); return; }
    var b = $('resend-btn'); b.disabled = true;
    var w = window.Auth.resendConfirmation(email, captchaToken); captchaReset();
    w.then(function () {
      msg('auth-msg', 'पुष्टि वाला ईमेल भेज दिया ✓ अपना ईमेल देखो (स्पैम वाला खाना भी), लिंक दबाकर फिर लॉगिन करो।', true);
      setTimeout(function () { b.disabled = false; }, 60000);
    }).catch(function (err) { b.disabled = false; msg('auth-msg', err.message, false); });
  });
  $('reset-btn').addEventListener('click', function () {
    var email = $('email').value.trim().toLowerCase();
    if (!email) { msg('auth-msg', 'पहले ऊपर अपना ईमेल लिखो, फिर "पासवर्ड भूल गए?" दबाओ।', false); $('email').focus(); return; }
    if (!captchaReady()) { msg('auth-msg', 'पहले नीचे वाली सुरक्षा जाँच पूरी करो, फिर "पासवर्ड भूल गए?" दबाओ।', false); return; }
    var rbtn = $('reset-btn');
    rbtn.disabled = true; rbtn.textContent = 'लिंक भेजा जा रहा है…';
    var resetWork = window.Auth.resetPassword(email, captchaToken); captchaReset(); resetWork.then(function () {
      msg('auth-msg', 'अगर इस ईमेल से खाता है तो पासवर्ड बदलने का लिंक भेज दिया ✓ ईमेल देखो (स्पैम वाला खाना भी)। लिंक न आए तो एक घंटे बाद दोबारा कोशिश करो — ईमेल भेजने की सीमा होती है, बार-बार दबाने से लिंक और देर से आएगा।', true);
      setTimeout(function () { rbtn.disabled = false; rbtn.textContent = 'पासवर्ड भूल गए?'; }, 60000);
    }).catch(function (err) {
      rbtn.disabled = false; rbtn.textContent = 'पासवर्ड भूल गए?';
      msg('auth-msg', err.message, false);
    });
  });
})();
