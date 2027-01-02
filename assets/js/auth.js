/* Free real login (Supabase Auth, REST API — koi SDK/CDN bojh nahi)
   Niyam:
   - Demo bina login, poora content free login se (guest demo gate).
   - Ek account ek device; dusre device login par pehla logout.
   - Config (data/auth-config.js) khaali ho to login button hi nahi dikhta,
     koi nakli login nahi. Site bilkul nahi toot-ti.
   - Login par is device ki progress aur cloud progress MERGE hoti hai,
     koi key delete nahi hoti. Logout par local progress waisi ki waisi rehti hai.
   - Password kabhi is code me save nahi hota; session token Supabase deta hai. */
(function () {
  'use strict';

  /* common.js ke BACKUP_KEYS jaisi hi suchi — yahi progress cloud me jaati hai.
     Session key (ssca_auth_session_v1) is suchi me NAHI hai. */
  var PROGRESS_KEYS = ['ssca_attempts_v1', 'ssca_wrong_v1', 'ssca_skipped_v1', 'ssca_prefs_v1',
    'ssca_coach_profile_v1', 'ssca_coach_diagnostic_v1', 'ssca_revision_v1', 'ssca_seen_v1',
    'ssca_mission_v1', 'ssca_typing_v1', 'ssca_revision_done_v1', 'ssca_last_backup_v1',
    'ssca_master_v1', 'ssca_reports_v1', 'ssca_flash_v1', 'ssca_roz20_v1', 'ssca_target_pct_v1',
    'ssca_attempt_inprogress_v1', 'ssca_exam_date_v1', 'ssca_offline_packs_v1', 'ssca_typing_last_passage_v1',
    'ssca_done_qids_v1', 'ssca_answered_qids_v1', 'ssca_last_time_analysis_v1', 'ssca_my_exam_v1',
    'ssca_daily_mission_v1', 'ssca_hour_plan_v1', 'ssca_install_dismissed_v1', 'ssca_galti_v1',
    'ssca_profile_v1', 'ssca_notes_bookmarks_v1', 'ssca_omr_answers_v1', 'ssca_saathi_v1',
    'ssca_battle_history_v1', 'ssca_battle_record_v1'];
  var SESSION_KEY = 'ssca_auth_session_v1';

  function cfg() {
    var c = (typeof window !== 'undefined' && window.AUTH_CONFIG) || {};
    return { url: String(c.url || '').replace(/\/+$/, ''), anonKey: String(c.anonKey || ''),
      googleEnabled: c.googleEnabled === true,
      turnstileSiteKey: String(c.turnstileSiteKey || ''),
      emailConfirmRequired: c.emailConfirmRequired === true,
      emailOtpEnabled: c.emailOtpEnabled === true,
      singleDevice: c.singleDevice !== false };
  }
  function configured() { var c = cfg(); return !!(c.url && c.anonKey); }
  /* Config-gated: dashboard setup na ho to ye dono false rahenge aur
     login page par Google button / captcha dikhega hi nahi. */
  function googleEnabled() { return configured() && cfg().googleEnabled; }
  function turnstileSiteKey() { return configured() ? cfg().turnstileSiteKey : ''; }
  function emailOtpEnabled() { return configured() && cfg().emailOtpEnabled; }
  /* Captcha token Supabase REST body me is naam se jaata hai.
     Token ek-baar ka hota hai (300 second seema) — har koshish ke baad
     widget reset karke naya token lena padta hai (login.html karta hai). */
  function withCaptcha(body, captchaToken) {
    if (captchaToken) body.gotrue_meta_security = { captcha_token: captchaToken };
    return body;
  }

  /* ---------- Email/password jaanch (Vishal aadesh 25 Dec) ----------
     Sach: email ka malik hona sirf confirm-link/Google se sabit hota hai
     (dashboard SMTP + Confirm email ON chahiye). Tab tak nakli/faltu
     email aur kamzor password yahin rukenge. */
  var DISPOSABLE = ['tempmail.com','temp-mail.org','10minutemail.com','guerrillamail.com',
    'mailinator.com','yopmail.com','throwawaymail.com','fakeinbox.com','sharklasers.com',
    'getnada.com','maildrop.cc','dispostable.com','trashmail.com','example.com','test.com',
    'tempinbox.com','mailnesia.com','mintemail.com','spamgourmet.com','mytemp.email',
    'tempmailo.com','burnermail.io','emailondeck.com','inboxkitten.com','mohmal.com',
    'tmail.com','tmpmail.org','anonbox.net','mailcatch.com','spambox.us','trash-mail.com'];
  /* Asal bade email provider + unke sahi pate. Galat spelling wala
     domain (gnail.coms, gamil.com, gmail.con, yahooo.com) inhi se
     milakar roka jata hai — Vishal ne 26 Dec ko farzi gnail.coms
     khata banakar dikhaya, wahi galti dobara nahi hogi. */
  var KNOWN_DOMAINS = ['gmail.com','googlemail.com','yahoo.com','yahoo.co.in','yahoo.in',
    'yahoo.co.uk','outlook.com','outlook.in','outlook.co.in','hotmail.com','hotmail.co.in',
    'hotmail.co.uk','live.com','live.in','live.co.in','live.co.uk','rediffmail.com',
    'rediff.com','icloud.com','me.com','mac.com','zoho.com','zoho.in','zoho.eu',
    'proton.me','protonmail.com','protonmail.ch','pm.me','msn.com','aol.com','aol.co.uk',
    'mail.com','email.com','ymail.com','rocketmail.com','gmx.com','gmx.net','gmx.de',
    'yandex.com','yandex.ru','qq.com','163.com','126.com','fastmail.com','hushmail.com',
    'tutanota.com','tuta.io','inbox.com','gail.com'];
  var DOMAIN_STEMS = { gmail: 'gmail.com', googlemail: 'gmail.com', yahoo: 'yahoo.com',
    outlook: 'outlook.com', hotmail: 'hotmail.com', rediffmail: 'rediffmail.com',
    icloud: 'icloud.com', protonmail: 'protonmail.com', zoho: 'zoho.com',
    live: 'live.com', msn: 'msn.com', aol: 'aol.com', ymail: 'ymail.com' };
  var FAKE_LOCAL = ['fake','asdf','qwerty','dummy','test123','abc123','xyz123',
    'tempmail','disposable','noemail','nomail','farzi','nakli'];
  var FAKE_TLD = ['con','cmo','comm','coms','om','cm','coom','nett','orgg','inn','coo'];
  function editDistance(a, b) {
    var i, j, prev = [], cur = [];
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur[0] = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
          prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[b.length];
  }
  /* Galat-spelling domain par sahi pata sujhata hai, warna ''. */
  function typoDomainSuggestion(domain) {
    if (KNOWN_DOMAINS.indexOf(domain) !== -1) return '';
    if (/\.(gov|nic|ac|edu)\.in$/.test(domain)) return '';
    var stem = domain.split('.')[0];
    if (DOMAIN_STEMS[stem]) return DOMAIN_STEMS[stem];
    var stems = ['gmail','yahoo','outlook','hotmail','rediffmail','icloud'];
    for (var s = 0; s < stems.length; s++) {
      if (stem.indexOf(stems[s]) !== -1) return DOMAIN_STEMS[stems[s]];
    }
    var TYPO_MAP = { 'gamil.com': 'gmail.com', 'gmial.com': 'gmail.com',
      'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmal.com': 'gmail.com',
      'yhaoo.com': 'yahoo.com', 'yahho.com': 'yahoo.com', 'hotmial.com': 'hotmail.com',
      'outlok.com': 'outlook.com', 'rediffmal.com': 'rediffmail.com' };
    if (TYPO_MAP[domain]) return TYPO_MAP[domain];
    var best = '', bestD = 99;
    for (var k = 0; k < KNOWN_DOMAINS.length; k++) {
      var d = editDistance(domain, KNOWN_DOMAINS[k]);
      if (d < bestD) { bestD = d; best = KNOWN_DOMAINS[k]; }
    }
    var limit = domain.length <= 8 ? 1 : 2;
    return bestD <= limit ? best : '';
  }
  var COMMON_PW = ['password','password1','12345678','123456789','qwerty123','11111111',
    '00000000','abcdefgh','rajasthan','student1','iloveyou','sunshine','football',
    'password123','1234567890','qwertyuiop','india123','bharat123','jaipur123','admin123'];
  function normalizeEmail(email) { return String(email || '').trim().toLowerCase(); }
  /* forSignup=true par sakht jaanch: ek Gmail = ek hi khata. Gmail me
     bindu (.) aur +tag se wahi inbox dusra khata ban jaata tha — naya
     khata sirf saade asal pate se banega. Purane khate login par nahi
     rukenge (login par sirf roop ki jaanch), warna asal vidyarthi
     bahar band ho jayega. */
  function validateEmail(email, forSignup) {
    email = normalizeEmail(email);
    if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email) ||
        email.indexOf('..') !== -1 || /^[._%+-]/.test(email) || /[._%+-]@/.test(email)) {
      return 'email सही नहीं लग रहा — अपना असली email लिखो, जैसे naam@gmail.com';
    }
    if (!forSignup) return '';
    var parts = email.split('@'), local = parts[0], domain = parts[1];
    if (DISPOSABLE.indexOf(domain) !== -1) {
      return 'यह अस्थायी email नहीं चलेगा — अपना असली email लिखो, प्रगति उसी से सुरक्षित रहेगी।';
    }
    var suggest = typoDomainSuggestion(domain);
    if (suggest) {
      return 'email में गलती लग रही है — क्या आपका मतलब ' + local + '@' + suggest +
        ' है? सही असली email लिखो, गलत email से account नहीं बनेगा।';
    }
    if (FAKE_TLD.indexOf(domain.split('.').pop()) !== -1) {
      return 'email का आखिरी हिस्सा गलत लग रहा है — अपना असली email लिखो, जैसे naam@gmail.com';
    }
    if (FAKE_LOCAL.indexOf(local) !== -1) {
      return 'यह फर्जी email नहीं चलेगा — अपना असली email लिखो, प्रगति उसी से सुरक्षित रहेगी।';
    }
    if (local.indexOf('+') !== -1) {
      return 'email में + वाला दूसरा पता नहीं चलेगा — एक email से एक ही account बनेगा। अपना असली सादा email लिखो।';
    }
    if ((domain === 'gmail.com' || domain === 'googlemail.com') && local.indexOf('.') !== -1) {
      return 'Gmail में बिंदु (.) लगाकर दूसरा account नहीं बनेगा — एक Gmail से एक ही account। बिंदु हटाकर अपना असली Gmail लिखो।';
    }
    if (domain === 'googlemail.com') {
      return 'googlemail की जगह अपना असली gmail.com वाला पता लिखो — एक Gmail से एक ही account बनेगा।';
    }
    return '';
  }
  function validatePassword(password, email) {
    password = String(password || '');
    if (password.length < 8) return 'password कम से कम 8 अक्षर का रखो।';
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      return 'password में अक्षर और अंक दोनों रखो — जैसे padhai2027 जैसा कुछ अपना।';
    }
    if (COMMON_PW.indexOf(password.toLowerCase()) !== -1 ||
        /(0123|1234|2345|3456|4567|5678|6789|abcd|qwerty)/i.test(password) ||
        /^(.)\1+$/.test(password)) {
      return 'यह password बहुत आम है, कोई भी अंदाज़ा लगा लेगा — अपना अलग मज़बूत password रखो।';
    }
    var local = normalizeEmail(email).split('@')[0].replace(/[^a-z0-9]/g, '');
    if (local && local.length >= 4 &&
        password.toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(local) !== -1) {
      return 'password में अपना email/नाम मत रखो — कुछ अलग रखो।';
    }
    return '';
  }
  /* Biodata jaanch: mobile/janm-varsh vaikalpik hain, diye jayein to
     sahi roop ke hon. Aadhaar number kabhi nahi manga jayega. */
  function validateBiodata(prof) {
    prof = prof || {};
    var mobile = String(prof.mobile || '').replace(/[\s-]/g, '');
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) {
      return 'मोबाइल नंबर सही नहीं लग रहा — 10 अंकों का अपना नंबर लिखो, या खाली छोड़ दो।';
    }
    var yr = String(prof.birthYear || '').trim();
    if (yr && (!/^\d{4}$/.test(yr) || +yr < 1950 || +yr > new Date().getFullYear() - 5)) {
      return 'जन्म वर्ष सही नहीं लग रहा — जैसे 2005, या खाली छोड़ दो।';
    }
    return '';
  }

  /* ---------- Merge: kuch bhi delete nahi ---------- */
  function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (isPlainObject(v)) return '{' + Object.keys(v).sort().map(function (k) {
      return JSON.stringify(k) + ':' + stable(v[k]);
    }).join(',') + '}';
    return JSON.stringify(v);
  }
  function mergeValue(local, remote) {
    if (local == null || local === '') return remote;
    if (remote == null || remote === '') return local;
    if (Array.isArray(local) && Array.isArray(remote)) {
      var seen = {}, out = [];
      local.concat(remote).forEach(function (item) {
        var s = stable(item);
        if (!seen[s]) { seen[s] = 1; out.push(item); }
      });
      return out;
    }
    if (isPlainObject(local) && isPlainObject(remote)) {
      var merged = {};
      Object.keys(remote).forEach(function (k) { merged[k] = remote[k]; });
      Object.keys(local).forEach(function (k) {
        merged[k] = Object.prototype.hasOwnProperty.call(remote, k)
          ? mergeValue(local[k], remote[k]) : local[k];
      });
      return merged;
    }
    if (typeof local === 'number' && typeof remote === 'number') return Math.max(local, remote);
    if (typeof local === 'boolean' && typeof remote === 'boolean') return local || remote;
    return local; /* scalar takraav me is device ka taaza maan */
  }

  /* Per-key merge — backup import (coach-core) wale hi niyam.
     Generic recursive merge KHATARNAK tha: in-progress test ke positional
     answers/marked array union se lambai badal jaati thi aur resume toot
     jaata tha; khaali local naam cloud ke naam ko mita deta tha; purane din
     ke mission tick aaj me ghus jaate the. Isliye har key ka apna niyam. */
  function unionBy(a, b, keyFn) {
    var seen = {}, out = [];
    (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(function (x) {
      var k; try { k = keyFn(x); } catch (e) { k = stable(x); }
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  }
  function mergeGaltiEntry(x, y) {
    if (!x) return y;
    if (!y) return x;
    var xDay = [x.lastWrong || '', x.closedDay || '', x.lastCorrectDay || ''].sort().pop();
    var yDay = [y.lastWrong || '', y.closedDay || '', y.lastCorrectDay || ''].sort().pop();
    var fresh = yDay > xDay ? y : x, other = fresh === y ? x : y;
    var lastWrong = [x.lastWrong || '', y.lastWrong || ''].sort().pop();
    var closedDay = [x.closedDay || '', y.closedDay || ''].sort().pop();
    var closed = !!(closedDay && closedDay >= lastWrong && (x.closed || y.closed));
    var merged = {
      kind: fresh.kind || other.kind || '',
      streak: closed ? Math.max(x.streak || 0, y.streak || 0) : (fresh.streak || 0),
      lapses: Math.max(x.lapses || 0, y.lapses || 0),
      closed: closed,
      subject: fresh.subject || other.subject || '',
      lastWrong: lastWrong,
      lastCorrectDay: [x.lastCorrectDay || '', y.lastCorrectDay || ''].sort().pop()
    };
    if (closed) merged.closedDay = closedDay;
    return merged;
  }
  function mergeDayState(a, b, sameDay) {
    if ((b.date || '') > (a.date || '')) return b;
    if ((a.date || '') > (b.date || '')) return a;
    return sameDay(a, b);
  }
  function orMap(x, y) {
    var out = {};
    [x || {}, y || {}].forEach(function (d) {
      Object.keys(d).forEach(function (id) { out[id] = !!(out[id] || d[id]); });
    });
    return out;
  }
  function mergeKey(k, a, b) { /* a = local (is device), b = remote (cloud) */
    if (a == null) return b;
    if (b == null) return a;
    switch (k) {
      case 'ssca_attempts_v1':
        return unionBy(a, b, function (x) { return x.testId + '|' + x.at + '|' + x.score; })
          .sort(function (x, y) { return x.at - y.at; });
      case 'ssca_wrong_v1': case 'ssca_skipped_v1': case 'ssca_notes_bookmarks_v1':
        return unionBy(a, b, function (x) { return stable(x); });
      case 'ssca_typing_v1':
        return unionBy(a, b, function (x) { return x.at + '|' + x.lang + '|' + x.wpm; })
          .sort(function (x, y) { return x.at - y.at; }).slice(-100);
      case 'ssca_battle_history_v1':
        return unionBy(a, b, function (x) { return x.code; })
          .sort(function (x, y) { return (y.at || 0) - (x.at || 0); }).slice(0, 50);
      case 'ssca_battle_record_v1': {
        var doneU = unionBy(a.done || [], b.done || [], function (x) { return x; });
        var big = ((a.win || 0) + (a.loss || 0) + (a.draw || 0)) >= ((b.win || 0) + (b.loss || 0) + (b.draw || 0)) ? a : b;
        return { win: Math.max(a.win || 0, b.win || 0), loss: Math.max(a.loss || 0, b.loss || 0),
          draw: Math.max(a.draw || 0, b.draw || 0), streak: big.streak || 0,
          best: Math.max(a.best || 0, b.best || 0), done: doneU.slice(-200) };
      }
      case 'ssca_reports_v1':
        return unionBy(a, b, function (x) { return x.qid + '|' + x.at; });
      case 'ssca_revision_v1': {
        var rev = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          var x = a[id], y = b[id];
          if (!x) { rev[id] = y; return; }
          if (!y) { rev[id] = x; return; }
          var hi = (y.stage || 0) > (x.stage || 0) ? y
            : (x.stage || 0) > (y.stage || 0) ? x
            : ((y.due || '9999') < (x.due || '9999') ? y : x);
          rev[id] = { stage: hi.stage || 0, due: hi.due,
            lapses: Math.max(x.lapses || 0, y.lapses || 0),
            added: [x.added || '9999', y.added || '9999'].sort()[0] };
          if (x.via || y.via) rev[id].via = hi.via || x.via || y.via;
        });
        return rev;
      }
      case 'ssca_galti_v1': {
        var gal = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          gal[id] = mergeGaltiEntry(a[id], b[id]);
        });
        return gal;
      }
      case 'ssca_seen_v1': case 'ssca_done_qids_v1': case 'ssca_answered_qids_v1': {
        var seenMap = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          seenMap[id] = Math.max(+a[id] || 0, +b[id] || 0);
        });
        return seenMap;
      }
      case 'ssca_revision_done_v1': case 'ssca_last_backup_v1': case 'ssca_install_dismissed_v1':
        return Math.max(+a || 0, +b || 0);
      case 'ssca_coach_diagnostic_v1': case 'ssca_last_time_analysis_v1': case 'ssca_omr_answers_v1':
        /* Poora record ek saath — taaza savedAt/at wala jeete, aadha-aadha nahi */
        return ((b.savedAt || b.at || 0) > (a.savedAt || a.at || 0)) ? b : a;
      case 'ssca_master_v1': {
        var mas = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          var x = a[id], y = b[id];
          if (!x) mas[id] = y;
          else if (!y) mas[id] = x;
          else mas[id] = { rounds: Math.max(x.rounds || 0, y.rounds || 0),
            best: Math.max(x.best || 0, y.best || 0), lastAt: Math.max(x.lastAt || 0, y.lastAt || 0) };
        });
        return mas;
      }
      case 'ssca_flash_v1': case 'ssca_roz20_v1': {
        var fl = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          fl[id] = a[id] && b[id]
            ? (((b[id].at || b[id]) > (a[id].at || a[id])) ? b[id] : a[id])
            : (a[id] || b[id]);
        });
        return fl;
      }
      case 'ssca_mission_v1':
        return mergeDayState(a, b, function (x, y) {
          return { date: x.date, done: orMap(x.done, y.done), core: orMap(x.core, y.core) };
        });
      case 'ssca_daily_mission_v1':
        return mergeDayState(a, b, function (x, y) {
          return { date: x.date, tasks: orMap(x.tasks, y.tasks) };
        });
      case 'ssca_hour_plan_v1':
        return mergeDayState(a, b, function (x, y) {
          return { date: x.date, step: Math.max(x.step || 0, y.step || 0) };
        });
      case 'ssca_attempt_inprogress_v1': {
        /* Per test poora save — taaza savedAt wala; answers array kabhi union nahi */
        if (!isPlainObject(a) || !isPlainObject(b)) return a;
        var inp = {};
        Object.keys(b).concat(Object.keys(a)).forEach(function (id) {
          var x = a[id], y = b[id];
          inp[id] = (x && y) ? (((y.savedAt || 0) > (x.savedAt || 0)) ? y : x) : (x || y);
        });
        return inp;
      }
      case 'ssca_exam_date_v1': case 'ssca_offline_packs_v1': case 'ssca_typing_last_passage_v1':
        return (isPlainObject(a) && isPlainObject(b)) ? Object.assign({}, b, a) : a;
      case 'ssca_profile_v1':
        /* Naam+bharti: taaza updatedAt wala poora jeete; bina samay ke
           khaali field bhare hue ko nahi mitayega */
        if (isPlainObject(a) && isPlainObject(b) && (a.updatedAt || b.updatedAt)) {
          return (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
        }
        return mergeValue(a, b);
      case 'ssca_my_exam_v1':
        return a || b;
      case 'ssca_saathi_v1': {
        /* Trial ek baar hi: sabse pehla trialStart jeete taaki dusre
           device se dobara 7 din na milein. paidUntil/refundedAt ka sach
           server hai — sabse taaza (updatedAt) wali sthiti jeete, warna
           refund ke baad purani tareekh wapas kheench aayegi. */
        if (!isPlainObject(a) || !isPlainObject(b)) return a;
        var ts = [a.trialStart, b.trialStart].filter(Boolean);
        var wl = [a.waitlistAt, b.waitlistAt].filter(Boolean);
        var newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
        return { trialStart: ts.length ? Math.min.apply(null, ts) : undefined,
          paidUntil: newer.paidUntil || undefined,
          refundedAt: newer.refundedAt || undefined,
          waitlistAt: wl.length ? Math.min.apply(null, wl) : undefined,
          updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) };
      }
      default:
        if (Array.isArray(a) && Array.isArray(b)) return unionBy(a, b, stable);
        if (isPlainObject(a) && isPlainObject(b)) return mergeValue(a, b);
        return a === '' ? b : a;
    }
  }
  function mergeProgress(local, remote) {
    var out = {};
    local = isPlainObject(local) ? local : {};
    remote = isPlainObject(remote) ? remote : {};
    PROGRESS_KEYS.forEach(function (k) {
      var hasL = Object.prototype.hasOwnProperty.call(local, k);
      var hasR = Object.prototype.hasOwnProperty.call(remote, k);
      if (hasL && hasR) out[k] = mergeKey(k, local[k], remote[k]);
      else if (hasL) out[k] = local[k];
      else if (hasR) out[k] = remote[k];
    });
    /* Profile cloud se taaza aaya ho to meri-bharti bhi usi ki rakho,
       warna purani bharti naam ke saath takrayegi */
    var lp = local.ssca_profile_v1, rp = remote.ssca_profile_v1;
    if (isPlainObject(lp) && isPlainObject(rp) &&
        (rp.updatedAt || 0) > (lp.updatedAt || 0) && rp.exam) {
      out.ssca_my_exam_v1 = rp.exam;
    }
    return out;
  }

  /* Node test ke liye (browser me ye hissa chalta nahi) */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { mergeProgress: mergeProgress, mergeValue: mergeValue, mergeKey: mergeKey, PROGRESS_KEYS: PROGRESS_KEYS,
      validateEmail: validateEmail, validatePassword: validatePassword, validateBiodata: validateBiodata };
    return;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function session() { return read(SESSION_KEY, null); }
  function saveSession(s) {
    if (!s || !s.access_token) return;
    write(SESSION_KEY, {
      access_token: s.access_token,
      refresh_token: s.refresh_token || '',
      expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)),
      user: s.user ? { id: s.user.id, email: s.user.email, email_confirmed_at: s.user.email_confirmed_at || null,
        user_metadata: s.user.user_metadata ? {
          full_name: String(s.user.user_metadata.full_name || '').slice(0, 60),
          name: String(s.user.user_metadata.name || '').slice(0, 60)
        } : ((session() || {}).user || {}).user_metadata || null
      } : (session() || {}).user || null
    });
  }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  function api(path, opts) {
    opts = opts || {};
    var c = cfg();
    var headers = { 'apikey': c.anonKey, 'Content-Type': 'application/json' };
    var s = session();
    headers['Authorization'] = 'Bearer ' + (opts.token || (s && s.access_token) || c.anonKey);
    Object.keys(opts.headers || {}).forEach(function (k) { headers[k] = opts.headers[k]; });
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(c.url + path, {
      method: opts.method || 'GET',
      headers: headers,
      signal: ctrl ? ctrl.signal : undefined,
      body: opts.body == null ? undefined : JSON.stringify(opts.body)
    }).then(function (r) { if (timer) clearTimeout(timer); return r; },
            function (e) { if (timer) clearTimeout(timer); throw e; }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) {}
        if (!res.ok) {
          var msg = (data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + res.status);
          var err = new Error(hindiError(msg, res.status));
          err.status = res.status; err.raw = msg;
          throw err;
        }
        return data;
      });
    }, function () {
      throw new Error('सर्वर से संपर्क नहीं हो पाया। इंटरनेट जाँचो — बिना login पढ़ाई जारी है, प्रगति इसी phone में सुरक्षित है।');
    });
  }
  function hindiError(msg, status) {
    var m = String(msg || '').toLowerCase();
    if (m.indexOf('otp') !== -1 || m.indexOf('token') !== -1) {
      if (m.indexOf('expired') !== -1 && m.indexOf('invalid') === -1) return 'OTP code का समय खत्म हो गया है। नया code मँगाकर तुरंत लिखो।';
      if (m.indexOf('invalid') !== -1 && m.indexOf('expired') === -1) return 'OTP code गलत है। email में आया सबसे नया 8 अंकों का code जाँचकर लिखो।';
      if (m.indexOf('expired') !== -1 || m.indexOf('invalid') !== -1) return 'OTP code गलत है या पुराना हो गया है। email में आया सबसे नया 8 अंकों का code लिखो, या नया code मँगाओ।';
    }
    if (m.indexOf('invalid login credentials') !== -1) return 'email या password गलत है। दोबारा जाँचो, या "password भूल गए?" से नया बना लो।';
    if (m.indexOf('already registered') !== -1 || m.indexOf('already exists') !== -1) return 'इस email से account पहले से है — एक email से एक ही account। login करो, या password नया बनाओ।';
    if (m.indexOf('email not confirmed') !== -1) return 'email की पुष्टि नहीं हुई है। अपने email में आया पुष्टि वाला लिंक दबाओ, फिर login करो।';
    if (m.indexOf('password') !== -1 && m.indexOf('at least') !== -1) return 'password छोटा है — कम से कम 8 अक्षर का रखो।';
    if (m.indexOf('weak') !== -1) return 'password कमज़ोर है — लंबा password रखो, अक्षर और अंक मिलाकर।';
    if (m.indexOf('invalid email') !== -1 || m.indexOf('unable to validate email') !== -1) return 'email सही नहीं लग रहा। दोबारा जाँचो।';
    if (m.indexOf('signup') !== -1 && m.indexOf('disabled') !== -1) return 'नया account अभी बंद है। बिना login पढ़ाई जारी है।';
    if (m.indexOf('captcha') !== -1) return 'सुरक्षा जाँच पूरी नहीं हुई। नीचे वाला खाना पूरा करके दोबारा कोशिश करो — बिना login पढ़ाई जारी है।';
    if (m.indexOf('rate limit') !== -1 || m.indexOf('too many') !== -1 || status === 429) return 'बहुत ज़्यादा कोशिश हो गई, या email भेजने की सीमा पूरी हो गई। एक घंटे बाद दोबारा कोशिश करो — तब तक बिना login पढ़ाई जारी है।';
    if (m.indexOf('token') !== -1 && (m.indexOf('expired') !== -1 || m.indexOf('invalid') !== -1 || m.indexOf('not found') !== -1)) return 'यह code/link पुराना हो गया है या पहले इस्तेमाल हो चुका है। नया code मँगाकर फिर कोशिश करो।';
    if (m.indexOf('same password') !== -1 || m.indexOf('different from the old') !== -1) return 'नया password पुराने से अलग रखो।';
    if (m.indexOf('session') !== -1 && m.indexOf('not found') !== -1) return 'login का समय खत्म हो गया। दोबारा login करो — प्रगति इसी phone में सुरक्षित है।';
    if (status === 503 || status === 502 || status === 504) return 'login सर्वर अभी उपलब्ध नहीं है। पढ़ाई बिना login जारी रखो, प्रगति इसी phone में सुरक्षित है।';
    /* Server ka kaccha angrezi sandesh student ko kabhi nahi dikhega */
    return 'कुछ गड़बड़ हुई, दोबारा कोशिश करो। पढ़ाई और प्रगति सुरक्षित है।';
  }

  var refreshing = null;
  function refreshIfNeeded() {
    var s = session();
    if (!s || !s.refresh_token) return Promise.resolve(s);
    if (s.expires_at && s.expires_at - Math.floor(Date.now() / 1000) > 120) return Promise.resolve(s);
    if (refreshing) return refreshing;
    var usedToken = s.refresh_token;
    refreshing = api('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', token: cfg().anonKey, body: { refresh_token: usedToken }
    }).then(function (data) { refreshing = null; saveSession(data); return session(); })
      .catch(function (e) {
        refreshing = null;
        /* Sirf asal invalid-token par logout; network/pause par session rakho.
           Dusre tab ne isi beech refresh kar liya ho to uska naya token
           purane ki nakami par mat mitao. */
        if (e && (e.status === 400 || e.status === 401)) {
          var now = session();
          if (now && now.refresh_token && now.refresh_token !== usedToken) return now;
          clearSession(); return null;
        }
        return session();
      });
    return refreshing;
  }

  /* ---------- Progress snapshot / sync ---------- */
  function localProgress() {
    var data = {};
    PROGRESS_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) data[k] = v; });
    return data;
  }
  function applyProgress(data) {
    Object.keys(data || {}).forEach(function (k) {
      if (PROGRESS_KEYS.indexOf(k) !== -1) write(k, data[k]);
    });
  }
  var syncing = false, syncPromise = null, syncStatus = 'guest';
  var lastSync = 0;
  try { lastSync = +localStorage.getItem('ssca_last_sync_v1') || 0; } catch (e) {}
  function progressHash(data) {
    var s = stable(data || {}), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return String(h) + ':' + s.length;
  }
  function markSynced(merged) {
    lastSync = Date.now();
    try {
      localStorage.setItem('ssca_last_sync_v1', String(lastSync));
      localStorage.setItem('ssca_last_sync_hash_v1', progressHash(merged));
    } catch (e) {}
  }
  function localDirty() {
    try {
      return localStorage.getItem('ssca_last_sync_hash_v1') !== progressHash(localProgress());
    } catch (e) { return true; }
  }
  function setStatus(st) {
    syncStatus = st;
    document.querySelectorAll('[data-auth-status]').forEach(function (el) {
      el.textContent = statusText();
    });
  }
  function statusText() {
    if (!configured()) return 'login की व्यवस्था बाकी है — Guest mode में पढ़ाई जारी है।';
    var s = session();
    if (!s || !s.user) return 'Guest mode — बिना login पढ़ाई जारी है।';
    if (syncStatus === 'syncing') return 'प्रगति सुरक्षित हो रही है…';
    if (syncStatus === 'error') return 'प्रगति सर्वर पर नहीं जा पाई — वह इसी phone में सुरक्षित है, बाद में दोबारा कोशिश होगी।';
    if (lastSync) return 'प्रगति सुरक्षित है ✓ (आखिरी बार ' + new Date(lastSync).toLocaleTimeString('hi-IN') + ' पर)';
    return 'login है — प्रगति सुरक्षित होगी।';
  }

  /* Cloud se laao, local se merge karo, merged dono jagah likho.
     Koi key delete nahi hoti; ginati reconciliation ke liye laut-ti hai. */
  function syncOnce() {
    return refreshIfNeeded().then(function (s) {
      if (!s || !s.user) { setStatus('guest'); return null; }
      return api('/rest/v1/progress?select=data,updated_at&user_id=eq.' + encodeURIComponent(s.user.id))
        .then(function (rows) {
          var remote = (rows && rows[0] && rows[0].data) || {};
          /* Taaza local padho — GET ke dauraan hui padhai purane snapshot
             se dab na jaye */
          var before = localProgress();
          var merged = mergeProgress(before, remote);
          applyProgress(merged);
          var result = {
            localKeys: Object.keys(before).length,
            remoteKeys: Object.keys(remote).length,
            mergedKeys: Object.keys(merged).length,
            attempts: Array.isArray(merged.ssca_attempts_v1) ? merged.ssca_attempts_v1.length : 0
          };
          if (stable(merged) === stable(remote)) {
            /* Cloud pehle se barabar hai — poora data dobara upar mat bhejo
               (free seema aur student ka data, dono bachte hain) */
            markSynced(merged); setStatus('done');
            return result;
          }
          return api('/rest/v1/progress', {
            method: 'POST',
            headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: [{ user_id: s.user.id, data: merged, updated_at: new Date().toISOString() }]
          }).then(function () {
            markSynced(merged); setStatus('done');
            return result;
          });
        });
    });
  }
  function syncNow() {
    if (!configured()) return Promise.resolve(null);
    if (syncPromise) return syncPromise; /* chal raha sync hi lautao, logout usi ka intezaar karega */
    syncing = true; setStatus('syncing');
    syncPromise = syncOnce().catch(function (e) {
      /* Ek baar 3 second ruk kar dobara — asthaayi network jhatka */
      return new Promise(function (res) { setTimeout(res, 3000); })
        .then(syncOnce)
        .catch(function (e2) { setStatus('error'); throw e2; });
    }).then(function (r) {
      syncing = false; syncPromise = null; return r;
    }, function (e) {
      syncing = false; syncPromise = null; throw e;
    });
    return syncPromise;
  }

  var syncTimer = null;
  function scheduleSync() {
    if (!configured() || !session()) return;
    if (!localDirty()) return; /* badlaav nahi to server ko pareshan mat karo */
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { syncNow().catch(function () {}); }, 4000);
  }

  /* ---------- Auth kriyaayein ---------- */
  /* Login ho gaya par sync atka to login FAIL mat dikhao — session surakshit
     hai, sync baad me khud hoga. Pehle yahi galti student ko "login nahi
     hua" dikhati thi jabki login ho chuka hota tha. */
  /* ---------- Ek account = ek device (Vishal aadesh 25 Dec) ----------
     Naye device par login = purane device ke refresh-token server se
     band (logout scope=others) + device registry me is device ka naam.
     Purana device agli jaanch (page khulna / 1 minute / tab par wapas
     aana) par khud logout ho jayega. Registry table na bani ho to
     chup-chaap aage badho — login kabhi na ruke, progress kabhi na mite.
     SQL: tools/supabase-device-session.sql (dashboard me ek baar Run). */
  function deviceId() {
    try {
      var d = localStorage.getItem('ssca_device_id_v1');
      if (!d) {
        d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
        localStorage.setItem('ssca_device_id_v1', d);
      }
      return d;
    } catch (e) { return 'unknown'; }
  }
  function claimDevice() {
    var s = session();
    if (!cfg().singleDevice || !s || !s.user) return Promise.resolve();
    return api('/rest/v1/device_sessions?on_conflict=user_id', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: s.user.id, device_id: deviceId(), updated_at: new Date().toISOString() }
    }).catch(function () { return null; })
      .then(function () {
        return api('/auth/v1/logout?scope=others', { method: 'POST' }).catch(function () { return null; });
      });
  }
  var kicked = false;
  function checkDevice() {
    var s = session();
    if (!cfg().singleDevice || !s || !s.user || kicked) return Promise.resolve(true);
    return api('/rest/v1/device_sessions?select=device_id&user_id=eq.' + encodeURIComponent(s.user.id))
      .then(function (rows) {
        var row = rows && rows[0];
        if (row && row.device_id && row.device_id !== deviceId()) {
          kicked = true;
          try { sessionStorage.setItem('ssca_kicked_v1', '1'); } catch (e) {}
          clearSession(); setStatus('guest'); paintHeader();
          if (location.pathname.indexOf('login.html') === -1) location.href = (window.SITE_ROOT || './') + 'login.html?kicked=1';
          else location.reload();
          return false;
        }
        return true;
      }).catch(function () { return true; }); /* table/network na ho to padhai na ruke */
  }
  function afterAuth(data) {
    /* Email confirm zaroori ho (dashboard setup ke baad) aur email
       confirm na hua ho to session mat banao. */
    if (cfg().emailConfirmRequired && data && data.user && !data.user.email_confirmed_at) {
      clearSession();
      return Promise.resolve({ session: false, confirmEmail: true });
    }
    saveSession(data);
    try { if (window.RPYQAnalytics) window.RPYQAnalytics.track('login_pura', { source_page: 'login' }); } catch (e) {}
    return claimDevice().then(function () { return syncNow(); }).then(
      function (r) { return { session: true, sync: r }; },
      function () { return { session: true, sync: null, syncError: true }; });
  }
  function signUp(email, password, captchaToken) {
    email = normalizeEmail(email);
    var bad = validateEmail(email, true) || validatePassword(password, email);
    if (bad) return Promise.reject(new Error(bad));
    return api('/auth/v1/signup', { method: 'POST', token: cfg().anonKey, body: withCaptcha({ email: email, password: password }, captchaToken) })
      .then(function (data) {
        if (data && data.access_token) return afterAuth(data);
        var u = (data && data.user) || data || {};
        if (Array.isArray(u.identities) && u.identities.length === 0) {
          throw new Error('इस email से account पहले से है — एक email से एक ही account। login करो, या password नया बनाओ।');
        }
        return { session: false, confirmEmail: true };
      });
  }
  function signIn(email, password, captchaToken) {
    email = normalizeEmail(email);
    var badE = validateEmail(email);
    if (badE) return Promise.reject(new Error(badE));
    if (!password) return Promise.reject(new Error('password लिखो।'));
    return api('/auth/v1/token?grant_type=password', {
      method: 'POST', token: cfg().anonKey, body: withCaptcha({ email: email, password: password }, captchaToken)
    }).then(afterAuth);
  }
  /* Email OTP: code bhejo (Supabase /auth/v1/otp). Template me
     {{ .Token }} hoga tabhi code aayega (Supabase setting: 8 ank), warna magic link.
     create_user true: naya student OTP se hi khata bana lega, par
     khata tabhi khulega jab email kholkar code likhega — farzi band.
     Captcha token yahi lagta hai (ek-baar ka). */
  function sendEmailOtp(email, captchaToken) {
    email = normalizeEmail(email);
    var badE = validateEmail(email, true);
    if (badE) return Promise.reject(new Error(badE));
    return api('/auth/v1/otp', {
      method: 'POST', token: cfg().anonKey,
      body: withCaptcha({ email: email, create_user: true }, captchaToken)
    }).then(function () { return { sent: true }; });
  }
  /* Code jaancho (Supabase /auth/v1/verify, type=email). Sahi code par
     session + email confirmed dono milte hain, phir wahi afterAuth:
     ek-device, progress merge, kuch nahi mit-ta. */
  function verifyEmailOtp(email, code) {
    email = normalizeEmail(email);
    code = String(code || '').replace(/\D/g, '');
    /* Mail me 8 ank aata hai (Supabase OTP length 8). 6-10 ki chhoot
       isliye ki setting kabhi badle to login phir na toote — asal
       jaanch server karta hai, yahan code kaata nahi jata. */
    if (!/^\d{6,10}$/.test(code)) return Promise.reject(new Error('email में आया 8 अंकों का पूरा OTP code लिखो।'));
    return api('/auth/v1/verify', {
      method: 'POST', token: cfg().anonKey,
      body: { type: 'email', email: email, token: code }
    }).then(afterAuth);
  }
  function resendConfirmation(email, captchaToken) {
    email = normalizeEmail(email);
    var badE = validateEmail(email);
    if (badE) return Promise.reject(new Error(badE));
    return api('/auth/v1/resend', {
      method: 'POST', token: cfg().anonKey,
      body: withCaptcha({ type: 'signup', email: email }, captchaToken)
    });
  }
  function resetPassword(email, captchaToken) {
    email = normalizeEmail(email);
    var badE = validateEmail(email);
    if (badE) return Promise.reject(new Error(badE));
    var redirect = location.origin + location.pathname.replace(/[^/]*$/, '') + 'login.html';
    return api('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirect), {
      method: 'POST', token: cfg().anonKey, body: withCaptcha({ email: email }, captchaToken)
    });
  }
  /* Google login (Supabase OAuth, implicit flow — SDK nahi hai isliye
     seedha authorize URL). Wapas login.html par hash me access_token +
     refresh_token aata hai; handleOAuthReturn use turant saaf karke
     session banata hai. Captcha Google par nahi lagta (Google khud
     jaanch karta hai; Supabase captcha sirf email wale raaston par hai). */
  function signInWithGoogle(next) {
    if (!googleEnabled()) return false;
    var redirect = location.origin + location.pathname.replace(/[^/]*$/, '') + 'login.html' +
      (next ? '?next=' + encodeURIComponent(next) : '');
    location.href = cfg().url + '/auth/v1/authorize?provider=google&redirect_to=' +
      encodeURIComponent(redirect);
    return true;
  }
  /* login.html load par bulao. Hash me OAuth token ho to session + sync,
     warna null. Recovery token (type=recovery) ko haath nahi lagata. */
  function handleOAuthReturn() {
    var hash = new URLSearchParams(location.hash.replace(/^#/, ''));
    var accessToken = hash.get('access_token');
    if (!accessToken || hash.get('type') === 'recovery') return Promise.resolve(null);
    /* Token URL me ek pal bhi na rahe — history se bhi saaf */
    history.replaceState(null, '', location.pathname + location.search);
    var data = { access_token: accessToken, refresh_token: hash.get('refresh_token') || '',
      expires_in: +hash.get('expires_in') || 3600 };
    return api('/auth/v1/user', { token: accessToken }).then(function (u) {
      data.user = u;
      return afterAuth(data);
    });
  }
  function updatePassword(newPassword, accessToken) {
    var bad = validatePassword(newPassword, '');
    if (bad) return Promise.reject(new Error(bad));
    return api('/auth/v1/user', { method: 'PUT', token: accessToken, body: { password: newPassword } })
      .then(function (r) {
        /* Password badla = purane saare device band (chori wala session bhi) */
        return api('/auth/v1/logout?scope=others', { method: 'POST', token: accessToken })
          .catch(function () { return null; }).then(function () { return r; });
      });
  }
  function signOut() {
    var done = function () { clearSession(); setStatus('guest'); paintHeader(); };
    if (!configured() || !session()) { done(); return Promise.resolve(); }
    /* Logout se pehle aakhri sync, phir session band. Local progress nahi mit-ti. */
    return syncNow().catch(function () {}).then(function () {
      return api('/auth/v1/logout?scope=global', { method: 'POST' }).catch(function () {});
    }).then(done);
  }


  /* Biodata (naam/bharti/jila/shiksha/mobile/janm-varsh) server par —
     profiles table (tools/supabase-profile.sql). Photo wala kaam
     2026-12-26 ko Vishal ke kehne par hataya gaya. Table na bani ho to
     chup-chaap local profile chalti rahe, site kabhi na ruke. */
  function saveProfile(prof) {
    var s = session(); if (!s || !s.user) return Promise.resolve(false);
    if (validateBiodata(prof)) return Promise.resolve(false);
    var base = { user_id: s.user.id, display_name: String(prof.name || '').slice(0, 60),
      exam: String(prof.exam || '').slice(0, 40),
      district: String(prof.district || '').slice(0, 60),
      updated_at: new Date().toISOString() };
    var full = Object.assign({}, base, {
      education: String(prof.education || '').slice(0, 40),
      mobile: String(prof.mobile || '').replace(/[\s-]/g, '').slice(0, 10) || null,
      birth_year: prof.birthYear ? +prof.birthYear : null });
    function post(body) {
      return api('/rest/v1/profiles?on_conflict=user_id', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: body
      });
    }
    return refreshIfNeeded().then(function () { return post(full); })
      .then(function () { return true; })
      /* Biodata ke naye column server par na bane hon (SQL baaki) to
         purane roop se save karo — biodata is phone + progress sync me
         surakshit rahega, kuch mitega nahi. */
      .catch(function () { return post(base).then(function () { return true; }); })
      .catch(function () { return false; });
  }
  /* Login रहते hue password badlo — badalte hi baaki device band */
  function changePassword(newPassword) {
    var s = session();
    if (!s || !s.access_token) return Promise.reject(new Error('पहले login करो।'));
    return refreshIfNeeded().then(function () {
      var cur = session();
      return updatePassword(newPassword, cur.access_token);
    });
  }

  window.Auth = {
    configured: configured,
    user: function () { var s = session(); return (s && s.user) || null; },
    signUp: signUp, signIn: signIn, signOut: signOut,
    googleEnabled: googleEnabled, turnstileSiteKey: turnstileSiteKey,
    emailOtpEnabled: emailOtpEnabled, sendEmailOtp: sendEmailOtp, verifyEmailOtp: verifyEmailOtp,
    signInWithGoogle: signInWithGoogle, handleOAuthReturn: handleOAuthReturn,
    resetPassword: resetPassword, updatePassword: updatePassword,
    resendConfirmation: resendConfirmation,
    validateEmail: validateEmail, validatePassword: validatePassword, validateBiodata: validateBiodata,
    changePassword: changePassword,
    checkDevice: checkDevice,
    syncNow: syncNow, scheduleSync: scheduleSync, statusText: statusText,
    saveProfile: saveProfile
  };

  /* ---------- Header me ek chhota login button (sirf config hone par) ---------- */
  function paintHeader() {
    var old = document.getElementById('header-login');
    if (old) old.remove();
    if (!configured()) return;
    var bar = document.querySelector('.header-in');
    if (!bar) return;
    var root = window.SITE_ROOT || './';
    var u = window.Auth.user();
    var a = document.createElement('a');
    a.id = 'header-login';
    a.className = 'pref-btn header-login';
    a.href = root + 'login.html';
    a.style.minHeight = '48px';
    a.style.display = 'inline-flex';
    a.style.alignItems = 'center';
    var prof = read('ssca_profile_v1', null);
    /* Header me sirf pehla naam: poora naam mobile par lipat kar bada
       gola ban jata tha aur menu screen se bahar kat jata tha. */
    var googleName = u && u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name);
    var firstName = String((prof && prof.name) || googleName || String(u && u.email || 'Account').split('@')[0]).trim().split(/\s+/)[0];
    a.textContent = u ? firstName : 'login';
    a.title = u ? 'मेरा account और प्रगति' : 'login करो — प्रगति हर phone में सुरक्षित';
    var search = bar.querySelector('.header-search');
    if (search) bar.insertBefore(a, search); else bar.appendChild(a);
  }

  function init() {
    paintHeader();
    if (!configured()) { setStatus('guest'); return; }
    if (session()) {
      checkDevice();
      setInterval(function () { if (!document.hidden) checkDevice(); }, 60 * 1000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) checkDevice();
      });
      /* Har page par poora data mat kheecho: badlaav ho, ya aakhri sync
         5 minute se purana ho (dusre phone ki progress laane ke liye),
         tabhi sync. Warna free seema + student data dono barbaad. */
      if (localDirty() || Date.now() - lastSync > 5 * 60 * 1000) {
        syncNow().then(paintHeader).catch(function () {});
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && localDirty()) syncNow().catch(function () {});
      });
      window.addEventListener('pagehide', function () {
        if (localDirty()) syncNow().catch(function () {});
      });
      setInterval(scheduleSync, 5 * 60 * 1000);
      window.addEventListener('online', function () { if (localDirty()) syncNow().then(paintHeader).catch(function () {}); }); /* v408: net wapas = turant sync */
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
