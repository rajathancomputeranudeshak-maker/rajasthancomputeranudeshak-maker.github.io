/* PYQ Ghar — Google Analytics 4 (consent-first, privacy-safe)
 *
 * Niyam:
 * 1. Measurement ID khaali/galat hai to kuch load nahi hota.
 * 2. Student "स्वीकार" kare tabhi Google tag load hota hai (basic consent
 *    mode). "नहीं" par koi Google script/cookie nahi, padhai bina ruke chalti hai.
 * 3. Naam, email, mobile, password, jawab ya koi pehchan GA ko kabhi nahi
 *    bheji jati. Sirf allowlist wale chhote parameter jaate hain.
 * 4. URL se query/hash hata kar bheja jata hai (search shabd/token leak nahi).
 * 5. Vigyapan wale signal band hain (allow_google_signals=false).
 * 6. Apna Supabase views counter isse alag barkarar rahega.
 *
 * Istemaal: window.RPYQAnalytics.track('test_pura', {exam_id:'patwar',
 * test_type:'mock', score_band:'60-80'});
 * HTML me: <a data-analytics-event="telegram_button" ...>
 */
(function () {
  'use strict';

  var cfg = window.ANALYTICS_CONFIG || {};
  var measurementId = String(cfg.measurementId || '').trim();
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var excluded = Array.isArray(cfg.excludedPages) ? cfg.excludedPages : [];
  var enabled = /^G-[A-Z0-9]{6,}$/i.test(measurementId) && excluded.indexOf(page) === -1;

  var CONSENT_KEY = 'ssca_analytics_consent_v1';
  var ALLOWED_PARAMS = {
    exam_id: 1, test_type: 1, subject_id: 1, topic_id: 1, page_name: 1,
    score_band: 1, result_band: 1, source_page: 1, button_id: 1,
    question_count: 1, duration_band: 1, is_demo: 1, is_logged_in: 1
  };
  var queue = [];
  var loaded = false;
  var consent = null;
  try { consent = localStorage.getItem(CONSENT_KEY); } catch (e) {}

  function cleanValue(v) {
    if (typeof v === 'boolean') return v ? 'yes' : 'no';
    if (typeof v === 'number' && isFinite(v)) return v;
    return String(v == null ? '' : v)
      .replace(/[^\w\- ]/g, '')
      .trim()
      .slice(0, 60);
  }

  function cleanParams(params) {
    var out = {};
    if (!params || typeof params !== 'object') return out;
    Object.keys(params).forEach(function (key) {
      if (!ALLOWED_PARAMS[key]) return; /* pehchan wala parameter yahin rukta hai */
      var value = cleanValue(params[key]);
      if (value !== '') out[key] = value;
    });
    return out;
  }

  function cleanEventName(name) {
    var n = String(name || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
    return /^[a-z]/.test(n) ? n : '';
  }

  function safeUrl() {
    var u = location.origin + location.pathname;
    try {
      var q = new URLSearchParams(location.search), keep = [];
      ['utm_source','utm_medium','utm_campaign'].forEach(function (k) {
        var v = (q.get(k) || '').replace(/[^\w\- ]/g, '').trim().slice(0, 60);
        if (v) keep.push(k + '=' + encodeURIComponent(v));
      });
      if (keep.length) u += '?' + keep.join('&');
    } catch (e) {}
    return u;
  }

  function send(name, params) {
    if (!enabled || consent !== 'granted') return;
    if (!loaded) {
      if (queue.length < 20) queue.push([name, params]);
      return;
    }
    try { window.gtag('event', name, cleanParams(params)); } catch (e) {}
  }

  function loadGoogleTag() {
    if (!enabled || loaded || consent !== 'granted') return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

    /* Consent default sabse pehle: vigyapan hamesha band,
       analytics sirf student ke स्वीकार ke baad granted. */
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: false, /* page_view neeche saaf URL ke saath bhejte hain */
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      anonymize_ip: true
    });

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    script.onload = function () {
      loaded = true;
      try {
        window.gtag('event', 'page_view', {
          page_location: safeUrl(),
          page_title: document.title.slice(0, 100),
          page_name: page
        });
      } catch (e) {}
      queue.splice(0).forEach(function (item) { send(item[0], item[1]); });
    };
    script.onerror = function () { queue.length = 0; };
    document.head.appendChild(script);
  }

  function removeBanner() {
    var old = document.getElementById('analytics-consent');
    if (old) old.remove();
  }

  function setConsent(value) {
    consent = value;
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
    removeBanner();
    if (value === 'granted') loadGoogleTag();
    else queue.length = 0;
  }

  function showBanner() { if(/test\.html|battle\.html/.test(location.pathname)) return;
    if (!enabled || consent || !document.body) return;
    removeBanner();
    var box = document.createElement('section');
    box.id = 'analytics-consent';
    box.setAttribute('aria-label', 'Analytics अनुमति');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:76px;z-index:90;' +
      'max-width:560px;margin:auto;padding:14px 16px;border:1px solid var(--border,#cbd5e1);' +
      'border-radius:14px;background:var(--surface,#fff);color:var(--text,#0f172a);' +
      'box-shadow:0 10px 30px rgba(15,23,42,.18);font-size:15px;line-height:1.45';
    box.innerHTML =
      '<b>पढ़ाई बेहतर करने के लिए गिनती?</b><br>' +
      'हम सिर्फ़ यह गिनना चाहते हैं कि कौन-सा पेज और टेस्ट ज़्यादा काम आता है। ' +
      'नाम, email या उत्तर नहीं भेजे जाते। ' +
      '<a href="' + ((window.SITE_ROOT || './') + 'privacy.html') + '">गोपनीयता पढ़ें</a>' +
      '<div style="display:flex;gap:10px;margin-top:12px">' +
      '<button type="button" data-consent="granted" style="flex:1;min-height:48px;border:0;border-radius:10px;background:#0b4f8a;color:#fff;font-weight:700">स्वीकार</button>' +
      '<button type="button" data-consent="denied" style="flex:1;min-height:48px;border:1px solid #94a3b8;border-radius:10px;background:transparent;color:inherit;font-weight:700">नहीं</button>' +
      '</div>';
    box.addEventListener('click', function (event) {
      var button = event.target.closest('[data-consent]');
      if (button) setConsent(button.getAttribute('data-consent'));
    });
    document.body.appendChild(box);
  }

  /* data-analytics-event wale button/link apne aap gin liye jayenge.
     Parameter sirf data-exam-id / data-test-type / data-button-id se aayenge. */
  document.addEventListener('click', function (event) {
    var el = event.target.closest && event.target.closest('[data-analytics-event]');
    if (!el) {
      var a = event.target.closest && event.target.closest('a[href]');
      if (!a) return;
      var h = a.getAttribute('href') || '';
      var ev = /(wa\.me|api\.whatsapp|t\.me\/share)/.test(h) ? 'result_shared' : /t\.me\//.test(h) ? 'telegram_channel_clicked' : /youtube\.com/.test(h) ? 'youtube_click' :
        /instagram\.com/.test(h) ? 'instagram_click' : /facebook\.com/.test(h) ? 'facebook_click' :
        /(^|\/)bharti\//.test(h) ? 'exam_selected' :
        /(^|\/)test\.html/.test(h) ? 'mock_test_started' : '';
      if (ev) send(ev, { source_page: page });
      return;
    }
    send(cleanEventName(el.getAttribute('data-analytics-event')), {
      exam_id: el.getAttribute('data-exam-id') || '',
      test_type: el.getAttribute('data-test-type') || '',
      button_id: el.getAttribute('data-button-id') || '',
      source_page: page
    });
  }, true);

  window.RPYQAnalytics = {
    track: function (name, params) {
      var eventName = cleanEventName(name);
      if (eventName) send(eventName, params || {});
    },
    /* Profile/settings se kabhi bhi chunav badalne ke liye */
    resetConsent: function () {
      consent = null;
      try { localStorage.removeItem(CONSENT_KEY); } catch (e) {}
      showBanner();
    },
    isEnabled: function () { return enabled; }
  };

  if (!enabled) return;
  if (consent === 'granted') loadGoogleTag();
  else if (!consent) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBanner);
    else showBanner();
  }
})();
