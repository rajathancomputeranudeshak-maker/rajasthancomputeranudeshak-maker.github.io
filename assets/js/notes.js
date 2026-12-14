/* Anudeshak OS v2 — Smart Notes (search, tags, pin, export/import) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('notes-app')) return;

  var notes = [];
  var currentId = null;
  var activeTag = '';

  function $(id) { return document.getElementById(id); }
  function load() {
    var data = AOS.getJSON(AOS.KEYS.notes, []);
    notes = Array.isArray(data) ? data : [];
    // Migrate v1 single note
    var legacy = AOS.get(AOS.KEYS.notesLegacy);
    if (legacy && !notes.length) {
      notes.push({ id: Date.now(), title: 'My First Note', content: legacy, tags: [], pinned: false, updatedAt: Date.now() });
      save();
      AOS.remove(AOS.KEYS.notesLegacy);
    }
    notes = notes.map(function (n) {
      return {
        id: n.id, title: n.title || 'Untitled', content: n.content || '',
        tags: Array.isArray(n.tags) ? n.tags : [], pinned: !!n.pinned,
        updatedAt: n.updatedAt || (n.date ? Date.parse(n.date) || Date.now() : Date.now())
      };
    });
  }
  function save() { AOS.setJSON(AOS.KEYS.notes, notes); }
  function current() { return notes.find(function (n) { return n.id === currentId; }) || null; }

  function allTags() {
    var set = {};
    notes.forEach(function (n) { n.tags.forEach(function (t) { set[t] = true; }); });
    return Object.keys(set).sort();
  }

  function renderTags() {
    var tags = allTags();
    $('tag-filter').innerHTML = tags.length
      ? '<button type="button" class="chip' + (!activeTag ? ' active' : '') + '" data-tag="">Sab notes</button>' +
        tags.map(function (t) {
          return '<button type="button" class="chip' + (activeTag === t ? ' active' : '') + '" data-tag="' + AOS.esc(t) + '">#' + AOS.esc(t) + '</button>';
        }).join('')
      : '';
    $('tag-filter').querySelectorAll('[data-tag]').forEach(function (btn) {
      btn.addEventListener('click', function () { activeTag = btn.dataset.tag; render(); });
    });
  }

  function renderList() {
    var query = $('search-input').value.trim().toLowerCase();
    var filtered = notes.filter(function (n) {
      if (activeTag && n.tags.indexOf(activeTag) === -1) return false;
      if (!query) return true;
      return (n.title + ' ' + n.content + ' ' + n.tags.join(' ')).toLowerCase().indexOf(query) !== -1;
    }).sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
    $('notes-count').textContent = notes.length + ' notes' + (filtered.length !== notes.length ? ' · ' + filtered.length + ' dikh rahe hain' : '');
    if (!filtered.length) {
      $('notes-list').innerHTML = '<div class="empty"><i class="fa-solid fa-book-open" aria-hidden="true"></i>' +
        '<h3>' + (notes.length ? 'Kuch nahi mila' : 'Koi note nahi hai') + '</h3>' +
        '<p>' + (notes.length ? 'Search ya tag filter badal kar dekho.' : 'Pehla note banao — formula, shortcut ya revision point, sab yahan safe rahega.') + '</p></div>';
      return;
    }
    $('notes-list').innerHTML = filtered.map(function (n) {
      return '<button type="button" class="note-card' + (n.id === currentId ? ' active' : '') + '" data-id="' + n.id + '">' +
        '<h4>' + (n.pinned ? '<i class="fa-solid fa-thumbtack" aria-hidden="true"></i>' : '') + AOS.esc(n.title) + '</h4>' +
        '<p class="note-preview">' + AOS.esc(n.content || 'Khaali note') + '</p>' +
        '<p class="tiny muted" style="margin-top:8px">' + AOS.fmtDate(n.updatedAt) + '</p>' +
        (n.tags.length ? '<span class="tag-row">' + n.tags.map(function (t) {
          return '<span class="tag">#' + AOS.esc(t) + '</span>';
        }).join('') + '</span>' : '') +
        '</button>';
    }).join('');
    $('notes-list').querySelectorAll('[data-id]').forEach(function (card) {
      card.addEventListener('click', function () { openNote(parseInt(card.dataset.id, 10)); });
    });
  }

  function renderEditor() {
    var n = current();
    $('editor-empty').style.display = n ? 'none' : '';
    $('editor').style.display = n ? '' : 'none';
    if (!n) return;
    if (document.activeElement !== $('note-title')) $('note-title').value = n.title;
    if (document.activeElement !== $('note-content')) $('note-content').value = n.content;
    if (document.activeElement !== $('note-tags')) $('note-tags').value = n.tags.join(', ');
    $('pin-btn').innerHTML = '<i class="fa-solid fa-thumbtack" aria-hidden="true"></i> ' + (n.pinned ? 'Unpin' : 'Pin');
    var words = n.content.trim() ? n.content.trim().split(/\s+/).length : 0;
    $('note-meta').textContent = words + ' words · Last update: ' + AOS.fmtDate(n.updatedAt);
  }

  function render() { renderTags(); renderList(); renderEditor(); }

  function openNote(id) {
    currentId = id;
    render();
    if (window.innerWidth <= 1080) $('editor-card').scrollIntoView({ behavior: 'smooth' });
  }
  function newNote() {
    var note = { id: Date.now(), title: 'Naya Note', content: '', tags: [], pinned: false, updatedAt: Date.now() };
    notes.unshift(note);
    save();
    currentId = note.id;
    render();
    $('note-title').focus();
    $('note-title').select();
  }

  var saveTimer = null;
  function autosave() {
    var n = current();
    if (!n) return;
    n.title = $('note-title').value.trim() || 'Untitled';
    n.content = $('note-content').value;
    n.tags = $('note-tags').value.split(',')
      .map(function (t) { return t.trim().toLowerCase().replace(/^#/, ''); })
      .filter(function (t, i, arr) { return t && arr.indexOf(t) === i; })
      .slice(0, 8);
    n.updatedAt = Date.now();
    save();
    $('save-status').innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Save ho gaya';
    renderTags();
    renderList();
    var words = n.content.trim() ? n.content.trim().split(/\s+/).length : 0;
    $('note-meta').textContent = words + ' words · Last update: ' + AOS.fmtDate(n.updatedAt);
  }
  function queueSave() {
    $('save-status').textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(autosave, 500);
  }

  document.addEventListener('DOMContentLoaded', function () {
    load();
    render();
    $('new-note-btn').addEventListener('click', newNote);
    $('search-input').addEventListener('input', renderList);
    ['note-title', 'note-content', 'note-tags'].forEach(function (id) {
      $(id).addEventListener('input', queueSave);
    });
    $('pin-btn').addEventListener('click', function () {
      var n = current();
      if (!n) return;
      n.pinned = !n.pinned;
      save(); render();
      AOS.toast(n.pinned ? 'Note pin ho gaya' : 'Note unpin ho gaya', 'fa-thumbtack');
    });
    $('delete-btn').addEventListener('click', function () {
      var n = current();
      if (!n) return;
      if (!window.confirm('"' + n.title + '" note delete kar dein?')) return;
      notes = notes.filter(function (x) { return x.id !== n.id; });
      currentId = null;
      save(); render();
      AOS.toast('Note delete ho gaya', 'fa-trash');
    });
    $('export-notes-btn').addEventListener('click', function () {
      if (!notes.length) { AOS.toast('Export karne ke liye koi note nahi hai', 'fa-triangle-exclamation'); return; }
      AOS.download('anudeshak-notes-' + AOS.dateKey() + '.json',
        JSON.stringify({ app: 'anudeshak-os-notes', version: 2, notes: notes }, null, 2));
      AOS.toast(notes.length + ' notes export ho gaye', 'fa-download');
    });
    $('import-notes-btn').addEventListener('click', function () { $('import-notes-file').click(); });
    $('import-notes-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      file.text().then(function (text) {
        try {
          var parsed = JSON.parse(text);
          var incoming = Array.isArray(parsed) ? parsed : parsed.notes;
          if (!Array.isArray(incoming)) throw new Error('bad format');
          var added = 0;
          incoming.forEach(function (n) {
            if (!n || typeof n.content !== 'string') return;
            notes.push({
              id: Date.now() + added, title: n.title || 'Imported Note', content: n.content,
              tags: Array.isArray(n.tags) ? n.tags : [], pinned: !!n.pinned,
              updatedAt: n.updatedAt || Date.now()
            });
            added++;
          });
          save(); render();
          AOS.toast(added + ' notes import ho gaye', 'fa-upload');
        } catch (e) {
          AOS.toast('Ye notes backup file nahi lagti', 'fa-triangle-exclamation');
        }
      }).catch(function () { AOS.toast('File padh nahi paye', 'fa-triangle-exclamation'); });
    });
  });
})();
