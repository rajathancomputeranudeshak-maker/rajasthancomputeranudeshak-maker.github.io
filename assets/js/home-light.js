/* PYQ Ghar — homepage halka (backend phase v413, hissa C)
   Daily Sprint / Drill click par poora bank (~28.6 MB raw, 20 chunk)
   load karne ke bajaye sirf apni bharti ka chhota pool shard
   (data/sprint-pool-*.js) aata hai. Chunav coach-core ke
   sprintQuestions jaisa hi hai: revision-due pehle (max 8), phir
   kamzor-vishay round, hard prathmikta, seen se bachaav, duplicate nahi.
   Revision-due prashn shard me na ho to uska sabse chhota testpack
   (data/qpack-index.js se) aata hai — poora chunk nahi.
   Kuch bhi fail ho to ye reject karta hai aur home.js purane
   loadBank raaste par gir jata hai — student kabhi atakta nahi.
   Chune hue prashn + Hindi/English/option-why carry pack me test
   page tak jaate hain (common.js loadDynamicPack), isliye test page
   par bhi chunk/Hindi-file/why-file download nahi hoti.
   © Vishal Vaishnav • PYQ Ghar • pyqghar.com */
(function (root) {
  'use strict';

  var LEGACY = ['suchna', 'anudeshak', 'police', 'patwar', 'vdo', 'both'];
  var LEVEL_LOCK = {
    police: { fundamentals: 1, law: 1 },
    patwar: { fundamentals: 1, hindi: 1, english: 1 },
    vdo: { fundamentals: 1, hindi: 1, english: 1, panchayat: 1 }
  };

  /* coach-core jaisa hi seeded shuffle (roz ka set pakka, din bhar wahi) */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffled(arr, seedStr) {
    var a = arr.slice(), s = hash(seedStr) || 1;
    function rnd() {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function usableQ(q) { return !!q && (q.source !== 'practice' || q.subject === 'current'); }

  /* Shard ke andar ka pool: generic shard me prashn pehle se sirf usi
     bharti ke asal PYQ + CA/current hain (generator bandhta hai), isliye
     vishay-filter hi kaafi hai. Legacy shard me level-lock vishay sirf
     usi bharti ke exam-tag wale prashno se (coach poolFor jaisa niyam). */
  function poolForShard(pool, track, subject) {
    var qs = pool.questions || [];
    if (pool.shard !== 'legacy') {
      return qs.filter(function (q) { return q.subject === subject && usableQ(q); });
    }
    var locked = LEVEL_LOCK[track] && LEVEL_LOCK[track][subject];
    if (locked) {
      var own = qs.filter(function (q) {
        return q.subject === subject && usableQ(q) && (q.exam || []).indexOf(track) !== -1;
      });
      if (own.length >= 10) return own;
    }
    return qs.filter(function (q) { return q.subject === subject && usableQ(q); });
  }

  /* Shuddh (pure) chunav — node test me bhi chalta hai.
     opts: {track, attempts, today, n, seen, dueQuestions}
     dueQuestions: revision-due prashn (due kram me, max 8) pehle se
     suljhaye hue; jo na mile wo caller chhod deta hai (purana vyavhaar). */
  function selectSprint(pool, Coach, opts) {
    opts = opts || {};
    var track = opts.track || 'both';
    var today = opts.today || Coach.dateKey();
    var n = opts.n || 20;
    var seen = opts.seen || {};
    var out = [], used = {};
    (opts.dueQuestions || []).slice(0, 8).forEach(function (q) {
      if (q && !used[q.id]) { used[q.id] = 1; out.push(q); }
    });
    var past = (opts.attempts || []).filter(function (a) { return Coach.dateKey(a.at) < today; });
    var weights = (pool.weights && pool.weights[track]) || Coach.subjectWeights([], track);
    var prio = Coach.priorityList(weights, Coach.subjectStats(past));
    var seed = 'sprint:' + today + ':' + track;
    var subjects = prio.map(function (p) { return p.subject; });
    var guard = 0;
    while (out.length < n && guard++ < 40) {
      var progressed = false;
      for (var i = 0; i < subjects.length && out.length < n; i++) {
        var s = subjects[i];
        var base = poolForShard(pool, track, s).filter(function (q) { return !used[q.id]; });
        var poolPick = base.filter(function (q) { return q.difficulty === 'hard' && !seen[q.id]; });
        if (!poolPick.length) poolPick = base.filter(function (q) { return q.difficulty === 'hard'; });
        if (!poolPick.length) poolPick = base.filter(function (q) { return q.difficulty !== 'easy'; });
        if (!poolPick.length) continue;
        var pick = shuffled(poolPick, seed + ':' + s + ':' + guard)[0];
        used[pick.id] = 1; out.push(pick); progressed = true;
      }
      if (!progressed) break;
    }
    if (out.length < n) {
      shuffled((pool.questions || []).filter(function (q) { return usableQ(q) && !used[q.id]; }),
        seed + ':fill').forEach(function (q) {
        if (out.length < n) { used[q.id] = 1; out.push(q); }
      });
    }
    return shuffled(out, seed + ':order');
  }

  function validate(qs, n) {
    if (!qs || qs.length !== n) throw new Error('halka chunav adhura: ' + (qs && qs.length));
    var seen = {};
    qs.forEach(function (q) {
      if (!q || !q.id || seen[q.id] || !Array.isArray(q.options) ||
          typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) {
        throw new Error('halka chunav kharab prashn');
      }
      seen[q.id] = 1;
    });
    return qs;
  }

  /* ---------- Browser hissa ---------- */
  var scriptPromises = {};
  function loadScript(src) {
    if (scriptPromises[src]) return scriptPromises[src];
    scriptPromises[src] = new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = src + '?' + (root.DATA_VER || 'd359');
      sc.onload = resolve;
      sc.onerror = function () {
        delete scriptPromises[src];
        reject(new Error('load failed: ' + src));
      };
      document.head.appendChild(sc);
    });
    return scriptPromises[src];
  }
  function shardName(track) {
    return LEGACY.indexOf(track) !== -1 ? 'legacy' : track;
  }
  var poolCache = {};
  function loadPool(track) {
    var name = shardName(track);
    if (!/^[a-z0-9-]+$/.test(name)) return Promise.reject(new Error('bad track'));
    if (poolCache[name]) return Promise.resolve(poolCache[name]);
    return loadScript('data/sprint-pool-' + name + '.js').then(function () {
      var pool = root.SPRINT_POOL;
      if (!pool || pool.shard !== name || !Array.isArray(pool.questions) ||
          pool.questions.length < 40) {
        throw new Error('pool shard mel nahi khaaya: ' + name);
      }
      /* Shard purana ho aur koi prashn baad me shaq-safai me hata ho
         to wo kabhi na aaye (bank bhi use nahi rakhta) */
      if (root.isRemovedShaq) {
        pool.questions = pool.questions.filter(function (q) {
          return !root.isRemovedShaq(q.id);
        });
      }
      poolCache[name] = pool;
      return pool;
    });
  }
  /* Iraada dikhe (button par ungli/mouse) to shard pehle se laa do;
     data-saver par nahi — data bachaana pehle. */
  function prefetch(track) {
    if (root.PYQEnv && root.PYQEnv.saveData) return;
    loadPool(track || 'both').catch(function () {});
  }

  /* Carry pack: chune prashno ke Hindi/English/why shard se, aur
     due prashn testpack se aaye hon to wahan ke merge hue map se. */
  function buildCarry(pool, qs) {
    var carry = { questions: qs, hi: {}, en: {}, why: {} };
    qs.forEach(function (q) {
      var hi = (pool.hi && pool.hi[q.id]) || (root.QUESTIONS_HI && root.QUESTIONS_HI[q.id]);
      var en = (pool.en && pool.en[q.id]) || (root.QUESTIONS_EN && root.QUESTIONS_EN[q.id]);
      var why = (pool.why && pool.why[q.id]) || (root.OPTION_WHY && root.OPTION_WHY[q.id]);
      if (hi) carry.hi[q.id] = hi;
      if (en) carry.en[q.id] = en;
      if (why) carry.why[q.id] = why;
    });
    return carry;
  }

  /* Revision-due prashn suljhao: pehle shard, phir sabse chhota testpack.
     Removed/unknown id chup-chaap chhodo (purana sprint bhi chhodta tha).
     Pack load fail ho to reject — caller purane loadBank raaste par jayega. */
  function resolveDue(pool, dueIds) {
    var byId = {};
    pool.questions.forEach(function (q) { byId[q.id] = q; });
    var missing = dueIds.filter(function (id) { return !byId[id]; });
    if (!missing.length) {
      return Promise.resolve(dueIds.map(function (id) { return byId[id]; }));
    }
    if (!root.loadTestPack) return Promise.reject(new Error('loadTestPack nahi'));
    return loadScript('data/qpack-index.js').then(function () {
      var idx = root.QPACK_INDEX;
      if (!idx || !idx.map || !Array.isArray(idx.packs)) throw new Error('qpack-index kharab');
      var packIds = {};
      missing.forEach(function (id) {
        var pi = idx.map[id];
        if (pi != null && idx.packs[pi]) packIds[idx.packs[pi]] = 1;
      });
      return Promise.all(Object.keys(packIds).map(function (pid) {
        return root.loadTestPack(pid);
      }));
    }).then(function () {
      return dueIds.map(function (id) {
        return byId[id] || (root.BANK_BY_ID && root.BANK_BY_ID[id]) || null;
      }).filter(Boolean);
    });
  }

  function sprint() {
    var Coach = root.Coach;
    if (!Coach) return Promise.reject(new Error('Coach nahi'));
    var prof = Coach.profile();
    var track = prof ? prof.track : 'both';
    var today = Coach.dateKey();
    return loadPool(track).then(function (pool) {
      var dueIds = Coach.dueList(Coach.revisionQueue(), today).slice(0, 8);
      return resolveDue(pool, dueIds).then(function (dueQuestions) {
        var qs = validate(selectSprint(pool, Coach, {
          track: track, attempts: root.Store.attempts(), today: today,
          n: 20, seen: Coach.seen(), dueQuestions: dueQuestions
        }), 20);
        return { track: track, today: today, questions: qs, carry: buildCarry(pool, qs) };
      });
    });
  }

  function drill(type) {
    var Coach = root.Coach;
    if (!Coach || !Coach.DRILLS[type]) return Promise.reject(new Error('drill nahi'));
    var today = Coach.dateKey();
    return loadPool('anudeshak').then(function (pool) {
      /* Shard me drill vishay poore hain — chunav full-bank jaisa hi */
      var qs = validate(Coach.drillQuestions(pool.questions, type, 20,
        'drill:' + type + ':' + today), 20);
      return { today: today, questions: qs, carry: buildCarry(pool, qs) };
    });
  }

  var api = {
    selectSprint: selectSprint, poolForShard: poolForShard,
    sprint: sprint, drill: drill, prefetch: prefetch, shardName: shardName
  };
  root.HomeLight = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
