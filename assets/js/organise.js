/* v245 organise (Vishal sudhar 27 Dec): swagat tour + roz-plan onboarding
   HATA diya — kuch samjhana nahi, seedha kaam. Homepage Saarthi-dhang:
   resume sabse upar (home.js, ek hi jagah), phir aaj ka kaam ek card,
   phir saaf dibbe. Har kaam ek ghar. Student data achhoota, koi naya
   key nahi likhta; purane tour/onboard key phone par rahe to bhi
   istemal nahi hote, data mitaya nahi gaya. */
(function () {
  'use strict';
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }

  var exam = read('ssca_my_exam_v1', null);
  var isNew = !exam;
  document.body.classList.add(isNew ? 'home-new' : 'home-returning');

  /* --- Aaj ka kaam: ek card, resume + mission + galti ek jagah --- */
  var aaj = document.getElementById('aaj-kaam');
  if (aaj) {
    /* home.js pehle chalta hai (defer kram): resume card asal me bana
       hai tabhi aaj-card chhupega, warna aaj ka kaam dikhega. */
    var resumeEl = document.getElementById('resume-card');
    var resumeIds = (resumeEl && resumeEl.innerHTML.trim()) ? [1] : [];
    var html = '<h2 class="sec home-sec">आज का काम</h2><section class="panel aaj-card">';
    if (resumeIds.length) {
      /* Resume upar home.js ke card me hai — yahan dohra nahi. */
      aaj.innerHTML = '';
    } else if (exam) {
      html += '<p><b>आज सिर्फ़ इतना:</b> अपनी भर्ती का एक test, फिर गलती देखकर दोहराव।</p>' +
        '<div class="btn-row"><a class="btn" href="vacancy.html?exam=' + encodeURIComponent(exam) + '">आज का test शुरू करो</a>' +
        '<a class="btn ghost" href="progress.html#notebook">मेरी गलती देखो</a></div>';
    } else {
      html += '<p><b>पहला कदम सिर्फ़ एक है:</b> अपनी भर्ती चुनो, फिर पहला test दो। गलती अपने आप जमा होगी और वही तुम्हारी सबसे बड़ी तैयारी बनेगी।</p>' +
        '<div class="btn-row"><a class="btn" href="#bharti-chuno">अपनी भर्ती चुनो</a>' +
        '<a class="btn ghost" href="#demo-pyq">पहले एक असली सवाल देखो</a></div>';
    }
    if (!resumeIds.length) {
      html += '<p class="sub" style="margin:10px 0 0"><a href="#byora" id="aaj-byora-link">आज की पढ़ाई का पूरा ब्योरा — mission, streak, score, report ↓</a></p></section>';
      aaj.innerHTML = html;
    }
  }
  /* Byora band khand: #byora ya uske andar ke purane anchor
     (#part-aaj, #personal-report aadi) par aane se khand khul jaaye,
     taaki purane link/feature kabhi band darwaze par na atke. */
  var byora = document.getElementById('byora');
  function openByora() {
    if (!byora || !location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t && (t === byora || byora.contains(t))) { byora.open = true; }
  }
  window.addEventListener('hashchange', openByora);
  openByora();
  var byoraLink = document.getElementById('aaj-byora-link');
  if (byoraLink && byora) byoraLink.addEventListener('click', function () { byora.open = true; });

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

  /* Calendar: CET 16 Jan 2027 tak bache din (asal taarikh, andaaz nahi) */
  var cal = document.getElementById('cal-days');
  if (cal) {
    var din = Math.ceil((new Date(2027, 0, 16) - new Date()) / 86400000);
    cal.textContent = din > 0 ? ('परीक्षा में ' + din + ' दिन बचे हैं।') : 'परीक्षा का समय आ गया है।';
  }
})();
