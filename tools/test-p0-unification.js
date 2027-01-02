/* P0 unification harness (2026-12-22): ek mission, ek galti khata,
   backup import merge (galti + syllabus), PYQ-current label sach.
   Chalao: node tools/test-p0-unification.js  (repo root se) */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

/* Fake localStorage + Store, coach-core/guide8 node me load hote hain */
const store = {};
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};
function put(k, v) { store[k] = JSON.stringify(v); }
function get(k) { return JSON.parse(store[k]); }
global.Store = {
  attempts: () => get('ssca_attempts_v1') || [],
  wrongIds: () => get('ssca_wrong_v1') || [],
  skippedIds: () => get('ssca_skipped_v1') || []
};
put('ssca_attempts_v1', []); put('ssca_wrong_v1', []); put('ssca_skipped_v1', []);

const Coach = require(path.join(root, 'assets/js/coach-core.js'));
global.Coach = Coach;
let passed = 0;
function ok(name, fn) { fn(); passed++; console.log('ok -', name); }

/* 1. Galti loop: shabd 48h/3/7 = code offsets 1/3/7, stage kul 3 */
ok('galti loop offsets 1/3/7, graduate 7ve din', () => {
  assert.deepStrictEqual(Coach.GALTI_LOOP.offsets, [1, 3, 7]);
  assert.strictEqual(Coach.GALTI_LOOP.stages, 3);
  const q = {};
  const ques = [{ id: 'a', answer: 1 }];
  Coach.applyResultToQueue(q, ques, [0], 'normal', '2026-12-22', [false]);
  assert.strictEqual(q.a.due, '2026-12-23');            // kal, 48 ghante ke andar
  Coach.applyResultToQueue(q, ques, [1], 'revision', '2026-12-23', [false]);
  assert.strictEqual(q.a.due, '2026-12-25');            // galti ke 3re din
  Coach.applyResultToQueue(q, ques, [1], 'revision', '2026-12-25', [false]);
  assert.strictEqual(q.a.due, '2026-12-29');            // galti ke 7ve din
  const r = Coach.applyResultToQueue(q, ques, [1], 'revision', '2026-12-29', [false]);
  assert.deepStrictEqual(r.graduated, ['a']);
  assert.strictEqual(Object.keys(q).length, 0);
});

/* 2. Ek galti khata: E-only backlog me, skipped-only alag, union ek ginati */
ok('unified galti union + E-only notebook me', () => {
  const uni = Coach.unifiedGalti({
    wrongIds: ['w1'], skippedIds: ['e1', 's1'],
    queue: { e1: { stage: 0, due: '2026-12-23', via: 'E' } },
    galti: { g1: { kind: 'concept', closed: false }, c1: { kind: 'silly', closed: true } },
    today: '2026-12-22'
  });
  assert.strictEqual(uni.open, 3);                      // w1 + e1 + g1, ek-ek baar
  assert.strictEqual(uni.eOnly, 2);
  assert.strictEqual(uni.skippedOnly, 1);
  assert.strictEqual(uni.closed, 1);
  assert.strictEqual(uni.unmarked, 2);
  const bank = {};
  ['w1', 'e1', 's1', 'g1'].forEach((id) => { bank[id] = { id, subject: 'history' }; });
  const nb = Coach.errorNotebook(['w1'], ['e1', 's1'],
    { e1: { stage: 0, due: '2026-12-23', via: 'E' } }, bank, '2026-12-22',
    { g1: { kind: 'concept', closed: false } });
  assert.strictEqual(nb.entries.length, 4);             // E-only gayab nahi
  assert.strictEqual(nb.eCount, 2);
  assert.strictEqual(nb.openCount, 3);
  assert.strictEqual(nb.entries.find((e) => e.q.id === 'e1').stages, 3);
});

