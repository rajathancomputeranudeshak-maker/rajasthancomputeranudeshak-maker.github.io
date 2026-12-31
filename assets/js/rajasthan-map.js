/* Rajasthan Map — jile + nadiyaan/bhoogol parat + 3D jhukav/zoom + Map Quiz (apna design, kisi ki copy nahi) */
(function () {
  'use strict';
  var app = document.getElementById('raj-map-app');
  if (!app || !window.RAJ_MAP) return;
  var D = window.RAJ_MAP.districts;
  var G = window.RAJ_GEO || {}; ['rivers','peaks','lakes','dams','parks','regions','passes','ranges','highways','minerals','climate','soils','crops','energy','forts'].forEach(function(k){ if(!G[k]) G[k]=[]; }); if(!G.aravalli) G.aravalli=[];
  var DIV_COLORS = {
    'जयपुर': '#f4a259', 'जोधपुर': '#e9c46a', 'उदयपुर': '#7fb069',
    'अजमेर': '#5aa9e6', 'भरतपुर': '#ef6f6c', 'बीकानेर': '#c39bd3', 'कोटा': '#48c9b0'
  };
  var mode = 'anim';            /* anim | mind | geo | dekho | quiz */
  var animI = 0, animPlay = false, animTimer = null, animVoice = false;
  try { animVoice = localStorage.getItem('rm_voice') === '1'; } catch (e) {}
  var sel = null, divFilter = '';
  var quiz = null, quizKind = 'river', quizKindView = 'river';
  var layers = { nadi: true, pahad: true, nh: true, jheel: false, bandh: false, udyan: false, kshetra: true, khanij: false, jalvayu: false, mitti: false, fasal: false, urja: false, kila: false };
  var view = { tilt: 32, zoom: 1, x: 0, y: 0, on3d: true };
  var geoSel = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function byId(id) { for (var i = 0; i < D.length; i++) if (D[i].id === id) return D[i]; return null; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function smoothPath(pts) {
    if (pts.length < 3) return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += 'Q' + pts[i][0] + ' ' + pts[i][1] + ' ' + mx + ' ' + my;
    }
    return d + 'L' + pts[pts.length - 1][0] + ' ' + pts[pts.length - 1][1];
  }

  function districtPaths(geoMode) {
    return D.map(function (d) {
      var cls = 'rm-dist';
      if (mode === 'dekho') {
        if (sel && sel.id === d.id) cls += ' sel';
        if (divFilter && d.div !== divFilter) cls += ' dim';
      } else if (mode === 'quiz' && quizKindView === 'district' && quiz && quiz.cur && quiz.cur.id === d.id) cls += ' quiz';
      return '<path class="' + cls + '" data-id="' + d.id + '" fill="' + DIV_COLORS[d.div] + '"' + (geoMode ? ' fill-opacity="0.5"' : '') + ' d="' + d.d + '"><title>' + esc(d.hi) + '</title></path>';
    }).join('');
  }
  function terrainDefs() {
    return '<defs>' +
      '<linearGradient id="rm-terrain" x1="0" y1="0" x2="1" y2="0.35">' +
      '<stop offset="0" stop-color="#e8cf9a"/><stop offset="0.38" stop-color="#d9c98f"/>' +
      '<stop offset="0.62" stop-color="#b7c98a"/><stop offset="1" stop-color="#8fbf7f"/></linearGradient>' +
      '<radialGradient id="rm-thar" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#f2ddab" stop-opacity="0.95"/><stop offset="1" stop-color="#f2ddab" stop-opacity="0"/></radialGradient>' +
      '<filter id="rm-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<clipPath id="rm-clip">' + D.map(function (d) { return '<path d="' + d.d + '"/>'; }).join('') + '</clipPath>' +
      '</defs>' +
      '<g clip-path="url(#rm-clip)"><rect x="0" y="0" width="760" height="692" fill="url(#rm-terrain)"/>' +
      '<ellipse cx="150" cy="330" rx="230" ry="270" fill="url(#rm-thar)"/></g>';
  }
  function geoLayers() {
    var s = '';
    if (layers.kshetra && G.aravalli.length) {
      s += '<path d="' + smoothPath(G.aravalli) + '" fill="none" stroke="#8a6d3b" stroke-width="17" stroke-linecap="round" opacity="0.4" filter="url(#rm-soft)"/>' +
           '<path d="' + smoothPath(G.aravalli) + '" fill="none" stroke="#6d5326" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round" opacity="0.75"/>';
    }
    if (layers.nadi) {
      s += G.rivers.map(function (r, i) {
        var on = geoSel && geoSel.kind === 'nadi' && geoSel.i === i;
        var quizOn = mode === 'quiz' && quizKindView === 'river' && quiz && quiz.cur === r;
        var animOn = mode === 'anim' && ANIM[animI] && ANIM[animI].river === i;
        var col = (quizOn || animOn) ? '#e8590c' : on ? '#d9480f' : '#1473c8';
        var wdt = (quizOn || on || animOn) ? r.w * 2.6 : r.w * 1.7;
        return '<path class="rm-river' + (animOn ? ' rm-flow' : '') + '" data-i="' + i + '" d="' + smoothPath(r.pts) + '" fill="none" stroke="' + col + '" stroke-width="' + wdt + '" stroke-linecap="round" opacity="0.92"><title>' + esc(r.hi) + ' नदी</title></path>' +
          (animOn ? '<path class="rm-flowdash" d="' + smoothPath(r.pts) + '" fill="none" stroke="#fff" stroke-width="' + Math.max(2, r.w) + '" stroke-linecap="round" stroke-dasharray="3 14" opacity="0.95"/>' : '') +
          '<path class="rm-river-hit" data-i="' + i + '" d="' + smoothPath(r.pts) + '" fill="none" stroke="transparent" stroke-width="17" stroke-linecap="round" style="cursor:pointer"/>';
      }).join('');
      if (mode === 'geo' || (mode === 'anim' && ANIM[animI] && ANIM[animI].labels)) {
        s += G.rivers.filter(function (r) { return r.w >= 2; }).map(function (r) {
          var p = r.pts[Math.floor(r.pts.length / 2)];
          return '<text class="rm-rlabel" x="' + (p[0] + 5) + '" y="' + (p[1] - 5) + '">' + esc(r.hi) + '</text>';
        }).join('');
      }
    }
    function markers(list, kind, draw) {
      return list.map(function (it, i) {
        var on = geoSel && geoSel.kind === kind && geoSel.i === i;
        return '<g class="rm-mark" data-kind="' + kind + '" data-i="' + i + '" style="cursor:pointer">' + draw(it, on) +
          '<title>' + esc(it.hi) + '</title></g>';
      }).join('');
    }
    if (layers.pahad) s += markers(G.peaks, 'pahad', function (p, on) {
      var x = p.xy[0], y = p.xy[1], r = on ? 13 : 10;
      return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r * 0.75) + 'L' + (x - r) + ' ' + (y + r * 0.75) + 'Z" fill="' + (on ? '#d9480f' : '#7a5c2e') + '" stroke="#fff" stroke-width="1.6"/>' +
        '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * 0.42) + ' ' + (y - r * 0.22) + 'L' + (x - r * 0.42) + ' ' + (y - r * 0.22) + 'Z" fill="#fff"/>';
    });
    if (layers.jheel) s += markers(G.lakes, 'jheel', function (p, on) {
      return '<ellipse cx="' + p.xy[0] + '" cy="' + p.xy[1] + '" rx="' + (on ? 13 : 10) + '" ry="' + (on ? 8 : 6) + '" fill="' + (on ? '#d9480f' : '#2b9fd8') + '" stroke="#fff" stroke-width="1.6"/>';
    });
    if (layers.bandh) s += markers(G.dams, 'bandh', function (p, on) {
      var x = p.xy[0], y = p.xy[1], r = on ? 9 : 7;
      return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + r * 2 + '" height="' + r * 2 + '" rx="2.5" fill="' + (on ? '#d9480f' : '#5f3dc4') + '" stroke="#fff" stroke-width="1.6"/>';
    });
    if (layers.udyan) s += markers(G.parks, 'udyan', function (p, on) {
      var x = p.xy[0], y = p.xy[1];
      return '<circle cx="' + x + '" cy="' + y + '" r="' + (on ? 12 : 9.5) + '" fill="' + (on ? '#d9480f' : '#2b8a3e') + '" stroke="#fff" stroke-width="1.8"/>' +
        '<path d="M' + x + ' ' + (y - 5) + 'l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6Z" fill="#fff"/>';
    });
    if (layers.nh) {
      s += G.highways.map(function (r, i) {
        var on = geoSel && geoSel.kind === 'nh' && geoSel.i === i;
        var quizOn = mode === 'quiz' && quizKindView === 'nh' && quiz && quiz.cur === r;
        var col = quizOn ? '#e8590c' : on ? '#d9480f' : '#b7791f';
        var mid = r.pts[Math.floor(r.pts.length / 2)];
        return '<path d="' + smoothPath(r.pts) + '" fill="none" stroke="#fff" stroke-width="' + ((quizOn || on) ? 8 : 6) + '" stroke-linecap="round" opacity="0.9"/>' +
          '<path d="' + smoothPath(r.pts) + '" fill="none" stroke="' + col + '" stroke-width="' + ((quizOn || on) ? 5 : 3.4) + '" stroke-linecap="round" stroke-dasharray="10 5"/>' +
          '<path class="rm-nh-hit" data-i="' + i + '" d="' + smoothPath(r.pts) + '" fill="none" stroke="transparent" stroke-width="18" stroke-linecap="round" style="cursor:pointer"/>' +
          (mode === 'geo' ? '<g><rect x="' + (mid[0] - 24) + '" y="' + (mid[1] - 11) + '" width="48" height="18" rx="5" fill="#1b7a43" stroke="#fff" stroke-width="1.4"/><text x="' + mid[0] + '" y="' + (mid[1] + 3) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + esc(r.hi) + '</text></g>' : '');
      }).join('');
    }
    if (layers.pahad) s += markers(G.passes, 'darra', function (p, on) {
      var x = p.xy[0], y = p.xy[1];
      return '<path d="M' + (x - 9) + ' ' + (y + 7) + 'L' + x + ' ' + (y - 4) + 'L' + (x + 9) + ' ' + (y + 7) + '" fill="none" stroke="' + (on ? '#d9480f' : '#5c3d99') + '" stroke-width="3.4" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="11" fill="transparent"/>';
    });
    var POINT_LAYERS = [
      ['khanij', G.minerals, '◆', '#862e9c'], ['jalvayu', G.climate, '☀', '#e67700'],
      ['mitti', G.soils, '▦', '#8a5a2b'], ['fasal', G.crops, '🌾', '#2b8a3e'],
      ['urja', G.energy, '⚡', '#f08c00'], ['kila', G.forts, '♜', '#a61e4d']
    ];
    POINT_LAYERS.forEach(function (pl) {
      if (!layers[pl[0]]) return;
      s += markers(pl[1], pl[0], function (p, on) {
        return '<circle cx="' + p.xy[0] + '" cy="' + p.xy[1] + '" r="' + (on ? 13 : 10.5) + '" fill="' + (on ? '#d9480f' : pl[3]) + '" stroke="#fff" stroke-width="1.8"/>' +
          '<text x="' + p.xy[0] + '" y="' + (p.xy[1] + 4) + '" text-anchor="middle" font-size="11" fill="#fff">' + pl[2] + '</text>';
      });
    });
    if (mode === 'anim' && ANIM[animI] && ANIM[animI].point) {
      var ap = ANIM[animI].point;
      s += '<circle class="rm-pulse" cx="' + ap[0] + '" cy="' + ap[1] + '" r="16" fill="none" stroke="#e8590c" stroke-width="4"/>' +
           '<circle cx="' + ap[0] + '" cy="' + ap[1] + '" r="6" fill="#e8590c" stroke="#fff" stroke-width="2.4"/>';
    }
    if (layers.kshetra && (mode === 'geo' || (mode === 'anim' && ANIM[animI] && ANIM[animI].labels))) {
      s += G.regions.map(function (r, i) {
        return '<text class="rm-region" data-i="' + i + '" x="' + r.xy[0] + '" y="' + r.xy[1] + '" text-anchor="middle">' + esc(r.hi) + '</text>';
      }).join('');
    }
    return s;
  }
  function mapSvg() {
    var geoMode = mode === 'geo' || mode === 'anim' || (mode === 'quiz' && quizKindView !== 'district');
    var inner = '<svg viewBox="0 0 ' + window.RAJ_MAP.w + ' ' + window.RAJ_MAP.h + '" role="img" aria-label="राजस्थान का नक्शा — ज़िले, नदियाँ और भूगोल">' +
      (geoMode ? terrainDefs() : '') + districtPaths(geoMode) + (geoMode ? geoLayers() : '') + '</svg>';
    if (!geoMode) return '<div class="rm-mapbox">' + inner + '</div>';
    if (mode === 'anim') {
      var sc = ANIM[animI], z = sc.cam[2];
      var tx = (0.5 / z - sc.cam[0] / window.RAJ_MAP.w) * 100;
      var ty = (0.5 / z - sc.cam[1] / window.RAJ_MAP.h) * 100;
      return '<div class="rm-stage rm-animstage" id="rm-stage"><div class="rm-tilt rm-cam" id="rm-tilt" style="transform:rotateX(' + sc.cam[3] + 'deg) scale(' + z + ') translate(' + tx + '%,' + ty + '%)">' + inner + '</div></div>';
    }
    var t = view.on3d
      ? 'transform:rotateX(' + view.tilt + 'deg) scale(' + view.zoom + ') translate(' + view.x + 'px,' + view.y + 'px)'
      : 'transform:scale(' + view.zoom + ') translate(' + view.x + 'px,' + view.y + 'px)';
    return '<div class="rm-stage" id="rm-stage"><div class="rm-tilt" id="rm-tilt" style="' + t + '">' + inner + '</div></div>' +
      '<div class="rm-3dbar">' +
      '<button class="rm-chip' + (view.on3d ? ' on' : '') + '" id="rm-3d">🧭 3D ' + (view.on3d ? 'चालू' : 'बंद') + '</button>' +
      '<label class="rm-tiltlbl">झुकाव <input type="range" id="rm-tiltrange" min="0" max="55" value="' + view.tilt + '" aria-label="3D झुकाव"></label>' +
      '<button class="rm-chip" id="rm-zin" aria-label="zoom बढ़ाओ">＋ zoom</button>' +
      '<button class="rm-chip" id="rm-zout" aria-label="zoom घटाओ">－</button>' +
      '<button class="rm-chip" id="rm-reset">⟲ reset</button></div>' +
      '<p class="rm-hint">नक्शे को उंगली/mouse से खींचकर सरकाओ, zoom करके जो चाहो check करो — नदी, चोटी, झील, बाँध, उद्यान पर tap करो।</p>';
  }
  function bindStage() {
    var stage = document.getElementById('rm-stage');
    if (!stage) return;
    var tiltEl = document.getElementById('rm-tilt');
    function apply() {
      tiltEl.style.transform = (view.on3d ? 'rotateX(' + view.tilt + 'deg) ' : '') +
        'scale(' + view.zoom + ') translate(' + view.x + 'px,' + view.y + 'px)';
    }
    document.getElementById('rm-3d').addEventListener('click', function () { view.on3d = !view.on3d; render(); });
    document.getElementById('rm-tiltrange').addEventListener('input', function (e) { view.tilt = +e.target.value; view.on3d = true; apply(); });
    document.getElementById('rm-zin').addEventListener('click', function () { view.zoom = Math.min(3.2, view.zoom * 1.3); apply(); });
    document.getElementById('rm-zout').addEventListener('click', function () { view.zoom = Math.max(0.75, view.zoom / 1.3); apply(); });
    document.getElementById('rm-reset').addEventListener('click', function () { view = { tilt: 32, zoom: 1, x: 0, y: 0, on3d: true }; render(); });
    var drag = null, moved = false;
    stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (!moved) return;
      view.x = drag.vx + dx / view.zoom;
      view.y = drag.vy + dy / view.zoom;
      apply();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      stage.addEventListener(ev, function () { setTimeout(function () { drag = null; }, 0); });
    });
    stage.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  var LAYER_DEFS = [
    ['nadi', '🌊 नदियाँ'], ['pahad', '⛰️ पर्वत/चोटी/दर्रे'], ['nh', '🛣️ NH हाईवे'],
    ['khanij', '◆ खनिज'], ['jalvayu', '☀ जलवायु/वर्षा'], ['mitti', '▦ मिट्टी'],
    ['fasal', '🌾 फसल'], ['urja', '⚡ ऊर्जा'], ['kila', '♜ किले/पर्यटन'],
    ['jheel', '💧 झीलें'], ['bandh', '🧱 बाँध'], ['udyan', '🐅 उद्यान'], ['kshetra', '🧭 क्षेत्र/श्रृंखला']
  ];
  var KIND_LIST = { nadi: 'rivers', pahad: 'peaks', darra: 'passes', nh: 'highways', jheel: 'lakes', bandh: 'dams', udyan: 'parks', kshetra: 'regions', khanij: 'minerals', jalvayu: 'climate', mitti: 'soils', fasal: 'crops', urja: 'energy', kila: 'forts', shringkhala: 'ranges' };
  var KIND_HI = { nadi: 'नदी', pahad: 'चोटी', darra: 'दर्रा', nh: 'राष्ट्रीय राजमार्ग', jheel: 'झील', bandh: 'बाँध', udyan: 'उद्यान/अभयारण्य', kshetra: 'क्षेत्र', khanij: 'खनिज', jalvayu: 'जलवायु/वर्षा', mitti: 'मिट्टी', fasal: 'फसल', urja: 'ऊर्जा', kila: 'किला/पर्यटन', shringkhala: 'पर्वत श्रृंखला/क्षेत्र' };
  function geoInfoHtml() {
    if (!geoSel) return '<div class="rm-info"><h2>नदी या जगह पर tap करो</h2><p>ऊपर <b>' + G.rivers.length + ' नदियाँ, ' + G.peaks.length + ' चोटियाँ, ' + G.lakes.length + ' झीलें, ' + G.dams.length + ' बाँध, ' + G.parks.length + ' उद्यान/अभयारण्य</b> — किसी पर भी tap करो, पूरी जानकारी और PYQ point यहाँ आएगा। परत ऊपर के button से चालू-बंद करो।</p></div>';
    var it = geoSel.item, kindHi = KIND_HI[geoSel.kind] || 'जगह';
    var extra = geoSel.kind === 'pahad' ? ' <span class="tag">' + it.m + ' मीटर</span>' : '';
    return '<div class="rm-info"><h2>' + esc(it.hi) + (geoSel.kind === 'nadi' ? ' नदी' : '') + ' <span class="tag">' + kindHi + '</span>' + extra + '</h2>' +
      '<p>' + esc(it.fact) + '</p>' + (it.pyq ? '<p class="rm-pyq">' + esc(it.pyq) + '</p>' : '') +
      '<p><a class="btn" href="test.html?id=topic-pyq-geography-1">राजस्थान भूगोल PYQ test दो →</a></p></div>';
  }
  function renderGeo() {
    var chips = LAYER_DEFS.map(function (l) {
      return '<button class="rm-chip' + (layers[l[0]] ? ' on' : '') + '" data-layer="' + l[0] + '">' + l[1] + '</button>';
    }).join('');
    function nameList(kind, list) {
      return list.map(function (r, i) {
        return '<button class="rm-chip' + (geoSel && geoSel.kind === kind && geoSel.i === i ? ' on' : '') + '" data-pick="' + kind + ':' + i + '">' + esc(r.hi) + '</button>';
      }).join('');
    }
    var sections = [
      ['सारी नदियाँ — नाम दबाओ, नक्शे पर चमकेगी', 'nadi', G.rivers],
      ['⛰️ पर्वत श्रृंखला व क्षेत्र — exam point', 'shringkhala', G.ranges],
      ['⛰️ चोटियाँ व दर्रे', 'pahad', G.peaks], ['दर्रे', 'darra', G.passes],
      ['🛣️ NH राष्ट्रीय राजमार्ग — नंबर व रास्ता', 'nh', G.highways],
      ['◆ खनिज — कौन-सी खान कहाँ', 'khanij', G.minerals],
      ['☀ जलवायु व वर्षा point', 'jalvayu', G.climate],
      ['▦ मिट्टी — कौन-सी कहाँ', 'mitti', G.soils],
      ['🌾 फसल — कौन-सी कहाँ प्रसिद्ध', 'fasal', G.crops],
      ['⚡ ऊर्जा केंद्र', 'urja', G.energy],
      ['♜ किले व पर्यटन', 'kila', G.forts],
      ['💧 झीलें', 'jheel', G.lakes], ['🧱 बाँध', 'bandh', G.dams], ['🐅 उद्यान/अभयारण्य', 'udyan', G.parks]
    ].map(function (sec) {
      return '<h3 class="rm-h3">' + sec[0] + '</h3><div class="rm-chips">' + nameList(sec[1], sec[2]) + '</div>';
    }).join('');
    app.innerHTML = tabsHtml() +
      '<div class="rm-chips">' + chips + '</div>' + mapSvg() +
      '<div id="rm-info">' + geoInfoHtml() + '</div>' +
sections + noteHtml();
    bindCommon(); bindStage();
    app.querySelectorAll('[data-layer]').forEach(function (b) {
      b.addEventListener('click', function () { layers[b.dataset.layer] = !layers[b.dataset.layer]; renderGeo(); });
    });
    function pick(kind, i) {
      var list = G[KIND_LIST[kind]];
      geoSel = { kind: kind, i: i, item: list[i] }; var lk = kind === 'darra' ? 'pahad' : kind === 'shringkhala' ? 'kshetra' : kind; if (lk in layers) layers[lk] = true;
      renderGeo();
      document.getElementById('rm-info').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    app.querySelectorAll('.rm-river-hit').forEach(function (p) {
      p.addEventListener('click', function () { pick('nadi', +p.dataset.i); });
    });
    app.querySelectorAll('.rm-mark').forEach(function (m) {
      m.addEventListener('click', function () { pick(m.dataset.kind, +m.dataset.i); });
    });
    app.querySelectorAll('.rm-region').forEach(function (t) {
      t.addEventListener('click', function () { pick('kshetra', +t.dataset.i); });
    });
    app.querySelectorAll('.rm-nh-hit').forEach(function (p) {
      p.addEventListener('click', function () { pick('nh', +p.dataset.i); });
    });
    app.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { var a = b.dataset.pick.split(':'); pick(a[0], +a[1]); });
    });
  }

  function infoHtml(d) {
    if (!d) return '<div class="rm-info"><h2>किसी ज़िले पर tap करो</h2><p>ऊपर नक्शे में कोई भी ज़िला छुओ — उसका संभाग, पहचान और PYQ संबंध यहाँ दिखेगा। रंग संभाग के हिसाब से हैं।</p></div>';
    var pyq = d.pyq > 0
      ? 'PYQ संबंध: इस ज़िले का नाम हमारे bank के <b>' + d.pyq + ' प्रश्नों</b> में आया है — नाम याद रखो, सवाल यहीं से बनते हैं।'
      : 'PYQ संबंध: नया ज़िला है, पुराने PYQ में नाम कम आया है — संभाग और पहचान पक्की करो, आने वाले paper में यहीं से सवाल बनेगा।';
    return '<div class="rm-info"><h2>' + esc(d.hi) + ' <span class="tag">' + esc(d.div) + ' संभाग</span></h2>' +
      '<p>' + esc(d.fact) + '</p><p class="rm-pyq">' + pyq + '</p>' +
      '<p><a class="btn" href="test.html?id=topic-pyq-geography-1">राजस्थान भूगोल PYQ test दो →</a></p></div>';
  }
  function renderDekho() {
    var legend = Object.keys(DIV_COLORS).map(function (div) {
      return '<button data-div="' + div + '" class="' + (divFilter === div ? 'on' : '') + '"><span class="rm-dot" style="background:' + DIV_COLORS[div] + '"></span>' + div + ' संभाग</button>';
    }).join('');
    app.innerHTML = tabsHtml() +
      '<input class="rm-search" id="rm-search" type="search" placeholder="ज़िला खोजो — जैसे जैसलमेर, कोटा, डीग…" aria-label="ज़िला खोजो">' +
      '<div class="rm-legend">' + legend + '</div>' + mapSvg() + '<div id="rm-info">' + infoHtml(sel) + '</div>' + noteHtml();
    bindCommon();
    var inp = document.getElementById('rm-search');
    inp.addEventListener('input', function () {
      var q = inp.value.trim();
      if (!q) return;
      for (var i = 0; i < D.length; i++) {
        if (D[i].hi.indexOf(q) !== -1 || D[i].id.toLowerCase().indexOf(q.toLowerCase()) !== -1) { sel = D[i]; break; }
      }
      renderDekho();
      var n = document.getElementById('rm-search'); n.value = q; n.focus();
    });
    app.querySelectorAll('.rm-legend button').forEach(function (b) {
      b.addEventListener('click', function () { divFilter = divFilter === b.dataset.div ? '' : b.dataset.div; renderDekho(); });
    });
    app.querySelectorAll('.rm-dist').forEach(function (p) {
      p.addEventListener('click', function () { sel = byId(p.dataset.id); renderDekho(); document.getElementById('rm-info').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    });
  }

  function startQuiz() {
    if (quizKind === 'mixed') {
      var kinds = shuffle(['river','river','river','nh','nh','nh','district','district','district','district']);
      var pools = { river: shuffle(G.rivers), nh: shuffle(G.highways), district: shuffle(D) };
      var list = kinds.map(function (k) { return pools[k].pop(); });
      quiz = { list: list, kinds: kinds, i: 0, score: 0, streak: 0, best: 0, answered: false, hintUsed: false };
    } else {
      var pool = quizKind === 'river' ? G.rivers : quizKind === 'nh' ? G.highways : D;
      quiz = { list: shuffle(pool).slice(0, 10), i: 0, score: 0, streak: 0, best: 0, answered: false, hintUsed: false };
    }
    quiz.cur = quiz.list[0];
    renderQuiz();
  }
  function curKind() { return quizKind === 'mixed' && quiz && quiz.kinds ? quiz.kinds[quiz.i] : quizKind; }
  function optionsFor(cur) {
    var ck = curKind(); if (ck === 'river' || ck === 'nh') { var src = ck === 'river' ? G.rivers : G.highways; return shuffle([cur].concat(shuffle(src.filter(function (r) { return r !== cur; })).slice(0, 3))); }
    var same = shuffle(D.filter(function (d) { return d.div === cur.div && d.id !== cur.id; }));
    var other = shuffle(D.filter(function (d) { return d.div !== cur.div; }));
    var opts = [cur].concat(same.slice(0, 2)).concat(other.slice(0, 1));
    while (opts.length < 4) opts.push(other[opts.length]);
    return shuffle(opts);
  }
  function renderQuiz(feedback) {
    if (quizKind === 'mixed' && quiz && quiz.i < quiz.list.length) quizKindView = curKind(); else quizKindView = quizKind;
    if (!quiz || quiz.i >= quiz.list.length) {
      var msg = quiz && quiz.score >= 8 ? 'बढ़िया! नक्शा पक्का हो रहा है।' : quiz && quiz.score >= 5 ? 'अच्छा है — एक बार और खेलो, पक्का हो जाएगा।' : 'कोई बात नहीं — पहले नक्शे में tap करके सीखो, फिर खेलो।';
      var bestAll = saveBest(quiz ? quiz.score : 0);
      var shareTxt = 'मैंने PYQ Ghar के राजस्थान नक्शा Quiz में ' + (quiz ? quiz.score : 0) + '/10 score किया! तुम कितना लाओगे? चुनौती: https://pyqghar.com/rajasthan-map.html (FREE, बिना login)';
      app.innerHTML = tabsHtml() + quizKindHtml() + '<div class="rm-info"><h2>Quiz पूरा — score ' + (quiz ? quiz.score : 0) + '/10 ' + (quiz && quiz.score >= 8 ? '🏆' : '') + '</h2><p>' + msg + '</p><p>सबसे लंबी streak: 🔥 ' + (quiz ? quiz.best : 0) + ' · तुम्हारा best score: ' + bestAll + '/10</p>' +
        '<p><button class="btn" id="rm-again">फिर खेलो</button> <a class="btn ghost" href="test.html?id=topic-pyq-geography-1">भूगोल PYQ test</a></p>' +
        '<p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareTxt) + '">📲 दोस्त को चुनौती भेजो</a> <button class="btn ghost" id="rm-copy">चुनौती copy करो</button></p></div>' + noteHtml();
      bindCommon(); bindQuizKind();
      document.getElementById('rm-again').addEventListener('click', startQuiz);
      document.getElementById('rm-copy').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(shareTxt).then(function(){ b.textContent = '✅ copy हो गया'; }); });
      return;
    }
    var cur = quiz.cur;
    if (!quiz.opts) quiz.opts = optionsFor(cur);
    var opts = quiz.opts.map(function (o) {
      var cls = 'rm-opt';
      if (quiz.answered && o === cur) cls += ' right';
      if (quiz.answered && quiz.picked === o && o !== cur) cls += ' wrong';
      return '<button class="' + cls + '" data-hi="' + esc(o.hi) + '"' + (quiz.answered ? ' disabled' : '') + '>' + esc(o.hi) + (curKind() === 'river' ? ' नदी' : '') + '</button>';
    }).join('');
    var q = curKind() === 'river' ? 'नारंगी रंग वाली नदी कौन-सी है?' : curKind() === 'nh' ? 'नारंगी रंग वाला राष्ट्रीय राजमार्ग कौन-सा है?' : 'नारंगी रंग वाला ज़िला कौन-सा है?';
    var hintTxt = curKind() !== 'district'
      ? 'संकेत: ' + esc(cur.fact.split('।')[0]) + '।'
      : 'संकेत: यह <b>' + esc(cur.div) + ' संभाग</b> में है।';
    app.innerHTML = tabsHtml() + quizKindHtml() +
      '<div class="rm-bar"><span>सवाल ' + (quiz.i + 1) + '/10</span><span>score ' + quiz.score + (quiz.streak >= 2 ? ' · 🔥 streak ' + quiz.streak : '') + '</span></div>' +
      '<div class="rm-prog"><i style="width:' + (quiz.i * 10) + '%"></i></div>' +
      '<div class="rm-info" style="border-left-color:#e8590c"><h2>' + q + '</h2>' +
      (quiz.hintUsed ? '<p>' + hintTxt + '</p>' : '<p><button class="btn ghost" id="rm-hint">संकेत लो</button></p>') +
      (feedback || '') + '</div>' + mapSvg() + '<div class="rm-opts">' + opts + '</div>' + noteHtml();
    bindCommon(); bindQuizKind(); bindStage();
    var hint = document.getElementById('rm-hint');
    if (hint) hint.addEventListener('click', function () { quiz.hintUsed = true; renderQuiz(); });
    app.querySelectorAll('.rm-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (quiz.answered) return;
        quiz.answered = true;
        quiz.picked = quiz.opts.filter(function (o) { return o.hi === b.dataset.hi; })[0];
        var right = quiz.picked === cur;
        if (right) { quiz.score++; quiz.streak++; if (quiz.streak > quiz.best) quiz.best = quiz.streak; }
        else quiz.streak = 0;
        var fb = '<p class="rm-pyq">' + (right ? '✅ सही! ' : '❌ गलत। सही जवाब: <b>' + esc(cur.hi) + (curKind() === 'river' ? ' नदी' : '') + '</b>। ') + esc(cur.fact) + (cur.pyq && curKind() !== 'district' ? ' ' + esc(cur.pyq) : '') + '</p>' +
          '<p><button class="btn" id="rm-next">' + (quiz.i === 9 ? 'result देखो' : 'अगला सवाल') + ' →</button></p>';
        renderQuiz(fb);
        document.getElementById('rm-next').addEventListener('click', function () {
          quiz.i++; quiz.answered = false; quiz.hintUsed = false; quiz.opts = null; quiz.picked = null;
          quiz.cur = quiz.list[quiz.i]; renderQuiz();
        });
      });
    });
  }
  function quizKindHtml() {
    return '<div class="rm-chips"><button class="rm-chip' + (quizKind === 'mixed' ? ' on' : '') + '" data-qk="mixed">🔥 Mixed चुनौती</button>' +
      '<button class="rm-chip' + (quizKind === 'river' ? ' on' : '') + '" data-qk="river">🌊 नदी पहचानो</button>' +
      '<button class="rm-chip' + (quizKind === 'nh' ? ' on' : '') + '" data-qk="nh">🛣️ NH पहचानो</button>' +
      '<button class="rm-chip' + (quizKind === 'district' ? ' on' : '') + '" data-qk="district">🗺️ ज़िला पहचानो</button></div>';
  }
  function bindQuizKind() {
    app.querySelectorAll('[data-qk]').forEach(function (b) {
      b.addEventListener('click', function () { quizKind = b.dataset.qk; startQuiz(); });
    });
  }


  var MM = window.RAJ_MINDMAP || { branches: [], yatra: [] };
  function yatraState() { try { return JSON.parse(localStorage.getItem('ssca_map_yatra_v1') || '{}'); } catch (e) { return {}; } }
  function saveYatra(st) { try { localStorage.setItem('ssca_map_yatra_v1', JSON.stringify(st)); } catch (e) {} }
  function saveBest(score) { var st = yatraState(); if (!st.best || score > st.best) { st.best = score; saveYatra(st); } return st.best || score; }
  function renderMind() {
    var st = yatraState(); var done = st.done || [];
    var pct = MM.yatra.length ? Math.round(done.length * 100 / MM.yatra.length) : 0;
    var nextStep = -1; for (var i = 0; i < MM.yatra.length; i++) if (done.indexOf(i) === -1) { nextStep = i; break; }
    var branches = MM.branches.map(function (b, bi) {
      var pts = b.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
      return '<div class="rm-branch" style="border-left-color:' + b.rang + '">' +
        '<button class="rm-branch-head" data-branch="' + bi + '"><span>' + b.icon + ' ' + esc(b.hi) + '</span><span class="rm-hook">' + esc(b.hook) + '</span><span class="rm-arrow">▾</span></button>' +
        '<div class="rm-branch-body" id="rm-branch-' + bi + '"' + (bi === 0 ? '' : ' hidden') + '><ul>' + pts + '</ul>' +
        '<p class="rm-trick">💡 ' + esc(b.trick) + '</p>' +
        '<p><button class="btn" data-golayer="' + b.layer + '">🗺️ नक्शे पर देखो</button> <button class="btn ghost" data-goquiz="' + b.quiz + '">🎯 Quiz से जांचो</button></p></div></div>';
    }).join('');
    var yatra = MM.yatra.map(function (y, yi) {
      var isDone = done.indexOf(yi) !== -1;
      return '<div class="rm-step' + (isDone ? ' done' : '') + (yi === nextStep ? ' next' : '') + '">' +
        '<button class="rm-tick" data-step="' + yi + '" aria-label="पूरा हुआ">' + (isDone ? '✅' : yi === nextStep ? '▶️' : '⬜') + '</button>' +
        '<div><b>' + esc(y.hi) + '</b>' + (yi === nextStep ? ' <span class="rm-new">आज का</span>' : '') + '<br><span>' + esc(y.hook) + '</span></div></div>';
    }).join('');
    app.innerHTML = tabsHtml() +
      '<div class="rm-info rm-mindhero"><h2>🧠 राजस्थान भूगोल — पूरा revision एक Mind Map में</h2>' +
      '<p>बीच में <b>राजस्थान भूगोल</b>, चारों तरफ 7 शाखाएँ। शाखा खोलो, point पढ़ो, trick याद करो, फिर नक्शे पर देखकर Quiz से जांचो — यही hook है, भूलोगे नहीं!</p>' +
      '<p><button class="btn" id="rm-mixed">🔥 Mixed चुनौती शुरू करो (10 सवाल)</button>' + (st.best ? ' <span class="tag">best score ' + st.best + '/10</span>' : '') + '</p></div>' +
      '<div class="rm-center">🏜️ राजस्थान भूगोल</div>' + branches +
      '<h3 class="rm-h3">🛤️ 7 दिन की Revision यात्रा — रोज़ एक step, tick अपने आप save</h3>' +
      '<div class="rm-bar"><span>' + done.length + '/' + MM.yatra.length + ' step पूरे</span><span>' + pct + '%' + (st.streak ? ' · 🔥 ' + st.streak + ' दिन streak' : '') + '</span></div>' +
      '<div class="rm-prog"><i style="width:' + pct + '%"></i></div>' + yatra +
      (nextStep === -1 ? '<div class="rm-info"><h2>🏆 यात्रा पूरी!</h2><p>अब Mixed चुनौती में 10/10 लाओ और दोस्त को चुनौती भेजो।</p></div>' : '') +
      noteHtml();
    bindCommon();
    app.querySelectorAll('[data-branch]').forEach(function (b) {
      b.addEventListener('click', function () { var el = document.getElementById('rm-branch-' + b.dataset.branch); el.hidden = !el.hidden; });
    });
    app.querySelectorAll('[data-golayer]').forEach(function (b) {
      b.addEventListener('click', function () { Object.keys(layers).forEach(function (k) { layers[k] = (k === b.dataset.golayer); }); mode = 'geo'; renderGeo(); window.scrollTo(0, 0); });
    });
    app.querySelectorAll('[data-goquiz]').forEach(function (b) {
      b.addEventListener('click', function () { mode = 'quiz'; quizKind = b.dataset.goquiz; startQuiz(); window.scrollTo(0, 0); });
    });
    document.getElementById('rm-mixed').addEventListener('click', function () { mode = 'quiz'; quizKind = 'mixed'; startQuiz(); window.scrollTo(0, 0); });
    app.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var yi = +b.dataset.step; var st2 = yatraState(); st2.done = st2.done || [];
        var ix = st2.done.indexOf(yi);
        if (ix === -1) {
          st2.done.push(yi);
          var today = new Date(); var key = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
          if (st2.lastDay !== key) { var yest = new Date(today - 864e5); var yk = yest.getFullYear() + '-' + (yest.getMonth() + 1) + '-' + yest.getDate(); st2.streak = (st2.lastDay === yk ? (st2.streak || 0) + 1 : 1); st2.lastDay = key; }
        } else st2.done.splice(ix, 1);
        saveYatra(st2); renderMind();
      });
    });
  }


  /* 🎬 Animation Yatra — reel jaisi udaan, par script/scene apne, copy nahi.
     Camera har scene par zoom/pan hota hai, nadi behti dikhti hai. */
  var ANIM = [
    { icon: '🇮🇳', title: 'भारत का सबसे बड़ा राज्य — राजस्थान', big: '3,42,239 km²',
      text: 'क्षेत्रफल में राजस्थान पूरे भारत में नंबर 1 है — देश का 10.41% हिस्सा अकेले इसी राज्य का है। 41 ज़िले, 7 संभाग।',
      pyq: 'PYQ point: क्षेत्रफल 3,42,239 वर्ग किमी, भारत का 10.41% — हर साल आता है।',
      cam: [380, 346, 1.02, 30], layers: { nadi: false, pahad: false, nh: false, kshetra: false, jheel: false, khanij: false } },
    { icon: '⛰️', title: 'अरावली — दुनिया की सबसे पुरानी पहाड़ी', big: 'गुरु शिखर 1,722 m',
      text: 'अरावली दक्षिण-पश्चिम से उत्तर-पूर्व तिरछी खड़ी है — राज्य को दो हिस्सों में बाँटती है। सबसे ऊँची चोटी गुरु शिखर, माउंट आबू (सिरोही)।',
      pyq: 'PYQ point: चोटी क्रम — गुरु शिखर > सेर > दिलवाड़ा। Trick: "गुरु से जरा अच्छा कुंभ तारा"।',
      cam: [400, 420, 1.55, 42], point: [289, 534], layers: { nadi: false, pahad: true, nh: false, kshetra: true, jheel: false, khanij: false } },
    { icon: '🏜️', title: 'थार — पश्चिम का रेगिस्तान', big: 'राज्य का 61%',
      text: 'अरावली के पश्चिम में विशाल थार मरुस्थल है — जैसलमेर, बाड़मेर, बीकानेर। वर्षा सबसे कम, पर सौर ऊर्जा में यही इलाका आगे है।',
      pyq: 'PYQ point: थार = 61% क्षेत्रफल, सबसे कम वर्षा जैसलमेर, भड़ला सौर पार्क फलोदी।',
      cam: [160, 330, 1.6, 36], point: [107, 314], layers: { nadi: false, pahad: true, nh: false, kshetra: true, jheel: false, khanij: false } },
    { icon: '🌊', title: 'चंबल — एकमात्र बारहमासी नदी', big: 'कोटा से धौलपुर',
      text: 'जानापाव पहाड़ी (मध्य प्रदेश) से निकलकर चित्तौड़गढ़ से राजस्थान में घुसती है, कोटा–सवाई माधोपुर–धौलपुर होकर यमुना में मिलती है। साल भर पानी!',
      pyq: 'PYQ point: चंबल पर 4 बाँध — गांधी सागर, राणा प्रताप, जवाहर, कोटा बैराज। Trick: "गां-रा-ज-को"।',
      cam: [630, 410, 1.65, 40], river: 0, layers: { nadi: true, pahad: false, nh: false, kshetra: false, jheel: false, khanij: false } },
    { icon: '🌊', title: 'बनास — पूरी राजस्थान की नदी', big: 'सबसे लंबी आंतरिक नदी',
      text: 'कुंभलगढ़ की पहाड़ियों से निकलती है और पूरा सफर राजस्थान के अंदर ही करके चंबल में मिल जाती है — राज्य के भीतर बहने वाली सबसे लंबी नदी।',
      pyq: 'PYQ point: बनास उद्गम कुंभलगढ़, संगम चंबल से (रामेश्वर, सवाई माधोपुर)।',
      cam: [470, 460, 1.6, 40], river: 1, layers: { nadi: true, pahad: false, nh: false, kshetra: false, jheel: false, khanij: false } },
    { icon: '🌊', title: 'लूनी — मीठी से खारी', big: 'अजमेर → कच्छ का रण',
      text: 'नाग पहाड़ी (अजमेर) से निकलती है, पहले मीठी, फिर बालोतरा के बाद खारी हो जाती है और कच्छ के रण में समा जाती है।',
      pyq: 'PYQ point: लूनी का पानी बालोतरा के बाद खारा — यह line सीधे PYQ में आई है।',
      cam: [300, 460, 1.6, 40], river: 2, layers: { nadi: true, pahad: false, nh: false, kshetra: false, jheel: false, khanij: false } },
    { icon: '🌊', title: 'माही — कर्क रेखा दो बार!', big: 'बाँसवाड़ा की शान',
      text: 'माही एकमात्र ऐसी नदी है जो कर्क रेखा को दो बार काटती है। बाँसवाड़ा–डूंगरपुर होकर खंभात की खाड़ी में गिरती है।',
      pyq: 'PYQ point: "कर्क रेखा दो बार" = माही। माही बजाज सागर बाँध बाँसवाड़ा में।',
      cam: [400, 600, 1.8, 40], river: 3, layers: { nadi: true, pahad: false, nh: false, kshetra: false, jheel: false, khanij: false } },
    { icon: '💧', title: 'सांभर — नमक की झील', big: 'सबसे बड़ी खारी झील',
      text: 'जयपुर के पास सांभर भारत की सबसे बड़ी अंतःस्थलीय खारी झील है — देश के नमक उत्पादन का बड़ा हिस्सा यहीं से आता है।',
      pyq: 'PYQ point: सांभर = सबसे बड़ी खारी झील; मीठी सबसे बड़ी जयसमंद (ढेबर)।',
      cam: [498, 312, 2.0, 38], point: [498, 312], layers: { nadi: true, pahad: false, nh: false, kshetra: false, jheel: true, khanij: false } },
    { icon: '🛣️', title: 'NH हाईवे + खनिज की झलक', big: 'NH-48 · NH-52',
      text: 'NH-48 दिल्ली–जयपुर–अहमदाबाद और NH-52 सीकर–कोटा राज्य की धमनियाँ हैं। मकराना का संगमरमर और खेतड़ी का ताँबा दुनिया भर में प्रसिद्ध है।',
      pyq: 'PYQ point: NH-48 सबसे व्यस्त, मकराना संगमरमर (डीडवाना-कुचामन), खेतड़ी ताँबा (झुंझुनू)।',
      cam: [470, 360, 1.35, 34], layers: { nadi: false, pahad: false, nh: true, kshetra: false, jheel: false, khanij: true } },
    { icon: '🏆', title: 'पूरी भूगोल एक नज़र में!', big: 'अब Quiz में पहचानो 🎯',
      text: 'अरावली, थार, चंबल–बनास–लूनी–माही, सांभर, NH और खनिज — सब एक साथ। यही नक्शा Mind Map tab में याद trick के साथ है।',
      pyq: 'अगला कदम: Map Quiz में 10 सवाल — नदी, ज़िला, NH पहचानो, score दोस्त को भेजो!',
      cam: [380, 346, 1.02, 26], labels: true, layers: { nadi: true, pahad: true, nh: true, kshetra: true, jheel: true, khanij: false } }
  ];
  function animStop() {
    if (animTimer) { clearTimeout(animTimer); animTimer = null; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  function animSpeak(sc) {
    if (!animVoice || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(sc.title + '। ' + sc.text);
      u.lang = 'hi-IN'; u.rate = 0.98;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function renderAnim() {
    var sc = ANIM[animI];
    Object.keys(sc.layers).forEach(function (k) { layers[k] = sc.layers[k]; });
    var segs = ANIM.map(function (x, i) {
      var cls = i < animI ? 'done' : i === animI ? ('now' + (animPlay ? ' play' : '')) : '';
      return '<span class="rm-seg ' + cls + '"><i></i></span>';
    }).join('');
    var last = animI === ANIM.length - 1;
    app.innerHTML = tabsHtml() +
      '<div class="rm-animwrap" id="rm-animwrap">' +
      '<div class="rm-segs">' + segs + '</div>' +
      mapSvg() +
      '<div class="rm-scenecard" key="' + animI + '">' +
      '<div class="rm-scenehead"><span class="rm-sceneicon">' + sc.icon + '</span><div><h2>' + esc(sc.title) + '</h2>' +
      '<div class="rm-scenebig">' + esc(sc.big) + '</div></div>' +
      '<span class="rm-sceneno">' + (animI + 1) + '/' + ANIM.length + '</span></div>' +
      '<p>' + esc(sc.text) + '</p><p class="rm-pyq">' + esc(sc.pyq) + '</p>' +
      (last ? '<div class="rm-animcta"><button class="rm-btn wa" id="rm-goquiz" type="button">🎯 Map Quiz खेलो — 10 सवाल</button>' +
              '<button class="rm-btn cp" id="rm-gomind" type="button">🧠 Mind Map से याद करो</button></div>' : '') +
      '</div>' +
      '<div class="rm-animbar">' +
      '<button class="rm-chip" id="rm-prev" ' + (animI === 0 ? 'disabled' : '') + '>⏮ पिछला</button>' +
      '<button class="rm-chip rm-playbtn" id="rm-play">' + (animPlay ? '⏸ रोको' : '▶ चलाओ') + '</button>' +
      '<button class="rm-chip" id="rm-next">' + (last ? '↺ फिर से' : 'अगला ⏭') + '</button>' +
      '<button class="rm-chip' + (animVoice ? ' on' : '') + '" id="rm-voice" title="आवाज़">🔊 आवाज़ ' + (animVoice ? 'चालू' : 'बंद') + '</button>' +
      '<button class="rm-chip" id="rm-full" title="पूरी screen">⛶</button>' +
      '</div>' +
      '<p class="rm-hint">▶ दबाओ — नक्शा खुद उड़ेगा: अरावली, थार, नदियाँ, सांभर… हर scene 6-7 second, PYQ point साथ में। आवाज़ चालू करो तो बोलेगा भी।</p>' +
      '</div>' + noteHtml();
    bindCommon();
    function go(i, keepPlay) {
      animStop();
      animI = ((i % ANIM.length) + ANIM.length) % ANIM.length;
      if (!keepPlay) animPlay = false;
      renderAnim();
      if (animPlay) animSpeak(ANIM[animI]);
    }
    document.getElementById('rm-prev').addEventListener('click', function () { go(animI - 1, animPlay); });
    document.getElementById('rm-next').addEventListener('click', function () { go(animI + 1, animPlay); });
    document.getElementById('rm-play').addEventListener('click', function () {
      animPlay = !animPlay;
      if (!animPlay) animStop();
      renderAnim();
      if (animPlay) animSpeak(ANIM[animI]);
    });
    document.getElementById('rm-voice').addEventListener('click', function () {
      animVoice = !animVoice;
      try { localStorage.setItem('rm_voice', animVoice ? '1' : '0'); } catch (e) {}
      if (!animVoice) { try { speechSynthesis.cancel(); } catch (e) {} }
      renderAnim();
      if (animVoice && animPlay) animSpeak(ANIM[animI]);
    });
    document.getElementById('rm-full').addEventListener('click', function () {
      var w = document.getElementById('rm-animwrap');
      try { if (document.fullscreenElement) document.exitFullscreen(); else if (w.requestFullscreen) w.requestFullscreen(); } catch (e) {}
    });
    var gq = document.getElementById('rm-goquiz');
    if (gq) gq.addEventListener('click', function () { animStop(); animPlay = false; mode = 'quiz'; startQuiz(); });
    var gm = document.getElementById('rm-gomind');
    if (gm) gm.addEventListener('click', function () { animStop(); animPlay = false; mode = 'mind'; renderMind(); });
    /* swipe left/right = agla/pichhla scene */
    var stage = document.getElementById('rm-stage'), sx = null;
    if (stage) {
      stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
      stage.addEventListener('pointerup', function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx; sx = null;
        if (dx < -45) go(animI + 1, animPlay);
        else if (dx > 45 && animI > 0) go(animI - 1, animPlay);
      });
    }
    if (animPlay) {
      animTimer = setTimeout(function () {
        if (mode !== 'anim' || !animPlay) return;
        if (animI >= ANIM.length - 1) { animPlay = false; renderAnim(); return; }
        go(animI + 1, true);
      }, 6800);
    }
  }
  function tabsHtml() {
    return '<div class="rm-tabs">' +
      '<button class="rm-tab rm-special' + (mode === 'anim' ? ' on' : '') + '" data-mode="anim">🎬 Animation Yatra <span class="rm-new">NEW</span></button>' +
      '<button class="rm-tab' + (mode === 'mind' ? ' on' : '') + '" data-mode="mind">🧠 Mind Map Revision</button>' +
      '<button class="rm-tab' + (mode === 'geo' ? ' on' : '') + '" data-mode="geo">🌊 नदियाँ व भूगोल <span class="rm-new">SPECIAL</span></button>' +
      '<button class="rm-tab' + (mode === 'dekho' ? ' on' : '') + '" data-mode="dekho">🗺️ ज़िला देखो</button>' +
      '<button class="rm-tab' + (mode === 'quiz' ? ' on' : '') + '" data-mode="quiz">🎯 Map Quiz</button></div>';
  }
  function noteHtml() {
    return '<p class="rm-note">ज़िला सीमा: LGD / NIC Bharatmaps के नक्शे से सरल करके ली गई (CC BY 4.0)। नदी/पर्वत/NH/खनिज/फसल/ऊर्जा/किले की जगह पढ़ाई के लिए लगभग दिखाई गई है — सरकारी काम के लिए नहीं। भारत का नक्शा बाद में आएगा। © Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram t.me/Pyqghar</p>';
  }
  function render() { if (mode === 'anim') renderAnim(); else if (mode === 'mind') renderMind(); else if (mode === 'geo') renderGeo(); else if (mode === 'dekho') renderDekho(); else renderQuiz(); }
  function bindCommon() {
    app.querySelectorAll('.rm-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.mode !== 'anim') { animStop(); animPlay = false; }
        mode = b.dataset.mode;
        if (mode === 'quiz') startQuiz(); else render();
      });
    });
  }
  renderAnim();
})();
