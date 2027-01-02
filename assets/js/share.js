/* v163 Share — WhatsApp / Telegram / Copy / Native. Koi student data nahi:
   sirf page ka saaf URL (test id param rakha, baaki query hataya).
   Bharti share static bharti/<slug>.html par jaata hai — WhatsApp crawler
   JS nahi padhta, vacancy.html?exam= par har bharti ka preview ek jaisa
   (generic) aata tha; static page par usi bharti ka title/photo aata hai. */
(function () {
  'use strict';
  function cleanUrl() {
    var u = new URL(location.href);
    var page = u.pathname.split('/').pop() || 'index.html';
    var exam = u.searchParams.get('exam');
    if (page === 'vacancy.html' && exam && /^[a-z0-9]+$/.test(exam) &&
        window.VACANCIES && window.VACANCIES[exam]) {
      u.pathname = u.pathname.replace(/vacancy\.html$/, 'bharti/' + exam + '.html');
      u.search = ''; u.hash = '';
      return u.toString();
    }
    var keep = {};
    ['exam', 'id'].forEach(function (k) { if (u.searchParams.get(k)) keep[k] = u.searchParams.get(k); });
    u.search = ''; u.hash = '';
    Object.keys(keep).forEach(function (k) { u.searchParams.set(k, keep[k]); });
    return u.toString();
  }
  function shareText() {
    var page = location.pathname.split('/').pop() || 'index.html';
    var exam = new URLSearchParams(location.search).get('exam');
    var label = (exam && window.VACANCIES && window.VACANCIES[exam]) ? window.VACANCIES[exam].label : null;
    if (page === 'vacancy.html' && label)
      return ' ' + label + ' की FREE तैयारी — syllabus, topic test, full mock और असली PYQ पेपर एक ही जगह। PYQ Ghar पर बिल्कुल FREE:';
    if (page === 'test.html')
      return ' ये test करके देखो — असली PYQ प्रश्न, टाइमर और पूरा विश्लेषण के साथ। PYQ Ghar पर बिल्कुल FREE:';
    if (page === 'omr-checker.html')
      return ' CET OMR Marks Checker — 150 उत्तर भरो, key आते ही संभावित अंक यहीं जानो। बिल्कुल FREE, login नहीं:';
    return ' राजस्थान की 23 भर्तियों की FREE test series — असली PYQ पेपर, topic test, full mock और notes। बिल्कुल FREE (© Vishal Vaishnav • Telegram: t.me/Pyqghar):';
  }
  window.shareResultText = function (score, total, testTitle) {
    /* Result share ke liye hook — sirf student ke dabane par, score usi ka bheja hua. */
    return ' मैंने "' + testTitle + '" में ' + score + '/' + total + ' अंक बनाए! तुम भी करके देखो — PYQ Ghar पर बिल्कुल FREE:';
  };
  function build() {
    if (document.getElementById('share-bar')) return;
    var url = cleanUrl(), text = shareText();
    var wa = 'https://wa.me/?text=' + encodeURIComponent(text + '\n' + url);
    var tg = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
    var bar = document.createElement('section');
    bar.id = 'share-bar'; bar.className = 'wrap'; bar.setAttribute('aria-label', 'दोस्तों को भेजो');
    bar.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:14px 0">' +
      '<a class="btn small telegram" target="_blank" rel="noopener noreferrer" href="https://t.me/Pyqghar"><svg class="tg-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.2 11.8c-1-.3-1-1 .2-1.4l17.3-6.7c.8-.3 1.5.2 1.2.9z"/></svg> Channel Join करो</a>' +
      '<span style="font-weight:700"> दोस्तों को भेजो — FREE है:</span>' +
      '<a class="btn small" style="background:#25d366;color:#fff" target="_blank" rel="noopener noreferrer" href="' + wa + '">WhatsApp</a>' +
      '<a class="btn small" style="background:#229ed9;color:#fff" target="_blank" rel="noopener noreferrer" href="' + tg + '">Telegram पर भेजो</a>' +
      '<button type="button" class="btn ghost small" id="share-copy"> Link Copy</button>' +
      (navigator.share ? '<button type="button" class="btn ghost small" id="share-native">और Apps…</button>' : '') +
      '</div>';
    var footer = document.getElementById('site-footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(bar, footer);
    else document.body.appendChild(bar);
    var copy = document.getElementById('share-copy');
    if (copy) copy.addEventListener('click', function () {
      var done = function () { copy.textContent = ' Copy हो गया'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + '\n' + url).then(done, function(){copy.textContent=' Copy नहीं हुआ — link ऊपर से copy करो';});
      else copy.textContent=' Copy नहीं हुआ — link ऊपर से copy करो';
    });
    var nat = document.getElementById('share-native');
    if (nat) nat.addEventListener('click', function () {
      navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