/* 3. Guide8 summary bhi wahi backlog ginati */
ok('guide8 galtiSummary unified', () => {
  put('ssca_wrong_v1', ['w1']); put('ssca_skipped_v1', ['e1']);
  put('ssca_revision_v1', { e1: { stage: 0, due: '2026-12-23', via: 'E' } });
  put('ssca_galti_v1', { g1: { kind: 'concept', closed: false } });
  delete require.cache[require.resolve(path.join(root, 'assets/js/guide8.js'))];
  const Guide8 = require(path.join(root, 'assets/js/guide8.js'));
  const sum = Guide8.galtiSummary();
  assert.strictEqual(sum.open, 3);
  assert.deepStrictEqual(sum.openIds.slice().sort(), ['e1', 'g1', 'w1']);
  assert.strictEqual(sum.byKind.concept, 1);
});

/* 4. Mission denominator = kul items, done-map lambai nahi (2/5 vs 0/5 bug) */
ok('mission summary denominator kul items', () => {
  const items = ['roz20', 'study1', 'study2', 'adaptive', 'revision']
    .map((id) => ({ id, kind: id === 'roz20' ? 'roz20' : id === 'revision' ? 'revision' : id === 'adaptive' ? 'adaptive' : 'study', subject: 'x' }));
  const sum = Coach.missionSummary(items, { done: {}, core: {}, attempts: [], today: '2026-12-22' });
  assert.strictEqual(sum.done, 0);
  assert.strictEqual(sum.total, 5);                     // pehle 0/0 -> ginati gayab thi
  /* v158 automatic: manual done-map akela mission pura nahi karta */
  const sum2 = Coach.missionSummary(items, { done: { study1: true, study2: true }, core: {}, attempts: [], today: '2026-12-22' });
  assert.strictEqual(sum2.done + '/' + sum2.total, '0/5');
  const att = [{ at: new Date('2026-12-22T10:00:00').getTime(), testId: 'x', bySubject: { x: { total: 12 } } }];
  const sum3 = Coach.missionSummary(items, { done: {}, core: {}, attempts: att, today: '2026-12-22' });
  assert.strictEqual(sum3.done, 2); /* study1+study2 attempt se */
});

/* 5. Teen mission state sync: legacy tick canonical me, uncheck mirror me */
ok('mission states merge/mirror, key delete nahi', () => {
  put('ssca_attempts_v1', []);
  put('ssca_mission_v1', { date: '2026-12-22', done: {} });
  put('ssca_daily_mission_v1', { date: '2026-12-22', tasks: { roz20: true, test: false, notebook: false } });
  put('ssca_hour_plan_v1', { date: '2026-12-22', step: 1 });
  /* v158: legacy manual tick sach nahi; roz20 asal 20 facts se banta hai */
  const roz = {}; for (let i = 0; i < 20; i++) roz['f' + i] = '2026-12-22';
  put('ssca_roz20_v1', roz);
  const merged = Coach.mergeMissionStates('2026-12-22');
  assert.strictEqual(merged.state.done.roz20, true);
  assert.strictEqual(merged.hour.step, 1);
  Coach.setMissionDone('roz20', false, '2026-12-22');
  assert.strictEqual(get('ssca_mission_v1').done.roz20, false);
  assert.strictEqual(get('ssca_daily_mission_v1').tasks.roz20, false);
  assert.strictEqual(get('ssca_hour_plan_v1').step, 0);
  Coach.setMissionDone('revision', true, '2026-12-22');
  assert.strictEqual(get('ssca_daily_mission_v1').tasks.notebook, true);
  const mt = Coach.missionToday({ track: 'police', attempts: [], dueCount: 3, today: '2026-12-22' });
  assert.strictEqual(mt.total, mt.items.length);
  assert.ok(mt.items.some((i) => i.id === 'roz20'));
  assert.ok(mt.items.some((i) => i.id === 'revision'));
  console.log('   mission items:', mt.items.map((i) => i.id).join(','), '=', mt.done + '/' + mt.total);
});

