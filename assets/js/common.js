/* Common: subject metadata, question bank assembly, storage, header/footer */
(function () {
  'use strict';
  /* Site root (domain root ya subpath, dono par sahi) — 404 deep-URL par bhi links/SW toote nahi */
  var ROOT = './';
  try { if (document.currentScript && document.currentScript.src) ROOT = new URL('../../', document.currentScript.src).pathname; } catch (e) {}
  window.SITE_ROOT = ROOT;
  /* v408 mobile audit: WebView pehchan (Telegram/WhatsApp/Instagram/iOS in-app)
     + Save-Data/2G par bhaari idle download rokne ka ek sanket */
  window.PYQEnv = (function () {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua);
    var app = /Telegram/i.test(ua) ? 'telegram' : /WhatsApp/i.test(ua) ? 'whatsapp'
      : /Instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV|Messenger/i.test(ua) ? 'facebook' : '';
    var wv = !!app || /; wv\)/.test(ua) || (ios && /AppleWebKit/.test(ua) && /Mobile\//.test(ua) && !/Safari\//.test(ua));
    var conn = navigator.connection || {};
    return { isWebView: wv, app: app, isIOS: ios,
      saveData: conn.saveData === true || /^(slow-)?2g$/.test(conn.effectiveType || '') };
  })();
  window.SITE_VER = 'v414';

  /* v411 native dialog hatao: alert/confirm/prompt WebView/phone par
     sabse kharab dikhte the. Site ka apna Hindi dialog — ek samay ek,
     baaki kataar me. confirm/prompt Promise dete hain; bahar dabana ya
     Esc = mana (confirm false, prompt null), bilkul native jaisa. */
  window.PYQDialog = (function () {
    var queue = [], open = false;
    function show(opts) {
      return new Promise(function (resolve) { queue.push({ opts: opts, resolve: resolve }); pump(); });
    }
    function pump() {
      if (open || !queue.length) return;
      open = true;
      var job = queue.shift(), o = job.opts;
      var ov = document.createElement('div');
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(10,20,40,.55);' +
        'display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
      var card = document.createElement('div');
      card.style.cssText = 'background:var(--card,#fff);color:var(--ink,#17233b);border-radius:16px;' +
        'max-width:440px;width:100%;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.35);' +
        'font-size:16px;line-height:1.55;max-height:88vh;overflow:auto;box-sizing:border-box';
      var msg = document.createElement('div');
      msg.style.cssText = 'white-space:pre-line;margin-bottom:14px';
      msg.textContent = o.msg;
      card.appendChild(msg);
      var input = null;
      if (o.kind === 'prompt' || o.kind === 'copy') {
        input = document.createElement('textarea');
        input.value = o.value || '';
        input.rows = o.kind === 'copy' ? 4 : 3;
        if (o.kind === 'copy') input.setAttribute('readonly', '');
        input.style.cssText = 'width:100%;box-sizing:border-box;font-size:16px;padding:10px;' +
          'border:1.5px solid var(--line,#dbe4ef);border-radius:10px;margin-bottom:14px;' +
          'background:var(--bg,#f4f7fb);color:var(--ink,#17233b);font-family:inherit';
        card.appendChild(input);
      }
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap';
      var done = false;
      function finish(val) {
        if (done) return; done = true;
        document.removeEventListener('keydown', onKey, true);
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        open = false; job.resolve(val); pump();
      }
      function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); finish(o.cancelVal); } }
      function btn(label, primary, val) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.style.cssText = 'font-size:16px;font-weight:700;padding:11px 20px;border-radius:11px;cursor:pointer;' +
          (primary
            ? 'background:var(--saffron,#e8760a);color:#fff;border:2px solid var(--saffron,#e8760a)'
            : 'background:transparent;color:var(--ink,#17233b);border:2px solid var(--line,#dbe4ef)');
        b.addEventListener('click', function () { finish(typeof val === 'function' ? val() : val); });
        row.appendChild(b); return b;
      }
      var focusEl;
      if (o.kind === 'alert') { focusEl = btn('ठीक है', true, true); }
      else if (o.kind === 'confirm') {
        btn(o.noLabel || 'नहीं', false, false);
        focusEl = btn(o.yesLabel || 'हाँ, करो', true, true);
      } else if (o.kind === 'prompt') {
        btn('रद्द करो', false, null);
        focusEl = btn(o.yesLabel || 'भेजो', true, function () { return input.value; });
      } else { /* copy */
        focusEl = btn('बंद करो', true, true);
      }
      card.appendChild(row);
      ov.appendChild(card);
      ov.addEventListener('click', function (e) { if (e.target === ov) finish(o.cancelVal); });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(ov);
      if (input) { input.focus(); input.select(); } else if (focusEl) focusEl.focus();
    }
    return {
      alert: function (msg) { return show({ kind: 'alert', msg: String(msg), cancelVal: true }); },
      confirm: function (msg, opts) {
        opts = opts || {};
        return show({ kind: 'confirm', msg: String(msg), cancelVal: false, yesLabel: opts.yesLabel, noLabel: opts.noLabel });
      },
      prompt: function (msg, value, opts) {
        opts = opts || {};
        return show({ kind: 'prompt', msg: String(msg), value: value || '', cancelVal: null, yesLabel: opts.yesLabel });
      },
      copyBox: function (msg, text) { return show({ kind: 'copy', msg: String(msg), value: String(text == null ? '' : text), cancelVal: true }); }
    };
  })();

  /* v409 WebView print/download fallback: Telegram/WhatsApp/Instagram
     in-app browser (PYQEnv.isWebView) me blob download aur window.print
     aksar chup-chaap fail hote hain. PYQSave wahi kaam karta hai jo pehle
     hota tha (asal browser me kuch nahi badla), par WebView ho ya download
     fail ho jaye to neeche banner aata hai: text copy karo ya link copy
     karke Chrome/browser me kholo — wahan download/print pakka chalega.
     Student data kahin bheja nahi jaata, copy sirf usi phone me hoti hai. */
  window.PYQSave = (function () {
    function isWV() { return !!(window.PYQEnv && window.PYQEnv.isWebView); }
    function copyText(text, done) {
      text = String(text == null ? '' : text);
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand && document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) { if (done) done(true); return; }
        } catch (e) {}
        try { window.PYQDialog.copyBox('नीचे का text copy कर लो:', text); if (done) done(true); }
        catch (e2) { if (done) done(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { if (done) done(true); }, fallback);
      } else fallback();
    }
    function banner(msg, copyValue, copyLabel) {
      try {
        var old = document.getElementById('pyq-save-banner');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var box = document.createElement('div');
        box.id = 'pyq-save-banner'; box.className = 'no-print'; box.setAttribute('role', 'alert');
        box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:76px;z-index:99999;' +
          'background:#fff8e6;color:#4a3200;border:2px solid #e8760a;border-radius:12px;' +
          'padding:12px 14px;font-size:15px;line-height:1.5;box-shadow:0 6px 24px rgba(0,0,0,.25)';
        var p = document.createElement('div'); p.textContent = msg; box.appendChild(p);
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px';
        function btn(label, fn) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
          b.style.cssText = 'min-height:44px;padding:8px 14px;border-radius:9px;border:1px solid #b45a00;' +
            'background:#fff;color:#7a3c00;font-size:15px;font-weight:700;cursor:pointer';
          b.addEventListener('click', fn); row.appendChild(b); return b;
        }
        if (copyValue != null && copyValue !== '') {
          var cb = btn(copyLabel || 'Text copy करो', function () {
            copyText(copyValue, function (ok) {
              cb.textContent = ok ? '✓ Copy हो गया' : 'Copy नहीं हुआ — फिर कोशिश करो';
            });
          });
        }
        var lb = btn('Page का link copy करो', function () {
          copyText(location.href, function (ok) {
            lb.textContent = ok ? '✓ Link copy हो गया — Chrome में paste करो' : 'Link copy नहीं हुआ';
          });
        });
        btn('बंद करो', function () { if (box.parentNode) box.parentNode.removeChild(box); });
        box.appendChild(row);
        (document.body || document.documentElement).appendChild(box);
      } catch (e) {}
    }
    function wvMsg(what) {
      var app = (window.PYQEnv && window.PYQEnv.app) || '';
      var where = app === 'telegram' ? 'Telegram' : app === 'whatsapp' ? 'WhatsApp'
        : app === 'instagram' ? 'Instagram' : app === 'facebook' ? 'Facebook' : 'इस app के अंदर वाले browser';
      return where + ' में ' + what + ' कई बार चुप-चाप fail हो जाता है। ' +
        'ऊपर ⋮ menu से “Browser में खोलो / Open in Chrome” चुनो, या नीचे से link copy करके Chrome में paste करो — ' +
        'वहाँ यही page खुलेगा और download/print ठीक चलेगा। तब तक text copy करके Notes/WhatsApp में भी रख सकते हो।';
    }
    /* Asal download koshish; WebView/fail par banner. Return {ok, webview} */
    function downloadBlob(blob, filename, opts) {
      opts = opts || {};
      var ok = false;
      try {
        if (!window.URL || !URL.createObjectURL) throw new Error('no blob url');
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a); a.click();
        setTimeout(function () {
          try { URL.revokeObjectURL(a.href); } catch (e) {}
          if (a.parentNode) a.parentNode.removeChild(a);
        }, 2000);
        ok = true;
      } catch (e) { ok = false; }
      if (!ok || isWV()) {
        banner((ok ? '' : 'Download इस browser में नहीं हो पाया। ') +
          wvMsg('file download'), opts.text, opts.copyLabel || 'File का text copy करो');
      }
      return { ok: ok, webview: isWV() };
    }
    function downloadText(filename, text, mime, opts) {
      opts = opts || {};
      if (opts.text == null) opts.text = text;
      var blob;
      try { blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' }); }
      catch (e) { banner('Download इस browser में नहीं हो पाया। ' + wvMsg('file download'), text, opts.copyLabel); return { ok: false, webview: isWV() }; }
      return downloadBlob(blob, filename, opts);
    }
    /* Print: asal browser me seedha window.print (purana behaviour);
       WebView me pehle salah banner, phir bhi print koshish. */
    function printPage(opts) {
      opts = opts || {};
      if (isWV()) banner(wvMsg('Print/PDF'), opts.text, opts.copyLabel || 'Text copy करो');
      try { window.print(); return { ok: true, webview: isWV() }; }
      catch (e) {
        if (!isWV()) banner('Print इस browser में नहीं खुला। ' + wvMsg('Print/PDF'), opts.text, opts.copyLabel);
        return { ok: false, webview: isWV() };
      }
    }
    /* Nayi window me HTML (OMR jaisi sheet): popup/WebView fail ho to
       wahi HTML file download + banner, taaki sheet haath se na jaaye. */
    function openHtml(html, filename, opts) {
      opts = opts || {};
      if (!isWV()) {
        var w = null;
        try { w = window.open('', '_blank'); } catch (e) {}
        if (w) {
          try { w.document.open(); w.document.write(html); w.document.close(); return { ok: true, webview: false }; }
          catch (e2) {}
        }
      }
      var r = downloadText(filename || 'pyqghar-sheet.html', html, 'text/html;charset=utf-8',
        { text: opts.text != null ? opts.text : html, copyLabel: opts.copyLabel || 'Sheet का text copy करो' });
      return { ok: r.ok, webview: isWV(), fallback: true };
    }
    return { downloadBlob: downloadBlob, downloadText: downloadText, printPage: printPage,
      openHtml: openHtml, copyText: copyText, banner: banner, isWebView: isWV };
  })();
  window.addEventListener('pageshow',function(e){ if(e.persisted) location.reload(); });
  /* Data file cache version: sirf data badle tab badlo, har update par
     student ka cache dobara download na ho (smooth, 2026-12-26). */
  window.DATA_VER = 'd361';
  /* v380 shaq-safai (Vishal aadesh 2027-01-02): saari verification ke baad
     bhi shaq wale 199 prashn bank/test se hate; pakke 16 ke
     option-why/vyakhya sudhre. Suchi data/removed-shaq.js me bhi hai.
     v381: bache 2 repeat prashn (supw2024b62-q083 NIOS ECCE Lesson 22,
     lab2026-p2-q081 NCERT hormone table se verify; jawab aparivartit)
     ke har galat vikalp ka alag tathya-kaaran WHY_FIX me juda.
     v382: chunkA science/geography 1,531 + chunkB baaki vishay 1,570 +
     notes English 50 vyakhya merge (overlap 38 me chunkB wali rakhi,
     kul 3,113 alag prashn), patle notes (India Economy, English) badhe,
     subject FAQ/SEO ginati taaza; hatao13 + shaq19 = 32 shaq prashn
     bank/test sab jagah se hate (bank 20,101 -> 20,069), CET15 Day-14
     me same science/medium pat2021a-004 refill, jawab baaki ke aparivartit.
     v386: option-why kunji 88 entry saaf (77 prastaav + schl2022-q069 +
     pol2022re-104 jawab 3->1 sudhar sahit 3 why; keyboard wali 1 rakhi),
     5 shaq prashn hate (bank 20,054 -> 20,049), CET15 Day-2/11 same
     vishay/kathinai refill, bharti ginati/% data se taaza, footer AI
     daava imaandar. */
  window.REMOVED_SHAQ = ["si2016-p1-q004","reet2025-l1zz8-q014","reet2022-l2sst-q126","pol2025-14s2-117","pol2022-15s2-024","pat2021a-052","cet2024-grad-a15-q083","jail2025-s1-q013","acf-2018-gk-q048","reet2025-l2sm-q065","reet2025-l2pqr-q023","cet2022-grad-131a-q106","cet2024grad2-a11-q060","reet2022-l1-q126","cet2022sr-134e-q134","cet2024sr-t19-q136","cet2024sr-v23-q135","supervisor2026-4hj3-q138","sr-teacher-2024-gkd-q033","sr-teacher-2024-gkd-q084","sr-teacher-2024-gkd-q094","asst-prof-2023-gs3-q021","deputy-jailor-2024-p1-q098","sl2018c-q048","vanpal2020s1-q016","animal2024a13-q053","animal2024x12-q038","ldc2018p1-q045","lab2026geo-q054","reet2024l1-q126","st2025b-q090","sl2024e-q065","sci2022p2-q079","cet2022sr-134d-q118","pol2018-14jul-s2-041","supw2019-51-q063","deputy-jailor-2024-p2-q053","pol2022-13s2-063","reet2017l1-q100","steno2024s1-q087","supw2019-51-q021","reet2025-l2pqr-q034","fourth56hh-q095","deputy-jailor-2024-p1-q079","reet2017l2-q057","si2021c-p2-q037","pol2022-15s1-076","pol2022s1-053","pol2018-15jul-s2-108","college-lecturer-2020-gs-q004","reet2022-l2sst-q135","computor2021-105-q037","animal2024z10-q015","pyq-suchna2023-072","pol2020-8s2-125","pat2025s1-011","pat2021a-076","cet2024-sr-q13-q116","jail2025-s1-q069","acf-2018-gk-q059","agri2026-q056","reet2025-l2pqr-q083","ras2016-q061","cet2024grad2-a11-q087","cet2022sr-134d-q073","cet2022sr-134e-q144","cet2024sr-p12-q025","supervisor2026-4hj3-q019","sr-teacher-2024-gkd-q078","sr-teacher-2024-gkd-q091","sr-teacher-2024-gkd-q095","hostel-2016-q049","tpa2015-q027","ldc2024p2-q086","srt2018b-q084","animal2024a13-q094","animal2024x12-q074","animal2024y11-q090","si2025p2-0604-q008","si2025h0604-q052","st2025b-q100","sci2022p1-q092","pyq-anu2022p2-018","protection-officer-2024-gs-q069","reet2025-l2sst-q062","reet2024l2s2-q019","sl2024e-q054","pol2025-14s2-015","reet2017l1-q102","ras2015-q073","sci2022p2-q087","reet2025-l2pqr-q038","cet2024-sr-s17-q081","pyq-lib-si-2025-p1-hindi-q025","pat2025s1-135","cet2024grad2-a11-q059","pol2025-14s2-126","vdop2021s2-072","reet2025-l2sm-q096","ras2015-q030","reet2022-l2sanskrit-q079","animal2024a13-q027","pyq-lib-si-2025-p1-hindi-q029","pol2025-14s1-122","pol2022re-033","pol2022-13s2-035","pat2021a-086","ldc2026-p1-q016","si2021-p2-q067","si2021c-p1-q003","reet2025-l2sst-q026","cet2022sr-134b-q009","cet2024grad2-a17-q098","ras2013o-q118","cet2024grad-b23-q027","cet2024sr-v23-q004","supervisor2026-4hj3-q091","supervisor2026-4hj3-q147","sr-teacher-2024-gkd-q080","sr-teacher-2024-gkd-q092","sr-teacher-2024-gkd-q096","hostel-2016-q096","ra2016-q038","rpsc-st22a-re-027","pti2011-q027","supw2019-51-q070","animal2024x12-q129","animal2024y11-q118","si2025p2-0604-q042","ras2026-q046","sl2024c-q034","sci2022p2-q051","pyq-suchna2023-107","ras2012-q099","reet2022-l1-q118","sl2025b-q056","sl2024e-q057","pol2025-14s2-098","asst-prof-2023-gs3-q029","cet2022sr-134d-q024","pat2025s2-134","reet2025-l2pqr-q059","pol2020s1-058","si2025h0604-q090","cet2022sr-134b-q094","computor2021-105-q043","pol2022re-112","ra2016-q157","si2021-p1-q008","agri2026-q038","reet2022-l2sst-q040","ras2013d-q036","ldc2018p1-q027","si2025p2-0604-q049","pol2025-14s2-041","pol2022re-089","pol2022-14s1-140","pat2021a-002","vdom2021-029","ldc2026-p1-q086","si2016-p1-q082","si2021c-p2-q048","reet2025-l2sst-q071","reet2025-l2xq190-q126","cet2022sr-134b-q028","reet2022-l1-q064","ras2013o-q134","cet2024grad-b23-q119","cet2024sr-v23-q024","supervisor2026-4hj3-q115","supervisor2026-4hj3-q149","sr-teacher-2024-gkd-q081","sr-teacher-2024-gkd-q093","fourth56hh-q064","fourthjk1-q019","srt2018a-q076","rpsc-st22a-re-034","pti2011-q100","si2025p2-0504-q057","cl2014gs-q049","supw2024x31-q065","si2025p2-0604-q093","sl2024e-q052","sci2022p2-q053","cet2024grad2-a17-q001","pol2022s1-125","reet2022-l2sindhi-q055","st2025d-q065","pol2020-7s2-039","pol2020s1-052","si2016-p2-q032","supw2019-51-q018","sci2022p1-q045","reet2022-l2english-q123","pol2018-14jul-s2-040","reet2017l2-q042","pol2022-15s1-005","si2025p2-0604-q029","cet2022sr-134b-q084","pol2025-13s2-047","pol2025-14s2-072","pol2025-14s2-102","pol2020-7s2-067","pol2020-7s2-087","pol2020-7s2-099","pol2020-7s2-110","pol2022-15s2-125","reet2025-l1zz8-q046","reet2025-l2sst-q040","cet2022sr-134f-q098","supervisor2026-4hj3-q146","rpsc-sl18b-047","pol2025-13s2-054","pol2022s1-101","pol2020s1-072","pol2020-7s1-094","pol2018-14jul-s2-067","pol2020-7s2-102","pol2020-7s2-111","pol2020-7s2-114","pol2020-8s1-030","pol2020-8s1-116","pol2020-8s1-117","pol2020-8s2-005","pol2020-8s2-011","pol2020-8s2-078","pol2022-13s2-045","pol2022-14s1-048","pol2022-14s1-049","reet2025-l2pqr-q147","cet2022sr-134e-q008","deputy-jailor-2024-p2-q005","ras2026-q082","pyq-lib-si-2025-p1-hindi-q031","si2021re-h-q063","ra2016-q036","supw2019-51-q103","reet2022-l2english-q134","reet2025-l12pp12-q137","st2025d-q063","supw2024b62-q063","cet2022sr-134b-q030","cet2022sr-134c-q126","cet2022sr-134c-q130","cet2022sr-134c-q143","sci2026p1-q086","pol2020-7s2-082","vdop2021s3-081","agri23-77-q015","agri23-77-q028","pol2025-13s2-076"];
  window.WHY_FIX = {"pol2022re-123":["बीजिंग 2022 में भारत का प्रतिनिधित्व केवल एक खिलाड़ी ने किया, इसलिए किसी दूसरे भारतीय स्की रेसर के क्वालिफाई करने का प्रश्न ही नहीं उठता।","स्लैलम का कोटा दुबई की क्वालिफाइंग दौड़ों से और जायंट स्लैलम का कोटा मोंटेनेग्रो से आरिफ खान ने हासिल किया था।",null,"राज्यवर्धन सिंह राठौड़ निशानेबाज हैं, जिन्होंने एथेंस 2004 में डबल ट्रैप में रजत पदक जीता था; वे स्की रेसर नहीं हैं।"],"vdop2021s3-020":["18 मार्च 2021 के जल व स्वच्छता नवाचार शिखर सम्मेलन में यह सम्मान राजस्थान कैडर के वरिष्ठ आईएएस अजिताभ शर्मा को दिया गया था।","पुरस्कार पाते समय अजिताभ शर्मा राजस्थान सरकार में सूचना प्रौद्योगिकी तथा खनन-भूविज्ञान विभाग के प्रमुख सचिव थे।","शर्मा 2013 से 2016 तक जल संसाधन विभाग के सचिव रह चुके थे और जल संरक्षण में निरंतर योगदान के लिए चुने गए।",null],"cet2024sr-t19-q020":["चारों ग्रंथों के छंदों का विभाजन 50, 75, 93 और 108 है, जिनका योग 326 होता है और यह रचना यशोवर्मन से जुड़ी है।",null,"यशोवर्मन ने अपने राज्य में 100 आश्रम स्थापित किए थे; 326 अनुच्छेदों वाले चार ग्रंथों का श्रेय भी उसी राजा को दिया जाता है।","जयवर्मन नाम अंगकोर काल की स्थापना और बाद के मंदिर-निर्माण से जुड़ा है, जबकि 326 अनुच्छेदों के चार ग्रंथ यशोवर्मन की रचना बताए गए हैं।"],"animal2024y11-q098":["पीने के पानी से टीका कई कुक्कुट रोगों में दिया जाता है, परंतु मारेक टीका इंजेक्शन द्वारा दिया जाने वाला टीका है।",null,"आँख में बूँद डालना रानीखेत रोग के एफ-1 टीके की प्रचलित विधि है, मारेक टीके की नहीं।","खुरचकर या पंख-झिल्ली में लगाना मुर्गी चेचक अर्थात फाउल पॉक्स टीके की विधि है, मारेक रोग से इसका संबंध नहीं।"],"pyq-suchna2023-036":["2023 में मिस मरवण का खिताब कोमल सिद्ध ने जीता था, जबकि पुरुष वर्ग का मिस्टर बीकाणा खिताब रविंद्र जोशी को मिला।","13 से 15 जनवरी 2023 तक हुए 29वें अंतरराष्ट्रीय ऊँट उत्सव के परिणामों में मिस्टर बीकाणा के रूप में रविंद्र जोशी का नाम दर्ज है।","ऊँट उत्सव में मिस्टर बीकाणा और मिस मरवण अलग-अलग खिताब हैं; 2023 का पुरुष खिताब रविंद्र जोशी ने जीता था।",null],"vdop2021s4-003":["सुनीता विलियम्स की अंतरिक्ष यात्राएँ 2006–07 और 2012 में हुई थीं; जुलाई 2021 की उड़ान उनकी नहीं थी।","ममता त्रिपाठी 11 जुलाई 2021 की Unity 22 उड़ान के छह सदस्यीय दल में शामिल नहीं थीं।","सुमन धोलकिया का नाम उस उड़ान के दल या भारतीय मूल की महिला अंतरिक्ष यात्रियों के क्रम में नहीं आता।",null],"reet2025-l2dhd68-q077":[null,"अधिकरण कारक स्थान या आधार बताता है और उसके चिह्न ‘में, पर’ हैं; यहाँ स्थान नहीं बताया गया है।","संप्रदान कारक पाने वाले या उद्देश्य को बताता है और ‘को, के लिए’ से आता है; यहाँ प्राप्तकर्ता नहीं है।","करण कारक साधन बताता है और प्रायः ‘से, के द्वारा’ आता है; यहाँ कोई साधन नहीं बताया गया है।"],"pol2022-15s1-107":[null,"अकबरी मस्जिद अजमेर में शाहजहानी दरवाजे और बुलंद दरवाजे के बीच स्थित है, भरतपुर में नहीं।","आज़ी रहमान चिश्ती भवन अजमेर के पुरातत्व स्थलों की सूची में दर्ज है, भरतपुर जिले में नहीं।","चमत्कारेश्वर महादेव मंदिर मध्य प्रदेश के मुरैना में स्थित है, राजस्थान के भरतपुर में नहीं।"],"vdop2021s4-022":[null,"तुलसीराम रम्मत के प्रमुख लेखकों में थे, परंतु ‘स्वतंत्र बावनी’ गांधी को भेंट करने का प्रसंग उनसे नहीं जुड़ा है।","फागू महाराज बीकानेर क्षेत्र के रम्मत कलाकार थे; गांधी को पुस्तक भेंट करने का श्रेय तेज कवि जैसलमेरी को मिलता है।","सुआ महाराज भी रम्मत परंपरा के कलाकार थे, लेकिन 1943 में गांधी को ‘स्वतंत्र बावनी’ देने वाले तेज कवि थे।"],"pat2025s1-012":["Wind अंतिम चरण का पहला शब्द है, पूछा गया पद नहीं है।","Depends अंतिम चरण में शब्दों के खंड का पाँचवाँ पद है, दाएँ छोर से गिनती में वह स्थान नहीं आता।","82 दाएँ छोर से तीसरा पद स्वयं है; प्रश्न उसके बाएँ से दूसरा पद पूछता है।",null],"pat2021a-142":[null,"महेश गोयल पूर्व आईपीएस अधिकारी थे और जनवरी 2021 में आयोग के सदस्य नियुक्त हुए, अध्यक्ष पद उन्हें नहीं मिला।","बनवारीलाल शर्मा जनवरी 2021 की नियुक्तियों में अध्यक्ष नहीं बने; उससे पहले कार्यवाहक अध्यक्ष महेश चंद्र शर्मा थे।","‘इनमें से कोई नहीं’ असंभव है क्योंकि जी.के. व्यास का नाम अध्यक्ष नियुक्ति में स्पष्ट रूप से घोषित हुआ था।"],"st2025b-q032":["दो से अधिक संतान पर निरर्हता 2026 में लगाई नहीं गई, बल्कि धारा 24 से हटाकर ऐसे व्यक्ति को चुनाव योग्य बनाया गया।","नयी धारा 331 2026 के संशोधन से नहीं जुड़ी; वह 2022 के संशोधन से वर्तमान रूप में आई थी।",null,"सदस्यों को निर्दिष्ट आधारों पर हटाने का राज्य सरकार का अधिकार धारा 39 में पहले से था, 2026 का नया परिवर्तन नहीं।"],"supw2024b62-q083":["संवेदी अंग नहीं — देखने, सुनने, बोलने या गंध की क्षमता में कमी ‘संवेदी हानि’ कहलाती है; प्रश्न का वाक्य व्यवहारात्मक मुद्दों के लिए है।","अक्षमता नहीं — यह विकास-उपयुक्त गतिविधियों में सीमा या प्रतिबंध का व्यापक शब्द है; नियमित देखभाल व अनुशासन में कठिनाई का विशिष्ट उल्लेख व्यवहारात्मक मुद्दों से जुड़ा है।",null,"प्रेरक (गति-संबंधी) अक्षमता नहीं — इसमें चलने-फिरने व वस्तु संचालन जैसी गति-क्रियाओं में बाधा होती है, जबकि प्रश्न व्यवहार से जुड़ी कठिनाई पूछता है।"],"lab2026-p2-q081":["यह क्रम गलत है — (a)-(iv) व (d)-(iii) उलटे हैं: पीयूष वृद्धि हार्मोन से सभी अंगों की वृद्धि उद्दीपित करती है और रक्त शर्करा इंसुलिन नियंत्रित करता है; (b) थायरॉइड उपापचय व (c) अंडाशय मासिक चक्र से जुड़ा है।","इस क्रम में (a)-(ii) गलत है — उपापचय थायरॉइड का कार्य है, पीयूष का नहीं; साथ ही (c)-(i) गलत है क्योंकि अंडाशय मासिक चक्र नियंत्रित करता है, सभी अंगों की वृद्धि नहीं।","(b)-(iii) गलत जोड़ी है — थायरॉइड मासिक चक्र नहीं, उपापचय नियंत्रित करता है; (d)-(iv) सही होते हुए भी बाकी जोड़ियाँ सुमेल गलत बनाती हैं, सही क्रम (a)-(i), (b)-(ii), (c)-(iii), (d)-(iv) है।",null]};
  window.EXPL_FIX = {"eoro2025-q057":"कथन (A) और (B) दोनों गलत हैं, इसलिए सही उत्तर (A) और (B) है। प्रस्तावना को संविधान निर्माताओं के मन को समझने का साधन बताने वाली टिप्पणी बेरुबारी मामले से जुड़ी है, सज्जन सिंह मामले से नहीं — इसलिए (A) में मामला गलत बताया गया है। गहन विचार-विमर्श की छाप वाली बात सज्जन सिंह मामले में कही गई थी, बेरुबारी में नहीं — इसलिए (B) भी गलत है। गोलक नाथ मामले में प्रस्तावना को संविधान की आत्मा तथा शाश्वत और अपरिवर्तनीय कहा गया, इसलिए (C) सही है। केशवानंद भारती मामले में प्रस्तावना को अत्यंत महत्त्वपूर्ण माना गया, इसलिए (D) भी सही है।","pol2022re-123":"गुलमर्ग के अल्पाइन स्की रेसर आरिफ खान बीजिंग 2022 के लिए क्वालिफाई करने वाले एकमात्र भारतीय खिलाड़ी थे। उन्होंने स्लैलम और जायंट स्लैलम, दोनों स्पर्धाओं में स्थान पाया; एक ही शीतकालीन ओलंपिक की दो स्पर्धाओं के लिए क्वालिफाई करने वाले वे पहले भारतीय बने।","vdop2021s3-020":"जल शक्ति मंत्रालय और एलेट्स टेक्नोमedia के दूसरे वार्षिक जल व स्वच्छता नवाचार शिखर सम्मेलन में 18 मार्च 2021 को अजिताभ शर्मा को वॉटर स्टीवार्ड ऑफ द ईयर सम्मान मिला। यह जल संरक्षण और प्रबंधन में उनके निरंतर प्रयासों के लिए दिया गया था।","cet2024sr-t19-q020":"कंबोज अर्थात प्राचीन कंबुज के राजा यशोवर्मन संस्कृत विद्या के संरक्षक थे। उनके चार ग्रंथों में क्रमशः 50, 75, 93 और 108 छंद बताए गए हैं, जिनका कुल योग 326 होता है। उन्होंने राज्य में 100 आश्रम भी स्थापित किए थे।","animal2024y11-q098":"मारेक रोग का टीका सामान्यतः एक दिन के चूजों को दिया जाता है। निर्माता निर्देशों में इसे गर्दन की त्वचा के नीचे या पैर की पेशी में अन्तः-पेशीय इंजेक्शन से देने की विधि दी गई है; दिए गए विकल्पों में जाँघ की पेशी वाला तरीका ही सही है।","pyq-suchna2023-036":"बीकानेर में 13 से 15 जनवरी 2023 तक 29वाँ अंतरराष्ट्रीय ऊँट उत्सव आयोजित हुआ। इसमें मिस मरवण का खिताब कोमल सिद्ध को और मिस्टर बीकाणा का खिताब रविंद्र जोशी को मिला। इसलिए पूछे गए पुरुष खिताब का सही उत्तर रविंद्र जोशी है।","vdop2021s4-003":"11 जुलाई 2021 को भारतीय मूल की अमेरिकी अंतरिक्ष यात्री शिरिषा बांदला वर्जिन गैलेक्टिक की Unity 22 उपकक्षीय उड़ान में अंतरिक्ष गईं। वे कल्पना चावला और सुनीता विलियम्स के बाद अंतरिक्ष जाने वाली तीसरी भारतीय मूल की महिला बनीं।","reet2025-l2dhd68-q077":"‘वह जन्म का भिखारी है’ में ‘का’ जन्म और भिखारी होने की स्थिति के बीच संबंध जोड़ता है। संबंध कारक के विभक्ति-चिह्न का, की, के होते हैं, इसलिए यहाँ ‘का’ संबंध कारक की विभक्ति है, स्थान, प्राप्तकर्ता या साधन का चिह्न नहीं।","pol2022-15s1-107":"अहिल्या बाई का कुआँ भरतपुर जिले के गंगर सोली में स्थित पुरातत्व स्थल है, इसलिए यही सही उत्तर है। अकबरी मस्जिद और आज़ी रहमान चिश्ती भवन अजमेर से जुड़े हैं, जबकि चमत्कारेश्वर महादेव मंदिर मध्य प्रदेश के मुरैना में है। अतः भरतपुर से संबंधित एकमात्र विकल्प कुआँ है।","vdop2021s4-022":"रम्मत कलाकार तेज कवि जैसलमेरी ने 1943 में ‘स्वतंत्र बावनी’ की रचना कर उसकी प्रति महात्मा गांधी को भेंट की थी। तुलसीराम, फागू महाराज और सुआ महाराज भी रम्मत परंपरा के प्रमुख नाम हैं, परंतु गांधी को यह पुस्तक भेंट करने का प्रसंग तेज कवि से ही जुड़ा है।","pat2025s1-012":"शब्द वर्णक्रम में आगे आकर अंत में Wind, Strike, Reference, Of, Depends बनते हैं। संख्याएँ न्यूनतम-अधिकतम क्रम से पीछे जाती हैं, जिससे अंतिम क्रम 38, 25, 82, 36, 53 बनता है। दाएँ से तीसरा पद 82 है और उसके बाएँ दूसरा पद 38 है।","pat2021a-142":"जनवरी 2021 में राजस्थान उच्च न्यायालय के पूर्व न्यायाधीश न्यायमूर्ति जी.के. व्यास को राजस्थान मानवाधिकार आयोग का अध्यक्ष नियुक्त किया गया। राज्यपाल ने नियुक्ति आदेश जारी किया था। उसी समय पूर्व आईपीएस अधिकारी महेश गोयल आयोग के सदस्य बने, अध्यक्ष नहीं। यह पद प्रकाश तातिया के इस्तीफ़े के बाद रिक्त था।","st2025b-q032":"2026 के संशोधन से राजस्थान नगरपालिका अधिनियम, 2009 की धारा 2 में ‘खतरनाक रोग’ की परिभाषा से कुष्ठ रोग हटा दिया गया। इसका उद्देश्य कुष्ठ से प्रभावित या उपचारित व्यक्तियों के साथ भेदभाव समाप्त करना था। साथ ही दो से अधिक संतान वाली निरर्हता भी समाप्त की गई।"};
  window.CET15_SWAP_Q = {"vdop2021s4-067":{"id":"vdop2021s4-067","subject":"polity","topic":"लोकायुक्त","subtopic":"अधिनियम","exam":["vdo"],"difficulty":"hard","q":"When did Rajasthan Lokayukta and Up-Lokayukta Act receive the assent of the President?","options":["1973","1977","1983","1985"],"answer":0,"explanation":"राजस्थान लोकायुक्त और उप-लोकायुक्त अधिनियम को राष्ट्रपति की स्वीकृति 1973 में प्राप्त हुई, जिसके बाद संस्थान कार्यरूप में आया। प्रथम लोकायुक्त की नियुक्ति भी उसी वर्ष हुई। अधिनियम का उद्देश्य लोकसेवकों के विरुद्ध भ्रष्टाचार-शिकायतों की स्वतंत्र जाँच सुनिश्चित करना था।","source":"PYQ • राजस्थान VDO Pre 28 Dec 2021 Shift-2 (shaam) • Q.67 • final answer key 12-04-2022 se milan ✓ (deleted Q37,77,97, figure Q42,44,49,50, shaq Q15,83 hataye; do-source jaanch 25-12-2026)","pyqPaper":"vdop2021s4","pyqN":67,"paper":"vdop2021s4","lang":"en"},"vdop2021s4-094":{"id":"vdop2021s4-094","subject":"hindi","topic":"शब्द-युग्म","subtopic":"अर्थ","exam":["vdo"],"difficulty":"hard","q":"कौनसा शब्द युग्म अर्थ की दृष्टि से संगत नहीं है?","options":["चरित्र – चरित्रा = आचरण, इमली का पेड़","यष्टि – याष्ठि = लाठी, मोती माला","निशामुख – निशामृग = नाखून, घोंसला","मंजरी – मंजीर = कोंपल, नूपुर"],"answer":2,"explanation":"निशामुख का अर्थ संध्या या रात्रि का आरंभ और निशामृग का अर्थ गीदड़ से जुड़ा है; नाखून और घोंसला अर्थ देना संगत नहीं है। चरित्र-चरित्रा, यष्टि-याष्ठि और मंजरी-मंजीर के अर्थ-भेद ठीक हैं। कठिन शब्द-युग्मों में दोनों शब्दों का अलग-अलग अर्थ जाँचना चाहिए।","source":"PYQ • राजस्थान VDO Pre 28 Dec 2021 Shift-2 (shaam) • Q.94 • final answer key 12-04-2022 se milan ✓ (deleted Q37,77,97, figure Q42,44,49,50, shaq Q15,83 hataye; do-source jaanch 25-12-2026)","pyqPaper":"vdop2021s4","pyqN":94,"paper":"vdop2021s4","lang":"hi"},"college-lecturer-2020-gs-q009":{"id":"college-lecturer-2020-gs-q009","subject":"geography","topic":"भू-आकृति प्रदेश","subtopic":"सुमेल","exam":["library"],"difficulty":"hard","q":"सूची-I को सूची-II से सुमेलित कीजिये : (A) मेवाड़ पर्वतीय क्षेत्र (B) हाड़ौती पठार (C) शेखावाटी प्रदेश (D) घग्घर मैदान — (i) मुकन्दरा पहाड़ी (ii) नाली (iii) गिरवा (iv) अन्तःप्रवाहित अपवाह। कूट (A)(B)(C)(D) :","options":["(iv) (iii) (ii) (i)","(iii) (i) (iv) (ii)","(iii) (iv) (ii) (i)","(ii) (i) (iii) (iv)"],"answer":1,"explanation":"मेवाड़ पर्वतीय क्षेत्र गिरवा से, हाड़ौती पठार मुकन्दरा पहाड़ी से, शेखावाटी अन्तःप्रवाहित अपवाह से और घग्घर मैदान नाली से जुड़ा है। शेखावाटी की नदियाँ अंतर्देशीय बहकर रेत में विलुप्त हो जाती हैं, इसलिए यह मिलान सही है।","source":"PYQ • RPSC Assistant Professor 2020 Paper-III GS (22-09-2021) • Q.9 • final key 13-12-2023","pyqPaper":"RPSC Assistant Professor (College Lecturer) 2020 Paper-III General Studies of Rajasthan (22-09-2021)","pyqN":9,"paper":"RPSC Assistant Professor (College Lecturer) 2020 Paper-III General Studies of Rajasthan (22-09-2021)","lang":"hi"}};
  window.CET15_SWAP = {"mock-cet15-04":{"pyq-suchna2023-072":"vdop2021s4-067"},"mock-cet15-11":{"pyq-lib-si-2025-p1-hindi-q029":"vdop2021s4-094"},"mock-cet15-13":{"agri2026-q038":"college-lecturer-2020-gs-q009"}};
  window.CET15_SWAP_WHY = {"vdop2021s4-067":[null,"‘1977’ नहीं — यह मान सही मान 1973 से 4 अधिक है। राजस्थान लोकायुक्त अधिनियम को राष्ट्रपति की स्वीकृति 1973 में मिली।","‘1983’ नहीं — यह मान सही मान 1973 से 10 अधिक है। राजस्थान लोकायुक्त अधिनियम को राष्ट्रपति की स्वीकृति 1973 में मिली।","‘1985’ नहीं — यह मान सही मान 1973 से 12 अधिक है। राजस्थान लोकायुक्त अधिनियम को राष्ट्रपति की स्वीकृति 1973 में मिली।"],"vdop2021s4-094":["‘चरित्र – चरित्रा = आचरण, इमली का पेड़’ नहीं — इस समूह में ‘चरित्र – चरित्रा = आचरण, इमली का पेड़’ हैं, पर प्रश्न की शर्त पूरी करने वाला समूह ‘निशामुख – निशामृग = नाखून, घोंसला’ है। निशामुख–निशामृग का दिया अर्थ संगत नहीं है।","‘यष्टि – याष्ठि = लाठी, मोती माला’ नहीं — इस समूह में ‘यष्टि – याष्ठि = लाठी, मोती माला’ हैं, पर प्रश्न की शर्त पूरी करने वाला समूह ‘निशामुख – निशामृग = नाखून, घोंसला’ है। निशामुख–निशामृग का दिया अर्थ संगत नहीं है।",null,"‘मंजरी – मंजीर = कोंपल, नूपुर’ नहीं — इस समूह में ‘मंजरी – मंजीर = कोंपल, नूपुर’ हैं, पर प्रश्न की शर्त पूरी करने वाला समूह ‘निशामुख – निशामृग = नाखून, घोंसला’ है। निशामुख–निशामृग का दिया अर्थ संगत नहीं है।"],"college-lecturer-2020-gs-q009":["गलत कूट — मेवाड़-गिरवा (iii) व हाड़ौती-मुकन्दरा (i) है।",null,"गलत कूट — हाड़ौती-मुकन्दरा (i) है, अन्तःप्रवाहित अपवाह (iv) शेखावाटी का है।","गलत कूट — मेवाड़-गिरवा (iii) है, नाली (ii) घग्घर मैदान की है।"]};
  var REMOVED_SET = {}; window.REMOVED_SHAQ.forEach(function (id) { REMOVED_SET[id] = 1; });
  window.isRemovedShaq = function (id) { return !!REMOVED_SET[id]; };
  window.SITE_NAME = 'PYQ Ghar';
  window.SITE_URL = 'https://pyqghar.com';
  window.SITE_TELEGRAM = 'https://t.me/Pyqghar'; /* cache version — sw.js aur offline pack isi se milte hain */
  /* Error bandobast: asal galti aaye to student ko saaf Hindi sandesh,
     data surakshit. Aakhri galtiyaan sirf isi phone me note hoti hain
     (koi server/tracking nahi).
     Jhoothi chetaavni nahi (Vishal screenshot 27-12-2026, profile page
     sahi chal raha tha phir bhi laal banner aaya): bahari script
     (Google Analytics/font) ki galti "Script error." bankar aati hai
     aur network/sync ki promise-galti par page bilkul sahi chalta hai —
     in par banner nahi, sirf note. Banner sirf apni file ki asal
     galti par, jahan page sach me atka ho. */
  (function () {
    /* v246 P0 (Vishal FINAL prompt): laal error bar HAR page se band.
       Page sahi chalte hue bhi bar dikhna student ko darata hai aur
       bharosa todta hai. Galti sirf isi phone me note hoti hai
       (ssca_err_log_v1, koi server/tracking nahi) taaki asal wajah
       baad me mil sake. Student ko koi bar/banner nahi dikhega. */
    function note(kind, msg) {
      try {
        var k = 'ssca_err_log_v1', a = JSON.parse(localStorage.getItem(k) || '[]');
        a.push({ t: Date.now(), page: location.pathname, kind: kind, msg: String(msg || '').slice(0, 200) });
        localStorage.setItem(k, JSON.stringify(a.slice(-10)));
      } catch (e) {}
    }
    window.addEventListener('error', function (e) {
      var msg = String((e && e.message) || '');
      var file = String((e && e.filename) || '');
      note('error', msg + (file ? ' @ ' + file.split('/').pop() + ':' + (e.lineno || '') : ''));
    });
    window.addEventListener('unhandledrejection', function (e) {
      note('promise', e.reason && e.reason.message);
    });
  })();

  /* Student ko sirf paper ka naam dikhe — kunji-milan/status wali andar ki
     baat source-tag me nahi (Vishal, 17-12-2026). Asal source data bank me
     waise hi rehta hai, ye sirf dikhane ke liye saaf karta hai. */
  window.cleanSource = function (src) {
    if (!src) return '';
    var s = String(src).replace(/https?:\/\/\S+/g, '');
    var paperOnly = s.match(/^(RSSB|RPSC)\s+official[^()]*\((Paper[^,)]*)/i);
    if (paperOnly) return paperOnly[1] + ' ' + paperOnly[2].trim();
    var cuts = [/ • official/i, / • अंतिम answer key/, / • solved/i, /; cross/i,
      / — preliminary/i, / — final/i, / via /i, / \(deleted/i,
      / official (final|provisional|preliminary)/i, / preliminary key/i,
      / final answer key/i, / answer key/i, / cross-check/i,
      / milan ho gaya/i, / final key/i, / model key/i, / primary key/i,
      / solved text/i, / solved paper/i, / — model/i, / • आधिकारिक/, / answer key/, / प्रारंभिक/, / अंतिम/, / संशोधित/, / मॉडल/, / provisional/i, / official/i, / solved/i, / key[ :]/i, / key$/i, / preliminary/i, / unofficial/i, / studyfry/i, / rajasthangyan/i, / prashn-uttar/i, / paper text/i];
    var end = s.length;
    cuts.forEach(function (re) { var m = s.search(re); if (m >= 0 && m < end) end = m; });
    s = s.slice(0, end).replace(/[\s•;—,-]+$/, '').trim();
    /* Top-1 safai (26-12-2026): student ko sirf bharti/pariksha + saal/taarikh.
       PYQ shabd, Q-number aur lambi paper-code safai tag me nahi. */
    s = s.replace(/^PYQ\s*•\s*/i, '').replace(/\s*•\s*Q\.?\s*\d+.*$/i, '')
      .replace(/\s*•\s*PYQ$/i, '').replace(/\s+/g, ' ').trim();
    if (s.length < 8) s = 'असली पेपर';
    if (s.length > 72) s = s.slice(0, 69).trim() + '…';
    return s;
  };

  /* Vyakhya me kunji-milan wali safai-line student ko nahi dikhegi.
     Asal jawab-srot record data bank me waise hi rehta hai (quality jaanch
     ke liye); ye sirf dikhane ke liye safai wala hissa hatata hai.
     Tathya wala hissa kabhi nahi kata jata — sirf kunji/key/cross-check
     wale vaakya, koshthak aur Note: official... wali linein. */
  window.cleanExplanation = function (txt) {
    var s = String(txt == null ? '' : txt);
    if (!s) return s;
    /* v220 fix: Hindi 'कुंजी' shabd SAF me tha hi nahi, isliye 681 vyakhyaon me
       kunji-safai line student ko dikh rahi thi. Ab Hindi roop bhi pakda jayega. */
    var SAF = /(answer key|final key|official (provisional|final|model)|provisional key|model key|primary key|cross[- ]?check|solved (paper|text)|मिलान हो गया|milan ho gaya|प्रोविजनल की|बोर्ड की अंतिम|कुंजी|सुधारा गया|उत्तर सुधारा|master-क्रम|विवादित)/i;
    /* Note:/नोट: ... kunji ... vaakya ke ant tak */
    s = s.replace(/\s*(Note|नोट):\s*[^।.]*?(answer key|key|कुंजी)[^।.]*[।.]?/gi, '');
    /* Koshthak me safai ho to poora koshthak hatao */
    s = s.replace(/\s*\(([^()]*)\)/g, function (m, inner) { return SAF.test(inner) ? '' : m; });
    /* Vaakya-dar-vaakya: safai wala vaakya hatao, tathya wala rakho.
       "आधिकारिक answer key अनुसार X" jaisi shuruaat me sirf upasarg hatao. */
    var parts = s.split(/(?<=[।.])\s+/);
    var kept = [];
    parts.forEach(function (p) {
      var t = p.trim();
      if (!t) return;
      t = t.replace(/(स्रोत|आधिकारिक|अंतिम|प्रारंभिक|मॉडल)?\s*(उत्तर\s+)?answer key\s*(\([^)]*\)\s*)?(के\s+)?(अनुसार|अनुरूप)\s*/gi, '')
           .replace(/^(Trick:\s*)?(आधिकारिक\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?answer key\s*(\([^)]*\)\s*)?(के\s+)?(अनुसार|अनुरूप)\s*/i, '$1')
           .replace(/^अंतिम answer key में\s*/i, '')
           .replace(/^अंतिम answer key (का|की)\s*/i, 'सही $1 ')
           .replace(/^(official\s+|RPSC\s+|RSSB\s+)?(final|provisional|model|primary)\s+(answer\s+)?key\s*(\([^)]*\)\s*)?(ke\s+anusaar|according to)\s*/i, '')
           /* Hindi kunji upasarg: "आधिकारिक कुंजी के अनुसार X" -> "X" */
           .replace(/^(Trick:\s*)?(आधिकारिक\s+|बोर्ड\s+की\s+|बोर्ड\s+|परीक्षा\s+|स्रोत\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?(उत्तर\s*[- ]?)?कुंजी\s*(\([^)]*\)\s*)?(के\s+)?(अनुसार|अनुरूप)\s*/i, '$1')
           .replace(/^(आधिकारिक\s+|बोर्ड\s+की\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?कुंजी\s+में\s*/i, '')
           .replace(/\s*\(?(परीक्षा\s+|आधिकारिक\s+)?कुंजी\s*(के\s+)?अनुसार\)?\s*$/i, '')
           .replace(/(स्रोत\s+|आधिकारिक\s+|RPSC\s+|RSSB\s+|बोर्ड\s+की\s+|बोर्ड\s+)?(अंतिम\s+|प्रारंभिक\s+|मॉडल\s+)?कुंजी[- ]?(के\s+)?अनुसार\s*/gi, '')
           .replace(/^(अंतिम\s+|आधिकारिक\s+|प्रारंभिक\s+|मॉडल\s+)?कुंजी\s+(का|की)\s+/i, 'सही $2 ');
      if (SAF.test(t)) {
        /* Vaakya me tathya bhi ho to kunji wala khand kaat kar rakho */
        var cut = t.search(/\s*[;—-]\s*[^;—-]*(answer key|final key|cross[- ]?check|कुंजी|विवादित)/i);
        if (cut > 12) { kept.push(t.slice(0, cut).trim().replace(/[,;—-]+$/, '') + '।'); return; }
        if (t.length > 90 && !/^(आधिकारिक|official|note)/i.test(t)) { kept.push(t); return; }
        return;
      }
      kept.push(t);
    });
    s = kept.join(' ').replace(/\s+/g, ' ').replace(/\s+([।.,;])/g, '$1').trim();
    return s || String(txt);
  };

  window.SUBJECTS = {
    history:    { label: 'राजस्थान इतिहास', group: 'gk' },
    geography:  { label: 'राजस्थान भूगोल', group: 'gk' },
    district:   { label: 'जिला विशेष', group: 'gk' },
    culture:    { label: 'कला एवं संस्कृति', group: 'gk' },
    polity:     { label: 'राजनीति एवं प्रशासन', group: 'gk' },
    economy:    { label: 'अर्थव्यवस्था एवं योजनाएँ', group: 'gk' },
    law:        { label: 'महिला/बाल अधिकार एवं कानून', group: 'gk' },
    hindi:      { label: 'सामान्य हिंदी', group: 'language' },
    english:    { label: 'General English', group: 'language' },
    maths:      { label: 'गणित एवं DI', group: 'ability' }, /* v301: maths+numeracy ek hi naam; key purani hi taaki test/bank na toote */
    sanskrit:   { label: 'संस्कृत', group: 'language' },
    revenue:    { label: 'भूमि अभिलेख एवं राजस्व', group: 'gk' },
    panchayat:  { label: 'पंचायती राज एवं ग्रामीण विकास', group: 'gk' },
    science:    { label: 'सामान्य विज्ञान', group: 'ability' },
    reasoning:  { label: 'तर्कशक्ति (Reasoning)', group: 'ability' },
    numeracy:   { label: 'गणित एवं DI', group: 'ability' },
    fundamentals:{ label: 'Computer Fundamentals', group: 'computer' },
    office:     { label: 'MS Office / Data Processing', group: 'computer' },
    programming:{ label: 'Programming (C/C++/Java/Python)', group: 'computer' },
    dsa:        { label: 'Data Structures & Algorithms', group: 'computer' },
    os:         { label: 'OS & Computer Organization', group: 'computer' },
    networks:   { label: 'Computer Networks', group: 'computer' },
    security:   { label: 'Network Security', group: 'computer' },
    dbms:       { label: 'DBMS', group: 'computer' },
    sad:        { label: 'System Analysis & Design', group: 'computer' },
    web:        { label: 'Internet, Web & IoT', group: 'computer' },
    itdev:      { label: 'IT Developments & Mental Ability', group: 'computer' },
    pedagogy:   { label: 'शिक्षाशास्त्र (Pedagogy)', group: 'pedagogy' },
    current:    { label: 'Current Affairs (ताज़ा महीने)', group: 'gk' },
    'rajasthan-gk': { label: 'राजस्थान GK (Rajasthan GK)', group: 'gk' },
    'india-gk': { label: 'भारत GK (India GK)', group: 'gk' }
  };

  /* --- Assemble full bank (chunks may be lazy-loaded; see loadBank) --- */
  function buildBank() {
    /* Sirf asal PYQ + Current Affairs. AI practice prashn hata diye gaye
       (2026-12-16, Vishal ka aadesh) — bank = asal PYQ + CA (ginati SITE_COUNTS se). */
    var bank = [];
    (window.QUESTIONS_CURRENT || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_POLICE_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PATWAR_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_VDO_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_LIBRARY_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PYQ || []).forEach(function (q) { bank.push(q); });
    bank = bank.filter(function (q) { return !REMOVED_SET[q.id]; });
    bank.forEach(function (q) { if (window.EXPL_FIX[q.id]) q.explanation = window.EXPL_FIX[q.id]; });
    window.BANK = bank;
    window.BANK_BY_ID = {};
    bank.forEach(function (q) { window.BANK_BY_ID[q.id] = q; });
    return bank;
  }
  buildBank();

  /* Lazy-load question-bank chunks on demand (fast first paint on slow networks).
     Blueprint Update 3: chunks parallel load hote hain, aur ek test ke liye
     sirf uske qids wale chunks (loadForQids) — pura ~24 MB bank nahi. */
  var BANK_CHUNKS = [
    'data/questions-current.js', 'data/pyq.js',
    'data/questions-police-pyq.js', 'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js',
    'data/questions-vdo-pyq.js',
    'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js', 'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js', 'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js', 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js', 'data/questions-library-pyq-9.js'
  ];
  /* Exact prefix->chunk map (data se bana, 2026-12-26 smooth batch):
     galat chunk chunne par poora bank load hota tha, ab sirf sahi chunk.
     v274 fix: chunk split (b/2b/3b/4b/5b) ke baad index badal gaye the,
     map purana reh gaya — Battle paper load nahi hota tha. Map data se
     dobara bana, har id apne asal chunk me jaanchi (20,101/20,101). */
  var CHUNK_MAP = {"ca-ind":[0],"ca-raj":[0],"pyq-anu2026p1":[1],"pyq-anu2026p2":[1],"pyq-anu2022p1":[1],"pyq-anu2022p2":[1],"pyq-suchna2023":[1],"pol2025-13s2":[2],"pol2025-14s1":[2],"pol2025-14s2":[2],"pol2022s1":[2],"pol2022re":[2],"pol2020s1":[2],"pol2020-7s1":[2],"pol2018-14jul-s1":[2],"pol2018-14jul-s2":[2],"pol2018-15jul-s1":[2,3],"pol2018-15jul-s2":[3],"pol2020-6s2":[3],"pol2020-7s2":[3],"pol2020-8s1":[3],"pol2020-8s2":[3],"pol2022-13s2":[3],"pol2022-14s1":[3],"pol2022-15s1":[3],"pol2022-15s2":[3],"pat2025s1":[4],"pat2025s2":[4],"pat2021a":[4],"vdo2025":[5],"vdom2021":[5],"vdop2021s1":[5],"vdop2021s3":[5],"vdop2021s2":[5],"vdop2021s4":[5],"cet2024-grad-a15":[6],"cet2024-sr-q13":[6],"pyq-fourth-ds22":[6],"pyq-fourth-1xy2":[6],"ldc2026-p1":[6],"ldc2026-p2":[6],"jail2025-s1":[6],"ras2023":[6],"ras2024":[6],"si2021-p2":[6,7],"si2021-p1":[7],"si2016-p2":[7],"si2016-p1":[7],"schl2022":[7],"schl2024":[7],"schl2025":[7],"ras2021":[7],"ras2018":[7],"college-lecturer-2020-gs":[7],"acf-2018-gk":[7],"cet2024-sr-s17":[7],"jail2025-s2":[7],"si2021b-p1":[8],"si2021b-p2":[8],"si2021c-p1":[8],"si2021c-p2":[8],"reet2025-l2sm":[8],"agri2026":[8],"lab2026-p1":[8],"fg2022-130a":[8],"vanpal2026-g12p":[8],"reet2025-l1zz8":[8],"reet2025-l2sst":[8],"fg2022-130c":[8,9],"fg2022-130d":[9],"reet2025-l2dhd68":[9],"reet2025-l2pqr":[9],"reet2025-l12pp12":[9],"reet2025-l2xq190":[9],"cet2022-grad-131a":[9],"cet2022-grad-131b":[9],"cet2022-131c":[9],"cet2022-131d":[9],"jracc2023-p1":[10],"eoro2025":[10,11],"ras2016":[10],"ras2015":[10],"cet2022sr-134b":[10],"cet2024grad2-a11":[10],"cet2024grad2-a17":[10],"reet2022-l1":[10],"reet2022-l2sst":[10],"cet2022sr-134a":[10,11],"cet2022sr-134c":[11],"cet2022sr-134d":[11],"reet2022-l2scimath":[11],"reet2022-l2hindi":[11],"reet2022-l2sanskrit":[11],"reet2022-l2english":[11],"ras2013o":[11],"ras2013d":[11],"jracc2023-p2":[11],"cet2022sr-134e":[12],"cet2022sr-134f":[12],"reet2022-l2urdu":[12],"reet2022-l2punjabi":[12],"reet2022-l2sindhi":[12],"cet2024grad-b23":[12],"cet2024sr-r15":[12],"cet2024sr-t19":[12],"cet2024sr-p12":[12,13],"cet2024sr-v23":[13],"sr-teacher-2024-gka":[13],"protection-officer-2024-gs":[13],"computor2021-105":[13],"supervisor2026-4hj3":[13],"cond2025":[13],"agri2024":[13],"sr-teacher-2024-gkc":[13],"sr-teacher-2024-gkd":[13],"librarian-g3-2024-p1":[13],"agri23-77":[13],"fourth56hh":[14],"asst-prof-2023-gs3":[14],"hostel-2016":[14],"fourtha23z":[14],"fourthdb29":[14],"fourthjk1":[14],"deputy-jailor-2024-p1":[14],"deputy-jailor-2024-p2":[14],"cho2024":[14,15],"computor2024":[15,18],"steno2024s1":[15],"tpa2015":[15],"ra2016":[15],"geo2015":[15],"agri2021":[15],"ldc2024p1":[15,16],"supw2024b62":[15,16],"srt2022c":[15],"srt2018a":[15],"sl2018a":[16],"sl2018c":[16],"ldc2024p2":[16],"rpsc-st22a-re":[16],"rpsc-sl22b":[16],"rpsc-sl18b":[16],"vanpal2020s1":[16],"vanpal2020s2":[16],"st24b":[16],"tax2018p1":[16,18],"tax2018p2":[16,18],"ldc2018p1":[16,18],"lsa2022":[16,17],"lab2022sci-p2":[16,17,18],"lsa2025":[16],"srt2018b":[16],"srt2022b":[16],"srt2022d":[16],"so2023":[16],"pti2011":[16],"sl2024b":[16,17],"steno2024p2":[16],"agrisup2018":[16],"lsa2025-m002":[16],"lsa2025-m003":[16],"lsa2025-m004":[16],"lsa2025-m005":[16],"lsa2025-m006":[16],"lsa2025-m007":[16],"lsa2025-m008":[16],"lsa2025-m009":[16],"lsa2025-m010":[16],"lsa2025-m011":[16],"lsa2025-m012":[16],"lsa2025-m013":[16],"lsa2025-m014":[16],"lsa2025-m015":[16],"lsa2025-m016":[16],"lsa2025-m017":[16],"lsa2025-m018":[16],"lsa2025-m019":[16],"lsa2025-m021":[16],"lsa2025-m022":[16],"lsa2025-m023":[16],"lsa2025-m024":[16],"lsa2025-m025":[16],"lsa2025-m026":[16],"lsa2025-m027":[16],"lsa2025-m028":[16],"lsa2025-m030":[16],"lsa2025-m031":[16],"lsa2025-m032":[16],"lsa2025-m033":[16],"lsa2025-m034":[16],"lsa2025-m035":[16],"lsa2025-m036":[16],"lsa2025-m037":[16],"lsa2025-m038":[16],"lsa2025-m039":[16],"lsa2025-m040":[16],"lsa2025-m041":[16],"lsa2025-m042":[16],"lsa2025-m043":[16],"lsa2025-m044":[16],"lsa2025-m045":[16],"lsa2025-m046":[16],"lsa2025-m047":[16],"lsa2025-m048":[16],"lsa2025-m049":[16],"lsa2025-m050":[16],"lsa2025-m139":[16],"lsa2025-m141":[16],"lsa2025-m142":[16],"lsa2025-m143":[16],"lsa2025-m144":[16],"lsa2025-m145":[16],"lsa2025-m146":[16],"lsa2025-m147":[16],"lsa2025-m148":[16],"lsa2025-m149":[16],"lsa2025-m150":[16],"lsa2025-m051":[16],"lsa2025-m052":[16],"lsa2025-m053":[16],"lsa2025-m054":[16],"lsa2025-m055":[16],"lsa2025-m056":[16],"lsa2025-m057":[16],"lsa2025-m058":[16],"lsa2025-m059":[16],"lsa2025-m060":[16],"lsa2025-m061":[16],"lsa2025-m062":[16],"lsa2025-m063":[16],"lsa2025-m064":[16],"lsa2025-m065":[16],"lsa2025-m066":[16],"lsa2025-m068":[16],"lsa2025-m069":[16],"lsa2025-m070":[16],"lsa2025-m071":[16],"lsa2025-m072":[16],"lsa2025-m073":[16],"lsa2025-m074":[16],"lsa2025-m075":[16],"lsa2025-m076":[16],"lsa2025-m077":[16],"lsa2025-m078":[16],"lsa2025-m079":[16],"lsa2025-m080":[16],"lsa2025-m081":[16],"lsa2025-m082":[16],"lsa2025-m083":[16],"lsa2025-m084":[16],"lsa2025-m085":[16],"lsa2025-m086":[16],"lsa2025-m088":[16],"lsa2025-m089":[16],"lsa2025-m090":[16],"lsa2025-m091":[16],"lsa2025-m092":[16],"lsa2025-m093":[16],"lsa2025-m094":[16],"lsa2025-m095":[16],"lsa2025-m096":[16],"lsa2025-m097":[16],"lsa2025-m098":[16],"lsa2025-m099":[16],"lsa2025-m100":[16],"lsa2025-m101":[16],"lsa2025-m102":[16],"lsa2025-m103":[16],"lsa2025-m104":[16],"lsa2025-m105":[16],"lsa2025-m106":[16],"lsa2025-m107":[16],"lsa2025-m108":[16],"lsa2025-m109":[16],"lsa2025-m110":[16],"lsa2025-m111":[16],"lsa2025-m112":[16],"lsa2025-m113":[16],"lsa2025-m114":[16],"lsa2025-m115":[16],"lsa2025-m116":[16],"lsa2025-m117":[16],"lsa2025-m118":[16],"lsa2025-m119":[16],"lsa2025-m120":[16],"lsa2025-m121":[16],"lsa2025-m122":[16],"lsa2025-m123":[16],"lsa2025-m124":[16],"lsa2025-m125":[16],"lsa2025-m126":[16],"lsa2025-m127":[16],"lsa2025-m128":[16],"lsa2025-m129":[16],"lsa2025-m130":[16],"animal2024a13":[17],"supw2019-51":[17],"ras2012":[17],"ras2010":[17],"ras2008":[17],"rpsc-hm2018p1":[17],"si2025p2-0504":[17,18],"animal2024x12":[17],"animal2024c09":[17],"cl2014gs":[17],"sl2025c":[17],"pti2022p1":[17],"fg2022-132a":[17],"lab2026-p2":[18],"animal2024y11":[18],"animal2024b14":[18],"animal2024z10":[18],"ldc2018p2":[18],"supw2024x31":[18],"lab2022geo":[18],"pti2022p2":[18],"pyq-lib-si-2025-p1-hindi":[18],"lab2026geo":[18],"jamadar2025":[19],"si2025p2-0604":[19],"reet2024l1":[19],"reet2024l2s2":[19],"si2025h0604":[19],"ras2026":[19],"sl2025b":[19],"sl2025d":[19],"si2021re-h":[19],"st2025d":[19],"st2025b":[19],"st2025c":[19],"st2025a":[19],"sl2022c":[19],"sl2022d":[19],"sl2022e":[19],"sl2024c":[19],"sl2024d":[19],"sl2024e":[19],"sci2022p1":[19],"sci2022p2":[19],"sci2026p1":[19],"sci2026p2":[19],"reet2017l1":[19],"reet2017l2":[19]};
  function chunksForQid(id) {
    if (!id) return null;
    var p = id.replace(/-(q|s)?\d+$/, '');
    var idx = CHUNK_MAP[p];
    if (!idx) return null;
    return idx.map(function (i) { return BANK_CHUNKS[i]; });
  }
  function chunkForQid(id) { var c = chunksForQid(id); return c ? c[0] : null; }
  window.chunkForQid = chunkForQid;
  var loadedChunks = {}, chunkPromises = {};
  function loadChunk(src) {
    if (loadedChunks[src]) return Promise.resolve();
    if (chunkPromises[src]) return chunkPromises[src];
    chunkPromises[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + src + '?' + window.DATA_VER;
      s.onload = function () { loadedChunks[src] = true; resolve(); };
      s.onerror = function () { delete chunkPromises[src]; reject(new Error('load failed: ' + src)); };
      document.head.appendChild(s);
    });
    return chunkPromises[src];
  }
  function loadChunks(list) {
    /* Ek saath saare chunk nahi — 4-4 karke, kam network par browser atke nahi */
    var queue = list.slice(), active = 0, done = 0;
    return new Promise(function (resolve, reject) {
      function next() {
        if (done >= list.length) { resolve(buildBank()); return; }
        while (active < 4 && queue.length) {
          active++;
          loadChunk(queue.shift()).then(function () { active--; done++; next(); }, reject);
        }
      }
      if (!list.length) { resolve(buildBank()); return; }
      next();
    });
  }
  window.bankLoaded = function () {
    return BANK_CHUNKS.every(function (c) { return loadedChunks[c]; });
  };
  window.loadBank = function () {
    if (window.bankLoaded()) return Promise.resolve(window.BANK);
    return loadChunks(BANK_CHUNKS);
  };
  /* Sirf diye gaye qids ke chunks load karo (topic test = aam taur par 1-4 chunks) */
  window.loadForQids = function (qids) {
    var need = {}, unknown = false;
    (qids || []).forEach(function (id) {
      if (window.BANK_BY_ID && window.BANK_BY_ID[id]) return;
      var cs = chunksForQid(id);
      if (cs) cs.forEach(function (c) { need[c] = true; }); else unknown = true;
    });
    if (unknown) return window.loadBank();
    var list = Object.keys(need).filter(function (c) { return !loadedChunks[c]; });
    if (!list.length) return Promise.resolve(window.BANK);
    return loadChunks(list);
  };
  /* --- Test-wise chhota pack (v225 smooth, 2026-12-27) ---
     Test khulne par sirf usi test ke prashn + unke Hindi/English
     anuvaad + option-why ek chhoti file (data/testpack/<id>.js,
     beech wala ~43 KB) me aate hain — poora chunk (0.45–2.33 MB,
     mock/topic me 9–16 chunk) aur Hindi filein (2.56 MB) nahi.
     Pack asal bank se auto-banta hai (tools/generate-testpacks.js),
     haath ka data nahi. Merge sirf memory me hai: BANK/BANK_BY_ID me
     prashn, meta test object me qids/note (reference barkarar),
     anuvaad/why map me sirf us test ke hisse. __complete kabhi
     jhootha set nahi hota — poora data chahiye to purana raasta
     (loadBank/loadHindi/loadWhy) waise hi chalega. Student data
     (attempt/progress) isse kabhi chhua/delete nahi hota.
     Pack fail ho (purana cache/offline pehli baar) to bulane wala
     purane chunk raaste par girta hai — test kabhi atakta nahi. */

  /* v322 smooth: test card par ungli/mouse aate hi uska chhota pack
     pehle se prefetch — click ke baad page+pack serial wait ghata.
     Sirf iraada dikhne par, saare test nahi (data bache). Login-gate
     wala test guest ke liye prefetch nahi. */
  var prefetchedPacks = {};
  function prefetchPack(id) {
    if (!id || prefetchedPacks[id]) return;
    if (window.Focus && window.Focus.canStart && !window.Focus.canStart(id)) return;
    prefetchedPacks[id] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch'; l.as = 'script';
    l.href = ROOT + 'data/testpack/' + encodeURIComponent(id) + '.js?' + window.DATA_VER;
    document.head.appendChild(l);
  }
  window.prefetchTestPack = prefetchPack;
  ['pointerover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href*="test.html?id="]') : null;
      if (!a) return;
      var m = /[?&]id=([^&#]+)/.exec(a.getAttribute('href') || '');
      if (m) prefetchPack(decodeURIComponent(m[1]));
    }, { passive: true, capture: true });
  });

  var packPromises = {}, packCovered = {};
  window.packCovers = function (qids) {
    return !!(qids && qids.length && qids.every(function (id) { return packCovered[id]; }));
  };
  window.loadTestPack = function (id) {
    if (!/^[a-z0-9-]+$/.test(String(id || ''))) {
      return Promise.reject(new Error('bad test id'));
    }
    if (packPromises[id]) return packPromises[id];
    packPromises[id] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + 'data/testpack/' + id + '.js?' + window.DATA_VER;
      s.onload = function () {
        var pack = window.__TESTPACK__;
        window.__TESTPACK__ = null;
        if (!pack || pack.id !== id || !pack.test || !Array.isArray(pack.questions) ||
            !Array.isArray(pack.test.qids) ||
            pack.questions.length !== pack.test.qids.length) {
          delete packPromises[id];
          reject(new Error('pack mel nahi khaaya: ' + id));
          return;
        }
        /* v380: pack me purane shaq wale prashn hon to hatao; CET15 me badli prashn lagao */
        var swapMap = window.CET15_SWAP[id] || {};
        pack.questions = pack.questions.filter(function (q) { return !REMOVED_SET[q.id]; });
        Object.keys(swapMap).forEach(function (oldId) {
          var nq = window.CET15_SWAP_Q[swapMap[oldId]];
          if (nq && !pack.questions.some(function (q) { return q.id === nq.id; })) pack.questions.push(nq);
        });
        pack.test.qids = pack.test.qids.map(function (qid) { return swapMap[qid] || qid; })
          .filter(function (qid) { return !REMOVED_SET[qid]; });
        pack.questions.forEach(function (q) { if (window.EXPL_FIX[q.id]) q.explanation = window.EXPL_FIX[q.id]; });
        pack.why = Object.assign({}, pack.why || {}, window.CET15_SWAP_WHY, window.WHY_FIX);
        window.BANK = window.BANK || [];
        window.BANK_BY_ID = window.BANK_BY_ID || {};
        pack.questions.forEach(function (q) {
          if (!window.BANK_BY_ID[q.id]) {
            window.BANK_BY_ID[q.id] = q;
            window.BANK.push(q);
          }
          packCovered[q.id] = 1;
        });
        window.QUESTIONS_HI = Object.assign(window.QUESTIONS_HI || {}, pack.hi || {});
        window.QUESTIONS_EN = Object.assign(window.QUESTIONS_EN || {}, pack.en || {});
        window.OPTION_WHY = Object.assign(window.OPTION_WHY || {}, pack.why || {});
        window.__PACK_WHY_READY__ = true; /* solution ki why pack me hai */
        /* Meta object me qids/note merge — pehle se pakde reference sahi rahein */
        (window.TESTS || []).concat(window.GK_HUB_TESTS || []).forEach(function (t) {
          if (t.id === id && !t.qids) { t.qids = pack.test.qids; t.note = pack.test.note; }
        });
        resolve(pack);
      };
      s.onerror = function () {
        delete packPromises[id];
        reject(new Error('pack load failed: ' + id));
      };
      document.head.appendChild(s);
    });
    return packPromises[id];
  };
  window.bankTotal = function () {
    return window.bankLoaded() ? window.BANK.length
      : (window.BANK_INDEX ? window.BANK_INDEX.total : window.BANK.length);
  };
  /* --- Tests metadata / full lazy-load (2026-12-22 tech) ---
     List/count wale page data/tests-meta.js (184 KB, qids/note nahi,
     qcount+unique sahit) load karte hain; data/tests.js (942 KB) sirf
     coach/test page par pehle se, baaki jagah loadTestsFull() se tabhi
     jab asal qids chahiye (syllabus %, unseen-sort, offline pack).
     Full load par qids/note unhi meta objects me merge hote hain, taaki
     pehle se pakde hue reference (home/tests list) bhi sahi rahein.
     Student data isse kabhi chhua/delete nahi hota. */
  window.testQCount = function (t) {
    if (!t) return 0;
    if (t.qids) return t.qids.length;
    return t.qcount || 0;
  };
  window.TESTS_FULL = !!(window.TESTS && window.TESTS.length && window.TESTS[0].qids);
  var testsFullPromise = null;
  window.loadTestsFull = function () {
    if (window.TESTS_FULL) return Promise.resolve(window.TESTS);
    if (testsFullPromise) return testsFullPromise;
    var meta = window.TESTS || null;
    testsFullPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + 'data/tests.js?' + window.DATA_VER;
      s.onload = function () {
        var full = window.TESTS || [];
        if (meta && meta.length) {
          var byId = {};
          meta.forEach(function (t) { byId[t.id] = t; });
          full.forEach(function (f) {
            var m = byId[f.id];
            if (m) { m.qids = f.qids; m.note = f.note; m.qcount = f.qids.length; }
            else meta.push(f); /* meta stale ho to naya test gayab nahi hoga */
          });
          window.TESTS = meta;
        }
        window.TESTS_FULL = true;
        window.TESTS_META_ONLY = false;
        resolve(window.TESTS);
      };
      s.onerror = function () { testsFullPromise = null; reject(new Error('tests data load failed')); };
      document.head.appendChild(s);
    });
    return testsFullPromise;
  };
  /* Halka lazy data-load (v163 speed): bhaari data file page khulne ke
     baad idle samay me, pehle paint/test shuruaat roke bina. Ek file ek
     hi baar; fail ho to chup-chaap (feature guarded hai, data surakshit). */
  var lazyDataPromises = {};
  window.loadDataLazy = function (src) {
    if (lazyDataPromises[src]) return lazyDataPromises[src];
    lazyDataPromises[src] = new Promise(function (resolve) {
      var go = function () {
        var s = document.createElement('script');
        s.src = ROOT + src + '?' + window.DATA_VER;
        s.onload = function () { resolve(true); };
        s.onerror = function () { delete lazyDataPromises[src]; resolve(false); };
        document.head.appendChild(s);
      };
      if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 });
      else setTimeout(go, 600);
    });
    return lazyDataPromises[src];
  };
  /* Ginati ka EK source: SITE_COUNTS (auto-generated) + asal test data se
     gin kar. Haath se likhi stale ginati (purana CA/GK pool) kahin nahi. */
  window.hubUniqueQ = function (hub) {
    var seen = {}, n = 0;
    (window.GK_HUB_TESTS || []).forEach(function (t) {
      if (t.hub !== hub) return;
      (t.qids || []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; n++; } });
    });
    return n;
  };
  window.caCounts = function () {
    var tests = window.TESTS || [];
    var months = tests.filter(function (t) { return /^ca-\d{4}-\d\d$/.test(t.id); })
      .sort(function (a, b) { return a.id.localeCompare(b.id); });
    var mixed = tests.filter(function (t) { return /^ca-mixed-/.test(t.id); });
    var pyqTopic = tests.filter(function (t) {
      return t.subject === 'current' && t.id.indexOf('ca-') !== 0;
    });
    var uniq = {};
    months.forEach(function (t) { (t.qids || []).forEach(function (id) { uniq[id] = 1; }); });
    /* Meta page par qids nahi: SITE_COUNTS asal ginati hai; woh bhi na ho
       to month qcount ka jod (mahine aapas me dohraate nahi — data se
       jaancha: 309 slot = 309 unique). */
    var total = (window.SITE_COUNTS && window.SITE_COUNTS.caTotal) ||
      Object.keys(uniq).length ||
      months.reduce(function (a, t) { return a + window.testQCount(t); }, 0);
    var MN = ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
    function mLabel(id) { var p = id.split('-'); return MN[(+p[2]) - 1] + ' ' + p[1]; }
    var latest = months.length ? months[months.length - 1] : null;
    var now = new Date();
    var latestRunning = !!latest && latest.id ===
      'ca-' + now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    return {
      total: total, months: months.length, mixed: mixed.length,
      caTests: months.length + mixed.length,
      pyqTopic: pyqTopic.length,
      pyqTopicQ: pyqTopic.reduce(function (a, t) { return a + window.testQCount(t); }, 0),
      range: months.length ? (mLabel(months[0].id) + '–' + mLabel(latest.id)) : '',
      latestLabel: latest ? mLabel(latest.id) : '',
      latestQ: latest ? window.testQCount(latest) : 0,
      latestRunning: latestRunning
    };
  };
  window.caNote = function () {
    var c = window.caCounts();
    return 'Current Affairs: कुल ' + c.total + ' अलग प्रश्न — ' + c.months +
      ' महीना-वार test और ' + c.mixed + ' मिक्स्ड mock में (मिक्स्ड mock में ' +
      'उन्हीं प्रश्नों का दोहराव है, नए प्रश्न नहीं जुड़ते)। इससे अलग ' +
      c.pyqTopic + ' PYQ करेंट-अफेयर्स topic test (' + c.pyqTopicQ +
      ' प्रश्न) भी हैं • ' + c.range +
      (c.latestRunning ? ' (' + c.latestLabel + ' अभी चल रहा है, ' + c.latestQ + ' प्रश्न)' : '') +
      ' • हर सोमवार नया महीना जुड़ता है, पुराना महीना हटता है';
  };
  window.subjectCount = function (s) {
    /* GK hub card = hub mock me asal alag prashn (data se gina, pool label nahi);
       CA card = SITE_COUNTS.caTotal. */
    if (s === 'rajasthan-gk') return window.hubUniqueQ('rajasthan');
    if (s === 'india-gk') return window.hubUniqueQ('india');
    if (s === 'current') return window.caCounts().total;
    if (window.bankLoaded()) return window.BANK.filter(function (q) { return q.subject === s; }).length;
    return (window.BANK_INDEX && window.BANK_INDEX.bySubject[s]) || 0;
  };

  /* --- Per-question English (PYQ + Current Affairs; lazy data file) --- */
  var enPromise = null;
  window.englishLoaded = function () { return !!window.QUESTIONS_EN; };
  window.loadEnglish = function () {
    if (window.QUESTIONS_EN && window.__enComplete) return Promise.resolve(window.QUESTIONS_EN);
    if (enPromise) return enPromise;
    enPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + 'data/questions-en.js?' + window.DATA_VER;
      s.onload = function () { window.__enComplete = true; resolve(window.QUESTIONS_EN || {}); };
      s.onerror = function () { enPromise = null; reject(new Error('English data load failed')); };
      document.head.appendChild(s);
    });
    return enPromise;
  };
  /* English version mile to {q, options}, warna null (imaandar label ke liye).
     PYQ ka stored text pehle se English hai (asli paper bilingual tha);
     data/questions-en.js mein Hindi PYQ + CA ke anuvaad hain. */
  /* Stored text pehle se shudh English hai (Devanagari 0, Roman-Hindi shabd nahi)
     to wahi English hai — alag anuvaad file me dohraane ki zaroorat nahi.
     Isse English-stored asal PYQ English mode me aa jaate hain. */
  var HINGLISH = /\b(kya|kaun|kahan|kab|kyon|kyun|hai|hain|tha|thi|mein|ka|ki|ke|ko|se|par|aur|nahi|hota|hoti|hote|karein|karna|batao|nimn|upar|neeche|sahi|galat|chunein|likha|diya|gaya|gayi|wala|wali|bhi|toh|agar|jab|tab|kitna|kitni|kaunsa|kaunsi)\b/i;
  function storedEnglish(q) {
    var txt = (q.q || '') + ' ' + (q.options || []).join(' ');
    if (/[\u0900-\u097F]/.test(txt)) return false;
    if ((txt.match(/[A-Za-z]/g) || []).length < 15) return false;
    return !HINGLISH.test(q.q || '');
  }
  window.storedEnglish = storedEnglish;
  window.enFor = function (q) {
    if (!q) return null;
    var map = window.QUESTIONS_EN || {};
    if (map[q.id]) return map[q.id];
    if (q.lang === 'hi') return null;
    if (storedEnglish(q)) return { q: q.q, options: q.options };
    return null;
  };
  window.hasEnglish = function (q) {
    if (!q) return false;
    if (window.QUESTIONS_EN && window.QUESTIONS_EN[q.id]) return true;
    if (q.id && q.id.indexOf('ca-') === 0) return true; /* CA ke anuvaad file me hain */
    if (q.lang === 'hi') return false;
    return storedEnglish(q);
  };

  /* --- Per-question Hindi (English-stored PYQ ka Hindi anuvaad; lazy 4 files) ---
     Hindi-first site: English me stored asal PYQ Hindi mode me anuvaad ke
     saath dikhega. English vishay ke prashn English me hi rahenge (vishay
     hi English hai), unka anuvaad nahi banaya gaya. */
  var hiPromise = null;
  window.hindiLoaded = function () { return !!window.QUESTIONS_HI; };
  window.loadHindi = function () {
    if (window.QUESTIONS_HI && window.QUESTIONS_HI.__complete) return Promise.resolve(window.QUESTIONS_HI);
    if (hiPromise) return hiPromise;
    hiPromise = Promise.all([1, 2, 3, 4].map(function (n) {
      return new Promise(function (resolve, reject) {
        var sc = document.createElement('script');
        sc.src = ROOT + 'data/questions-hi-' + n + '.js?' + window.DATA_VER;
        sc.onload = resolve;
        sc.onerror = function () { reject(new Error('Hindi data load failed')); };
        document.head.appendChild(sc);
      });
    })).then(function () {
      window.QUESTIONS_HI = window.QUESTIONS_HI || {};
      window.QUESTIONS_HI.__complete = true;
      return window.QUESTIONS_HI;
    }).catch(function (e) { hiPromise = null; throw e; });
    return hiPromise;
  };
  window.hiFor = function (q) {
    if (!q || q.subject === 'english') return null;
    var map = window.QUESTIONS_HI || {};
    return map[q.id] || null;
  };
  /* Hindi mode me dikhane wala roop: anuvaad mile to wahi, warna asal text */
  window.displayQ = function (q) {
    var hi = window.hiFor ? window.hiFor(q) : null;
    return hi ? { q: hi.q, options: hi.options } : { q: q.q, options: q.options };
  };

  /* --- Storage: attempts + wrong notebook --- */
  var KEY = 'ssca_attempts_v1', WKEY = 'ssca_wrong_v1', SKEY = 'ssca_skipped_v1';
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  window.Store = {
    attempts: function () { return read(KEY, []); },
    addAttempt: function (a) {
      var all = read(KEY, []);
      if (a.attemptId && all.some(function (x) { return x.attemptId === a.attemptId; })) return false; /* pehle se save */
      all.push(a); if (all.length > 500) all = all.slice(-500);
      if (!write(KEY, all)) { /* quota: purane aadhe hata kar ek baar aur */
        all = all.slice(-150);
        if (!write(KEY, all)) return null; /* save nahi hua — caller chetaavni de */
      }
      var back = read(KEY, []); /* read-back pushti: chup-chaap kho na jaaye */
      return (!a.attemptId || back.some(function (x) { return x.attemptId === a.attemptId; })) ? true : null;
    },
    bestFor: function (testId) {
      var best = null;
      read(KEY, []).forEach(function (a) {
        if (a.testId === testId && (best === null || a.percent > best.percent)) best = a;
      });
      return best;
    },
    attemptsFor: function (testId) { return read(KEY, []).filter(function (a) { return a.testId === testId; }); },
    wrongIds: function () { return read(WKEY, []); },
    addWrong: function (ids) {
      var cur = read(WKEY, []);
      ids.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
      write(WKEY, cur);
    },
    removeWrong: function (ids) { write(WKEY, read(WKEY, []).filter(function (id) { return ids.indexOf(id) === -1; })); },
    clearWrong: function () { write(WKEY, []); },
    skippedIds: function () { return read(SKEY, []); },
    addSkipped: function (ids) {
      var cur = read(SKEY, []);
      ids.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
      write(SKEY, cur);
    },
    removeSkipped: function (ids) { write(SKEY, read(SKEY, []).filter(function (id) { return ids.indexOf(id) === -1; })); },
    clearSkipped: function () { write(SKEY, []); }
  };

  /* Dekhe hue prashn (coach seen map) — mock unseen-first + asal unique ginati */
  var seenCacheRaw = null, seenCacheMap = {};
  window.seenIds = function () {
    var raw = null;
    try { raw = localStorage.getItem('ssca_seen_v1'); } catch (e) {}
    if (raw === seenCacheRaw) return seenCacheMap;
    seenCacheRaw = raw;
    var m = read('ssca_seen_v1', {});
    seenCacheMap = (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
    return seenCacheMap;
  };
  window.testUniqueUnseen = function (t) {
    /* Meta-only test (qids load nahi): total/unique meta se pakke hain.
       Unseen tabhi pakka jab student ne kuch dekha hi nahi (seen khaali);
       warna andaz nahi — unseen/seen null, card woh hissa nahi dikhayega.
       Asal unseen chahiye to pehle loadTestsFull(). */
    if (t && !t.qids && t.qcount != null) {
      var seenMap = window.seenIds();
      var seenEmpty = !Object.keys(seenMap).length;
      var uniqN = t.unique != null ? t.unique : t.qcount;
      return { total: t.qcount, unique: uniqN,
        unseen: seenEmpty ? uniqN : null, seen: seenEmpty ? 0 : null, partial: !seenEmpty };
    }
    var qids = (t && t.qids) || [];
    var uniq = {}, seen = window.seenIds(), unseen = 0, seenCount = 0;
    qids.forEach(function (id) {
      if (uniq[id]) return;
      uniq[id] = 1;
      if (seen[id]) seenCount++; else unseen++;
    });
    return { total: qids.length, unique: Object.keys(uniq).length, unseen: unseen, seen: seenCount };
  };

  window.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  window.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(x) { return (x < 10 ? '0' : '') + x; }
    return h > 0 ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
  };
  window.subjectLabel = function (s) { return (window.SUBJECTS[s] || {}).label || s; };


  /* --- Progress backup export/import (all ssca_* keys) --- */
  var BACKUP_KEYS = ['ssca_attempts_v1', 'ssca_wrong_v1', 'ssca_skipped_v1', 'ssca_prefs_v1',
    'ssca_coach_profile_v1', 'ssca_coach_diagnostic_v1', 'ssca_revision_v1', 'ssca_seen_v1',
    'ssca_mission_v1', 'ssca_typing_v1', 'ssca_revision_done_v1', 'ssca_last_backup_v1',
    'ssca_master_v1', 'ssca_reports_v1', 'ssca_flash_v1', 'ssca_roz20_v1', 'ssca_target_pct_v1',
    'ssca_attempt_inprogress_v1', 'ssca_exam_date_v1', 'ssca_offline_packs_v1', 'ssca_typing_last_passage_v1',
    'ssca_done_qids_v1', 'ssca_answered_qids_v1', 'ssca_last_time_analysis_v1', 'ssca_my_exam_v1',
    'ssca_daily_mission_v1', 'ssca_hour_plan_v1', 'ssca_install_dismissed_v1', 'ssca_galti_v1',
    'ssca_profile_v1', 'ssca_notes_bookmarks_v1', 'ssca_omr_answers_v1'];
  window.Backup = {
    keys: BACKUP_KEYS,
    exportData: function () {
      var data = {};
      BACKUP_KEYS.forEach(function (k) {
        var v = read(k, null);
        if (v != null) data[k] = v;
      });
      write('ssca_last_backup_v1', Date.now());
      return { app: 'suchna-sahayak-anudeshak-test-series', version: 1, exportedAt: new Date().toISOString(), data: data };
    },
    /* XSS suraksha (v398 audit): backup code/file kisi aur ka bhi ho sakta
       hai — import hua data seedha localStorage me jaakar innerHTML me
       dikhta hai. Isliye sankhya-wale field hamesha asal number banein
       (score me '<img onerror>' jaisi string kabhi na ghuse), aur
       __proto__/constructor jaise khatarnak key hat jayein. Naam/title
       jaise text field waise hi rahenge — dikhane ki jagah esc() hai. */
    sanitizeImported: function (v, depth) {
      var NUM = { score: 1, maxScore: 1, percent: 1, accuracy: 1, correct: 1,
        wrong: 1, skipped: 1, e: 1, eMarked: 1, blank: 1, at: 1, timeTaken: 1,
        totalSec: 1, wpm: 1, grossWpm: 1, acc: 1, total: 1, stage: 1,
        stages: 1, lapses: 1, streak: 1, rounds: 1, best: 1, win: 1, loss: 1,
        draw: 1, rank: 1, n: 1, sec: 1, qTimeSum: 1, otherSec: 1, used: 1,
        answered: 1, myScore: 1, hours: 1, targetPct: 1, savedAt: 1 };
      function walk(x, d) {
        if (!x || typeof x !== 'object' || d > 8) return x;
        if (Array.isArray(x)) return x.map(function (i) { return walk(i, d + 1); });
        var out = {};
        Object.keys(x).forEach(function (k) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
          if (NUM[k]) { var num = Number(x[k]); out[k] = isFinite(num) ? num : 0; }
          else out[k] = walk(x[k], d + 1);
        });
        return out;
      }
      return walk(v, depth || 0);
    },
    importData: function (obj) {
      if (!obj || typeof obj !== 'object') throw new Error('फ़ाइल में सही आँकड़े नहीं मिले — यह सुरक्षा-प्रति वाली फ़ाइल नहीं लगती।');
      if (obj.app !== 'suchna-sahayak-anudeshak-test-series') {
        throw new Error('यह इस website की सुरक्षा-प्रति वाली फ़ाइल नहीं है।');
      }
      if (!obj.data || typeof obj.data !== 'object') throw new Error('सुरक्षा-प्रति वाली फ़ाइल खाली है — उसमें प्रगति के आँकड़े नहीं हैं।');
      var ARRAY_KEYS = { ssca_attempts_v1: 1, ssca_wrong_v1: 1, ssca_skipped_v1: 1, ssca_reports_v1: 1 };
      BACKUP_KEYS.forEach(function (k) {
        var v = obj.data[k]; if (v == null) return;
        if (ARRAY_KEYS[k] && !Array.isArray(v)) throw new Error('सुरक्षा-प्रति खराब है: ' + k + ' सही रूप में नहीं है।');
        if (!ARRAY_KEYS[k] && typeof v !== 'object' && typeof v !== 'number' && typeof v !== 'string') throw new Error('सुरक्षा-प्रति खराब है: ' + k);
      });
      var known = BACKUP_KEYS.filter(function (k) { return obj.data[k] != null; });
      if (!known.length) throw new Error('सुरक्षा-प्रति वाली फ़ाइल में पहचानने योग्य प्रगति के आँकड़े नहीं मिले।');
      var current = {};
      BACKUP_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) current[k] = v; });
      var imported = {};
      BACKUP_KEYS.forEach(function (k) { if (obj.data[k] != null) imported[k] = window.Backup.sanitizeImported(obj.data[k]); });
      var merged = (window.Coach && window.Coach.mergeBackup)
        ? window.Coach.mergeBackup(current, imported)
        : Object.assign({}, imported, current);
      Object.keys(merged).forEach(function (k) { write(k, merged[k]); });
      merged.__importedKeys = known.length; merged.__exportedAt = obj.exportedAt || null; return merged;
    },
    lastBackup: function () { return read('ssca_last_backup_v1', 0) || 0; },
    /* Copy-paste backup code — dusre phone/domain par bina file ke le jaane ke liye */
    exportCode: function () {
      var json = JSON.stringify(window.Backup.exportData());
      return 'PYQG.' + btoa(unescape(encodeURIComponent(json)));
    },
    importCode: function (code) {
      code = String(code || '').trim();
      if (code.indexOf('PYQG.') !== 0 && code.indexOf('SSCA1.') !== 0) throw new Error('यह सही सुरक्षा-कोड नहीं है (PYQG. से शुरू होना चाहिए)।');
      var json;
      try { json = decodeURIComponent(escape(atob(code.slice(code.indexOf('.')+1)))); }
      catch (e) { throw new Error('सुरक्षा-कोड अधूरा या खराब है — पूरा कोड दोबारा नकल करो।'); }
      return window.Backup.importData(JSON.parse(json));
    }
  };

  /* --- Progress Vault: IndexedDB mirror ---
     localStorage clear ho jaye to IndexedDB se progress wapas; dono jagah
     copy rehti hai. Server/login ab bhi nahi hai — ye usi device ki suraksha hai. */
  window.ProgressVault = (function () {
    var DB = 'ssca-progress-vault', STORE = 'kv', KEY = 'backup-v1';
    var _idb=false; try{_idb=!!window.indexedDB;}catch(e){} var status = { supported: _idb, mirroredAt: 0, restored: false, persisted: null };
    function open() {
      return new Promise(function (resolve, reject) {
        if (!window.indexedDB) return reject(new Error('no idb'));
        var req = indexedDB.open(DB, 1);
        req.onupgradeneeded = function () { req.result.createObjectStore(STORE); };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    }
    function snapshot() {
      var data = {};
      BACKUP_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) data[k] = v; });
      return { app: 'suchna-sahayak-anudeshak-test-series', version: 1, exportedAt: new Date().toISOString(), data: data };
    }
    function mirror() {
      var snap = snapshot();
      if (!Object.keys(snap.data).length) return Promise.resolve(false);
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(snap, KEY);
          tx.oncomplete = function () { status.mirroredAt = Date.now(); db.close(); resolve(true); };
          tx.onerror = function () { db.close(); resolve(false); };
        });
      }).catch(function () { return false; });
    }
    function restoreIfEmpty() {
      if (read('ssca_attempts_v1', []).length || read('ssca_coach_profile_v1', null)) return Promise.resolve(false);
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var req = db.transaction(STORE).objectStore(STORE).get(KEY);
          req.onsuccess = function () {
            db.close();
            var snap = req.result;
            if (snap && snap.data && Object.keys(snap.data).length) {
              try { window.Backup.importData(snap); status.restored = true; resolve(true); return; } catch (e) {}
            }
            resolve(false);
          };
          req.onerror = function () { db.close(); resolve(false); };
        });
      }).catch(function () { return false; });
    }
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().then(function (p) { status.persisted = p; }).catch(function () {});
    }
    restoreIfEmpty().then(function (restored) {
      try {
        if (restored && !sessionStorage.getItem('ssca_vault_restored')) {
          sessionStorage.setItem('ssca_vault_restored', '1'); location.reload(); return;
        }
      } catch (e) {}
      mirror();
    }).catch(function () { mirror(); });
    var mirrorTimer = null;
    function scheduleMirror() { clearTimeout(mirrorTimer); mirrorTimer = setTimeout(mirror, 1500); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) mirror(); });
    window.addEventListener('beforeunload', function () { mirror(); });
    setInterval(scheduleMirror, 60000);
    return { status: status, mirrorNow: mirror };
  })();

  /* Best-score label that stays honest when a test's question count changed */
  window.bestLabel = function (best, test) {
    if (!best) return '';
    var base = window.esc(best.score) + '/' + window.esc(best.maxScore) + ' (' + window.esc(best.percent) + '%)';
    if (test && best.maxScore !== test.marks) {
      base += ' — पुराने ' + window.esc(best.maxScore) + '-अंक संस्करण में; अब test ' + window.esc(test.marks) + ' अंक का है';
    }
    return base;
  };

  /* --- Preferences: theme, font size, UI language (persisted) --- */
  var PKEY = 'ssca_prefs_v1';
  var prefs = read(PKEY, {}) || {};
  prefs.theme = (prefs.themeChosen && (prefs.theme === 'dark' || prefs.theme === 'sepia')) ? prefs.theme : 'light'; /* halki theme default (Vishal 26-12-2026 raat); student khud chune to wahi barkarar */
  prefs.font = [0.85, 0.92, 1, 1.14, 1.28].indexOf(prefs.font) !== -1 ? prefs.font : 1;
  prefs.lang = 'hi'; /* v300: English screen toggle hataya — aadha-adhura tha, mishran lagta tha */
  prefs.qlang = prefs.qlang === 'en' ? 'en' : 'hi';
  prefs.simple = prefs.simple === true; /* saral mode opt-in: chalu ho to asal me panel chhupe */
  window.Prefs = {
    get: function () { return prefs; },
    set: function (patch) {
      Object.keys(patch).forEach(function (k) { prefs[k] = patch[k]; });
      if (Object.prototype.hasOwnProperty.call(patch, 'theme')) prefs.themeChosen = true;
      write(PKEY, prefs); applyPrefs();
    }
  };
  function applyPrefs() {
    var r = document.documentElement;
    r.setAttribute('data-theme', prefs.theme);
    r.setAttribute('lang', prefs.lang === 'en' ? 'en' : 'hi');
    r.style.setProperty('--fs', prefs.font);
    if (document.body) document.body.classList.toggle('simple-mode', !!prefs.simple);
  }
  applyPrefs();

  /* UI labels only — questions/notes stay Hindi (technical terms already English) */
  var I18N = {
    home: ['Home', 'Home'], coach: ['चयन कोच', 'Selection Coach'],
    tests: ['test series', 'Test Series'], pyq: ['PYQ (पिछले पेपर)', 'PYQ Papers'],
    analysis: ['PYQ विश्लेषण', 'PYQ Analysis'],
    syllabus: ['syllabus', 'Syllabus'], progress: ['मेरी प्रगति', 'My Progress'],
    tagline: ['जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।', 'जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।'],
    notebook: ['गलती register', 'Error Notebook'],
    loading: ['load हो रहा है…', 'Loading…'],
    today: ['आज की पढ़ाई', 'Today'], revision: ['दोहराव', 'Revision'],
    notes: ['80/20 notes', '80/20 Notes'], gkhub: ['GK केंद्र', 'GK Hub'],
    ca: ['Current Affairs', 'Current Affairs'], omr: ['OMR जाँच', 'OMR Checker'],
    mypadhai: ['मेरी पढ़ाई', 'My Study'], search: ['खोजो', ' Search'],
    menu: ['☰ मेनू', '☰ Menu'], myexam: ['मेरी भर्ती', 'My Exam'], todayShort: ['आज', 'Today']
  };
  window.t = function (key) {
    var e = I18N[key]; if (!e) return key;
    return prefs.lang === 'en' ? e[1] : e[0];
  };
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var e = I18N[el.getAttribute('data-i18n')];
    if (e) el.textContent = prefs.lang === 'en' ? e[1] : e[0];
  });

  /* Shared dynamic-test launcher (coach / sprint / bridge) */
  window.launchCoachTest = function (kind, title, questions, minutes, negative, note, carry) {
    var test = {
      id: 'coach-' + kind, title: title, type: 'coach', exam: 'both', subject: null,
      paper: 'चयन कोच', qids: questions.map(function (q) { return q.id; }),
      marks: questions.length, minutes: minutes, negative: negative, perQ: 1,
      coachKind: kind, note: note || ''
    };
    try { sessionStorage.setItem('ssca_dynamic_test', JSON.stringify(test)); } catch (e) {}
    /* v413 homepage halka: carry pack (prashn + Hindi/English/why) saath
       bhejo to test page chunk/Hindi/why file download nahi karta.
       Carry na ho to purana pack hatao — galat test par na lage.
       SessionStorage fail ho jaye to test page purane raaste se khulega. */
    try {
      if (carry && Array.isArray(carry.questions) && carry.questions.length) {
        sessionStorage.setItem('ssca_dynamic_pack', JSON.stringify({
          qids: test.qids, questions: carry.questions,
          hi: carry.hi || {}, en: carry.en || {}, why: carry.why || {}
        }));
      } else {
        sessionStorage.removeItem('ssca_dynamic_pack');
      }
    } catch (e) {
      try { sessionStorage.removeItem('ssca_dynamic_pack'); } catch (e2) {}
    }
    location.href = 'test.html?id=coach-' + kind;
  };

  /* Carry pack test page par lagao (attempt.js bootOldWay se).
     Qids bilkul mel khayein tabhi true; warna false aur purana
     chunk + Hindi raasta — test kabhi atakta nahi. Merge testpack
     jaisa hi hai: BANK/BANK_BY_ID, anuvaad, why, packCovered. */
  window.loadDynamicPack = function (qids) {
    try {
      if (!qids || !qids.length) return false;
      var pack = JSON.parse(sessionStorage.getItem('ssca_dynamic_pack') || 'null');
      if (!pack || !Array.isArray(pack.questions) || !Array.isArray(pack.qids) ||
          pack.qids.length !== qids.length || pack.questions.length !== qids.length) {
        return false;
      }
      var want = {}, byId = {};
      qids.forEach(function (id) { want[id] = 1; });
      for (var i = 0; i < pack.questions.length; i++) {
        var q = pack.questions[i];
        if (!q || !want[q.id] || byId[q.id] || REMOVED_SET[q.id] ||
            !Array.isArray(q.options) || typeof q.answer !== 'number' ||
            q.answer < 0 || q.answer >= q.options.length) return false;
        byId[q.id] = q;
      }
      window.BANK = window.BANK || [];
      window.BANK_BY_ID = window.BANK_BY_ID || {};
      pack.questions.forEach(function (q) {
        if (window.EXPL_FIX[q.id]) q.explanation = window.EXPL_FIX[q.id];
        if (!window.BANK_BY_ID[q.id]) {
          window.BANK_BY_ID[q.id] = q;
          window.BANK.push(q);
        }
        packCovered[q.id] = 1;
      });
      window.QUESTIONS_HI = Object.assign(window.QUESTIONS_HI || {}, pack.hi || {});
      window.QUESTIONS_EN = Object.assign(window.QUESTIONS_EN || {}, pack.en || {});
      window.OPTION_WHY = Object.assign(window.OPTION_WHY || {}, pack.why || {},
        window.WHY_FIX || {});
      window.__PACK_WHY_READY__ = true; /* solution ki why pack me hai */
      return true;
    } catch (e) { return false; }
  };


  /* --- Ginati ka EK auto-source (data/site-counts.js, tools/generate-site-data.js se banta hai).
     Haath se likhi ginati kahin nahi — [data-count] wale tatva yahin se bharte hain. --- */
  window.fmtNum = function (n) { return Number(n || 0).toLocaleString('en-IN'); };
  window.fillCounts = function () {
    var c = window.SITE_COUNTS; if (!c) return;
    var map = { total: c.total, pyqTotal: c.pyqTotal, caTotal: c.caTotal, testsTotal: c.testsTotal,
      topicTests: c.byType.topic, mockTests: c.byType.mock, pyqPapers: c.byType.pyq,
      freeTests: c.freeTests, loginTests: c.loginTests,
      libraryPapers: c.pyqByExam.library, policePapers: c.pyqByExam.police,
      patwarPapers: c.pyqByExam.patwar, vdoPapers: c.pyqByExam.vdo };
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var v = map[el.getAttribute('data-count')];
      if (v != null) el.textContent = window.fmtNum(v);
    });
    document.querySelectorAll('[data-exam-pyq]').forEach(function (el) {
      var v = c.pyqByExam && c.pyqByExam[el.getAttribute('data-exam-pyq')];
      if (v != null) el.textContent = window.fmtNum(v);
    });
  };
  if (!window.SITE_COUNTS) {
    var sc = document.createElement('script');
    sc.src = ROOT + 'data/site-counts.js?' + window.SITE_VER;
    sc.onload = function () { window.fillCounts(); };
    document.head.appendChild(sc);
  }

  /* --- Header / footer --- */
  var page = (location.pathname.split('/').pop() || 'index.html');
  var examParam = null;
  try { examParam = new URLSearchParams(location.search).get('exam'); } catch (e) {}
  function navLink(href, label, forceActive) {
    var base = href.split('#')[0].split('?')[0];
    var active = forceActive != null ? forceActive :
      (page === base || (page === '' && base === 'index.html') ||
      (page === 'test.html' && base === 'tests.html'));
    return '<a href="' + ROOT + href + '"' +
      (active ? ' class="active" aria-current="page"' : '') + '>' + label + '</a>';
  }
  /* 5 mukhya raste: har page par ek jaise; active sirf asal page par.
     Bharti link: chuni bharti ho to usi ka hub, na ho to vacancy.html
     par 23 bharti chunav suchi (v243) — active sirf vacancy page par. */
  function mainNavLinks(bottom) {
    /* v246 app jaisa tab bar (Vishal FINAL): Ghar | Yojana | Padhai |
       Abhyaas | Test | Galti | Mock | Meri Report — har tab asal page
       par, koi demo nahi. Bharti chunav Ghar ke card grid + menu me hai. */
    function ico(paths) {
      return '<span class="bn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg></span>';
    }
    var icons = {
      ghar: ico('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'),
      yojana: ico('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>'),
      padhai: ico('<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Z"/><path d="M12 6v14"/>'),
      abhyaas: ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
      test: ico('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
      galti: ico('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>'),
      mock: ico('<path d="M9 2h6M12 2v3"/><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/>'),
      report: ico('<path d="M5 20v-9M12 20V4M19 20v-6"/><path d="M3 20h18"/>'),
      naksha: ico('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>')
    };
    function lbl(txt, icon) {
      return bottom ? icons[icon] + '<span class="bn-lbl">' + txt + '</span>' : txt;
    }
    var q = '';
    try { q = new URLSearchParams(location.search).get('type') || ''; } catch (e) {}
    /* v338 (Vishal 31 Dec screenshot): niche 9 tab ho gaye the, Report
       dusri line me gir gaya. Niche sirf 6 important tab — Ghar, Naksha,
       Padhai, Test, Mock, Report — ek line saaf bar. Duplicate/kam-kaam
       wale niche se hate: Yojana (Ghar ke feature box + upar nav me hai),
       Abhyaas (Test page se topic test milta hai), Galti (Report page ke
       andar hi notebook hai). Upar wale (desktop) nav me teeno bache hain,
       koi feature khoya nahi. */
    return navLink('index.html', lbl('घर', 'ghar'), page === 'index.html' || page === '') +
      (bottom ? '' : navLink('coach.html', lbl('योजना', 'yojana'), page === 'coach.html' || page === 'meri-padhai.html')) +
      navLink('rajasthan-map.html', lbl('नक्शा', 'naksha'), page === 'rajasthan-map.html') +
      navLink('notes.html', lbl('पढ़ाई', 'padhai'), page === 'notes.html' || page === 'gk-hub.html' || page === 'current-affairs.html' || page === 'syllabus.html') +
      (bottom ? '' : navLink('tests.html?type=topic', lbl('अभ्यास', 'abhyaas'), page === 'tests.html' && q === 'topic')) +
      navLink('pyq.html', lbl('Test', 'test'), page === 'pyq.html' || (page === 'tests.html' && q !== 'mock')) +
      (bottom ? '' : navLink('progress.html#notebook', lbl('गलती', 'galti'), false)) +
      navLink('tests.html?type=mock', lbl('Mock', 'mock'), page === 'tests.html' && q === 'mock') +
      navLink('progress.html', bottom ? lbl('Report', 'report') : 'मेरी Report', page === 'progress.html' || page === 'profile.html');
  }
  function fixRootLinks(el) {
    if (!el) return;
    el.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h === './') a.setAttribute('href', ROOT);
      else if (h && !/^(https?:|#|\/)/.test(h)) a.setAttribute('href', ROOT + h);
    });
  }
  var header = document.getElementById('site-header');
  if (header) {
    header.innerHTML =
      '<div class="wrap"><div class="header-in">' +
      '<a class="logo" href="./"><img class="logo-mark" src="' + ROOT + 'assets/logo-mark.svg" alt="PYQ Ghar — जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।" width="58" height="39"></a>' +
      '<a class="header-tg" href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer" title="टेलीग्राम चैनल से जुड़ो" aria-label="टेलीग्राम चैनल से जुड़ो"><svg class="tg-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.2 11.8c-1-.3-1-1 .2-1.4l17.3-6.7c.8-.3 1.5.2 1.2.9z"/></svg><span class="tg-txt">टेलीग्राम से जुड़ो</span></a>' +
      '<span class="font-pair" role="group" aria-label="अक्षर का आकार"><button type="button" class="pref-btn font-btn" id="hdr-font-down" title="अक्षर छोटे करो" aria-label="अक्षर छोटे करो">A−</button><button type="button" class="pref-btn font-btn" id="hdr-font-up" title="अक्षर बड़े करो" aria-label="अक्षर बड़े करो">A+</button></span>' +
      '<a class="pref-btn header-search" href="tests.html" title="test खोजो" aria-label="test खोजो">' + window.t('search') + '</a>' +
      '<details class="pref-menu"><summary class="pref-btn" title="दिखावट की setting">' + window.t('menu') + '</summary>' +
      '<div class="pref-bar" role="group" aria-label="दिखावट की setting">' +
      '<nav class="menu-nav" aria-label="मुख्य नेविगेशन (मेनू)">' +
      '<span class="menu-group">पढ़ाई</span>' +
      navLink('tests.html', window.t('tests')) +
      navLink('pyq.html', 'PYQ पेपर') +
      navLink('notes.html', window.t('notes')) +
      navLink('current-affairs.html', window.t('ca')) +
      '<span class="menu-group">योजना और औज़ार</span>' +
      navLink('coach.html', 'चयन कोच') +
      navLink('meri-padhai.html', window.t('mypadhai')) +
      navLink('gk-hub.html', 'GK Special') +
      navLink('rajasthan-map.html', '🗺️ राजस्थान नक्शा 3D') +
      navLink('omr-checker.html', window.t('omr')) +
      navLink('profile.html', 'Profile') +
      '</nav>' +
      '<button type="button" class="pref-btn" id="pref-theme" title="थीम बदलो: हल्की, गहरी या पढ़ने वाली">' + (prefs.theme === 'dark' ? 'पढ़ने वाली थीम' : (prefs.theme === 'sepia' ? 'हल्की थीम' : 'गहरी थीम')) + '</button>' +
      '<button type="button" class="pref-btn" id="pref-font-down" title="अक्षर छोटे करो">A− अक्षर छोटे</button>' +
      '<button type="button" class="pref-btn" id="pref-font-up" title="अक्षर बड़े करो">A+ अक्षर बड़े</button>' +
      '<button type="button" class="pref-btn" id="pref-simple" title="सरल मोड: कम भीड़, सिर्फ़ ज़रूरी चीज़ें">' + (prefs.simple ? 'सरल मोड बंद करो' : 'सरल मोड चालू करो') + '</button>' +
      '</div></details></div>' +
      '<p class="brand-tagline">जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।</p>' +
      '<nav class="main" aria-label="मुख्य नेविगेशन">' + mainNavLinks(false) + '</nav></div>';
    document.getElementById('pref-theme').addEventListener('click', function () {
      window.Prefs.set({ theme: prefs.theme === 'light' ? 'dark' : (prefs.theme === 'dark' ? 'sepia' : 'light') }); location.reload();
    });
    function fontUp() {
      window.Prefs.set({ font: prefs.font < 0.92 ? 0.92 : (prefs.font < 1 ? 1 : (prefs.font < 1.14 ? 1.14 : 1.28)) });
    }
    function fontDown() {
      window.Prefs.set({ font: prefs.font > 1.14 ? 1.14 : (prefs.font > 1 ? 1 : (prefs.font > 0.92 ? 0.92 : 0.85)) });
    }
    document.getElementById('pref-font-up').addEventListener('click', fontUp);
    document.getElementById('pref-font-down').addEventListener('click', fontDown);
    document.getElementById('hdr-font-up').addEventListener('click', fontUp);
    document.getElementById('hdr-font-down').addEventListener('click', fontDown);
    /* Mobile desktop/laptop notice hataya (v243 organise): mobile-first
       student ko pehle hi kamzor anubhav ka sanket nahi dena hai. */
    /* PYQ Ghar shift: purane pate par aaye student ko data-suraksha suchna.
       Login wala data server se naye pate par aa jayega; guest ko login/backup
       ka raasta yahin dikhe, taaki phone-local progress peeche na chhoote. */
    try {
      if (location.hostname === 'rajasthanpyq.dpdns.org') {
        var shift = document.createElement('div');
        shift.className = 'desktop-notice';
        shift.setAttribute('role', 'note');
        shift.innerHTML = '<span><b>हम PYQ Ghar हो गए हैं</b> — नया पता <b>pyqghar.com</b> है। ' +
          'अपनी प्रगति सुरक्षित रखने के लिए <a href="login.html"><b>free login</b></a> कर लो, ' +
          'फिर नए पते पर वही account खोलो — data साथ आएगा।</span>';
        header.insertAdjacentElement('afterend', shift);
      }
    } catch (e) {}
    /* Admin ghoshna banner (v349): site_settings announcement, admin panel se
       badalta hai. Text hamesha textContent se — koi HTML/script nahi chalega.
       Na aaye/band ho to kuch nahi dikhta, page kabhi atkega nahi. */
    try {
      fetch('https://yenqyilddlxlohgyqqky.supabase.co/rest/v1/site_settings?key=eq.announcement&select=value',
        {headers:{'apikey':(window.AUTH_CONFIG||{}).anonKey||'sb_publishable_DZJVv78VFPIxOvpDTfKsqw_InSIDggJ'}})
        .then(function(r){return r.ok?r.json():null;})
        .then(function(rows){
          var v=rows&&rows[0]&&rows[0].value;
          if(!v||!v.enabled||!v.text)return;
          try{ if(sessionStorage.getItem('pyq_announce_off')===v.text) return; }catch(e){}
          var bar=document.createElement('div');
          bar.className='desktop-notice'; bar.setAttribute('role','note');
          bar.style.cssText='background:#fff3bf;color:#5f3dc4;font-weight:700;text-align:center;padding:10px 14px';
          if(v.link&&/^https:\/\/(pyqghar\.com|www\.pyqghar\.com|t\.me|www\.youtube\.com|youtube\.com|www\.instagram\.com|instagram\.com)(\/|$)/.test(v.link)){
            var a=document.createElement('a'); a.href=v.link; a.target='_blank';
            a.rel='noopener noreferrer'; a.textContent='📢 '+v.text; bar.appendChild(a);
          } else { bar.textContent='📢 '+v.text; }
          var x=document.createElement('button'); x.type='button'; x.textContent='✕';
          x.setAttribute('aria-label','घोषणा बंद करें');
          x.style.cssText='margin-left:10px;background:none;border:0;font:inherit;font-weight:800;cursor:pointer;min-width:44px;min-height:44px';
          x.addEventListener('click',function(){ try{sessionStorage.setItem('pyq_announce_off',v.text);}catch(e){} bar.remove(); });
          bar.appendChild(x);
          header.insertAdjacentElement('afterend', bar);
        }).catch(function(){});
    } catch (e) {}
    document.getElementById('pref-simple').addEventListener('click', function () {
      window.Prefs.set({ simple: !prefs.simple }); location.reload();
    });
  }
  var footer = document.getElementById('site-footer');
  if (footer) {
    /* v245 footer sametna: dikhne me saaf, link ek bhi kam nahi.
       23 bharti ek band khand ke andar 5 samuh me, padhai ke 4 mukhya
       link khule + baaki band samuh me, sampark ek jagah band samuh me.
       SEO ke saare link page par rahte hain, bas bheed nahi dikhti. */
    var FOOT_BHARTI = [
      ['CET व सामान्य', [['chaturth','चतुर्थ श्रेणी'],['cetgrad','CET स्नातक'],['cetsr','CET 12वीं'],['ldc','LDC / कनिष्ठ सहायक'],['jracct','कनिष्ठ लेखाकार'],['eoro','EO / RO']]],
      ['पुलिस व वर्दी', [['police','पुलिस कांस्टेबल'],['si','पुलिस SI'],['jail','जेल प्रहरी'],['vanrakshak','वन रक्षक'],['vanpal','वनपाल']]],
      ['अध्यापक', [['reet','REET / तृतीय श्रेणी'],['grade2','2nd Grade'],['lecturer','स्कूल व्याख्याता'],['lab','प्रयोगशाला सहायक']]],
      ['ग्रामीण व अन्य', [['patwar','पटवार'],['vdo','VDO'],['pashu','पशु परिचर'],['agri','कृषि पर्यवेक्षक'],['mahila','महिला पर्यवेक्षक'],['ras','RAS प्रारम्भिक']]],
      ['कंप्यूटर', [['suchna','सूचना सहायक'],['anudeshak','कंप्यूटर अनुदेशक']]]
    ];
    var bhartiHtml = FOOT_BHARTI.map(function (g) {
      return '<details class="foot-group"><summary>' + g[0] + ' (' + g[1].length + ')</summary><ul>' +
        g[1].map(function (b) {
          return '<li><a href="bharti/' + b[0] + '.html">' + b[1] + '</a></li>';
        }).join('') + '</ul></details>';
    }).join('');
    footer.innerHTML =
      '<div class="wrap"><div class="foot-grid">' +
      '<div><h4>राजस्थान की 23 भर्तियों की test series</h4>' +
      '<p class="foot-tagline">जहाँ हर ग़लती, सिलेक्शन की तैयारी बनती है।</p>' +
      '<p>असली PYQ पेपर, topic test और full mock — हर भर्ती अलग, स्तर नहीं मिलाया जाता। सब कुछ FREE है: आधे test बिना login, बाकी free login से।</p>' +
      '<p><a href="syllabus.html">सभी 23 भर्तियों का syllabus →</a></p></div>' +
      '<div><h4>भर्तियाँ (23)</h4>' +
      '<details class="foot-group"><summary>सभी 23 भर्तियाँ खोलो</summary>' + bhartiHtml + '</details></div>' +
      '<div><h4>पढ़ाई</h4><ul>' +
      '<li><a href="tests.html?type=mock">full mock test</a></li>' +
      '<li><a href="pyq.html">PYQ पेपर</a></li>' +
      '<li><a href="notes.html">80/20 notes</a></li>' +
      '<li><a href="current-affairs.html">Current Affairs</a></li></ul>' +
      '<details class="foot-group"><summary>और पढ़ाई के साधन (9)</summary><ul>' +
      '<li><a href="coach.html">चयन कोच</a></li>' +
      '<li><a href="gk-hub.html">GK विशेष केंद्र</a></li>' +
      '<li><a href="revision.html">एक-पृष्ठ दोहराव</a></li>' +
      '<li><a href="omr-checker.html">CET OMR जाँच</a></li>' +
      '<li><a href="meri-padhai.html#g8-hard">Hard Challenge</a></li>' +
      '<li><a href="analysis.html">PYQ विश्लेषण</a></li>' +
      '<li><a href="progress.html">मेरी प्रगति</a></li>' +
      '<li><a href="profile.html">मेरी Profile</a></li>' +
      '<li><a href="saathi.html">Saathi features — सब FREE</a></li></ul></details></div>' +
      '<div><h4>संपर्क व नियम</h4><ul>' +
      '<li>बनाया गया: <b>Vishal Vaishnav</b></li>' +
      '<li><a class="btn telegram" href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer"><svg class="tg-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.2 11.8c-1-.3-1-1 .2-1.4l17.3-6.7c.8-.3 1.5.2 1.2.9z"/></svg> टेलीग्राम चैनल से जुड़ो</a></li>' +
      '<li><button type="button" class="foot-install" id="foot-install">App install करो — बिल्कुल FREE</button></li>' +
      '<li><a href="login.html">login / मेरा account</a></li></ul>' +
      '<details class="foot-group"><summary>संपर्क के बाकी रास्ते</summary><ul>' +
      '<li>WhatsApp: <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer">6367180391</a></li>' +
      '<li>Instagram: <a href="https://www.instagram.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
      '<li>YouTube: <a href="https://youtube.com/@pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
      '<li>Facebook: <a href="https://facebook.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
      '<li>X: <a href="https://x.com/pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a></li>' +
      '<li>टेलीग्राम: <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">@pyqghar</a> — रोज़ की अपडेट यहीं मिलेगी</li>' +
      '<li><a href="https://docs.google.com/forms/d/e/1FAIpQLSfm-MNonFCOEcWi-eQjthQLHrUyJzV_T69Adtcqwf0JX-Cw5Q/viewform" target="_blank" rel="noopener noreferrer">Galti Report / Feedback</a></li></ul></details>' +
      '<ul><li><a href="privacy.html">गोपनीयता</a> • <a href="legal.html#disclaimer">अस्वीकरण</a> • <a href="legal.html#terms">शर्तें</a> • <a href="legal.html#copyright">कॉपीराइट / DMCA</a></li></ul></div></div>' +
      '<p class="disclaimer"><b>© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</b> — व्याख्या, notes, answer key-व्यवस्था और डिज़ाइन बिना अनुमति नकल करके कहीं और लगाना या बेचना मना है।</p>' +
      '<details class="foot-group"><summary>ज़रूरी जानकारी</summary>' +
      '<p>यह एक स्वतंत्र अभ्यास website है। इसका RSSB / RPSC / राजस्थान पुलिस या राजस्थान सरकार से कोई संबंध नहीं है। परीक्षा pattern, syllabus और तिथियों की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें। बैंक में केवल असली PYQ (<span data-count="pyqTotal">—</span>) और Current Affairs (<span data-count="caTotal">—</span>) हैं; AI से बनाए अभ्यास प्रश्न हटा दिए गए हैं। PYQ के रूप में केवल वही प्रश्न/पेपर दिए गए हैं जिनका स्रोत स्पष्ट लिखा है।</p></details>' +
      '</div>';
  }
  fixRootLinks(header);
  fixRootLinks(footer);
  window.fillCounts();
  function myExamHref(){try{var e=JSON.parse(localStorage.getItem('ssca_my_exam_v1'));
    if(window.VACANCIES && window.VACANCIES[e])return 'vacancy.html?exam='+e;}catch(x){}
    return 'vacancy.html';}
  /* Mobile bottom nav — wahi 5 mukhya raste, angutha-pahunch me */
  if (page === 'test.html' && document.body) document.body.classList.add('test-mode');
  if (document.body && page !== 'test.html') {
    var bn = document.createElement('nav');
    bn.className = 'bottom-nav'; bn.setAttribute('aria-label', 'मुख्य नेविगेशन (मोबाइल)');
    bn.innerHTML = mainNavLinks(true);
    document.body.appendChild(bn);
    document.body.classList.add('has-bottom-nav');
  }

  /* ---------- PWA App Install (free, bina Play Store) ---------- */
  var deferredInstall = null;
  function isStandaloneApp() {
    try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
    catch (e) { return false; }
  }
  function installDismissed() {
    try {
      if (localStorage.getItem('ssca_app_installed_v1') === '1') return true;
      var t = +localStorage.getItem('ssca_install_dismissed_v1') || 0;
      return Date.now() - t < 14 * 24 * 60 * 60 * 1000;
    } catch (e) { return false; }
  }
  function showInstallHelp() {
    var old = document.getElementById('install-help'); if (old) old.remove();
    var ua = navigator.userAgent || '';
    var steps;
    if (/iphone|ipad|ipod/i.test(ua)) {
      steps = '<li>नीचे <b>Share</b> button दबाओ</li><li><b>“Add to Home Screen”</b> चुनो</li><li><b>Add</b> दबाओ — app Home screen पर आ जाएगा</li>';
    } else if (/android/i.test(ua)) {
      steps = '<li>Chrome के ऊपर-दाएँ <b>⋮ menu</b> दबाओ</li><li><b>“Install app”</b> या <b>“Add to Home screen”</b> चुनो</li><li>नाम <b>PYQ Ghar</b> और पता <b>pyqghar.com</b> देखकर <b>Install</b> दबाओ</li>';
    } else {
      steps = '<li>Browser के address bar में <b>Install</b> वाला निशान दबाओ</li><li>या menu (⋮) में <b>“Install PYQ Ghar”</b> चुनो</li><li>नाम <b>PYQ Ghar</b> और पता <b>pyqghar.com</b> देखकर <b>Install</b> दबाओ</li>';
    }
    var box = document.createElement('div');
    box.id = 'install-help'; box.className = 'install-help'; box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'App install करने का तरीका');
    box.innerHTML = '<div class="install-help-card"><button type="button" class="install-close" aria-label="बंद करो">✕</button>' +
      '<h3>PYQ Ghar app — install बिल्कुल FREE</h3>' +
      '<p>यह Play Store का app नहीं है और कोई सरकारी app भी नहीं है। यही website <b>pyqghar.com</b> phone में shortcut app बनकर install होती है, ताकि पढ़ाई एक tap में खुले।</p>' +
      '<ul class="install-trust">' +
      '<li><b>Install करने पर कोई पैसा नहीं कटेगा।</b> Bank, card, UPI PIN या OTP install के समय कभी नहीं मांगा जाएगा।</li>' +
      '<li>कोई पैसा नहीं लिया जाता — सब कुछ FREE है, आधे test बिना login और बाकी free login से।</li>' +
      '<li>कुछ phone Play Store के बाहर वाले app पर warning दिखाते हैं। आगे तभी बढ़ो जब नाम <b>PYQ Ghar</b>, logo और पता <b>pyqghar.com</b> सही दिखे। नाम या पता अलग हो तो install मत करो।</li>' +
      '<li>बनाया है: <b>Vishal Vaishnav</b> • Telegram: <a href="https://t.me/Pyqghar" target="_blank" rel="noopener noreferrer">t.me/Pyqghar</a> • Helpline WhatsApp: <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer">6367180391</a></li>' +
      '</ul>' +
      (deferredInstall ? '<button type="button" class="install-go" id="install-go">समझ गया — अब install करो</button>' : '<ol>' + steps + '</ol>') +
      '<p class="install-note">सब कुछ FREE है — आधे test बिना login, बाकी free login से। <a href="privacy.html">Privacy</a> • <a href="legal.html#terms">Terms</a> • <a href="legal.html#free">सब कुछ FREE</a></p></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.className === 'install-close') box.remove(); });
    var go = document.getElementById('install-go');
    if (go) go.addEventListener('click', function () {
      var promptEvent = deferredInstall; deferredInstall = null; box.remove();
      if (!promptEvent) { showInstallHelp(); return; }
      promptEvent.prompt();
      if (promptEvent.userChoice) promptEvent.userChoice.then(function (choice) {
        if (choice && choice.outcome !== 'accepted') showInstallHelp();
      }).catch(function () { showInstallHelp(); });
    });
  }
  function startInstall() {
    /* Pehle trust sandesh, phir asal install — bina samjhaye seedha
       browser dialog nahi, taaki warning dekh kar shak na ho. */
    showInstallHelp();
  }
  window.startAppInstall = startInstall;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredInstall = e;
    var bar = document.getElementById('install-bar'); if (bar) bar.hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    try { localStorage.setItem('ssca_app_installed_v1', '1'); } catch (e) {}
    var bar = document.getElementById('install-bar'); if (bar) bar.remove();
    document.body.classList.remove('has-install-bar');
  });
  var footInstall = document.getElementById('foot-install');
  if (footInstall) footInstall.addEventListener('click', startInstall);
  var consentDecided = false;
  try { consentDecided = !!localStorage.getItem('ssca_analytics_consent_v1'); } catch (e) {}
  if (document.body && page !== 'test.html' && !isStandaloneApp() && !installDismissed() && consentDecided &&
      (page === 'index.html' || page === '')) {
    var bar = document.createElement('div');
    bar.id = 'install-bar'; bar.className = 'install-bar';
    bar.innerHTML = '<button type="button" class="install-main" id="install-main">App install करो — FREE</button>' +
      '<button type="button" class="install-x" id="install-x" aria-label="अभी नहीं">✕</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-install-bar');
    document.getElementById('install-main').addEventListener('click', startInstall);
    document.getElementById('install-x').addEventListener('click', function () {
      try { localStorage.setItem('ssca_install_dismissed_v1', String(Date.now())); } catch (e) {}
      bar.remove(); document.body.classList.remove('has-install-bar');
    });
  }



  /* Login (Supabase Free, optional): config + auth loader — har page par
     header button + progress sync. Login page par ye pehle se loaded hai,
     wahan dobara load nahi karna. Fail ho to guest mode, site nahi rukti. */
  if (page !== 'login.html') {
    var authCfg = document.createElement('script');
    authCfg.src = ROOT + 'data/auth-config.js?' + window.SITE_VER;
    authCfg.onload = function () {
      var authJs = document.createElement('script');
      authJs.src = ROOT + 'assets/js/auth.js?' + window.SITE_VER;
      document.head.appendChild(authJs);
      var viewsJs = document.createElement('script');
      viewsJs.src = ROOT + 'assets/js/views.js?' + window.SITE_VER;
      document.head.appendChild(viewsJs);
    };
    document.head.appendChild(authCfg);
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(ROOT + 'sw.js?' + window.SITE_VER).then(function (reg) {
        if (reg && reg.update) reg.update().catch(function () {});
      }).catch(function () {});
      /* Naya version aaye to page ek baar khud taaza ho jaye, taaki purane
         cache wale dost ko naya feature dikhe. Test/Battle ke beech reload
         nahi — wahan jawab kho sakta hai. */
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) { hadController = true; return; }
        if (/(test|battle)\.html/.test(location.pathname)) return;
        try {
          if (sessionStorage.getItem('ssca_sw_reloaded') === window.SITE_VER) return;
          sessionStorage.setItem('ssca_sw_reloaded', window.SITE_VER);
        } catch (e) {}
        location.reload();
      });
    });
  }
})();
