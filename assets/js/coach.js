/* Selection Coach page UI */
(function () {
  'use strict';
  var app = document.getElementById('coach-app');
  var Coach = window.Coach;
  var today = Coach.dateKey();
  var profile = Coach.profile();
  /* Exam chunav sync: home onboarding (ssca_my_exam_v1) <-> coach profile.
     Home par Constable chuna ho to coach automatic Constable par khule,
     aur coach ka chunav home par bhi dikhe. */
  var EXAM5 = (window.VACANCY_ORDER || ['suchna', 'anudeshak', 'police', 'patwar', 'vdo']).slice();
  var myExamRaw = null, myExam = null;
  try {
    myExamRaw = localStorage.getItem('ssca_my_exam_v1');
    myExam = JSON.parse(myExamRaw);
  } catch (e) {}
  if (EXAM5.indexOf(myExam) !== -1) {
    if (!profile || profile.track !== myExam) {
      profile = {
        track: myExam,
        hours: (profile && profile.hours) || 4,
        startDate: (profile && profile.startDate) || today
      };
      Coach.saveProfile(profile);
    }
  } else if (myExamRaw === null && profile && EXAM5.indexOf(profile.track) !== -1) {
    try { localStorage.setItem('ssca_my_exam_v1', JSON.stringify(profile.track)); } catch (e) {}
  }
  var attempts = window.Store.attempts();
  var track = profile ? profile.track : 'both';
  var weights = Coach.subjectWeights(window.BANK, track);
  var stats = Coach.subjectStats(attempts);
  var prio = Coach.priorityList(weights, stats);
  var ready = Coach.readiness(window.BANK, track, attempts, Coach.revisionQueue(), Coach.revisionDone());
  var due = Coach.dueCount();
  var diag = Coach.diagnostic();
  var hy = Coach.highYield ? Coach.highYield(track) : null;
  var hyTop = {};
  if (hy) hy.subjects.slice(0, 5).forEach(function (e) { hyTop[e.subject] = e.trackTotal; });
  var showTyping = track === 'suchna' || track === 'both' || track === 'ldc';
  var showDrills = track === 'anudeshak' || track === 'both';
  var isPolice = !showTyping; /* purana naam: typing/drill chhupane ke liye */
  function phaseGoal(ph) { return showTyping ? ph.goal : ph.goal.replace(' और टाइपिंग', ''); }
  var TRACK_LABEL = { suchna: 'सूचना सहायक', anudeshak: 'कंप्यूटर अनुदेशक', police: 'पुलिस कांस्टेबल', patwar: 'पटवार', vdo: 'VDO (ग्राम विकास अधिकारी)', both: 'सूचना सहायक + अनुदेशक' };
  (window.VACANCY_ORDER || []).forEach(function (k) {
    if (!TRACK_LABEL[k]) TRACK_LABEL[k] = window.VACANCIES[k].label;
  });

  function launchDynamic(kind, title, questions, minutes, negative) {
    var test = {
      id: 'coach-' + kind, title: title, type: 'coach', exam: track, subject: null,
      paper: 'चयन कोच', qids: questions.map(function (q) { return q.id; }),
      marks: questions.length, minutes: minutes, negative: negative, perQ: 1,
      coachKind: kind,
      note: kind === 'diagnostic'
        ? '50 प्रश्न, PYQ भार के हिसाब से सभी विषयों से। ईमानदारी से दें — यही आपका स्तर तय करेगा।'
        : kind === 'sprint'
          ? '20 hard सवाल, 15 मिनट। रिवीजन due + कमज़ोर विषय। तेज़ और सटीक — यही sprint का नियम है।'
          : kind.indexOf('drill') === 0
          ? 'Hard-mode drill: 20 hard सवाल, 15 मिनट, नेगेटिव मार्किंग −1/3।'
          : kind.indexOf('master-') === 0
          ? '80/20 Master Pack: सबसे ज़्यादा दोहराए जाने वाले प्रश्न। हर सेट 3 बार करें — सीखना, गति, पक्का।'
          : kind.indexOf('pattern-') === 0
          ? 'Pattern Drill: आपकी भर्ती के अपने असली PYQ से एक ही pattern के प्रश्न (pool छोटा हो तो drill छोटी) — pattern पहचानने की गति बढ़ाएँ।'
          : kind === 'subtopic-drill'
          ? 'कमज़ोर उपविषय Drill: आपकी भर्ती के अपने असली PYQ से गलतियों वाले उपविषय के प्रश्न (नए प्रश्न पहले, difficulty formula के साथ; उपविषय pool छोटा हो तो उसी भर्ती के उसी विषय से भराई)।'
          : kind === 'trap'
          ? 'Trap Drill: आपकी भर्ती के अपने असली PYQ से hard जाल वाले प्रश्न (pool छोटा हो तो drill छोटी)। हल में "जाल कहाँ था" ज़रूर पढ़ें।'
          : kind === 'revision'
          ? 'आपके गलत हुए प्रश्न, स्पेस्ड रिवीजन के नियम से। सही करने पर अंतराल बढ़ेगा।'
          : 'आपके कमज़ोर और भारी विषयों से बना व्यक्तिगत test।'
    };
    try { sessionStorage.setItem('ssca_dynamic_test', JSON.stringify(test)); } catch (e) {}
    location.href = 'test.html?id=coach-' + kind;
  }
  function negForTrack() {
    if (track === 'suchna') return 0;
    if (track === 'police') return 0.25;
    if (track === 'patwar') return 0.6667;
    if (track === 'vdo') return 0.4167;
    if (track === 'anudeshak' || track === 'both') return 0.3333;
    /* Generic bharti: usi bharti ke mock/paper pattern se negative anupaat
       (dynamic test perQ=1 hai, isliye negative/perQ). */
    var pat = (window.TESTS || []).filter(function (t) { return t.type === 'mock' && t.exam === track; })[0] ||
      (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === track; })[0];
    if (pat && pat.perQ > 0) return Math.round((pat.negative / pat.perQ) * 10000) / 10000;
    return 0.3333;
  }

  /* ---------- Hero stats ---------- */
  var day = profile ? Coach.planDay(profile, today) : 0;
  document.getElementById('coach-hero-stats').innerHTML =
    '<div class="hero-stats">' +
    '<div class="hstat"><b>' + ready.total + '/100</b><span>तैयारी का अंक</span></div>' +
    '<div class="hstat"><b>' + ready.level + '</b><span>वर्तमान स्तर</span></div>' +
    (profile ? '<div class="hstat"><b>दिन ' + day + '/180</b><span>' + Coach.phaseForDay(day).name + '</span></div>' : '') +
    '<div class="hstat"><b>' + due + '</b><span>रिवीजन due प्रश्न</span></div>' +
    '</div>';

  /* ---------- Sections ---------- */
  var html = '';

  /* Setup + Diagnostic */
  html += '<h2 class="sec">1. आपकी तैयारी की setting</h2>' +
    '<div class="panel"><div class="coach-form">' +
    '<label>लक्ष्य भर्ती<select class="sel" id="cf-track">' +
    EXAM5.concat(['both']).map(function (t) {
      return '<option value="' + t + '"' + (track === t ? ' selected' : '') + '>' + TRACK_LABEL[t] + '</option>';
    }).join('') + '</select></label>' +
    '<label>रोज़ पढ़ाई के घंटे<select class="sel" id="cf-hours">' +
    [2, 4, 6].map(function (h) {
      return '<option value="' + h + '"' + (profile && profile.hours === h ? ' selected' : '') + '>' + h + ' घंटे</option>';
    }).join('') + '</select></label>' +
    '<label>180 दिन plan की शुरुआत<input type="date" class="sel" id="cf-start" value="' +
    (profile ? profile.startDate : today) + '"></label>' +
    '<button class="btn" id="cf-save" type="button">setting सेव करें</button>' +
    '</div>' +
    '<hr class="coach-hr">' +
    (diag
      ? '<p><b>डायग्नोस्टिक test</b> दिया जा चुका है (' + new Date(diag.at).toLocaleDateString('hi-IN') + ')। स्तर फिर जाँचना हो तो दोबारा दें।</p>'
      : '<p><b>पहला कदम — डायग्नोस्टिक test (50 प्रश्न):</b> PYQ भार के हिसाब से सभी विषयों से प्रश्न आएँगे। इससे पता चलेगा कौन-सा विषय कमज़ोर, मध्यम या मज़बूत है, और कोच उसी हिसाब से रोज़ का mission बनाएगा।</p>') +
    '<div class="btn-row"><button class="btn saffron" id="diag-btn" type="button">' +
    (diag ? 'डायग्नोस्टिक फिर दें' : 'डायग्नोस्टिक test शुरू करें (50 प्रश्न)') + '</button></div>' +
    (diag ? '<div id="diag-map" style="margin-top:16px"></div>' : '') +
    '</div>';

  /* Readiness */
  var ringPct = ready.total;
  html += '<h2 class="sec">2. परीक्षा तैयारी का अंक</h2>' +
    '<p class="sub">यह स्कोर सिर्फ़ आपके असली data से बनता है — कोई फेक रैंक या percentile नहीं। सूत्र नीचे खुला दिया है।</p>' +
    '<div class="panel coach-ready">' +
    '<div class="ring" style="--p:' + ringPct + '"><div class="ring-in"><b>' + ready.total + '</b><span>/ 100</span><small>' + ready.level + '</small></div></div>' +
    '<div class="ready-parts">' +
    ready.parts.map(function (p) {
      return '<div class="ready-part"><div class="ready-head"><b>' + p.label + '</b><span>' +
        Math.round(p.score) + '/100 • भार ' + p.weight + '% = <b>' + p.points + ' अंक</b></span></div>' +
        '<div class="bar"><i style="width:' + Math.min(100, p.score) + '%"></i></div>' +
        '<small>' + window.esc(p.note) + '</small></div>';
    }).join('') +
    '<p class="sub" style="margin-top:10px"><b>सूत्र:</b> ' + window.esc(ready.formula || '') +
    ' पाँचों हिस्सों के अंक जोड़ो — वही ऊपर का कुल ' + ready.total + ' है (round करके)।</p>' +
    '<p class="sub" style="margin-top:10px">स्तर: 0–24 शुरुआत • 25–49 तैयारी • 50–74 मज़बूत • 75–100 Selection Zone। syllabus का ' +
    ready.attemptedShare + '% हिस्सा शुरू, ' + ready.masteredShare + '% पक्का (70%+ सटीकता)।</p>' +
    '</div></div>';

  /* Mission */
  var missionToday = Coach.missionToday({ profile: profile || { track: track, hours: 4, startDate: today }, weights: weights, stats: stats, attempts: attempts, dueCount: due, today: today });
  var mission = missionToday.mission;
  html += '<h2 class="sec">3. आज का mission — दिन ' + mission.day + ' (' + mission.phase.name + ')</h2>' +
    '<p class="sub">' + phaseGoal(mission.phase) + '। mission आपके कमज़ोर + भारी विषयों और due रिवीजन से बना है।</p>' +
    '<div class="panel"><div id="mission-list"></div></div>';

  /* Adaptive + Revision */
  html += '<h2 class="sec">4. Personal Adaptive test और रिवीजन</h2>' +
    '<div class="two-col">' +
    '<div class="panel"><h3>Personal Adaptive test</h3>' +
    '<p>हर बार नया test — आपके कमज़ोर और PYQ-भारी विषयों से ज़्यादा प्रश्न, हाल की सटीकता के हिसाब से कठिनाई, और हाल में देखे प्रश्न दोहराए नहीं जाते।</p>' +
    '<div class="btn-row"><button class="btn saffron" id="adapt-25" type="button">25 प्रश्न का test</button>' +
    '<button class="btn" id="adapt-50" type="button">50 प्रश्न का test</button></div></div>' +
    '<div class="panel"><h3>स्पेस्ड रिवीजन (गलती नोटबुक 2.0)</h3>' +
    '<p>Galti loop नियम: हर गलती <b>कल (48 घंटे के अंदर)</b> दोहराएँ, फिर गलती के <b>3रे और 7वें दिन</b>। 7वें दिन वाला repeat सही = प्रश्न पक्का (graduate)। बीच में गलत = loop फिर से शुरू।</p>' +
    '<p><b>' + due + ' प्रश्न</b> आज due हैं • कुल कतार में ' + Object.keys(Coach.revisionQueue()).length +
    ' • पक्के हुए (graduate) ' + Coach.revisionDone() + '</p>' +
    '<div class="btn-row"><button class="btn saffron" id="rev-btn" type="button"' + (due ? '' : ' disabled') +
    '>रिवीजन सेट शुरू करें' + (due ? ' (' + Math.min(due, 50) + ' प्रश्न)' : '') + '</button></div></div>' +
    '</div>';

  /* Daily Rapid Revision Sprint */
  var sprintDone = attempts.some(function (a) {
    return a.testId === 'coach-sprint' && Coach.dateKey(a.at) === today;
  });
  html += '<div class="sprint-banner" id="sprint"><div style="flex:1;min-width:240px">' +
    '<h3> 15-Minute Daily Rapid Revision Sprint</h3>' +
    '<p>आज के 20 hard सवाल — रिवीजन due + आपके कमज़ोर विषयों से। हर दिन नया sprint, पूरे दिन वही सवाल।' +
    (sprintDone ? ' <b>आज का sprint पूरा हो चुका है — फिर से देकर स्कोर सुधारें।</b>' : '') + '</p></div>' +
    '<button class="btn" id="sprint-btn" type="button">आज का Sprint शुरू करें (20 प्रश्न • 15 मिनट)</button></div>';

  /* High-Yield Revision: PYQ repeat-frequency (data/pyq-repeat.js), track-wise.
     Additive section only — readiness/mission formula untouched.
     v163 speed: pyq-repeat.js (354 KB) upfront nahi — idle load ke baad
     ye section slot me bhar jaata hai; coach ka baaki hissa turant khulta hai. */
  function hySectionHtml() {
    if (!hy || !hy.subjects.length) return '';
    var hyExamText = hy.exams.map(function (x) { return TRACK_LABEL[x] || x; }).join(' + ');
    return '<h2 class="sec">High-Yield Revision — बार-बार आने वाले विषय</h2>' +
      '<p class="sub">' + window.esc(hyExamText) + ' के असली PYQ गिनकर: जो विषय/उपविषय बार-बार आए, उनका revision सबसे पहले पक्का करें ' +
      '(कुल ' + hy.generatedFrom + ' PYQ)। <a href="analysis.html">पूरी High-Yield तालिका देखें</a></p>' +
      '<div class="panel"><h3>आपकी भर्ती के Top विषय (PYQ में कितनी बार)</h3><ol class="focus-list">' +
      hy.subjects.slice(0, 6).map(function (e) {
        var pyqSet = (window.TESTS || []).filter(function (t) { return t.id.indexOf('pyq-topic-' + e.subject) === 0; })[0];
        return '<li><b>' + window.esc(window.subjectLabel(e.subject)) + '</b> — ' + e.trackTotal + ' PYQ' +
          (stats[e.subject] && (stats[e.subject].attempted != null ? stats[e.subject].attempted : stats[e.subject].total) >= 5
            ? ', आपकी सटीकता ' + Math.round(stats[e.subject].scorePct * 100) + '%'
            : ', अभी शुरू नहीं हुआ') +
          ' <a href="tests.html?type=topic&subject=' + e.subject + '">topic test</a>' +
          (pyqSet ? ' • <a href="test.html?id=' + encodeURIComponent(pyqSet.id) + '">PYQ सेट</a>' : '') + '</li>';
      }).join('') + '</ol>' +
      (hy.subtopics.length
        ? '<h3 style="margin-top:14px">बार-बार आने वाले उपविषय</h3><p>' +
          hy.subtopics.slice(0, 8).map(function (e) {
            return '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="tests.html?type=topic&subject=' + e.subject + '">' +
              window.esc(e.subtopic) + ' (' + e.trackTotal + ' बार)</a>';
          }).join(' ') + '</p>'
        : '') +
      '<p style="margin-top:12px"><b>Revision due:</b> ' +
      (due
        ? due + ' प्रश्न आज due हैं — High-Yield विषयों से पहले इन्हें निपटाएँ। ' +
          '<button class="btn small saffron" id="hy-rev-btn" type="button">रिवीजन सेट शुरू करें (' + Math.min(due, 50) + ' प्रश्न)</button>'
        : 'आज कोई प्रश्न due नहीं है — ऊपर के High-Yield विषयों का topic test दें।') +
      '</p></div>';
  }
  html += '<div id="hy-slot">' + hySectionHtml() + '</div>';

  /* Hard-mode Paper II drills (Anudeshak only; police track par hide) */
  if (showDrills) html += '<h2 class="sec">4.5 कठिन अभ्यास — पेपर II विशेष</h2>' +
    '<p class="sub">20 hard सवाल, 15 मिनट, −1/3 नेगेटिव। रोज़ नया सेट (date-seeded)।</p>' +
    '<div class="panel"><div class="drill-btns">' +
    Object.keys(Coach.DRILLS).map(function (k) {
      return '<button class="btn" type="button" data-drill="' + k + '">' + Coach.DRILLS[k].label + '</button>';
    }).join('') + '</div></div>';

  /* Heatmap + 7 day focus */
  html += '<h2 class="sec">5. विषय हीटमैप और अगले 7 दिन का फोकस</h2>' +
    '<p class="sub">रंग = आपकी सटीकता (लाल कमज़ोर, हरा मज़बूत), क्रम = PYQ भार। किसी विषय पर क्लिक करके उसके test दें।</p>' +
    '<div class="heat-grid">' +
    Object.keys(weights).sort(function (a, b) { return weights[b] - weights[a]; }).map(function (s) {
      var d = stats[s];
      var pct = d && (d.attempted != null ? d.attempted : d.total) >= 5 ? Math.round(d.scorePct * 100) : null;
      var cls = pct === null ? 'heat-none' : pct < 40 ? 'heat-weak' : pct < 70 ? 'heat-mid' : 'heat-strong';
      return '<a class="heat ' + cls + '" href="tests.html?type=topic&subject=' + s + '"><b>' + window.esc(window.subjectLabel(s)) + '</b>' +
        '<span>' + (s === 'panchayat' && track === 'vdo' ? 'भार ' + Math.round(weights[s] * 100) + '% (syllabus floor — PYQ में अर्थ/राजनीति में गिना जाता है)' : s === 'law' && track === 'police' ? 'भार ' + Math.round(weights[s] * 100) + '% (syllabus floor)' : 'PYQ भार ' + Math.round(weights[s] * 100) + '%') +
        (hyTop[s] ? ' •  High-Yield (' + hyTop[s] + ' PYQ)' : '') + '</span>' +
        '<span>' + (pct === null ? 'अभी शुरू नहीं' : 'सटीकता ' + pct + '% (' + d.total + ' प्रश्न)') + '</span></a>';
    }).join('') + '</div>' +
    '<div class="panel" style="margin-top:14px"><h3>अगले 7 दिन इन विषयों पर सबसे ज़्यादा ध्यान दें</h3>' +
    '<ol class="focus-list">' +
    prio.slice(0, 7).map(function (p) {
      return '<li><b>' + window.esc(window.subjectLabel(p.subject)) + '</b> — ' +
        (p.covered ? 'सटीकता ' + p.scorePct + '%' : 'अभी शुरू नहीं हुआ') +
        ', PYQ भार ' + Math.round(p.weight * 100) + '% ' +
        '<a href="tests.html?type=topic&subject=' + p.subject + '">test दें</a>' +
        (window.NOTES && window.NOTES[p.subject] ? ' • <a href="#notes" data-note="' + p.subject + '" class="note-jump">notes पढ़ें</a>' : '') +
        '</li>';
    }).join('') + '</ol></div>';

  /* Kamzor upvishay drill: asal galtiyon/E/queue se subtopic ranking */
  html += '<h2 class="sec" id="weak-subtopic">कमज़ोर उपविषय Drill — गलतियों से सीधा इलाज</h2>' +
    '<p class="sub">विषय तो सब बताते हैं, असली कमज़ोरी <b>उपविषय</b> में होती है। यह आपकी गलतियों, E चिह्नित और रिवीजन कतार के प्रश्नों को ' +
    'उपविषय के हिसाब से गिनकर सबसे कमज़ोर उपविषय निकालता है — फिर <b>' + window.esc(TRACK_LABEL[track] || track) +
    ' के अपने असली PYQ</b> से उसी उपविषय की drill देता है (दूसरी भर्ती के प्रश्न नहीं; पुरानी प्रगति मिटती नहीं)।</p>' +
    '<div class="panel"><button class="btn saffron" type="button" id="weak-sub-btn">मेरे कमज़ोर उपविषय देखें</button>' +
    '<div id="weak-sub-area" style="margin-top:12px"></div></div>';

  /* 180 day plan */
  html += '<h2 class="sec">6. 180 दिन का plan</h2>' +
    '<div class="plan-bar"><i style="width:' + Math.round(100 * (profile ? day : 0) / 180) + '%"></i></div>' +
    '<div class="phase-grid">' +
    Coach.PHASES.map(function (ph) {
      var active = profile && day >= ph.from && day <= ph.to;
      return '<div class="panel phase' + (active ? ' active' : '') + '"><b>दिन ' + ph.from + '–' + ph.to + '</b>' +
        '<h3>' + ph.name + '</h3><p>' + phaseGoal(ph) + '</p>' +
        (active ? '<span class="tag pyq">आप यहाँ हैं — दिन ' + day + '</span>' : '') + '</div>';
    }).join('') + '</div>' +
    '<div class="panel" style="margin-top:14px"><h3>आने वाले 7 दिन</h3><div id="next7"></div>' +
    '<p class="sub">हर 7वें दिन साप्ताहिक mock, हर 30वें दिन मासिक full mock mission में अपने आप जुड़ता है।</p></div>';

  /* Notes */
  html += '<h2 class="sec" id="notes">7. topic notes (भारी विषय पहले)</h2>' +
    '<p class="sub">छोटे, परीक्षा-बिंदु notes — पहले पढ़ें, फिर उसी विषय का test दें।</p>' +
    '<div class="filters"><div class="filter-row" id="note-chips"></div></div>' +
    '<div class="panel" id="note-view"></div>';

  /* Typing (police track par hide — typing sirf Suchna qualifying hai) */
  var typingHist = Coach.typingHistory();
  var bestWpm = typingHist.reduce(function (a, t) { return Math.max(a, t.wpm || 0); }, 0);
  if (showTyping) html += '<h2 class="sec" id="typing">8. टाइपिंग अभ्यास (' + (track === 'ldc' ? 'LDC — गति + दक्षता' : 'सूचना सहायक qualifying') + ')</h2>' +
    '<p class="sub">' + (track === 'ldc'
      ? 'LDC में टाइपिंग के <b>25 अंक (10 मिनट)</b> हैं — गति के साथ शुद्धता (दक्षता) भी गिनी जाती है, इसलिए गलतियाँ कम रखो। नीचे 10 मिनट वाला विकल्प भी है।'
      : 'लक्ष्य: हिंदी + English दोनों में <b>20 WPM</b> (15-15 मिनट)। नीचे 15 मिनट वाला विकल्प भी है।') + ' हिंदी के दो mode हैं: <b>Unicode/Mangal</b> (InScript/मोबाइल हिंदी कीबोर्ड) और <b>Kruti Dev 010 (Remington)</b> — Kruti mode में English keyboard की keys असली Remington layout से हिंदी अक्षर बनाएँगी (d=क, k=ा, f=ि पहले, Z=रेफ़ बाद में)।' +
    (bestWpm ? ' आपका सर्वश्रेष्ठ: <b>' + bestWpm + ' WPM</b>।' : '') + '</p>' +
    '<div class="panel">' +
    '<div class="coach-form">' +
    '<label>भाषा<select class="sel" id="ty-lang"><option value="en">English</option><option value="hi">हिंदी (Unicode/Mangal)</option><option value="kruti">हिंदी (Kruti Dev 010 Remington)</option></select></label>' +
    '<label>समय<select class="sel" id="ty-min"><option value="1">1 मिनट</option><option value="2">2 मिनट</option><option value="5">5 मिनट</option><option value="10">10 मिनट (LDC असली)</option><option value="15">15 मिनट (सूचना सहायक असली)</option></select></label>' +
    '<label style="display:flex;gap:7px;align-items:center;font-weight:700;font-size:14px;color:var(--muted)"><input type="checkbox" id="ty-nobs" style="width:19px;height:19px;accent-color:var(--teal)"> Backspace-Off mode (असली परीक्षा जैसा)</label>' +
    '<button class="btn saffron" id="ty-start" type="button">टाइपिंग शुरू करें</button>' +
    '<span class="timer" id="ty-timer" hidden>--:--</span>' +
    '<span id="ty-live" style="font-weight:700"></span></div>' +
    '<div id="ty-kruti-hint" class="kruti-hint" hidden></div>' +
    '<div class="typing-passage" id="ty-passage">शुरू करने के लिए ऊपर बटन दबाएँ। पैसेज यहाँ आएगा, नीचे बॉक्स में टाइप करें।</div>' +
    '<textarea id="ty-input" class="typing-input" rows="4" placeholder="यहाँ टाइप करें…" disabled></textarea>' +
    '<div id="ty-result" style="margin-top:12px"></div>' +
    (typingHist.length ? '<h3>हाल के प्रयास</h3><table class="analysis"><tr><th>तारीख़</th><th>भाषा</th><th>WPM</th><th>सटीकता</th></tr>' +
      typingHist.slice().reverse().slice(0, 8).map(function (t) {
        return '<tr><td>' + new Date(t.at).toLocaleDateString('hi-IN') + '</td><td>' + (t.lang === 'kruti' ? 'हिंदी (Kruti Dev)' : t.lang === 'hi' ? 'हिंदी' : 'English') +
          '</td><td>' + t.wpm + '</td><td>' + (t.grossWpm == null ? '—' : t.grossWpm) + '</td><td>' + t.accuracy + '%</td></tr>';
      }).join('') + '</table>' : '') +
    '</div>';

  html += '<div id="app-features"></div><div id="app-features2"></div>';
  app.innerHTML = html;
  if (window.AppF) window.AppF.renderCoach(document.getElementById('app-features'), {
    track: track, trackLabel: TRACK_LABEL[track] || track, weights: weights, stats: stats,
    attempts: attempts, due: due, prio: prio, launchDynamic: launchDynamic, negForTrack: negForTrack
  });
  if (window.AppF2) window.AppF2.renderCoach2(document.getElementById('app-features2'), {
    track: track, trackLabel: TRACK_LABEL[track] || track, weights: weights, stats: stats,
    attempts: attempts, due: due, prio: prio, launchDynamic: launchDynamic, negForTrack: negForTrack
  });
  /* Section numbering sequential rakho — hidden typing/drills se gap na aaye */
  var secNo = 0;
  Array.prototype.forEach.call(app.querySelectorAll('h2.sec'), function (h) {
    secNo++;
    h.textContent = h.textContent.replace(/^\d+(\.\d+)?\.\s*/, secNo + '. ');
    if (!/^\d+\.\s/.test(h.textContent)) h.textContent = secNo + '. ' + h.textContent;
  });

  /* ---------- Diagnostic level map ---------- */
  if (diag) {
    var dstats = Coach.subjectStats([{ bySubject: diag.bySubject }]);
    var astats = Coach.subjectStats(window.Store ? window.Store.attempts() : []);
    var diagWeights = Coach.subjectWeights(window.BANK, diag.track || track);
    var diagSubjects = Object.keys(diagWeights);
    Object.keys(diag.bySubject || {}).forEach(function (s) { if (diagSubjects.indexOf(s) === -1) diagSubjects.push(s); });
    var diagTrack = diag.track || track;
    document.getElementById('diag-map').innerHTML =
      '<h3>डायग्नोस्टिक स्तर मानचित्र (' + (TRACK_LABEL[diagTrack] || diagTrack) + ')</h3>' +
      (diagTrack !== track
        ? '<p class="sub">यह मानचित्र ' + (TRACK_LABEL[diagTrack] || diagTrack) + ' ट्रैक के डायग्नोस्टिक का है; वर्तमान लक्ष्य ' +
          (TRACK_LABEL[track] || track) + ' है — इस भर्ती के विषयों का स्तर जानने के लिए डायग्नोस्टिक फिर दें।</p>'
        : '') +
      '<div class="heat-grid">' +
      diagSubjects.sort(function (a, b) { return (diagWeights[b] || 0) - (diagWeights[a] || 0); }).map(function (s) {
        var d = dstats[s] || astats[s];
        if (!d) return '<div class="heat heat-none"><b>' + window.esc(window.subjectLabel(s)) + '</b><span>अभी इस विषय में कोई उत्तर नहीं दिया</span></div>';
        var pct = Math.round(d.scorePct * 100);
        var cls = pct < 40 ? 'heat-weak' : pct < 70 ? 'heat-mid' : 'heat-strong';
        var lvl = pct < 40 ? 'कमज़ोर' : pct < 70 ? 'मध्यम' : 'मज़बूत';
        return '<div class="heat ' + cls + '"><b>' + window.esc(window.subjectLabel(s)) + '</b>' +
          '<span>' + lvl + ' • ' + d.correct + '/' + d.total + ' सही</span></div>';
      }).join('') + '</div>';
  }

  /* ---------- Mission rendering + auto-complete ----------
     Ek canonical mission: wahi items/ginati home hub aur din-summary me.
     Tick ssca_mission_v1 me, purane daily/hour kadam mirror hote hain. */
  function missionAction(item) {
    if (item.kind === 'roz20') return '<a class="btn small ghost" href="#roz20-btn">20 तथ्य खोलो</a>';
    if (item.kind === 'study') {
      var note = window.NOTES && window.NOTES[item.subject];
      return (note ? '<a class="btn small ghost note-jump" href="#notes" data-note="' + item.subject + '">notes</a> ' : '') +
        '<a class="btn small" href="tests.html?type=topic&subject=' + item.subject +
        (track && track !== 'both' ? '&exam=' + track : '') + '">topic test</a>';
    }
    if (item.kind === 'adaptive') return '<button class="btn small saffron" data-act="adaptive" data-n="' + item.n + '" type="button">शुरू करें</button>';
    if (item.kind === 'revision') return '<button class="btn small saffron" data-act="revision" type="button">शुरू करें</button>';
    if (item.kind === 'typing') return '<a class="btn small" href="#typing">टाइपिंग करें</a>';
    if (item.kind === 'mock') return '<a class="btn small saffron" href="tests.html?type=mock' +
      (track && track !== 'both' ? '&exam=' + track : '') + '">mock चुनें</a>';
    return '';
  }
  function renderMission() {
    var cur = Coach.missionToday({ profile: profile || { track: track, hours: 4, startDate: today },
      weights: weights, stats: stats, attempts: attempts, dueCount: due, today: today });
    var rows = cur.items.map(function (item) {
      var done = Coach.missionItemDone(item, cur.ctx);
      var title = item.kind === 'study'
        ? item.title + ': ' + window.subjectLabel(item.subject)
        : item.title;
      return '<div class="mission-item' + (done ? ' done' : '') + '">' +
        '<span class="mission-check"><span class="mission-status" aria-label="' + (done ? 'पूरा' : 'बाकी') + '">' + (done ? '' : '○') + '</span>' +
        '<span><b>' + window.esc(title) + '</b><br><small>' + window.esc(item.detail) + ' • ' + window.esc(item.reason) + '</small></span></span>' +
        '<span class="mission-act">' + missionAction(item) + '</span></div>';
    }).join('');
    document.getElementById('mission-list').innerHTML =
      '<p><b>आज का mission: ' + cur.done + '/' + cur.total + ' पूर्ण</b></p>' + rows +
      '<p class="sub" style="margin-top:10px">टिक भरना नहीं है — test, टाइपिंग और रिवीजन पूरे होते ही mission अपने आप पूरा दिखेगा। पढ़ाई ब्लॉक उस विषय के 10+ प्रश्नों के test से पूरा होगा।</p>';
    bindActions();
  }

  /* ---------- Next 7 days ---------- */
  (function () {
    var prof = profile || { track: track, hours: 4, startDate: today };
    var rows = '';
    for (var i = 0; i < 7; i++) {
      var dKey = Coach.addDays(today, i);
      var m = Coach.generateMission({ profile: prof, weights: weights, stats: stats, dueCount: i === 0 ? due : 0, today: dKey });
      var studies = m.items.filter(function (x) { return x.kind === 'study'; })
        .map(function (x) { return window.subjectLabel(x.subject); }).join(' + ');
      var extra = m.items.filter(function (x) { return x.kind === 'mock'; }).length ? ' • <b>mock test</b>' : '';
      rows += '<tr><td>' + (i === 0 ? 'आज' : dKey) + '<br><small>दिन ' + m.day + '</small></td><td>' +
        window.esc(studies) + extra + '</td><td>' + m.phase.name + '</td></tr>';
    }
    document.getElementById('next7').innerHTML =
      '<table class="analysis"><tr><th>दिन</th><th>पढ़ाई फोकस</th><th>चरण</th></tr>' + rows + '</table>';
  })();

  /* ---------- Notes (v164: notes.js lazy, coach pehla load halka) ---------- */
  var noteSubjects = [], currentNote = null, renderNotes = function () {};
  function initNotes() {
  noteSubjects = Object.keys(window.NOTES || {});
  if (track !== 'both') {
    var trackSubjects = Coach.trackSubjects ? Coach.trackSubjects(track) : ((Coach.TRACK_SUBJECTS && Coach.TRACK_SUBJECTS[track]) || []);
    noteSubjects = noteSubjects.filter(function (s) { return trackSubjects.indexOf(s) !== -1; });
    var firstNote = track === 'patwar' ? 'hindi' : track === 'vdo' ? 'panchayat' : 'law';
    noteSubjects.sort(function (a, b) { return (b === firstNote) - (a === firstNote); });
  }
  if (window.NOTES && window.NOTES.makkhan) {
    noteSubjects = ['makkhan'].concat(noteSubjects.filter(function (s) { return s !== 'makkhan'; }));
  }
  currentNote = noteSubjects[0];
  renderNotes = function () {
    document.getElementById('note-chips').innerHTML = noteSubjects.map(function (s) {
      return '<button type="button" class="chip' + (s === currentNote ? ' on' : '') + '" data-note-chip="' + s + '">' +
        window.esc(s === 'makkhan' ? 'मक्खन चेकलिस्ट' : window.subjectLabel(s)) + '</button>';
    }).join('');
    var note = window.NOTES[currentNote];
    var pyqSet = (window.TESTS || []).filter(function (t) { return t.id.indexOf('pyq-topic-' + currentNote) === 0; })[0];
    document.getElementById('note-view').innerHTML =
      '<h3>' + window.esc(note.title) + '</h3>' +
      note.sections.map(function (sec) {
        return '<h4 class="note-h">' + window.esc(sec.h) + '</h4><ul class="note-points">' +
          sec.points.map(function (p) { return '<li>' + window.esc(p) + '</li>'; }).join('') + '</ul>';
      }).join('') +
      '<div class="btn-row" style="margin-top:14px"><a class="btn" href="tests.html?type=topic&subject=' + (currentNote === 'makkhan' ? 'geography' : currentNote) + '">' + (currentNote === 'makkhan' ? 'भूगोल test से शुरुआत करें' : 'इस विषय के test दें') + '</a>' +
      (pyqSet ? '<a class="btn ghost" href="test.html?id=' + encodeURIComponent(pyqSet.id) + '">PYQ सेट दें</a>' : '') + '</div>';
    Array.prototype.forEach.call(document.querySelectorAll('[data-note-chip]'), function (b) {
      b.addEventListener('click', function () { currentNote = b.getAttribute('data-note-chip'); renderNotes(); });
    });
  }
  renderNotes();
  }
  if (window.NOTES) { initNotes(); }
  else if (window.loadDataLazy) {
    var nv = document.getElementById('note-view');
    if (nv) nv.innerHTML = '<p>notes लोड हो रहे हैं…</p>';
    window.loadDataLazy('data/notes.js').then(function () { initNotes(); bindNoteJumps(); });
  }
  function bindNoteJumps() {
    Array.prototype.forEach.call(document.querySelectorAll('.note-jump'), function (a) {
      a.addEventListener('click', function () {
        currentNote = a.getAttribute('data-note');
        renderNotes();
      });
    });
  }

  /* ---------- Actions ---------- */
  function withBank(btn, fn) {
    var old = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'प्रश्न लोड हो रहे हैं…'; }
    /* Generic bharti ka pool apne PYQ paper ke qids se banta hai (v168 P1):
       tests-full aaye bina adaptive/diagnostic sirf CA par gir sakta tha,
       isliye bank ke saath tests-full bhi pakka load karo. */
    var prep = window.bankLoaded() ? Promise.resolve() : window.loadBank();
    if (window.loadTestsFull && !window.TESTS_FULL) {
      prep = prep.then(function () { return window.loadTestsFull().catch(function () {}); });
    }
    prep.then(function () {
      if (btn) { btn.disabled = false; btn.textContent = old; }
      fn();
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = old; }
      window.PYQDialog.alert('प्रश्न लोड नहीं हुए — इंटरनेट जाँचकर फिर कोशिश करें।');
    });
  }
  function startAdaptive(n, btn) {
    withBank(btn, function () {
      var qs = Coach.adaptiveQuestions(window.BANK, track, attempts, Coach.seen(), n,
        'adaptive:' + today + ':' + attempts.length, Date.now());
      launchDynamic('adaptive', 'Personal Adaptive test (' + n + ' प्रश्न)', qs, n, negForTrack());
    });
  }
  function startRevision(btn) {
    withBank(btn, function () {
      var ids = Coach.dueIds(50);
      var qs = ids.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean);
      if (!qs.length) return;
      launchDynamic('revision', 'स्पेस्ड रिवीजन सेट', qs, qs.length, 0);
    });
  }
  function startDrill(type, btn) {
    withBank(btn, function () {
      var qs = Coach.drillQuestions(window.BANK, type, 20, 'drill:' + type + ':' + today);
      launchDynamic('drill-' + type, Coach.DRILLS[type].label + ' — ' + today, qs, 15, 0.3333);
    });
  }
  function bindActions() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-act') === 'adaptive') startAdaptive(parseInt(b.getAttribute('data-n'), 10) || 25, b);
        if (b.getAttribute('data-act') === 'revision') startRevision(b);
      });
    });
    bindNoteJumps();
  }
  renderMission();
  bindActions();
  /* v165: tests.js (993 KB) coach upfront se hata — meta (189 KB) pehle,
     poora data idle me loadTestsFull se; aane par weights/mission taaza.
     Meta par ownQids fallback pehle se hai, isliye pehla render rukta nahi. */
  if (window.loadTestsFull && !window.TESTS_FULL) {
    var idleTests = window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); };
    idleTests(function () {
      window.loadTestsFull().then(function () {
        weights = Coach.subjectWeights(window.BANK, track);
        prio = Coach.priorityList(weights, stats);
        if (document.getElementById('mission-list')) renderMission();
      }).catch(function () {});
    });
  }

  document.getElementById('diag-btn').addEventListener('click', function () {
    var btn = this;
    withBank(btn, function () {
      var qs = Coach.diagnosticQuestions(window.BANK, track, 50, 'diagnostic:' + today + ':' + attempts.length, Coach.seen());
      launchDynamic('diagnostic', 'डायग्नोस्टिक test — आपका स्तर जानें', qs, 50, negForTrack());
    });
  });
  document.getElementById('adapt-25').addEventListener('click', function () { startAdaptive(25, this); });
  document.getElementById('adapt-50').addEventListener('click', function () { startAdaptive(50, this); });
  var sprintBtn = document.getElementById('sprint-btn');
  if (sprintBtn) sprintBtn.addEventListener('click', function () {
    var btn = this;
    withBank(btn, function () {
      var qs = Coach.sprintQuestions(window.BANK, track, attempts, Coach.revisionQueue(), today, 20, Coach.seen());
      launchDynamic('sprint', 'Daily Rapid Revision Sprint — ' + today, qs, 15, negForTrack());
    });
  });
  var revBtn = document.getElementById('rev-btn');
  if (revBtn) revBtn.addEventListener('click', function () { startRevision(this); });
  var hyRevBtn = document.getElementById('hy-rev-btn');
  if (hyRevBtn) hyRevBtn.addEventListener('click', function () { startRevision(this); });
  if (!hy && window.loadDataLazy) window.loadDataLazy('data/pyq-repeat.js').then(function () {
    hy = Coach.highYield ? Coach.highYield(track) : null;
    var slot = document.getElementById('hy-slot');
    if (slot && hy) {
      slot.innerHTML = hySectionHtml();
      var b = document.getElementById('hy-rev-btn');
      if (b) b.addEventListener('click', function () { startRevision(this); });
    }
  });
  var weakBtn = document.getElementById('weak-sub-btn');
  if (weakBtn) weakBtn.addEventListener('click', function () {
    withBank(weakBtn, function () {
      var area = document.getElementById('weak-sub-area');
      /* Bharti-lock (v183): sirf is bharti ke asal PYQ ki galtiyon se.
         Dusri bharti ki purani pragati mitegi nahi, yahan ginengi nahi. */
      var ownSet = Coach.ownQids ? Coach.ownQids(track) : null;
      var weak = Coach.weakSubtopics(window.BANK_BY_ID, window.Store.wrongIds(),
        window.Store.skippedIds ? window.Store.skippedIds() : [], Coach.revisionQueue(), 8, ownSet);
      if (!weak.length) {
        area.innerHTML = '<p>' + window.esc(TRACK_LABEL[track] || track) + ' के अपने असली PYQ में अभी कोई गलती/E प्रश्न दर्ज नहीं है — ' +
          'पहले इस भर्ती का एक-दो test ईमानदारी से दें, फिर यहाँ आपके कमज़ोर उपविषय अपने आप दिखेंगे। ' +
          'दूसरी भर्ती की पुरानी प्रगति मिटी नहीं है, वह यहाँ नहीं गिनी जाती। कोई अंदाज़ा नहीं लगाया जाता।</p>';
        return;
      }
      area.innerHTML = '<table class="analysis"><tr><th>कमज़ोर उपविषय</th><th>विषय</th><th>गलत / कतार / छोड़े</th><th>अभ्यास</th></tr>' +
        weak.map(function (w, i) {
          return '<tr><td><b>' + window.esc(w.subtopic) + '</b></td><td>' + window.esc(window.subjectLabel(w.subject)) +
            '</td><td>' + w.wrong + ' / ' + w.queued + ' / ' + w.skipped + '</td>' +
            '<td><button class="btn small saffron" type="button" data-weak-drill="' + i + '">अभ्यास शुरू करें</button></td></tr>';
        }).join('') + '</table>' +
        '<p class="sub" style="margin-top:8px">क्रम: गलत प्रश्न का वज़न सबसे ज़्यादा, फिर रिवीजन कतार/E, फिर छोड़े हुए। ' +
        'Drill सिर्फ़ ' + window.esc(TRACK_LABEL[track] || track) + ' के अपने असली PYQ से बनेगी — उसी उपविषय के नए प्रश्न पहले, ' +
        'pool छोटा हो तो उसी भर्ती के उसी विषय से भराई, फिर भी कम हो तो drill छोटी।</p>';
      Array.prototype.forEach.call(area.querySelectorAll('[data-weak-drill]'), function (b) {
        b.addEventListener('click', function () {
          var w = weak[parseInt(b.getAttribute('data-weak-drill'), 10)];
          var qs = Coach.subtopicDrillQuestions(window.BANK, w.subject, w.subtopic, 20,
            Coach.seen(), 'weak:' + track + ':' + w.subject + ':' + w.subtopic + ':' + today + ':' + attempts.length, ownSet);
          if (!qs.length) return;
          launchDynamic('subtopic-drill', 'कमज़ोर उपविषय Drill — ' + w.subtopic + ' (' + (TRACK_LABEL[track] || track) + ', ' + qs.length + ' प्रश्न)', qs, qs.length, negForTrack());
        });
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-drill]'), function (b) {
    b.addEventListener('click', function () { startDrill(b.getAttribute('data-drill'), b); });
  });
  function saveCoachSetting() {
    var t = document.getElementById('cf-track').value;
    Coach.saveProfile({
      track: t,
      hours: parseInt(document.getElementById('cf-hours').value, 10),
      startDate: document.getElementById('cf-start').value || today
    });
    /* Coach me badla to home par bhi wahi bharti dikhe ('both' home ke
       5 chunav me nahi hai, isliye wahan chunav phir se poochha jayega). */
    try {
      localStorage.setItem('ssca_my_exam_v1',
        JSON.stringify(EXAM5.indexOf(t) !== -1 ? t : null));
    } catch (e) {}
    location.reload();
  }
  document.getElementById('cf-save').addEventListener('click', saveCoachSetting);
  /* Bharti badalte hi automatic save + sync, save button ka intezaar nahi. */
  document.getElementById('cf-track').addEventListener('change', saveCoachSetting);

  /* ---------- Typing module ---------- */
  if (showTyping) {
  var PASSAGES = {
    en: [
      'The Rajasthan Public Service Commission conducts examinations for various posts in the state government. Candidates must prepare systematically, revise regularly and practice previous year questions to understand the pattern of the examination and improve speed and accuracy.',
      'A computer is an electronic device that accepts data, processes it according to instructions and produces useful information. Understanding fundamentals, operating systems, networks and databases is essential for every aspirant of computer instructor and informatics assistant examinations.',
      'Regular practice is the key to success in typing tests. Keep your eyes on the passage, maintain correct posture and focus on accuracy first. Speed will increase gradually with daily practice of Hindi and English typing for at least twenty minutes.',
      'Rajasthan is the largest state of India by area and is known for its forts, palaces and colourful culture. Jaipur is its capital, while Jodhpur, Udaipur, Bikaner and Jaisalmer attract visitors from all over the world every year.',
      'The internet has changed the way people learn, work and communicate. Online classes, digital payments and government services on mobile phones have made daily life easier, but users must also stay alert about passwords, fraud calls and fake messages.',
      'Good health depends on simple daily habits. A balanced diet, regular exercise, enough sleep and drinking clean water keep the body active and the mind fresh. Students who follow a fixed routine usually remember their lessons for a longer time.',
      'Every competitive examination rewards patience and honest self analysis. After each mock test, note the topics where marks were lost, revise those topics the same day and attempt a similar set again after a week to check real improvement.',
      'Libraries and reading rooms play an important role in the life of a student. A quiet place, a fixed timetable and the company of serious friends create an environment where even difficult subjects become easy to understand step by step.'
    ],
    hi: [
      'राजस्थान लोक सेवा आयोग राज्य सरकार के विभिन्न पदों के लिए परीक्षाएँ आयोजित करता है। अभ्यर्थियों को व्यवस्थित तैयारी करनी चाहिए, नियमित दोहराव करना चाहिए और पिछले वर्षों के प्रश्नों का अभ्यास करके परीक्षा का pattern समझना चाहिए।',
      'कंप्यूटर एक इलेक्ट्रॉनिक उपकरण है जो data स्वीकार करता है, निर्देशों के अनुसार उसका प्रसंस्करण करता है और उपयोगी सूचना देता है। कंप्यूटर अनुदेशक और सूचना सहायक परीक्षा के हर अभ्यर्थी के लिए मूलभूत जानकारी आवश्यक है।',
      'टाइपिंग परीक्षा में सफलता की answer key नियमित अभ्यास है। आँखें पैसेज पर रखें, सही मुद्रा बनाएँ और पहले सटीकता पर ध्यान दें। हिंदी और अंग्रेज़ी टाइपिंग के रोज़ के अभ्यास से गति धीरे-धीरे बढ़ती जाएगी।',
      'राजस्थान क्षेत्रफल की दृष्टि से भारत का सबसे बड़ा राज्य है और अपने किलों, महलों तथा रंगीन संस्कृति के लिए प्रसिद्ध है। जयपुर इसकी राजधानी है, जबकि जोधपुर, उदयपुर, बीकानेर और जैसलमेर हर साल देश-विदेश के पर्यटकों को आकर्षित करते हैं।',
      'इंटरनेट ने पढ़ने, काम करने और बातचीत करने का तरीका बदल दिया है। ऑनलाइन कक्षाएँ, डिजिटल Payment और मोबाइल पर सरकारी सेवाएँ जीवन को आसान बनाती हैं, लेकिन password, ठगी वाली कॉल और नकली संदेशों से सावधान रहना भी ज़रूरी है।',
      'अच्छा स्वास्थ्य रोज़ की सरल आदतों पर निर्भर करता है। संतुलित भोजन, नियमित व्यायाम, पर्याप्त नींद और साफ़ पानी शरीर को सक्रिय और मन को ताज़ा रखते हैं। निश्चित दिनचर्या अपनाने वाले student पाठ लंबे समय तक याद रखते हैं।',
      'हर प्रतियोगी परीक्षा धैर्य और ईमानदार आत्म-विश्लेषण का फल देती है। हर mock test के बाद उन विषयों को नोट करें जिनमें अंक कटे, उसी दिन उनका दोहराव करें और एक सप्ताह बाद वैसा ही सेट फिर देकर असली सुधार जाँचें।',
      'पुस्तकालय और वाचनालय student के जीवन में महत्वपूर्ण भूमिका निभाते हैं। शांत स्थान, निश्चित समय-सारणी और गंभीर मित्रों का साथ ऐसा माहौल बनाता है जहाँ कठिन विषय भी कदम-दर-कदम आसानी से समझ आने लगते हैं।'
    ]
  };
  /* Repeat-avoid: pichhla passage index yaad rakho, agla start usi se na ho;
     passage jodne par shuffle karke alag-alag paragraph, ek hi baar me repeat nahi. */
  function lastPassageIdx(key) {
    try {
      var m = JSON.parse(localStorage.getItem('ssca_typing_last_passage_v1') || '{}');
      return typeof m[key] === 'number' ? m[key] : -1;
    } catch (e) { return -1; }
  }
  function savePassageIdx(key, idx) {
    try {
      var m = JSON.parse(localStorage.getItem('ssca_typing_last_passage_v1') || '{}');
      m[key] = idx;
      localStorage.setItem('ssca_typing_last_passage_v1', JSON.stringify(m));
    } catch (e) {}
  }
  function buildPassage(key) {
    var list = PASSAGES[key];
    var last = lastPassageIdx(key);
    var order = list.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    if (order.length > 1 && order[0] === last) {
      var t2 = order[0]; order[0] = order[1]; order[1] = t2;
    }
    var parts = [], len = 0, pos = 0, prevIdx = -1, firstIdx = order[0];
    while (len < 900) {
      if (pos >= order.length) { /* naya cycle: shuffle, pehla pichhle se alag */
        for (var a = order.length - 1; a > 0; a--) {
          var b = Math.floor(Math.random() * (a + 1));
          var t3 = order[a]; order[a] = order[b]; order[b] = t3;
        }
        if (order.length > 1 && order[0] === prevIdx) {
          var t4 = order[0]; order[0] = order[1]; order[1] = t4;
        }
        pos = 0;
      }
      var idx = order[pos++];
      parts.push(list[idx]);
      len += list[idx].length + 1;
      prevIdx = idx;
    }
    savePassageIdx(key, firstIdx);
    return parts.join(' ');
  }
  var ty = null;
  function tyStats() {
    if (!ty) return { wpm: 0, acc: 100, correct: 0 };
    var typed = document.getElementById('ty-input').value;
    var correct = 0;
    for (var i = 0; i < typed.length && i < ty.passage.length; i++) {
      if (typed[i] === ty.passage[i]) correct++;
    }
    var mins = Math.max(1, (Date.now() - ty.startedAt) / 1000) / 60;
    return {
      wpm: Math.round((correct / 5) / mins),
      grossWpm: Math.round((typed.length / 5) / mins),
      acc: typed.length ? Math.round(100 * correct / typed.length) : 100,
      correct: correct, typed: typed.length
    };
  }
  document.getElementById('ty-start').addEventListener('click', function () {
    var lang = document.getElementById('ty-lang').value;
    var mins = parseInt(document.getElementById('ty-min').value, 10);
    var passage = buildPassage(lang === 'kruti' ? 'hi' : lang);
    ty = { lang: lang, mins: mins, passage: passage, startedAt: Date.now(), timer: null, noBackspace: document.getElementById('ty-nobs').checked, pendingI: false };
    document.getElementById('ty-passage').textContent = passage;
    var input = document.getElementById('ty-input');
    input.value = ''; input.disabled = false; input.focus();
    document.getElementById('ty-result').innerHTML = '';
    var timerEl = document.getElementById('ty-timer');
    timerEl.hidden = false;
    clearInterval(ty.timer);
    ty.timer = setInterval(function () {
      var remain = mins * 60 - Math.floor((Date.now() - ty.startedAt) / 1000);
      timerEl.textContent = window.fmtTime(remain);
      var s = tyStats();
      document.getElementById('ty-live').textContent = 'Net ' + s.wpm + ' WPM • Gross ' + s.grossWpm + ' WPM • सटीकता ' + s.acc + '%';
      if (remain <= 0) finishTyping();
    }, 500);
  });
  function renderKrutiHint() {
    var el = document.getElementById('ty-kruti-hint');
    if (!el) return;
    var on = document.getElementById('ty-lang').value === 'kruti';
    el.hidden = !on;
    if (on) {
      el.innerHTML = '<b>Kruti Dev 010 (Remington) layout:</b> ' +
        'd=क k=ा f=ि(पहले) h=ी s=े S=ै q=ु w=ू a=ं j=र l=स g=ह ;=य e=म r=त t=ज y=ल u=न i=प o=व p=च x=ग c=ब v=अ b=इ n=द m=उ ' +
        '[k=ख /k=ध Fk=थ Hk=भ ?k=घ &gt;k=झ .k=ण \'k=श \"k=ष | Z=रेफ़(बाद में) z=्र ~=् A=। K=ज्ञ J=श्र {k=क्ष' +
        '<br><small>English keyboard पर टाइप करें — अक्षर हिंदी बनेंगे। स्वर क्रम: vk=आ, mw=ऊ, vs=ए, vS=ऐ, vks=ओ, vkS=औ, va=अं। Alt+1=ङ, Alt+2=ञ, Alt+3=ॐ।</small>';
    }
  }
  document.getElementById('ty-lang').addEventListener('change', renderKrutiHint);
  renderKrutiHint();
  document.getElementById('ty-input').addEventListener('paste', function (e) { e.preventDefault(); });
  document.getElementById('ty-input').addEventListener('keydown', function (e) {
    if (!ty) return;
    if (ty.noBackspace && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); return; }
    if (ty.lang === 'kruti' && e.altKey && ['1', '2', '3'].indexOf(e.key) !== -1) {
      e.preventDefault();
      var input2 = document.getElementById('ty-input');
      var st2 = Coach.krutiApply(input2.value, 'Alt' + e.key, ty.pendingI);
      ty.pendingI = st2.pendingI; input2.value = st2.text;
      input2.setSelectionRange(input2.value.length, input2.value.length);
      return;
    }
    if (ty.lang === 'kruti' && e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      var input = document.getElementById('ty-input');
      var st = Coach.krutiApply(input.value, e.key, ty.pendingI);
      ty.pendingI = st.pendingI;
      input.value = st.text;
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
  function finishTyping() {
    if (!ty) return;
    clearInterval(ty.timer);
    var s = tyStats();
    var rec = { at: Date.now(), lang: ty.lang, wpm: s.wpm, grossWpm: s.grossWpm, accuracy: s.acc, minutes: ty.mins, noBackspace: !!ty.noBackspace };
    Coach.addTyping(rec);
    document.getElementById('ty-input').disabled = true;
    document.getElementById('ty-timer').hidden = true;
    document.getElementById('ty-live').textContent = '';
    var verdict = Coach.typingVerdict(s.wpm, s.acc);
    document.getElementById('ty-result').innerHTML =
      '<div class="note"><b>परिणाम: Net ' + s.wpm + ' WPM • Gross ' + s.grossWpm + ' WPM • सटीकता ' + s.acc + '%</b>' +
      (rec.noBackspace ? ' (Backspace-Off mode)' : '') +
      '<br>20 WPM qualifying benchmark: ' + (verdict.pass ? ' पास स्तर' : ' अभी ' + verdict.gap + ' WPM पीछे') +
      ' — ' + verdict.note + '</div>';
    ty = null;
    renderMission();
  }
  }
})();