/* 6. Backup import merge: galti + syllabus + mission, reconciliation */
ok('backup merge galti/syllabus/mission + reconciliation', () => {
  const current = {
    ssca_attempts_v1: [{ testId: 't1', at: 1, score: 10 }],
    ssca_wrong_v1: ['w1'],
    ssca_galti_v1: {
      a: { kind: 'silly', streak: 1, lapses: 1, closed: false, subject: 'history', lastWrong: '2026-12-20', lastCorrectDay: '2026-12-21' },
      b: { kind: '', streak: 0, lapses: 2, closed: true, closedDay: '2026-12-19', subject: 'polity', lastWrong: '2026-12-18', lastCorrectDay: '2026-12-19' }
    },
    ssca_done_qids_v1: { q1: 100, q2: 200 },
    ssca_seen_v1: { q1: 100 },
    ssca_mission_v1: { date: '2026-12-22', done: { roz20: true }, core: { roz20: true } },
    ssca_daily_mission_v1: { date: '2026-12-22', tasks: { roz20: true } },
    ssca_hour_plan_v1: { date: '2026-12-22', step: 1 },
    ssca_exam_date_v1: { police: '2027-01-10' },
    ssca_coach_profile_v1: { track: 'police' }
  };
  const imported = {
    ssca_attempts_v1: [{ testId: 't1', at: 1, score: 10 }, { testId: 't2', at: 2, score: 12 }],
    ssca_wrong_v1: ['w1', 'w2'],
    ssca_galti_v1: {
      a: { kind: '', streak: 0, lapses: 3, closed: false, subject: 'history', lastWrong: '2026-12-22', lastCorrectDay: '' },
      b: { kind: 'concept', streak: 0, lapses: 1, closed: false, subject: 'polity', lastWrong: '2026-12-21', lastCorrectDay: '' },
      c: { kind: 'guess', streak: 0, lapses: 1, closed: false, subject: 'science', lastWrong: '2026-12-22', lastCorrectDay: '' }
    },
    ssca_done_qids_v1: { q2: 150, q3: 300 },
    ssca_seen_v1: { q3: 300 },
    ssca_mission_v1: { date: '2026-12-22', done: { revision: true }, core: { notebook: true } },
    ssca_daily_mission_v1: { date: '2026-12-22', tasks: { notebook: true } },
    ssca_hour_plan_v1: { date: '2026-12-22', step: 3 },
    ssca_exam_date_v1: { police: '2027-02-01', patwar: '2027-03-01' },
    ssca_coach_profile_v1: { track: 'patwar' },
    ssca_answered_qids_v1: { q9: 400 }
  };
  const merged = Coach.mergeBackup(current, imported);
  assert.strictEqual(merged.ssca_attempts_v1.length, 2);          // duplicate ek baar
  assert.deepStrictEqual(merged.ssca_wrong_v1, ['w1', 'w2']);
  assert.strictEqual(Object.keys(merged.ssca_galti_v1).length, 3); // koi entry gayab nahi
  assert.strictEqual(merged.ssca_galti_v1.a.kind, 'silly');        // bhara kind bacha
  assert.strictEqual(merged.ssca_galti_v1.a.lapses, 3);
  assert.strictEqual(merged.ssca_galti_v1.a.closed, false);
  assert.strictEqual(merged.ssca_galti_v1.b.closed, false);        // band ke baad nayi galti = khula
  assert.strictEqual(merged.ssca_galti_v1.b.kind, 'concept');
  assert.deepStrictEqual(merged.ssca_done_qids_v1, { q1: 100, q2: 200, q3: 300 });
  assert.deepStrictEqual(merged.ssca_seen_v1, { q1: 100, q3: 300 });
  assert.strictEqual(merged.ssca_mission_v1.done.roz20, true);
  assert.strictEqual(merged.ssca_mission_v1.done.revision, true);
  assert.strictEqual(merged.ssca_daily_mission_v1.tasks.notebook, true);
  assert.strictEqual(merged.ssca_hour_plan_v1.step, 3);
  assert.strictEqual(merged.ssca_exam_date_v1.police, '2027-01-10'); // is device ka sach
  assert.strictEqual(merged.ssca_exam_date_v1.patwar, '2027-03-01'); // imported bhara
  assert.strictEqual(merged.ssca_coach_profile_v1.track, 'police');
  assert.deepStrictEqual(merged.ssca_answered_qids_v1, { q9: 400 });
  const r = merged.__reconciliation;
  assert.deepStrictEqual(r.galti, { before: 2, imported: 3, after: 3 });
  assert.deepStrictEqual(r.doneQids, { before: 2, imported: 2, after: 3 });
  assert.deepStrictEqual(r.attempts, { before: 1, imported: 2, after: 2 });
  assert.ok(!Object.keys(merged).includes('__reconciliation'));    // storage me key nahi ghusega

  /* Restore logic: common.js importData merged keys localStorage me likhta
     hai — wahi kadam yahan, phir wapas padhkar ginati milao. */
  Object.keys(merged).forEach((k) => put(k, merged[k]));
  assert.strictEqual(Object.keys(get('ssca_galti_v1')).length, 3);
  assert.strictEqual(Object.keys(get('ssca_done_qids_v1')).length, 3);
  assert.strictEqual(get('ssca_attempts_v1').length, 2);
  assert.strictEqual(store.__reconciliation, undefined);
  console.log('   reconciliation:', JSON.stringify({ galti: r.galti, doneQids: r.doneQids, attempts: r.attempts }));
});

