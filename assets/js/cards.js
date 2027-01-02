/* Test card renderer shared by home/tests/progress */
(function () {
  'use strict';
  var EXAM_LABEL = { chaturth: 'चतुर्थ श्रेणी कर्मचारी', cetgrad: 'CET स्नातक स्तर', cetsr: 'CET वरिष्ठ माध्यमिक (12वीं)', ldc: 'LDC / कनिष्ठ सहायक', si: 'पुलिस SI', pashu: 'पशु परिचर', reet: 'REET / तृतीय श्रेणी अध्यापक', ras: 'RAS प्रारम्भिक', grade2: 'वरिष्ठ अध्यापक / 2nd Grade', lab: 'प्रयोगशाला सहायक', jail: 'जेल प्रहरी', lecturer: 'स्कूल व्याख्याता / 1st Grade', vanrakshak: 'वन रक्षक', vanpal: 'वनपाल', agri: 'कृषि पर्यवेक्षक', mahila: 'महिला पर्यवेक्षक', jracct: 'कनिष्ठ लेखाकार', eoro: 'EO / RO (नगर निकाय)', suchna: 'सूचना सहायक', anudeshak: 'कंप्यूटर अनुदेशक', police: 'पुलिस कांस्टेबल', patwar: 'पटवार', vdo: 'VDO (ग्राम विकास अधिकारी)', both: 'सूचना सहायक + अनुदेशक', gk: 'GK Special (सभी भर्तियाँ)', supplementary: 'पूरक — syllabus से बाहर', library: 'PYQ Library (RSSB + RPSC)' };
  var TYPE_LABEL = { topic: 'topic test', mock: 'full mock', pyq: 'PYQ test', coach: 'चयन कोच' };

  window.testCard = function (t, examCtx) {
    var best = window.Store.bestFor(t.id);
    var attempts = window.Store.attemptsFor(t.id).length;
    var neg = t.negative > 0 ? '−' + (Math.round(t.negative * 100) / 100) + ' / गलत' : 'नेगेटिव नहीं';
    var qn = window.testQCount ? window.testQCount(t) : (t.qids || []).length;
    /* Asal unique + naye prashn ginati (mock par khaas taur par).
       Meta page par unseen pakka na ho to woh hissa dikhaya hi nahi
       jaata — andaz ki ginati card par kabhi nahi. */
    var uu = window.testUniqueUnseen ? window.testUniqueUnseen(t) : null;
    var uuHtml = '';
    if (uu && (t.type === 'mock' || uu.unique !== uu.total)) {
      uuHtml = '<div class="meta"><span>Unique प्रश्न <b>' + uu.unique + '</b>' +
        (uu.unique !== uu.total ? ' (कुल ' + uu.total + ' में)' : '') + '</span>' +
        (uu.unseen != null
          ? '<span>नए <b>' + uu.unseen + '</b></span><span>पहले देखे <b>' + uu.seen + '</b></span>'
          : '') + '</div>';
    }
    /* Chhota pool imaandari (2026-12-22 audit): DBMS/OS jaise vishay me
       topic test me kam prashn hain kyunki baaki asal PYQ paper/mock me
       hain aur dohraav max-2 niyam hai — card par saaf likho, bada
       coverage ka jhootha bharosa nahi. Ginati BANK_INDEX se. */
    var poolHtml = '';
    /* poolTotal sirf unhi chhote-pool topic test par hai jahan vishay ka
       ek hi topic test hai (data/tests.js) — aakhri partial test par
       galat label na lage isliye BANK_INDEX fallback nahi. */
    var poolTotal = t.poolTotal;
    if (t.type === 'topic' && qn < 10 && poolTotal && qn < poolTotal) {
      poolHtml = '<div class="meta"><span>छोटा पूल: इस विषय के कुल <b>' + poolTotal +
        '</b> असली प्रश्नों में से topic test में <b>' + qn + '</b> — बाकी PYQ पेपर/mock में हैं (दोहराव अधिकतम 2 बार का नियम)</span></div>';
    }
    /* Adhoora paper badge (v299): mul paper se kam prashn hon to card par
       saaf '144/150 prashn' — paperTotal data/tests.js se, ginati qn asal. */
    var paperHtml = (t.type === 'pyq' && t.paperTotal && qn < t.paperTotal)
      ? '<div class="meta"><span>मूल पेपर के <b>' + qn + '/' + t.paperTotal +
        ' प्रश्न</b> — बाकी figure/हटाए गए/CA प्रश्न छोड़े गए हैं</span></div>' : '';
    return '<article class="tcard">' +
      '<div class="tags"><span class="tag ' + t.type + '">' + (TYPE_LABEL[t.type] || t.type || '') + '</span>' +
      '<span class="tag plain">' + (window.Focus && window.Focus.isFree(t.id) ? 'FREE — बिना login' : 'FREE — free login से') + '</span>' +
      '<span class="tag plain">' + ((t.subject === 'current' && examCtx && EXAM_LABEL[examCtx]) ? EXAM_LABEL[examCtx] : (t.subject === 'current' ? 'सभी भर्तियाँ' : (EXAM_LABEL[t.exam] || t.exam || ''))) + (t.subject ? ' • ' + window.esc(window.subjectLabel(t.subject)) : '') + '</span>' +
      '</div>' +
      '<h3>' + window.esc(t.title) + '</h3>' +
      '<div class="meta"><span><b>' + qn + '</b> प्रश्न</span>' +
      '<span><b>' + ((t.marks > 0 && !(t.perQ > 0 && t.marks < t.perQ * qn - Math.max(0.51, t.perQ * qn * 0.01))) ? t.marks : Math.round((t.perQ || 1) * qn * 100) / 100) + '</b> अंक</span>' +
      '<span><b>' + t.minutes + '</b> मिनट</span>' +
      '<span>' + neg + '</span></div>' + paperHtml + poolHtml + uuHtml +
      (best ? '<div class="best">सर्वश्रेष्ठ स्कोर: ' + window.esc(best.score) + '/' + window.esc(best.maxScore) + ' (' + window.esc(best.percent) + '%) • ' + attempts + ' प्रयास</div>' : '') +
      '<div class="spacer"></div>' +
      (window.Focus && !window.Focus.canStart(t.id)
        ? '<a class="btn" href="' + window.Focus.loginUrl('test.html?id=' + t.id) + '"> Free login से खोलो</a>'
        : '<a class="btn" href="test.html?id=' + encodeURIComponent(t.id) + '">' +
          (attempts ? 'फिर से test दें' : 'test शुरू करें') + '</a>') + '</article>';
  };
  window.EXAM_LABEL = EXAM_LABEL;
  window.TYPE_LABEL = TYPE_LABEL;
})();
