/* Anudeshak OS v2 — Typing engine (English + Hindi, live WPM/accuracy, history) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('typing-app')) return;

  var PASSAGES = {
    en: [
      'A computer is an electronic machine that accepts data, processes it according to instructions, and produces meaningful information. The central processing unit is called the brain of the computer because it performs calculations and controls all operations.',
      'An operating system acts as an interface between the user and the computer hardware. It manages memory, files, processes and input output devices so that applications can run smoothly without worrying about the hardware details.',
      'A database management system is software that stores data in an organised manner. It allows users to insert, update, delete and retrieve records quickly. Structured query language is used to communicate with relational databases.',
      'Computer networks connect two or more devices so that they can share data and resources. The internet is the largest network in the world. Protocols like TCP and IP decide how data packets travel from one computer to another.',
      'Programming is the process of writing instructions that a computer can follow. Languages like C, Java and Python have their own syntax, but the basic ideas of variables, loops, conditions and functions remain the same everywhere.',
      'Data structures organise data so that it can be used efficiently. Arrays store elements in contiguous memory, linked lists use pointers, stacks follow last in first out, and queues follow first in first out order.'
    ],
    hi: [
      'कंप्यूटर एक इलेक्ट्रॉनिक मशीन है जो डेटा को स्वीकार करती है, निर्देशों के अनुसार उसे संसाधित करती है और उपयोगी जानकारी प्रदान करती है। केंद्रीय प्रसंस्करण इकाई को कंप्यूटर का मस्तिष्क कहा जाता है।',
      'ऑपरेटिंग सिस्टम उपयोगकर्ता और कंप्यूटर हार्डवेयर के बीच एक माध्यम का काम करता है। यह मेमोरी, फाइलों और प्रक्रियाओं का प्रबंधन करता है ताकि सभी प्रोग्राम सुचारू रूप से चल सकें।',
      'राजस्थान भारत का सबसे बड़ा राज्य है। यहाँ के किले, महल और लोक संस्कृति विश्व प्रसिद्ध हैं। जयपुर को गुलाबी नगरी, जोधपुर को नीली नगरी और उदयपुर को झीलों की नगरी कहा जाता है।',
      'डेटाबेस प्रबंधन प्रणाली डेटा को व्यवस्थित रूप से संग्रहीत करती है। इससे जानकारी को शीघ्र खोजा, बदला और हटाया जा सकता है। आज हर कार्यालय और विद्यालय में इसका उपयोग होता है।',
      'नियमित अभ्यास ही सफलता की कुंजी है। जो विद्यार्थी रोज़ थोड़ा-थोड़ा पढ़ता है और समय-समय पर पुनरावृत्ति करता है, वही परीक्षा में अच्छे अंक प्राप्त करता है और आगे बढ़ता है।'
    ]
  };

  var lang = 'en';
  var duration = 60;
  var passage = '';
  var chars = [];
  var startedAt = null;
  var timerId = null;
  var finished = false;

  function $(id) { return document.getElementById(id); }

  function pickPassage() {
    var list = PASSAGES[lang];
    var base = list[Math.floor(Math.random() * list.length)];
    // Repeat for longer tests so text never runs out early
    var needed = duration >= 300 ? 4 : duration >= 180 ? 3 : 1;
    passage = new Array(needed).fill(base).join(' ');
    chars = Array.from(passage);
  }

  function renderPassage(typed) {
    var typedChars = Array.from(typed || '');
    var html = chars.map(function (ch, i) {
      var cls = 'ch';
      if (i < typedChars.length) cls += typedChars[i] === ch ? ' correct' : ' wrong';
      else if (i === typedChars.length) cls += ' current';
      return '<span class="' + cls + '">' + AOS.esc(ch) + '</span>';
    }).join('');
    $('passage').innerHTML = html;
    var current = $('passage').querySelector('.ch.current');
    if (current) current.scrollIntoView({ block: 'nearest' });
  }

  function stats(typed) {
    var typedChars = Array.from(typed || '');
    var correct = 0;
    typedChars.forEach(function (ch, i) { if (ch === chars[i]) correct++; });
    var elapsedMin = startedAt ? Math.max((Date.now() - startedAt) / 60000, 1 / 600) : 0;
    var wpm = elapsedMin ? Math.round((correct / 5) / elapsedMin) : 0;
    var acc = typedChars.length ? Math.round((correct / typedChars.length) * 100) : 100;
    return { correct: correct, typed: typedChars.length, wpm: wpm, acc: acc };
  }

  function updateStats() {
    var s = stats($('typing-input').value);
    $('live-wpm').textContent = s.wpm;
    $('live-acc').textContent = s.acc + '%';
    $('live-chars').textContent = s.typed;
    return s;
  }

  function reset() {
    clearInterval(timerId);
    timerId = null;
    startedAt = null;
    finished = false;
    pickPassage();
    $('typing-input').value = '';
    $('typing-input').disabled = false;
    $('time-left').textContent = duration;
    $('result-panel').style.display = 'none';
    renderPassage('');
    updateStats();
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timerId);
    $('typing-input').disabled = true;
    var s = updateStats();
    var history = AOS.getJSON(AOS.KEYS.typingHistory, []);
    if (!Array.isArray(history)) history = [];
    history.push({ ts: Date.now(), lang: lang, wpm: s.wpm, acc: s.acc, duration: duration, chars: s.typed });
    AOS.setJSON(AOS.KEYS.typingHistory, history.slice(-60));
    AOS.set(AOS.KEYS.wpm, String(s.wpm)); // v1 dashboard compatibility
    AOS.logActivity({ typing: 1, minutes: Math.round(duration / 60) });
    var xp = Math.min(50, Math.round(s.wpm / 2));
    if (xp > 0 && s.typed >= 20) AOS.addXP(xp);
    var best = Math.max.apply(null, history.filter(function (h) { return h.lang === lang; }).map(function (h) { return h.wpm; }));
    $('result-panel').style.display = '';
    $('result-text').innerHTML =
      '<strong style="font-size:20px">' + s.wpm + ' WPM</strong> · Accuracy <strong>' + s.acc + '%</strong> · ' +
      s.typed + ' characters · ' + (lang === 'hi' ? 'Hindi' : 'English') + ' ' + (duration / 60) + ' min' +
      '<br><span class="muted small">Is language mein tumhara best: ' + best + ' WPM' +
      (xp > 0 && s.typed >= 20 ? ' · +' + xp + ' XP mila' : '') + '</span>';
    renderHistory();
    AOS.toast('Typing test complete: ' + s.wpm + ' WPM', 'fa-keyboard');
  }

  function renderHistory() {
    var history = AOS.getJSON(AOS.KEYS.typingHistory, []);
    if (!Array.isArray(history) || !history.length) {
      $('history-list').innerHTML = '<div class="empty"><i class="fa-solid fa-keyboard" aria-hidden="true"></i>' +
        '<h3>Abhi koi test nahi</h3><p>Pehla typing test complete karo, history aur best score yahan dikhega.</p></div>';
      return;
    }
    var bestEn = 0, bestHi = 0;
    history.forEach(function (h) {
      if (h.lang === 'hi') bestHi = Math.max(bestHi, h.wpm); else bestEn = Math.max(bestEn, h.wpm);
    });
    $('best-line').innerHTML =
      '<span class="chip accent">English best: ' + bestEn + ' WPM</span> ' +
      '<span class="chip accent">Hindi best: ' + bestHi + ' WPM</span>';
    $('history-list').innerHTML = history.slice(-8).reverse().map(function (h) {
      return '<div class="history-row"><span class="h-main"><span class="h-title">' +
        (h.lang === 'hi' ? 'Hindi' : 'English') + ' · ' + (h.duration / 60) + ' min</span>' +
        '<span class="h-sub" style="display:block">' + AOS.fmtDate(h.ts) + ' · Accuracy ' + h.acc + '% · ' + h.chars + ' chars</span></span>' +
        '<span class="chip accent">' + h.wpm + ' WPM</span></div>';
    }).join('');
  }

  function segWire(id, onPick) {
    var root = $(id);
    root.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      root.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      onPick(btn.dataset.value);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    segWire('lang-seg', function (v) { lang = v; reset(); });
    segWire('duration-seg', function (v) { duration = parseInt(v, 10); reset(); });
    $('restart-btn').addEventListener('click', reset);
    $('new-passage-btn').addEventListener('click', reset);
    $('typing-input').addEventListener('input', function () {
      if (finished) return;
      if (!startedAt) {
        startedAt = Date.now();
        var endAt = startedAt + duration * 1000;
        timerId = setInterval(function () {
          var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
          $('time-left').textContent = left;
          updateStats();
          if (left <= 0) finish();
        }, 250);
      }
      renderPassage(this.value);
      updateStats();
      if (Array.from(this.value).length >= chars.length) finish();
    });
    // Prevent paste-cheating
    $('typing-input').addEventListener('paste', function (e) {
      e.preventDefault();
      AOS.toast('Paste allowed nahi hai — khud type karo', 'fa-ban');
    });
    reset();
    renderHistory();
  });
})();
