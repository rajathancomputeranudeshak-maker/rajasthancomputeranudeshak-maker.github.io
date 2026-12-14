/* Figure rendering for PYQ/practice questions.
   q.figure = {type:'bar'|'pie'|'table'|'matrix'|'venn'|'flowchart'|'shapes', ...}
   All values are escaped — figure data is our own verified data, never raw HTML. */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var COLORS = ['#0b4f8a', '#e07b1f', '#178a4c', '#b7791f', '#7c3aed', '#c0392b', '#0e7490', '#a16207'];

  function bar(fig) {
    var series = fig.series || []; // [{name, values:[..]}]
    var cats = fig.categories || [];
    var max = 0;
    series.forEach(function (s) { (s.values || []).forEach(function (v) { if (+v > max) max = +v; }); });
    if (!max) return '';
    var W = 560, H = 260, base = 220, top = 24, left = 44, plotW = W - left - 12;
    var groupW = plotW / Math.max(1, cats.length);
    var barW = Math.min(34, (groupW - 10) / Math.max(1, series.length));
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(fig.title || 'Bar graph') + '" class="fig-svg">';
    svg += '<line x1="' + left + '" y1="' + base + '" x2="' + (W - 8) + '" y2="' + base + '" stroke="currentColor" stroke-width="1.5"/>';
    svg += '<line x1="' + left + '" y1="' + top + '" x2="' + left + '" y2="' + base + '" stroke="currentColor" stroke-width="1.5"/>';
    cats.forEach(function (cat, ci) {
      series.forEach(function (s, si) {
        var v = +(s.values || [])[ci] || 0;
        var h = (base - top) * v / max;
        var x = left + ci * groupW + (groupW - barW * series.length) / 2 + si * barW;
        svg += '<rect x="' + x.toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + (barW - 2) +
          '" height="' + h.toFixed(1) + '" fill="' + COLORS[si % COLORS.length] + '"><title>' +
          esc(s.name) + ' ' + esc(cat) + ': ' + esc(v) + '</title></rect>';
        svg += '<text x="' + (x + barW / 2 - 1).toFixed(1) + '" y="' + (base - h - 4).toFixed(1) +
          '" text-anchor="middle" font-size="11" fill="currentColor">' + esc(v) + '</text>';
      });
      svg += '<text x="' + (left + ci * groupW + groupW / 2).toFixed(1) + '" y="' + (base + 18) +
        '" text-anchor="middle" font-size="12" fill="currentColor">' + esc(cat) + '</text>';
    });
    svg += '</svg>';
    var legend = series.map(function (s, si) {
      return '<span class="fig-leg"><i style="background:' + COLORS[si % COLORS.length] + '"></i>' + esc(s.name) + '</span>';
    }).join(' ');
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') +
      svg + '<div class="fig-legend">' + legend + '</div></figure>';
  }

  function pie(fig) {
    var slices = fig.slices || []; // [{label, value}]
    var total = slices.reduce(function (a, s) { return a + (+s.value || 0); }, 0);
    if (!total) return '';
    var cx = 130, cy = 130, r = 112, ang = -Math.PI / 2, paths = '';
    slices.forEach(function (s, i) {
      var frac = (+s.value || 0) / total, a2 = ang + frac * Math.PI * 2;
      var x1 = cx + r * Math.cos(ang), y1 = cy + r * Math.sin(ang);
      var x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      var large = frac > 0.5 ? 1 : 0;
      paths += '<path d="M' + cx + ',' + cy + ' L' + x1.toFixed(1) + ',' + y1.toFixed(1) +
        ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z" fill="' +
        COLORS[i % COLORS.length] + '" stroke="var(--card,#fff)" stroke-width="1.5"><title>' +
        esc(s.label) + ': ' + esc(s.value) + (fig.unit || '') + '</title></path>';
      ang = a2;
    });
    var legend = slices.map(function (s, i) {
      var pct = Math.round(1000 * (+s.value || 0) / total) / 10;
      return '<span class="fig-leg"><i style="background:' + COLORS[i % COLORS.length] + '"></i>' +
        esc(s.label) + ' — ' + esc(s.value) + esc(fig.unit || '') + ' (' + pct + '%)</span>';
    }).join(' ');
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') +
      '<svg viewBox="0 0 260 260" role="img" aria-label="' + esc(fig.title || 'Pie chart') + '" class="fig-svg fig-pie">' +
      paths + '</svg><div class="fig-legend">' + legend + '</div></figure>';
  }

  function table(fig, cls) {
    var head = (fig.headers || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('');
    var rows = (fig.rows || []).map(function (row) {
      return '<tr>' + row.map(function (c) {
        return '<td>' + (c == null || c === '?' ? '<b>?</b>' : esc(c)) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') +
      '<div style="overflow-x:auto"><table class="analysis fig-table ' + (cls || '') + '">' +
      (head ? '<thead><tr>' + head + '</tr></thead>' : '') + '<tbody>' + rows + '</tbody></table></div></figure>';
  }

  function venn(fig) {
    // fig.circles: [{label,x,y,r}] in 300x200 viewBox; fig.note optional
    var circles = fig.circles || [];
    var svg = '<svg viewBox="0 0 300 200" role="img" aria-label="' + esc(fig.title || 'Venn diagram') + '" class="fig-svg fig-venn">';
    circles.forEach(function (c, i) {
      svg += '<circle cx="' + (+c.x || 150) + '" cy="' + (+c.y || 100) + '" r="' + (+c.r || 55) +
        '" fill="' + COLORS[i % COLORS.length] + '" fill-opacity="0.22" stroke="' + COLORS[i % COLORS.length] + '" stroke-width="2"/>';
      svg += '<text x="' + (+c.x || 150) + '" y="' + ((+c.y || 100) - (+c.r || 55) + 16) +
        '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">' + esc(c.label) + '</text>';
    });
    (fig.numbers || []).forEach(function (n) {
      svg += '<text x="' + (+n.x || 150) + '" y="' + (+n.y || 100) + '" text-anchor="middle" font-size="14" fill="currentColor">' + esc(n.value) + '</text>';
    });
    svg += '</svg>';
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') + svg +
      (fig.note ? '<div class="fig-note">' + esc(fig.note) + '</div>' : '') + '</figure>';
  }

  function flowchart(fig) {
    var steps = fig.steps || []; // [{shape:'oval'|'rect'|'diamond'|'para', label}]
    var html = steps.map(function (s, i) {
      var cls = 'fc-' + (['oval', 'rect', 'diamond', 'para'].indexOf(s.shape) !== -1 ? s.shape : 'rect');
      return (i ? '<div class="fc-arrow">↓</div>' : '') +
        '<div class="fc-step ' + cls + '">' + esc(s.label) + '</div>';
    }).join('');
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') +
      '<div class="fc-wrap">' + html + '</div></figure>';
  }

  function shapes(fig) {
    // fig.items: [{label, desc}] — faithful text description of each figure option
    var html = (fig.items || []).map(function (it) {
      return '<div class="fig-shape"><b>' + esc(it.label) + '</b><span>' + esc(it.desc) + '</span></div>';
    }).join('');
    return '<figure class="qfig">' + (fig.title ? '<figcaption>' + esc(fig.title) + '</figcaption>' : '') +
      '<div class="fig-shapes">' + html + '</div></figure>';
  }

  window.renderFigure = function (q) {
    if (!q || !q.figure || !q.figure.type) return '';
    var f = q.figure;
    try {
      if (f.type === 'bar') return bar(f);
      if (f.type === 'pie') return pie(f);
      if (f.type === 'table') return table(f);
      if (f.type === 'matrix') return table(f, 'fig-matrix');
      if (f.type === 'venn') return venn(f);
      if (f.type === 'flowchart') return flowchart(f);
      if (f.type === 'shapes') return shapes(f);
    } catch (e) { return ''; }
    return '';
  };
})();
