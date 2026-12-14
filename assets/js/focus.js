/* Anudeshak OS v2 — Focus / Pomodoro (presets, task link, log, generated ambient sound) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('focus-app')) return;

  var focusMin = 25;
  var breakMin = 5;
  var phase = 'focus'; // focus | break
  var totalSec = focusMin * 60;
  var leftSec = totalSec;
  var timerId = null;
  var endAt = null;
  var running = false;

  function $(id) { return document.getElementById(id); }

  function renderRing() {
    var pct = totalSec ? ((totalSec - leftSec) / totalSec) * 100 : 0;
    $('focus-ring').innerHTML = AOS.ringSVG(262, 13, pct,
      '<div class="focus-time">' + AOS.fmtClock(leftSec) + '</div>' +
      '<div class="focus-phase">' + (phase === 'focus' ? 'Deep Focus' : 'Break') + '</div>');
    $('focus-ring').classList.toggle('running', running);
  }
  function setPhase(next) {
    phase = next;
    totalSec = (phase === 'focus' ? focusMin : breakMin) * 60;
    leftSec = totalSec;
    renderRing();
    $('focus-status').textContent = phase === 'focus'
      ? 'Ready? Kitab kholo, phone side mein rakho.'
      : 'Break time — paani piyo, aankhein relax karo.';
  }
  function stop() {
    clearInterval(timerId);
    timerId = null;
    running = false;
    $('start-btn').innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i> ' + (leftSec < totalSec ? 'Resume' : 'Start');
    renderRing();
  }
  function completePhase() {
    stop();
    beep();
    if (phase === 'focus') {
      var task = $('task-name').value.trim();
      var log = AOS.getJSON(AOS.KEYS.focusLog, []);
      if (!Array.isArray(log)) log = [];
      log.push({ ts: Date.now(), minutes: focusMin, task: task });
      AOS.setJSON(AOS.KEYS.focusLog, log.slice(-200));
      AOS.set(AOS.KEYS.focusCount, String((parseInt(AOS.get(AOS.KEYS.focusCount), 10) || 0) + 1));
      AOS.logActivity({ focusMin: focusMin, minutes: focusMin });
      var xp = Math.min(120, focusMin * 2);
      AOS.addXP(xp);
      AOS.toast('Focus session complete! +' + xp + ' XP', 'fa-trophy');
      renderLog();
      setPhase('break');
    } else {
      AOS.toast('Break khatm — agla focus round?', 'fa-bolt');
      setPhase('focus');
    }
  }
  function tick() {
    leftSec = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    renderRing();
    if (leftSec <= 0) completePhase();
  }
  function start() {
    if (running) { stop(); $('focus-status').textContent = 'Paused hai — resume karke momentum banao.'; return; }
    running = true;
    endAt = Date.now() + leftSec * 1000;
    timerId = setInterval(tick, 250);
    $('start-btn').innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i> Pause';
    $('focus-status').textContent = phase === 'focus'
      ? 'Focus chal raha hai' + ($('task-name').value.trim() ? ': ' + $('task-name').value.trim() : '') + '…'
      : 'Break chal raha hai…';
    renderRing();
  }
  function reset() {
    stop();
    setPhase('focus');
  }

  /* Gentle completion beep (WebAudio, no external file) */
  var audioCtx = null;
  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [660, 880].forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + i * 0.22 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i * 0.22 + 0.4);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + i * 0.22);
        osc.stop(audioCtx.currentTime + i * 0.22 + 0.45);
      });
    } catch (e) { /* sound optional */ }
  }

  /* Ambient sound generated locally: rain / ocean / brown noise.
     Works offline, no external audio files to break. */
  var ambient = null;
  function stopAmbient() {
    if (!ambient) return;
    try { ambient.source.stop(); } catch (e) { /* already stopped */ }
    if (ambient.lfo) { try { ambient.lfo.stop(); } catch (e) { /* ignore */ } }
    ambient = null;
    document.querySelectorAll('[data-ambient]').forEach(function (b) { b.classList.remove('active'); });
  }
  function playAmbient(kind, btn) {
    if (ambient && ambient.kind === kind) { stopAmbient(); return; }
    stopAmbient();
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var len = audioCtx.sampleRate * 3;
      var buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        if (kind === 'brown') {
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 3.2;
        } else {
          data[i] = white * 0.55;
        }
      }
      var source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      var filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = kind === 'rain' ? 1400 : kind === 'ocean' ? 520 : 420;
      var gain = audioCtx.createGain();
      gain.gain.value = kind === 'rain' ? 0.16 : 0.2;
      source.connect(filter).connect(gain).connect(audioCtx.destination);
      var lfo = null;
      if (kind === 'ocean') {
        lfo = audioCtx.createOscillator();
        var lfoGain = audioCtx.createGain();
        lfo.frequency.value = 0.09;
        lfoGain.gain.value = 0.11;
        lfo.connect(lfoGain).connect(gain.gain);
        lfo.start();
      }
      source.start();
      ambient = { kind: kind, source: source, lfo: lfo };
      btn.classList.add('active');
    } catch (e) {
      AOS.toast('Is browser mein ambient sound nahi chal paya', 'fa-volume-xmark');
    }
  }

  function renderLog() {
    var log = AOS.getJSON(AOS.KEYS.focusLog, []);
    if (!Array.isArray(log)) log = [];
    var today = AOS.todayActivity();
    var total = log.reduce(function (s, f) { return s + (f.minutes || 0); }, 0);
    $('focus-today').textContent = Math.round(today.focusMin || 0) + ' min';
    $('focus-total').textContent = Math.round(total) + ' min';
    $('focus-sessions').textContent = parseInt(AOS.get(AOS.KEYS.focusCount), 10) || 0;
    if (!log.length) {
      $('focus-log').innerHTML = '<div class="empty"><i class="fa-solid fa-stopwatch" aria-hidden="true"></i>' +
        '<h3>Abhi koi session nahi</h3><p>Pehla focus session complete karo — log, XP aur streak teeno banege.</p></div>';
      return;
    }
    $('focus-log').innerHTML = log.slice(-8).reverse().map(function (f) {
      return '<div class="history-row"><span class="h-main"><span class="h-title">' +
        AOS.esc(f.task || 'Deep Focus') + '</span>' +
        '<span class="h-sub" style="display:block">' + AOS.fmtDate(f.ts) + '</span></span>' +
        '<span class="chip accent">' + f.minutes + ' min</span></div>';
    }).join('');
  }

  function fillTaskSuggestions() {
    var tasks = AOS.getJSON(AOS.KEYS.tasks, []);
    var list = $('task-suggestions');
    if (!Array.isArray(tasks) || !list) return;
    list.innerHTML = tasks.filter(function (t) { return !t.completed; })
      .map(function (t) { return '<option value="' + AOS.esc(t.text) + '">'; }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('preset-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      this.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      if (btn.dataset.value === 'custom') {
        $('custom-wrap').style.display = '';
        return;
      }
      $('custom-wrap').style.display = 'none';
      focusMin = parseInt(btn.dataset.value, 10);
      breakMin = focusMin >= 50 ? 10 : 5;
      stop();
      setPhase('focus');
    });
    $('custom-apply').addEventListener('click', function () {
      var v = parseInt($('custom-min').value, 10);
      if (!v || v < 1 || v > 240) { AOS.toast('1 se 240 minute ke beech ka samay do', 'fa-triangle-exclamation'); return; }
      focusMin = v;
      breakMin = v >= 50 ? 10 : 5;
      stop();
      setPhase('focus');
      AOS.toast('Custom focus: ' + v + ' minute', 'fa-stopwatch');
    });
    $('start-btn').addEventListener('click', start);
    $('reset-btn').addEventListener('click', reset);
    $('skip-btn').addEventListener('click', function () {
      stop();
      setPhase(phase === 'focus' ? 'break' : 'focus');
    });
    document.querySelectorAll('[data-ambient]').forEach(function (btn) {
      btn.addEventListener('click', function () { playAmbient(btn.dataset.ambient, btn); });
    });
    fillTaskSuggestions();
    setPhase('focus');
    renderLog();
  });
})();
