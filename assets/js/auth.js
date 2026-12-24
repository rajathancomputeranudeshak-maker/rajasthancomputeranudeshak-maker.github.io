/* Free real login (Supabase Auth, REST API — koi SDK/CDN bojh nahi)
   Niyam:
   - Login OPTIONAL hai. Bina login padhai hamesha jaari (guest mode).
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
    'ssca_profile_v1', 'ssca_notes_bookmarks_v1', 'ssca_omr_answers_v1'];
  var SESSION_KEY = 'ssca_auth_session_v1';

  function cfg() {
    var c = (typeof window !== 'undefined' && window.AUTH_CONFIG) || {};
    return { url: String(c.url || '').replace(/\/+$/, ''), anonKey: String(c.anonKey || '') };
  }
  function configured() { var c = cfg(); return !!(c.url && c.anonKey); }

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
    if (local == null) return remote;
    if (remote == null) return local;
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
  function mergeProgress(local, remote) {
    var out = {};
    local = isPlainObject(local) ? local : {};
    remote = isPlainObject(remote) ? remote : {};
    Object.keys(remote).forEach(function (k) {
      if (PROGRESS_KEYS.indexOf(k) !== -1) out[k] = remote[k];
    });
    Object.keys(local).forEach(function (k) {
      if (PROGRESS_KEYS.indexOf(k) === -1) return;
      out[k] = Object.prototype.hasOwnProperty.call(out, k)
        ? mergeValue(local[k], out[k]) : local[k];
    });
    return out;
  }

  /* Node test ke liye (browser me ye hissa chalta nahi) */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { mergeProgress: mergeProgress, mergeValue: mergeValue, PROGRESS_KEYS: PROGRESS_KEYS };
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
      user: s.user ? { id: s.user.id, email: s.user.email } : (session() || {}).user || null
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
      throw new Error('Server se sampark nahi ho paya. Internet check karo — bina login padhai jaari hai, progress is device me surakshit hai.');
    });
  }
  function hindiError(msg, status) {
    var m = String(msg || '').toLowerCase();
    if (m.indexOf('invalid login credentials') !== -1) return 'Email ya password galat hai. Dobara check karo, ya "Password bhool gaye?" se naya bana lo.';
    if (m.indexOf('already registered') !== -1 || m.indexOf('already exists') !== -1) return 'Is email se account pehle se hai. Login karo, ya password reset karo.';
    if (m.indexOf('email not confirmed') !== -1) return 'Email confirm nahi hua hai. Apne email me aaya confirm link dabao, phir login karo.';
    if (m.indexOf('password') !== -1 && m.indexOf('at least') !== -1) return 'Password chhota hai — kam se kam 8 akshar ka rakho.';
    if (m.indexOf('weak') !== -1) return 'Password kamzor hai — lamba password rakho, akshar+ank milakar.';
    if (m.indexOf('invalid email') !== -1 || m.indexOf('unable to validate email') !== -1) return 'Email sahi nahi lag raha. Dobara check karo.';
    if (m.indexOf('signup') !== -1 && m.indexOf('disabled') !== -1) return 'Naya account abhi band hai. Bina login padhai jaari hai.';
    if (m.indexOf('rate limit') !== -1 || m.indexOf('too many') !== -1 || status === 429) return 'Bahut zyada koshish ho gayi. Thodi der ruk kar dobara try karo.';
    if (status === 503 || status === 502 || status === 504) return 'Login server abhi so raha hai. Padhai bina login jaari rakho, progress is device me surakshit hai.';
    return 'Kuch gadbad hui: ' + msg;
  }

  var refreshing = null;
  function refreshIfNeeded() {
    var s = session();
    if (!s || !s.refresh_token) return Promise.resolve(s);
    if (s.expires_at && s.expires_at - Math.floor(Date.now() / 1000) > 120) return Promise.resolve(s);
    if (refreshing) return refreshing;
    refreshing = api('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', token: cfg().anonKey, body: { refresh_token: s.refresh_token }
    }).then(function (data) { refreshing = null; saveSession(data); return session(); })
      .catch(function (e) {
        refreshing = null;
        /* Sirf asal invalid-token par logout; network/pause par session rakho */
        if (e && (e.status === 400 || e.status === 401)) { clearSession(); return null; }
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
  var syncing = false, lastSync = 0, syncStatus = 'guest';
  function setStatus(st) {
    syncStatus = st;
    document.querySelectorAll('[data-auth-status]').forEach(function (el) {
      el.textContent = statusText();
    });
  }
  function statusText() {
    if (!configured()) return 'Login setup baaki hai — guest mode me padhai jaari hai.';
    var s = session();
    if (!s || !s.user) return 'Guest mode — bina login padhai jaari hai.';
    if (syncStatus === 'syncing') return 'Progress sync ho rahi hai…';
    if (syncStatus === 'error') return 'Sync nahi ho paya — progress is device me surakshit hai, baad me dobara try hoga.';
    if (lastSync) return 'Progress surakshit hai ✓ (aakhri sync ' + new Date(lastSync).toLocaleTimeString('hi-IN') + ')';
    return 'Login hai — progress sync hogi.';
  }

  /* Cloud se laao, local se merge karo, merged dono jagah likho.
     Koi key delete nahi hoti; ginati reconciliation ke liye laut-ti hai. */
  function syncNow() {
    if (!configured() || syncing) return Promise.resolve(null);
    syncing = true; setStatus('syncing');
    return refreshIfNeeded().then(function (s) {
      if (!s || !s.user) { syncing = false; setStatus('guest'); return null; }
      var before = localProgress();
      return api('/rest/v1/progress?select=data,updated_at&user_id=eq.' + encodeURIComponent(s.user.id))
        .then(function (rows) {
          var remote = (rows && rows[0] && rows[0].data) || {};
          var merged = mergeProgress(before, remote);
          applyProgress(merged);
          return api('/rest/v1/progress', {
            method: 'POST',
            headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: [{ user_id: s.user.id, data: merged, updated_at: new Date().toISOString() }]
          }).then(function () {
            lastSync = Date.now(); syncing = false; setStatus('done');
            return {
              localKeys: Object.keys(before).length,
              remoteKeys: Object.keys(remote).length,
              mergedKeys: Object.keys(merged).length,
              attempts: Array.isArray(merged.ssca_attempts_v1) ? merged.ssca_attempts_v1.length : 0
            };
          });
        });
    }).catch(function (e) {
      syncing = false;
      if (!syncNow._retried) {
        syncNow._retried = true;
        return new Promise(function (res) { setTimeout(res, 3000); })
          .then(function () { return syncNow(); })
          .then(function (r) { syncNow._retried = false; return r; },
                function (e2) { syncNow._retried = false; setStatus('error'); throw e2; });
      }
      setStatus('error');
      throw e;
    });
  }

  var syncTimer = null;
  function scheduleSync() {
    if (!configured() || !session()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { syncNow().catch(function () {}); }, 4000);
  }

  /* ---------- Auth kriyaayein ---------- */
  function signUp(email, password) {
    return api('/auth/v1/signup', { method: 'POST', token: cfg().anonKey, body: { email: email, password: password } })
      .then(function (data) {
        if (data && data.access_token) { saveSession(data); return syncNow().then(function (r) { return { session: true, sync: r }; }); }
        return { session: false, confirmEmail: true };
      });
  }
  function signIn(email, password) {
    return api('/auth/v1/token?grant_type=password', {
      method: 'POST', token: cfg().anonKey, body: { email: email, password: password }
    }).then(function (data) {
      saveSession(data);
      return syncNow().then(function (r) { return { session: true, sync: r }; });
    });
  }
  function resetPassword(email) {
    var redirect = location.origin + location.pathname.replace(/[^/]*$/, '') + 'login.html';
    return api('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirect), {
      method: 'POST', token: cfg().anonKey, body: { email: email }
    });
  }
  function updatePassword(newPassword, accessToken) {
    return api('/auth/v1/user', { method: 'PUT', token: accessToken, body: { password: newPassword } });
  }
  function signOut() {
    var done = function () { clearSession(); setStatus('guest'); paintHeader(); };
    if (!configured() || !session()) { done(); return Promise.resolve(); }
    /* Logout se pehle aakhri sync, phir session band. Local progress nahi mit-ti. */
    return syncNow().catch(function () {}).then(function () {
      return api('/auth/v1/logout', { method: 'POST' }).catch(function () {});
    }).then(done);
  }

  window.Auth = {
    configured: configured,
    user: function () { var s = session(); return (s && s.user) || null; },
    signUp: signUp, signIn: signIn, signOut: signOut,
    resetPassword: resetPassword, updatePassword: updatePassword,
    syncNow: syncNow, scheduleSync: scheduleSync, statusText: statusText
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
    a.style.minHeight = '44px';
    a.style.display = 'inline-flex';
    a.style.alignItems = 'center';
    var prof = read('ssca_profile_v1', null);
    a.textContent = u ? ('👤 ' + ((prof && prof.name) || String(u.email || 'Account').split('@')[0])) : '👤 लॉगिन';
    a.title = u ? 'Mera account aur progress sync' : 'Login karo — progress har phone me surakshit';
    var search = bar.querySelector('.header-search');
    if (search) bar.insertBefore(a, search); else bar.appendChild(a);
  }

  function init() {
    paintHeader();
    if (!configured()) { setStatus('guest'); return; }
    if (session()) {
      syncNow().catch(function () {});
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) scheduleSync();
      });
      setInterval(scheduleSync, 5 * 60 * 1000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
