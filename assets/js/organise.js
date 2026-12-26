/* v244 organise B-E: state homepage, aaj ka kaam, demo PYQ, first-visit tour,
   halka onboarding (3 sawal), madad raaste. Student data achhoota:
   sirf naye preference key likhte hain, purane key kabhi nahi badalte. */
(function () {
  'use strict';
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var exam = read('ssca_my_exam_v1', null);
  var isNew = !exam;
  document.body.classList.add(isNew ? 'home-new' : 'home-returning');

  /* --- Aaj ka kaam: ek card, resume + mission + galti ek jagah --- */
  var aaj = document.getElementById('aaj-kaam');
  if (aaj) {
    var inprog = read('ssca_attempt_inprogress_v1', {});
    var resumeIds = Object.keys(inprog || {});
    var onboard = read('pyqghar_onboard_v1', {});
    var mins = onboard.minutes || 30;
    var html = '<h2 class="sec home-sec">आज का काम</h2><section class="panel aaj-card">';
    if (resumeIds.length) {
      html += '<p><b>जहाँ छोड़ा था, वहाँ से शुरू करो।</b> अधूरा test तुम्हारा इंतज़ार कर रहा है।</p>' +
        '<div class="btn-row"><a class="btn" href="test.html?id=' + encodeURIComponent(resumeIds[0]) + '">अधूरा test पूरा करो</a></div>';
    } else if (exam) {
      html += '<p><b>आज सिर्फ़ इतना:</b> अपनी भर्ती का एक test (' + mins + ' minute का लक्ष्य), फिर गलती देखकर दोहराव। बस — रोज़ का छोटा काम ही सिलेक्शन बनाता है।</p>' +
        '<div class="btn-row"><a class="btn" href="vacancy.html?exam=' + encodeURIComponent(exam) + '">आज का test शुरू करो</a>' +
        '<a class="btn ghost" href="progress.html#notebook">मेरी गलती देखो</a></div>';
    } else {
      html += '<p><b>पहला कदम सिर्फ़ एक है:</b> अपनी भर्ती चुनो, फिर पहला test दो। गलती अपने आप जमा होगी और वही तुम्हारी सबसे बड़ी तैयारी बनेगी।</p>' +
        '<div class="btn-row"><a class="btn" href="#bharti-chuno">अपनी भर्ती चुनो</a>' +
        '<a class="btn ghost" href="#demo-pyq">पहले एक असली सवाल देखो</a></div>';
    }
    html += '</section>';
    aaj.innerHTML = html;
  }

  /* --- Demo asal PYQ: jawab dete hi vyakhya (sahi pehle, wajah, yaad wali baat) --- */
  var demo = document.getElementById('demo-pyq');
  if (demo) {
    demo.querySelectorAll('.demo-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var right = btn.getAttribute('data-right') === '1';
        demo.querySelectorAll('.demo-opt').forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute('data-right') === '1') b.classList.add('demo-right');
          else if (b === btn) b.classList.add('demo-wrong');
        });
        var box = demo.querySelector('.demo-vyakhya');
        if (box) {
          box.hidden = false;
          var head = box.querySelector('.demo-head');
          if (head) head.textContent = right ? 'सही जवाब — बढ़िया!' : 'गलत हुआ — कोई बात नहीं, यहीं से सीख शुरू होती है।';
        }
      });
    });
  }

  /* --- First visit tour + halka onboarding: sirf pehli baar, Skip hamesha --- */
  var seen = read('pyqghar_tour_v1', null);
  if (!seen && isNew) {
    var steps = [
      { t: 'PYQ Ghar में स्वागत है', d: 'राजस्थान की 23 भर्तियों के असली पिछले पेपर (PYQ), topic test और full mock — सब कुछ FREE। आधे test बिना login, बाकी free login से।' },
      { t: '1. अपनी भर्ती चुनो', d: 'हर भर्ती अलग है, स्तर नहीं मिलाया जाता। भर्ती चुनते ही syllabus, test और PYQ एक जगह मिलेंगे।' },
      { t: '2. test दो, गलती देखो', d: 'हर प्रश्न की व्याख्या है — सही क्यों, गलत क्यों। तुम्हारी गलती अपने आप जमा होती है और सही समय पर दोहराव के लिए वापस आती है।' },
      { t: '3. रोज़ का काम, रोज़ की report', d: 'आज का काम एक card में मिलेगा। Telegram से जुड़ो तो रोज़ की report भी वहीं आएगी — बिना पैसे, बिना झूठे वादे के।' }
    ];
    var i = 0;
    var ov = document.createElement('div');
    ov.className = 'tour-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'PYQ Ghar परिचय');
    document.body.appendChild(ov);

    function close() { write('pyqghar_tour_v1', { done: 1 }); ov.remove(); }
    function render() {
      if (i < steps.length) {
        ov.innerHTML = '<div class="tour-card"><button type="button" class="tour-skip">Skip</button>' +
          '<p class="tour-step">कदम ' + (i + 1) + ' / ' + steps.length + '</p>' +
          '<h2>' + steps[i].t + '</h2><p>' + steps[i].d + '</p>' +
          '<div class="btn-row"><button type="button" class="btn tour-next">' + (i === steps.length - 1 ? 'आगे बढ़ो' : 'आगे') + '</button></div></div>';
        ov.querySelector('.tour-skip').addEventListener('click', close);
        ov.querySelector('.tour-next').addEventListener('click', function () { i++; render(); });
      } else {
        /* Onboarding: 3 sawal, har vikalp samay ke saath, skip ho sakta hai */
        ov.innerHTML = '<div class="tour-card"><button type="button" class="tour-skip">Skip</button>' +
          '<h2>तुम्हारा रोज़ का plan</h2>' +
          '<p><b>रोज़ कितना time दे पाओगे?</b></p><div class="tour-opts" data-q="minutes">' +
          [15, 30, 45, 60].map(function (m) { return '<button type="button" class="tour-opt" data-v="' + m + '">' + m + ' minute रोज़</button>'; }).join('') + '</div>' +
          '<p><b>तैयारी कहाँ तक पहुँची है?</b></p><div class="tour-opts" data-q="level">' +
          [['shuruaat', 'अभी शुरुआत है'], ['kuch', 'कुछ topics हो गए हैं'], ['zyada', 'ज़्यादातर syllabus हो गया है'], ['revision', 'दोहराव और mock चल रहे हैं']]
            .map(function (o) { return '<button type="button" class="tour-opt" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          '<p><b>सबसे बड़ी दिक्कत क्या है?</b></p><div class="tour-opts" data-q="dikkkat">' +
          [['revision', 'पढ़ा हुआ याद नहीं रहता'], ['target', 'रोज़ का target तय नहीं होता'], ['galti', 'वही गलती बार-बार होती है'], ['time', 'time कम मिलता है']]
            .map(function (o) { return '<button type="button" class="tour-opt" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          '<div class="btn-row"><button type="button" class="btn tour-done">plan तैयार करो</button></div></div>';
        ov.querySelector('.tour-skip').addEventListener('click', close);
        var ans = {};
        ov.querySelectorAll('.tour-opts').forEach(function (group) {
          group.querySelectorAll('.tour-opt').forEach(function (b) {
            b.addEventListener('click', function () {
              group.querySelectorAll('.tour-opt').forEach(function (x) { x.classList.remove('sel'); });
              b.classList.add('sel');
              ans[group.getAttribute('data-q')] = b.getAttribute('data-v');
            });
          });
        });
        ov.querySelector('.tour-done').addEventListener('click', function () {
          if (ans.minutes) ans.minutes = +ans.minutes;
          write('pyqghar_onboard_v1', ans);
          close();
          var target = document.getElementById('bharti-chuno');
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }
    render();
  }
})();
