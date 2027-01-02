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

  /* --- v300 Phase-3: pehli screen par bharti chunav (guest prompt).
     Chunav ssca_my_exam_v1 me save + coach profile sync, phir usi
     bharti ka hub. Pehle ye chunav 4 box ke neeche daba tha. --- */
  var gb = document.getElementById('guest-bharti');
  if (gb && window.VACANCY_ORDER && window.VACANCIES) {
    var escGb = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var chosen = (exam && window.VACANCIES[exam]) ? exam : '';
    gb.innerHTML =
      (chosen
        ? '<p class="fs-chosen">तुम्हारी भर्ती: ' + escGb(window.VACANCIES[chosen].label) + '</p>'
        : '<label for="guest-bharti-sel">पहले अपनी भर्ती चुनो — उसी के test और रोज़ का plan सबसे ऊपर मिलेगा।</label>') +
      '<select id="guest-bharti-sel" aria-label="अपनी भर्ती चुनो">' +
      '<option value="">— भर्ती चुनो (23) —</option>' +
      window.VACANCY_ORDER.map(function (k) {
        return '<option value="' + k + '"' + (k === chosen ? ' selected' : '') + '>' +
          escGb(window.VACANCIES[k].label) + '</option>';
      }).join('') + '</select>' +
      '<button type="button" class="btn" id="guest-bharti-go">' +
      (chosen ? 'मेरी भर्ती के test शुरू करो' : 'चुनो और test शुरू करो') + '</button>';
    document.getElementById('guest-bharti-go').addEventListener('click', function () {
      var sel = document.getElementById('guest-bharti-sel');
      var v = sel.value;
      if (!v || !window.VACANCIES[v]) { sel.focus(); return; }
      try {
        localStorage.setItem('ssca_my_exam_v1', JSON.stringify(v));
        var prof = read('ssca_coach_profile_v1', null) || {};
        prof.track = v;
        if (!prof.hours) prof.hours = 4;
        if (!prof.startDate) {
          var d = new Date();
          prof.startDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
            '-' + String(d.getDate()).padStart(2, '0');
        }
        localStorage.setItem('ssca_coach_profile_v1', JSON.stringify(prof));
      } catch (e) {}
      location.href = 'vacancy.html?exam=' + encodeURIComponent(v);
    });
  }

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
  /* v392 P1 hash-open: band khand (byora, bharti-box, calendar/strategy,
     galti, tulna) ke andar ke purane anchor (#part-aaj, #calendar,
     #strategy, #bharti-chuno, #premium-card aadi) par aane se woh khand
     khul jaaye, taaki purane link/feature kabhi band darwaze par na atke.
     #bharti-chuno summary ke andar hai — uska details bhi ancestor hai. */
  function openDetailsFor(t) {
    if (!t) return;
    if (t.tagName === 'DETAILS') t.open = true;
    var p = t.parentElement;
    while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
  }
  function hashTarget() {
    if (!location.hash || location.hash.length < 2) return null;
    var id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    return document.getElementById(id);
  }
  function openHashDetails() {
    var t = hashTarget();
    if (!t) return;
    openDetailsFor(t);
    /* Band khand ke andar ka anchor browser khud sahi jagah nahi le
       jaata; khulne ke baad wahi jagah dikhao. */
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () { t.scrollIntoView(); });
    }
  }
  window.addEventListener('hashchange', openHashDetails);
  openHashDetails();
  /* Same-page click: hash pehle se wahi ho to hashchange nahi chalta,
     isliye click par bhi khand kholo (aaj-byora, calendar, bharti aadi). */
  document.addEventListener('click', function (e) {
    var a = (e.target && e.target.closest) ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (err) {}
    openDetailsFor(document.getElementById(id));
  });

  /* --- Demo asal PYQ (v247, Vishal POV): har bar ALAG sawal.
     Pool ke 20 sawal bank ke asal PYQ hain, vyakhya + har galat
     vikalp ki wajah bank se hi li hai, kuch banaya nahi. Pichla
     sawal phone me yaad rakhta hai, wahi dobara nahi aata;
     "ek aur sawal" dabane par bhi naya sawal milta hai. --- */
  var DEMO_POOL = [{"id":"cet2024grad2-a17-q006","tag":"PYQ · CET स्नातक · 2024","q":"‘कलेजा बाँसों उछलना’, मुहावरे के अर्थ का सबसे उचित विकल्प चुनिए –","o":["आश्चर्य करना","संज्ञा शून्य होना","बहुत प्रसन्न होना","श्रेष्ठ समझना"],"a":2,"e":"‘कलेजा बाँसों उछलना’ मुहावरे का अर्थ बहुत प्रसन्न होना है, जैसे खुशी से मन उछल पड़े। आश्चर्य करना के लिए ‘दाँतों तले उँगली दबाना’ जैसा भाव आता है, संज्ञा शून्य होना अर्थात होश खोना ‘होश उड़ना’ से जुड़ता है, और श्रेष्ठ समझना इस मुहावरे का भाव नहीं है। मुहावरे में शब्दों का सीधा अर्थ नहीं, प्रचलित लाक्षणिक अर्थ लेना चाहिए, इसलिए बहुत प्रसन्न होना ही सही है।","w":["आश्चर्य करना इस मुहावरे का भाव नहीं — उसके लिए ‘दाँतों तले उँगली दबाना’ जैसा भाव आता है।","संज्ञा शून्य होना अर्थात् होश खोना ‘होश उड़ना’ से जुड़ता है, कलेजा उछलने से नहीं।",null,"श्रेष्ठ समझना भी इस मुहावरे का भाव नहीं है — लाक्षणिक अर्थ बहुत प्रसन्न होना है।"]},{"id":"cet2022-131c-q135","tag":"PYQ · CET स्नातक · 2022","q":"किस विकल्प के सभी शब्द ‘अर्जुन’ के पर्यायवाची हैं ?","o":["धनंजय, पार्थ, कौन्तेय","माधव, केशव, पीताम्बर","अर्णव, उदधि, नदीश","रजनी, यामिनी, निशि"],"a":0,"e":"धनंजय, पार्थ, कौन्तेय — तीनों अर्जुन के पर्याय हैं: धनंजय धन जीतने वाला, पार्थ पृथा-पुत्र, कौन्तेय कुंती-पुत्र। माधव, केशव, पीताम्बर कृष्ण के नाम हैं; अर्णव, उदधि, नदीश समुद्र के; रजनी, यामिनी, निशि रात के पर्याय हैं। हर विकल्प सही पर्याय-समूह है, पर प्रश्न अर्जुन का है — यही बारीकी है। Trick: पूछा गया शब्द रेखांकित करो, वरना सही समूह देखकर गलत विकल्प चुन लिया जाता है।","w":[null,"माधव, केशव, पीताम्बर कृष्ण के नाम हैं, अर्जुन के पर्याय नहीं।","अर्णव, उदधि, नदीश समुद्र के पर्याय हैं — समूह सही है, पर अर्जुन का नहीं।","रजनी, यामिनी, निशि रात के पर्याय हैं, अर्जुन से इनका संबंध नहीं।"]},{"id":"cet2024-grad-a15-q053","tag":"PYQ · CET स्नातक · 2024","q":"'अगम' का सबसे उपयुक्त विलोम शब्द चुनिए:","o":["अल्प","विग्रह","लभ्य","सुगम"],"a":3,"e":"अगम का अर्थ है जहाँ पहुँचना या जाना कठिन हो, इसलिए इसका सबसे उपयुक्त विलोम सुगम है, अर्थात जहाँ आसानी से पहुँचा जा सके। अल्प का अर्थ थोड़ा है, उसका विलोम अधिक होता है। विग्रह का अर्थ अलग करना या लड़ाई है, यह पहुँच से जुड़ा शब्द नहीं। लभ्य का अर्थ प्राप्त करने योग्य है, विलोम अलभ्य होगा। 'अ' उपसर्ग निषेध और 'सु' आसानी दिखाता है।","w":["अल्प का अर्थ थोड़ा है, उसका विलोम अधिक होता है — अगम का नहीं।","विग्रह का अर्थ अलग करना या लड़ाई है, पहुँच से जुड़ा शब्द नहीं।","लभ्य का अर्थ प्राप्त करने योग्य है, उसका विलोम अलभ्य होगा — अगम का सुगम।",null]},{"id":"pol2018-15jul-s2-034","tag":"PYQ · पुलिस कांस्टेबल · 2018","q":"पौधों में फ्लोएम का कार्य क्या होता है?","o":["पत्तियों से पौधे के अन्य भागों में भोजन का परिवहन","पत्तियों से अन्य भागों में पानी का परिवहन","पत्तियों से अन्य भागों में रोशनी का परिवहन","पत्तियों से अन्य भागों में सोडियम का परिवहन"],"a":0,"e":"फ्लोएम भोजन का परिवहन करता है। जाइलम जल और खनिज ऊपर ले जाता है — भोजन परिवहन फ्लोएम का कार्य है, जाइलम का नहीं ।","w":[null,"पानी का परिवहन जाइलम करता है, फ्लोएम का काम भोजन ले जाना है।","रोशनी का परिवहन फ्लोएम नहीं करता — फ्लोएम पत्तियों से भोजन अन्य भागों में पहुँचाता है।","सोडियम जैसे खनिज जाइलम से ऊपर जाते हैं; फ्लोएम भोजन का परिवहन करता है।"]},{"id":"agri23-77-q007","tag":"PYQ · कृषि पर्यवेक्षक · 2023","q":"टीकाकरण द्वारा कौन से रोग की रोक-थाम की जा सकती है?","o":["दुग्ध ज्वर","ब्लैक क्वार्टर","मास्टिटिस","ब्लोट (सूजन)"],"a":1,"e":"ब्लैक क्वार्टर (लंगड़ी रोग) जीवाणुजनित रोग है और टीके से इसकी रोकथाम होती है। दुग्ध ज्वर कैल्शियम की कमी से होता है; मास्टिटिस और ब्लोट के लिए नियमित टीका नहीं है।","w":["दुग्ध ज्वर पोषण/कैल्शियम संबंधी विकार है, टीके से नहीं रुकता।",null,"मास्टिटिस (थनैला) के लिए नियमित टीका नहीं है।","ब्लोट (अफारा) गैस भरने की समस्या है, टीके से नहीं रुकता।"]},{"id":"pol2020-8s2-124","tag":"PYQ · पुलिस कांस्टेबल · 2020","q":"पैरालम्पिक स्वर्ण पदक विजेता देवेंद्र झाझरिया का संबंध किस खेल से है?","o":["एथलेटिक्स","भाला फेंक","बैडमिंटन","निशानेबाज़ी"],"a":1,"e":"देवेंद्र झाझरिया पैरालम्पिक स्वर्ण पदक विजेता भाला फेंक (javelin throw) खिलाड़ी हैं। भाला फेंक एथलेटिक्स का ही एक क्षेत्र-खेल है, परंतु प्रश्न में विशिष्ट खेल पूछा गया है, इसलिए सामान्य विकल्प 'एथलेटिक्स' के स्थान पर 'भाला फेंक' सही है; बैडमिंटन व निशानेबाज़ी उनसे संबंधित नहीं हैं।","w":["एथलेटिक्स सामान्य वर्ग है; झाझरिया का विशिष्ट खेल भाला फेंक है, इसलिए यही सटीक उत्तर है।",null,"बैडमिंटन से झाझरिया का संबंध नहीं है।","निशानेबाज़ी से भी उनका संबंध नहीं है।"]},{"id":"schl2025-q001","tag":"PYQ · स्कूल व्याख्याता · 2025","q":"जालौर के विरुद्ध अंतिम अभियान में अलाउद्दीन खलजी की सेना का नेतृत्व किस सेनानायक ने किया?","o":["कमालुद्दीन गुर्ग","मलिक नाइब","मलिक काफूर","शम्स खाँ"],"a":0,"e":"1311 ई. में अलाउद्दीन ने कमालुद्दीन गुर्ग के नेतृत्व में बड़ी सेना भेजी, जिसने जालौर जीत लिया; कान्हड़देव चौहान और वीरमदेव मारे गए। मलिक काफूर दक्षिण अभियानों का सेनापति था।","w":[null,"मलिक नाइब नहीं — 1311 ई. में जालौर जीतने वाली सेना कमालुद्दीन गुर्ग के नेतृत्व में भेजी गई थी।","मलिक काफूर नहीं — वे दक्षिण अभियानों के सेनापति थे; जालौर सेना का नेतृत्व कमालुद्दीन गुर्ग ने किया।","शम्स खाँ नहीं — अलाउद्दीन ने जालौर के लिए कमालुद्दीन गुर्ग के नेतृत्व में बड़ी सेना भेजी थी।"]},{"id":"vdo2025-042","tag":"PYQ · VDO · 2025","q":"किसी वस्तु का विक्रय मूल्य उसके क्रय मूल्य का 5/4 गुना है। लाभ प्रतिशत क्या है?","o":["25%","24%","50%","30%"],"a":0,"e":"लाभ क्रय मूल्य का 1/4 भाग है, अर्थात 25%। Trick: 5/4−1=1/4। लाभ% हमेशा क्रय मूल्य पर निकाला जाता है — लाभ% = (विक्रय−क्रय)/क्रय × 100। क्रय ₹100 मानने पर विक्रय ₹125, लाभ ₹25 अर्थात 25%।","w":[null,"24% नहीं बनता — लाभ क्रय का 1/4 भाग है, अर्थात् ठीक 25%।","50% तब होता जब विक्रय मूल्य क्रय का डेढ़ गुना होता; यहाँ 5/4 गुना है।","30% भी नहीं — क्रय ₹100 मानो तो विक्रय ₹125, लाभ ₹25 अर्थात् 25%।"]},{"id":"fg2022-130d-q003","tag":"PYQ · वन रक्षक · 2022","q":"कृष्ण और बलराम की आयु का अनुपात 3:4 है। चार साल पहले, यह अनुपात 5:7 था। कृष्ण और बलराम की वर्तमान आयु ज्ञात कीजिए?","o":["15 वर्ष, 20 वर्ष","24 वर्ष, 32 वर्ष","16 वर्ष, 20 वर्ष","32 वर्ष, 24 वर्ष"],"a":1,"e":"Trick: आयु 3x,4x; (3x−4)/(4x−4)=5/7 ⇒ x=8; आयु 24 व 32 वर्ष। आयु-अनुपात में वर्तमान आयु 3x, 4x मानकर 'वर्ष पहले' की शर्त समीकरण बनाती है; x निकलते ही दोनों आयु मिल जाती हैं।","w":["15,20 अनुपात 3:4 नहीं — हल x=8 से आयु 24 व 32 है।",null,"16,20 अनुपात गलत — सही आयु 24 व 32 वर्ष है।","32,24 क्रम उल्टा है — कृष्ण 24, बलराम 32 वर्ष।"]},{"id":"pol2020-7s1-080","tag":"PYQ · पुलिस कांस्टेबल · 2020","q":"'मानव तस्करी (रोकथाम, सुरक्षा व पुनर्वास) बिल' के तहत नोडल अधिकारी की नियुक्ति राज्य सरकार किस स्तर पर करती है?","o":["जिला स्तर","राष्ट्रीय स्तर","राज्य स्तर","केंद्रीय स्तर"],"a":2,"e":"सही उत्तर राज्य स्तर है — बिल में राज्य स्तर पर नोडल कार्यालय/अधिकारी का प्रावधान है; जिला स्तर पर anti-trafficking police अधिकारी/इकाइयाँ होती हैं और जिला पुलिस नोडल अधिकारी राज्य नोडल को रिपोर्ट करता है, इसलिए 'जिला स्तर' जाल है।","w":["जिला स्तर जाल है — वहाँ anti-trafficking इकाइयाँ होती हैं, नोडल अधिकारी राज्य स्तर पर होता है।","राष्ट्रीय स्तर पर नोडल का प्रावधान बिल में नहीं है — व्यवस्था राज्य स्तर की है।",null,"केंद्रीय स्तर भी नहीं — जिला पुलिस नोडल अधिकारी राज्य नोडल को रिपोर्ट करता है।"]},{"id":"cet2024grad2-a17-q140","tag":"PYQ · CET स्नातक · 2024","q":"संविधान के किस अनुच्छेद से हिंदी भाषा के विकास एवं प्रचार-प्रसार के लिए आवश्यक निर्देश प्राप्त होता है ?","o":["अनुच्छेद 243","अनुच्छेद 351","अनुच्छेद 281","अनुच्छेद 363"],"a":1,"e":"अनुच्छेद 351 संघ को हिंदी के प्रसार-विकास का निर्देश देता है, ताकि वह सामासिक संस्कृति की अभिव्यक्ति का माध्यम बने — यह भाग XVII (राजभाषा) का अंतिम अनुच्छेद है। अनुच्छेद 243 पंचायतों से, 281 वित्त आयोग की सिफ़ारिशों से और 363 संधियों पर न्यायालय-रोक से संबंधित है। Trick: 343 हिंदी राजभाषा, 351 हिंदी-विकास निर्देश — जोड़ी साथ याद करो।","w":["अनुच्छेद 243 पंचायतों से संबंधित है, हिंदी-विकास से नहीं।",null,"अनुच्छेद 281 वित्त आयोग की सिफ़ारिशों से जुड़ा है — हिंदी निर्देश 351 में है।","अनुच्छेद 363 संधियों पर न्यायालय-रोक से संबंधित है, राजभाषा से नहीं।"]},{"id":"pol2018-14jul-s2-022","tag":"PYQ · पुलिस कांस्टेबल · 2018","q":"किसी विशिष्ट कोड में CUP को FXS लिखा जाता है। उसी कोड में TEA को क्या लिखा जाएगा?","o":["WHO","HOM","TND","WHD"],"a":3,"e":"प्रत्येक अक्षर +3 होता है: T→W, E→H, A→D = WHD। Trick: C→F अर्थात +3 का नियम है; TEA पर +3 लगाने से WHD बनता है, Z के बाद A से चक्र चलता है।","w":["WHO में पहले दो अक्षर W, H ठीक हैं, पर अंतिम O गलत है — A+3=D होगा।","HOM का पहला अक्षर ही गलत है — T+3=W, H से शुरुआत नहीं होगी।","TND में T अपरिवर्तित रह गया है — हर अक्षर पर +3 लगना था।",null]},{"id":"si2021-p1-q056","tag":"PYQ · पुलिस SI · 2021","q":"किस विकल्प में सभी शब्द अशुद्ध हैं?","o":["भवनिष्ठ, ध्यातव्य","भवन्निष्ठ, धातव्य","धातव्य, भवनिष्ठ","ध्यातव्य, भवन्निष्ठ"],"a":2,"e":"धातव्य और भवनिष्ठ दोनों अशुद्ध रूप हैं — शुद्ध रूप ध्यातव्य और भवन्निष्ठ हैं। इसलिए जिस विकल्प में ये दोनों अशुद्ध रूप एक साथ हैं, वही 'सभी शब्द अशुद्ध' वाला विकल्प है; शेष विकल्पों में कम से कम एक शुद्ध रूप है।","w":["इस विकल्प में ध्यातव्य शुद्ध शब्द है, इसलिए सभी शब्द अशुद्ध नहीं हैं।","यहाँ भवन्निष्ठ शुद्ध रूप है — अशुद्ध युग्म धातव्य-भवनिष्ठ है, यह नहीं।",null,"ध्यातव्य और भवन्निष्ठ दोनों शुद्ध रूप हैं, इसलिए यह 'सभी अशुद्ध' वाला विकल्प नहीं।"]},{"id":"pol2020-7s1-022","tag":"PYQ · पुलिस कांस्टेबल · 2020","q":"किसे राजस्थान का 'मरूगंगा' के नाम से जाना जाता है?","o":["बाणगंगा","इंदिरा गांधी नहर","गंगनहर","माही"],"a":1,"e":"इंदिरा गांधी नहर को मरूगंगा कहते हैं। इंदिरा गांधी नहर पंजाब के हरिके से सतलज-व्यास संगम से निकलती है और पश्चिमी राजस्थान की जीवनरेखा है ।","w":["बाणगंगा एक अलग नदी है — ‘मरूगंगा’ इंदिरा गांधी नहर को कहते हैं।",null,"गंगनहर दूसरी नहर है; मरूगंगा नाम इंदिरा गांधी नहर का है।","माही नदी है, नहर नहीं — पश्चिमी राजस्थान की जीवनरेखा इंदिरा गांधी नहर ही मरूगंगा है।"]},{"id":"fg2022-130d-q093","tag":"PYQ · वन रक्षक · 2022","q":"राजस्थान में कौनसा ऊर्जा का परम्परागत स्त्रोत नहीं है?","o":["परमाणु ऊर्जा","सौर ऊर्जा","जल विद्युत ऊर्जा","तापीय ऊर्जा"],"a":1,"e":"सौर ऊर्जा गैर-परम्परागत (नवीकरणीय) ऊर्जा स्रोत है। परमाणु ऊर्जा, जल विद्युत ऊर्जा और तापीय ऊर्जा परम्परागत स्रोतों में गिने जाते हैं, इसलिए 'परम्परागत स्रोत नहीं है' का उत्तर सौर ऊर्जा है।","w":["परमाणु ऊर्जा परम्परागत स्रोतों में गिनी जाती है, इसलिए 'परम्परागत नहीं' का उत्तर नहीं।",null,"जल विद्युत ऊर्जा भी परम्परागत स्रोत है — गैर-परम्परागत सौर ऊर्जा है।","तापीय ऊर्जा भी परम्परागत है; नवीकरणीय होने से सौर ऊर्जा अलग खड़ी होती है।"]},{"id":"jracc2023-p2-q092","tag":"PYQ · कनिष्ठ लेखाकार · 2023","q":"भारतीय नियोजन (योजना) का संस्थापक (वास्तुकार) कौन था ?","o":["जवाहरलाल नेहरू","वी. के. आर. वी. राव","पी. सी. महालानोबिस","दादाभाई नौरोजी"],"a":2,"e":"पी. सी. महालानोबिस को भारतीय नियोजन का वास्तुकार कहा जाता है — उनके मॉडल ने भारी उद्योग पर बल देने वाली दूसरी पंचवर्षीय योजना (1956-61) को आकार दिया।","w":["नेहरू योजना आयोग के पहले अध्यक्ष थे, वास्तुकार नहीं कहलाते।","वी.के.आर.वी. राव राष्ट्रीय आय आकलन के लिए जाने जाते हैं।",null,"नौरोजी धन-निष्कासन सिद्धांत के लिए प्रसिद्ध हैं।"]},{"id":"pol2018-15jul-s2-063","tag":"PYQ · पुलिस कांस्टेबल · 2018","q":"1921-1922 में मेवाड़ के भीलों के आदिवासी किसान आंदोलन के महत्वपूर्ण व्यक्तित्व कौन हैं?","o":["मोतीलाल तेजावत","रावत केसरी सिंह","रावत जोधसिंह","हरलाल सिंह"],"a":0,"e":"भील आंदोलन के नेता मोतीलाल तेजावत थे। मोतीलाल तेजावत ने 1921 में मातृकुंडिया (चित्तौड़गढ़) से एकी आंदोलन शुरू किया, जिसे भोमट भील आंदोलन भी कहते हैं ।","w":[null,"रावत केसरी सिंह भील आंदोलन के नेता नहीं थे — 1921 में एकी आंदोलन मोतीलाल तेजावत ने शुरू किया।","रावत जोधसिंह भी नहीं — भोमट भील आंदोलन का नेतृत्व तेजावत के पास था।","हरलाल सिंह का नाम भी इस आंदोलन से नहीं जुड़ता; शुरुआत मातृकुंडिया (चित्तौड़गढ़) से तेजावत ने की थी।"]},{"id":"pol2020-8s2-146","tag":"PYQ · पुलिस कांस्टेबल · 2020","q":"संविधान का अनुच्छेद 87, ऐसे ____ अवसर प्रदान करता है जब राष्ट्रपति संसद के दोनों सदनों को विशेष रूप से संबोधित करता है।","o":["5","4","3","2"],"a":3,"e":"अनुच्छेद 87 के तहत राष्ट्रपति दो अवसरों पर दोनों सदनों को संबोधित करता है — आम चुनाव के बाद प्रथम सत्र और प्रत्येक वर्ष के प्रथम सत्र में।","w":["पाँच नहीं; अनुच्छेद 87 में दो अवसर हैं।","चार नहीं; दोनों सदनों को संबोधन के दो अवसर हैं।","तीन नहीं; आम चुनाव बाद व हर वर्ष के प्रथम सत्र — कुल दो।",null]},{"id":"jracc2023-p2-q103","tag":"PYQ · कनिष्ठ लेखाकार · 2023","q":"नीति आयोग ने संपूर्ण देश में नवाचार एवं उद्यमिता को बढ़ावा देने के लिए एक मिशन आरंभ किया था, उसकी पहचान करें।","o":["अटल आदर्श मिशन","अटल उद्भवन मिशन","अटल नवप्रवर्तन मिशन","अटल अंतरिक्ष मिशन"],"a":2,"e":"नीति आयोग का अटल नवप्रवर्तन मिशन (Atal Innovation Mission) देशभर में नवाचार व उद्यमिता की संस्कृति बढ़ाने के लिए शुरू किया गया; अटल टिंकरिंग लैब व इन्क्यूबेशन सेंटर इसी के अंग हैं।","w":["इस नाम का नीति आयोग मिशन नहीं है।","उद्भवन (इन्क्यूबेशन) AIM का एक कार्यक्रम है, मिशन का नाम नहीं।",null,"अंतरिक्ष से जुड़ा ऐसा नीति आयोग मिशन नहीं है।"]},{"id":"pol2022re-052","tag":"PYQ · पुलिस कांस्टेबल · 2022","q":"1857 के विद्रोह के समय कोटा प्रान्त का राजनीतिक एजेंट कौन था?","o":["मेजर बर्टन","मैक मेसन","कर्नल मोरिसन","जे.डी. हॉल"],"a":0,"e":"कोटा के राजनीतिक एजेंट मेजर बर्टन थे। 15 अक्टूबर 1857 को कोटा में लाला जयदयाल व मेहराब खाँ के नेतृत्व में विद्रोह हुआ; कोटा सबसे लंबा चला विद्रोह था ।","w":[null,"मैक मेसन कोटा के राजनीतिक एजेंट नहीं थे — 1857 में यह पद मेजर बर्टन के पास था।","कर्नल मोरिसन भी नहीं — 15 अक्टूबर 1857 को कोटा में विद्रोह बर्टन के समय हुआ।","जे.डी. हॉल भी नहीं; लाला जयदयाल व मेहराब खाँ के नेतृत्व वाला विद्रोह मेजर बर्टन के काल में हुआ।"]}];
  var demo = document.getElementById('demo-pyq');
  if (demo && DEMO_POOL.length) {
    var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var lastId = '';
    try { lastId = localStorage.getItem('pyqghar_demo_last') || ''; } catch (e) {}
    function pickDemo() {
      var opts = DEMO_POOL.filter(function (d) { return d.id !== lastId; });
      var d = opts[Math.floor(Math.random() * opts.length)];
      lastId = d.id;
      try { localStorage.setItem('pyqghar_demo_last', d.id); } catch (e) {}
      return d;
    }
    function renderDemo() {
      var d = pickDemo();
      var letters = ['A', 'B', 'C', 'D'];
      var why = d.w.map(function (w, i) {
        return (i === d.a || !w) ? '' : '<li><b>' + letters[i] + '.</b> ' + esc(w) + '</li>';
      }).join('');
      demo.innerHTML =
        '<p class="demo-tag">' + esc(d.tag) + '</p>' +
        '<h2 class="sec" style="margin-top:0">पहले एक असली सवाल — 1 minute</h2>' +
        '<p class="demo-q">' + esc(d.q) + '</p>' +
        '<div class="demo-opts">' + d.o.map(function (o, i) {
          return '<button type="button" class="demo-opt" data-right="' + (i === d.a ? '1' : '0') + '">' + letters[i] + '. ' + esc(o) + '</button>';
        }).join('') + '</div>' +
        '<div class="demo-vyakhya" hidden><p class="demo-head"></p>' +
        '<p><b>सही उत्तर: ' + letters[d.a] + '. ' + esc(d.o[d.a]) + '।</b> ' + esc(d.e) + '</p>' +
        '<p><b>बाकी विकल्प क्यों गलत हैं:</b></p><ul class="demo-why">' + why + '</ul>' +
        '<p><b>याद रखने की बात:</b> यही ढंग हर प्रश्न की व्याख्या में मिलेगा — सही क्यों, गलत क्यों।</p>' +
        '<div class="btn-row"><button type="button" class="btn ghost" id="demo-next">एक और असली सवाल</button>' +
        '<a class="btn" href="#bharti-chuno">अपनी भर्ती का test शुरू करो</a></div></div>';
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
            box.querySelector('.demo-head').textContent = right ? 'सही जवाब — बढ़िया!' : 'गलत हुआ — कोई बात नहीं, यहीं से सीख शुरू होती है।';
          }
        });
      });
      var nx = document.getElementById('demo-next');
      if (nx) nx.addEventListener('click', renderDemo);
    }
    renderDemo();
  }

  /* Calendar: CET 16 Jan 2027 tak bache din (asal taarikh, andaaz nahi) */
  var cal = document.getElementById('cal-days');
  if (cal) {
    var din = Math.ceil((new Date(2027, 0, 16) - new Date()) / 86400000);
    cal.textContent = din > 0 ? ('परीक्षा में ' + din + ' दिन बचे हैं।') : 'परीक्षा का समय आ गया है।';
  }
})();
