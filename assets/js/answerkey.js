/* PYQ Ghar — Answer-Key server helper (backend phase v413, hissa B)
   © Vishal Vaishnav • PYQ Ghar • pyqghar.com

   Kaam: test shuru par server se attempt token lena, submit par server
   se score + kunji + vyakhya + option-why lena. Score server dobara
   ginta hai (supabase-answerkey.sql), client ke number par bharosa nahi.

   Dual-path niyam (sabse zaroori): ye helper kabhi student ko atkayega
   nahi. Flag band ho, net na ho, RPC na mile, token expire ho — har
   haal me null laut-ta hai aur attempt.js purane testpack raaste se
   waisa hi chalta hai jaisa aaj chalta hai. 750 test (376 bina login +
   374 free login) sab FREE, koi test isse band nahi hota.

   Pilot: pehle sirf ek test-type (topic) par. Flag default BAND hai;
   live par kuch nahi badlega jab tak:
     - Vishal apne phone par jaanch ke liye localStorage me
       ssca_ak_pilot = '1' rakhe, ya
     - neeche AK_CONFIG.enabled = true karke pilotTypes badhaye jayein.
   Kram README me hai. Pack se kunji hatana iske baad ka kadam hai;
   tab tak ye server-score ki jaanch hai, anti-cheat ka daava nahi.

   Chahiye: data/auth-config.js pehle load ho (AUTH_CONFIG, publishable
   key public hai). Login hai to session token jaata hai, warna anon.
   Secret key yahan kabhi nahi aati.
*/
(function () {
  'use strict';

  var AK_CONFIG = {
    enabled: false,               /* pilot safal hone par true */
    pilotTypes: ['topic'],        /* pehle sirf topic test */
    pilotTestIds: null,           /* chaaho to khaas test id suchi */
    startTimeoutMs: 6000,
    submitTimeoutMs: 12000
  };
  /* Vishal phone jaanch: localStorage ssca_ak_pilot='1' se flag khulta
     hai bina code badle; '0' ya hata dene se band. Student screen par
     iska koi nishan nahi dikhta. */
  try {
    if (localStorage.getItem('ssca_ak_pilot') === '1') AK_CONFIG.enabled = true;
  } catch (e) {}

  var DEVICE_KEY = 'ssca_ak_device_v1';

  function cfg() {
    var c = window.AUTH_CONFIG || {};
    return (c.url && c.anonKey) ? c : null;
  }
  function sessionToken() {
    try {
      var s = JSON.parse(localStorage.getItem('ssca_auth_session_v1') || 'null');
      return (s && s.access_token) ? s.access_token : null;
    } catch (e) { return null; }
  }
  function deviceId() {
    try {
      var d = localStorage.getItem(DEVICE_KEY);
      if (!d) {
        d = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : 'd' + Date.now() + '-' + Math.random().toString(36).slice(2);
        localStorage.setItem(DEVICE_KEY, d);
      }
      return d;
    } catch (e) { return null; }
  }

  function enabledFor(test) {
    if (!AK_CONFIG.enabled || !test || !cfg()) return false;
    if (test.id === 'wrong-retry' || String(test.id).indexOf('coach-') === 0) {
      return false; /* dynamic test baad ke phase me, abhi purana raasta */
    }
    if (AK_CONFIG.pilotTestIds) return AK_CONFIG.pilotTestIds.indexOf(test.id) !== -1;
    return AK_CONFIG.pilotTypes.indexOf(test.type) !== -1;
  }

  function rpc(name, body, timeoutMs) {
    var c = cfg();
    if (!c || !window.fetch) return Promise.resolve(null);
    if (navigator && navigator.onLine === false) return Promise.resolve(null);
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;
    return fetch(c.url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        apikey: c.anonKey,
        Authorization: 'Bearer ' + (sessionToken() || c.anonKey),
        'Content-Type': 'application/json'
      },
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify(body || {})
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) return null; /* RPC nahi / login chahiye / rate-limit: purana raasta */
      return res.json().catch(function () { return null; });
    }).catch(function () {
      if (timer) clearTimeout(timer);
      return null; /* net band / timeout: purana raasta, student atke nahi */
    });
  }

  /* Test shuru: token lo. Fail = null, test purane raaste se chalega. */
  function start(test, omrMode, clientAttemptId) {
    if (!enabledFor(test)) return Promise.resolve(null);
    return rpc('ak_start_attempt', {
      p_test_id: test.id,
      p_device_id: deviceId(),
      p_omr_mode: !!omrMode,
      p_client_attempt_id: clientAttemptId || null
    }, AK_CONFIG.startTimeoutMs).then(function (r) {
      return (r && r.ok && r.token) ? r : null;
    });
  }

  /* Submit: server score + kunji. Token expire ho gaya ho (lamba pause)
     to ek baar naya token lekar wahi jawab dobara bhejta hai — jawab
     phone me surakshit hain, result kabhi nahi khota.
     Fail = null, attempt.js local score se result dikhayega. */
  function submit(test, token, questions, answers, eMarked, omrMode) {
    if (!enabledFor(test) || !questions || !questions.length) {
      return Promise.resolve(null);
    }
    var payload = questions.map(function (q, i) {
      return {
        qid: q.id,
        choice: (answers[i] >= 0 && answers[i] <= 3) ? answers[i] : -1,
        e: !!(eMarked && eMarked[i])
      };
    });
    function once(tok) {
      if (!tok) return Promise.resolve(null);
      return rpc('ak_submit_attempt', {
        p_token: tok, p_answers: payload, p_omr_mode: !!omrMode
      }, AK_CONFIG.submitTimeoutMs);
    }
    return once(token).then(function (r) {
      if (r && r.ok && Array.isArray(r.keys)) return r;
      /* Token nahi tha / expire / galti: ek baar naya token + resubmit.
         (Submit ho chuka token server pehla result hi lautata hai,
         isliye retry se score kabhi do baar nahi gina jaata.) */
      return start(test, omrMode, null).then(function (s) {
        return s ? once(s.token) : null;
      }).then(function (r2) {
        return (r2 && r2.ok && Array.isArray(r2.keys)) ? r2 : null;
      });
    });
  }

  /* Server kunji ko questions me bhar do, taaki attempt.js ka result /
     hal / vyakhya wala hissa bilkul waisa hi chale jaisa aaj chalta hai.
     Pack se kunji hatne ke baad yahi ekmatra kunji ka raasta hoga. */
  function mergeResult(questions, result) {
    if (!result || !Array.isArray(result.keys)) return 0;
    var byQid = {};
    result.keys.forEach(function (k) { byQid[k.qid] = k; });
    var merged = 0;
    questions.forEach(function (q) {
      var k = byQid[q.id];
      if (!k) return;
      q.answer = k.answer;
      if (k.explanation) q.explanation = k.explanation;
      if (k.option_why) {
        window.OPTION_WHY = window.OPTION_WHY || {};
        window.OPTION_WHY[q.id] = k.option_why;
      }
      merged++;
    });
    if (merged === questions.length) window.__PACK_WHY_READY__ = true;
    return merged;
  }

  /* Kunji bina option shuffle (pack se answer hatne ke baad ke liye):
     attempt.js makePerms sahi jawab ki jagah santulit karta hai, uske
     liye answer chahiye. Answer server par ho to shuffle andha hoga —
     har prashn ke 4 vikalp be-tarteeb, sahi jagah ausatan santulit.
     Jin vikalpon ka arth sthan se juda hai wo nahi hilte (wahi niyam
     jo attempt.js OPT_RISK me hai). Abhi pilot me istemal nahi hota;
     pack-strip wale kadam me makePerms ki jagah ye lagega. */
  var OPT_RISK = /उपर्युक्त|उपरोक्त|इनमें से कोई नहीं|कोई नहीं|सभी सही|all of the above|none of the above|both\s*[A-D1-4]|^[A-D1-4]\s*(और|and|,)\s*[A-D1-4]|विकल्प\s*[A-D]/i;
  function blindPerms(questions) {
    return questions.map(function (q) {
      if (!q.options || q.options.length !== 4 ||
          q.options.some(function (o) { return OPT_RISK.test(o); })) {
        return [0, 1, 2, 3];
      }
      var perm = [0, 1, 2, 3];
      for (var i = 3; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = perm[i]; perm[i] = perm[j]; perm[j] = t;
      }
      return perm;
    });
  }

  window.AnswerKey = {
    config: AK_CONFIG,
    enabledFor: enabledFor,
    start: start,
    submit: submit,
    mergeResult: mergeResult,
    blindPerms: blindPerms,
    health: function () { return rpc('ak_health', {}, AK_CONFIG.startTimeoutMs); }
  };
})();
