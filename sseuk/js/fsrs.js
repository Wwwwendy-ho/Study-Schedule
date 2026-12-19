// Sseuk (쓱) — FSRS-6 Spaced Repetition Engine, Storage & Audio
(function (global) {
  'use strict';

  const FSRS_W = [
    0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001,
    1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014,
    1.8729, 0.5425, 0.0912, 0.0658, 0.1542
  ];
  const FSRS_DECAY = -FSRS_W[20];
  const FSRS_FACTOR = Math.pow(0.9, 1 / FSRS_DECAY) - 1;
  const FSRS_RETENTION = 0.9;
  const DAY_MS = 86400000;
  const MIN_MS = 60000;
  const STORAGE_KEY = 'sseuk-state-v1';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function fsrsClampD(d) { return clamp(d, 1, 10); }
  function fsrsInitS(g) { return Math.max(0.1, FSRS_W[clamp(g, 1, 4) - 1]); }
  function fsrsInitD(g) { return fsrsClampD(FSRS_W[4] - Math.exp(FSRS_W[5] * (g - 1)) + 1); }

  function fsrsR(tDays, s) {
    if (!(s > 0)) return 0;
    return Math.pow(1 + FSRS_FACTOR * Math.max(0, tDays) / s, FSRS_DECAY);
  }

  function fsrsInterval(s, retention, maxIvl, useFuzz) {
    const r = retention || FSRS_RETENTION;
    const raw = (s / FSRS_FACTOR) * (Math.pow(r, 1 / FSRS_DECAY) - 1);
    let ivl = clamp(Math.round(raw), 1, maxIvl || 36500);
    if (useFuzz && ivl >= 4) {
      const span = Math.max(1, Math.round(ivl * 0.05));
      const delta = Math.floor(Math.random() * (span * 2 + 1)) - span;
      ivl = clamp(ivl + delta, 2, maxIvl || 36500);
    }
    return ivl;
  }

  function cardRetrievability(rec, now) {
    if (!rec || !rec.fsrsS || !rec.fsrsLast) return null;
    const elapsedDays = Math.max(0, ((now || Date.now()) - rec.fsrsLast) / DAY_MS);
    return fsrsR(elapsedDays, rec.fsrsS);
  }

  function isCoolingDown(rec, now) {
    if (!rec || !rec.fsrsS || !rec.fsrsLast || !rec.reps) return false;
    const tNow = now || Date.now();
    const rNow = cardRetrievability(rec, tNow);
    const rLater = cardRetrievability(rec, tNow + 12 * 3600000);
    return rNow !== null && rNow >= 0.84 && rLater !== null && rLater < 0.85;
  }

  function rankDeckByRetrievability(cards, state, now) {
    const tNow = now || Date.now();
    const soonMap = (state && state.reviewSoon) || {};
    const recMap = (state && state.cards) || {};
    const curStage = (state && state.stageId) || '';

    function tierFor(card) {
      if (soonMap[card.id]) return { tier: 0, score: 0 };
      const rec = recMap[card.id] || {};
      if (rec.tricky || ((rec.lapses || 0) >= 4 && (rec.rescueRemaining || 0) > 0)) {
        return { tier: 1, score: -(rec.lapses || 0) };
      }
      const r = cardRetrievability(rec, tNow);
      if (r === null) {
        return { tier: 5, score: card.stage === curStage ? 0 : 1 };
      }
      if (r >= 0.65 && r <= 0.90) {
        return { tier: 2, score: Math.abs(r - 0.80) };
      }
      if (r < 0.65) {
        return { tier: 3, score: r };
      }
      if (isCoolingDown(rec, tNow)) {
        return { tier: 4, score: r };
      }
      return { tier: 6, score: r };
    }

    return (cards || []).slice().sort(function (a, b) {
      const ta = tierFor(a);
      const tb = tierFor(b);
      if (ta.tier !== tb.tier) return ta.tier - tb.tier;
      if (ta.score !== tb.score) return ta.score - tb.score;
      const ca = recMap[a.id] || {};
      const cb = recMap[b.id] || {};
      return (ca.due || 0) - (cb.due || 0);
    });
  }

  function computeMemoryForecast(state, cards, now) {
    const tNow = now || Date.now();
    const tTomorrow = tNow + DAY_MS;
    const recMap = (state && state.cards) || {};
    let dueNow = 0;
    let dueTomorrow = 0;
    let mastered = 0;
    (cards || []).forEach(function (card) {
      const rec = recMap[card.id];
      if (!rec || !rec.reps) return;
      if ((rec.interval || 0) >= 7) mastered += 1;
      if (rec.due && rec.due <= tNow) dueNow += 1;
      else if (rec.due && rec.due <= tTomorrow) dueTomorrow += 1;
    });
    return { dueNow: dueNow, dueTomorrow: dueTomorrow, mastered: mastered };
  }

  function fsrsNextD(d, g) {
    const delta = -FSRS_W[6] * (g - 3);
    const dPrime = d + delta * ((10 - d) / 9);
    const d0 = fsrsInitD(4);
    return fsrsClampD(FSRS_W[7] * d0 + (1 - FSRS_W[7]) * dPrime);
  }

  function fsrsRecallS(d, s, r, g) {
    const hardPen = g === 2 ? FSRS_W[15] : 1;
    const easyBon = g === 4 ? FSRS_W[16] : 1;
    const inc = Math.exp(FSRS_W[8]) * (11 - d) * Math.pow(s, -FSRS_W[9]) *
      (Math.exp(FSRS_W[10] * (1 - r)) - 1) * hardPen * easyBon;
    return Math.max(0.1, s * (1 + inc));
  }

  function fsrsForgetS(d, s, r) {
    const raw = FSRS_W[11] * Math.pow(d, -FSRS_W[12]) *
      (Math.pow(s + 1, FSRS_W[13]) - 1) * Math.exp(FSRS_W[14] * (1 - r));
    return clamp(raw, 0.1, s);
  }

  function fsrsShortTermS(s, g) {
    const sinc = Math.exp(FSRS_W[17] * (g - 3 + FSRS_W[18])) * Math.pow(s, -FSRS_W[19]);
    return Math.max(0.1, s * (g >= 3 ? Math.max(1, sinc) : sinc));
  }

  function fsrsReview(mem, g, now, opts) {
    opts = opts || {};
    const retention = opts.retention || FSRS_RETENTION;
    const maxIvl = opts.maxIvl || 36500;
    const tNow = now || Date.now();
    if (!mem || !mem.s || !mem.d) {
      const s0 = fsrsInitS(g);
      const d0 = fsrsInitD(g);
      return { s: s0, d: d0, ivl: fsrsInterval(s0, retention, maxIvl) };
    }
    const elapsedDays = mem.last ? Math.max(0, (tNow - mem.last) / DAY_MS) : 0;
    const s = elapsedDays < 1
      ? fsrsShortTermS(mem.s, g)
      : (g === 1 ? fsrsForgetS(mem.d, mem.s, fsrsR(elapsedDays, mem.s))
        : fsrsRecallS(mem.d, mem.s, fsrsR(elapsedDays, mem.s), g));
    const d = fsrsNextD(mem.d, g);
    return { s: s, d: d, ivl: fsrsInterval(s, retention, maxIvl, opts.fuzz !== false) };
  }

  const RATING_G = { again: 1, hard: 2, good: 3, easy: 4 };

  function gradeCardFSRS6(card, rating, now, retention) {
    const tNow = now || Date.now();
    const g = RATING_G[rating] || 3;
    const prev = card || { reps: 0, lapses: 0, state: 'new', learningStep: 0 };
    const mem = (prev.fsrsS && prev.fsrsD) ? { s: prev.fsrsS, d: prev.fsrsD, last: prev.fsrsLast } : null;
    const res = fsrsReview(mem, g, tNow, { retention: retention || FSRS_RETENTION, fuzz: true });

    let dueMs;
    let state = prev.state || 'new';
    let learningStep = prev.learningStep || 0;
    let lapses = prev.lapses || 0;
    let ivlDays = res.ivl;

    if (rating === 'again') {
      lapses += (prev.reps > 0 ? 1 : 0);
      state = 'learning';
      learningStep = 0;
      dueMs = 10 * MIN_MS;
      ivlDays = 0;
    } else if (rating === 'hard' && (!mem || prev.state === 'new' || prev.state === 'learning')) {
      state = 'learning';
      learningStep = 1;
      dueMs = 12 * 3600000;
      ivlDays = 0.5;
    } else {
      state = 'review';
      learningStep = 0;
      ivlDays = Math.max(1, res.ivl);
      dueMs = ivlDays * DAY_MS;
    }

    return {
      fsrsS: res.s,
      fsrsD: res.d,
      fsrsLast: tNow,
      interval: ivlDays,
      due: tNow + dueMs,
      reps: (prev.reps || 0) + 1,
      lapses: lapses,
      state: state,
      learningStep: learningStep
    };
  }

  function formatInterval(ms) {
    const mins = Math.round(ms / MIN_MS);
    if (mins < 60) return mins + 'm';
    const hrs = Math.round(ms / 3600000);
    if (hrs < 24) return hrs + 'h';
    const days = Math.round(ms / DAY_MS);
    if (days < 14) return days + 'd';
    if (days < 60) return Math.round(days / 7) + 'w';
    if (days < 365) return Math.round(days / 30) + 'mo';
    return Math.round(days / 365) + 'y';
  }

  function previewIntervals(card, now, retention) {
    const tNow = now || Date.now();
    const out = {};
    ['again', 'hard', 'good', 'easy'].forEach(function (r) {
      const next = gradeCardFSRS6(card, r, tNow, retention);
      out[r] = formatInterval(next.due - tNow);
    });
    return out;
  }

  function todayKey(d) {
    const dt = d ? new Date(d) : new Date();
    return dt.toISOString().slice(0, 10);
  }

  const CHECKPOINTS = [
    { level: 1, name: 'Guided', desc: 'Clean Korean front; tap for full pronunciation, example & tips', cardsToAdvance: 6 },
    { level: 2, name: 'Light Hints', desc: 'Clean Korean front; tap for sound, example & translation', cardsToAdvance: 6 },
    { level: 3, name: 'Pure Hangul', desc: 'Korean only on front; tap to reveal meaning & sound', cardsToAdvance: 6 },
    { level: 4, name: 'Solo Reading', desc: 'Raw Korean immersion; concise meaning check only', cardsToAdvance: 0 }
  ];

  function getStageCheckpoint(state, stageId) {
    state.checkpoints = state.checkpoints || {};
    const rec = state.checkpoints[stageId];
    if (!rec) {
      return { level: 1, stepCount: 0, maxReached: 1, manual: false };
    }
    return {
      level: clamp(rec.level || 1, 1, 4),
      stepCount: rec.stepCount || 0,
      maxReached: clamp(rec.maxReached || rec.level || 1, 1, 4),
      manual: Boolean(rec.manual)
    };
  }

  function setStageCheckpoint(state, stageId, level) {
    state.checkpoints = state.checkpoints || {};
    const prev = getStageCheckpoint(state, stageId);
    const nextLvl = clamp(Number(level) || 1, 1, 4);
    state.checkpoints[stageId] = {
      level: nextLvl,
      stepCount: 0,
      maxReached: Math.max(prev.maxReached, nextLvl),
      manual: true
    };
    return state.checkpoints[stageId];
  }

  function getEffectiveCardCheckpoint(state, card, stageId) {
    const base = getStageCheckpoint(state, stageId);
    if (!card || card.isCustom) return base.level;
    if (base.manual) return base.level;
    const rec = state.cards && state.cards[card.id];
    if (!rec || !rec.reps) return base.level;
    if (rec.rescueRemaining > 0 || rec.tricky || ((rec.lapses || 0) > 0 && (rec.readStrength || 0) < 2)) {
      return clamp(base.level - 1, 1, 4);
    }
    const bonus = ((rec.interval || 0) >= 7 || (rec.readStrength || 0) >= 4) ? 3
      : ((rec.interval || 0) >= 3 || (rec.readStrength || 0) >= 3) ? 2
      : ((rec.readStrength || 0) >= 2 || (rec.reps || 0) >= 2) ? 1
      : 0;
    return clamp(Math.max(base.level, 1 + bonus), 1, 4);
  }

  function advanceCheckpointProgress(state, stageId) {
    state.checkpoints = state.checkpoints || {};
    const cur = getStageCheckpoint(state, stageId);
    if (cur.level >= 4) {
      state.checkpoints[stageId] = cur;
      return { advanced: false, level: 4 };
    }
    cur.stepCount += 1;
    const req = CHECKPOINTS[cur.level - 1].cardsToAdvance || 6;
    if (cur.stepCount >= req) {
      cur.level += 1;
      cur.stepCount = 0;
      cur.maxReached = Math.max(cur.maxReached, cur.level);
      state.checkpoints[stageId] = cur;
      return { advanced: true, level: cur.level };
    }
    state.checkpoints[stageId] = cur;
    return { advanced: false, level: cur.level };
  }

  function maskRomanization(rom) {
    const clean = String(rom || '').trim();
    if (!clean) return '';
    if (clean.length <= 2) return clean.charAt(0) + '···';
    const prefixLen = clean.length >= 8 ? 2 : 1;
    return clean.slice(0, prefixLen) + '···';
  }

  function defaultState() {
    return {
      onboarded: false,
      tier: 'complete_beginner',
      stageId: 'cb-vowels',
      mode: 'scroll', // 'scroll' | 'anki'
      theme: 'sakura-dyn',
      blossomDefaulted: true,
      muted: false,
      autoSpeak: false,
      streak: 0,
      bestStreak: 0,
      dayStreak: 0,
      bestDayStreak: 0,
      lastActiveDate: '',
      milestoneShownDate: '',
      totalReviewed: 0,
      todayCount: 0,
      todayDate: todayKey(),
      dailyGoal: 20,
      dailyHistory: {},
      ratingCounts: { again: 0, hard: 0, good: 0, easy: 0 },
      pollStats: { right: 0, total: 0 },
      recentLog: [],
      cards: {}, // cardId -> FSRS record + tricky
      reviewSoon: {}, // cardId -> timestamp queued
      checkpoints: {}, // stageId -> { level, stepCount, maxReached, manual }
      confusions: {}, // pairKey -> { misses, hits }
      seenCards: {}, // cardId -> firstSeenTimestamp
      searchHistory: [], // up to 10 recent unique search queries
      activeDeckId: '',
      customDecks: [],
      saved: {}  // legacy alias migrated to reviewSoon
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = Object.assign(base, parsed);
      const today = todayKey();
      if (merged.todayDate !== today) {
        merged.todayDate = today;
        merged.todayCount = 0;
      }
      merged.cards = merged.cards || {};
      merged.saved = merged.saved || {};
      merged.reviewSoon = merged.reviewSoon || {};
      merged.checkpoints = merged.checkpoints || {};
      merged.confusions = merged.confusions || {};
      // Backward-compatible migration from legacy `saved`
      if (Object.keys(merged.reviewSoon).length === 0 && Object.keys(merged.saved).length > 0) {
        Object.keys(merged.saved).forEach(function (id) {
          if (merged.saved[id]) merged.reviewSoon[id] = Date.now();
        });
      }
      merged.dailyHistory = merged.dailyHistory || {};
      merged.ratingCounts = Object.assign({ again: 0, hard: 0, good: 0, easy: 0 }, merged.ratingCounts || {});
      merged.pollStats = Object.assign({ right: 0, total: 0 }, merged.pollStats || {});
      merged.recentLog = Array.isArray(merged.recentLog) ? merged.recentLog : [];
      merged.dailyGoal = merged.dailyGoal || 20;
      merged.seenCards = merged.seenCards || {};
      merged.searchHistory = Array.isArray(merged.searchHistory) ? merged.searchHistory.slice(0, 10) : [];
      merged.activeDeckId = merged.activeDeckId || '';
      merged.customDecks = Array.isArray(merged.customDecks) ? merged.customDecks : [];
      if (!parsed.blossomDefaulted && (merged.theme === 'obsidian' || merged.theme === 'snow-dyn')) {
        merged.theme = 'sakura-dyn';
        merged.blossomDefaulted = true;
      }
      return merged;
    } catch (_) {
      return defaultState();
    }
  }

  function recordReviewEvent(state, card, rating) {
    const today = todayKey();
    const yesterday = todayKey(Date.now() - DAY_MS);
    if (state.todayDate !== today) {
      state.todayDate = today;
      state.todayCount = 0;
    }
    if (state.lastActiveDate !== today) {
      if (state.lastActiveDate === yesterday) {
        state.dayStreak = (state.dayStreak || 0) + 1;
      } else {
        state.dayStreak = 1;
      }
      state.lastActiveDate = today;
      if (state.dayStreak > (state.bestDayStreak || 0)) {
        state.bestDayStreak = state.dayStreak;
      }
    } else if (!state.dayStreak) {
      state.dayStreak = 1;
      state.bestDayStreak = Math.max(state.bestDayStreak || 0, 1);
    }

    state.todayCount += 1;
    state.totalReviewed += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;

    state.dailyHistory = state.dailyHistory || {};
    state.dailyHistory[today] = (state.dailyHistory[today] || 0) + 1;

    state.ratingCounts = state.ratingCounts || { again: 0, hard: 0, good: 0, easy: 0 };
    if (rating && Object.prototype.hasOwnProperty.call(state.ratingCounts, rating)) {
      state.ratingCounts[rating] += 1;
    }

    if (card) {
      state.recentLog = state.recentLog || [];
      state.recentLog.unshift({
        id: card.id,
        ko: card.ko,
        en: card.en,
        rating: rating || 'good',
        ts: Date.now()
      });
      if (state.recentLog.length > 12) state.recentLog.length = 12;
    }
  }

  function computeStats(state, cards, stages) {
    const today = todayKey();
    const rc = state.ratingCounts || { again: 0, hard: 0, good: 0, easy: 0 };
    const gradedTotal = (rc.again || 0) + (rc.hard || 0) + (rc.good || 0) + (rc.easy || 0);
    const retentionPct = gradedTotal > 0 ? Math.round(((rc.good || 0) + (rc.easy || 0)) / gradedTotal * 100) : null;

    const ps = state.pollStats || { right: 0, total: 0 };
    const pollPct = ps.total > 0 ? Math.round((ps.right / ps.total) * 100) : null;

    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * DAY_MS);
      const key = todayKey(dt);
      last7Days.push({
        date: key,
        label: i === 0 ? 'Today' : dayLabels[dt.getDay()],
        count: (state.dailyHistory && state.dailyHistory[key]) || (key === today ? (state.todayCount || 0) : 0)
      });
    }

    let mastered = 0;
    let reviewing = 0;
    let learning = 0;
    let unseen = 0;
    let trickyCount = 0;
    const reviewSoonMap = state.reviewSoon || {};
    const reviewSoonCount = Object.keys(reviewSoonMap).length;
    const needsAttention = [];

    (cards || []).forEach(function (card) {
      const rec = state.cards && state.cards[card.id];
      const isSoon = Boolean(reviewSoonMap[card.id]);
      const isTricky = Boolean(rec && rec.tricky);
      if (isTricky) trickyCount += 1;
      if ((isSoon || isTricky) && needsAttention.length < 5) {
        needsAttention.push({
          id: card.id,
          ko: card.ko,
          en: card.en,
          reason: isSoon ? 'Review Soon' : 'Tricky'
        });
      }
      if (!rec || !rec.reps) {
        unseen += 1;
      } else if ((rec.interval || 0) >= 7) {
        mastered += 1;
      } else if (rec.state === 'review') {
        reviewing += 1;
      } else {
        learning += 1;
      }
    });

    const stageProgress = (stages || []).map(function (st) {
      const stCards = (cards || []).filter(function (c) { return c.stage === st.id; });
      let seen = 0;
      let stMastered = 0;
      stCards.forEach(function (c) {
        const rec = state.cards && state.cards[c.id];
        if (rec && rec.reps > 0) seen += 1;
        if (rec && (rec.interval || 0) >= 7) stMastered += 1;
      });
      const total = stCards.length || 1;
      return {
        id: st.id,
        title: st.title,
        tier: st.tier,
        seen: seen,
        mastered: stMastered,
        total: stCards.length,
        pct: Math.round((seen / total) * 100)
      };
    });

    const goal = state.dailyGoal || 20;
    const todayCount = state.todayCount || 0;
    const goalPct = Math.min(100, Math.round((todayCount / goal) * 100));

    let insight = '';
    if (todayCount === 0) {
      insight = 'Fresh day! Swipe a few cards or hit Anki to build your streak.';
    } else if (reviewSoonCount > 0) {
      insight = todayCount + ' reviewed today · ' + reviewSoonCount + ' card' + (reviewSoonCount > 1 ? 's' : '') + ' queued in Review Soon.';
    } else if (retentionPct !== null) {
      insight = todayCount + ' reviewed today (' + goalPct + '% of daily goal) · ' + retentionPct + '% recall accuracy.';
    } else {
      insight = todayCount + ' reviewed today (' + goalPct + '% of ' + goal + ' goal) · Keep rolling!';
    }

    return {
      todayCount: todayCount,
      dailyGoal: goal,
      goalPct: goalPct,
      streak: state.streak || 0,
      bestStreak: state.bestStreak || 0,
      dayStreak: state.dayStreak || 0,
      bestDayStreak: state.bestDayStreak || 0,
      totalReviewed: state.totalReviewed || 0,
      retentionPct: retentionPct,
      pollPct: pollPct,
      last7Days: last7Days,
      mastery: {
        mastered: mastered,
        reviewing: reviewing,
        learning: learning,
        unseen: unseen,
        reviewSoonCount: reviewSoonCount,
        trickyCount: trickyCount,
        totalCards: (cards || []).length
      },
      stageProgress: stageProgress,
      needsAttention: needsAttention,
      insight: insight
    };
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function resetProgress() {
    const fresh = defaultState();
    saveState(fresh);
    return fresh;
  }

  function exportBackup(state) {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'SSEUK1:' + btoa(bin);
  }

  function importBackup(code) {
    const trimmed = String(code || '').trim();
    const payload = trimmed.indexOf('SSEUK1:') === 0 ? trimmed.slice(7) : trimmed;
    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object' || typeof parsed.cards !== 'object') {
      throw new Error('Invalid backup code');
    }
    const merged = Object.assign(defaultState(), parsed);
    merged.seenCards = merged.seenCards || {};
    merged.searchHistory = Array.isArray(merged.searchHistory) ? merged.searchHistory.slice(0, 10) : [];
    saveState(merged);
    return merged;
  }

  function exportBackupFilePayload(state) {
    return JSON.stringify({
      format: 'sseuk-backup-v1',
      exportedAt: new Date().toISOString(),
      code: exportBackup(state),
      state: state
    }, null, 2);
  }

  function importBackupPayload(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) throw new Error('Empty backup');
    if (trimmed.indexOf('SSEUK1:') === 0 || trimmed.charAt(0) !== '{') {
      return importBackup(trimmed);
    }
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.code === 'string' && parsed.code.indexOf('SSEUK1:') === 0) {
      return importBackup(parsed.code);
    }
    const candidate = (parsed && parsed.state && typeof parsed.state === 'object') ? parsed.state : parsed;
    if (!candidate || typeof candidate !== 'object' || typeof candidate.cards !== 'object') {
      throw new Error('Invalid backup file');
    }
    const merged = Object.assign(defaultState(), candidate);
    merged.seenCards = merged.seenCards || {};
    merged.searchHistory = Array.isArray(merged.searchHistory) ? merged.searchHistory.slice(0, 10) : [];
    saveState(merged);
    return merged;
  }

  // Native neural MP3 playback (ko-KR-SunHiNeural + extra starter/casual clips) with seamless speechSynthesis fallback
  let audioPlayer = null;
  let audioCtx = null;

  function unlockAudio() {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      }
    } catch (_) {}
  }

  function isAutoplayBlockedErr(err) {
    if (!err) return false;
    const msg = String(err.message || '');
    return err.name === 'NotAllowedError' || /not allowed|gesture|interact/i.test(msg);
  }

  function stopActiveSpeech() {
    try {
      if (global.speechSynthesis && global.speechSynthesis.cancel) {
        global.speechSynthesis.cancel();
      }
    } catch (_) {}
    try {
      if (audioPlayer) audioPlayer.pause();
    } catch (_) {}
  }

  function speakWithSynth(text, rate, bcp47) {
    try {
      if (!global.speechSynthesis || !text) return false;
      stopActiveSpeech();
      const clean = String(text).replace(/[()\-~]/g, ' ').trim();
      if (!clean) return false;
      const targetLang = bcp47 || 'ko-KR';
      const prefix = targetLang.split('-')[0].toLowerCase();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = targetLang;
      u.rate = rate || 0.95;
      const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      const exact = voices.find(function (v) { return v.lang && v.lang.toLowerCase() === targetLang.toLowerCase(); });
      const partial = exact || voices.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith(prefix); });
      if (partial) u.voice = partial;
      global.speechSynthesis.speak(u);
      return true;
    } catch (_) {
      return false;
    }
  }

  function speakText(text, bcp47, rate, opts) {
    if (opts && opts.isAuto && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      if (opts.onBlocked) opts.onBlocked();
      return false;
    }
    return speakWithSynth(text, rate, bcp47 || 'en-US');
  }

  function playAudioUrl(url, fallbackText, bcp47, rate, opts) {
    opts = opts || {};
    try {
      if (url && typeof Audio !== 'undefined') {
        stopActiveSpeech();
        if (!audioPlayer) audioPlayer = new Audio();
        audioPlayer.src = url;
        audioPlayer.playbackRate = rate || 1;
        audioPlayer.onerror = function () {
          if (!opts.isAuto) {
            speakWithSynth(fallbackText, rate, bcp47);
          } else if (opts.onBlocked) {
            opts.onBlocked();
          }
        };
        const p = audioPlayer.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function (err) {
            if (isAutoplayBlockedErr(err)) {
              if (opts.onBlocked) opts.onBlocked();
              return;
            }
            if (!opts.isAuto) {
              speakWithSynth(fallbackText, rate, bcp47);
            }
          });
        }
        return true;
      }
      if (opts.isAuto && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        if (opts.onBlocked) opts.onBlocked();
        return false;
      }
      return speakWithSynth(fallbackText, rate, bcp47);
    } catch (_) {
      if (!opts.isAuto) return speakWithSynth(fallbackText, rate, bcp47);
      if (opts.onBlocked) opts.onBlocked();
      return false;
    }
  }

  function speakKo(text, rate, cardId, opts) {
    let cid = cardId;
    if (!cid && global.SseukCurriculum && global.SseukCurriculum.findCardByKo) {
      const match = global.SseukCurriculum.findCardByKo(text);
      if (match) cid = match.id;
    }
    const url = cid ? ('./audio/' + encodeURIComponent(cid) + '.mp3') : '';
    return playAudioUrl(url, text, 'ko-KR', rate || 1, opts);
  }

  function speakExtra(extraKey, fallbackText, bcp47, rate, opts) {
    const url = extraKey ? ('./audio/extra/' + encodeURIComponent(extraKey) + '.mp3') : '';
    return playAudioUrl(url, fallbackText, bcp47 || 'ko-KR', rate || 1, opts);
  }

  const prebufferedUrls = {};
  function prebufferAudioUrls(urls) {
    if (!Array.isArray(urls) || typeof fetch !== 'function') return;
    urls.slice(0, 2).forEach(function (u) {
      if (!u || prebufferedUrls[u]) return;
      prebufferedUrls[u] = true;
      try {
        fetch(u, { cache: 'force-cache' }).catch(function () {});
      } catch (_) {}
    });
  }

  // Subtle Web Audio feedback chimes + ascending pentatonic combo ladder + distinct haptics
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

  function playChime(kind, muted, comboStep) {
    try {
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
        const pattern = (kind === 'unlock' || kind === 'milestone') ? [10, 20, 14]
          : kind === 'quizWin' ? [8, 22, 12]
          : kind === 'quizWrong' ? [18, 16, 10]
          : kind === 'heart' ? [8, 14]
          : kind === 'tick' ? 5
          : 8;
        navigator.vibrate(pattern);
      }
    } catch (_) {}
    if (muted) return;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      if (kind === 'tick') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.025);
        gain.gain.setValueAtTime(0.024, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
        return;
      }

      if (kind === 'quizWrong') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(185, now + 0.12);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
        return;
      }

      if (kind === 'combo' || kind === 'quizWin' || (kind === 'good' && comboStep)) {
        const idx = Math.max(0, (comboStep || 1) - 1) % PENTATONIC.length;
        const freq = PENTATONIC[idx];
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
        return;
      }

      const notes = (kind === 'streak' || kind === 'milestone') ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'unlock' ? [523.25, 783.99, 1174.66]
        : kind === 'heart' ? [587.33, 880]
        : kind === 'good' ? [523.25, 659.25]
        : [440];
      notes.forEach(function (freq, idx) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.18);
      });
    } catch (_) {}
  }

  const AUDIO_CACHE_NAME = 'sseuk-audio-v1';

  function getAudioUrlsForDeck() {
    const cur = global.SseukCurriculum;
    const cards = (cur && cur.CARDS) || [];
    return cards.filter(function (c) {
      return !(cur && cur.isMathCard && cur.isMathCard(c));
    }).map(function (card) {
      return './audio/' + encodeURIComponent(card.id) + '.mp3';
    });
  }

  async function getOfflineAudioStatus() {
    const urls = getAudioUrlsForDeck();
    if (typeof caches === 'undefined' || !urls.length) {
      return { cached: 0, total: urls.length, supported: false };
    }
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const keys = await cache.keys();
      const cachedSet = {};
      keys.forEach(function (req) {
        try {
          const p = new URL(req.url).pathname;
          cachedSet[p] = true;
        } catch (_) {}
      });
      let cached = 0;
      urls.forEach(function (u) {
        try {
          const p = new URL(u, global.location.href).pathname;
          if (cachedSet[p]) cached += 1;
        } catch (_) {}
      });
      return { cached: cached, total: urls.length, supported: true };
    } catch (_) {
      return { cached: 0, total: urls.length, supported: false };
    }
  }

  async function downloadAllOfflineAudio(onProgress) {
    const urls = getAudioUrlsForDeck();
    if (typeof caches === 'undefined' || !urls.length) {
      return { cached: 0, total: urls.length };
    }
    try {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(function () {});
      }
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const keys = await cache.keys();
      const cachedSet = {};
      keys.forEach(function (req) {
        try { cachedSet[new URL(req.url).pathname] = true; } catch (_) {}
      });

      const missing = [];
      let done = 0;
      urls.forEach(function (u) {
        try {
          const p = new URL(u, global.location.href).pathname;
          if (cachedSet[p]) done += 1;
          else missing.push(u);
        } catch (_) {}
      });

      if (onProgress) onProgress(done, urls.length);

      const BATCH = 6;
      for (let i = 0; i < missing.length; i += BATCH) {
        const chunk = missing.slice(i, i + BATCH);
        await Promise.all(chunk.map(async function (u) {
          try {
            const res = await fetch(u, { cache: 'no-store' });
            if (res && res.ok) {
              await cache.put(u, res);
              done += 1;
            }
          } catch (_) {}
        }));
        if (onProgress) onProgress(done, urls.length);
      }
      return { cached: done, total: urls.length };
    } catch (_) {
      return { cached: 0, total: urls.length };
    }
  }

  global.SseukFSRS = {
    FSRS_W: FSRS_W,
    CHECKPOINTS: CHECKPOINTS,
    AUDIO_CACHE_NAME: AUDIO_CACHE_NAME,
    fsrsR: fsrsR,
    cardRetrievability: cardRetrievability,
    isCoolingDown: isCoolingDown,
    rankDeckByRetrievability: rankDeckByRetrievability,
    computeMemoryForecast: computeMemoryForecast,
    fsrsReview: fsrsReview,
    gradeCardFSRS6: gradeCardFSRS6,
    previewIntervals: previewIntervals,
    formatInterval: formatInterval,
    loadState: loadState,
    saveState: saveState,
    resetProgress: resetProgress,
    recordReviewEvent: recordReviewEvent,
    computeStats: computeStats,
    exportBackup: exportBackup,
    importBackup: importBackup,
    exportBackupFilePayload: exportBackupFilePayload,
    importBackupPayload: importBackupPayload,
    getStageCheckpoint: getStageCheckpoint,
    setStageCheckpoint: setStageCheckpoint,
    getEffectiveCardCheckpoint: getEffectiveCardCheckpoint,
    advanceCheckpointProgress: advanceCheckpointProgress,
    maskRomanization: maskRomanization,
    unlockAudio: unlockAudio,
    playAudioUrl: playAudioUrl,
    prebufferAudioUrls: prebufferAudioUrls,
    speakKo: speakKo,
    speakExtra: speakExtra,
    speakText: speakText,
    playChime: playChime,
    getOfflineAudioStatus: getOfflineAudioStatus,
    downloadAllOfflineAudio: downloadAllOfflineAudio
  };
})(window);
