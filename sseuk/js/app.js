// Sseuk (쓱) — Iceberg Engine: Smart "For You" Feed, Native Audio, Challenges & Checkpoints
(function (global) {
  'use strict';

  const F = global.SseukFSRS;
  const C = global.SseukCurriculum;
  const OB = global.SseukOnboarding;
  const L = global.SseukLanguages;
  const D = global.SseukDecks;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveCustomDeck() {
    if (drillSoonMode || !D || !state || !state.activeDeckId) return null;
    const deck = D.getDeck(state, state.activeDeckId);
    return (deck && deck.cards && deck.cards.length) ? deck : null;
  }

  const THEMES = [
    // 18 Living Animated Canvas Scenes
    { id: 'snow-dyn', cat: 'scenes', name: 'Seoul Snow', color: 'linear-gradient(135deg,#e0f2fe,#3b82f6)', dynamic: true },
    { id: 'marine-dyn', cat: 'scenes', name: 'Marine Reef', color: 'linear-gradient(135deg,#22d3ee,#0284c7)', dynamic: true },
    { id: 'sakura-dyn', cat: 'scenes', name: 'Cherry Wind', color: 'linear-gradient(135deg,#f9a8d4,#fb7185)', dynamic: true },
    { id: 'koi-dyn', cat: 'scenes', name: 'Koi Pond', color: 'linear-gradient(135deg,#fb923c,#113834)', dynamic: true },
    { id: 'lantern-dyn', cat: 'scenes', name: 'Sky Lanterns', color: 'linear-gradient(135deg,#fde047,#ea580c)', dynamic: true },
    { id: 'autumn-dyn', cat: 'scenes', name: 'Autumn Leaves', color: 'linear-gradient(135deg,#fbbf24,#dc2626)', dynamic: true },
    { id: 'aurora-dyn', cat: 'scenes', name: 'Northern Lights', color: 'linear-gradient(135deg,#34d399,#8b5cf6)', dynamic: true },
    { id: 'firefly-dyn', cat: 'scenes', name: 'Firefly Woods', color: 'linear-gradient(135deg,#a3e635,#15803d)', dynamic: true },
    { id: 'rain-dyn', cat: 'scenes', name: 'Neon Rain', color: 'linear-gradient(135deg,#fe2c55,#25f4ee)', dynamic: true },
    { id: 'cosmos-dyn', cat: 'scenes', name: 'Shooting Stars', color: 'linear-gradient(135deg,#38bdf8,#6366f1)', dynamic: true },
    { id: 'clouds-dyn', cat: 'scenes', name: 'Pastel Clouds', color: 'linear-gradient(135deg,#ffffff,#93c5fd)', dynamic: true },
    { id: 'butterfly-dyn', cat: 'scenes', name: 'Meadow Wings', color: 'linear-gradient(135deg,#f472b6,#6d28d9)', dynamic: true },
    { id: 'cafe-dyn', cat: 'scenes', name: 'Rainy Cafe', color: 'linear-gradient(135deg,#fbbf24,#292524)', dynamic: true },
    { id: 'dandelion-dyn', cat: 'scenes', name: 'Dandelion', color: 'linear-gradient(135deg,#e2e8f0,#1d2d26)', dynamic: true },
    { id: 'jelly-dyn', cat: 'scenes', name: 'Deep Biolume', color: 'linear-gradient(135deg,#22d3ee,#7e22ce)', dynamic: true },
    { id: 'ember-dyn', cat: 'scenes', name: 'Campfire', color: 'linear-gradient(135deg,#f97316,#1c0f0a)', dynamic: true },
    { id: 'hanriver-dyn', cat: 'scenes', name: 'Night River', color: 'linear-gradient(135deg,#fbbf24,#0f172a)', dynamic: true },
    { id: 'bamboo-dyn', cat: 'scenes', name: 'Misty Bamboo', color: 'linear-gradient(135deg,#86efac,#0b1c17)', dynamic: true },

    // 10 Craft & Paper Textured Themes
    { id: 'hanji', cat: 'craft', name: 'Warm Paper', color: 'repeating-linear-gradient(25deg,#f3ebdc,#e7dac4 6px)', dynamic: false },
    { id: 'wood', cat: 'craft', name: 'Cedar Wood', color: 'repeating-linear-gradient(90deg,#2c1d13,#18110c 5px)', dynamic: false },
    { id: 'hinoki', cat: 'craft', name: 'Pale Pine', color: 'repeating-linear-gradient(90deg,#f5ead7,#dec8a8 5px)', dynamic: false },
    { id: 'celadon', cat: 'craft', name: 'Jade Tile', color: 'linear-gradient(135deg,#1d443d,#102320)', dynamic: false },
    { id: 'slate', cat: 'craft', name: 'Lattice Slate', color: 'linear-gradient(135deg,#13223d,#090f1c)', dynamic: false },
    { id: 'obsidian', cat: 'craft', name: 'Charcoal Linen', color: '#111116', dynamic: false },
    { id: 'rose', cat: 'craft', name: 'Blush Paper', color: '#f5e7ec', dynamic: false },
    { id: 'terracotta', cat: 'craft', name: 'Terracotta', color: 'linear-gradient(135deg,#44221a,#21110e)', dynamic: false },
    { id: 'sagepaper', cat: 'craft', name: 'Sage Paper', color: '#e7ede4', dynamic: false },
    { id: 'blueprint', cat: 'craft', name: 'Draft Grid', color: 'linear-gradient(135deg,#122a4f,#09162b)', dynamic: false },

    // 8 Atmosphere Palettes
    { id: 'jeju', cat: 'atmosphere', name: 'Basalt', color: '#242930', dynamic: false },
    { id: 'seoul-dusk', cat: 'atmosphere', name: 'Twilight', color: 'linear-gradient(135deg,#2c1e3d,#120c1a)', dynamic: false },
    { id: 'busan', cat: 'atmosphere', name: 'Deep Cove', color: 'linear-gradient(135deg,#0f3652,#05131f)', dynamic: false },
    { id: 'milk-tea', cat: 'atmosphere', name: 'Oat Latte', color: '#ede1d1', dynamic: false },
    { id: 'lavender', cat: 'atmosphere', name: 'Lilac Mist', color: '#ece7f5', dynamic: false },
    { id: 'plum', cat: 'atmosphere', name: 'Mulberry', color: 'linear-gradient(135deg,#3c1835,#190b17)', dynamic: false },
    { id: 'moss', cat: 'atmosphere', name: 'Forest Moss', color: 'linear-gradient(135deg,#1c3324,#0b140e)', dynamic: false },
    { id: 'ivory-grid', cat: 'atmosphere', name: '5mm Grid', color: '#f7f4ec', dynamic: false }
  ];

  const LEGACY_THEME_MAP = {
    'ocean-dyn': 'marine-dyn',
    'seoul-dyn': 'rain-dyn',
    'sunset-dyn': 'sakura-dyn',
    'auto-dyn': 'cosmos-dyn',
    'cream': 'hanji',
    'matcha': 'wood',
    'reef': 'celadon',
    'midnight': 'slate',
    'cult-ko-seoul-snow': 'snow-dyn',
    'cult-ko-han-river': 'hanriver-dyn',
    'cult-ko-hanji': 'hanji',
    'cult-ko-jeju': 'jeju',
    'cult-ko-namsan': 'seoul-dusk',
    'cult-ko-celadon': 'celadon',
    'cult-ja-sakura': 'sakura-dyn',
    'cult-ja-washi': 'hanji',
    'cult-ja-hinoki': 'hinoki',
    'cult-ja-koi': 'koi-dyn',
    'cult-ja-shibuya': 'rain-dyn',
    'cult-ja-sumi': 'obsidian',
    'cult-es-seville': 'ember-dyn',
    'cult-es-med': 'marine-dyn',
    'cult-es-terra': 'terracotta',
    'cult-es-cafe': 'cafe-dyn'
  };

  let state = F.loadState();
  let feedItems = [];
  let activeSlideIdx = 0;
  let ankiIdx = 0;
  let ankiRevealed = false;
  let ankiReverse = false;
  let drillSoonMode = false;
  let consecutiveMisses = 0;
  let lastTapTime = 0;
  let singleTapTimer = null;
  let tapHintShown = false;
  let tapHintTimer = null;
  let slideEnteredAt = Date.now();
  let dwellPausedAt = 0;
  let dwellPausedAccum = 0;
  let slideReplays = 0;
  let recentCardIds = [];
  let recentMissedIds = [];
  let usedWildIds = {};
  let waveCursor = 0;
  let comboCount = 0;
  let audioUnlocked = false;
  let pendingAutoplaySlide = null;
  let autoAdvanceTimer = null;
  let flowWindow = []; // rolling last 10 quiz results (true/false)
  let sessionMissStreak = 0;
  let sessionSlidesViewed = 0;
  let sessionQueue = []; // [{ cardId, dueAtSlide, step }]
  let sessionDueIds = {};
  let dueClearedShown = false;
  let justOnboarded = false;
  let lastQuizType = '';
  let libSubTab = 'vocab'; // 'vocab' | 'chart'
  let libFilter = 'all'; // 'all' | 'mastered' | 'learning' | 'flagged'
  let libQuery = '';
  let chartPickC = 'ㄱ';
  let chartPickV = 'ㅏ';
  const CHALLENGE_GAPS = [3, 5, 4, 6];
  const RESCUE_OFFSETS = [3, 9, 20];

  function pauseDwell() {
    if (!dwellPausedAt) dwellPausedAt = Date.now();
  }

  function resumeDwell() {
    if (dwellPausedAt) {
      dwellPausedAccum += Math.max(0, Date.now() - dwellPausedAt);
      dwellPausedAt = 0;
    }
  }

  function resetDwell() {
    slideEnteredAt = Date.now();
    dwellPausedAt = 0;
    dwellPausedAccum = 0;
  }

  function getActiveDwellMs() {
    const pausedExtra = dwellPausedAt ? Math.max(0, Date.now() - dwellPausedAt) : 0;
    return Math.max(0, Date.now() - slideEnteredAt - dwellPausedAccum - pausedExtra);
  }

  function cancelAutoAdvance() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function scheduleAutoAdvance(fromIdx) {
    cancelAutoAdvance();
    if (state.mode !== 'scroll' || activeSlideIdx !== fromIdx) return;
    autoAdvanceTimer = setTimeout(function () {
      autoAdvanceTimer = null;
      if (state.mode === 'scroll' && activeSlideIdx === fromIdx && els.feed) {
        els.feed.scrollBy({ top: els.feed.clientHeight, behavior: 'smooth' });
      }
    }, 650);
  }

  function markCardSeen(card) {
    if (!card || !card.id) return;
    state.seenCards = state.seenCards || {};
    if (!state.seenCards[card.id]) {
      state.seenCards[card.id] = Date.now();
      F.saveState(state);
    }
  }

  function getFlowMode() {
    if (sessionMissStreak >= 2) return 'ease';
    if (flowWindow.length >= 4) {
      const hits = flowWindow.filter(Boolean).length;
      const ratio = hits / flowWindow.length;
      if (ratio < 0.70) return 'ease';
      if (ratio >= 0.90 && comboCount >= 4) return 'push';
    }
    return 'steady';
  }

  function recordFlowResult(ok) {
    flowWindow.push(Boolean(ok));
    if (flowWindow.length > 10) flowWindow.shift();
    sessionMissStreak = ok ? 0 : (sessionMissStreak + 1);
  }

  function queueIntraSessionCard(cardId, step) {
    if (!cardId) return;
    const s = Math.max(0, Math.min(RESCUE_OFFSETS.length - 1, step || 0));
    const dueAt = activeSlideIdx + RESCUE_OFFSETS[s];
    const existing = sessionQueue.find(function (q) { return q.cardId === cardId; });
    if (existing) {
      existing.step = s;
      existing.dueAtSlide = dueAt;
    } else {
      sessionQueue.push({ cardId: cardId, dueAtSlide: dueAt, step: s });
    }
  }

  function scheduleTapHintFade(el) {
    if (!el) return;
    tapHintShown = true;
    clearTimeout(tapHintTimer);
    tapHintTimer = setTimeout(function () {
      el.classList.add('fade-out');
      setTimeout(function () {
        if (el && el.classList) el.classList.add('hidden');
      }, 480);
    }, 2400);
  }

  const els = {};

  function cacheDom() {
    els.app = document.getElementById('sseuk-app');
    els.stagePill = document.getElementById('stage-pill');
    els.tabScroll = document.getElementById('tab-scroll');
    els.tabAnki = document.getElementById('tab-anki');
    els.muteBtn = document.getElementById('mute-btn');
    els.statsBtn = document.getElementById('stats-btn');
    els.feed = document.getElementById('feed-viewport');
    els.ankiWrap = document.getElementById('anki-stage-wrap');
    els.railLike = document.getElementById('rail-like');
    els.railLikeCount = document.getElementById('rail-like-count');
    els.railBreakdown = document.getElementById('rail-breakdown');
    els.railNotesCount = document.getElementById('rail-notes-count');
    els.railSoon = document.getElementById('rail-soon');
    els.railSoonCount = document.getElementById('rail-soon-count');
    els.railDrill = document.getElementById('rail-drill');
    els.railTheme = document.getElementById('rail-theme');
    els.themeEmblemFill = document.getElementById('theme-emblem-fill');
    els.captionHandle = document.getElementById('caption-handle');
    els.captionTags = document.getElementById('caption-tags');
    els.captionAudio = document.getElementById('caption-audio');
    els.modalRoot = document.getElementById('modal-root');
    els.sheetRoot = document.getElementById('sheet-root');
    els.streakToast = document.getElementById('streak-toast');
    els.goalHairlineFill = document.getElementById('goal-hairline-fill');
  }

  function getAudioUrlForCard(card) {
    if (!card || (C.isMathCard && C.isMathCard(card))) return '';
    if (!card.isCustom && card.id) return './audio/' + encodeURIComponent(card.id) + '.mp3';
    return '';
  }

  function playCardAudio(card, rate, isAuto, onBlocked) {
    if (!isAuto) slideReplays += 1;
    if (!card || state.muted || (C.isMathCard && C.isMathCard(card))) return false;
    const opts = { isAuto: Boolean(isAuto), onBlocked: onBlocked };
    if (card.id && card.id.indexOf('st-') === 0 && F.speakExtra) {
      const lang = (card.langId && L) ? L.getLanguage(card.langId) : null;
      const plain = D ? D.parseCloze(card.ko).plain : card.ko;
      return F.speakExtra(card.id, plain, lang ? lang.bcp47 : 'en-US', rate || 1, opts);
    }
    if (card.isCustom) {
      if (card.langId && L && F.speakText) {
        const lang = L.getLanguage(card.langId);
        const text = D ? D.parseCloze(card.ko).plain : card.ko;
        if (lang && text) return F.speakText(text, lang.bcp47, rate || 1, opts);
      }
      return false;
    }
    return F.speakKo(C.getSpeakText(card), rate || 1, card.id, opts);
  }

  function prebufferUpcomingSlides(idx) {
    if (!F.prebufferAudioUrls || !feedItems.length) return;
    const urls = [];
    for (let offset = 1; offset <= 2; offset++) {
      const it = feedItems[idx + offset];
      if (!it) continue;
      const targetCard = it.card || (it.sign && it.sign.speakId ? C.getCardById(it.sign.speakId) : null);
      const u = getAudioUrlForCard(targetCard);
      if (u) urls.push(u);
    }
    if (urls.length) F.prebufferAudioUrls(urls);
  }

  function autoPlaySlide(idx) {
    prebufferUpcomingSlides(idx);
    if (state.mode !== 'scroll' || state.muted || !state.onboarded) return;
    if (els.sheetRoot && !els.sheetRoot.classList.contains('hidden')) return;
    if (els.modalRoot && !els.modalRoot.classList.contains('hidden')) return;
    const item = feedItems[idx];
    if (!item) return;

    const onBlocked = function () {
      pendingAutoplaySlide = idx;
    };

    if (item.type === 'card' && item.card) {
      markCardSeen(item.card);
      const rec = state.cards[item.card.id] || {};
      const rate = (rec.rescueRemaining > 0) ? 0.75 : 1;
      playCardAudio(item.card, rate, true, onBlocked);
    } else if (item.type === 'listen' && item.card) {
      const rec = state.cards[item.card.id] || {};
      const rate = ((rec.listenStrength || 0) >= 3) ? 1.15 : 1;
      playCardAudio(item.card, rate, true, onBlocked);
    } else if (item.type === 'wild' && item.sign) {
      F.speakKo(item.sign.ko, 1, item.sign.speakId, { isAuto: true, onBlocked: onBlocked });
    } else if (item.type === 'builder' && item.drill) {
      F.speakKo(item.drill.target, 1, '', { isAuto: true, onBlocked: onBlocked });
    } else if (item.type === 'lang_drill' && item.drill && item.drill.speakText && item.deck && L) {
      const dl = L.getLanguage(item.deck.langId);
      if (dl && F.speakText) F.speakText(item.drill.speakText, dl.bcp47, 1, { isAuto: true, onBlocked: onBlocked });
    }
  }

  function getActiveStudyLangId() {
    const customDeck = getActiveCustomDeck();
    return (customDeck && customDeck.langId) ? customDeck.langId : 'ko';
  }

  function findAnyTheme(themeId) {
    return THEMES.find(function (t) { return t.id === themeId; }) ||
      (L && L.findCulturalTheme ? L.findCulturalTheme(themeId) : null);
  }

  let lastAppliedThemeLang = '';

  function applyTheme(themeId) {
    const mapped = LEGACY_THEME_MAP[themeId] || themeId || 'snow-dyn';
    state.theme = mapped;
    const langId = getActiveStudyLangId();
    lastAppliedThemeLang = langId;

    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.removeAttribute('data-auto-phase');

    const themeObj = THEMES.find(function (t) { return t.id === state.theme; });
    const spec = (L && L.getThemeVisualSpec) ? L.getThemeVisualSpec(state.theme, langId, themeObj) : null;

    if (spec && !spec.universal && spec.bg && spec.bgGrad) {
      document.documentElement.style.setProperty('--bg', spec.bg);
      document.documentElement.style.setProperty('--bg-grad', spec.bgGrad);
      if (els.app) els.app.style.backgroundSize = spec.bgSize || '';
    } else {
      document.documentElement.style.removeProperty('--bg');
      document.documentElement.style.removeProperty('--bg-grad');
      if (els.app) els.app.style.backgroundSize = '';
    }

    const bgHex = (spec && !spec.universal && spec.bg)
      ? spec.bg
      : getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && bgHex) themeMeta.setAttribute('content', bgHex);
    if (els.themeEmblemFill) {
      const fillCol = (spec && spec.color) || (themeObj && themeObj.color);
      if (fillCol) els.themeEmblemFill.style.background = fillCol;
    }
    if (global.SseukScenes) global.SseukScenes.setTheme(state.theme, spec ? spec.sceneStyle : null);
    F.saveState(state);
  }

  function getActiveDeckCards() {
    if (drillSoonMode) {
      const soonIds = Object.keys(state.reviewSoon || {});
      const soonCards = soonIds.map(function (id) {
        return C.getCardById(id) || (D ? D.findCustomCardById(state, id) : null);
      }).filter(Boolean);
      if (soonCards.length > 0) return soonCards;
      drillSoonMode = false;
    }

    const customDeck = getActiveCustomDeck();
    if (customDeck) {
      const customCards = D.getPlayableCardsForDeck(customDeck);
      if (customCards.length > 0) return customCards;
    }

    const now = Date.now();
    const soonMap = state.reviewSoon || {};
    const stageIdx = C.STAGES.findIndex(function (s) { return s.id === state.stageId; });
    const unlockedStageIds = C.STAGES.slice(0, Math.max(1, stageIdx + 1)).map(function (s) { return s.id; });

    // Smart "For You" blend: Review Soon + FSRS due + cooling-down pre-warm + current stage cards
    const seenIds = {};
    const blended = [];

    Object.keys(soonMap).forEach(function (id) {
      const card = C.getCardById(id);
      if (card && !seenIds[id]) { seenIds[id] = true; blended.push(card); }
    });

    C.CARDS.forEach(function (card) {
      if (seenIds[card.id]) return;
      if (unlockedStageIds.indexOf(card.stage) === -1) return;
      const rec = state.cards[card.id];
      if (rec && ((rec.due && rec.due <= now) || (F.isCoolingDown && F.isCoolingDown(rec, now)))) {
        seenIds[card.id] = true;
        blended.push(card);
      }
    });

    C.getCardsForStage(state.stageId).forEach(function (card) {
      if (!seenIds[card.id]) { seenIds[card.id] = true; blended.push(card); }
    });

    return F.rankDeckByRetrievability ? F.rankDeckByRetrievability(blended, state, now) : blended;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickSmartDistractors(card, pool, count) {
    const n = count || 2;
    const candidates = (pool || []).filter(function (x) {
      return x && x.id !== card.id && x.ko !== card.ko;
    });
    if (candidates.length <= n) return candidates;

    const confPair = !card.isCustom ? C.getConfusionForCard(card.id) : null;
    const scored = candidates.map(function (cand) {
      let score = Math.random() * 0.6;
      if (confPair && confPair.ids.indexOf(cand.id) !== -1) score += 8;
      if (!card.isCustom && !cand.isCustom && C.hangulSimilarity) {
        score += C.hangulSimilarity(card.ko, cand.ko);
      } else {
        const lenDiff = Math.abs((card.ko || '').length - (cand.ko || '').length);
        if (lenDiff <= 2) score += (2 - lenDiff);
      }
      if (cand.stage === card.stage) score += 1.5;
      return { card: cand, score: score };
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    const topPool = scored.slice(0, Math.min(scored.length, n + 4)).map(function (s) { return s.card; });
    return shuffleArray(topPool).slice(0, n);
  }

  function pickListenChallenge(card, pool) {
    const distractors = pickSmartDistractors(card, pool, 2);
    const options = shuffleArray([card].concat(distractors));
    const rec = state.cards[card.id] || {};
    return {
      type: 'listen',
      card: card,
      options: options,
      fastNative: (rec.listenStrength || 0) >= 3,
      answered: null
    };
  }

  function pickClozeChallenge(card, pool) {
    if (!card.ex || card.ex.indexOf(card.ko) === -1) return null;
    const masked = card.ex.split(card.ko).join('____');
    const distractors = pickSmartDistractors(card, pool, 2);
    if (distractors.length < 2) return null;
    const options = shuffleArray([card].concat(distractors));
    return { type: 'cloze', card: card, sentence: masked, hint: card.exEn, options: options, answered: null };
  }

  function pickReverseChallenge(card, pool) {
    const distractors = pickSmartDistractors(card, pool, 2);
    if (distractors.length < 2) return null;
    const options = shuffleArray([card].concat(distractors));
    return { type: 'reverse', card: card, options: options, answered: null };
  }

  function spaceSiblingCards(cards) {
    if (!C.areConfusableSiblings || cards.length < 4) return cards;
    const arr = cards.slice();
    for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i];
      const b = arr[i + 1];
      const ra = state.cards[a.id] || {};
      const rb = state.cards[b.id] || {};
      if ((!ra.reps || !rb.reps) && C.areConfusableSiblings(a.id, b.id)) {
        const swapIdx = Math.min(arr.length - 1, i + 4);
        if (swapIdx > i + 1) {
          arr.splice(i + 1, 1);
          arr.splice(swapIdx, 0, b);
        }
      }
    }
    return arr;
  }

  function applyQuizOutcome(card, ok, skillKind) {
    recordFlowResult(ok);
    if (!card || !card.id) {
      if (ok) logReview(null, 'good');
      else F.saveState(state);
      return;
    }
    const prevRec = state.cards[card.id] || {};
    const rating = ok ? (((prevRec.reps || 0) >= 2 && !prevRec.tricky) ? 'easy' : 'good') : 'again';
    const nextRec = F.gradeCardFSRS6(prevRec, rating, Date.now());
    const readStr = (prevRec.readStrength || 0) + (ok ? (skillKind === 'listen' ? 0 : 1) : -1);
    const listenStr = (prevRec.listenStrength || 0) + (ok ? (skillKind === 'listen' ? 1 : 0) : -1);
    let rescueRem = prevRec.rescueRemaining || 0;
    if (ok && rescueRem > 0) rescueRem = Math.max(0, rescueRem - 1);
    if (!ok && (nextRec.lapses || 0) >= 4) rescueRem = 2;

    state.cards[card.id] = Object.assign({}, prevRec, nextRec, {
      readStrength: Math.max(0, readStr),
      listenStrength: Math.max(0, listenStr),
      rescueRemaining: rescueRem,
      tricky: ok ? (rescueRem > 0 ? prevRec.tricky : false) : true
    });

    if (ok) {
      comboCount += 1;
      if (state.reviewSoon && state.reviewSoon[card.id] && (nextRec.reps || 0) >= 2) {
        delete state.reviewSoon[card.id];
      }
      if (sessionDueIds[card.id]) delete sessionDueIds[card.id];
      const qEntry = sessionQueue.find(function (q) { return q.cardId === card.id; });
      if (qEntry) {
        if (qEntry.step + 1 < RESCUE_OFFSETS.length) queueIntraSessionCard(card.id, qEntry.step + 1);
        else sessionQueue = sessionQueue.filter(function (q) { return q.cardId !== card.id; });
      }
      logReview(card, rating);
      F.playChime('quizWin', state.muted, comboCount);
      if (global.SseukScenes) global.SseukScenes.pulse('good', 0.75);
      maybeInsertDueClearedSlide();
    } else {
      comboCount = 0;
      if (recentMissedIds.indexOf(card.id) === -1) recentMissedIds.unshift(card.id);
      if (recentMissedIds.length > 6) recentMissedIds.length = 6;
      queueIntraSessionCard(card.id, 0);
      logReview(card, 'again');
      F.playChime('quizWrong', state.muted);
    }
  }

  function maybeInsertDueClearedSlide() {
    if (state.mode !== 'scroll' || dueClearedShown) return;
    const hadDue = Object.keys(sessionDueIds).length === 0 && sessionDueIds.__hadInitial;
    if (!hadDue) return;
    dueClearedShown = true;
    insertUpcomingSlide(1, { type: 'due_cleared' });
  }

  function insertUpcomingSlide(offsetFromActive, item) {
    if (!els.feed || !item) return;
    const targetIdx = Math.min(feedItems.length, activeSlideIdx + Math.max(1, offsetFromActive));
    feedItems.splice(targetIdx, 0, item);
    const node = createSlideElement(item, targetIdx);
    const refNode = els.feed.children[targetIdx] || null;
    els.feed.insertBefore(node, refNode);
    for (let i = targetIdx; i < els.feed.children.length; i++) {
      els.feed.children[i].setAttribute('data-slide-idx', String(i));
    }
  }

  function pickNextQuizSlide(card, base, idx, challengeSeq, isBeginnerHangul, twoPartDrills, threePartDrills) {
    if (C.isMathCard && C.isMathCard(card) && C.pickMathQuiz) {
      lastQuizType = 'math_quiz';
      return C.pickMathQuiz(card, base);
    }
    const flow = getFlowMode();
    const rec = state.cards[card.id] || {};
    const wantsEarCatchUp = (rec.readStrength || 0) >= 2 && (rec.listenStrength || 0) < (rec.readStrength || 0);

    // Incidental Context Echo: prioritize Wild Read containing a recently missed word
    if (recentMissedIds.length && lastQuizType !== 'wild') {
      const echoWild = C.getWildSignForCards(recentMissedIds, usedWildIds, state.stageId);
      if (echoWild) {
        usedWildIds[echoWild.id] = true;
        lastQuizType = 'wild';
        return { type: 'wild', sign: echoWild, revealed: false };
      }
    }

    if (wantsEarCatchUp && lastQuizType !== 'listen') {
      lastQuizType = 'listen';
      return pickListenChallenge(card, base);
    }

    if (flow === 'push' && ((rec.interval || 0) >= 7 || (rec.readStrength || 0) >= 3) && lastQuizType !== 'reverse') {
      const rev = pickReverseChallenge(card, base);
      if (rev) {
        lastQuizType = 'reverse';
        return rev;
      }
    }

    const candidates = ['listen', 'cloze', 'wild', 'poll'];
    if (isBeginnerHangul && C.BUILDER_DRILLS.length) candidates.unshift('builder');
    if ((rec.interval || 0) >= 7 || (rec.readStrength || 0) >= 3) candidates.push('reverse');

    const startKind = candidates[challengeSeq % candidates.length];
    const order = [startKind].concat(candidates.filter(function (k) { return k !== startKind; }));

    for (let k = 0; k < order.length; k++) {
      const kind = order[k];
      if (kind === lastQuizType && order.length > 1) continue;

      if (kind === 'builder' && isBeginnerHangul && C.BUILDER_DRILLS.length) {
        const useThree = (card.stage === 'cb-batchim' || (card.stage === 'cb-syllables' && idx > 30)) && threePartDrills.length;
        const pool = useThree ? threePartDrills : (twoPartDrills.length ? twoPartDrills : C.BUILDER_DRILLS);
        const drill = pool[(idx + challengeSeq) % pool.length];
        lastQuizType = 'builder';
        return { type: 'builder', drill: drill, pickedL: '', pickedV: '', pickedT: '', solved: false };
      }
      if (kind === 'listen') {
        lastQuizType = 'listen';
        return pickListenChallenge(card, base);
      }
      if (kind === 'cloze') {
        const cloze = pickClozeChallenge(card, base);
        if (cloze) {
          lastQuizType = 'cloze';
          return cloze;
        }
      }
      if (kind === 'reverse') {
        const rev = pickReverseChallenge(card, base);
        if (rev) {
          lastQuizType = 'reverse';
          return rev;
        }
      }
      if (kind === 'wild') {
        const wild = C.getWildSignForCards([card.id].concat(recentCardIds), usedWildIds, state.stageId);
        if (wild) {
          usedWildIds[wild.id] = true;
          lastQuizType = 'wild';
          return { type: 'wild', sign: wild, revealed: false };
        }
      }
      if (kind === 'poll') {
        // Sibling Interference Guard: only serve a confusion-pair poll if at least one twin is anchored
        const pairPool = C.CONFUSION_PAIRS.filter(function (cp) {
          return cp.ids.some(function (tid) {
            const tr = state.cards[tid];
            return tr && (tr.reps || 0) >= 1;
          });
        });
        const poll = pairPool.length
          ? pairPool[(idx + challengeSeq) % pairPool.length]
          : C.MINIMAL_PAIRS[(idx + base.length) % C.MINIMAL_PAIRS.length];
        lastQuizType = 'poll';
        return { type: 'poll', poll: poll, confusionKey: poll.key || '', answered: null };
      }
    }
    lastQuizType = 'listen';
    return pickListenChallenge(card, base);
  }

  function appendMoreFypSlides(count) {
    const base = getActiveDeckCards();
    if (!base.length) return;
    const flow = getFlowMode();
    const familiar = base.filter(function (c) {
      const r = state.cards[c.id];
      return r && (r.reps || 0) >= 1 && !r.tricky;
    });
    const stretch = base.filter(function (c) {
      const r = state.cards[c.id];
      return !r || (r.reps || 0) === 0 || r.tricky;
    }).slice(0, flow === 'ease' ? 2 : 4);

    const stageObj = C.getStage(state.stageId);
    const isBeginnerHangul = stageObj.tier === 'complete_beginner';
    const twoPartDrills = C.BUILDER_DRILLS.filter(function (d) { return !d.T; });
    const threePartDrills = C.BUILDER_DRILLS.filter(function (d) { return Boolean(d.T); });

    const added = [];
    const curLen = feedItems.length;
    for (let i = 0; i < (count || 6); i++) {
      const targetIdx = curLen + added.length;
      const dueQueued = sessionQueue.find(function (q) { return q.dueAtSlide <= targetIdx; });
      let card = null;
      if (dueQueued) {
        sessionQueue = sessionQueue.filter(function (q) { return q.cardId !== dueQueued.cardId; });
        card = base.find(function (c) { return c.id === dueQueued.cardId; }) || C.getCardById(dueQueued.cardId);
      }
      if (!card) {
        const isStretchBeat = flow !== 'ease' && sessionSlidesViewed < 35 && (waveCursor % 4 === 2);
        const pool = (isStretchBeat && stretch.length) ? stretch : (familiar.length ? familiar : base);
        const recentTail = recentCardIds.slice(-4);
        for (let tries = 0; tries < pool.length; tries++) {
          const cand = pool[(waveCursor + i + tries) % pool.length];
          if (recentTail.indexOf(cand.id) === -1 || pool.length <= 4) {
            card = cand;
            break;
          }
        }
        if (!card) card = pool[(waveCursor + i) % pool.length];
      }
      waveCursor += 1;
      added.push({ type: 'card', card: card, revealed: false });

      if (waveCursor % CHALLENGE_GAPS[waveCursor % CHALLENGE_GAPS.length] === 0) {
        const customDeck = getActiveCustomDeck();
        if (customDeck) {
          const drill = L ? L.generateDrillForCustomCard(customDeck, card, base) : null;
          if (drill && lastQuizType !== 'lang_drill') {
            lastQuizType = 'lang_drill';
            added.push({ type: 'lang_drill', drill: drill, deck: customDeck, pickedL: '', pickedR: '', answered: null });
          } else if (customDeck.kind === 'language' && base.length >= 3) {
            lastQuizType = 'listen';
            added.push(pickListenChallenge(card, base));
          }
          continue;
        }
        // Prioritize unresolved Confusion-Pair Radar items once anchored
        const confMap = state.confusions || {};
        const hotKey = Object.keys(confMap).find(function (k) {
          return (confMap[k].misses || 0) > (confMap[k].hits || 0);
        });
        const hotPair = hotKey && C.CONFUSION_PAIRS.find(function (p) { return p.key === hotKey; });
        if (hotPair && lastQuizType !== 'poll') {
          lastQuizType = 'poll';
          added.push({ type: 'poll', poll: hotPair, confusionKey: hotPair.key, answered: null });
        } else {
          added.push(pickNextQuizSlide(card, base, waveCursor, waveCursor, isBeginnerHangul, twoPartDrills, threePartDrills));
        }
      }
    }

    const startIdx = feedItems.length;
    added.forEach(function (it, offset) {
      feedItems.push(it);
      els.feed.appendChild(createSlideElement(it, startIdx + offset));
    });
  }

  function buildFeedItems() {
    let base = getActiveDeckCards().slice();
    const customDeck = getActiveCustomDeck();
    if (!customDeck && !drillSoonMode && (state.stageId === 'cb-vowels' || state.stageId === 'cb-consonants')) {
      const seen = {};
      base.forEach(function (card) { seen[card.id] = true; });
      const nextStages = state.stageId === 'cb-vowels' ? ['cb-consonants', 'cb-syllables'] : ['cb-syllables'];
      nextStages.forEach(function (sid) {
        C.getCardsForStage(sid).forEach(function (card) {
          if (!seen[card.id]) {
            seen[card.id] = true;
            base.push(card);
          }
        });
      });
    }

    // Sibling Interference Spacing on unseen twins
    if (!customDeck) base = spaceSiblingCards(base);

    // Warm-up & Fatigue Curve: open with 2 familiar wins when returning (skip right after fresh onboarding)
    if (!justOnboarded && base.length >= 6) {
      const fam = [];
      const rest = [];
      base.forEach(function (c) {
        const r = state.cards[c.id];
        if (fam.length < 2 && r && (r.reps || 0) >= 1 && !r.tricky) fam.push(c);
        else rest.push(c);
      });
      if (fam.length === 2) base = fam.concat(rest);
    }

    const now = Date.now();
    sessionDueIds = {};
    let dueCount = 0;
    base.forEach(function (c) {
      const r = state.cards[c.id];
      if ((r && r.due && r.due <= now) || (state.reviewSoon && state.reviewSoon[c.id])) {
        sessionDueIds[c.id] = true;
        dueCount += 1;
      }
    });
    if (dueCount > 0) sessionDueIds.__hadInitial = true;
    dueClearedShown = false;
    sessionQueue = [];
    recentMissedIds = [];
    lastQuizType = '';

    const stageObj = C.getStage(state.stageId);
    const isBeginnerHangul = stageObj.tier === 'complete_beginner';
    const twoPartDrills = C.BUILDER_DRILLS.filter(function (d) { return !d.T; });
    const threePartDrills = C.BUILDER_DRILLS.filter(function (d) { return Boolean(d.T); });
    const out = [];
    let challengeSeq = 0;
    let gapCursor = 0;
    let sinceChallenge = 0;
    let seededWild = false;
    usedWildIds = {};
    recentCardIds = [];

    base.forEach(function (card, idx) {
      out.push({ type: 'card', card: card, revealed: false });
      sinceChallenge += 1;
      const targetGap = (justOnboarded && idx < 4) ? 3 : CHALLENGE_GAPS[gapCursor % CHALLENGE_GAPS.length];
      if (sinceChallenge >= targetGap && idx < base.length - 1) {
        sinceChallenge = 0;
        gapCursor += 1;
        challengeSeq += 1;

        if (customDeck) {
          const drill = L ? L.generateDrillForCustomCard(customDeck, card, base) : null;
          if (drill && lastQuizType !== 'lang_drill') {
            lastQuizType = 'lang_drill';
            out.push({ type: 'lang_drill', drill: drill, deck: customDeck, pickedL: '', pickedR: '', answered: null });
          } else if (customDeck.kind === 'language' && base.length >= 3) {
            lastQuizType = 'listen';
            out.push(pickListenChallenge(card, base));
          }
          return;
        }

        if (C.isMathCard && C.isMathCard(card) && C.pickMathQuiz) {
          lastQuizType = 'math_quiz';
          out.push(C.pickMathQuiz(card, base));
          return;
        }

        if (!seededWild && idx >= 2) {
          const wild = C.getWildSignForCards([card.id], usedWildIds, state.stageId);
          if (wild) {
            seededWild = true;
            usedWildIds[wild.id] = true;
            lastQuizType = 'wild';
            out.push({ type: 'wild', sign: wild, revealed: false });
            return;
          }
        }

        out.push(pickNextQuizSlide(card, base, idx, challengeSeq, isBeginnerHangul, twoPartDrills, threePartDrills));
      }
    });
    justOnboarded = false;
    feedItems = out;
  }

  function currentCard() {
    if (state.mode === 'anki') {
      const cards = getActiveDeckCards();
      return cards[ankiIdx % cards.length];
    }
    const item = feedItems[activeSlideIdx];
    return item && item.card ? item.card : null;
  }

  function updateChrome() {
    const customDeck = getActiveCustomDeck();
    const customLang = (customDeck && customDeck.langId && L) ? L.getLanguage(customDeck.langId) : null;
    const stage = C.getStage(state.stageId);
    const tier = C.getTier(stage.tier);
    const labelText = drillSoonMode
      ? 'Review Soon'
      : (customDeck
          ? ((customLang ? customLang.english : 'Deck') + ' · ' + customDeck.title)
          : (tier.badge.replace(' ', '') + ' · ' + (stage.short || stage.title)));

    els.stagePill.innerHTML =
      '<span class="stage-pill-text">' + escapeHtml(labelText) + '</span>';

    els.tabScroll.classList.toggle('active', state.mode === 'scroll');
    els.tabAnki.classList.toggle('active', state.mode === 'anki');
    els.feed.classList.toggle('hidden', state.mode !== 'scroll');
    els.ankiWrap.classList.toggle('hidden', state.mode !== 'anki');

    els.muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
    els.muteBtn.innerHTML = state.muted
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

    const card = currentCard();
    const rec = card ? (state.cards[card.id] || {}) : {};
    const liked = Boolean(rec.tricky);
    const isSoon = Boolean(card && state.reviewSoon && state.reviewSoon[card.id]);

    els.railLike.classList.toggle('liked', liked);
    els.railSoon.classList.toggle('soon', isSoon);

    const soonTotal = Object.keys(state.reviewSoon || {}).length;
    els.railLikeCount.textContent = 'Tricky';
    els.railNotesCount.textContent = 'Notes';
    els.railSoonCount.textContent = isSoon ? 'Queued' : (soonTotal > 0 ? ('Review ' + soonTotal) : 'Review');

    const deckLen = getActiveDeckCards().length;
    const pos = state.mode === 'anki'
      ? ((ankiIdx % deckLen) + 1) + '/' + deckLen
      : (activeSlideIdx + 1) + '/' + feedItems.length;

    if (customDeck) {
      const slug = customDeck.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'custom';
      const tagLabel = customLang ? L.formatLanguageLabel(customLang) : 'Language Deck';
      els.captionHandle.textContent = '@deck.' + slug + ' · ' + pos;
      els.captionTags.textContent = tagLabel + (state.dayStreak > 0 ? ' · ' + state.dayStreak + 'd streak' : '');
      const plainFront = (card && D) ? D.parseCloze(card.ko).plain : (card ? card.ko : '');
      els.captionAudio.textContent = (card && card.langId)
        ? ('♪ ' + plainFront.slice(0, 22) + ' · Tap to hear')
        : '♪ Custom Deck · Tap card';
    } else {
      els.captionHandle.textContent = (drillSoonMode ? '@review.soon' : stage.handle) + ' · ' + pos;
      els.captionTags.textContent = stage.tag + (state.dayStreak > 0 ? ' · ' + state.dayStreak + 'd streak' : '');
      const isMath = card && C.isMathCard && C.isMathCard(card);
      els.captionAudio.textContent = card
        ? (isMath ? ('∑ ' + card.ko + ' · Tap to reveal') : ('♪ ' + card.ko + ' · Tap to hear'))
        : '♪ Active Check';
    }
    if (els.goalHairlineFill) {
      const pct = Math.min(100, Math.round(((state.todayCount || 0) / Math.max(1, state.dailyGoal || 20)) * 100));
      els.goalHairlineFill.style.width = pct + '%';
    }
  }

  function showToast(text) {
    els.streakToast.textContent = text;
    els.streakToast.classList.remove('hidden');
    clearTimeout(els.streakToast._t);
    els.streakToast._t = setTimeout(function () {
      els.streakToast.classList.add('hidden');
    }, 1800);
  }

  function maybeInsertMilestoneSlide() {
    if (state.mode !== 'scroll') return;
    if (state.todayCount >= state.dailyGoal && state.milestoneShownDate !== state.todayDate) {
      state.milestoneShownDate = state.todayDate;
      const msItem = {
        type: 'milestone',
        todayCount: state.todayCount,
        dayStreak: state.dayStreak || 1
      };
      const insertAt = Math.min(feedItems.length, activeSlideIdx + 1);
      feedItems.splice(insertAt, 0, msItem);
      const refSlide = els.feed.querySelector('[data-slide-idx="' + activeSlideIdx + '"]');
      const node = createSlideElement(msItem, insertAt);
      if (refSlide && refSlide.nextSibling) {
        els.feed.insertBefore(node, refSlide.nextSibling);
      } else {
        els.feed.appendChild(node);
      }
      // Re-index data-slide-idx attributes
      els.feed.querySelectorAll('.feed-slide').forEach(function (el, i) {
        el.setAttribute('data-slide-idx', String(i));
      });
    }
  }

  function logReview(card, rating) {
    F.recordReviewEvent(state, card, rating);
    if (state.streak === 10 || state.streak === 25 || (state.streak > 25 && state.streak % 25 === 0)) {
      F.playChime('streak', state.muted);
      showToast(state.streak + ' streak');
    }

    const targetStage = (card && card.stage) || state.stageId;
    if (rating === 'again') {
      consecutiveMisses += 1;
      const cp = F.getStageCheckpoint(state, targetStage);
      if (consecutiveMisses >= 2 && cp.level > 1) {
        showToast('Tough streak? Open Progress to step back a Checkpoint');
      }
    } else if (rating === 'good' || rating === 'easy') {
      consecutiveMisses = 0;
      if (card) {
        const res = F.advanceCheckpointProgress(state, targetStage);
        if (res.advanced) {
          const cpInfo = F.CHECKPOINTS[res.level - 1];
          F.playChime('streak', state.muted);
          showToast('Checkpoint ' + res.level + ' · ' + cpInfo.name);
        }
      }
    }

    maybeInsertMilestoneSlide();
    F.saveState(state);
  }

  function spawnHeartBurst(x, y) {
    const div = document.createElement('div');
    div.className = 'heart-burst';
    div.style.left = x + 'px';
    div.style.top = y + 'px';
    div.innerHTML = '<svg width="74" height="74" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    document.body.appendChild(div);
    setTimeout(function () { div.remove(); }, 680);
  }

  function toggleTricky(card, forceOn, clientX, clientY) {
    if (!card) return;
    const prev = state.cards[card.id] || {};
    const nextVal = typeof forceOn === 'boolean' ? forceOn : !prev.tricky;
    const graded = nextVal ? F.gradeCardFSRS6(prev, 'hard', Date.now()) : prev;
    state.cards[card.id] = Object.assign({}, prev, graded, { tricky: nextVal });
    F.saveState(state);
    if (nextVal) {
      F.playChime('heart', state.muted);
      if (clientX && clientY) spawnHeartBurst(clientX, clientY);
      if (state.mode === 'scroll') {
        const insertAt = Math.min(feedItems.length, activeSlideIdx + 4);
        feedItems.splice(insertAt, 0, { type: 'card', card: card, revealed: false });
      }
    }
    updateChrome();
  }

  function toggleReviewSoon(card) {
    if (!card) return;
    state.reviewSoon = state.reviewSoon || {};
    if (state.reviewSoon[card.id]) {
      delete state.reviewSoon[card.id];
      showToast('Removed from Review Soon');
    } else {
      state.reviewSoon[card.id] = Date.now();
      const prev = state.cards[card.id] || {};
      state.cards[card.id] = Object.assign({}, prev, { due: Date.now() + 5 * 60000 });
      F.playChime('tap', state.muted);
      showToast('Queued for Review Soon');
      if (state.mode === 'scroll') {
        const insertAt = Math.min(feedItems.length, activeSlideIdx + 3);
        feedItems.splice(insertAt, 0, { type: 'card', card: card, revealed: false });
      }
    }
    F.saveState(state);
    updateChrome();
  }

  function renderEyebrowHtml(stageTitle) {
    const label = drillSoonMode ? 'Review Soon' : stageTitle;
    return '<span class="stage-eyebrow">' + label + '</span>';
  }

  function buildFrontHint(card, cpLevel, isAnki) {
    if (card && card.isCustom) {
      return {
        rom: '',
        prompt: isAnki ? 'Tap card or Show Answer' : 'Tap anywhere to reveal'
      };
    }
    if (cpLevel <= 2) return { rom: '', prompt: isAnki ? 'Tap card or Show Answer' : 'Tap anywhere to reveal' };
    if (cpLevel === 3) return { rom: '', prompt: isAnki ? 'Read aloud, then Show Answer' : 'Read aloud, then tap' };
    return { rom: '', prompt: isAnki ? 'Solo reading · Show Answer' : 'Tap to check' };
  }

  function buildRevealHtml(card, cpLevel, stageId) {
    if (card && card.isCustom) {
      const cloze = D ? D.parseCloze(card.ko) : { hasCloze: false, revealed: escapeHtml(card.ko) };
      return (
        (cloze.hasCloze ? '<div class="ex-ko">' + cloze.revealed + '</div>' : '') +
        '<div class="en-gloss">' + escapeHtml(card.en) + '</div>' +
        (card.rom ? '<div class="ex-en">' + escapeHtml(card.rom) + '</div>' : '') +
        (card.ex ? '<div class="ex-en">' + escapeHtml(card.ex) + '</div>' : '') +
        (card.tip ? '<div class="tip-line">' + escapeHtml(card.tip) + '</div>' : '')
      );
    }
    // Math cards show Answer + Step-by-step + Tip cleanly
    if (C.isMathCard && C.isMathCard(card)) {
      return (
        '<div class="en-gloss">' + escapeHtml(card.en) + '</div>' +
        (card.ex ? '<div class="ex-ko" style="font-size:13.5px;line-height:1.45">' + escapeHtml(card.ex) + '</div>' : '') +
        (card.tip ? '<div class="tip-line">' + escapeHtml(card.tip) + '</div>' : '')
      );
    }
    // Hangul letters & syllable bits only need sound & assembly — no translation or description clutter
    if (card.stage === 'cb-vowels' || card.stage === 'cb-consonants' || card.stage === 'cb-syllables') {
      return (
        '<div class="en-gloss">' + card.en + '</div>' +
        (card.ex ? '<div class="ex-ko">' + card.ex + '</div>' : '')
      );
    }

    const soundBracket = card.pron ? '[' + card.pron + ']' : '';

    if (cpLevel === 1) {
      return (
        '<div class="en-gloss">' + card.en + '</div>' +
        '<div class="ex-en">' + (soundBracket ? soundBracket + ' · ' : '') + card.rom + '</div>' +
        (card.ex ? '<div class="ex-ko">' + card.ex + '</div>' : '') +
        (card.exEn ? '<div class="ex-en">' + card.exEn + '</div>' : '') +
        (card.tip ? '<div class="tip-line">' + card.tip + '</div>' : '')
      );
    }
    if (cpLevel === 2) {
      return (
        '<div class="en-gloss">' + card.en + '</div>' +
        '<div class="ex-en">' + (soundBracket ? soundBracket + ' · ' : '') + card.rom + '</div>' +
        (card.ex ? '<div class="ex-ko">' + card.ex + '</div>' : '') +
        (card.exEn ? '<div class="ex-en">' + card.exEn + '</div>' : '')
      );
    }
    if (cpLevel === 3) {
      return (
        '<div class="en-gloss">' + card.en + '</div>' +
        '<div class="ex-en">' + (soundBracket || card.rom) + '</div>' +
        (card.ex ? '<div class="ex-ko">' + card.ex + '</div>' : '') +
        (card.exEn ? '<button type="button" class="cp-peek-btn" data-peek-en="' + card.exEn.replace(/"/g, '&quot;') + '">Show translation</button>' : '')
      );
    }
    return (
      '<div class="en-gloss">' + card.en + '</div>' +
      (card.ex ? '<div class="ex-ko">' + card.ex + '</div>' : '')
    );
  }

  function wireScaffoldButtons(rootEl) {
    rootEl.querySelectorAll('.cp-trigger').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openCheckpointSheet(btn.getAttribute('data-cp-stage'));
      });
    });
    rootEl.querySelectorAll('.cp-peek-btn').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        const text = btn.getAttribute('data-peek-en');
        const div = document.createElement('div');
        div.className = 'ex-en';
        div.textContent = text;
        btn.replaceWith(div);
      });
    });
  }

  function createSlideElement(item, idx) {
    const stage = C.getStage(state.stageId);
    const slide = document.createElement('section');
    slide.className = 'feed-slide';
    slide.setAttribute('data-slide-idx', String(idx));

    if (item.type === 'milestone') {
      slide.innerHTML =
        '<div class="milestone-card">' +
          '<span class="stage-eyebrow">Daily Goal Reached</span>' +
          '<div class="en-gloss">' + item.todayCount + ' done today · ' + item.dayStreak + '-day streak</div>' +
          '<p class="modal-sub">Keep scrolling if you are in the zone, or take a break — your FSRS schedule is saved.</p>' +
          '<div class="cta-row">' +
            '<button type="button" class="btn-secondary" data-ms-stats>View progress</button>' +
            '<button type="button" class="btn-primary" data-ms-next>Keep scrolling</button>' +
          '</div>' +
        '</div>';
      slide.querySelector('[data-ms-stats]').addEventListener('click', openStatsSheet);
      slide.querySelector('[data-ms-next]').addEventListener('click', function () {
        els.feed.scrollBy({ top: els.feed.clientHeight, behavior: 'smooth' });
      });
      return slide;
    }

    if (item.type === 'due_cleared') {
      slide.innerHTML =
        '<div class="milestone-card due-cleared-card">' +
          '<span class="stage-eyebrow">Inbox Zero · All Due Cleared</span>' +
          '<div class="en-gloss">Memory Queue Caught Up</div>' +
          '<p class="modal-sub">Every due word is refreshed right before forgetting. Unlock 5 new words or wrap up for today.</p>' +
          '<div class="cta-row">' +
            '<button type="button" class="btn-secondary" data-dc-stats>View progress</button>' +
            '<button type="button" class="btn-primary" data-dc-next>5 new words</button>' +
          '</div>' +
        '</div>';
      slide.querySelector('[data-dc-stats]').addEventListener('click', function () { openStatsSheet('overview'); });
      slide.querySelector('[data-dc-next]').addEventListener('click', function () {
        appendMoreFypSlides(5);
        els.feed.scrollBy({ top: els.feed.clientHeight, behavior: 'smooth' });
      });
      return slide;
    }

    if (item.type === 'math_quiz') {
      const optsHtml = item.options.map(function (opt) {
        return '<button type="button" class="choice-row" data-mq-val="' + escapeHtml(opt.label) + '">' + escapeHtml(opt.label) + '</button>';
      }).join('');
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">Math Quick Check</span>' +
          '<div class="ko-hero long-phrase" style="font-size:clamp(24px,6vw,34px);margin:4px 0 8px">' + escapeHtml(item.card.ko) + '</div>' +
          '<div class="choice-stack">' + optsHtml + '</div>' +
        '</div>';
      slide.querySelectorAll('[data-mq-val]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.answered) return;
          const picked = btn.getAttribute('data-mq-val');
          item.answered = picked;
          const ok = picked === item.card.en;
          btn.classList.add(ok ? 'correct' : 'wrong');
          applyQuizOutcome(item.card, ok, 'read');
          if (ok) {
            scheduleAutoAdvance(idx);
          } else {
            const rightBtn = slide.querySelector('[data-mq-val="' + CSS.escape(item.card.en) + '"]');
            if (rightBtn) rightBtn.classList.add('correct');
          }
        });
      });
      return slide;
    }

    if (item.type === 'listen') {
      const optsHtml = item.options.map(function (opt) {
        return '<button type="button" class="choice-row" data-listen-id="' + opt.id + '">' + escapeHtml(opt.ko) + '</button>';
      }).join('');
      const listenLabel = item.fastNative ? 'Listen &amp; Pick · Native 1.15×' : 'Listen &amp; Pick';
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">' + listenLabel + '</span>' +
          '<button type="button" class="listen-play-btn" data-listen-play aria-label="Play audio">' +
            '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>' +
          '</button>' +
          '<div class="choice-stack">' + optsHtml + '</div>' +
        '</div>';
      slide.querySelector('[data-listen-play]').addEventListener('click', function () {
        playCardAudio(item.card, item.fastNative ? 1.15 : 1);
      });
      slide.querySelectorAll('[data-listen-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.answered) return;
          const picked = btn.getAttribute('data-listen-id');
          item.answered = picked;
          const ok = picked === item.card.id;
          btn.classList.add(ok ? 'correct' : 'wrong');
          applyQuizOutcome(item.card, ok, 'listen');
          if (ok) {
            scheduleAutoAdvance(idx);
          } else {
            const rightBtn = slide.querySelector('[data-listen-id="' + item.card.id + '"]');
            if (rightBtn) rightBtn.classList.add('correct');
            playCardAudio(item.card, 0.85);
          }
        });
      });
      return slide;
    }

    if (item.type === 'reverse') {
      const optsHtml = item.options.map(function (opt) {
        return '<button type="button" class="choice-row" data-rev-id="' + opt.id + '">' + escapeHtml(opt.ko) + '</button>';
      }).join('');
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">Reverse Recall</span>' +
          '<div class="en-gloss">' + escapeHtml(item.card.en) + '</div>' +
          '<div class="choice-stack">' + optsHtml + '</div>' +
        '</div>';
      slide.querySelectorAll('[data-rev-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.answered) return;
          const picked = btn.getAttribute('data-rev-id');
          item.answered = picked;
          const ok = picked === item.card.id;
          btn.classList.add(ok ? 'correct' : 'wrong');
          applyQuizOutcome(item.card, ok, 'read');
          playCardAudio(item.card, 1);
          if (ok) {
            scheduleAutoAdvance(idx);
          } else {
            const rightBtn = slide.querySelector('[data-rev-id="' + item.card.id + '"]');
            if (rightBtn) rightBtn.classList.add('correct');
          }
        });
      });
      return slide;
    }

    if (item.type === 'cloze') {
      const optsHtml = item.options.map(function (opt) {
        return '<button type="button" class="choice-row" data-cloze-id="' + opt.id + '">' + escapeHtml(opt.ko) + '</button>';
      }).join('');
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">Fill the Blank</span>' +
          '<div class="en-gloss">' + escapeHtml(item.sentence) + '</div>' +
          '<div class="ex-en">' + escapeHtml(item.hint) + '</div>' +
          '<div class="choice-stack">' + optsHtml + '</div>' +
        '</div>';
      slide.querySelectorAll('[data-cloze-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.answered) return;
          const picked = btn.getAttribute('data-cloze-id');
          item.answered = picked;
          const ok = picked === item.card.id;
          btn.classList.add(ok ? 'correct' : 'wrong');
          applyQuizOutcome(item.card, ok, 'read');
          playCardAudio(item.card, 1);
          if (ok) {
            scheduleAutoAdvance(idx);
          } else {
            const rightBtn = slide.querySelector('[data-cloze-id="' + item.card.id + '"]');
            if (rightBtn) rightBtn.classList.add('correct');
          }
        });
      });
      return slide;
    }

    if (item.type === 'builder') {
      const d = item.drill;
      const hasFinal = Boolean(d.T && d.finals && d.finals.length);
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">Build Syllable · ' + d.meaning + '</span>' +
          '<div class="builder-preview">' +
            '<span class="builder-slot" data-slot-l>?</span>' +
            '<span>+</span>' +
            '<span class="builder-slot" data-slot-v>?</span>' +
            (hasFinal ? '<span>+</span><span class="builder-slot" data-slot-t>?</span>' : '') +
            '<span>→</span>' +
            '<span class="builder-slot" data-slot-res>' + (item.solved ? d.target : '?') + '</span>' +
          '</div>' +
          '<div class="builder-grid">' +
            d.consonants.map(function (ch) { return '<button type="button" class="builder-tile" data-bl="' + ch + '">' + ch + '</button>'; }).join('') +
            d.vowels.map(function (ch) { return '<button type="button" class="builder-tile" data-bv="' + ch + '">' + ch + '</button>'; }).join('') +
            (hasFinal ? d.finals.map(function (ch) { return '<button type="button" class="builder-tile" data-bt="' + ch + '">' + ch + '</button>'; }).join('') : '') +
          '</div>' +
        '</div>';

      const checkBuild = function () {
        if (item.solved || !item.pickedL || !item.pickedV || (hasFinal && !item.pickedT)) return;
        const built = C.hangulCompose(item.pickedL, item.pickedV, hasFinal ? item.pickedT : '');
        const resEl = slide.querySelector('[data-slot-res]');
        if (built === d.target) {
          item.solved = true;
          resEl.textContent = d.target;
          resEl.classList.add('done');
          applyQuizOutcome(null, true, 'read');
          F.playChime('quizWin', state.muted, comboCount);
          F.speakKo(d.target, 1);
          scheduleAutoAdvance(idx);
        } else {
          item.pickedL = '';
          item.pickedV = '';
          item.pickedT = '';
          F.playChime('quizWrong', state.muted);
          slide.querySelectorAll('.builder-tile').forEach(function (t) { t.classList.remove('picked'); });
          slide.querySelector('[data-slot-l]').textContent = '?';
          slide.querySelector('[data-slot-v]').textContent = '?';
          const slotT = slide.querySelector('[data-slot-t]');
          if (slotT) slotT.textContent = '?';
        }
      };

      slide.querySelectorAll('[data-bl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.solved) return;
          item.pickedL = btn.getAttribute('data-bl');
          slide.querySelectorAll('[data-bl]').forEach(function (t) { t.classList.remove('picked'); });
          btn.classList.add('picked');
          slide.querySelector('[data-slot-l]').textContent = item.pickedL;
          checkBuild();
        });
      });

      slide.querySelectorAll('[data-bv]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.solved) return;
          item.pickedV = btn.getAttribute('data-bv');
          slide.querySelectorAll('[data-bv]').forEach(function (t) { t.classList.remove('picked'); });
          btn.classList.add('picked');
          slide.querySelector('[data-slot-v]').textContent = item.pickedV;
          checkBuild();
        });
      });

      slide.querySelectorAll('[data-bt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.solved) return;
          item.pickedT = btn.getAttribute('data-bt');
          slide.querySelectorAll('[data-bt]').forEach(function (t) { t.classList.remove('picked'); });
          btn.classList.add('picked');
          const slotT = slide.querySelector('[data-slot-t]');
          if (slotT) slotT.textContent = item.pickedT;
          checkBuild();
        });
      });
      return slide;
    }

    if (item.type === 'poll') {
      const p = item.poll;
      if (!item.pollOrder) {
        item.pollOrder = Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'];
      }
      const subHiddenCls = item.answered ? '' : ' hidden';
      const pollBtnsHtml = item.pollOrder.map(function (key) {
        const opt = p[key];
        const cls = item.answered
          ? (key === p.answer ? 'correct' : (item.answered === key ? 'wrong' : ''))
          : '';
        return '<button type="button" class="poll-btn ' + cls + '" data-choice="' + key + '">' +
          '<span class="poll-ko">' + opt.ko + '</span>' +
          '<span class="poll-sub' + subHiddenCls + '">' + opt.sub + '</span>' +
        '</button>';
      }).join('');
      slide.innerHTML =
        '<div class="poll-card">' +
          '<span class="stage-eyebrow">Quick Check</span>' +
          '<div class="en-gloss">' + p.prompt + '</div>' +
          '<div class="poll-options">' + pollBtnsHtml + '</div>' +
        '</div>';

      slide.querySelectorAll('.poll-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (item.answered) return;
          const choice = btn.getAttribute('data-choice');
          item.answered = choice;
          const isCorrect = choice === p.answer;
          btn.classList.add(isCorrect ? 'correct' : 'wrong');
          slide.querySelectorAll('.poll-sub').forEach(function (s) { s.classList.remove('hidden'); });
          state.pollStats = state.pollStats || { right: 0, total: 0 };
          state.pollStats.total += 1;
          recordFlowResult(isCorrect);
          if (isCorrect) {
            state.pollStats.right += 1;
            comboCount += 1;
            if (item.confusionKey && state.confusions && state.confusions[item.confusionKey]) {
              state.confusions[item.confusionKey].hits = (state.confusions[item.confusionKey].hits || 0) + 1;
            }
            F.playChime(item.confusionKey ? 'unlock' : 'quizWin', state.muted, comboCount);
            if (global.SseukScenes) global.SseukScenes.pulse(item.confusionKey ? 'unlock' : 'good', 0.85);
            logReview(null, 'good');
            scheduleAutoAdvance(idx);
          } else {
            comboCount = 0;
            F.playChime('quizWrong', state.muted);
            F.saveState(state);
            const other = slide.querySelector('[data-choice="' + p.answer + '"]');
            if (other) other.classList.add('correct');
          }
        });
      });
      return slide;
    }

    if (item.type === 'wild') {
      const w = item.sign;
      const wildFontCls = w.style === 'cafe' ? 'font-hand' : (w.style === 'street' || w.style === 'subway' ? 'font-sign' : '');
      slide.innerHTML =
        '<div class="card-stage">' +
          '<span class="stage-eyebrow">Wild Read · ' + w.sub + '</span>' +
          '<div class="wild-card wild-' + (w.style || 'cafe') + '">' +
            '<div class="wild-ko ' + wildFontCls + '">' + w.ko + '</div>' +
            '<div class="wild-reveal ' + (item.revealed ? '' : 'hidden') + '">' +
              '<div class="wild-en">' + w.en + '</div>' +
              '<div class="wild-rom">' + w.rom + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      slide.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest('button, a')) return;
        item.revealed = !item.revealed;
        const rev = slide.querySelector('.wild-reveal');
        if (rev) rev.classList.toggle('hidden', !item.revealed);
        if (item.revealed) {
          comboCount += 1;
          F.playChime('unlock', state.muted);
          if (global.SseukScenes) global.SseukScenes.pulse('unlock', 1.0);
        }
        if (!state.muted) F.speakKo(w.ko, 1, w.speakId);
      });
      return slide;
    }

    if (item.type === 'lang_drill') {
      const dr = item.drill;
      const deckLang = (item.deck && item.deck.langId && L) ? L.getLanguage(item.deck.langId) : null;
      if (dr.kind === 'compose') {
        const preview = (item.pickedL && item.pickedR)
          ? ((item.pickedL === dr.targetLeft && item.pickedR === dr.targetRight) ? dr.result : (item.pickedL + item.pickedR))
          : ((item.pickedL || '?') + ' + ' + (item.pickedR || '?'));
        const leftHtml = dr.leftOptions.map(function (o) {
          return '<button type="button" class="builder-tile ' + (item.pickedL === o ? 'active' : '') + '" data-ld-l="' + escapeHtml(o) + '">' + escapeHtml(o) + '</button>';
        }).join('');
        const rightHtml = dr.rightOptions.map(function (o) {
          return '<button type="button" class="builder-tile ' + (item.pickedR === o ? 'active' : '') + '" data-ld-r="' + escapeHtml(o) + '">' + escapeHtml(o) + '</button>';
        }).join('');
        slide.innerHTML =
          '<div class="poll-card">' +
            '<span class="stage-eyebrow">' + escapeHtml(dr.title) + '</span>' +
            '<div class="poll-prompt">' + escapeHtml(dr.prompt) + '</div>' +
            '<div class="builder-preview ' + (item.answered === 'good' ? 'ok' : '') + '">' + escapeHtml(preview) + '</div>' +
            '<div class="builder-row"><span class="builder-label">' + escapeHtml(dr.leftLabel || 'Part 1') + '</span>' + leftHtml + '</div>' +
            '<div class="builder-row"><span class="builder-label">' + escapeHtml(dr.rightLabel || 'Part 2') + '</span>' + rightHtml + '</div>' +
            '<div class="drill-explain">' + (item.answered === 'good' ? ('✓ ' + escapeHtml(dr.explain || dr.reading)) : '') + '</div>' +
          '</div>';
        const checkCompose = function () {
          if (item.pickedL && item.pickedR) {
            const ok = item.pickedL === dr.targetLeft && item.pickedR === dr.targetRight;
            if (ok) {
              item.answered = 'good';
              comboCount += 1;
              F.playChime('quizWin', state.muted, comboCount);
              if (deckLang && dr.speakText && !state.muted && F.speakText) F.speakText(dr.speakText, deckLang.bcp47, 1);
              scheduleAutoAdvance(idx);
            } else {
              F.playChime('quizWrong', state.muted);
            }
          }
          slide.replaceWith(createSlideElement(item, idx));
        };
        slide.querySelectorAll('[data-ld-l]').forEach(function (b) {
          b.addEventListener('click', function () { item.pickedL = b.getAttribute('data-ld-l'); checkCompose(); });
        });
        slide.querySelectorAll('[data-ld-r]').forEach(function (b) {
          b.addEventListener('click', function () { item.pickedR = b.getAttribute('data-ld-r'); checkCompose(); });
        });
      } else {
        if (!item.shuffledOptions) item.shuffledOptions = shuffleArray(dr.options);
        const optsHtml = item.shuffledOptions.map(function (o) {
          const cls = item.answered ? (o.label === dr.answer ? 'ok' : (item.answered === o.label ? 'bad' : '')) : '';
          return '<button type="button" class="choice-row ' + cls + '" data-ld-opt="' + escapeHtml(o.label) + '">' +
            '<span>' + escapeHtml(o.label) + '</span>' +
            ((item.answered && o.sub) ? '<span class="drill-opt-sub">' + escapeHtml(o.sub) + '</span>' : '') +
          '</button>';
        }).join('');
        slide.innerHTML =
          '<div class="poll-card">' +
            '<span class="stage-eyebrow">' + escapeHtml(dr.title) + '</span>' +
            '<div class="poll-prompt">' + escapeHtml(dr.prompt) + '</div>' +
            '<div class="choice-stack">' + optsHtml + '</div>' +
            '<div class="drill-explain">' + (item.answered ? escapeHtml(dr.explain || '') : '') + '</div>' +
          '</div>';
        slide.querySelectorAll('[data-ld-opt]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (item.answered) return;
            const pick = btn.getAttribute('data-ld-opt');
            item.answered = pick;
            const ok = pick === dr.answer;
            recordFlowResult(ok);
            if (ok) {
              comboCount += 1;
              F.playChime('quizWin', state.muted, comboCount);
              scheduleAutoAdvance(idx);
            } else {
              comboCount = 0;
              F.playChime('quizWrong', state.muted);
            }
            if (deckLang && dr.speakText && !state.muted && F.speakText) F.speakText(dr.speakText, deckLang.bcp47, 1);
            slide.replaceWith(createSlideElement(item, idx));
          });
        });
      }
      return slide;
    }

    // Standard Hangul / Vocab / Custom Card Slide
    const card = item.card;
    const cardStageId = card.stage || state.stageId;
    const rec = state.cards[card.id] || {};
    const isRescue = (rec.rescueRemaining || 0) > 0;
    const cpLevel = F.getEffectiveCardCheckpoint ? F.getEffectiveCardCheckpoint(state, card, cardStageId) : F.getStageCheckpoint(state, cardStageId).level;
    const front = buildFrontHint(card, isRescue ? 1 : cpLevel, false);
    const cloze = (card.isCustom && D) ? D.parseCloze(card.ko) : null;
    const plainFront = cloze ? cloze.plain : card.ko;
    const isLong = plainFront.length >= 6;
    const isCustomLong = Boolean(card.isCustom && plainFront.length >= 16);
    const customDeck = card.isCustom && D ? D.getDeck(state, card.deckId) : null;
    const cardStageObj = card.isCustom ? null : C.getStage(cardStageId);
    const eyebrowTitle = customDeck ? customDeck.title : (cardStageObj ? cardStageObj.title : stage.title);
    const frontHtml = cloze ? cloze.masked : escapeHtml(card.ko);
    const showPrompt = idx === 0 && !tapHintShown && !item.revealed && Boolean(front.prompt);
    const fontClasses = (!card.isCustom && cpLevel >= 3) ? ['font-sign', 'font-serif', ''] : [''];
    const fontCls = fontClasses[idx % fontClasses.length];
    if (isRescue && !item.revealed) item.revealed = true;

    slide.innerHTML =
      '<div class="card-stage" data-card-id="' + escapeHtml(card.id) + '">' +
        renderEyebrowHtml(eyebrowTitle + (isRescue ? ' <span class="rescue-badge">Rescue</span>' : ''), cardStageId) +
        '<div class="ko-hero ' + (isLong ? 'long-phrase ' : '') + (isCustomLong ? 'custom-long ' : '') + fontCls + '">' + frontHtml + '</div>' +
        (front.rom ? '<div class="rom-hint">' + escapeHtml(front.rom) + '</div>' : '') +
        (showPrompt ? '<div class="tap-prompt">' + front.prompt + '</div>' : '') +
        '<div class="reveal-box ' + (item.revealed ? '' : 'hidden') + '">' +
          buildRevealHtml(card, isRescue ? 1 : cpLevel, cardStageId) +
        '</div>' +
      '</div>';

    if (showPrompt && state.onboarded) {
      scheduleTapHintFade(slide.querySelector('.tap-prompt'));
    }

    wireScaffoldButtons(slide);

    // Long-press for 0.72x slow audio + syllable breakdown toast
    let lpTimer = null;
    let lpTriggered = false;
    let lpX = 0;
    let lpY = 0;
    slide.addEventListener('pointerdown', function (ev) {
      if (ev.target && ev.target.closest('button, a, .poll-card, .milestone-card')) return;
      lpTriggered = false;
      lpX = ev.clientX;
      lpY = ev.clientY;
      clearTimeout(lpTimer);
      lpTimer = setTimeout(function () {
        lpTriggered = true;
        playCardAudio(card, 0.72);
        const parts = !card.isCustom ? C.decomposeHangul(card.ko).map(function (p) { return p.ch + (p.rom ? '(' + p.rom + ')' : ''); }).join(' · ') : (card.rom || '');
        showToast('0.72× Slow' + (parts ? ' · ' + parts : ''));
      }, 480);
    }, { passive: true });
    slide.addEventListener('pointermove', function (ev) {
      if (lpTimer && (Math.abs(ev.clientX - lpX) > 10 || Math.abs(ev.clientY - lpY) > 10)) {
        clearTimeout(lpTimer);
        lpTimer = null;
      }
    }, { passive: true });
    slide.addEventListener('pointerup', function () { clearTimeout(lpTimer); }, { passive: true });
    slide.addEventListener('pointercancel', function () { clearTimeout(lpTimer); }, { passive: true });

    // Full-screen tap to flip & play native Korean audio (double-tap marks Tricky)
    slide.addEventListener('click', function (ev) {
      if (lpTriggered) { lpTriggered = false; return; }
      if (ev.target && ev.target.closest('button, a, .poll-card, .milestone-card')) return;
      const now = Date.now();
      if (now - lastTapTime < 280) {
        clearTimeout(singleTapTimer);
        lastTapTime = 0;
        toggleTricky(card, true, ev.clientX, ev.clientY);
        return;
      }
      lastTapTime = now;
      singleTapTimer = setTimeout(function () {
        item.revealed = !item.revealed;
        const promptEl = slide.querySelector('.tap-prompt');
        if (promptEl) promptEl.classList.add('hidden');
        slide.querySelector('.reveal-box').classList.toggle('hidden', !item.revealed);
        playCardAudio(card, 1);
      }, 220);
    });

    return slide;
  }

  function renderScrollFeed() {
    cancelAutoAdvance();
    els.feed.innerHTML = '';
    feedItems.forEach(function (item, idx) {
      els.feed.appendChild(createSlideElement(item, idx));
    });
    activeSlideIdx = 0;
    resetDwell();
    slideReplays = 0;
    els.feed.scrollTop = 0;
    updateChrome();
    if (feedItems[0] && feedItems[0].card) markCardSeen(feedItems[0].card);
    setTimeout(function () { autoPlaySlide(0); }, 60);
  }

  function renderAnkiCard() {
    const cards = getActiveDeckCards();
    if (!cards || !cards.length) {
      els.ankiWrap.innerHTML = '<div class="empty-state">All cards reviewed! Switch stages or add a deck.</div>';
      return;
    }
    const card = cards[ankiIdx % cards.length];
    markCardSeen(card);
    const rec = state.cards[card.id] || {};
    const ivls = F.previewIntervals(rec, Date.now());
    const cardStageId = card.stage || state.stageId;
    const customDeck = card.isCustom && D ? D.getDeck(state, card.deckId) : null;
    const stage = customDeck ? { title: customDeck.title } : C.getStage(cardStageId);
    const cpLevel = F.getEffectiveCardCheckpoint ? F.getEffectiveCardCheckpoint(state, card, cardStageId) : F.getStageCheckpoint(state, cardStageId).level;
    const front = buildFrontHint(card, cpLevel, true);
    const cloze = (card.isCustom && D) ? D.parseCloze(card.ko) : null;
    const plainFront = cloze ? cloze.plain : card.ko;
    const isLong = plainFront.length >= 6;
    const isCustomLong = Boolean(card.isCustom && plainFront.length >= 16);
    const frontHtml = cloze ? cloze.masked : escapeHtml(card.ko);
    const showAnkiPrompt = ankiIdx === 0 && !tapHintShown && !ankiRevealed && Boolean(front.prompt);
    const heroHtml = ankiReverse
      ? '<div class="ko-hero long-phrase">' + escapeHtml(card.en || plainFront) + '</div>'
      : '<div class="ko-hero ' + (isLong ? 'long-phrase ' : '') + (isCustomLong ? 'custom-long' : '') + '">' + frontHtml + '</div>';
    const revealBody = ankiReverse
      ? '<div class="ko-hero" style="font-size:26px;margin-bottom:4px">' + frontHtml + '</div>' + buildRevealHtml(card, cpLevel, cardStageId)
      : buildRevealHtml(card, cpLevel, cardStageId);

    els.ankiWrap.innerHTML =
      '<div class="card-stage" id="anki-card-tap">' +
        renderEyebrowHtml(stage.title, cardStageId) +
        heroHtml +
        ((!ankiRevealed && !ankiReverse && front.rom) ? '<div class="rom-hint">' + escapeHtml(front.rom) + '</div>' : '') +
        (showAnkiPrompt ? '<div class="tap-prompt">' + front.prompt + '</div>' : '') +
        (ankiRevealed
          ? '<div class="reveal-box">' + revealBody + '</div>'
          : '') +
      '</div>' +
      '<div class="anki-dock">' +
        '<div class="anki-dir-row"><button type="button" class="anki-dir-btn" id="anki-dir-btn">' + (ankiReverse ? 'EN → KO' : 'KO → EN') + '</button></div>' +
        (!ankiRevealed
          ? '<button type="button" class="anki-show-btn" id="anki-show-btn">Show Answer</button>'
          : '<div class="anki-grid">' +
              '<button type="button" class="anki-btn" data-rating="again"><strong>Again</strong><span>' + ivls.again + '</span></button>' +
              '<button type="button" class="anki-btn" data-rating="hard"><strong>Hard</strong><span>' + ivls.hard + '</span></button>' +
              '<button type="button" class="anki-btn" data-rating="good"><strong>Good</strong><span>' + ivls.good + '</span></button>' +
              '<button type="button" class="anki-btn" data-rating="easy"><strong>Easy</strong><span>' + ivls.easy + '</span></button>' +
            '</div>') +
      '</div>';

    wireScaffoldButtons(els.ankiWrap);
    if (showAnkiPrompt && state.onboarded) {
      scheduleTapHintFade(els.ankiWrap.querySelector('.tap-prompt'));
    }

    const dirBtn = els.ankiWrap.querySelector('#anki-dir-btn');
    if (dirBtn) {
      dirBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        ankiReverse = !ankiReverse;
        ankiRevealed = false;
        renderAnkiCard();
      });
    }

    const revealFn = function () {
      if (!ankiRevealed) {
        ankiRevealed = true;
        playCardAudio(card, 1);
        renderAnkiCard();
      } else {
        playCardAudio(card, 1);
      }
    };

    const showBtn = els.ankiWrap.querySelector('#anki-show-btn');
    if (showBtn) showBtn.addEventListener('click', revealFn);
    els.ankiWrap.onclick = function (ev) {
      if (ev.target && ev.target.closest('button, a')) return;
      revealFn();
    };

    els.ankiWrap.querySelectorAll('[data-rating]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rating = btn.getAttribute('data-rating');
        const nextRec = F.gradeCardFSRS6(rec, rating, Date.now());
        state.cards[card.id] = Object.assign({}, rec, nextRec, { tricky: rating === 'again' || rating === 'hard' });
        if ((rating === 'good' || rating === 'easy') && state.reviewSoon && state.reviewSoon[card.id]) {
          delete state.reviewSoon[card.id];
        }
        logReview(card, rating);
        F.playChime(rating === 'again' ? 'quizWrong' : 'quizWin', state.muted, state.streak || 1);
        if ((rating === 'good' || rating === 'easy') && global.SseukScenes) {
          global.SseukScenes.pulse('good', rating === 'easy' ? 0.9 : 0.6);
        }
        ankiIdx = (ankiIdx + 1) % getActiveDeckCards().length;
        ankiRevealed = false;
        renderAnkiCard();
      });
    });

    updateChrome();
  }

  function openSheet(html) {
    pauseDwell();
    cancelAutoAdvance();
    const existingCard = !els.sheetRoot.classList.contains('hidden')
      ? els.sheetRoot.querySelector('.sheet-card')
      : null;
    if (existingCard) {
      existingCard.innerHTML = '<div class="sheet-grabber"></div>' + html;
      existingCard.scrollTop = 0;
      return;
    }

    els.sheetRoot.innerHTML = '<div class="sheet-card" role="dialog" aria-modal="true"><div class="sheet-grabber"></div>' + html + '</div>';
    els.sheetRoot.classList.remove('hidden');
    const cardEl = els.sheetRoot.querySelector('.sheet-card');
    if (cardEl) {
      let dragStartY = 0;
      let dragDelta = 0;
      let dragging = false;
      cardEl.addEventListener('touchstart', function (e) {
        if (cardEl.scrollTop <= 0 && e.touches.length === 1) {
          dragStartY = e.touches[0].clientY;
          dragDelta = 0;
          dragging = true;
          cardEl.style.transition = 'none';
        }
      }, { passive: true });
      cardEl.addEventListener('touchmove', function (e) {
        if (!dragging) return;
        const dy = e.touches[0].clientY - dragStartY;
        if (dy > 0 && cardEl.scrollTop <= 0) {
          dragDelta = dy;
          cardEl.style.transform = 'translateY(' + Math.min(dy, 260) + 'px)';
        } else if (dy < -8) {
          dragging = false;
          cardEl.style.transform = '';
        }
      }, { passive: true });
      cardEl.addEventListener('touchend', function () {
        if (!dragging) return;
        dragging = false;
        cardEl.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
        if (dragDelta > 88) {
          closeSheet();
        } else {
          cardEl.style.transform = '';
        }
      }, { passive: true });
    }
  }

  function closeSheet() {
    els.sheetRoot.classList.add('hidden');
    els.sheetRoot.innerHTML = '';
    resumeDwell();
  }

  const SCRIPT_NAMES = {
    ko: 'Hangul (한글)',
    ja: 'Hiragana, Katakana & Kanji',
    'zh-Hans': 'Simplified Hanzi (汉字) & Pinyin',
    'zh-Hant': 'Traditional Hanzi (漢字) & Zhuyin',
    es: 'Latin Alphabet (Español)',
    fr: 'Latin Alphabet (Français)',
    de: 'Latin Alphabet (Deutsch)',
    it: 'Latin Alphabet (Italiano)',
    pt: 'Latin Alphabet (Português)',
    ru: 'Cyrillic Alphabet (Кириллица)',
    ar: 'Arabic Script (العربية)',
    hi: 'Devanagari Script (देवनागरी)',
    vi: 'Quốc Ngữ (Latin + Tones)',
    th: 'Thai Script (อักษรไทย)',
    id: 'Latin Alphabet (Bahasa Indonesia)',
    tr: 'Latin Alphabet (Türkçe)',
    nl: 'Latin Alphabet (Nederlands)',
    pl: 'Latin Alphabet (Polski)'
  };

  function wireNotesMicButton(expectedText, langBcp47) {
    const micBtn = els.sheetRoot.querySelector('#notes-mic-btn');
    const micStatus = els.sheetRoot.querySelector('#notes-mic-status');
    if (!micBtn || !micStatus) return;
    const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      micBtn.style.display = 'none';
      return;
    }
    micBtn.addEventListener('click', function () {
      try {
        const rec = new SR();
        rec.lang = langBcp47 || 'ko-KR';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        micBtn.classList.add('listening');
        micStatus.textContent = 'Listening… say "' + expectedText + '"';
        rec.onresult = function (ev) {
          const heard = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
          const norm = function (s) { return String(s || '').replace(/[\s,.!?~]/g, '').toLowerCase(); };
          const ok = norm(heard) && (norm(heard) === norm(expectedText) || norm(expectedText).indexOf(norm(heard)) !== -1 || norm(heard).indexOf(norm(expectedText)) !== -1);
          micStatus.textContent = ok ? ('✓ Heard "' + heard + '" — nice!') : ('Heard "' + heard + '" — try once more!');
        };
        rec.onerror = function () {
          micStatus.textContent = 'Could not hear clearly — tap mic to retry.';
        };
        rec.onend = function () {
          micBtn.classList.remove('listening');
        };
        rec.start();
      } catch (_) {
        micBtn.classList.remove('listening');
        micStatus.textContent = 'Microphone unavailable here.';
      }
    });
  }

  function openBreakdownSheet(targetCard) {
    const card = (targetCard && targetCard.id) ? targetCard : currentCard();
    if (!card) return;

    if (card.isCustom) {
      const lang = (card.langId && L) ? L.getLanguage(card.langId) : null;
      const cloze = D ? D.parseCloze(card.ko) : { plain: card.ko };
      const subLine = [card.en, card.rom].filter(Boolean).join(' · ');
      const scriptName = SCRIPT_NAMES[card.langId] || (lang ? lang.english + ' Script' : 'Language Script');
      const tagsHtml = (card.tags && card.tags.length)
        ? '<div class="notes-section"><div class="notes-label">Tags</div><div class="comment-body">' + escapeHtml(card.tags.join(', ')) + '</div></div>'
        : '';
      const langTipHtml = lang
        ? '<div class="notes-section"><div class="notes-label">' + escapeHtml(L.formatLanguageLabel(lang)) + ' · ' + escapeHtml(lang.featureName) + '</div><div class="comment-body">' + escapeHtml(lang.featureShort) + '</div></div>'
        : '';
      openSheet(
        '<div class="modal-head">' +
          '<h3 class="modal-title">Card Notes</h3>' +
          '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
        '</div>' +
        '<div class="notes-hero">' +
          '<div>' +
            '<div class="notes-ko" style="font-size:22px">' + escapeHtml(cloze.plain) + '</div>' +
            '<div class="notes-sub">' + escapeHtml(subLine) + '</div>' +
          '</div>' +
          '<div class="notes-hero-actions">' +
            (lang ? '<button type="button" class="notes-play-btn notes-mic-btn" id="notes-mic-btn" aria-label="Practice speaking">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>' +
            '</button>' : '') +
            (lang ? '<button type="button" class="notes-play-btn" id="custom-notes-play" aria-label="Listen">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
            '</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="notes-mic-status" id="notes-mic-status"></div>' +
        '<div class="notes-section"><div class="notes-label">Alphabet / Script</div><div class="comment-body">' + escapeHtml(scriptName) + '</div></div>' +
        (card.ex ? '<div class="notes-section"><div class="notes-label">Example</div><div class="comment-body">' + escapeHtml(card.ex) + '</div></div>' : '') +
        (card.tip ? '<div class="notes-section"><div class="notes-label">Notes</div><div class="comment-body">' + escapeHtml(card.tip) + '</div></div>' : '') +
        tagsHtml +
        langTipHtml +
        '<button type="button" class="btn-secondary" id="edit-custom-deck-btn">Edit Deck &amp; Cards</button>'
      );
      els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);
      const playBtn = els.sheetRoot.querySelector('#custom-notes-play');
      if (playBtn) playBtn.addEventListener('click', function () { playCardAudio(card, 1); });
      if (lang) wireNotesMicButton(cloze.plain, lang.bcp47);
      const editBtn = els.sheetRoot.querySelector('#edit-custom-deck-btn');
      if (editBtn) editBtn.addEventListener('click', function () { openDeckEditorSheet(card.deckId); });
      return;
    }

    if (C.isMathCard && C.isMathCard(card)) {
      const stepsHtml = card.ex
        ? '<div class="notes-section"><div class="notes-label">Step-by-Step Walkthrough</div>' +
            '<div class="comment-body" style="padding:4px 0">' + escapeHtml(card.ex) + '</div>' +
          '</div>'
        : '';
      const stageObj = C.getStage(card.stageId);
      openSheet(
        '<div class="modal-head">' +
          '<h3 class="modal-title">Math Walkthrough</h3>' +
          '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
        '</div>' +
        '<div class="notes-hero">' +
          '<div>' +
            '<div class="notes-ko" style="font-size:24px">' + escapeHtml(card.ko) + '</div>' +
            '<div class="notes-sub">Answer: <strong>' + escapeHtml(card.en) + '</strong>' + (stageObj ? ' · ' + escapeHtml(stageObj.title) : '') + '</div>' +
          '</div>' +
        '</div>' +
        stepsHtml +
        (card.tip ? '<div class="notes-section"><div class="notes-label">Rule &amp; Shortcut</div><div class="comment-body">' + escapeHtml(card.tip) + '</div></div>' : '')
      );
      els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);
      return;
    }

    const parts = C.decomposeHangul(card.ko);
    const hasBlocks = parts.some(function (p) { return p.isBlock; });
    const pronSub = card.pron ? '[' + card.pron + ']' : (card.rom || '');
    const subLine = [card.en, pronSub].filter(Boolean).join(' · ');

    // Collect unique Hangul letter names (for both single-letter cards AND word cards)
    const uniqueJamo = [];
    const seenJamo = {};
    parts.forEach(function (p) {
      const chars = p.isBlock ? [p.L, p.V, p.T].filter(Boolean) : [p.ch];
      chars.forEach(function (ch) {
        if (!seenJamo[ch]) {
          seenJamo[ch] = true;
          const info = C.getJamoInfo ? C.getJamoInfo(ch) : null;
          if (info) uniqueJamo.push({ ch: ch, info: info });
        }
      });
    });

    const jamoNamesLine = uniqueJamo.length
      ? '<div class="comment-body" style="font-size:12px;color:var(--muted)">' + uniqueJamo.map(function (item) {
          return '<strong>' + item.ch + '</strong> ' + escapeHtml(item.info.name) + ' (' + item.info.koName + ' · ' + escapeHtml(item.info.kind) + ')';
        }).join(' · ') + '</div>'
      : '';

    const lettersHtml = (parts.length > 0)
      ? '<div class="notes-section">' +
          '<div class="notes-label">Hangul (한글) · Letter Names</div>' +
          (hasBlocks
            ? '<div class="jamo-list">' + parts.map(function (p) {
                const desc = p.isBlock ? (p.L + ' + ' + p.V + (p.T ? ' + ' + p.T : '')) : 'Letter';
                return (
                  '<div class="jamo-chip">' +
                    '<span class="jamo-char">' + p.ch + '</span>' +
                    '<span class="jamo-parts">' + desc + '</span>' +
                    (p.rom ? '<span style="font-size:10.5px;color:var(--muted)">' + p.rom + '</span>' : '') +
                  '</div>'
                );
              }).join('') + '</div>'
            : '') +
          jamoNamesLine +
        '</div>'
      : '';

    const casual = C.getCasualForm ? C.getCasualForm(card) : card.casual;
    const casualHtml = (casual && casual.ko)
      ? '<div class="notes-section">' +
          '<div class="notes-label">Casual (반말)</div>' +
          '<div class="notes-casual-row">' +
            '<div>' +
              '<div class="notes-casual-ko">' + escapeHtml(casual.ko) + '</div>' +
              (casual.note ? '<div class="notes-casual-note">' + escapeHtml(casual.note) + '</div>' : '') +
            '</div>' +
            '<button type="button" class="notes-play-btn" id="notes-casual-play" aria-label="Listen casual">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>'
      : '';

    const related = C.getRelatedWords ? C.getRelatedWords(card, 3) : [];
    const relatedHtml = related.length
      ? '<div class="notes-section">' +
          '<div class="notes-label">Related Words</div>' +
          '<div class="related-chips">' + related.map(function (rw) {
            return '<button type="button" class="related-chip" data-rel-id="' + escapeHtml(rw.id) + '" data-rel-ko="' + escapeHtml(C.getSpeakText(rw)) + '"><strong>' + escapeHtml(rw.ko) + '</strong><span>' + escapeHtml(rw.en) + '</span></button>';
          }).join('') + '</div>' +
        '</div>'
      : '';

    const isMinimalHangul = card.stage === 'cb-vowels' || card.stage === 'cb-consonants' || card.stage === 'cb-syllables';
    const exampleHtml = (card.ex && !isMinimalHangul)
      ? '<div class="notes-section">' +
          '<div class="notes-label">Example</div>' +
          '<div class="ex-ko">' + card.ex + '</div>' +
          (card.exEn ? '<div class="ex-en">' + card.exEn + '</div>' : '') +
        '</div>'
      : '';

    let tipText = card.tip || '';
    if (!tipText && !isMinimalHangul) {
      const comments = C.explainCard(card);
      const pronItem = comments.find(function (cm) { return cm.title === 'Pronunciation'; });
      if (pronItem && pronItem.body) {
        const cleaned = pronItem.body.replace(/^Spoken naturally as \[[^\]]+\]\.\s*/, '');
        tipText = cleaned.split('. ')[0] + (cleaned.includes('.') ? '.' : '');
      }
    }
    const tipHtml = tipText
      ? '<div class="notes-section"><div class="notes-label">Tip</div><div class="comment-body">' + tipText + '</div></div>'
      : '';

    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">Notes</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
      '</div>' +
      '<div class="notes-hero">' +
        '<div>' +
          '<div class="notes-ko">' + card.ko + '</div>' +
          '<div class="notes-sub">' + subLine + '</div>' +
        '</div>' +
        '<div class="notes-hero-actions">' +
          '<button type="button" class="notes-play-btn notes-mic-btn" id="notes-mic-btn" aria-label="Practice speaking">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>' +
          '</button>' +
          '<button type="button" class="notes-play-btn" data-speak-ko="' + C.getSpeakText(card) + '" data-speak-id="' + card.id + '" aria-label="Listen">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="notes-mic-status" id="notes-mic-status"></div>' +
      lettersHtml +
      casualHtml +
      exampleHtml +
      relatedHtml +
      tipHtml
    );

    els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);
    els.sheetRoot.querySelectorAll('[data-speak-ko]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        F.speakKo(btn.getAttribute('data-speak-ko'), 0.96, btn.getAttribute('data-speak-id'));
      });
    });
    const casualPlay = els.sheetRoot.querySelector('#notes-casual-play');
    if (casualPlay && casual) {
      casualPlay.addEventListener('click', function () {
        if (F.speakExtra) F.speakExtra('cas-' + card.id, casual.ko, 'ko-KR', 0.96);
        else F.speakKo(casual.ko, 0.96);
      });
    }
    els.sheetRoot.querySelectorAll('[data-rel-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        F.speakKo(btn.getAttribute('data-rel-ko'), 0.96, btn.getAttribute('data-rel-id'));
      });
    });
    wireNotesMicButton(C.getSpeakText(card), 'ko-KR');
  }

  function openThemeSheet(activeCat) {
    const curObj = THEMES.find(function (t) { return t.id === state.theme; }) || THEMES[0];
    const cat = (typeof activeCat === 'string' && activeCat) ? activeCat : (curObj.cat || 'scenes');
    const langId = getActiveStudyLangId();
    const cats = [
      { id: 'scenes', label: 'Scenes (18)' },
      { id: 'craft', label: 'Craft (10)' },
      { id: 'atmosphere', label: 'Mood (8)' }
    ];

    const tabsHtml = cats.map(function (cItem) {
      return '<button type="button" class="theme-tab ' + (cat === cItem.id ? 'active' : '') + '" data-theme-cat="' + cItem.id + '">' + cItem.label + '</button>';
    }).join('');

    const gridHtml = THEMES.filter(function (t) { return t.cat === cat; }).map(function (t) {
      const spec = (L && L.getThemeVisualSpec) ? L.getThemeVisualSpec(t.id, langId, t) : null;
      const displayName = spec ? spec.name : ((L && L.getLocalizedThemeName) ? L.getLocalizedThemeName(t.id, langId, t.name) : t.name);
      const swatchColor = (spec && spec.color) ? spec.color : t.color;
      return (
        '<button type="button" class="theme-swatch ' + (state.theme === t.id ? 'active' : '') + '" data-pick-theme="' + t.id + '">' +
          (t.dynamic ? '<span class="theme-live-dot" aria-hidden="true"></span>' : '') +
          '<span class="swatch-dot" style="background:' + swatchColor + '"></span>' +
          '<span>' + escapeHtml(displayName) + '</span>' +
        '</button>'
      );
    }).join('');

    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">Backgrounds · ' + THEMES.length + '</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
      '</div>' +
      '<div class="theme-tabs">' + tabsHtml + '</div>' +
      '<div class="theme-scroll-area"><div class="theme-grid">' + gridHtml + '</div></div>'
    );

    els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);

    els.sheetRoot.querySelectorAll('[data-theme-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openThemeSheet(btn.getAttribute('data-theme-cat'));
      });
    });
    els.sheetRoot.querySelectorAll('[data-pick-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sc = els.sheetRoot.querySelector('.theme-scroll-area');
        const prevScroll = sc ? sc.scrollTop : 0;
        applyTheme(btn.getAttribute('data-pick-theme'));
        openThemeSheet(cat);
        const nextSc = els.sheetRoot.querySelector('.theme-scroll-area');
        if (nextSc) nextSc.scrollTop = prevScroll;
      });
    });
  }

  function openCheckpointSheet(stageId) {
    const sid = stageId || state.stageId;
    const stage = C.getStage(sid);
    const cp = F.getStageCheckpoint(state, sid);
    const curInfo = F.CHECKPOINTS[cp.level - 1];
    const progressText = cp.level < 4
      ? (cp.stepCount + '/' + curInfo.cardsToAdvance + ' toward Checkpoint ' + (cp.level + 1) + ' · Step back anytime')
      : 'Solo reading active · Step back anytime';

    const rowsHtml = F.CHECKPOINTS.map(function (item) {
      const isCur = item.level === cp.level;
      return (
        '<button type="button" class="cp-row ' + (isCur ? 'active' : '') + '" data-pick-cp="' + item.level + '">' +
          '<div class="cp-row-head">' +
            '<span>Checkpoint ' + item.level + ' · ' + item.name + '</span>' +
            (isCur ? '<span class="cp-row-badge">Current</span>' : '') +
          '</div>' +
          '<div class="cp-row-desc">' + item.desc + '</div>' +
        '</button>'
      );
    }).join('');

    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">' + stage.title + ' · Checkpoints</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
      '</div>' +
      '<p class="modal-sub">' + progressText + '</p>' +
      '<div class="cp-rows">' + rowsHtml + '</div>'
    );

    els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);

    els.sheetRoot.querySelectorAll('[data-pick-cp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lvl = Number(btn.getAttribute('data-pick-cp'));
        F.setStageCheckpoint(state, state.stageId, lvl);
        F.saveState(state);
        refreshCurrentMode();
        openStatsSheet();
      });
    });
    els.sheetRoot.querySelectorAll('[data-pick-cp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lvl = Number(btn.getAttribute('data-pick-cp'));
        F.setStageCheckpoint(state, sid, lvl);
        F.saveState(state);
        closeSheet();
        showToast('Checkpoint ' + lvl + ' · ' + F.CHECKPOINTS[lvl - 1].name);
        refreshCurrentMode();
      });
    });
  }

  let sheetSelectedLangId = 'ko';
  let sheetLangPickerOpen = false;
  let sheetSelectedLevel = 'beginner';

  function openLanguageDrillDemo(langId, levelKey) {
    const lang = L && L.getLanguage(langId);
    if (!lang) return;
    let curLevel = (levelKey === 'intermediate' || levelKey === 'advanced') ? levelKey : 'beginner';
    let pickedL = '';
    let pickedR = '';
    let pickedChoice = '';
    let demoShuffledOpts = {};

    function renderDemo() {
      const lv = L.getLevelFeature(lang.id, curLevel);
      if (!lv || !lv.drill) return;
      const dr = lv.drill;

      const levelTabsHtml = '<div class="section-switch" style="grid-template-columns:repeat(3,1fr)">' +
        (L.LEVEL_META || []).map(function (m) {
          return '<button type="button" class="theme-tab ' + (curLevel === m.id ? 'active' : '') + '" data-demo-lvl="' + m.id + '">' + m.label + '</button>';
        }).join('') +
      '</div>';

      let bodyHtml = '';
      if (dr.kind === 'compose') {
        const solved = pickedL === dr.targetLeft && pickedR === dr.targetRight;
        const preview = (pickedL && pickedR)
          ? (solved ? dr.result : (pickedL + pickedR))
          : ((pickedL || '?') + ' + ' + (pickedR || '?'));
        bodyHtml =
          '<div class="poll-prompt">' + escapeHtml(dr.prompt) + '</div>' +
          '<div class="builder-preview ' + (solved ? 'ok' : '') + '">' + escapeHtml(preview) + '</div>' +
          '<div class="builder-row"><span class="builder-label">' + escapeHtml(dr.leftLabel) + '</span>' +
            dr.leftOptions.map(function (o) {
              return '<button type="button" class="builder-tile ' + (pickedL === o ? 'active' : '') + '" data-demo-l="' + escapeHtml(o) + '">' + escapeHtml(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="builder-row"><span class="builder-label">' + escapeHtml(dr.rightLabel) + '</span>' +
            dr.rightOptions.map(function (o) {
              return '<button type="button" class="builder-tile ' + (pickedR === o ? 'active' : '') + '" data-demo-r="' + escapeHtml(o) + '">' + escapeHtml(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="drill-explain">' + (solved ? ('✓ ' + escapeHtml(dr.explain)) : '') + '</div>';
      } else {
        if (!demoShuffledOpts[curLevel]) demoShuffledOpts[curLevel] = shuffleArray(dr.options);
        bodyHtml =
          '<div class="poll-prompt">' + escapeHtml(dr.prompt) + '</div>' +
          '<div class="choice-stack">' +
            demoShuffledOpts[curLevel].map(function (o) {
              const cls = pickedChoice ? (o.label === dr.answer ? 'ok' : (pickedChoice === o.label ? 'bad' : '')) : '';
              return '<button type="button" class="choice-row ' + cls + '" data-demo-opt="' + escapeHtml(o.label) + '">' +
                '<span>' + escapeHtml(o.label) + '</span>' +
                ((pickedChoice && o.sub) ? '<span class="drill-opt-sub">' + escapeHtml(o.sub) + '</span>' : '') +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="drill-explain">' + (pickedChoice ? escapeHtml(dr.explain) : '') + '</div>';
      }

      openSheet(
        '<div class="modal-head">' +
          '<h3 class="modal-title">' + escapeHtml(L.formatLanguageLabel(lang)) + '</h3>' +
          '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="demo-back-btn">Back</button>' +
        '</div>' +
        levelTabsHtml +
        '<div class="modal-sub" style="margin-top:-2px"><strong>' + escapeHtml(lv.featureName) + '</strong> · ' + escapeHtml(lv.featureShort) + '</div>' +
        bodyHtml +
        '<div class="cta-row">' +
          '<button type="button" class="btn-secondary" id="demo-listen-btn">Listen</button>' +
          (lang.id === 'ko'
            ? '<button type="button" class="btn-primary" id="demo-study-ko">Study Korean</button>'
            : '<button type="button" class="btn-primary" id="demo-create-deck">+ ' + escapeHtml(lang.english) + ' Deck</button>') +
        '</div>'
      );

      els.sheetRoot.querySelectorAll('[data-demo-lvl]').forEach(function (b) {
        b.addEventListener('click', function () {
          curLevel = b.getAttribute('data-demo-lvl');
          sheetSelectedLevel = curLevel;
          pickedL = '';
          pickedR = '';
          pickedChoice = '';
          renderDemo();
        });
      });

      els.sheetRoot.querySelector('#demo-back-btn').addEventListener('click', function () {
        sheetSelectedLangId = lang.id;
        sheetSelectedLevel = curLevel;
        openStageSheet('languages');
      });
      els.sheetRoot.querySelector('#demo-listen-btn').addEventListener('click', function () {
        if (lang.id === 'ko') F.speakKo(dr.speakText, 1);
        else if (F.speakText) F.speakText(dr.speakText, lang.bcp47, 1);
      });
      const koBtn = els.sheetRoot.querySelector('#demo-study-ko');
      if (koBtn) {
        koBtn.addEventListener('click', function () {
          state.activeDeckId = '';
          drillSoonMode = false;
          F.saveState(state);
          closeSheet();
          refreshCurrentMode();
        });
      }
      const mkBtn = els.sheetRoot.querySelector('#demo-create-deck');
      if (mkBtn) {
        mkBtn.addEventListener('click', function () { openDeckEditorSheet('', lang.id); });
      }
      els.sheetRoot.querySelectorAll('[data-demo-l]').forEach(function (b) {
        b.addEventListener('click', function () {
          const lv = L.getLevelFeature(lang.id, curLevel);
          const dr = lv.drill;
          pickedL = b.getAttribute('data-demo-l');
          if (pickedL === dr.targetLeft && pickedR === dr.targetRight) {
            F.playChime('combo', state.muted, 2);
            if (!state.muted && F.speakText) F.speakText(dr.speakText, lang.bcp47, 1);
          } else {
            F.playChime('tap', state.muted);
          }
          renderDemo();
        });
      });
      els.sheetRoot.querySelectorAll('[data-demo-r]').forEach(function (b) {
        b.addEventListener('click', function () {
          const lv = L.getLevelFeature(lang.id, curLevel);
          const dr = lv.drill;
          pickedR = b.getAttribute('data-demo-r');
          if (pickedL === dr.targetLeft && pickedR === dr.targetRight) {
            F.playChime('combo', state.muted, 2);
            if (!state.muted && F.speakText) F.speakText(dr.speakText, lang.bcp47, 1);
          } else {
            F.playChime('tap', state.muted);
          }
          renderDemo();
        });
      });
      els.sheetRoot.querySelectorAll('[data-demo-opt]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (pickedChoice) return;
          const lv = L.getLevelFeature(lang.id, curLevel);
          const dr = lv.drill;
          pickedChoice = b.getAttribute('data-demo-opt');
          F.playChime(pickedChoice === dr.answer ? 'combo' : 'tap', state.muted, 2);
          if (!state.muted && F.speakText) F.speakText(dr.speakText, lang.bcp47, 1);
          renderDemo();
        });
      });
    }
    renderDemo();
  }

  function openExportDeckSheet(deckId) {
    const deck = D && D.getDeck(state, deckId);
    if (!deck) return;
    const slug = deck.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sseuk-deck';
    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">Export · ' + escapeHtml(deck.title) + '</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="exp-back">Back</button>' +
      '</div>' +
      '<div class="modal-sub" style="margin-top:-4px">' + deck.cards.length + ' cards · Works offline in Anki Desktop, AnkiMobile, Excel, or Sseuk.</div>' +
      '<div class="stage-list">' +
        '<button type="button" class="stage-row" id="exp-apkg"><div class="stage-row-main"><strong>Anki Package (.apkg)</strong><span>Full SQLite collection — open directly in Anki</span></div><span class="stage-row-check">↓</span></button>' +
        '<button type="button" class="stage-row" id="exp-csv"><div class="stage-row-main"><strong>Spreadsheet / Anki Text (.csv)</strong><span>UTF-8 CSV (Front, Back, Hint, Example, Notes, Tags)</span></div><span class="stage-row-check">↓</span></button>' +
        '<button type="button" class="stage-row" id="exp-json"><div class="stage-row-main"><strong>Sseuk Deck Backup (.json)</strong><span>Preserves deck kind, language &amp; all card fields</span></div><span class="stage-row-check">↓</span></button>' +
        '<button type="button" class="stage-row" id="exp-link"><div class="stage-row-main"><strong>Shareable Link (#deck=…)</strong><span>Zero-server link (up to 40 cards)</span></div><span class="stage-row-check">🔗</span></button>' +
      '</div>' +
      '<div class="modal-sub" id="exp-status"></div>'
    );
    els.sheetRoot.querySelector('#exp-back').addEventListener('click', function () { openStageSheet('decks'); });
    const linkBtn = els.sheetRoot.querySelector('#exp-link');
    if (linkBtn && D.encodeDeckShareHash) {
      linkBtn.addEventListener('click', function () {
        try {
          const hash = D.encodeDeckShareHash(deck);
          const url = global.location.origin + global.location.pathname + hash;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).catch(function () {});
          }
          const st = els.sheetRoot.querySelector('#exp-status');
          if (st) st.textContent = url.slice(0, 72) + (url.length > 72 ? '…' : '');
          showToast('Share link copied');
        } catch (err) {
          showToast(err && err.message ? err.message : 'Share link failed');
        }
      });
    }
    els.sheetRoot.querySelector('#exp-csv').addEventListener('click', function () {
      D.triggerDownload(D.exportCsv(deck), slug + '.csv', 'text/csv;charset=utf-8');
      showToast('Exported ' + slug + '.csv');
    });
    els.sheetRoot.querySelector('#exp-json').addEventListener('click', function () {
      D.triggerDownload(D.exportJson(deck), slug + '.sseuk.json', 'application/json');
      showToast('Exported ' + slug + '.sseuk.json');
    });
    els.sheetRoot.querySelector('#exp-apkg').addEventListener('click', async function () {
      const st = els.sheetRoot.querySelector('#exp-status');
      if (st) st.textContent = 'Building .apkg archive…';
      try {
        const bytes = await D.exportApkgBytes(deck);
        D.triggerDownload(bytes, slug + '.apkg', 'application/apkg');
        if (st) st.textContent = 'Exported ' + slug + '.apkg (' + Math.round(bytes.length / 1024) + ' KB)';
        showToast('Exported ' + slug + '.apkg');
      } catch (err) {
        if (st) st.textContent = 'Export failed: ' + (err && err.message ? err.message : 'Error');
      }
    });
  }

  function openImportDeckSheet(presetLangId) {
    let parsedDeck = null;
    const defaultLang = presetLangId || (sheetSelectedLangId !== 'ko' ? sheetSelectedLangId : 'es');
    const langOptsHtml = (L ? L.LANGUAGES : []).map(function (l) {
      return '<option value="' + escapeHtml(l.id) + '" ' + (l.id === defaultLang ? 'selected' : '') + '>' + escapeHtml(L.formatLanguageLabel(l)) + '</option>';
    }).join('');

    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">Import Deck</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="imp-back">Back</button>' +
      '</div>' +
      '<div class="modal-sub" style="margin-top:-4px">Supports Anki <code>.apkg</code>, <code>.csv</code> / <code>.tsv</code> / <code>.txt</code>, and <code>.json</code> — 100% offline on your device.</div>' +
      '<div class="deck-form">' +
        '<input type="file" id="imp-file" class="deck-input" accept=".apkg,.csv,.tsv,.txt,.json" />' +
        '<textarea id="imp-paste" class="deck-input" rows="3" placeholder="Or paste cards (Front<tab>Back or Front,Back,Hint per line)…"></textarea>' +
        '<div class="deck-row-inline">' +
          '<input type="text" id="imp-title" class="deck-input" placeholder="Deck title" />' +
          '<select id="imp-lang" class="deck-select">' + langOptsHtml + '</select>' +
        '</div>' +
        '<div class="modal-sub" id="imp-preview">Choose a file or paste cards above.</div>' +
      '</div>' +
      '<button type="button" class="btn-primary" id="imp-save" disabled>Import &amp; Study</button>'
    );

    const fileEl = els.sheetRoot.querySelector('#imp-file');
    const pasteEl = els.sheetRoot.querySelector('#imp-paste');
    const titleEl = els.sheetRoot.querySelector('#imp-title');
    const langEl = els.sheetRoot.querySelector('#imp-lang');
    const prevEl = els.sheetRoot.querySelector('#imp-preview');
    const saveEl = els.sheetRoot.querySelector('#imp-save');

    function syncPreview(res) {
      parsedDeck = res;
      if (res && !titleEl.value.trim()) titleEl.value = res.title || 'Imported Deck';
      if (res && res.langId) langEl.value = res.langId;
      if (res && res.cards && res.cards.length) {
        prevEl.textContent = 'Ready: ' + res.cards.length + ' cards detected.';
        saveEl.disabled = false;
      } else {
        saveEl.disabled = true;
      }
    }

    els.sheetRoot.querySelector('#imp-back').addEventListener('click', function () { openStageSheet('decks'); });

    pasteEl.addEventListener('input', function () {
      const txt = pasteEl.value.trim();
      if (!txt) { saveEl.disabled = true; prevEl.textContent = 'Choose a file or paste cards above.'; return; }
      try {
        let res;
        if (txt.charAt(0) === '{' || txt.charAt(0) === '[') {
          res = D.importJson(txt, 'Pasted Deck');
        } else if (D.parseQuickPaste && /\s[-–—:=|]\s/.test(txt)) {
          res = D.parseQuickPaste(txt, titleEl.value.trim() || 'Quick Paste Deck', langEl.value);
        } else {
          try {
            res = D.parseCsvOrTsv(txt, 'Pasted Deck');
          } catch (_) {
            res = D.parseQuickPaste ? D.parseQuickPaste(txt, titleEl.value.trim() || 'Quick Paste Deck', langEl.value) : null;
          }
        }
        syncPreview(res);
      } catch (err) {
        prevEl.textContent = err.message || 'Could not parse pasted text';
        saveEl.disabled = true;
      }
    });

    fileEl.addEventListener('change', async function () {
      const f = fileEl.files && fileEl.files[0];
      if (!f) return;
      prevEl.textContent = 'Reading ' + f.name + '…';
      try {
        const nameNoExt = f.name.replace(/\.[^.]+$/, '');
        if (/\.apkg$/i.test(f.name)) {
          const buf = new Uint8Array(await f.arrayBuffer());
          const res = await D.importApkgBytes(buf, f.name);
          syncPreview(res);
        } else {
          const txt = await f.text();
          const res = /\.json$/i.test(f.name) ? D.importJson(txt, nameNoExt) : D.parseCsvOrTsv(txt, nameNoExt);
          syncPreview(res);
        }
      } catch (err) {
        prevEl.textContent = 'Import error: ' + (err && err.message ? err.message : 'Invalid file');
        saveEl.disabled = true;
      }
    });

    saveEl.addEventListener('click', function () {
      if (!parsedDeck || !parsedDeck.cards.length) return;
      const created = D.createDeck(state, {
        title: titleEl.value.trim() || parsedDeck.title,
        kind: 'language',
        langId: langEl.value,
        cards: parsedDeck.cards
      });
      state.activeDeckId = created.id;
      drillSoonMode = false;
      ankiIdx = 0;
      ankiRevealed = false;
      F.saveState(state);
      closeSheet();
      showToast('Imported ' + created.cards.length + ' cards');
      refreshCurrentMode();
    });
  }

  function openDeckEditorSheet(deckId, presetLangId) {
    let deck = deckId ? D.getDeck(state, deckId) : null;
    const isNew = !deck;
    const fallbackLang = presetLangId || (sheetSelectedLangId !== 'ko' ? sheetSelectedLangId : 'es');
    const draft = deck
      ? JSON.parse(JSON.stringify(deck))
      : {
          id: '',
          title: presetLangId && L && L.getLanguage(presetLangId)
            ? (L.getLanguage(presetLangId).english + ' Deck')
            : '',
          kind: 'language',
          langId: fallbackLang,
          cards: []
        };

    const langOptsHtml = (L ? L.LANGUAGES : []).map(function (l) {
      return '<option value="' + escapeHtml(l.id) + '" ' + (draft.langId === l.id ? 'selected' : '') + '>' + escapeHtml(L.formatLanguageLabel(l)) + '</option>';
    }).join('');

    function renderEditor() {
      const cardsHtml = draft.cards.map(function (c, i) {
        return (
          '<div class="deck-card-mini">' +
            '<div class="deck-card-mini-text"><strong>' + escapeHtml(c.front) + '</strong><span>' + escapeHtml(c.back) + (c.hint ? ' · ' + escapeHtml(c.hint) : '') + '</span></div>' +
            '<button type="button" class="btn-secondary" style="padding:4px 9px;font-size:11px" data-del-card="' + i + '">✕</button>' +
          '</div>'
        );
      }).join('');

      openSheet(
        '<div class="modal-head">' +
          '<h3 class="modal-title">' + (isNew ? 'New Deck' : 'Edit Deck') + '</h3>' +
          '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="ed-back">Back</button>' +
        '</div>' +
        '<div class="deck-form">' +
          '<input type="text" id="ed-title" class="deck-input" placeholder="Deck title (e.g. Spanish Cafe or JLPT N4)" value="' + escapeHtml(draft.title) + '" />' +
          '<select id="ed-lang" class="deck-select">' + langOptsHtml + '</select>' +
          '<div class="deck-add-box">' +
            '<input type="text" id="ed-front" class="deck-input" placeholder="Front (word, phrase, or {{c1::cloze}})" />' +
            '<div class="deck-row-inline">' +
              '<input type="text" id="ed-back-txt" class="deck-input" placeholder="Back (meaning)" />' +
              '<input type="text" id="ed-hint" class="deck-input" placeholder="Reading / hint (opt)" />' +
            '</div>' +
            '<button type="button" class="btn-secondary" id="ed-add-card" style="padding:8px 12px;font-size:12.5px">+ Add Card (' + draft.cards.length + ')</button>' +
          '</div>' +
          '<div class="deck-cards-list">' + (cardsHtml || '<div class="modal-sub">Add at least 1 card to study.</div>') + '</div>' +
        '</div>' +
        '<div class="cta-row">' +
          (!isNew ? '<button type="button" class="btn-secondary" id="ed-delete-deck" style="color:var(--again)">Delete</button>' : '') +
          '<button type="button" class="btn-primary" id="ed-save-study">Save &amp; Study</button>' +
        '</div>'
      );

      const titleEl = els.sheetRoot.querySelector('#ed-title');
      const langEl = els.sheetRoot.querySelector('#ed-lang');

      els.sheetRoot.querySelector('#ed-back').addEventListener('click', function () { openStageSheet('decks'); });
      langEl.addEventListener('change', function () { draft.langId = langEl.value; });
      titleEl.addEventListener('input', function () { draft.title = titleEl.value; });

      els.sheetRoot.querySelector('#ed-add-card').addEventListener('click', function () {
        const f = els.sheetRoot.querySelector('#ed-front').value.trim();
        const b = els.sheetRoot.querySelector('#ed-back-txt').value.trim();
        const h = els.sheetRoot.querySelector('#ed-hint').value.trim();
        if (!f || !b) { showToast('Enter both Front and Back'); return; }
        draft.title = titleEl.value;
        draft.kind = 'language';
        draft.langId = langEl.value;
        draft.cards.push({ front: f, back: b, hint: h, example: '', notes: '', tags: [] });
        renderEditor();
      });

      els.sheetRoot.querySelectorAll('[data-del-card]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          draft.cards.splice(Number(btn.getAttribute('data-del-card')), 1);
          renderEditor();
        });
      });

      const delDeckBtn = els.sheetRoot.querySelector('#ed-delete-deck');
      if (delDeckBtn) {
        delDeckBtn.addEventListener('click', function () {
          D.deleteDeck(state, deck.id);
          F.saveState(state);
          openStageSheet('decks');
          refreshCurrentMode();
        });
      }

      els.sheetRoot.querySelector('#ed-save-study').addEventListener('click', function () {
        draft.title = titleEl.value.trim() || 'Custom Deck';
        draft.kind = 'language';
        draft.langId = langEl.value;
        // Include pending typed card if user didn't tap "+ Add Card" yet
        const pf = els.sheetRoot.querySelector('#ed-front').value.trim();
        const pb = els.sheetRoot.querySelector('#ed-back-txt').value.trim();
        const ph = els.sheetRoot.querySelector('#ed-hint').value.trim();
        if (pf && pb) draft.cards.push({ front: pf, back: pb, hint: ph, example: '', notes: '', tags: [] });

        if (!draft.cards.length) { showToast('Add at least 1 card first'); return; }

        let targetId = deck ? deck.id : '';
        if (deck) {
          D.updateDeck(state, deck.id, { title: draft.title, kind: draft.kind, langId: draft.langId });
          deck.cards = [];
          draft.cards.forEach(function (c) { D.addCard(state, deck.id, c); });
        } else {
          const created = D.createDeck(state, draft);
          targetId = created.id;
        }
        state.activeDeckId = targetId;
        drillSoonMode = false;
        ankiIdx = 0;
        ankiRevealed = false;
        F.saveState(state);
        closeSheet();
        refreshCurrentMode();
      });
    }

    renderEditor();
  }

  function saveSearchQuery(q) {
    const clean = String(q || '').trim();
    if (!clean) return;
    state.searchHistory = (state.searchHistory || []).filter(function (x) {
      return x.toLowerCase() !== clean.toLowerCase();
    });
    state.searchHistory.unshift(clean);
    if (state.searchHistory.length > 10) state.searchHistory.length = 10;
    F.saveState(state);
  }

  function getDiscoveredCards() {
    const seenMap = state.seenCards || {};
    const recMap = state.cards || {};
    const list = [];
    C.CARDS.forEach(function (card) {
      const rec = recMap[card.id];
      if (seenMap[card.id] || (rec && (rec.reps || 0) > 0)) {
        list.push(card);
      }
    });
    (D ? D.getDecks(state) : []).forEach(function (dk) {
      D.getPlayableCardsForDeck(dk).forEach(function (card) {
        const rec = recMap[card.id];
        if (seenMap[card.id] || (rec && (rec.reps || 0) > 0)) {
          list.push(card);
        }
      });
    });
    return list;
  }

  function openStageSheet(sectionOrTier, subTab) {
    const knownTiers = { complete_beginner: 1, beginner: 1, medium: 1, advanced: 1, math: 1 };
    let section = 'languages';
    let tierId = subTab || '';
    if (sectionOrTier === 'decks' || sectionOrTier === 'languages' || sectionOrTier === 'library') {
      section = sectionOrTier;
    } else if (knownTiers[sectionOrTier]) {
      section = 'languages';
      sheetSelectedLangId = sectionOrTier === 'math' ? 'math' : 'ko';
      tierId = sectionOrTier;
    } else if (!sectionOrTier && getActiveCustomDeck()) {
      section = 'decks';
    } else if (!sectionOrTier) {
      section = 'languages';
      const curSt = C.getStage(state.stageId);
      sheetSelectedLangId = (curSt && curSt.tier === 'math') ? 'math' : 'ko';
    }

    const sectionTabs = [
      { id: 'languages', label: 'Study' },
      { id: 'decks', label: 'My Decks' },
      { id: 'library', label: 'Library' }
    ];
    const sectionTabsHtml = '<div class="section-switch" style="grid-template-columns:repeat(3,1fr)">' + sectionTabs.map(function (st) {
      return '<button type="button" class="theme-tab ' + (section === st.id ? 'active' : '') + '" data-sheet-sec="' + st.id + '">' + st.label + '</button>';
    }).join('') + '</div>';

    let bodyHtml = '';
    if (section === 'languages') {
      const isMathSubject = sheetSelectedLangId === 'math';
      const subjectSwitchHtml =
        '<div class="section-switch" style="grid-template-columns:repeat(2,1fr);margin-bottom:10px">' +
          '<button type="button" class="theme-tab ' + (!isMathSubject ? 'active' : '') + '" data-pick-lang="ko">Korean · 한국어</button>' +
          '<button type="button" class="theme-tab ' + (isMathSubject ? 'active' : '') + '" data-pick-lang="math">Math · ∑</button>' +
        '</div>';

      if (isMathSubject) {
        const mathRowsHtml = C.STAGES.filter(function (s) { return s.tier === 'math'; }).map(function (s) {
          const count = C.getCardsForStage(s.id).length;
          const cp = F.getStageCheckpoint(state, s.id);
          const isCur = !drillSoonMode && !state.activeDeckId && s.id === state.stageId;
          return (
            '<button type="button" class="stage-row ' + (isCur ? 'active' : '') + '" data-pick-stage="' + s.id + '">' +
              '<div class="stage-row-main">' +
                '<strong>' + s.title + '</strong>' +
                '<span>' + count + ' cards · Checkpoint ' + cp.level + '/4</span>' +
              '</div>' +
              '<span class="stage-row-check">' + (isCur ? '✓' : '') + '</span>' +
            '</button>'
          );
        }).join('');
        bodyHtml =
          subjectSwitchHtml +
          '<div class="stage-list">' + mathRowsHtml + '</div>' +
          '<div class="modal-sub" style="padding:4px 2px 0">Tap any card for step-by-step math tips &amp; decimal/inequality rules.</div>';
      } else {
        const curStageObj = C.getStage(state.stageId);
        const activeTier = (tierId && tierId !== 'math') ? tierId : ((curStageObj && curStageObj.tier !== 'math') ? curStageObj.tier : 'complete_beginner');
        const tierTabs = [
          { id: 'complete_beginner', label: 'Hangul' },
          { id: 'beginner', label: 'Basics' },
          { id: 'medium', label: 'Medium' },
          { id: 'advanced', label: 'Advanced' }
        ];
        const tabsHtml = tierTabs.map(function (t) {
          return '<button type="button" class="theme-tab ' + (activeTier === t.id ? 'active' : '') + '" data-stage-tier="' + t.id + '">' + t.label + '</button>';
        }).join('');
        const rowsHtml = C.STAGES.filter(function (s) { return s.tier === activeTier; }).map(function (s) {
          const count = C.getCardsForStage(s.id).length;
          const cp = F.getStageCheckpoint(state, s.id);
          const isCur = !drillSoonMode && !state.activeDeckId && s.id === state.stageId;
          return (
            '<button type="button" class="stage-row ' + (isCur ? 'active' : '') + '" data-pick-stage="' + s.id + '">' +
              '<div class="stage-row-main">' +
                '<strong>' + s.title + '</strong>' +
                '<span>' + count + ' cards · Checkpoint ' + cp.level + '/4</span>' +
              '</div>' +
              '<span class="stage-row-check">' + (isCur ? '✓' : '') + '</span>' +
            '</button>'
          );
        }).join('');

        const koDrillStrip =
          '<div class="ko-drill-strip">' +
            '<span class="ko-drill-label">Level Drills</span>' +
            '<div class="ko-drill-pills">' +
              (L.LEVEL_META || []).map(function (m) {
                return '<button type="button" class="btn-secondary" style="padding:5px 10px;font-size:11.5px" data-try-lang="ko" data-try-lvl="' + m.id + '">' + m.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>';

        bodyHtml =
          subjectSwitchHtml +
          '<div class="theme-tabs">' + tabsHtml + '</div>' +
          '<div class="stage-list">' + rowsHtml + '</div>' +
          koDrillStrip +
          '<button type="button" class="btn-secondary" id="retake-quiz-btn">Find my level</button>';
      }
    } else if (section === 'decks') {
      const decks = (D ? D.getDecks(state) : []).filter(function (d) {
        return d.kind === 'language';
      });
      const deckRowsHtml = decks.map(function (d) {
        const lang = (d.langId && L) ? L.getLanguage(d.langId) : null;
        const sub = (lang ? L.formatLanguageLabel(lang) : 'Language Deck') + ' · ' + d.cards.length + ' cards';
        const isActive = !drillSoonMode && state.activeDeckId === d.id;
        return (
          '<div class="deck-row ' + (isActive ? 'active' : '') + '">' +
            '<button type="button" class="deck-row-main" data-study-deck="' + escapeHtml(d.id) + '">' +
              '<strong>' + escapeHtml(d.title) + (isActive ? ' ✓' : '') + '</strong>' +
              '<span>' + escapeHtml(sub) + '</span>' +
            '</button>' +
            '<div class="deck-row-btns">' +
              '<button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11.5px" data-edit-deck="' + escapeHtml(d.id) + '">Edit</button>' +
              '<button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11.5px" data-export-deck="' + escapeHtml(d.id) + '">Export</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      bodyHtml =
        '<div class="deck-actions-row">' +
          '<button type="button" class="btn-primary" id="new-deck-btn" style="padding:9px 12px;font-size:13px">+ New Deck</button>' +
          '<button type="button" class="btn-secondary" id="import-deck-btn" style="padding:9px 12px;font-size:13px">Import / Paste</button>' +
        '</div>' +
        '<div class="stage-list">' +
          (deckRowsHtml ||
            '<div class="modal-sub" style="padding:6px 2px">Create a custom deck for Korean or Math, paste pairs, or import an Anki <code>.apkg</code> / CSV file.</div>' +
            '<button type="button" class="btn-secondary" id="sample-deck-btn">Try Math Formulas Starter (5 cards)</button>'
          ) +
        '</div>';
    } else {
      const discovered = getDiscoveredCards();
      const koDiscoveredCount = discovered.filter(function (c) { return !c.isCustom; }).length;
      const lockedKoCount = Math.max(0, C.CARDS.length - koDiscoveredCount);
      const qLower = libQuery.trim().toLowerCase();

      const historyChips = (state.searchHistory || []).map(function (hq) {
        return '<button type="button" class="lib-history-chip" data-history-q="' + escapeHtml(hq) + '">' + escapeHtml(hq) + '</button>';
      }).join('');
      const historyHtml = (state.searchHistory && state.searchHistory.length)
        ? '<div class="lib-history-row">' +
            '<span style="font-size:10.5px;color:var(--muted)">Recent:</span>' +
            historyChips +
            '<button type="button" class="lib-history-chip" id="clear-search-history" style="opacity:0.75">Clear</button>' +
          '</div>'
        : '';

      const libSubTabsHtml =
        '<div class="lib-subtabs">' +
          '<button type="button" class="theme-tab ' + (libSubTab === 'vocab' ? 'active' : '') + '" data-lib-sub="vocab">Vocab (' + discovered.length + ')</button>' +
          '<button type="button" class="theme-tab ' + (libSubTab === 'chart' ? 'active' : '') + '" data-lib-sub="chart">Hangul Chart</button>' +
        '</div>';

      let libContentHtml = '';
      if (libSubTab === 'vocab') {
        const filtered = discovered.filter(function (c) {
          const rec = state.cards[c.id] || {};
          const isMast = (rec.interval || 0) >= 7;
          const isFlag = Boolean(rec.tricky || (state.reviewSoon && state.reviewSoon[c.id]));
          if (libFilter === 'mastered' && !isMast) return false;
          if (libFilter === 'learning' && isMast) return false;
          if (libFilter === 'flagged' && !isFlag) return false;
          if (qLower) {
            const hay = [c.ko, c.rom, c.en, c.pron].filter(Boolean).join(' ').toLowerCase();
            if (hay.indexOf(qLower) === -1) return false;
          }
          return true;
        });

        const rowsHtml = filtered.map(function (c) {
          const rec = state.cards[c.id] || {};
          const isMast = (rec.interval || 0) >= 7;
          const isFlag = Boolean(rec.tricky || (state.reviewSoon && state.reviewSoon[c.id]));
          const badgeTxt = isMast ? 'Mastered' : (isFlag ? 'Flagged' : 'Learning');
          return (
            '<div class="lib-row">' +
              '<button type="button" class="lib-row-main" data-lib-notes="' + escapeHtml(c.id) + '">' +
                '<strong>' + escapeHtml(c.ko) + '</strong>' +
                '<span>' + escapeHtml(c.en) + (c.rom ? ' · ' + escapeHtml(c.rom) : '') + '</span>' +
              '</button>' +
              '<span class="lib-badge ' + (isMast ? 'mastered' : '') + '">' + badgeTxt + '</span>' +
              '<button type="button" class="notes-play-btn" style="width:30px;height:30px" data-lib-play="' + escapeHtml(c.id) + '" aria-label="Play">' +
                '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>' +
              '</button>' +
            '</div>'
          );
        }).join('');

        libContentHtml =
          '<div class="lib-filter-row">' +
            '<div class="lib-filter-pills">' +
              ['all', 'mastered', 'learning', 'flagged'].map(function (fk) {
                const lbl = fk.charAt(0).toUpperCase() + fk.slice(1);
                return '<button type="button" class="lib-filter-pill ' + (libFilter === fk ? 'active' : '') + '" data-lib-filter="' + fk + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
            '<span style="font-size:11px;color:var(--muted)">' + koDiscoveredCount + '/' + C.CARDS.length + ' Korean</span>' +
          '</div>' +
          '<div class="lib-list" id="lib-vocab-list">' +
            (rowsHtml || '<div class="modal-sub" style="padding:8px 2px">' + (qLower ? 'No discovered cards match "' + escapeHtml(libQuery) + '".' : 'Scroll cards in the feed to grow your vocabulary library!') + '</div>') +
          '</div>' +
          (lockedKoCount > 0 ? '<div class="modal-sub" style="font-size:11px">' + lockedKoCount + ' more Korean words unlock as you scroll.</div>' : '');
      } else {
        const chart = C.HANGUL_CHART || { basicConsonants: [], tenseConsonants: [], basicVowels: [], compoundVowels: [] };
        const combined = C.hangulCompose(chartPickC, chartPickV, '');
        const cInfo = C.getJamoInfo ? C.getJamoInfo(chartPickC) : null;
        const vInfo = C.getJamoInfo ? C.getJamoInfo(chartPickV) : null;
        const filterTile = function (item) {
          if (!qLower) return true;
          return (item.ch + ' ' + item.rom + ' ' + (item.name || '') + ' ' + (item.tip || '')).toLowerCase().indexOf(qLower) !== -1;
        };
        const renderGrid = function (items, kind) {
          return '<div class="hangul-grid">' + items.filter(filterTile).map(function (it) {
            const isSel = (kind === 'c' && chartPickC === it.ch) || (kind === 'v' && chartPickV === it.ch);
            return '<button type="button" class="hangul-tile ' + (isSel ? 'active' : '') + '" data-chart-ch="' + it.ch + '" data-chart-kind="' + kind + '" data-chart-cid="' + escapeHtml(it.cardId || '') + '" data-chart-speak="' + escapeHtml(it.speak || '') + '">' +
              '<strong>' + it.ch + '</strong>' +
              '<span>' + escapeHtml(it.rom) + '</span>' +
            '</button>';
          }).join('') + '</div>';
        };
        const readoutTxt = (cInfo ? (chartPickC + ' ' + cInfo.name + ' (' + cInfo.koName + ')') : chartPickC) +
          ' + ' +
          (vInfo ? (chartPickV + ' ' + vInfo.rom) : chartPickV) +
          ' → ' + combined;

        libContentHtml =
          '<div class="hangul-combiner">' +
            '<div>' +
              '<div style="font-size:18px;font-weight:800">' + chartPickC + ' + ' + chartPickV + ' → <span style="color:var(--accent)">' + combined + '</span></div>' +
              '<div class="hangul-readout" id="hangul-readout">' + escapeHtml(readoutTxt) + '</div>' +
            '</div>' +
            '<button type="button" class="notes-play-btn" id="chart-play-combo" aria-label="Play syllable">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="hangul-chart-wrap">' +
            '<div class="notes-label">Basic Consonants (14)</div>' +
            renderGrid(chart.basicConsonants, 'c') +
            '<div class="notes-label">Tense Consonants (5)</div>' +
            renderGrid(chart.tenseConsonants, 'c') +
            '<div class="notes-label">Basic Vowels (10)</div>' +
            renderGrid(chart.basicVowels, 'v') +
            '<div class="notes-label">Compound Vowels (5)</div>' +
            renderGrid(chart.compoundVowels, 'v') +
          '</div>';
      }

      bodyHtml =
        '<div class="lib-search-row">' +
          '<input type="search" id="lib-search-input" class="lib-search-input" placeholder="Search vocab or Hangul…" value="' + escapeHtml(libQuery) + '" />' +
        '</div>' +
        historyHtml +
        libSubTabsHtml +
        libContentHtml;
    }

    const sheetTitle = section === 'languages' ? 'Study' : (section === 'decks' ? 'My Decks' : 'Library');
    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">' + sheetTitle + '</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
      '</div>' +
      sectionTabsHtml +
      bodyHtml
    );

    els.sheetRoot.querySelector('#sheet-close').addEventListener('click', function () {
      sheetLangPickerOpen = false;
      closeSheet();
    });
    els.sheetRoot.querySelectorAll('[data-sheet-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sheetLangPickerOpen = false;
        openStageSheet(btn.getAttribute('data-sheet-sec'));
      });
    });

    if (section === 'languages') {
      const togglePickerBtn = els.sheetRoot.querySelector('#toggle-lang-picker');
      if (togglePickerBtn) {
        togglePickerBtn.addEventListener('click', function () {
          sheetLangPickerOpen = !sheetLangPickerOpen;
          openStageSheet('languages');
        });
      }
      els.sheetRoot.querySelectorAll('[data-pick-lang]').forEach(function (b) {
        b.addEventListener('click', function () {
          sheetSelectedLangId = b.getAttribute('data-pick-lang');
          sheetLangPickerOpen = false;
          openStageSheet('languages');
        });
      });
      els.sheetRoot.querySelectorAll('[data-sel-lvl]').forEach(function (b) {
        b.addEventListener('click', function () {
          sheetSelectedLevel = b.getAttribute('data-sel-lvl');
          openStageSheet('languages');
        });
      });
      els.sheetRoot.querySelectorAll('[data-stage-tier]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openStageSheet('languages', btn.getAttribute('data-stage-tier'));
        });
      });
      const retakeBtn = els.sheetRoot.querySelector('#retake-quiz-btn');
      if (retakeBtn) {
        retakeBtn.addEventListener('click', function () {
          closeSheet();
          launchOnboarding();
        });
      }
      els.sheetRoot.querySelectorAll('[data-pick-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          drillSoonMode = false;
          state.activeDeckId = '';
          const sid = btn.getAttribute('data-pick-stage');
          const st = C.getStage(sid);
          state.stageId = sid;
          state.tier = st.tier;
          ankiIdx = 0;
          ankiRevealed = false;
          F.saveState(state);
          closeSheet();
          refreshCurrentMode();
        });
      });
      els.sheetRoot.querySelectorAll('[data-try-lang]').forEach(function (b) {
        b.addEventListener('click', function () {
          openLanguageDrillDemo(b.getAttribute('data-try-lang'), b.getAttribute('data-try-lvl') || 'beginner');
        });
      });
      els.sheetRoot.querySelectorAll('[data-new-lang-deck]').forEach(function (b) {
        b.addEventListener('click', function () { openDeckEditorSheet('', b.getAttribute('data-new-lang-deck')); });
      });
      els.sheetRoot.querySelectorAll('[data-load-starter]').forEach(function (b) {
        b.addEventListener('click', function () {
          const lid = b.getAttribute('data-load-starter');
          const tmpl = D && D.getStarterDeck ? D.getStarterDeck(lid) : null;
          if (!tmpl) return;
          const existing = D.getDecks(state).find(function (dk) { return dk.title === tmpl.title && dk.langId === lid; });
          const target = existing || D.createDeck(state, tmpl);
          state.activeDeckId = target.id;
          drillSoonMode = false;
          ankiIdx = 0;
          ankiRevealed = false;
          F.saveState(state);
          closeSheet();
          showToast('Loaded ' + target.title + ' (' + target.cards.length + ')');
          refreshCurrentMode();
        });
      });
      const langImpBtn = els.sheetRoot.querySelector('#lang-import-btn');
      if (langImpBtn) {
        langImpBtn.addEventListener('click', function () { openImportDeckSheet(sheetSelectedLangId); });
      }
      els.sheetRoot.querySelectorAll('[data-study-deck]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.activeDeckId = b.getAttribute('data-study-deck');
          drillSoonMode = false;
          ankiIdx = 0;
          ankiRevealed = false;
          F.saveState(state);
          closeSheet();
          refreshCurrentMode();
        });
      });
      els.sheetRoot.querySelectorAll('[data-edit-deck]').forEach(function (b) {
        b.addEventListener('click', function () { openDeckEditorSheet(b.getAttribute('data-edit-deck')); });
      });
    } else if (section === 'decks') {
      els.sheetRoot.querySelector('#new-deck-btn').addEventListener('click', function () { openDeckEditorSheet(''); });
      els.sheetRoot.querySelector('#import-deck-btn').addEventListener('click', function () { openImportDeckSheet(''); });
      const sampleBtn = els.sheetRoot.querySelector('#sample-deck-btn');
      if (sampleBtn) {
        sampleBtn.addEventListener('click', function () {
          const created = D.createDeck(state, D.SAMPLE_LANGUAGE_DECK);
          state.activeDeckId = created.id;
          drillSoonMode = false;
          ankiIdx = 0;
          ankiRevealed = false;
          F.saveState(state);
          closeSheet();
          showToast('Added ' + created.title);
          refreshCurrentMode();
        });
      }
      els.sheetRoot.querySelectorAll('[data-study-deck]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.activeDeckId = b.getAttribute('data-study-deck');
          drillSoonMode = false;
          ankiIdx = 0;
          ankiRevealed = false;
          F.saveState(state);
          closeSheet();
          refreshCurrentMode();
        });
      });
      els.sheetRoot.querySelectorAll('[data-edit-deck]').forEach(function (b) {
        b.addEventListener('click', function () { openDeckEditorSheet(b.getAttribute('data-edit-deck')); });
      });
      els.sheetRoot.querySelectorAll('[data-export-deck]').forEach(function (b) {
        b.addEventListener('click', function () { openExportDeckSheet(b.getAttribute('data-export-deck')); });
      });
    } else {
      const searchEl = els.sheetRoot.querySelector('#lib-search-input');
      if (searchEl) {
        searchEl.addEventListener('input', function () {
          libQuery = searchEl.value;
          openStageSheet('library');
          const nextSearch = els.sheetRoot.querySelector('#lib-search-input');
          if (nextSearch) {
            nextSearch.focus();
            nextSearch.setSelectionRange(libQuery.length, libQuery.length);
          }
        });
        searchEl.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' && searchEl.value.trim()) {
            saveSearchQuery(searchEl.value);
            openStageSheet('library');
          }
        });
      }
      els.sheetRoot.querySelectorAll('[data-history-q]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          libQuery = btn.getAttribute('data-history-q') || '';
          saveSearchQuery(libQuery);
          openStageSheet('library');
        });
      });
      const clearHistBtn = els.sheetRoot.querySelector('#clear-search-history');
      if (clearHistBtn) {
        clearHistBtn.addEventListener('click', function () {
          state.searchHistory = [];
          F.saveState(state);
          openStageSheet('library');
        });
      }
      els.sheetRoot.querySelectorAll('[data-lib-sub]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          libSubTab = btn.getAttribute('data-lib-sub');
          libQuery = '';
          openStageSheet('library');
        });
      });
      els.sheetRoot.querySelectorAll('[data-lib-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          libFilter = btn.getAttribute('data-lib-filter');
          openStageSheet('library');
        });
      });
      els.sheetRoot.querySelectorAll('[data-lib-play]').forEach(function (btn) {
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const cid = btn.getAttribute('data-lib-play');
          const card = C.getCardById(cid) || (D ? D.findCustomCardById(state, cid) : null);
          if (card) playCardAudio(card, 1);
        });
      });
      els.sheetRoot.querySelectorAll('[data-lib-notes]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (libQuery.trim()) saveSearchQuery(libQuery);
          const cid = btn.getAttribute('data-lib-notes');
          const card = C.getCardById(cid) || (D ? D.findCustomCardById(state, cid) : null);
          if (card) openBreakdownSheet(card);
        });
      });
      const comboBtn = els.sheetRoot.querySelector('#chart-play-combo');
      if (comboBtn) {
        comboBtn.addEventListener('click', function () {
          const syll = C.hangulCompose(chartPickC, chartPickV, '');
          F.speakKo(syll, 1);
        });
      }
      els.sheetRoot.querySelectorAll('[data-chart-ch]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const ch = btn.getAttribute('data-chart-ch');
          const kind = btn.getAttribute('data-chart-kind');
          const cid = btn.getAttribute('data-chart-cid');
          const spk = btn.getAttribute('data-chart-speak');
          if (kind === 'c') chartPickC = ch;
          else chartPickV = ch;
          if (cid) F.speakKo(ch, 1, cid);
          else if (spk) F.speakKo(spk, 1);
          else F.speakKo(C.hangulCompose(chartPickC, chartPickV, ''), 1);
          openStageSheet('library');
        });
      });
    }
  }

  function openStatsSheet(activeTab) {
    const tab = activeTab === 'details' ? 'details' : 'overview';
    const st = F.computeStats(state, C.CARDS, C.STAGES);
    const maxDay = Math.max(5, Math.max.apply(null, st.last7Days.map(function (d) { return d.count; })));

    const weekBarsHtml = st.last7Days.map(function (d) {
      const hPct = d.count > 0 ? Math.max(12, Math.round((d.count / maxDay) * 100)) : 0;
      return (
        '<div class="week-bar-col">' +
          '<div class="week-bar-wrap">' +
            (hPct > 0 ? '<div class="week-bar-fill" style="height:' + hPct + '%"></div>' : '') +
          '</div>' +
          '<span class="week-bar-lbl">' + d.label + '</span>' +
        '</div>'
      );
    }).join('');

    const totalM = Math.max(1, st.mastery.totalCards);
    const mPct = Math.round((st.mastery.mastered / totalM) * 100);
    const rPct = Math.round((st.mastery.reviewing / totalM) * 100);
    const lPct = Math.round((st.mastery.learning / totalM) * 100);
    const sPct = Math.round((st.mastery.reviewSoonCount / totalM) * 100);

    const curStage = C.getStage(state.stageId);
    const curCp = F.getStageCheckpoint(state, state.stageId);
    const curCpInfo = F.CHECKPOINTS[curCp.level - 1];
    const reqSteps = curCpInfo.cardsToAdvance || 6;
    const cpPct = Math.min(100, Math.round((((curCp.level - 1) + (curCp.level < 4 ? curCp.stepCount / reqSteps : 0)) / 3) * 100));
    const cpDotsHtml = F.CHECKPOINTS.map(function (cpItem) {
      const cls = cpItem.level < curCp.level ? 'done' : (cpItem.level === curCp.level ? 'active' : '');
      const shortNames = ['Guided', 'Hints', 'Hangul', 'Solo'];
      return (
        '<button type="button" class="cp-dot-btn ' + cls + '" data-pick-cp="' + cpItem.level + '" aria-label="Set checkpoint ' + cpItem.level + ' ' + cpItem.name + '">' +
          '<span class="cp-dot"></span>' +
          '<span class="cp-dot-lbl">' + shortNames[cpItem.level - 1] + '</span>' +
        '</button>'
      );
    }).join('');

    const statsTabsHtml =
      '<div class="theme-tabs">' +
        '<button type="button" class="theme-tab ' + (tab === 'overview' ? 'active' : '') + '" data-stats-tab="overview">Overview</button>' +
        '<button type="button" class="theme-tab ' + (tab === 'details' ? 'active' : '') + '" data-stats-tab="details">Activity &amp; Backup</button>' +
      '</div>';

    const forecast = F.computeMemoryForecast ? F.computeMemoryForecast(state, C.CARDS, Date.now()) : { dueNow: 0, dueTomorrow: 0, mastered: st.mastery.mastered };

    const overviewHtml =
      '<div class="stats-grid">' +
        '<div class="stat-box"><strong>' + st.todayCount + '/' + st.dailyGoal + '</strong><span>Today</span><div class="goal-track"><div class="goal-fill" style="width:' + st.goalPct + '%"></div></div></div>' +
        '<div class="stat-box"><strong>' + st.dayStreak + 'd</strong><span>Streak</span></div>' +
        '<div class="stat-box"><strong>' + (st.retentionPct !== null ? st.retentionPct + '%' : st.totalReviewed) + '</strong><span>' + (st.retentionPct !== null ? 'Recall' : 'Seen') + '</span></div>' +
      '</div>' +
      '<div class="stats-section">' +
        '<div class="stats-card-title"><span>' + curStage.title + ' · Checkpoint ' + curCp.level + '/4</span><span>' + curCpInfo.name + '</span></div>' +
        '<div class="cp-bar-wrap">' +
          '<div class="cp-bar-track"><div class="cp-bar-fill" style="width:' + cpPct + '%"></div></div>' +
          '<div class="cp-dots">' + cpDotsHtml + '</div>' +
        '</div>' +
        '<p class="modal-sub">Tap any dot to adjust</p>' +
      '</div>' +
      '<div class="stats-section">' +
        '<div class="stats-card-title"><span>Memory</span><span>' + st.mastery.totalCards + ' cards</span></div>' +
        '<div class="mastery-bar">' +
          '<div class="mastery-seg mastered" style="width:' + mPct + '%"></div>' +
          '<div class="mastery-seg reviewing" style="width:' + rPct + '%"></div>' +
          '<div class="mastery-seg learning" style="width:' + lPct + '%"></div>' +
          '<div class="mastery-seg soon" style="width:' + sPct + '%"></div>' +
        '</div>' +
        '<div class="mastery-legend">' +
          '<span class="legend-item"><i class="legend-dot mastered"></i>Mastered: ' + st.mastery.mastered + '</span>' +
          '<span class="legend-item"><i class="legend-dot reviewing"></i>Reviewing: ' + st.mastery.reviewing + '</span>' +
          '<span class="legend-item"><i class="legend-dot learning"></i>Learning: ' + st.mastery.learning + '</span>' +
          '<span class="legend-item"><i class="legend-dot soon"></i>Soon: ' + st.mastery.reviewSoonCount + '</span>' +
        '</div>' +
        '<div class="forecast-strip">' +
          '<div class="forecast-item"><strong>' + forecast.dueNow + '</strong><span>Due now</span></div>' +
          '<div class="forecast-item"><strong>' + forecast.dueTomorrow + '</strong><span>Tomorrow</span></div>' +
          '<div class="forecast-item"><strong>' + forecast.mastered + '</strong><span>Mastered</span></div>' +
        '</div>' +
        (st.mastery.reviewSoonCount > 0
          ? '<button type="button" class="btn-primary" style="padding:8px 12px;font-size:12px" id="drill-soon-btn">Practice Review Soon (' + st.mastery.reviewSoonCount + ')</button>'
          : '') +
      '</div>';

    const attentionChips = st.needsAttention.length > 0
      ? '<div class="stats-section">' +
          '<div class="stats-card-title"><span>Flagged</span></div>' +
          '<div class="attention-chips">' +
            st.needsAttention.slice(0, 6).map(function (a) {
              return '<span class="attention-chip">' + a.ko + ' · ' + a.reason + '</span>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    const recentHtml = (state.recentLog || []).slice(0, 3).map(function (item) {
      return (
        '<div class="recent-row">' +
          '<span><strong>' + item.ko + '</strong> · ' + item.en + '</span>' +
          '<span style="color:var(--muted);font-weight:700;text-transform:uppercase;font-size:10.5px">' + item.rating + '</span>' +
        '</div>'
      );
    }).join('');

    const detailsHtml =
      '<div class="stats-section" style="border-top:0;padding-top:2px">' +
        '<div class="stats-card-title"><span>Last 7 Days</span><span>' + st.totalReviewed + ' total</span></div>' +
        '<div class="week-chart">' + weekBarsHtml + '</div>' +
      '</div>' +
      attentionChips +
      (recentHtml ? '<div class="stats-section"><div class="stats-card-title"><span>Recent</span></div><div class="recent-log">' + recentHtml + '</div></div>' : '') +
      '<div class="stats-section backup-box">' +
        '<div class="stats-card-title"><span>Offline (Airplane Mode)</span></div>' +
        '<p class="modal-sub" id="offline-status-text">Checking offline audio cache…</p>' +
        '<button type="button" class="btn-secondary" id="download-offline-btn">Download all audio for offline</button>' +
      '</div>' +
      '<div class="stats-section backup-box">' +
        '<div class="stats-card-title"><span>Backup</span></div>' +
        '<div class="cta-row">' +
          '<button type="button" class="btn-secondary" id="export-backup-btn">Copy code</button>' +
          '<button type="button" class="btn-secondary" id="import-backup-btn">Restore</button>' +
        '</div>' +
        '<div class="cta-row">' +
          '<button type="button" class="btn-secondary" id="export-file-backup-btn">Save / Share .json</button>' +
          '<button type="button" class="btn-secondary" id="import-file-backup-btn">Load .json</button>' +
          '<input type="file" id="import-file-backup-input" accept=".json,.txt" class="hidden" />' +
        '</div>' +
        '<div id="backup-restore-wrap" class="hidden" style="display:flex;gap:6px">' +
          '<input type="text" id="backup-code-input" class="backup-input" placeholder="Paste SSEUK1:... code" />' +
          '<button type="button" class="btn-primary" style="padding:8px 12px;font-size:12px;white-space:nowrap" id="apply-backup-btn">Apply</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn-secondary" id="reset-stats-btn">Reset Progress</button>';

    openSheet(
      '<div class="modal-head">' +
        '<h3 class="modal-title">Progress</h3>' +
        '<button type="button" class="btn-secondary" style="padding:5px 11px;font-size:12px" id="sheet-close">Done</button>' +
      '</div>' +
      statsTabsHtml +
      (tab === 'overview' ? overviewHtml : detailsHtml)
    );

    els.sheetRoot.querySelector('#sheet-close').addEventListener('click', closeSheet);
    els.sheetRoot.querySelectorAll('[data-stats-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openStatsSheet(btn.getAttribute('data-stats-tab'));
      });
    });

    els.sheetRoot.querySelectorAll('[data-pick-cp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lvl = Number(btn.getAttribute('data-pick-cp'));
        F.setStageCheckpoint(state, state.stageId, lvl);
        F.saveState(state);
        refreshCurrentMode();
        openStatsSheet('overview');
      });
    });

    const drillBtn = els.sheetRoot.querySelector('#drill-soon-btn');
    if (drillBtn) {
      drillBtn.addEventListener('click', function () {
        drillSoonMode = true;
        ankiIdx = 0;
        ankiRevealed = false;
        closeSheet();
        refreshCurrentMode();
      });
    }

    const offlineText = els.sheetRoot.querySelector('#offline-status-text');
    const offlineBtn = els.sheetRoot.querySelector('#download-offline-btn');
    if (offlineText && offlineBtn && F.getOfflineAudioStatus) {
      const renderOfflineState = function (res) {
        if (!res.supported) {
          offlineText.textContent = 'Offline audio caching unavailable in this browser.';
          offlineBtn.disabled = true;
          return;
        }
        if (res.cached >= res.total && res.total > 0) {
          offlineText.textContent = 'Ready for flights · ' + res.cached + '/' + res.total + ' audio clips saved';
          offlineBtn.textContent = 'All ' + res.total + ' clips ready ✓';
        } else {
          offlineText.textContent = res.cached + '/' + res.total + ' audio clips saved (~3 MB)';
          offlineBtn.textContent = 'Download all audio for offline';
        }
      };
      F.getOfflineAudioStatus().then(renderOfflineState);
      offlineBtn.addEventListener('click', function () {
        offlineBtn.disabled = true;
        offlineBtn.textContent = 'Saving offline audio…';
        F.downloadAllOfflineAudio(function (done, total) {
          offlineText.textContent = 'Saving audio ' + done + '/' + total + '…';
        }).then(function (res) {
          offlineBtn.disabled = false;
          renderOfflineState(Object.assign({ supported: true }, res));
          if (res.cached >= res.total) showToast('Ready for offline use');
        });
      });
    }

    const exportBtn = els.sheetRoot.querySelector('#export-backup-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        const code = F.exportBackup(state);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(function () {});
        }
        const wrap = els.sheetRoot.querySelector('#backup-restore-wrap');
        const input = els.sheetRoot.querySelector('#backup-code-input');
        wrap.classList.remove('hidden');
        input.value = code;
        showToast('Backup code ready');
      });
    }

    const importBtn = els.sheetRoot.querySelector('#import-backup-btn');
    if (importBtn) {
      importBtn.addEventListener('click', function () {
        els.sheetRoot.querySelector('#backup-restore-wrap').classList.remove('hidden');
        els.sheetRoot.querySelector('#backup-code-input').focus();
      });
    }

    const applyBtn = els.sheetRoot.querySelector('#apply-backup-btn');
    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        try {
          const code = els.sheetRoot.querySelector('#backup-code-input').value;
          state = F.importBackupPayload ? F.importBackupPayload(code) : F.importBackup(code);
          applyTheme(state.theme);
          closeSheet();
          refreshCurrentMode();
          showToast('Backup restored');
        } catch (_) {
          showToast('Invalid backup code');
        }
      });
    }

    const expFileBtn = els.sheetRoot.querySelector('#export-file-backup-btn');
    if (expFileBtn && F.exportBackupFilePayload) {
      expFileBtn.addEventListener('click', async function () {
        const payload = F.exportBackupFilePayload(state);
        const filename = 'sseuk-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        try {
          if (navigator.share && typeof File !== 'undefined') {
            const file = new File([payload], filename, { type: 'application/json' });
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
              await navigator.share({ title: 'Sseuk Progress Backup', files: [file] });
              showToast('Backup shared');
              return;
            }
          }
        } catch (_) {}
        if (D && D.triggerDownload) {
          D.triggerDownload(payload, filename, 'application/json');
          showToast('Saved ' + filename);
        }
      });
    }

    const impFileBtn = els.sheetRoot.querySelector('#import-file-backup-btn');
    const impFileInput = els.sheetRoot.querySelector('#import-file-backup-input');
    if (impFileBtn && impFileInput) {
      impFileBtn.addEventListener('click', function () { impFileInput.click(); });
      impFileInput.addEventListener('change', async function () {
        const f = impFileInput.files && impFileInput.files[0];
        if (!f) return;
        try {
          const txt = await f.text();
          state = F.importBackupPayload ? F.importBackupPayload(txt) : F.importBackup(txt);
          applyTheme(state.theme);
          closeSheet();
          refreshCurrentMode();
          showToast('Backup restored');
        } catch (_) {
          showToast('Invalid backup file');
        }
      });
    }

    let confirmReset = false;
    const resetBtn = els.sheetRoot.querySelector('#reset-stats-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!confirmReset) {
          confirmReset = true;
          resetBtn.textContent = 'Tap again to confirm Reset';
          return;
        }
        drillSoonMode = false;
        state = F.resetProgress();
        closeSheet();
        launchOnboarding();
      });
    }
  }

  function refreshCurrentMode() {
    if (getActiveStudyLangId() !== lastAppliedThemeLang) {
      applyTheme(state.theme);
    }
    if (state.mode === 'anki') {
      renderAnkiCard();
    } else {
      buildFeedItems();
      renderScrollFeed();
    }
  }

  function launchOnboarding() {
    pauseDwell();
    OB.renderOnboarding(els.modalRoot, state, function (res) {
      state.onboarded = true;
      state.tier = res.tier;
      state.stageId = res.stageId;
      if (res.mode) state.mode = res.mode;
      drillSoonMode = false;
      justOnboarded = true;
      F.saveState(state);
      els.modalRoot.classList.add('hidden');
      els.modalRoot.innerHTML = '';
      resumeDwell();
      refreshCurrentMode();
    });
  }

  function bindEvents() {
    const unlockOnce = function () {
      if (!audioUnlocked) {
        audioUnlocked = true;
        if (F.unlockAudio) F.unlockAudio();
        if (pendingAutoplaySlide !== null) {
          const targetIdx = pendingAutoplaySlide;
          pendingAutoplaySlide = null;
          autoPlaySlide(targetIdx === activeSlideIdx ? activeSlideIdx : targetIdx);
        }
      }
    };
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('keydown', unlockOnce, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pauseDwell();
      else resumeDwell();
    });

    els.tabScroll.addEventListener('click', function () {
      if (state.mode === 'scroll') return;
      state.mode = 'scroll';
      F.saveState(state);
      refreshCurrentMode();
    });

    els.tabAnki.addEventListener('click', function () {
      if (state.mode === 'anki') return;
      cancelAutoAdvance();
      state.mode = 'anki';
      ankiRevealed = false;
      F.saveState(state);
      refreshCurrentMode();
    });

    els.stagePill.addEventListener('click', openStageSheet);
    els.statsBtn.addEventListener('click', openStatsSheet);

    els.muteBtn.addEventListener('click', function () {
      state.muted = !state.muted;
      F.saveState(state);
      updateChrome();
      if (!state.muted && state.mode === 'scroll') {
        autoPlaySlide(activeSlideIdx);
      }
    });

    els.railLike.addEventListener('click', function () {
      toggleTricky(currentCard());
    });

    els.railBreakdown.addEventListener('click', function () {
      openBreakdownSheet();
    });

    let soonTapTimer = null;
    els.railSoon.addEventListener('click', function () {
      if (soonTapTimer) {
        clearTimeout(soonTapTimer);
        soonTapTimer = null;
        state.reviewSoon = {};
        const wasSoonMode = drillSoonMode;
        drillSoonMode = false;
        F.saveState(state);
        F.playChime('tap', state.muted);
        if (wasSoonMode) {
          refreshCurrentMode();
        } else {
          updateChrome();
        }
        showToast('Review queue cleared');
        return;
      }
      soonTapTimer = setTimeout(function () {
        soonTapTimer = null;
        toggleReviewSoon(currentCard());
      }, 260);
    });

    if (els.railDrill) {
      els.railDrill.addEventListener('click', function () {
        const customDeck = getActiveCustomDeck();
        const activeLangId = (customDeck && customDeck.langId) ? customDeck.langId : 'ko';
        let activeLevel = 'beginner';
        if (activeLangId === 'ko') {
          const st = C.getStage(state.stageId);
          const tier = st ? st.tier : state.tier;
          if (tier === 'beginner' || tier === 'medium') activeLevel = 'intermediate';
          else if (tier === 'advanced') activeLevel = 'advanced';
        } else {
          activeLevel = sheetSelectedLevel || 'beginner';
        }
        openLanguageDrillDemo(activeLangId, activeLevel);
      });
    }

    els.captionAudio.addEventListener('click', function () {
      playCardAudio(currentCard(), 0.96);
    });

    els.railTheme.addEventListener('click', function () {
      openThemeSheet();
    });

    els.sheetRoot.addEventListener('click', function (ev) {
      if (ev.target === els.sheetRoot) closeSheet();
    });

    let scrollTimer = null;
    let autoplayTimer = null;
    let saveStateTimer = null;

    function scheduleSaveState() {
      clearTimeout(saveStateTimer);
      saveStateTimer = setTimeout(function () {
        F.saveState(state);
      }, 40);
    }

    function onFeedSettled() {
      clearTimeout(scrollTimer);
      scrollTimer = null;
      if (global.SseukScenes && global.SseukScenes.setScrolling) {
        global.SseukScenes.setScrolling(false);
      }
      const h = els.feed.clientHeight || 1;
      const nextIdx = Math.max(0, Math.min(feedItems.length - 1, Math.round(els.feed.scrollTop / h)));
      if (nextIdx > activeSlideIdx) {
        const dwellMs = getActiveDwellMs();
        F.playChime('tick', state.muted);
        const prevItem = feedItems[activeSlideIdx];
        if (prevItem && prevItem.type === 'card') {
          const cId = prevItem.card.id;
          recentCardIds.push(cId);
          if (recentCardIds.length > 10) recentCardIds.shift();

          const prevRec = state.cards[cId] || {};
          const isSkim = dwellMs < 450 && !prevItem.revealed && slideReplays === 0;
          const struggled = (prevItem.revealed && slideReplays >= 2) || (prevItem.revealed && dwellMs > 4500) || dwellMs > 7000;

          if (!isSkim) {
            if (struggled) {
              comboCount = 0;
              const nextRec = F.gradeCardFSRS6(prevRec, 'hard', Date.now());
              const rescueRem = (nextRec.lapses || 0) >= 4 ? 2 : (prevRec.rescueRemaining || 0);
              state.cards[cId] = Object.assign({}, prevRec, nextRec, { rescueRemaining: rescueRem });
              if (recentMissedIds.indexOf(cId) === -1) recentMissedIds.unshift(cId);
              if (recentMissedIds.length > 6) recentMissedIds.length = 6;
              queueIntraSessionCard(cId, 0);
              logReview(prevItem.card, 'hard');
              if (!getActiveCustomDeck()) {
                const deckPool = getActiveDeckCards();
                setTimeout(function () {
                  insertUpcomingSlide(3, pickListenChallenge(prevItem.card, deckPool));
                  const confPair = C.getConfusionForCard(cId);
                  if (confPair) {
                    state.confusions = state.confusions || {};
                    const curConf = state.confusions[confPair.key] || { misses: 0, hits: 0 };
                    curConf.misses += 1;
                    state.confusions[confPair.key] = curConf;
                    insertUpcomingSlide(4, { type: 'poll', poll: confPair, confusionKey: confPair.key, answered: null });
                    scheduleSaveState();
                  }
                }, 0);
              }
            } else {
              // Passive attentive scroll caps implicit rating at 'good' (never auto-'easy')
              const nextRec = F.gradeCardFSRS6(prevRec, 'good', Date.now());
              comboCount += 1;
              const readStr = (prevRec.readStrength || 0) + 1;
              state.cards[cId] = Object.assign({}, prevRec, nextRec, { readStrength: readStr });
              if (sessionDueIds[cId]) delete sessionDueIds[cId];
              logReview(prevItem.card, 'good');
              F.playChime('combo', state.muted, comboCount);
              if (global.SseukScenes) global.SseukScenes.pulse('good', 0.45);
              maybeInsertDueClearedSlide();

              if (!getActiveCustomDeck()) {
                const wild = C.getWildSignForCards(recentCardIds, usedWildIds, state.stageId);
                if (wild && (comboCount % 4 === 0 || recentCardIds.length >= 3)) {
                  usedWildIds[wild.id] = true;
                  setTimeout(function () {
                    insertUpcomingSlide(2, { type: 'wild', sign: wild, revealed: false });
                  }, 0);
                }
              }
            }
          }
        }
      }
      activeSlideIdx = nextIdx;
      sessionSlidesViewed += 1;
      resetDwell();
      slideReplays = 0;
      const activeItem = feedItems[activeSlideIdx];
      if (activeItem && activeItem.card) {
        state.seenCards = state.seenCards || {};
        if (!state.seenCards[activeItem.card.id]) {
          state.seenCards[activeItem.card.id] = Date.now();
          scheduleSaveState();
        }
      }
      if (activeSlideIdx >= feedItems.length - 5) {
        setTimeout(function () { appendMoreFypSlides(6); }, 0);
      }
      autoplayTimer = setTimeout(function () {
        autoPlaySlide(activeSlideIdx);
      }, 45);
      updateChrome();
    }

    const settleDelay = ('onscrollend' in window) ? 220 : 125;
    els.feed.addEventListener('scroll', function () {
      if (global.SseukScenes && global.SseukScenes.setScrolling) {
        global.SseukScenes.setScrolling(true);
      }
      cancelAutoAdvance();
      clearTimeout(autoplayTimer);
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(onFeedSettled, settleDelay);
    }, { passive: true });
    if ('onscrollend' in window) {
      els.feed.addEventListener('scrollend', onFeedSettled, { passive: true });
    }

    document.addEventListener('keydown', function (e) {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        if (!els.sheetRoot.classList.contains('hidden')) {
          closeSheet();
          return;
        }
        if (!els.modalRoot.classList.contains('hidden') && state.onboarded) {
          els.modalRoot.classList.add('hidden');
          els.modalRoot.innerHTML = '';
        }
        return;
      }
      if (!els.sheetRoot.classList.contains('hidden') || !els.modalRoot.classList.contains('hidden')) return;

      if (e.key === 'r' || e.key === 'R') {
        const c = currentCard();
        if (c) playCardAudio(c, 1);
        return;
      }

      if (state.mode === 'scroll') {
        if (e.key === 'ArrowDown' || e.key === 'j') {
          e.preventDefault();
          els.feed.scrollBy({ top: els.feed.clientHeight, behavior: 'smooth' });
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          e.preventDefault();
          els.feed.scrollBy({ top: -els.feed.clientHeight, behavior: 'smooth' });
        } else if (e.key === ' ' || e.key === 'Enter') {
          const activeSlide = els.feed.querySelector('[data-slide-idx="' + activeSlideIdx + '"] .card-stage');
          if (activeSlide) {
            e.preventDefault();
            activeSlide.click();
          }
        }
      } else if (state.mode === 'anki') {
        if (e.key === ' ' || e.key === 'Enter') {
          const showBtn = document.getElementById('anki-show-btn');
          if (showBtn) {
            e.preventDefault();
            showBtn.click();
          }
        } else if (e.key >= '1' && e.key <= '4') {
          const ratings = ['again', 'hard', 'good', 'easy'];
          const btn = document.querySelector('.anki-btn[data-rating="' + ratings[Number(e.key) - 1] + '"]');
          if (btn) btn.click();
        }
      }
    });
  }

  function init() {
    cacheDom();
    if (global.location && global.location.hash && global.location.hash.indexOf('deck=') !== -1 && D && D.decodeDeckShareHash) {
      try {
        const shared = D.decodeDeckShareHash(global.location.hash);
        if (shared && shared.cards && shared.cards.length) {
          const created = D.createDeck(state, shared);
          state.activeDeckId = created.id;
          state.onboarded = true;
          F.saveState(state);
          if (global.history && global.history.replaceState) {
            global.history.replaceState(null, '', global.location.pathname + global.location.search);
          }
          showToast('Imported shared deck: ' + created.title);
        }
      } catch (_) {}
    }
    applyTheme(state.theme);
    bindEvents();
    refreshCurrentMode();
    if (!state.onboarded) {
      launchOnboarding();
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
    if (navigator.onLine && typeof caches !== 'undefined' && F.getOfflineAudioStatus && F.downloadAllOfflineAudio) {
      setTimeout(function () {
        F.getOfflineAudioStatus().then(function (res) {
          if (res.supported && res.cached < res.total) {
            F.downloadAllOfflineAudio();
          }
        }).catch(function () {});
      }, 2500);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