/* 7. PYQ-current label sach: dono test asal PYQ, repeat max-2 */
ok('topic-pyq-current asal PYQ, repeat max-2', () => {
  global.window = global;
  /* common.js BANK_CHUNKS wali hi suchi — v160 split ke -b hisse sahit,
     warna bank 13,364 ginata hai (asal 18,339). Naya chunk jude to
     yahan + generate-site-data + generate-pyq-repeat, teeno me jodo. */
  const chunks = ['data/questions-current.js', 'data/pyq.js', 'data/questions-police-pyq.js',
    'data/questions-police-pyq-b.js', 'data/questions-patwar-pyq.js', 'data/questions-vdo-pyq.js',
    'data/questions-library-pyq.js', 'data/questions-library-pyq-b.js', 'data/questions-library-pyq-2.js',
    'data/questions-library-pyq-2b.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-3b.js', 'data/questions-library-pyq-4.js',
    'data/questions-library-pyq-4b.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-5b.js',
    'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js',
    'data/questions-library-pyq-9.js'];
  chunks.forEach((c) => require(path.join(root, c)));
  require(path.join(root, 'data/tests.js'));
  const bank = [].concat(global.QUESTIONS_CURRENT || [], global.QUESTIONS_POLICE_PYQ || [],
    global.QUESTIONS_PATWAR_PYQ || [], global.QUESTIONS_VDO_PYQ || [],
    global.QUESTIONS_LIBRARY_PYQ || [], global.QUESTIONS_PYQ || []);
  const byId = {}; bank.forEach((q) => { byId[q.id] = q; });
  assert.strictEqual(bank.length, 18852); /* 25-12-2026 v167 F1: + Headmaster 2018 Paper-I fulfill 130 (Q76/Q77 duplicate skip) */
  const occ = {};
  global.TESTS.forEach((t) => t.qids.forEach((id) => { occ[id] = (occ[id] || 0) + 1; }));
  assert.strictEqual(Math.max.apply(null, Object.values(occ)), 2);
  for (const [id, n] of [['topic-pyq-current-1', 33]]) {
    const t = global.TESTS.find((x) => x.id === id);
    assert.strictEqual(t.qids.length, n);
    const qs = t.qids.map((qid) => byId[qid]);
    assert.ok(qs.every((q) => q && q.subject === 'current' && q.source !== 'practice' && q.pyqPaper),
      id + ' me CA/gair-PYQ prashn hai');
    const diff = {};
    qs.forEach((q) => { diff[q.difficulty] = (diff[q.difficulty] || 0) + 1; });
    console.log('  ', id, n, 'PYQ, difficulty', JSON.stringify(diff));
  }
  const pyqCurrent = bank.filter((q) => q.subject === 'current' && q.source !== 'practice');
  const inTopic = pyqCurrent.filter((q) => global.TESTS.some((t) => t.type === 'topic' && t.qids.includes(q.id)));
  console.log('   PYQ-current kul', pyqCurrent.length, 'topic test me', inTopic.length);
  assert.strictEqual(pyqCurrent.length, 115); /* 25-12-2026 parallel batch se badha, Raasta A se nahi */
  assert.strictEqual(inTopic.length, 33);
});

console.log('\nP0 harness: ' + passed + '/7 passed');
