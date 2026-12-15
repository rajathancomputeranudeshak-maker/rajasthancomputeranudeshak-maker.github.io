(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var state = {
    exam: params.get('exam') || 'all',
    type: params.get('type') || 'all',
    subject: params.get('subject') || 'all',
    q: ''
  };

  function chips(elId, options, key) {
    var el = document.getElementById(elId);
    el.innerHTML = options.map(function (o) {
      return '<button type="button" class="chip' + (state[key] === o[0] ? ' on' : '') + '" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join(' ');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state[key] = b.getAttribute('data-v');
      Array.prototype.forEach.call(el.children, function (c) { c.classList.toggle('on', c === b); });
      render();
    });
  }
  chips('f-exam', [['all', 'सभी'], ['suchna', 'सूचना सहायक'], ['anudeshak', 'कंप्यूटर अनुदेशक'], ['police', 'पुलिस कांस्टेबल'], ['patwar', 'पटवार'], ['vdo', 'VDO']], 'exam');
  chips('f-type', [['all', 'सभी'], ['topic', 'टॉपिक टेस्ट'], ['mock', 'फुल मॉक'], ['pyq', 'PYQ टेस्ट']], 'type');

  var sel = document.getElementById('f-subject');
  sel.innerHTML = '<option value="all">सभी विषय</option>' + Object.keys(window.SUBJECTS).map(function (s) {
    return '<option value="' + s + '"' + (state.subject === s ? ' selected' : '') + '>' + window.esc(window.SUBJECTS[s].label) + '</option>';
  }).join('');
  sel.addEventListener('change', function () { state.subject = sel.value; render(); });

  document.getElementById('f-search').addEventListener('input', function (e) {
    state.q = e.target.value.trim().toLowerCase(); render();
  });

  function render() {
    var list = (window.TESTS || []).filter(function (t) {
      if ((state.exam === 'police' || state.exam === 'patwar' || state.exam === 'vdo') && t.exam !== state.exam) return false;
      if (state.exam !== 'all' && state.exam !== 'police' && state.exam !== 'patwar' && state.exam !== 'vdo' && t.exam !== state.exam && t.exam !== 'both') return false;
      if (state.type !== 'all' && t.type !== state.type) return false;
      if (state.subject !== 'all' && t.subject !== state.subject) return false;
      if (state.q && (t.title + ' ' + window.subjectLabel(t.subject || '')).toLowerCase().indexOf(state.q) === -1) return false;
      return true;
    });
    document.getElementById('count-line').textContent = list.length + ' टेस्ट उपलब्ध हैं — हर टेस्ट में समय, नेगेटिव मार्किंग और अंत में पूरा विश्लेषण मिलेगा।';
    document.getElementById('test-list').innerHTML = list.map(window.testCard).join('');
    document.getElementById('no-result').hidden = list.length > 0;
  }
  render();
})();
