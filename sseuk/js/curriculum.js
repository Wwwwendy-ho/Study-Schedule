// Sseuk (쓱) — Hangul-First Progressive Curriculum, Decomposition & Placement Quiz
(function (global) {
  'use strict';

  const HANGUL_L = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const HANGUL_V = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const HANGUL_T = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  const L_ROM = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const V_ROM = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const T_ROM = ['','k','k','k','n','n','n','t','l','k','m','p','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];

  function decomposeHangul(text) {
    const out = [];
    for (const ch of String(text || '')) {
      const code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const idx = code - 0xAC00;
        const lIdx = Math.floor(idx / 588);
        const vIdx = Math.floor((idx % 588) / 28);
        const tIdx = idx % 28;
        out.push({
          ch: ch,
          isBlock: true,
          L: HANGUL_L[lIdx],
          V: HANGUL_V[vIdx],
          T: HANGUL_T[tIdx] || '',
          rom: L_ROM[lIdx] + V_ROM[vIdx] + T_ROM[tIdx]
        });
      } else if (ch >= '\u3131' && ch <= '\u3163') {
        out.push({ ch: ch, isBlock: false, L: ch, V: '', T: '', rom: '' });
      }
    }
    return out;
  }

  const TIERS = [
    {
      id: 'complete_beginner',
      badge: 'LV 1',
      label: 'Complete Beginner',
      desc: 'Start with Hangul letters, sounds & first syllable blocks.',
      defaultStage: 'cb-vowels'
    },
    {
      id: 'beginner',
      badge: 'LV 2',
      label: 'Beginner',
      desc: 'Read Hangul slowly. Build survival words, cafe & transit.',
      defaultStage: 'beg-survival'
    },
    {
      id: 'medium',
      badge: 'LV 3',
      label: 'Medium',
      desc: 'Core verbs, adjectives & everyday A2–B1 patterns.',
      defaultStage: 'med-verbs'
    },
    {
      id: 'advanced',
      badge: 'LV 4',
      label: 'Advanced',
      desc: 'Natural conversation, slang, street signs & idioms.',
      defaultStage: 'adv-natural'
    },
    {
      id: 'math',
      badge: 'MATH',
      label: 'Math',
      desc: '1×1 & 2×1 multiplication, 2-digit add/sub, and inequalities.',
      defaultStage: 'math-mult-1x1'
    }
  ];

  const STAGES = [
    { id: 'cb-vowels', tier: 'complete_beginner', short: 'Vowels', title: 'Basic Vowels', handle: '@hangul.vowels', tag: '#hangul #vowels' },
    { id: 'cb-consonants', tier: 'complete_beginner', short: 'Consonants', title: 'Basic Consonants', handle: '@hangul.consonants', tag: '#hangul #consonants' },
    { id: 'cb-syllables', tier: 'complete_beginner', short: 'Syllables', title: 'Syllable Bits', handle: '@hangul.syllables', tag: '#hangul #syllables' },
    { id: 'cb-blocks', tier: 'complete_beginner', short: 'Blocks', title: 'First Words & Loanwords', handle: '@hangul.blocks', tag: '#hangul #reading' },
    { id: 'cb-batchim', tier: 'complete_beginner', short: 'Batchim', title: 'Tense & Batchim', handle: '@hangul.batchim', tag: '#hangul #batchim' },
    { id: 'beg-survival', tier: 'beginner', short: 'Survival', title: 'Survival Essentials', handle: '@korean.survival', tag: '#survival #a1' },
    { id: 'beg-daily', tier: 'beginner', short: 'Daily', title: 'Cafe, Food & Transit', handle: '@korean.daily', tag: '#daily #cafe' },
    { id: 'med-verbs', tier: 'medium', short: 'Verbs', title: 'Core Verbs & Feelings', handle: '@korean.verbs', tag: '#verbs #a2' },
    { id: 'med-patterns', tier: 'medium', short: 'Patterns', title: 'A2–B1 Grammar Patterns', handle: '@korean.patterns', tag: '#grammar #patterns' },
    { id: 'adv-natural', tier: 'advanced', short: 'Natural', title: 'Natural Talk & Nuance', handle: '@korean.natural', tag: '#slang #natural' },
    { id: 'adv-idioms', tier: 'advanced', short: 'Idioms', title: 'Idioms & Real Signs', handle: '@korean.idioms', tag: '#idioms #b2' },
    { id: 'math-mult-1x1', tier: 'math', short: '1×1 Mult', title: '1-Digit × 1-Digit Multiplication', handle: '@math.mult1', tag: '#math #multiplication' },
    { id: 'math-mult-2x1', tier: 'math', short: '2×1 Mult', title: '2-Digit × 1-Digit Multiplication', handle: '@math.mult2', tag: '#math #multiplication' },
    { id: 'math-addsub-2x1', tier: 'math', short: '2±1 Add/Sub', title: '2-Digit ± 1-Digit Add & Sub', handle: '@math.addsub1', tag: '#math #mental' },
    { id: 'math-addsub-2x2', tier: 'math', short: '2±2 Add/Sub', title: '2-Digit ± 2-Digit Add & Sub', handle: '@math.addsub2', tag: '#math #mental' },
    { id: 'math-inequalities', tier: 'math', short: 'Inequalities', title: 'Inequalities & Equations', handle: '@math.inequalities', tag: '#math #algebra' }
  ];

  function hangulCompose(L, V, T) {
    const lIdx = HANGUL_L.indexOf(L);
    const vIdx = HANGUL_V.indexOf(V);
    const tIdx = T ? HANGUL_T.indexOf(T) : 0;
    if (lIdx < 0 || vIdx < 0 || tIdx < 0) return (L || '') + (V || '') + (T || '');
    return String.fromCharCode(0xAC00 + lIdx * 588 + vIdx * 28 + tIdx);
  }

  const BUILDER_DRILLS = [
    { L: 'ㄱ', V: 'ㅏ', T: '', target: '가', meaning: 'ga', consonants: ['ㄱ', 'ㄴ', 'ㅁ'], vowels: ['ㅏ', 'ㅗ', 'ㅜ'] },
    { L: 'ㅅ', V: 'ㅏ', T: '', target: '사', meaning: 'sa', consonants: ['ㅅ', 'ㅈ', 'ㄷ'], vowels: ['ㅏ', 'ㅓ', 'ㅗ'] },
    { L: 'ㅅ', V: 'ㅓ', T: '', target: '서', meaning: 'seo', consonants: ['ㄱ', 'ㅅ', 'ㅎ'], vowels: ['ㅏ', 'ㅓ', 'ㅜ'] },
    { L: 'ㄴ', V: 'ㅏ', T: '', target: '나', meaning: 'na', consonants: ['ㄱ', 'ㄴ', 'ㅅ'], vowels: ['ㅏ', 'ㅓ', 'ㅣ'] },
    { L: 'ㅁ', V: 'ㅗ', T: '', target: '모', meaning: 'mo', consonants: ['ㅁ', 'ㅂ', 'ㅈ'], vowels: ['ㅏ', 'ㅗ', 'ㅡ'] },
    { L: 'ㅎ', V: 'ㅏ', T: '', target: '하', meaning: 'ha', consonants: ['ㄱ', 'ㅁ', 'ㅎ'], vowels: ['ㅏ', 'ㅓ', 'ㅗ'] },
    { L: 'ㄱ', V: 'ㅜ', T: 'ㄱ', target: '국', meaning: 'guk', consonants: ['ㄱ', 'ㅂ', 'ㅅ'], vowels: ['ㅗ', 'ㅜ', 'ㅓ'], finals: ['ㄱ', 'ㄴ', 'ㅁ'] },
    { L: 'ㅎ', V: 'ㅏ', T: 'ㄴ', target: '한', meaning: 'han', consonants: ['ㄱ', 'ㅎ', 'ㅁ'], vowels: ['ㅏ', 'ㅓ', 'ㅣ'], finals: ['ㄴ', 'ㄹ', 'ㅇ'] },
    { L: 'ㅁ', V: 'ㅣ', T: 'ㄴ', target: '민', meaning: 'min', consonants: ['ㅁ', 'ㄴ', 'ㅂ'], vowels: ['ㅏ', 'ㅣ', 'ㅜ'], finals: ['ㄱ', 'ㄴ', 'ㅁ'] },
    { L: 'ㄱ', V: 'ㅏ', T: 'ㅇ', target: '강', meaning: 'gang', consonants: ['ㄱ', 'ㄷ', 'ㅅ'], vowels: ['ㅏ', 'ㅗ', 'ㅓ'], finals: ['ㄴ', 'ㅁ', 'ㅇ'] }
  ];

  // Hangul spoken pronunciation brackets [발음] when spelling != actual sound
  const PRON_MAP = {
    's-thx': '감사함니다',
    's-sry': '죄송함니다',
    's-ok': '괜차나요',
    's-good': '조아요',
    's-yum': '마시써요',
    's-idk': '잘 몰라요',
    's-howmuch': '얼마예요',
    'd-pay': '계산할께요',
    'd-spicy': '매워요',
    'd-cool': '시워내요',
    'd-warm': '따뜨태요',
    'd-store': '펴늬점',
    'm-hear': '듣따 / 드러요',
    'm-read': '익따 / 일거요',
    'm-worry': '걱쩡하다',
    'm-like': '조아하다',
    'm-want': '피료하다',
    'a-honest': '솔찌키',
    'a-eotteoke': '어떠케',
    'a-perf': '딱 조타',
    'i-hours': '영업씨간',
    'i-noentry': '추립끔지',
    'i-bother': '귀찬타',
    'i-care': '신경 쓰다',
    'd-receipt': '영수증',
    'd-wifi': '무료 와이파이',
    'i-nosmoke': '그면',
    'i-wait': '대기'
  };

  // Clean natural Korean text for TTS when ko is a bare jamo or grammar template
  const SPEAK_MAP = {
    'v-a': '아', 'v-eo': '어', 'v-o': '오', 'v-u': '우', 'v-eu': '으', 'v-i': '이',
    'v-ae': '애', 'v-e': '에', 'v-ya': '야', 'v-yeo': '여', 'v-yo': '요', 'v-yu': '유',
    'c-g': '기역, 가', 'c-n': '니은, 나', 'c-d': '디귿, 다', 'c-r': '리을, 라',
    'c-m': '미음, 마', 'c-b': '비읍, 바', 'c-s': '시옷, 사', 'c-ng': '이응, 아',
    'c-j': '지읒, 자', 'c-ch': '치읓, 차', 'c-k': '키읔, 카', 'c-t': '티읕, 타',
    'c-p': '피읖, 파', 'c-h': '히읗, 하',
    'bt-kk': '콩, 공', 'bt-tt': '달, 딸', 'bt-pp': '방, 빵', 'bt-ss': '사다, 싸다', 'bt-jj': '자다, 짜다',
    'p-try': '한번 먹어 보세요', 'p-can': '한국어 읽을 수 있어요', 'p-must': '지금 가야 해요',
    'p-may': '사진 찍어도 돼요', 'p-mustnot': '여기서 뛰면 안 돼요', 'p-want': '한국에 가고 싶어요',
    'p-will': '제가 먼저 갈게요', 'p-because': '비 오니까 우산 챙겨요', 'p-but': '맛있는데 좀 비싸요',
    'p-before': '자기 전에 물 마셔요', 'p-after': '밥 먹은 후에 커피 마셔요', 'p-seem': '내일 비 올 것 같아요',
    'p-ing': '지금 공부하고 있어요', 'p-in-order': '밥 먹으러 가요', 'p-dont': '잊어버리지 마세요',
    'p-only': '물만 마셨어요',
    'a-kkk': '크크크', 'a-cry': '유유'
  };

  const CASUAL_MAP = {
    's-hi': { ko: '안녕!', note: 'With close friends & younger people' },
    's-thx': { ko: '고마워', note: 'Casual thanks with friends' },
    's-sry': { ko: '미안해', note: 'Casual sorry' },
    's-exc': { ko: '잠깐만!', note: 'Hold on / just a sec' },
    's-yes': { ko: '응 / 어', note: 'Casual yeah' },
    's-no': { ko: '아니', note: 'Casual nope' },
    's-pls': { ko: '줘', note: 'Give me (close friends)' },
    's-howmuch': { ko: '얼마야?', note: 'How much is it? (casual)' },
    's-ok': { ko: '괜찮아', note: 'Totally fine (casual)' },
    's-idk': { ko: '잘 몰라', note: 'No idea (casual)' },
    's-good': { ko: '좋아!', note: 'I like it / sounds good' },
    's-yum': { ko: '맛있어!', note: 'So good! (casual)' },
    's-name': { ko: '이름이 뭐야?', note: 'What’s your name? (casual)' },
    's-eng': { ko: '영어 할 줄 알아?', note: 'Do you speak English? (casual)' },
    's-bye': { ko: '잘 가!', note: 'Bye! / Get home safe (casual)' },
    's-water': { ko: '물 좀 줘', note: 'Pass the water (casual)' },
    's-help': { ko: '도와줘!', note: 'Help me! (casual)' },
    's-slow': { ko: '천천히 말해 줘', note: 'Say it slower (casual)' },
    's-again': { ko: '다시 한번만!', note: 'One more time! (casual)' },
    'd-pay': { ko: '내가 낼게', note: 'I’ll pay / my treat (casual)' },
    'd-spicy': { ko: '매워!', note: 'It’s spicy! (casual)' },
    'd-sweet': { ko: '달아!', note: 'It’s sweet! (casual)' },
    'd-cool': { ko: '시원해!', note: 'So refreshing! (casual)' },
    'd-warm': { ko: '따뜻해', note: 'It’s warm (casual)' },
    'd-wait': { ko: '얼마나 기다려야 돼?', note: 'How long’s the wait? (casual)' },
    'm-eat': { ko: '먹어', note: 'Eat / I’m eating (casual)' },
    'm-drink': { ko: '마셔', note: 'Drink / I’m drinking (casual)' },
    'm-see': { ko: '봐', note: 'Look / I’m watching (casual)' },
    'm-hear': { ko: '들어', note: 'Listen (casual)' },
    'm-speak': { ko: '말해', note: 'Speak / tell me (casual)' },
    'm-read': { ko: '읽어', note: 'Read (casual)' },
    'm-buy': { ko: '사', note: 'Buy it (casual)' },
    'm-know': { ko: '알아 / 몰라', note: 'I know / I don’t know (casual)' },
    'm-tired': { ko: '피곤해', note: 'So tired (casual)' },
    'm-busy': { ko: '바빠', note: 'I’m busy (casual)' },
    'm-bored': { ko: '심심해', note: 'I’m bored (casual)' },
    'm-happy': { ko: '행복해', note: 'I’m happy (casual)' },
    'm-worry': { ko: '걱정 마', note: 'Don’t worry (casual)' },
    'm-wait': { ko: '기다려', note: 'Wait up (casual)' },
    'm-meet': { ko: '만나자', note: 'Let’s meet up (casual)' },
    'm-like': { ko: '좋아해', note: 'I like it / you (casual)' },
    'm-want': { ko: '필요해', note: 'I need it (casual)' },
    'p-try': { ko: '해 봐!', note: 'Try it! (casual)' },
    'p-must': { ko: '가야 해', note: 'Gotta go (casual)' },
    'p-want': { ko: '가고 싶어', note: 'Wanna go (casual)' },
    'a-real': { ko: '진짜?', note: 'For real? (casual)' },
    'a-well': { ko: '글쎄...', note: 'Hmm, dunno (casual)' },
    'a-anyway': { ko: '아무튼 고마워!', note: 'Anyway thanks! (casual)' }
  };

  function c(id, stage, ko, rom, en, ex, exEn, tip, pron, speak) {
    return {
      id: id,
      stage: stage,
      ko: ko,
      rom: rom,
      en: en,
      ex: ex || '',
      exEn: exEn || '',
      tip: tip || '',
      pron: pron || PRON_MAP[id] || '',
      speak: speak || SPEAK_MAP[id] || '',
      casual: CASUAL_MAP[id] || null
    };
  }

  const CARDS = [
    // 1. Complete Beginner — Basic Vowels (12)
    c('v-a', 'cb-vowels', 'ㅏ', 'a', 'a · "ah"', '아'),
    c('v-eo', 'cb-vowels', 'ㅓ', 'eo', 'eo · "uh"', '어'),
    c('v-o', 'cb-vowels', 'ㅗ', 'o', 'o · "oh"', '오'),
    c('v-u', 'cb-vowels', 'ㅜ', 'u', 'u · "oo"', '우'),
    c('v-eu', 'cb-vowels', 'ㅡ', 'eu', 'eu · "eu"', '으'),
    c('v-i', 'cb-vowels', 'ㅣ', 'i', 'i · "ee"', '이'),
    c('v-ae', 'cb-vowels', 'ㅐ', 'ae', 'ae · "eh"', '애'),
    c('v-e', 'cb-vowels', 'ㅔ', 'e', 'e · "eh"', '에'),
    c('v-ya', 'cb-vowels', 'ㅑ', 'ya', 'ya · "yah"', '야'),
    c('v-yeo', 'cb-vowels', 'ㅕ', 'yeo', 'yeo · "yuh"', '여'),
    c('v-yo', 'cb-vowels', 'ㅛ', 'yo', 'yo · "yoh"', '요'),
    c('v-yu', 'cb-vowels', 'ㅠ', 'yu', 'yu · "yoo"', '유'),

    // 2. Complete Beginner — Basic Consonants (14)
    c('c-g', 'cb-consonants', 'ㄱ', 'g / k', 'g / k', '가'),
    c('c-n', 'cb-consonants', 'ㄴ', 'n', 'n', '나'),
    c('c-d', 'cb-consonants', 'ㄷ', 'd / t', 'd / t', '다'),
    c('c-r', 'cb-consonants', 'ㄹ', 'r / l', 'r / l', '라'),
    c('c-m', 'cb-consonants', 'ㅁ', 'm', 'm', '마'),
    c('c-b', 'cb-consonants', 'ㅂ', 'b / p', 'b / p', '바'),
    c('c-s', 'cb-consonants', 'ㅅ', 's / sh', 's / sh', '사'),
    c('c-ng', 'cb-consonants', 'ㅇ', 'silent / ng', 'silent / -ng', '아 · 방'),
    c('c-j', 'cb-consonants', 'ㅈ', 'j', 'j', '자'),
    c('c-ch', 'cb-consonants', 'ㅊ', 'ch', 'ch', '차'),
    c('c-k', 'cb-consonants', 'ㅋ', 'k', 'k', '카'),
    c('c-t', 'cb-consonants', 'ㅌ', 't', 't', '타'),
    c('c-p', 'cb-consonants', 'ㅍ', 'p', 'p', '파'),
    c('c-h', 'cb-consonants', 'ㅎ', 'h', 'h', '하'),

    // 2.5. Complete Beginner — Syllable Bits (24: 14 open 2-letter + 10 closed 3-letter)
    c('sy-ga', 'cb-syllables', '가', 'ga', 'ga', 'ㄱ + ㅏ'),
    c('sy-na', 'cb-syllables', '나', 'na', 'na', 'ㄴ + ㅏ'),
    c('sy-da', 'cb-syllables', '다', 'da', 'da', 'ㄷ + ㅏ'),
    c('sy-ra', 'cb-syllables', '라', 'ra', 'ra', 'ㄹ + ㅏ'),
    c('sy-ma', 'cb-syllables', '마', 'ma', 'ma', 'ㅁ + ㅏ'),
    c('sy-ba', 'cb-syllables', '바', 'ba', 'ba', 'ㅂ + ㅏ'),
    c('sy-sa', 'cb-syllables', '사', 'sa', 'sa', 'ㅅ + ㅏ'),
    c('sy-seo', 'cb-syllables', '서', 'seo', 'seo', 'ㅅ + ㅓ'),
    c('sy-so', 'cb-syllables', '소', 'so', 'so', 'ㅅ + ㅗ'),
    c('sy-su', 'cb-syllables', '수', 'su', 'su', 'ㅅ + ㅜ'),
    c('sy-no', 'cb-syllables', '노', 'no', 'no', 'ㄴ + ㅗ'),
    c('sy-mi', 'cb-syllables', '미', 'mi', 'mi', 'ㅁ + ㅣ'),
    c('sy-ja', 'cb-syllables', '자', 'ja', 'ja', 'ㅈ + ㅏ'),
    c('sy-ha', 'cb-syllables', '하', 'ha', 'ha', 'ㅎ + ㅏ'),
    c('sy-guk', 'cb-syllables', '국', 'guk', 'guk', 'ㄱ + ㅜ + ㄱ'),
    c('sy-han', 'cb-syllables', '한', 'han', 'han', 'ㅎ + ㅏ + ㄴ'),
    c('sy-min', 'cb-syllables', '민', 'min', 'min', 'ㅁ + ㅣ + ㄴ'),
    c('sy-gam', 'cb-syllables', '감', 'gam', 'gam', 'ㄱ + ㅏ + ㅁ'),
    c('sy-bak', 'cb-syllables', '박', 'bak', 'bak', 'ㅂ + ㅏ + ㄱ'),
    c('sy-gim', 'cb-syllables', '김', 'gim', 'gim', 'ㄱ + ㅣ + ㅁ'),
    c('sy-dal', 'cb-syllables', '달', 'dal', 'dal', 'ㄷ + ㅏ + ㄹ'),
    c('sy-bul', 'cb-syllables', '불', 'bul', 'bul', 'ㅂ + ㅜ + ㄹ'),
    c('sy-gang', 'cb-syllables', '강', 'gang', 'gang', 'ㄱ + ㅏ + ㅇ'),
    c('sy-seong', 'cb-syllables', '성', 'seong', 'seong', 'ㅅ + ㅓ + ㅇ'),

    // 3. Complete Beginner — First Syllable Blocks & Loanwords (16)
    c('b-ga', 'cb-blocks', '가다', 'ga-da', 'to go', '집에 가다', 'to go home', 'ㄱ(g)+ㅏ(a) = 가. Read left-to-right!'),
    c('b-na', 'cb-blocks', '나', 'na', 'I / me (casual)', '나는 학생이에요', 'I am a student', 'ㄴ(n)+ㅏ(a) = 나.'),
    c('b-uo', 'cb-blocks', '우유', 'u-yu', 'milk', '찬 우유 주세요', 'Cold milk, please', 'ㅜ and ㅠ sit UNDER ㅇ.'),
    c('b-ai', 'cb-blocks', '아이', 'a-i', 'child / kid', '아이가 웃어요', 'The child laughs', 'Silent ㅇ + vowel makes reading super clean.'),
    c('b-yeo', 'cb-blocks', '여우', 'yeo-u', 'fox', '여우가 빨라요', 'The fox is fast', '여 (yeo) + 우 (u).'),
    c('b-ko', 'cb-blocks', '커피', 'keo-pi', 'coffee', '아이스 커피 한 잔', 'One iced coffee', 'Aspirated ㅋ and ㅍ match English k/p!'),
    c('b-beo', 'cb-blocks', '버스', 'beo-seu', 'bus', '버스가 와요', 'The bus is coming', 'ㅡ fills in after consonants with no English vowel.'),
    c('b-pi', 'cb-blocks', '피자', 'pi-ja', 'pizza', '치즈 피자 좋아해요', 'I like cheese pizza', 'ㅍ(p)+ㅣ(i) + ㅈ(j)+ㅏ(a).'),
    c('b-taek', 'cb-blocks', '택시', 'taek-si', 'taxi', '택시 타요', 'Let’s take a taxi', 'ㅅ before ㅣ sounds like "shi" → taek-shi.'),
    c('b-ba', 'cb-blocks', '바나나', 'ba-na-na', 'banana', '바나나 우유 맛있어요', 'Banana milk is delicious', 'Great word for practicing pure open syllables.'),
    c('b-ka', 'cb-blocks', '카메라', 'ka-me-ra', 'camera', '카메라가 좋아요', 'The camera is nice', '카(ka) + 메(me) + 라(ra).'),
    c('b-ju', 'cb-blocks', '주스', 'ju-seu', 'juice', '오렌지 주스 주세요', 'Orange juice, please', 'Loanwords always use ㅡ after trailing consonants.'),
    c('b-o', 'cb-blocks', '오리', 'o-ri', 'duck', '호수에 오리가 있어요', 'There is a duck on the lake', 'ㄹ between vowels sounds like a quick flipped r.'),
    c('b-mo', 'cb-blocks', '모자', 'mo-ja', 'hat / cap', '모자를 써요', 'Put on a hat', 'ㅗ sits under ㅁ, ㅏ sits beside ㅈ.'),
    c('b-gu', 'cb-blocks', '구두', 'gu-du', 'dress shoes', '검은 구두', 'Black dress shoes', 'ㅜ sits underneath ㄱ and ㄷ.'),
    c('b-ha', 'cb-blocks', '하늘', 'ha-neul', 'sky', '하늘이 파래요', 'The sky is blue', '늘 = ㄴ + ㅡ + ㄹ (final l).'),

    // 4. Complete Beginner — Tense Consonants & Batchim (16)
    c('bt-kk', 'cb-batchim', 'ㄲ / 콩 vs 공', 'kk / kong vs gong', 'Tense kk · bean vs ball', '공을 던져요', 'Throw the ball', 'ㄲ is tight & un-breathed; ㅋ has a big puff of air.'),
    c('bt-tt', 'cb-batchim', 'ㄸ / 달 vs 딸', 'tt / dal vs ttal', 'moon vs daughter', '우리 딸이 최고예요', 'Our daughter is the best', '달 (moon) · 탈 (mask) · 딸 (daughter).'),
    c('bt-pp', 'cb-batchim', 'ㅃ / 방 vs 빵', 'pp / bang vs ppang', 'room vs bread', '따뜻한 빵', 'Warm bread', '방 (room) · 빵 (bread).'),
    c('bt-ss', 'cb-batchim', 'ㅆ / 사다 vs 싸다', 'ss / sada vs ssada', 'to buy vs to be cheap', '이거 진짜 싸요!', 'This is really cheap!', 'Hold tension in the throat before releasing ㅆ.'),
    c('bt-jj', 'cb-batchim', 'ㅉ / 자다 vs 짜다', 'jj / jada vs jjada', 'to sleep vs to be salty', '국물이 좀 짜요', 'The broth is a bit salty', '자요 (sleeping) vs 짜요 (salty).'),
    c('bt-bap', 'cb-batchim', '밥', 'bap', 'cooked rice / meal', '밥 먹었어요?', 'Did you eat? (= How are you?)', 'Final ㅂ stops cleanly with closed lips (no puff).'),
    c('bt-mul', 'cb-batchim', '물', 'mul', 'water', '물 좀 주세요', 'Some water, please', 'Final ㄹ sounds like a light "l".'),
    c('bt-jip', 'cb-batchim', '집', 'jip', 'house / home', '집에 가고 싶어요', 'I want to go home', 'Final ㅂ batchim: close your lips on the p!'),
    c('bt-chaek', 'cb-batchim', '책', 'chaek', 'book', '한국어 책 읽어요', 'Reading a Korean book', 'Final ㄱ stops in the back of your throat.'),
    c('bt-nun', 'cb-batchim', '눈', 'nun', 'eye / snow', '밖에 눈이 와요', 'It’s snowing outside', 'ㄴ at start AND ㄴ at the bottom (batchim).'),
    c('bt-son', 'cb-batchim', '손', 'son', 'hand', '손 씻으세요', 'Please wash your hands', 'ㅅ + ㅗ + ㄴ (final n).'),
    c('bt-mun', 'cb-batchim', '문', 'mun', 'door', '문을 열어 주세요', 'Please open the door', 'ㅁ + ㅜ + ㄴ.'),
    c('bt-san', 'cb-batchim', '산', 'san', 'mountain', '산에 올라가요', 'Climb up the mountain', 'ㅅ + ㅏ + ㄴ.'),
    c('bt-bam', 'cb-batchim', '밤', 'bam', 'night / chestnut', '좋은 밤 되세요', 'Have a good night', 'Final ㅁ closes lips with nasal hum.'),
    c('bt-bang', 'cb-batchim', '방', 'bang', 'room', '내 방이 좋아요', 'I like my room', 'Bottom ㅇ sounds like "-ng" (as in sing).'),
    c('bt-kkot', 'cb-batchim', '꽃', 'kkot', 'flower', '꽃이 예뻐요', 'The flower is pretty', 'Final ㅊ sounds like an unreleased "t" on its own!'),

    // 5. Beginner — Survival Essentials (18)
    c('s-hi', 'beg-survival', '안녕하세요', 'an-nyeong-ha-se-yo', 'Hello (polite)', '안녕하세요, 반갑습니다!', 'Hello, nice to meet you!', 'Your #1 universal greeting any time of day.'),
    c('s-thx', 'beg-survival', '감사합니다', 'gam-sa-ham-ni-da', 'Thank you (formal)', '도와주셔서 감사합니다', 'Thank you for helping', 'ㅂ before ㄴ assimilates to "m" → ham-ni-da.'),
    c('s-sry', 'beg-survival', '죄송합니다', 'joe-song-ham-ni-da', 'I’m sorry (polite)', '늦어서 죄송합니다', 'Sorry I’m late', 'Use for apologies or squeezing past someone.'),
    c('s-exc', 'beg-survival', '잠시만요', 'jam-si-man-yo', 'Excuse me / Just a sec', '잠시만요, 지나갈게요', 'Excuse me, passing through', 'Essential on crowded subways & sidewalks.'),
    c('s-yes', 'beg-survival', '네', 'ne', 'Yes / I’m listening', '네, 알겠습니다', 'Yes, understood', 'Also used as a polite backchannel "uh-huh".'),
    c('s-no', 'beg-survival', '아니요', 'a-ni-yo', 'No (polite)', '아니요, 괜찮아요', 'No, it’s okay', 'Soft and polite refusal.'),
    c('s-pls', 'beg-survival', '주세요', 'ju-se-yo', 'Please give me...', '이거 하나 주세요', 'One of these, please', 'Point + 이거 주세요 works almost everywhere!'),
    c('s-howmuch', 'beg-survival', '얼마예요?', 'eol-ma-ye-yo', 'How much is it?', '이 모자 얼마예요?', 'How much is this hat?', 'Short, natural, polite.'),
    c('s-here', 'beg-survival', '여기요!', 'yeo-gi-yo', 'Excuse me! (to staff)', '여기요, 주문할게요', 'Excuse me, we’re ready to order', 'Call a server politely without waving.'),
    c('s-wc', 'beg-survival', '화장실 어디예요?', 'hwa-jang-sil eo-di-ye-yo', 'Where is the restroom?', '실례지만 화장실 어디예요?', 'Excuse me, where is the restroom?', '화장실 = restroom, 어디예요 = where is it?'),
    c('s-ok', 'beg-survival', '괜찮아요', 'gwaen-cha-na-yo', 'It’s okay / I’m fine', '정말 괜찮아요!', 'It’s really fine!', 'Pronounced gwaen-cha-na-yo (ㅎ goes silent).'),
    c('s-idk', 'beg-survival', '잘 몰라요', 'jal mol-la-yo', 'I don’t know well', '한국어 아직 잘 몰라요', 'I don’t know Korean well yet', 'Polite way to say you’re not sure.'),
    c('s-good', 'beg-survival', '좋아요', 'jo-a-yo', 'Good / I like it', '이 노래 진짜 좋아요', 'This song is really good', 'ㅎ is silent before vowel → jo-a-yo.'),
    c('s-yum', 'beg-survival', '맛있어요', 'ma-si-sseo-yo', 'It’s delicious!', '여기 커피 진짜 맛있어요', 'The coffee here is really good', 'Literally "has taste" (맛 + 있어요).'),
    c('s-this', 'beg-survival', '이거 / 저거', 'i-geo / jeo-geo', 'This one / That one', '이거 말고 저거 주세요', 'Not this one, that one please', '이 = near me, 저 = over there.'),
    c('s-name', 'beg-survival', '이름이 뭐예요?', 'i-reu-mi mwo-ye-yo', 'What’s your name?', '저는 웬디예요', 'I’m Wendy', '이름 = name.'),
    c('s-eng', 'beg-survival', '영어 하세요?', 'yeong-eo ha-se-yo', 'Do you speak English?', '혹시 영어 하세요?', 'By any chance, do you speak English?', '혹시 softens the question nicely.'),
    c('s-bye', 'beg-survival', '안녕히 가세요', 'an-nyeong-hi ga-se-yo', 'Goodbye (to someone leaving)', '조심히 가세요!', 'Get home safe!', 'If they stay and you leave: 안녕히 계세요.'),

    // 6. Beginner — Cafe, Food & Transit (18)
    c('d-ice', 'beg-daily', '아이스 아메리카노', 'a-i-seu a-me-ri-ka-no', 'Iced Americano', '아아 한 잔 주세요', 'One iced americano, please', 'Locals shorten it to "아아" (Ah-Ah)!'),
    c('d-menu', 'beg-daily', '메뉴판', 'me-nyu-pan', 'Menu', '메뉴판 좀 주세요', 'Can we have a menu?', '판 = board / sheet.'),
    c('d-pay', 'beg-daily', '계산할게요', 'gye-san-hal-ge-yo', 'I’d like to pay', '카드로 계산할게요', 'I’ll pay by card', 'At cafes/restaurants, usually pay at the counter.'),
    c('d-togo', 'beg-daily', '포장해 주세요', 'po-jang-hae ju-se-yo', 'To go / Wrap it up', '남은 거 포장해 주세요', 'Please pack the leftovers', 'For dining in: 먹고 갈게요.'),
    c('d-sub', 'beg-daily', '지하철', 'ji-ha-cheol', 'Subway / Metro', '지하철역이 가까워요', 'The subway station is close', '지하 = underground, 철 = rail.'),
    c('d-exit', 'beg-daily', '출구', 'chul-gu', 'Exit', '3번 출구에서 만나요', 'Let’s meet at Exit 3', 'Seoul meetups almost always pick an Exit #.'),
    c('d-card', 'beg-daily', '교통카드', 'gyo-tong-ka-deu', 'Transit card (T-money)', '교통카드 충전했어요', 'I topped up my transit card', 'Tap on AND tap off on buses/subways.'),
    c('d-rec', 'beg-daily', '영수증', 'yeong-su-jeung', 'Receipt', '영수증 버려 주세요', 'Please toss the receipt', 'Staff often ask: 영수증 드릴까요?'),
    c('d-spicy', 'beg-daily', '매워요', 'mae-wo-yo', 'It’s spicy', '안 맵게 해 주세요', 'Please make it not spicy', 'From 맵다 (ㅂ irregular → 워).'),
    c('d-sweet', 'beg-daily', '달아요', 'da-ra-yo', 'It’s sweet', '너무 달지 않아요', 'It’s not too sweet', '달달하다 = pleasantly sweet.'),
    c('d-cool', 'beg-daily', '시원해요', 'si-won-hae-yo', 'Cool / Refreshing', '국물이 시원해요', 'The broth is refreshing', 'Used for cool air AND hot soup that feels soothing!'),
    c('d-warm', 'beg-daily', '따뜻해요', 'tta-tteu-tae-yo', 'Warm', '따뜻한 라떼 주세요', 'Warm latte, please', 'Double ㄸ twice!'),
    c('d-today', 'beg-daily', '오늘', 'o-neul', 'Today', '오늘 날씨 좋다', 'Today’s weather is nice', '오늘 (today) · 내일 (tomorrow) · 어제 (yesterday).'),
    c('d-tmrw', 'beg-daily', '내일', 'nae-il', 'Tomorrow', '내일 또 만나요', 'See you again tomorrow', 'Also means "tomorrow’s schedule".'),
    c('d-now', 'beg-daily', '지금', 'ji-geum', 'Right now', '지금 어디예요?', 'Where are you right now?', 'Super high-frequency time word.'),
    c('d-time', 'beg-daily', '시간', 'si-gan', 'Time / Hour', '시간 있어요?', 'Do you have time?', '한 시간 = 1 hour.'),
    c('d-friend', 'beg-daily', '친구', 'chin-gu', 'Friend (same age)', '친구랑 카페에 갔어요', 'Went to a cafe with a friend', 'In Korea, 친구 usually means same-birth-year friend.'),
    c('d-store', 'beg-daily', '편의점', 'pyeon-ui-jeom', 'Convenience store', '편의점 가자!', 'Let’s hit the convenience store!', 'GS25, CU, 7-Eleven — Korean nightlife staples.'),

    // 7. Medium — Core Verbs & Feelings (18)
    c('m-eat', 'med-verbs', '먹다', 'meok-da', 'to eat', '같이 점심 먹을래요?', 'Wanna eat lunch together?', 'Present polite: 먹어요.'),
    c('m-drink', 'med-verbs', '마시다', 'ma-si-da', 'to drink', '물 자주 마셔요', 'I drink water often', 'Present polite: 마셔요.'),
    c('m-see', 'med-verbs', '보다', 'bo-da', 'to see / watch', '주말에 영화 봤어요', 'Watched a movie on the weekend', 'Also means "to try" when paired with -아/어!'),
    c('m-hear', 'med-verbs', '듣다', 'deut-da', 'to listen / hear', '음악 듣고 있어요', 'I’m listening to music', 'ㄷ irregular: 듣다 → 들어요!'),
    c('m-speak', 'med-verbs', '말하다', 'mal-ha-da', 'to speak / talk', '천천히 말해 주세요', 'Please speak slowly', '천천히 = slowly.'),
    c('m-read', 'med-verbs', '읽다', 'ik-da', 'to read', '웹툰 매일 읽어요', 'I read webtoons every day', 'Pronounced ik-da, then il-geo-yo when vowel follows!'),
    c('m-write', 'med-verbs', '쓰다', 'sseu-da', 'to write / use / wear (hat)', '일기 써요', 'I write a diary', 'One verb, 3 everyday meanings (+ bitter!).'),
    c('m-buy', 'med-verbs', '사다', 'sa-da', 'to buy', '새 옷 샀어요', 'I bought new clothes', '사다 (buy) vs 싸다 (cheap).'),
    c('m-know', 'med-verbs', '알다 / 모르다', 'al-da / mo-reu-da', 'to know / not know', '알겠어요!', 'Got it / I understand!', 'ㄹ drops before ㄴ/ㅂ/ㅅ.'),
    c('m-tired', 'med-verbs', '피곤하다', 'pi-gon-ha-da', 'to be tired', '오늘 진짜 피곤해요', 'I’m so tired today', 'Literally fatigue-do.'),
    c('m-busy', 'med-verbs', '바쁘다', 'ba-ppeu-da', 'to be busy', '요즘 좀 바빠요', 'I’m a bit busy lately', 'ㅡ drops before vowel → 바빠요.'),
    c('m-bored', 'med-verbs', '심심하다', 'sim-sim-ha-da', 'to be bored', '심심해서 산책했어요', 'I was bored so I took a walk', 'Also means "bland" for food!'),
    c('m-happy', 'med-verbs', '행복하다', 'haeng-bok-ha-da', 'to be happy', '행복한 하루 보내세요', 'Have a happy day', 'Deep contentment; 기쁘다 = glad in the moment.'),
    c('m-worry', 'med-verbs', '걱정하다', 'geok-jeong-ha-da', 'to worry', '너무 걱정하지 마세요', 'Don’t worry too much', 'ㄱ+ㅈ tenses ㅈ → geok-jjeong.'),
    c('m-wait', 'med-verbs', '기다리다', 'gi-da-ri-da', 'to wait', '조금만 기다려 주세요', 'Please wait just a moment', '기다려요 = waiting.'),
    c('m-meet', 'med-verbs', '만나다', 'man-na-da', 'to meet', '6시에 만나요', 'Let’s meet at 6', '반가워요 = nice to meet you!'),
    c('m-like', 'med-verbs', '좋아하다', 'jo-a-ha-da', 'to like', '무슨 음식 좋아해요?', 'What food do you like?', 'Takes object particle 을/를.'),
    c('m-want', 'med-verbs', '필요하다', 'pi-ryo-ha-da', 'to need', '도움이 필요해요', 'I need help', 'Takes subject particle 이/가 (not 을/를)!'),

    // 8. Medium — A2–B1 Grammar Patterns (16)
    c('p-try', 'med-patterns', '-아/어 보다', '-a/eo bo-da', 'try doing (something)', '한번 먹어 보세요!', 'Try eating it once!', 'Softens requests and shares experiences (~해 봤어요).'),
    c('p-can', 'med-patterns', '-(으)ㄹ 수 있다', '-(eu)l su it-da', 'can / able to do', '한국어 읽을 수 있어요', 'I can read Korean', 'Negate with 없다: 할 수 없어요 (cannot).'),
    c('p-must', 'med-patterns', '-아/어야 하다', '-a/eo-ya ha-da', 'have to / must', '지금 가야 해요', 'I have to go now', 'Everyday obligation; casual: ~야 돼요.'),
    c('p-may', 'med-patterns', '-아/어도 되다', '-a/eo-do doe-da', 'may / allowed to', '사진 찍어도 돼요?', 'May I take a photo?', 'Answer: 네, 돼요! / 아니요, 안 돼요.'),
    c('p-mustnot', 'med-patterns', '-(으)면 안 되다', '-(eu)myeon an doe-da', 'must not / shouldn’t', '여기서 뛰면 안 돼요', 'You mustn’t run here', 'Polite rule / warning.'),
    c('p-want', 'med-patterns', '-고 싶다', '-go sip-da', 'want to (do)', '한국에 가고 싶어요', 'I want to go to Korea', 'For 3rd person ("she wants to"), use -고 싶어 해요.'),
    c('p-will', 'med-patterns', '-(으)ㄹ게요', '-(eu)l-ge-yo', 'I’ll (do it for you)', '제가 먼저 갈게요', 'I’ll head out first', 'Promise or spontaneous decision involving the listener.'),
    c('p-because', 'med-patterns', '-(으)니까', '-(eu)ni-kka', 'because / since (reason)', '비 오니까 우산 챙겨요', 'Since it’s raining, grab an umbrella', 'Great before suggestions & commands!'),
    c('p-but', 'med-patterns', '-는데 / -(으)ㄴ데', '-neun-de', 'background / "and/but..."', '맛있는데 좀 비싸요', 'It’s delicious, though a bit pricey', 'The most natural Korean sentence connector.'),
    c('p-before', 'med-patterns', '-기 전에', '-gi jeon-e', 'before (doing)', '자기 전에 물 마셔요', 'I drink water before sleeping', 'Always attaches directly to verb stem!'),
    c('p-after', 'med-patterns', '-(으)ㄴ 후에', '-(eu)n hu-e', 'after (doing)', '밥 먹은 후에 커피 마셔요', 'I drink coffee after eating', 'Often paired with 다음에.'),
    c('p-seem', 'med-patterns', '-(으)ㄹ 것 같다', '-(eu)l geot gat-da', 'I think / seems like', '내일 비 올 것 같아요', 'I think it’ll rain tomorrow', 'Polite, non-pushy way to state opinions.'),
    c('p-ing', 'med-patterns', '-고 있다', '-go it-da', 'currently doing (-ing)', '지금 공부하고 있어요', 'I’m studying right now', 'Continuous action in progress.'),
    c('p-in-order', 'med-patterns', '-(으)러 가다', '-(eu)reo ga-da', 'go in order to', '밥 먹으러 가요', 'Going to go eat', 'Only used with movement verbs like 가다/오다!'),
    c('p-dont', 'med-patterns', '-지 마세요', '-ji ma-se-yo', 'please don’t...', '잊어버리지 마세요', 'Please don’t forget', 'Polite negative request.'),
    c('p-only', 'med-patterns', '-만', '-man', 'only / just', '물만 마셨어요', 'I only drank water', 'Replaces 은/는/이/가/을/를 cleanly.'),

    // 9. Advanced — Natural Conversation & Nuance (16)
    c('a-real', 'adv-natural', '진짜요?', 'jin-jja-yo', 'For real? / Seriously?', '진짜요? 믿기지 않아요!', 'Seriously? I can’t believe it!', 'Most natural reaction word in Korean.'),
    c('a-daebak', 'adv-natural', '대박!', 'dae-bak', 'No way! / Epic! / Huge hit!', '와, 이거 완전 대박이다', 'Whoa, this is totally awesome', 'Works for good news OR shocking surprises.'),
    c('a-eotteoke', 'adv-natural', '어떡해', 'eo-tteo-kae', 'Oh no, what do we do?', '비 오는데 어떡해!', 'It’s raining, what do we do!', 'Short for 어떻게 해.'),
    c('a-seolma', 'adv-natural', '설마', 'seol-ma', 'No way / Don’t tell me...', '설마 벌써 다 먹었어?', 'Don’t tell me you already ate it all?', 'Used when hoping something isn’t true.'),
    c('a-well', 'adv-natural', '글쎄요', 'geul-sse-yo', 'Hmm, let me think / Not sure', '글쎄요, 잘 모르겠는데요', 'Hmm, I’m not really sure', 'Soft, polite hesitation.'),
    c('a-anyway', 'adv-natural', '아무튼', 'a-mu-teun', 'Anyway / Anyhow', '아무튼 고마워요!', 'Anyway, thanks!', 'Casual cousin: 어쨌든.'),
    c('a-honest', 'adv-natural', '솔직히', 'sol-ji-ki', 'Honestly / To be frank', '솔직히 좀 힘들었어요', 'Honestly, it was a bit tough', 'ㅎ+ㄱ → ki.'),
    c('a-justintime', 'adv-natural', '마침', 'ma-chim', 'Just in time / Coincidentally', '마침 저도 가려던 참이었어요', 'Coincidentally, I was just about to go too', 'Native-level transition word.'),
    c('a-perf', 'adv-natural', '딱 좋다', 'ttak jo-ta', 'Just right / Hits the spot', '이 온도가 딱 좋아요', 'This temperature is just right', '딱 = exact, spot-on.'),
    c('a-nunchi', 'adv-natural', '눈치 (가 빠르다)', 'nun-chi', 'Social awareness / reading the room', '눈치가 정말 빠르네요', 'You read the room so fast', 'Core Korean cultural concept.'),
    c('a-mood', 'adv-natural', '기분 전환', 'gi-bun jeon-hwan', 'Refresh / change of pace', '산책으로 기분 전환했어요', 'Refreshed my mood with a walk', 'Great everyday phrase.'),
    c('a-tip', 'adv-natural', '꿀팁', 'kkul-tip', 'Life hack / Golden tip', '생활 꿀팁 공유해요', 'Sharing a life hack', '꿀 (honey) + 팁 (tip) = sweet pro tip!'),
    c('a-godsaeng', 'adv-natural', '갓생', 'gat-saeng', 'Productive, intentional life', '오늘도 갓생 살자!', 'Let’s live a productive day today too!', 'God + 인생 (life). Huge with Korean teens/20s.'),
    c('a-sohwak', 'adv-natural', '소확행', 'so-hwak-haeng', 'Small but certain happiness', '아침 커피가 내 소확행이에요', 'Morning coffee is my little joy', '소소하지만 확실한 행복.'),
    c('a-ment', 'adv-natural', '멘붕', 'men-bung', 'Mental breakdown / mind-blown', '시험 보고 완전 멘붕 왔어요', 'Totally panicked after the exam', '멘탈 붕괴 shortened.'),
    c('a-flex', 'adv-natural', '완전 취향 저격', 'chwi-hyang jeo-gyeok', 'Right up my alley / My exact taste', '이 카페 내 취향 저격이야', 'This cafe hits my exact taste', 'Literally "taste sniper"!'),

    // 10. Advanced — Idioms & Real Street Signs (16)
    c('i-pull', 'adv-idioms', '당기세요', 'dang-gi-se-yo', 'PULL (door sign)', '문 열 때 당기세요', 'Pull to open the door', 'Opposite: 미세요 (PUSH).'),
    c('i-push', 'adv-idioms', '미세요', 'mi-se-yo', 'PUSH (door sign)', '세게 미세요', 'Push firmly', 'From 밀다 (ㄹ drops before 세요).'),
    c('i-hours', 'adv-idioms', '영업시간', 'yeong-eop-si-gan', 'Business hours', '영업시간: 10:00 ~ 22:00', 'Open 10am to 10pm', 'Also watch for 브레이크 타임 (break time).'),
    c('i-inuse', 'adv-idioms', '사용 중', 'sa-yong jung', 'In use / Occupied', '현재 사용 중입니다', 'Currently in use', 'Opposite: 비어 있음 (Vacant).'),
    c('i-noentry', 'adv-idioms', '출입금지', 'chul-ip-geum-ji', 'Do not enter / Staff only', '관계자 외 출입금지', 'Authorized personnel only', '금지 = prohibited.'),
    c('i-cake', 'adv-idioms', '식은 죽 먹기', 'si-geun juk meok-gi', 'A piece of cake', '그 정도는 식은 죽 먹기지', 'That much is a piece of cake', 'Literally "eating cooled porridge".'),
    c('i-blink', 'adv-idioms', '눈 깜짝할 사이', 'nun kkam-jjak-hal sa-i', 'In the blink of an eye', '방학이 눈 깜짝할 사이에 끝났어요', 'Break ended in the blink of an eye', '눈 깜짝 = eye blink.'),
    c('i-twobirds', 'adv-idioms', '일석이조', 'il-seok-i-jo', 'Two birds with one stone', '걸으면 건강도 챙기고 일석이조예요', 'Walking saves money & boosts health — two birds!', 'One stone, two birds (一石二鳥).'),
    c('i-start', 'adv-idioms', '시작이 반이다', 'si-ja-gi ba-ni-da', 'Well begun is half done', '일단 해 봐요, 시작이 반이에요', 'Just try it — starting is half the battle', 'Literally "the start is half".'),
    c('i-words', 'adv-idioms', '가는 말이 고와야 오는 말이 곱다', 'ga-neun ma-ri...', 'Speak kindly to hear kindness back', '서로 존중해요, 가는 말이 고와야 오는 말이 곱죠', 'Respect each other — kindness returns kindness', 'Classic Korean proverb.'),
    c('i-shy', 'adv-idioms', '낯을 가리다', 'na-cheul ga-ri-da', 'to be shy with strangers', '처음엔 낯을 좀 가려요', 'I’m a bit shy around new people at first', 'Literally "screen faces".'),
    c('i-decide', 'adv-idioms', '마음을 먹다', 'ma-eu-meul meok-da', 'to make up one’s mind', '올해는 매일 공부하기로 마음먹었어요', 'I resolved to study every day this year', 'Literally "eat one’s mind".'),
    c('i-care', 'adv-idioms', '신경 쓰다', 'sin-gyeong sseu-da', 'to care / mind / pay attention', '너무 신경 쓰지 마', 'Don’t sweat it / Don’t mind it', 'Literally "use nerves".'),
    c('i-bother', 'adv-idioms', '귀찮다', 'gwi-chan-ta', 'can’t be bothered / annoying', '요리하기 귀찮아서 시켜 먹었어요', 'Too lazy to cook so I ordered delivery', 'Every Korean’s daily mood word.'),
    c('i-unfair', 'adv-idioms', '억울하다', 'eo-gul-ha-da', 'to feel wronged / unfair', '내가 한 거 아닌데 억울해요', 'I didn’t do it — it’s so unfair!', 'Classic K-drama emotion with no exact 1-word English twin.'),
    c('i-proud', 'adv-idioms', '뿌듯하다', 'ppu-deut-ha-da', 'to feel proud / fulfilled', '다 끝내니까 뿌듯하네요', 'Feels so fulfilling now that it’s done', 'Warm, quiet self-pride after effort.'),

    // Expanded Everyday Cafe, Transit, K-Drama, Texting Slang & Street Signs (40)
    c('d-line', 'beg-daily', '몇 호선이에요?', 'myeot ho-seon-i-e-yo', 'Which subway line is it?', '2호선 타면 돼요', 'Just take Line 2', 'Seoul subway lines are numbered 1–9 + named lines.', '며토서니에요'),
    c('d-transfer', 'beg-daily', '환승', 'hwan-seung', 'Transfer (subway/bus)', '강남역에서 환승해요', 'Transfer at Gangnam Station', 'Free transfer within 30 mins with T-money!'),
    c('d-seat', 'beg-daily', '자리 있어요?', 'ja-ri i-sseo-yo', 'Is this seat taken? / Any seats?', '창가 자리 있어요?', 'Is there a window seat?', '자리 = seat / spot.', '자리 이써요'),
    c('d-size', 'beg-daily', '사이즈 업', 'sa-i-jeu eop', 'Size up (drink)', '라지로 사이즈 업 해 주세요', 'Please size up to a large', 'Common cafe Konglish phrase.'),
    c('d-shot', 'beg-daily', '샷 추가', 'syat chu-ga', 'Extra espresso shot', '샷 추가 가능해요?', 'Can I add an extra shot?', '추가 = add / extra.'),
    c('d-oat', 'beg-daily', '오트 밀크', 'o-teu mil-keu', 'Oat milk', '오트 밀크로 바꿀 수 있어요?', 'Can I swap to oat milk?', '바꾸다 = swap / change.'),
    c('d-bag', 'beg-daily', '봉투 필요하세요?', 'bong-tu pi-ryo-ha-se-yo', 'Do you need a bag?', '괜찮아요, 가방에 넣을게요', 'No thanks, I’ll put it in my bag', 'Cashiers ask this at every convenience store.', '봉투 피료하세요'),
    c('d-heat', 'beg-daily', '데워 드릴까요?', 'de-wo deu-ril-kka-yo', 'Should I heat it up?', '네, 데워 주세요!', 'Yes, please heat it up!', 'Heard constantly with convenience store bento & kimbap.'),
    c('d-wait', 'beg-daily', '얼마나 기다려야 해요?', 'eol-ma-na gi-da-ryeo-ya hae-yo', 'How long is the wait?', '20분 정도 기다려야 해요', 'About a 20-minute wait', '정도 = approximately.'),
    c('d-order', 'beg-daily', '주문할게요', 'ju-mun-hal-ge-yo', 'I’d like to order', '저기요, 주문할게요!', 'Excuse me, ready to order!', 'Polite way to start ordering.', '주문할께요'),
    c('s-water', 'beg-survival', '물 좀 주세요', 'mul jom ju-se-yo', 'Some water, please', '여기 물 좀 더 주세요', 'More water over here, please', '물 is self-serve (셀프) at many casual spots.'),
    c('s-help', 'beg-survival', '도와주세요', 'do-wa-ju-se-yo', 'Please help me', '잠깐만 도와주세요!', 'Please help me for a second!', 'From 돕다 (ㅂ irregular).'),
    c('s-slow', 'beg-survival', '천천히 말해 주세요', 'cheon-cheon-hi mal-hae ju-se-yo', 'Please speak slowly', '조금만 천천히 말해 주세요', 'Please speak just a bit slower', 'Your best safety phrase in real convos.'),
    c('s-again', 'beg-survival', '다시 한번만요', 'da-si han-beon-man-yo', 'One more time, please', '죄송해요, 다시 한번만요', 'Sorry, one more time please', 'Natural & polite when you missed a word.'),
    c('m-late', 'med-verbs', '늦다', 'neut-da', 'to be late', '미안, 5분만 늦을 것 같아', 'Sorry, looks like I’ll be 5 mins late', '늦었어요 = I’m late!', '늗따'),
    c('m-leave', 'med-verbs', '출발하다', 'chul-bal-ha-da', 'to depart / head out', '지금 막 출발했어요', 'I just left right now', '막 = just now.'),
    c('m-arrive', 'med-verbs', '도착하다', 'do-cha-ka-da', 'to arrive', '거의 다 도착했어요', 'Almost there / almost arrived', '거의 다 = almost all the way.', '도차카다'),
    c('m-choose', 'med-verbs', '고르다', 'go-reu-da', 'to choose / pick', '마음에 드는 거 골라요', 'Pick whichever one you like', '르 irregular: 고르다 → 골라요.'),
    c('m-rest', 'med-verbs', '쉬다', 'swi-da', 'to rest / take a break', '주말에 집에서 푹 쉬었어요', 'Rested deeply at home on the weekend', '푹 쉬세요 = get some good rest!'),
    c('m-laugh', 'med-verbs', '웃다', 'ut-da', 'to laugh / smile', '너무 웃겨서 계속 웃었어요', 'It was so funny I kept laughing', '웃기다 = to be funny.', '욷따'),
    c('a-kkk', 'adv-natural', 'ㅋㅋㅋ', 'keu-keu-keu', 'haha / lol (texting)', '아 진짜 웃겨 ㅋㅋㅋ', 'Ah seriously funny lol', 'More ㅋ = laughing harder. ㅎ is softer ("hehe").'),
    c('a-cry', 'adv-natural', 'ㅠㅠ', 'yu-yu', 'crying / sad / touched (texting)', '오늘 월요일이야 ㅠㅠ', 'Today is Monday T_T', 'Looks like streaming tears; also used when moved!'),
    c('a-heol', 'adv-natural', '헐!', 'heol', 'OMG / No way / Whoa', '헐, 진짜로?!', 'Whoa, for real?!', 'All-purpose teen/20s gasp of surprise.'),
    c('a-legend', 'adv-natural', '레전드', 're-jeon-deu', 'Legendary / Iconic', '오늘 무대 완전 레전드다', 'Today’s stage is totally iconic', 'Used for anything epic, funny, or wild.'),
    c('a-injeong', 'adv-natural', '인정', 'in-jeong', 'Facts / Totally agree', '그건 완전 인정이지', 'Yeah, totally agree with that', 'Literally "acknowledge".'),
    c('a-jmt', 'adv-natural', '존맛 (JMT)', 'jon-mat', 'Insanely delicious (slang)', '여기 떡볶이 완전 존맛이야', 'The tteokbokki here is insanely good', 'Casual with friends; polite version: 진짜 맛있어요.'),
    c('a-bias', 'adv-natural', '최애', 'choe-ae', 'Favorite / Bias', '내 최애 카페가 여기야', 'My all-time favorite cafe is here', '최고 (best) + 애정 (affection).'),
    c('a-fun', 'adv-natural', '꿀잼 / 노잼', 'kkul-jaem / no-jaem', 'Super fun / Boring', '이 드라마 완전 꿀잼이야', 'This drama is super entertaining', '꿀 (honey) = sweet/great; 노 (no) = zero fun.'),
    c('a-jinjja', 'adv-natural', '말도 안 돼!', 'mal-do an dwae', 'No way! / Unbelievable!', '말도 안 돼, 벌써 끝났어?', 'No way, it’s already over?', 'Classic K-drama shock reaction.'),
    c('a-fighting', 'adv-natural', '화이팅!', 'hwa-i-ting', 'You got this! / Good luck!', '오늘 시험 화이팅!', 'Good luck on today’s test!', 'Universal Korean cheer of encouragement.'),
    c('a-nice', 'adv-natural', '완전 럭키비키', 'reok-ki-bi-ki', 'Super lucky / positive spin', '버스 놓쳤는데 바로 다음 차 왔어, 럭키비키!', 'Missed the bus but the next one came right away!', 'Popular Gen-Z positive mindset meme.'),
    c('a-chill', 'adv-natural', '분위기 좋다', 'bun-wi-gi jo-ta', 'Great vibe / atmosphere', '이 골목 분위기 진짜 좋다', 'This alley has such a great vibe', '분위기 = mood/vibe.', '분위기 조타'),
    c('d-wifi', 'adv-idioms', '무료 와이파이', 'mu-ryo wa-i-pa-i', 'Free Wi-Fi (sign)', '무료 와이파이 비밀번호가 뭐예요?', 'What’s the free Wi-Fi password?', '무료 = free of charge.'),
    c('i-self', 'adv-idioms', '셀프 (물/반찬)', 'sel-peu', 'Self-service (water/sides)', '물과 반찬은 셀프입니다', 'Water and side dishes are self-serve', 'Look for the water dispenser & small cups!'),
    c('i-nosmoke', 'adv-idioms', '금연', 'geum-yeon', 'No smoking (sign)', '건물 전체 금연 구역', 'Entire building is non-smoking', '금 (prohibit) + 연 (smoke).', '그면'),
    c('i-full', 'adv-idioms', '만석', 'man-seok', 'Full / No seats available', '현재 만석이라 대기해야 해요', 'Full right now so there’s a wait', '석 = seat (좌석).', '만썩'),
    c('i-sale', 'adv-idioms', '할인 / 세일', 'ha-rin / se-il', 'Discount / Sale', '학생 할인 있어요?', 'Is there a student discount?', '하린 (discount).', '하린'),
    c('i-wait', 'adv-idioms', '대기 / 웨이팅', 'dae-gi / we-i-ting', 'Waiting list / Queue', '대기 번호표 뽑으세요', 'Please take a waiting number', 'Most trendy Seoul cafes use tablet waitlists.'),
    c('i-open', 'adv-idioms', '영업 중 / 준비 중', 'yeong-eop jung', 'Open / Preparing (Break)', '지금은 브레이크 타임, 준비 중이에요', 'It’s break time right now, preparing', 'Seen on restaurant door flip-signs.', '영업쭝'),
    c('i-soldout', 'adv-idioms', '품절', 'pum-jeol', 'Sold out', '인기 메뉴는 벌써 품절이에요', 'The popular menu item is already sold out', '품 (item) + 절 (cut off).')
  ];

  const MINIMAL_PAIRS = [
    { prompt: 'Which means "bread"?', a: { ko: '빵', sub: 'ppang' }, b: { ko: '방', sub: 'bang (room)' }, answer: 'a' },
    { prompt: 'Which means "daughter"?', a: { ko: '달', sub: 'dal (moon)' }, b: { ko: '딸', sub: 'ttal' }, answer: 'b' },
    { prompt: 'Which means "to buy"?', a: { ko: '사다', sub: 'sada' }, b: { ko: '싸다', sub: 'ssada (cheap)' }, answer: 'a' },
    { prompt: 'Which means "PULL"?', a: { ko: '미세요', sub: 'push' }, b: { ko: '당기세요', sub: 'pull' }, answer: 'b' },
    { prompt: 'Which means "I have to go"?', a: { ko: '가야 해요', sub: 'must go' }, b: { ko: '가고 싶어요', sub: 'want to go' }, answer: 'a' },
    { prompt: 'Which vowel says "oh"?', a: { ko: 'ㅜ', sub: 'u (oo)' }, b: { ko: 'ㅗ', sub: 'o (oh)' }, answer: 'b' },
    { prompt: 'Which is "cooked rice / meal"?', a: { ko: '밥', sub: 'bap' }, b: { ko: '밤', sub: 'bam (night)' }, answer: 'a' },
    { prompt: 'Which means "It’s okay"?', a: { ko: '감사합니다', sub: 'thank you' }, b: { ko: '괜찮아요', sub: 'it’s okay' }, answer: 'b' }
  ];

  // Adaptive 6-question optional placement quiz
  const PLACEMENT_QUESTIONS = [
    {
      id: 'q1',
      prompt: 'Which vowel sounds like "ah"?',
      ko: 'ㅏ · ㅓ · ㅜ',
      options: [
        { label: 'ㅏ', correct: true },
        { label: 'ㅓ', correct: false },
        { label: 'ㅜ', correct: false },
        { label: 'Not sure yet', correct: false }
      ],
      weight: 1
    },
    {
      id: 'q2',
      prompt: 'Read this Korean loanword:',
      ko: '커피',
      options: [
        { label: 'coffee', correct: true },
        { label: 'cookie', correct: false },
        { label: 'camera', correct: false },
        { label: 'Can’t read Hangul yet', correct: false }
      ],
      weight: 1
    },
    {
      id: 'q3',
      prompt: 'What does "물 좀 주세요" mean?',
      ko: '물 좀 주세요',
      options: [
        { label: 'Some water, please', correct: true },
        { label: 'Where is the exit?', correct: false },
        { label: 'How much is it?', correct: false },
        { label: 'Not sure', correct: false }
      ],
      weight: 2
    },
    {
      id: 'q4',
      prompt: 'Choose the right meaning for "지금 가야 해요":',
      ko: '지금 가야 해요',
      options: [
        { label: 'I have to go now', correct: true },
        { label: 'I went yesterday', correct: false },
        { label: 'I want to eat now', correct: false },
        { label: 'Not sure', correct: false }
      ],
      weight: 2
    },
    {
      id: 'q5',
      prompt: 'Which door sign tells you to PULL?',
      ko: '출입문',
      options: [
        { label: '당기세요', correct: true },
        { label: '미세요', correct: false },
        { label: '사용 중', correct: false },
        { label: 'Not sure', correct: false }
      ],
      weight: 3
    },
    {
      id: 'q6',
      prompt: 'What does "식은 죽 먹기" mean?',
      ko: '식은 죽 먹기',
      options: [
        { label: 'A piece of cake (super easy)', correct: true },
        { label: 'Speak kindly', correct: false },
        { label: 'In the blink of an eye', correct: false },
        { label: 'Not sure', correct: false }
      ],
      weight: 3
    }
  ];

  function scorePlacement(selectedTier, correctCount) {
    // Narrow down the exact starting sub-stage based on quiz accuracy + chosen tier
    if (correctCount <= 1) return { tier: 'complete_beginner', stageId: 'cb-vowels' };
    if (correctCount === 2) return { tier: 'complete_beginner', stageId: 'cb-blocks' };
    if (correctCount === 3) return { tier: 'beginner', stageId: 'beg-survival' };
    if (correctCount === 4) return { tier: 'medium', stageId: selectedTier === 'advanced' ? 'med-patterns' : 'med-verbs' };
    if (correctCount === 5) return { tier: 'medium', stageId: 'med-patterns' };
    return { tier: 'advanced', stageId: 'adv-natural' };
  }

  function getStage(stageId) {
    return STAGES.find(function (s) { return s.id === stageId; }) || STAGES[0];
  }

  function getTier(tierId) {
    return TIERS.find(function (t) { return t.id === tierId; }) || TIERS[0];
  }

  function getCardsForStage(stageId) {
    return CARDS.filter(function (item) { return item.stage === stageId; });
  }

  function getCardById(cardId) {
    return CARDS.find(function (item) { return item.id === cardId; }) || null;
  }

  function getSpeakText(card) {
    if (!card) return '';
    return card.speak || card.ko || '';
  }

  function findCardByKo(text) {
    const clean = String(text || '').trim();
    if (!clean) return null;
    return CARDS.find(function (item) {
      return item.ko === clean || item.speak === clean;
    }) || null;
  }

  function explainCard(card) {
    if (!card) return [];
    const stage = getStage(card.stage);
    const tier = getTier(stage.tier);
    const ko = String(card.ko || '');

    const registerMap = {
      'cb-vowels': 'Hangul Vowel (Jamo)',
      'cb-consonants': 'Hangul Consonant (Jamo)',
      'cb-syllables': 'Hangul Syllable Bit',
      'cb-blocks': 'Starter Syllable Block / Loanword',
      'cb-batchim': 'Tense Consonant / Final Batchim',
      'beg-survival': 'Polite Everyday Survival (~요 / ~습니다)',
      'beg-daily': 'Daily Cafe, Food & Transit Vocab',
      'med-verbs': 'Core Action / Feeling Verb',
      'med-patterns': 'A2–B1 Sentence Connector / Grammar',
      'adv-natural': 'Natural Conversation & Youth Slang',
      'adv-idioms': 'Public Sign / Idiom & Nuanced B1–B2'
    };

    const soundRules = [];
    if (/[ㄲㄸㅃㅆㅉ]/.test(ko)) soundRules.push('Contains a tense double consonant — hold tension briefly with zero breath puff.');
    if (/[ㅋㅌㅍㅊ]/.test(ko)) soundRules.push('Contains an aspirated consonant — release a strong puff of air.');
    if (/시/.test(ko)) soundRules.push('ㅅ before ㅣ softens toward "sh" (shi).');
    if (/ㅇ/.test(ko)) soundRules.push('ㅇ is silent at the start of a syllable, and "-ng" at the bottom.');
    if (/합니다|습니다/.test(ko)) soundRules.push('ㅂ before ㄴ assimilates to an "m" sound (-mnida).');
    if (/[가-힣]/.test(ko)) {
      const parts = decomposeHangul(ko);
      const hasBatchim = parts.some(function (p) { return Boolean(p.T); });
      if (hasBatchim) soundRules.push('Includes a bottom consonant (받침 batchim) that closes the syllable cleanly.');
    }
    if (soundRules.length === 0) {
      soundRules.push('Read each syllable block left-to-right, top-to-bottom with even rhythm.');
    }

    const parts = decomposeHangul(ko);
    const jamoSummary = parts.length
      ? parts.map(function (p) {
          return p.isBlock
            ? (p.ch + ' = ' + p.L + ' + ' + p.V + (p.T ? ' + ' + p.T : ''))
            : (p.ch + ' (single Jamo)');
        }).join(' · ')
      : 'Pattern / structure card';

    const comments = [
      {
        stamp: '뜻',
        tag: registerMap[card.stage] || tier.label,
        title: 'Meaning',
        body: '"' + card.en + '" — ' + tier.label + ' · ' + stage.title + '.'
      },
      {
        stamp: '음',
        tag: (card.pron ? '[' + card.pron + '] · ' : '') + card.rom,
        title: 'Pronunciation',
        body: (card.pron ? 'Spoken naturally as [' + card.pron + ']. ' : '') + soundRules.join(' '),
        speakText: getSpeakText(card),
        cardId: card.id
      },
      {
        stamp: '글',
        tag: parts.length + ' unit' + (parts.length === 1 ? '' : 's'),
        title: 'Letter Breakdown',
        body: jamoSummary,
        parts: parts
      }
    ];

    if (card.ex || card.tip) {
      comments.push({
        stamp: '예',
        tag: 'Example',
        title: 'In Context',
        body: (card.ex ? card.ex + (card.exEn ? ' (' + card.exEn + ')' : '') + '. ' : '') + (card.tip || '')
      });
    }

    return comments;
  }

  const WILD_SIGNS = [
    { id: 'w-coffee', style: 'cafe', ko: '커피', rom: 'keo-pi', en: 'Coffee', sub: 'Cafe Neon Sign', triggers: ['b-ko', 'sy-ga', 'c-k'], speakId: 'b-ko' },
    { id: 'w-bus', style: 'street', ko: '버스', rom: 'beo-seu', en: 'Bus', sub: 'Bus Stop Sign', triggers: ['b-beo', 'c-b', 'sy-ba'], speakId: 'b-beo' },
    { id: 'w-pizza', style: 'cafe', ko: '피자', rom: 'pi-ja', en: 'Pizza', sub: 'Menu Board', triggers: ['b-pi', 'c-p'], speakId: 'b-pi' },
    { id: 'w-taxi', style: 'street', ko: '택시', rom: 'taek-si', en: 'Taxi', sub: 'Taxi Stand', triggers: ['b-taek', 'c-t'], speakId: 'b-taek' },
    { id: 'w-milk', style: 'cafe', ko: '바나나 우유', rom: 'ba-na-na u-yu', en: 'Banana Milk', sub: 'Mart Fridge', triggers: ['b-uo', 'b-ba'], speakId: 'b-ba' },
    { id: 'w-korea', style: 'street', ko: '한국', rom: 'han-guk', en: 'Korea', sub: '한 + 국 · Airport Gate', triggers: ['sy-han', 'sy-guk'], speakId: '' },
    { id: 'w-home', style: 'chat', ko: '집에 가다', rom: 'ji-be ga-da', en: 'Going home', sub: 'Text Message', triggers: ['b-ga', 'sy-ga'], speakId: 'b-ga' },
    { id: 'w-hi', style: 'chat', ko: '안녕하세요!', rom: 'an-nyeong-ha-se-yo', en: 'Hello!', sub: 'Chat Bubble', triggers: ['s-hi', 's-thx'], speakId: 's-hi' },
    { id: 'w-yum', style: 'chat', ko: '여기 커피 진짜 맛있어요!', rom: 'yeo-gi keo-pi jin-jja ma-si-sseo-yo', en: 'The coffee here is so good!', sub: 'Friend Text', triggers: ['s-yum', 's-good'], speakId: 's-yum' },
    { id: 'w-ok', style: 'chat', ko: '괜찮아요!', rom: 'gwaen-cha-na-yo', en: 'It’s totally fine!', sub: 'Chat Reply', triggers: ['s-ok', 's-sry'], speakId: 's-ok' },
    { id: 'w-exit3', style: 'subway', ko: '3번 출구', rom: 'sam-beon chul-gu', en: 'Exit 3', sub: 'Subway Platform', triggers: ['d-exit', 'd-sub'], speakId: 'd-exit' },
    { id: 'w-subway', style: 'subway', ko: '지하철', rom: 'ji-ha-cheol', en: 'Subway / Metro', sub: 'Station Entrance', triggers: ['d-sub', 'd-card'], speakId: 'd-sub' },
    { id: 'w-ice', style: 'cafe', ko: '아이스 아메리카노', rom: 'a-i-seu a-me-ri-ka-no', en: 'Iced Americano', sub: 'Cafe Counter', triggers: ['d-ice', 'b-ko'], speakId: 'd-ice' },
    { id: 'w-store', style: 'street', ko: '편의점 24시', rom: 'pyeon-ui-jeom', en: '24h Convenience Store', sub: 'Corner Sign', triggers: ['d-store', 'd-now'], speakId: 'd-store' },
    { id: 'w-open', style: 'door', ko: '영업중', rom: 'yeong-eop-jung', en: 'OPEN Now', sub: 'Shop Door Plaque', triggers: ['i-open', 'i-hours'], speakId: 'i-open' },
    { id: 'w-pull', style: 'door', ko: '당기세요', rom: 'dang-gi-se-yo', en: 'PULL', sub: 'Glass Door Sign', triggers: ['i-pull', 'i-push'], speakId: 'i-pull' },
    { id: 'w-soldout', style: 'cafe', ko: '품절', rom: 'pum-jeol', en: 'SOLD OUT', sub: 'Bakery Tag', triggers: ['i-soldout', 'i-sale'], speakId: 'i-soldout' },
    { id: 'w-daebak', style: 'chat', ko: '대박!! 진짜요?!', rom: 'dae-bak jin-jja-yo', en: 'No way!! Really?!', sub: 'Group Chat', triggers: ['a-daebak', 'a-jinjja'], speakId: 'a-daebak' },
    { id: 'w-fighting', style: 'chat', ko: '오늘도 화이팅!', rom: 'o-neul-do hwa-i-ting', en: 'You got this today!', sub: 'Morning Text', triggers: ['a-fighting', 'd-today'], speakId: 'a-fighting' },
    { id: 'w-katalk-where', style: 'chat', ko: '지금 어디야?', rom: 'ji-geum eo-di-ya', en: 'Where are you right now?', sub: 'KakaoTalk Ping', triggers: ['d-now', 'd-friend'], speakId: 'd-now' },
    { id: 'w-transfer', style: 'subway', ko: '환승 통로', rom: 'hwan-seung tong-no', en: 'Transfer Passage', sub: 'Subway Sign', triggers: ['d-transfer', 'd-sub'], speakId: 'd-transfer' },
    { id: 'w-saltbread', style: 'cafe', ko: '아아 + 소금빵', rom: 'a-a + so-geum-ppang', en: 'Iced Americano + Salt Bread', sub: 'Bakery Chalkboard', triggers: ['d-ice', 'bt-pp'], speakId: 'd-ice' },
    { id: 'w-delivery', style: 'chat', ko: '배달 완료', rom: 'bae-dal wan-ryo', en: 'Delivery Completed', sub: 'Doorstep Alert', triggers: ['m-arrive', 'd-togo'], speakId: 'm-arrive' },
    { id: 'w-whattoeat', style: 'chat', ko: '오늘 뭐 먹지?', rom: 'o-neul mwo meok-ji', en: 'What should we eat today?', sub: 'Lunch Chat', triggers: ['m-eat', 'd-today'], speakId: 'm-eat' },
    { id: 'w-waitsec', style: 'chat', ko: '잠깐만 기다려!', rom: 'jam-kkan-man gi-da-ryeo', en: 'Wait just a second!', sub: 'Friend Text', triggers: ['m-wait', 's-exc'], speakId: 'm-wait' },
    { id: 'w-waitlist', style: 'door', ko: '웨이팅 등록', rom: 'we-i-ting deung-nok', en: 'Join the Waitlist', sub: 'Cafe Tablet', triggers: ['i-wait', 'd-wait'], speakId: 'i-wait' },
    { id: 'w-wifi', style: 'cafe', ko: '무료 와이파이', rom: 'mu-ryo wa-i-pa-i', en: 'Free Wi-Fi', sub: 'Counter Sticker', triggers: ['d-wifi', 'd-menu'], speakId: 'd-wifi' }
  ];

  const CONFUSION_PAIRS = [
    { key: 'v-a-eo', ids: ['v-a', 'v-eo'], prompt: 'Which vowel says "ah"?', a: { ko: 'ㅏ', sub: 'a · "ah"' }, b: { ko: 'ㅓ', sub: 'eo · "uh"' }, answer: 'a' },
    { key: 'v-o-u', ids: ['v-o', 'v-u'], prompt: 'Which vowel says "oh"?', a: { ko: 'ㅜ', sub: 'u · "oo"' }, b: { ko: 'ㅗ', sub: 'o · "oh"' }, answer: 'b' },
    { key: 'v-ae-e', ids: ['v-ae', 'v-e'], prompt: 'Which vowel is "ae"?', a: { ko: 'ㅐ', sub: 'ae' }, b: { ko: 'ㅔ', sub: 'e' }, answer: 'a' },
    { key: 'c-g-k', ids: ['c-g', 'c-k'], prompt: 'Which is aspirated "k"?', a: { ko: 'ㄱ', sub: 'g / k' }, b: { ko: 'ㅋ', sub: 'k (puff)' }, answer: 'b' },
    { key: 'c-d-t', ids: ['c-d', 'c-t'], prompt: 'Which is aspirated "t"?', a: { ko: 'ㄷ', sub: 'd / t' }, b: { ko: 'ㅌ', sub: 't (puff)' }, answer: 'b' },
    { key: 'c-b-p', ids: ['c-b', 'c-p'], prompt: 'Which is "b / p"?', a: { ko: 'ㅂ', sub: 'b / p' }, b: { ko: 'ㅍ', sub: 'p (puff)' }, answer: 'a' },
    { key: 'c-j-ch', ids: ['c-j', 'c-ch'], prompt: 'Which is "ch"?', a: { ko: 'ㅈ', sub: 'j' }, b: { ko: 'ㅊ', sub: 'ch' }, answer: 'b' },
    { key: 'sy-sa-seo', ids: ['sy-sa', 'sy-seo'], prompt: 'Which syllable says "seo"?', a: { ko: '사', sub: 'sa' }, b: { ko: '서', sub: 'seo' }, answer: 'b' },
    { key: 'sy-so-su', ids: ['sy-so', 'sy-su'], prompt: 'Which syllable says "su"?', a: { ko: '소', sub: 'so' }, b: { ko: '수', sub: 'su' }, answer: 'b' },
    { key: 'sy-guk-han', ids: ['sy-guk', 'sy-han'], prompt: 'Which syllable says "guk"?', a: { ko: '국', sub: 'guk' }, b: { ko: '한', sub: 'han' }, answer: 'a' },
    { key: 'bt-bang-ppang', ids: ['bt-pp', 'bt-bang'], prompt: 'Which means "bread"?', a: { ko: '방', sub: 'bang' }, b: { ko: '빵', sub: 'ppang' }, answer: 'b' },
    { key: 'bt-dal-ttal', ids: ['bt-tt', 'sy-dal'], prompt: 'Which means "daughter"?', a: { ko: '달', sub: 'dal (moon)' }, b: { ko: '딸', sub: 'ttal' }, answer: 'b' },
    { key: 'bt-sada-ssada', ids: ['bt-ss', 'm-buy'], prompt: 'Which means "to buy"?', a: { ko: '사다', sub: 'sada' }, b: { ko: '싸다', sub: 'ssada (cheap)' }, answer: 'a' },
    { key: 'bt-bap-bam', ids: ['bt-bap', 'bt-bam'], prompt: 'Which is "cooked rice / meal"?', a: { ko: '밥', sub: 'bap' }, b: { ko: '밤', sub: 'bam (night)' }, answer: 'a' },
    { key: 'i-pull-push', ids: ['i-pull', 'i-push'], prompt: 'Which means "PULL"?', a: { ko: '미세요', sub: 'push' }, b: { ko: '당기세요', sub: 'pull' }, answer: 'b' },
    { key: 'p-must-want', ids: ['p-must', 'p-want'], prompt: 'Which means "I have to go"?', a: { ko: '가야 해요', sub: 'must go' }, b: { ko: '가고 싶어요', sub: 'want to go' }, answer: 'a' },
    { key: 's-thx-ok', ids: ['s-thx', 's-ok'], prompt: 'Which means "It’s okay"?', a: { ko: '감사합니다', sub: 'thank you' }, b: { ko: '괜찮아요', sub: 'it’s okay' }, answer: 'b' }
  ];

  function getConfusionForCard(cardId) {
    if (!cardId) return null;
    return CONFUSION_PAIRS.find(function (cp) {
      return cp.ids.indexOf(cardId) !== -1;
    }) || null;
  }

  function getWildSignForCards(recentIds, usedSignIds, stageId) {
    const recent = recentIds || [];
    const used = usedSignIds || {};
    for (let i = 0; i < WILD_SIGNS.length; i++) {
      const w = WILD_SIGNS[i];
      if (used[w.id]) continue;
      if (w.triggers.some(function (tid) { return recent.indexOf(tid) !== -1; })) {
        return w;
      }
    }
    // Fallback matched to current stage if no recent trigger hit yet
    const stageCards = getCardsForStage(stageId).map(function (c) { return c.id; });
    for (let i = 0; i < WILD_SIGNS.length; i++) {
      const w = WILD_SIGNS[i];
      if (used[w.id]) continue;
      if (w.triggers.some(function (tid) { return stageCards.indexOf(tid) !== -1; })) {
        return w;
      }
    }
    return null;
  }

  const CONSONANT_FAMILIES = [
    ['ㄱ', 'ㄲ', 'ㅋ'],
    ['ㄷ', 'ㄸ', 'ㅌ'],
    ['ㅂ', 'ㅃ', 'ㅍ'],
    ['ㅅ', 'ㅆ'],
    ['ㅈ', 'ㅉ', 'ㅊ']
  ];

  function sameConsonantFamily(c1, c2) {
    if (!c1 || !c2 || c1 === c2) return false;
    return CONSONANT_FAMILIES.some(function (fam) {
      return fam.indexOf(c1) !== -1 && fam.indexOf(c2) !== -1;
    });
  }

  function hangulSimilarity(koA, koB) {
    const a = String(koA || '').trim();
    const b = String(koB || '').trim();
    if (!a || !b || a === b) return 0;
    const pa = decomposeHangul(a);
    const pb = decomposeHangul(b);
    if (!pa.length || !pb.length) return 0;
    let score = 0;
    if (Math.abs(a.length - b.length) === 0) score += 2;
    else if (Math.abs(a.length - b.length) === 1) score += 1;

    const minLen = Math.min(pa.length, pb.length);
    for (let i = 0; i < minLen; i++) {
      const xa = pa[i];
      const xb = pb[i];
      if (xa.ch === xb.ch) score += 3;
      if (xa.L && xb.L && xa.L === xb.L) score += 2;
      else if (sameConsonantFamily(xa.L, xb.L)) score += 2.5;
      if (xa.V && xb.V && xa.V === xb.V) score += 2;
      if (xa.T && xb.T && xa.T === xb.T) score += 1.5;
    }
    return score;
  }

  function areConfusableSiblings(idA, idB) {
    if (!idA || !idB || idA === idB) return false;
    return CONFUSION_PAIRS.some(function (cp) {
      return cp.ids.indexOf(idA) !== -1 && cp.ids.indexOf(idB) !== -1;
    });
  }

  function getCasualForm(card) {
    if (!card) return null;
    return card.casual || CASUAL_MAP[card.id] || null;
  }

  const SEMANTIC_WEBS = [
    ['s-yum', 'd-spicy', 'd-sweet', 'd-cool', 'm-eat'],
    ['d-sub', 'd-exit', 'd-transfer', 'd-card', 'd-line'],
    ['d-today', 'd-tmrw', 'd-now', 'd-time'],
    ['d-ice', 'd-menu', 'd-order', 'd-pay', 'd-togo', 'd-size', 'd-shot'],
    ['s-hi', 's-thx', 's-sry', 's-ok', 's-bye'],
    ['i-pull', 'i-push', 'i-open', 'i-wait', 'i-full', 'i-soldout'],
    ['m-tired', 'm-busy', 'm-bored', 'm-happy', 'm-worry'],
    ['p-must', 'p-want', 'p-may', 'p-mustnot', 'p-try']
  ];

  function getRelatedWords(card, limit) {
    if (!card || card.isCustom) return [];
    const max = limit || 3;
    const ko = String(card.ko || '');
    const blocks = [];
    for (const ch of ko) {
      const code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3 && ch !== '다' && ch !== '요' && ch !== '하') {
        blocks.push(ch);
      }
    }

    const found = [];
    const seen = {};
    seen[card.id] = true;

    // 1. Shared Hangul morpheme/syllable block
    if (blocks.length) {
      for (let i = 0; i < CARDS.length && found.length < max; i++) {
        const cand = CARDS[i];
        if (seen[cand.id]) continue;
        if (blocks.some(function (b) { return cand.ko.indexOf(b) !== -1; })) {
          seen[cand.id] = true;
          found.push(cand);
        }
      }
    }

    // 2. Semantic family fallback
    if (found.length < max) {
      const fam = SEMANTIC_WEBS.find(function (arr) { return arr.indexOf(card.id) !== -1; });
      if (fam) {
        for (let i = 0; i < fam.length && found.length < max; i++) {
          const cid = fam[i];
          if (seen[cid]) continue;
          const match = getCardById(cid);
          if (match) {
            seen[cid] = true;
            found.push(match);
          }
        }
      }
    }
    return found;
  }

  const HANGUL_CHART = {
    basicConsonants: [
      { ch: 'ㄱ', rom: 'g / k', name: 'giyeok', tip: 'Soft g at start, k at end', cardId: 'c-g' },
      { ch: 'ㄴ', rom: 'n', name: 'nieun', tip: 'L-corner like a nose', cardId: 'c-n' },
      { ch: 'ㄷ', rom: 'd / t', name: 'digeut', tip: 'Like a doorway d', cardId: 'c-d' },
      { ch: 'ㄹ', rom: 'r / l', name: 'rieul', tip: 'Flipped r between vowels, l at end', cardId: 'c-r' },
      { ch: 'ㅁ', rom: 'm', name: 'mieum', tip: 'Square mouth m', cardId: 'c-m' },
      { ch: 'ㅂ', rom: 'b / p', name: 'bieup', tip: 'Cup/bucket shape b', cardId: 'c-b' },
      { ch: 'ㅅ', rom: 's / sh', name: 'siot', tip: 'Softens to sh before ㅣ', cardId: 'c-s' },
      { ch: 'ㅇ', rom: 'silent / ng', name: 'ieung', tip: 'Silent at top, -ng at bottom', cardId: 'c-ng' },
      { ch: 'ㅈ', rom: 'j', name: 'jieut', tip: 'Soft j sound', cardId: 'c-j' },
      { ch: 'ㅊ', rom: 'ch', name: 'chieut', tip: 'ㅈ + top hat = aspirated ch', cardId: 'c-ch' },
      { ch: 'ㅋ', rom: 'k', name: 'kieuk', tip: 'ㄱ + bar = strong breath k', cardId: 'c-k' },
      { ch: 'ㅌ', rom: 't', name: 'tieut', tip: 'ㄷ + bar = strong breath t', cardId: 'c-t' },
      { ch: 'ㅍ', rom: 'p', name: 'pieup', tip: 'Strong breath p', cardId: 'c-p' },
      { ch: 'ㅎ', rom: 'h', name: 'hieut', tip: 'Person with hat = h', cardId: 'c-h' }
    ],
    tenseConsonants: [
      { ch: 'ㄲ', rom: 'kk', name: 'ssang-giyeok', tip: 'Tight un-breathed kk (콩 vs 공)', speak: '까' },
      { ch: 'ㄸ', rom: 'tt', name: 'ssang-digeut', tip: 'Tight un-breathed tt (딸)', speak: '따' },
      { ch: 'ㅃ', rom: 'pp', name: 'ssang-bieup', tip: 'Tight un-breathed pp (빵)', speak: '빠' },
      { ch: 'ㅆ', rom: 'ss', name: 'ssang-siot', tip: 'Sharp un-breathed ss (싸다)', speak: '싸' },
      { ch: 'ㅉ', rom: 'jj', name: 'ssang-jieut', tip: 'Tight un-breathed jj (짜다)', speak: '짜' }
    ],
    basicVowels: [
      { ch: 'ㅏ', rom: 'a', tip: 'Points right: "ah"', cardId: 'v-a' },
      { ch: 'ㅑ', rom: 'ya', tip: 'Two strokes right: "yah"', cardId: 'v-ya' },
      { ch: 'ㅓ', rom: 'eo', tip: 'Points left: "uh"', cardId: 'v-eo' },
      { ch: 'ㅕ', rom: 'yeo', tip: 'Two strokes left: "yuh"', cardId: 'v-yeo' },
      { ch: 'ㅗ', rom: 'o', tip: 'Points up: rounded "oh"', cardId: 'v-o' },
      { ch: 'ㅛ', rom: 'yo', tip: 'Two strokes up: "yoh"', cardId: 'v-yo' },
      { ch: 'ㅜ', rom: 'u', tip: 'Points down: "oo"', cardId: 'v-u' },
      { ch: 'ㅠ', rom: 'yu', tip: 'Two strokes down: "yoo"', cardId: 'v-yu' },
      { ch: 'ㅡ', rom: 'eu', tip: 'Flat smile: "eu"', cardId: 'v-eu' },
      { ch: 'ㅣ', rom: 'i', tip: 'Vertical line: "ee"', cardId: 'v-i' }
    ],
    compoundVowels: [
      { ch: 'ㅐ', rom: 'ae', tip: 'H-shape: "eh"', cardId: 'v-ae' },
      { ch: 'ㅔ', rom: 'e', tip: 'ㅓ + ㅣ: "eh"', cardId: 'v-e' },
      { ch: 'ㅘ', rom: 'wa', tip: 'ㅗ + ㅏ combined: "wa"', speak: '와' },
      { ch: 'ㅝ', rom: 'wo', tip: 'ㅜ + ㅓ combined: "wo"', speak: '워' },
      { ch: 'ㅢ', rom: 'ui', tip: 'ㅡ + ㅣ combined: "eui"', speak: '의' }
    ]
  };

  const JAMO_NAMES = {
    'ㄱ': { name: 'giyeok', koName: '기역', rom: 'g / k', kind: 'Consonant' },
    'ㄲ': { name: 'ssang-giyeok', koName: '쌍기역', rom: 'kk', kind: 'Tense Consonant' },
    'ㄴ': { name: 'nieun', koName: '니은', rom: 'n', kind: 'Consonant' },
    'ㄷ': { name: 'digeut', koName: '디귿', rom: 'd / t', kind: 'Consonant' },
    'ㄸ': { name: 'ssang-digeut', koName: '쌍디귿', rom: 'tt', kind: 'Tense Consonant' },
    'ㄹ': { name: 'rieul', koName: '리을', rom: 'r / l', kind: 'Consonant' },
    'ㅁ': { name: 'mieum', koName: '미음', rom: 'm', kind: 'Consonant' },
    'ㅂ': { name: 'bieup', koName: '비읍', rom: 'b / p', kind: 'Consonant' },
    'ㅃ': { name: 'ssang-bieup', koName: '쌍비읍', rom: 'pp', kind: 'Tense Consonant' },
    'ㅅ': { name: 'siot', koName: '시옷', rom: 's / sh', kind: 'Consonant' },
    'ㅆ': { name: 'ssang-siot', koName: '쌍시옷', rom: 'ss', kind: 'Tense Consonant' },
    'ㅇ': { name: 'ieung', koName: '이응', rom: 'silent / -ng', kind: 'Consonant' },
    'ㅈ': { name: 'jieut', koName: '지읒', rom: 'j', kind: 'Consonant' },
    'ㅉ': { name: 'ssang-jieut', koName: '쌍지읒', rom: 'jj', kind: 'Tense Consonant' },
    'ㅊ': { name: 'chieut', koName: '치읓', rom: 'ch', kind: 'Consonant' },
    'ㅋ': { name: 'kieuk', koName: '키읔', rom: 'k', kind: 'Consonant' },
    'ㅌ': { name: 'tieut', koName: '티읕', rom: 't', kind: 'Consonant' },
    'ㅍ': { name: 'pieup', koName: '피읖', rom: 'p', kind: 'Consonant' },
    'ㅎ': { name: 'hieut', koName: '히읗', rom: 'h', kind: 'Consonant' },
    'ㅏ': { name: 'a', koName: '아', rom: 'a · "ah"', kind: 'Vowel' },
    'ㅐ': { name: 'ae', koName: '애', rom: 'ae · "eh"', kind: 'Compound Vowel' },
    'ㅑ': { name: 'ya', koName: '야', rom: 'ya · "yah"', kind: 'Vowel' },
    'ㅒ': { name: 'yae', koName: '얘', rom: 'yae', kind: 'Compound Vowel' },
    'ㅓ': { name: 'eo', koName: '어', rom: 'eo · "uh"', kind: 'Vowel' },
    'ㅔ': { name: 'e', koName: '에', rom: 'e · "eh"', kind: 'Compound Vowel' },
    'ㅕ': { name: 'yeo', koName: '여', rom: 'yeo · "yuh"', kind: 'Vowel' },
    'ㅖ': { name: 'ye', koName: '예', rom: 'ye', kind: 'Compound Vowel' },
    'ㅗ': { name: 'o', koName: '오', rom: 'o · "oh"', kind: 'Vowel' },
    'ㅘ': { name: 'wa', koName: '와', rom: 'wa', kind: 'Compound Vowel' },
    'ㅙ': { name: 'wae', koName: '왜', rom: 'wae', kind: 'Compound Vowel' },
    'ㅚ': { name: 'oe', koName: '외', rom: 'oe', kind: 'Compound Vowel' },
    'ㅛ': { name: 'yo', koName: '요', rom: 'yo · "yoh"', kind: 'Vowel' },
    'ㅜ': { name: 'u', koName: '우', rom: 'u · "oo"', kind: 'Vowel' },
    'ㅝ': { name: 'wo', koName: '워', rom: 'wo', kind: 'Compound Vowel' },
    'ㅞ': { name: 'we', koName: '웨', rom: 'we', kind: 'Compound Vowel' },
    'ㅟ': { name: 'wi', koName: '위', rom: 'wi', kind: 'Compound Vowel' },
    'ㅠ': { name: 'yu', koName: '유', rom: 'yu · "yoo"', kind: 'Vowel' },
    'ㅡ': { name: 'eu', koName: '으', rom: 'eu', kind: 'Vowel' },
    'ㅢ': { name: 'ui', koName: '의', rom: 'ui / eui', kind: 'Compound Vowel' },
    'ㅣ': { name: 'i', koName: '이', rom: 'i · "ee"', kind: 'Vowel' }
  };

  function getJamoInfo(ch) {
    return JAMO_NAMES[ch] || null;
  }

  function isMathCard(card) {
    return Boolean(card && (card.isMath || String(card.stage || '').indexOf('math-') === 0));
  }

  global.SseukCurriculum = {
    TIERS: TIERS,
    STAGES: STAGES,
    CARDS: CARDS,
    isMathCard: isMathCard,
    MINIMAL_PAIRS: MINIMAL_PAIRS,
    BUILDER_DRILLS: BUILDER_DRILLS,
    PLACEMENT_QUESTIONS: PLACEMENT_QUESTIONS,
    WILD_SIGNS: WILD_SIGNS,
    CONFUSION_PAIRS: CONFUSION_PAIRS,
    HANGUL_CHART: HANGUL_CHART,
    JAMO_NAMES: JAMO_NAMES,
    getJamoInfo: getJamoInfo,
    hangulCompose: hangulCompose,
    decomposeHangul: decomposeHangul,
    hangulSimilarity: hangulSimilarity,
    areConfusableSiblings: areConfusableSiblings,
    getCasualForm: getCasualForm,
    getRelatedWords: getRelatedWords,
    scorePlacement: scorePlacement,
    getStage: getStage,
    getTier: getTier,
    getCardsForStage: getCardsForStage,
    getCardById: getCardById,
    getSpeakText: getSpeakText,
    findCardByKo: findCardByKo,
    getConfusionForCard: getConfusionForCard,
    getWildSignForCards: getWildSignForCards,
    explainCard: explainCard
  };
})(window);
