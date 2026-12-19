// Sseuk (쓱) — 18 Language Profiles × 3 Learner Levels (54 Tailored Drills)
(function (global) {
  'use strict';

  const LEVEL_META = [
    { id: 'beginner', label: 'Beginner' },
    { id: 'intermediate', label: 'Intermediate' },
    { id: 'advanced', label: 'Advanced' }
  ];

  const LANGUAGES = [
    {
      id: 'ko',
      english: 'Korean',
      native: '한국어',
      bcp47: 'ko-KR',
      status: 'active',
      levels: {
        beginner: {
          badge: 'Beginner',
          featureName: 'Hangul Syllable Builder',
          featureShort: 'Assemble consonants + vowels into blocks (ㅎ + ㅏ → 하) and master batchim finals.',
          drill: {
            kind: 'compose',
            title: 'Hangul Syllable Builder',
            prompt: 'Build the syllable "ha"',
            leftLabel: 'Initial',
            rightLabel: 'Vowel',
            leftOptions: ['ㄱ', 'ㅎ', 'ㅁ'],
            rightOptions: ['ㅏ', 'ㅓ', 'ㅗ'],
            targetLeft: 'ㅎ',
            targetRight: 'ㅏ',
            result: '하',
            reading: 'ha',
            explain: 'Initial ㅎ (h) + vowel ㅏ (a) combine into the block 하.',
            speakText: '하'
          }
        },
        intermediate: {
          badge: 'Intermediate',
          featureName: 'Speech-Level & Particle Shift',
          featureShort: 'Pick natural polite vs casual endings (-아/어요 vs 반말) and topic/subject particles.',
          drill: {
            kind: 'pick',
            title: 'Speech-Level Shift',
            prompt: '"I\'m going home" — speaking casually to a close friend',
            options: [
              { label: '집에 가', sub: '반말 (casual)' },
              { label: '집에 가요', sub: '해요체 (polite)' },
              { label: '집에 갑니다', sub: '합쇼체 (formal)' }
            ],
            answer: '집에 가',
            explain: 'With close friends use 반말 (집에 가); with strangers or coworkers add -요 (집에 가요).',
            speakText: '집에 가'
          }
        },
        advanced: {
          badge: 'Advanced',
          featureName: 'Nuance & Idiom Duel',
          featureShort: 'Spot natural Korean idioms, K-drama reactions, and subtle emotional nuance.',
          drill: {
            kind: 'pick',
            title: 'Nuance & Idiom Duel',
            prompt: 'Which expression means "good at reading the room / socially perceptive"?',
            options: [
              { label: '눈치가 빠르다', sub: 'quick-witted' },
              { label: '눈이 크다', sub: 'big eyes' },
              { label: '눈을 감다', sub: 'close eyes' }
            ],
            answer: '눈치가 빠르다',
            explain: '눈치 (nunchi) is social awareness — 눈치가 빠르다 means reading the room effortlessly.',
            speakText: '눈치가 빠르다'
          }
        }
      }
    }
  ];

  // Attach sampleDrill alias on each language for backward compatibility
  LANGUAGES.forEach(function (l) {
    l.sampleDrill = l.levels.beginner.drill;
    l.featureName = l.levels.beginner.featureName;
    l.featureShort = l.levels.beginner.featureShort;
  });

  function getLanguage(id) {
    return LANGUAGES.find(function (l) { return l.id === id; }) || null;
  }

  function getLevelFeature(langId, levelKey) {
    const lang = getLanguage(langId);
    if (!lang || !lang.levels) return null;
    return lang.levels[levelKey] || lang.levels.beginner;
  }

  function formatLanguageLabel(lang) {
    if (!lang) return '';
    return lang.english === lang.native ? lang.english : (lang.english + ' · ' + lang.native);
  }

  function stripClozeForDisplay(text) {
    return String(text || '')
      .replace(/\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g, function (_, ans, hint) {
        return hint ? ('[' + hint + ']') : '[...]';
      })
      .trim();
  }

  function generateDrillForCustomCard(deck, card, allCards) {
    if (!card) return null;
    const langId = deck && deck.langId ? deck.langId : '';
    const frontClean = stripClozeForDisplay(card.ko || '');

    // Chinese tone contour drill if pinyin has tone numbers or tone marks
    if ((langId === 'zh-Hans' || langId === 'zh-Hant') && card.rom) {
      const rom = String(card.rom);
      let tone = '';
      if (/[āēīōūǖ]|1\b/.test(rom)) tone = '1st ¯';
      else if (/[áéíóúǘ]|2\b/.test(rom)) tone = '2nd ˊ';
      else if (/[ǎěǐǒǔǚ]|3\b/.test(rom)) tone = '3rd ˇ';
      else if (/[àèìòùǜ]|4\b/.test(rom)) tone = '4th ˋ';
      if (tone) {
        return {
          kind: 'pick',
          title: 'Tone Contour Check',
          prompt: frontClean + ' — which tone?',
          options: [
            { label: '1st ¯', sub: 'high flat' },
            { label: '2nd ˊ', sub: 'rising' },
            { label: '3rd ˇ', sub: 'dipping' },
            { label: '4th ˋ', sub: 'falling' }
          ],
          answer: tone,
          explain: frontClean + ' (' + rom + ') = ' + card.en,
          speakText: frontClean
        };
      }
    }

    // Article snap for Spanish / French / German / Italian
    const articleSets = {
      es: ['el', 'la', 'los', 'las'],
      fr: ['le', 'la', "l'", 'les'],
      de: ['der', 'die', 'das'],
      it: ['il', 'lo', 'la', "l'"]
    };
    if (articleSets[langId]) {
      const m = frontClean.match(/^(el|la|los|las|le|l'|les|der|die|das|il|lo)\s+(.+)$/i);
      if (m) {
        const art = m[1].toLowerCase();
        const noun = m[2];
        const choices = articleSets[langId].slice(0, 3);
        if (choices.indexOf(art) < 0) choices[2] = art;
        return {
          kind: 'pick',
          title: 'Article & Gender Snap',
          prompt: '___ ' + noun + ' (' + card.en + ')',
          options: choices.map(function (c) { return { label: c, sub: '' }; }),
          answer: art,
          explain: art + ' ' + noun + ' — ' + card.en,
          speakText: frontClean
        };
      }
    }

    // Turkish plural vowel harmony check
    if (langId === 'tr') {
      const m = frontClean.match(/^(.+?)(ler|lar)$/i);
      if (m && m[1].length >= 2) {
        const suf = '-' + m[2].toLowerCase();
        return {
          kind: 'pick',
          title: 'Vowel Harmony Check',
          prompt: m[1] + ' + ___ (' + card.en + ')',
          options: [
            { label: '-ler', sub: 'front vowel' },
            { label: '-lar', sub: 'back vowel' }
          ],
          answer: suf,
          explain: frontClean + ' follows Turkish 2-way vowel harmony.',
          speakText: frontClean
        };
      }
    }

    // Universal Quick Recall Poll for any deck
    const pool = (allCards || []).filter(function (c) {
      return c && c.id !== card.id && c.en && c.en !== card.en;
    });
    if (pool.length >= 2) {
      const shuffled = pool.slice().sort(function () { return 0.5 - Math.random(); });
      const opts = [card.en, shuffled[0].en, shuffled[1].en]
        .sort(function () { return 0.5 - Math.random(); })
        .map(function (txt) { return { label: txt, sub: '' }; });
      return {
        kind: 'pick',
        title: 'Quick Recall',
        prompt: frontClean,
        options: opts,
        answer: card.en,
        explain: frontClean + ' → ' + card.en,
        speakText: langId ? frontClean : ''
      };
    }

    return null;
  }

  const UNIVERSAL_THEME_IDS = [
    'aurora-dyn',
    'cosmos-dyn',
    'clouds-dyn',
    'jelly-dyn',
    'obsidian',
    'blueprint',
    'lavender',
    'ivory-grid'
  ];

  function isUniversalTheme(themeId) {
    return UNIVERSAL_THEME_IDS.indexOf(themeId) !== -1;
  }

  const THEME_LOCALIZATIONS = {
    ko: {
      'snow-dyn': 'Seoul Snow', 'marine-dyn': 'Jeju Reef', 'sakura-dyn': 'Yeouido Blossoms',
      'koi-dyn': 'Changdeok Koi', 'lantern-dyn': 'Jinju Lanterns', 'autumn-dyn': 'Ginkgo Leaves',
      'firefly-dyn': 'Muju Fireflies', 'rain-dyn': 'Gangnam Neon', 'butterfly-dyn': 'Seorak Wings',
      'cafe-dyn': 'Hongdae Cafe', 'dandelion-dyn': 'Namsan Breeze', 'ember-dyn': 'Ondol Hearth',
      'hanriver-dyn': 'Han River', 'bamboo-dyn': 'Damyang Bamboo',
      'hanji': 'Hanji Paper', 'wood': 'Hanok Wood', 'hinoki': 'Pine Timber',
      'celadon': 'Goryeo Celadon', 'slate': 'Changhoji Slate', 'rose': 'Mugunghwa Blush',
      'terracotta': 'Onggi Clay', 'sagepaper': 'Boseong Tea',
      'jeju': 'Jeju Basalt', 'seoul-dusk': 'Namsan Dusk', 'busan': 'Busan Cove',
      'milk-tea': 'Dalgona Latte', 'plum': 'Maesil Plum', 'moss': 'Jirisan Moss'
    },
    ja: {
      'snow-dyn': 'Sapporo Snow', 'marine-dyn': 'Okinawa Reef', 'sakura-dyn': 'Kyoto Sakura',
      'koi-dyn': 'Nijo Koi', 'lantern-dyn': 'Obon Lanterns', 'autumn-dyn': 'Kyoto Momiji',
      'firefly-dyn': 'Hotaru Woods', 'rain-dyn': 'Shibuya Rain', 'butterfly-dyn': 'Nara Wings',
      'cafe-dyn': 'Kissaten Rain', 'dandelion-dyn': 'Kamakura Breeze', 'ember-dyn': 'Irori Hearth',
      'hanriver-dyn': 'Sumida River', 'bamboo-dyn': 'Arashiyama',
      'hanji': 'Washi Paper', 'wood': 'Sugi Wood', 'hinoki': 'Hinoki Cedar',
      'celadon': 'Oribe Glaze', 'slate': 'Shoji Slate', 'rose': 'Sakura Washi',
      'terracotta': 'Bizen Clay', 'sagepaper': 'Uji Matcha',
      'jeju': 'Fuji Basalt', 'seoul-dusk': 'Gion Dusk', 'busan': 'Seto Cove',
      'milk-tea': 'Hojicha Latte', 'plum': 'Ume Plum', 'moss': 'Saihoji Moss'
    },
    'zh-Hans': {
      'snow-dyn': 'Harbin Snow', 'marine-dyn': 'Sanya Reef', 'sakura-dyn': 'Wuhan Cherry',
      'koi-dyn': 'Suzhou Koi', 'lantern-dyn': 'Yuanxiao Lanterns', 'autumn-dyn': 'Fragrant Hills',
      'firefly-dyn': 'Yunnan Fireflies', 'rain-dyn': 'Chongqing Neon', 'butterfly-dyn': 'Dali Wings',
      'cafe-dyn': 'Shanghai Cafe', 'dandelion-dyn': 'Lijiang Breeze', 'ember-dyn': 'Tea Brazier',
      'hanriver-dyn': 'Huangpu River', 'bamboo-dyn': 'Guilin Bamboo',
      'hanji': 'Xuan Paper', 'wood': 'Rosewood', 'hinoki': 'Camphor Wood',
      'celadon': 'Imperial Jade', 'slate': 'Suzhou Slate', 'rose': 'Peony Blush',
      'terracotta': 'Yixing Clay', 'sagepaper': 'Longjing Tea',
      'jeju': 'Taishan Stone', 'seoul-dusk': 'West Lake Dusk', 'busan': 'Xiamen Cove',
      'milk-tea': 'Milk Tea', 'plum': 'Suancai Plum', 'moss': 'Huangshan Moss'
    },
    'zh-Hant': {
      'snow-dyn': 'Hehuanshan Snow', 'marine-dyn': 'Kenting Reef', 'sakura-dyn': 'Yangmingshan',
      'koi-dyn': 'Lin Garden Koi', 'lantern-dyn': 'Pingxi Lanterns', 'autumn-dyn': 'Alishan Maple',
      'firefly-dyn': 'Sun Moon Fireflies', 'rain-dyn': 'Ximending Neon', 'butterfly-dyn': 'Meinong Wings',
      'cafe-dyn': 'Taipei Tea House', 'dandelion-dyn': 'Qingjing Breeze', 'ember-dyn': 'Charcoal Kettle',
      'hanriver-dyn': 'Tamsui River', 'bamboo-dyn': 'Xitou Bamboo',
      'hanji': 'Xuan Paper', 'wood': 'Cypress Wood', 'hinoki': 'Alishan Cedar',
      'celadon': 'Celadon Jade', 'slate': 'Jiufen Slate', 'rose': 'Plum Blossom',
      'terracotta': 'Yingge Clay', 'sagepaper': 'Oolong Paper',
      'jeju': 'Taroko Marble', 'seoul-dusk': 'Taipei Dusk', 'busan': 'Hualien Cove',
      'milk-tea': 'Boba Latte', 'plum': 'Meizi Plum', 'moss': 'Alishan Moss'
    },
    es: {
      'snow-dyn': 'Sierra Nevada', 'marine-dyn': 'Mediterranean', 'sakura-dyn': 'Jerte Blossoms',
      'koi-dyn': 'Alcázar Pond', 'lantern-dyn': 'Feria Lanterns', 'autumn-dyn': 'Retiro Autumn',
      'firefly-dyn': 'Pyrenees Glow', 'rain-dyn': 'Gran Vía Rain', 'butterfly-dyn': 'Andalusian Wings',
      'cafe-dyn': 'Madrid Cafe', 'dandelion-dyn': 'Castile Breeze', 'ember-dyn': 'Andalusian Hearth',
      'hanriver-dyn': 'Guadalquivir', 'bamboo-dyn': 'Andalusian Reed',
      'hanji': 'Toledo Paper', 'wood': 'Olive Wood', 'hinoki': 'Castile Pine',
      'celadon': 'Alhambra Tile', 'slate': 'Segovia Slate', 'rose': 'Seville Rose',
      'terracotta': 'Seville Clay', 'sagepaper': 'Olive Leaf',
      'jeju': 'Canary Basalt', 'seoul-dusk': 'Alhambra Dusk', 'busan': 'Costa Brava',
      'milk-tea': 'Café con Leche', 'plum': 'Rioja Wine', 'moss': 'Asturias Moss'
    },
    fr: {
      'snow-dyn': 'Chamonix Snow', 'marine-dyn': 'Calanques Reef', 'sakura-dyn': 'Parisian Spring',
      'koi-dyn': 'Giverny Pond', 'lantern-dyn': 'Lyon Lights', 'autumn-dyn': 'Loire Autumn',
      'firefly-dyn': 'Fontainebleau Glow', 'rain-dyn': 'Montmartre Rain', 'butterfly-dyn': 'Provence Wings',
      'cafe-dyn': 'Parisian Cafe', 'dandelion-dyn': 'Loire Breeze', 'ember-dyn': 'Château Hearth',
      'hanriver-dyn': 'La Seine', 'bamboo-dyn': 'Provence Reed',
      'hanji': 'Arches Paper', 'wood': 'French Oak', 'hinoki': 'Vosges Pine',
      'celadon': 'Limoges Celadon', 'slate': 'Angers Slate', 'rose': 'Rose Macaron',
      'terracotta': 'Provence Clay', 'sagepaper': 'Sage Linen',
      'jeju': 'Auvergne Basalt', 'seoul-dusk': 'Paris Twilight', 'busan': 'Côte d\'Azur',
      'milk-tea': 'Café Crème', 'plum': 'Bordeaux Plum', 'moss': 'Normandy Moss'
    },
    de: {
      'snow-dyn': 'Alpine Snow', 'marine-dyn': 'North Sea Reef', 'sakura-dyn': 'Bonn Blossoms',
      'koi-dyn': 'Sanssouci Pond', 'lantern-dyn': 'St. Martin Lights', 'autumn-dyn': 'Bavarian Fall',
      'firefly-dyn': 'Black Forest Glow', 'rain-dyn': 'Berlin Neon', 'butterfly-dyn': 'Bavarian Wings',
      'cafe-dyn': 'Vienna Coffee', 'dandelion-dyn': 'Alpine Breeze', 'ember-dyn': 'Tirol Hearth',
      'hanriver-dyn': 'Rhine Night', 'bamboo-dyn': 'Black Forest',
      'hanji': 'Bauhaus Paper', 'wood': 'Black Forest Oak', 'hinoki': 'Alpine Pine',
      'celadon': 'Meissen Glaze', 'slate': 'Mosel Slate', 'rose': 'Rosengarten',
      'terracotta': 'Rhenish Clay', 'sagepaper': 'Linden Leaf',
      'jeju': 'Eifel Basalt', 'seoul-dusk': 'Heidelberg Dusk', 'busan': 'Baltic Cove',
      'milk-tea': 'Milchkaffee', 'plum': 'Zwetschge Plum', 'moss': 'Spreewald Moss'
    },
    it: {
      'snow-dyn': 'Dolomites Snow', 'marine-dyn': 'Amalfi Coast', 'sakura-dyn': 'Rome Spring',
      'koi-dyn': 'Boboli Pond', 'lantern-dyn': 'Venice Lights', 'autumn-dyn': 'Tuscany Autumn',
      'firefly-dyn': 'Umbria Fireflies', 'rain-dyn': 'Milan Neon', 'butterfly-dyn': 'Sicilian Wings',
      'cafe-dyn': 'Roman Espresso', 'dandelion-dyn': 'Tuscany Breeze', 'ember-dyn': 'Tuscan Hearth',
      'hanriver-dyn': 'Grand Canal', 'bamboo-dyn': 'Umbria Cypress',
      'hanji': 'Fabriano Paper', 'wood': 'Olive Timber', 'hinoki': 'Alpine Larch',
      'celadon': 'Majolica Tile', 'slate': 'Liguria Slate', 'rose': 'Verona Blush',
      'terracotta': 'Siena Clay', 'sagepaper': 'Tuscany Olive',
      'jeju': 'Etna Basalt', 'seoul-dusk': 'Florence Dusk', 'busan': 'Capri Cove',
      'milk-tea': 'Cappuccino', 'plum': 'Chianti Plum', 'moss': 'Piedmont Moss'
    },
    pt: {
      'snow-dyn': 'Serra da Estrela', 'marine-dyn': 'Rio Reef', 'sakura-dyn': 'Lisbon Jacaranda',
      'koi-dyn': 'Sintra Pond', 'lantern-dyn': 'São João Lights', 'autumn-dyn': 'Douro Autumn',
      'firefly-dyn': 'Pantanal Glow', 'rain-dyn': 'São Paulo Neon', 'butterfly-dyn': 'Amazon Wings',
      'cafe-dyn': 'Chiado Cafe', 'dandelion-dyn': 'Alentejo Breeze', 'ember-dyn': 'Sertão Bonfire',
      'hanriver-dyn': 'Tagus River', 'bamboo-dyn': 'Amazon Canopy',
      'hanji': 'Lisbon Paper', 'wood': 'Brazilian Rosewood', 'hinoki': 'Sintra Pine',
      'celadon': 'Azulejo Glaze', 'slate': 'Porto Slate', 'rose': 'Ipanema Blush',
      'terracotta': 'Alentejo Clay', 'sagepaper': 'Mint Verbena',
      'jeju': 'Azores Basalt', 'seoul-dusk': 'Fado Twilight', 'busan': 'Algarve Cove',
      'milk-tea': 'Galão Latte', 'plum': 'Port Wine', 'moss': 'Madeira Moss'
    },
    en: {
      'snow-dyn': 'Vermont Snow', 'marine-dyn': 'Cornwall Reef', 'sakura-dyn': 'D.C. Blossoms',
      'koi-dyn': 'Kew Gardens Pond', 'lantern-dyn': 'Harbor Lights', 'autumn-dyn': 'New England Fall',
      'firefly-dyn': 'Appalachian Glow', 'rain-dyn': 'NYC Neon', 'butterfly-dyn': 'Cotswold Wings',
      'cafe-dyn': 'London Bookshop', 'dandelion-dyn': 'Devon Breeze', 'ember-dyn': 'Highland Hearth',
      'hanriver-dyn': 'Thames Night', 'bamboo-dyn': 'Sherwood Mist',
      'hanji': 'Oxford Paper', 'wood': 'English Oak', 'hinoki': 'Scottish Pine',
      'celadon': 'Wedgwood Sage', 'slate': 'Welsh Slate', 'rose': 'Tudor Rose',
      'terracotta': 'Red Brick', 'sagepaper': 'Cotswold Sage',
      'jeju': 'Giant\'s Basalt', 'seoul-dusk': 'London Dusk', 'busan': 'Brighton Cove',
      'milk-tea': 'Oat Flat White', 'plum': 'Damson Plum', 'moss': 'Lake District Moss'
    },
    ar: {
      'snow-dyn': 'Atlas Snow', 'marine-dyn': 'Red Sea Reef', 'sakura-dyn': 'Damascus Bloom',
      'koi-dyn': 'Andalusian Fountain', 'lantern-dyn': 'Fanous Lanterns', 'autumn-dyn': 'Cedars Autumn',
      'firefly-dyn': 'Oasis Glow', 'rain-dyn': 'Dubai Neon', 'butterfly-dyn': 'Levant Wings',
      'cafe-dyn': 'Cairo Qahwa', 'dandelion-dyn': 'Desert Breeze', 'ember-dyn': 'Bedouin Hearth',
      'hanriver-dyn': 'Nile Night', 'bamboo-dyn': 'Oasis Palms',
      'hanji': 'Desert Parchment', 'wood': 'Cedar of Lebanon', 'hinoki': 'Oud Wood',
      'celadon': 'Andalusian Tile', 'slate': 'Petra Slate', 'rose': 'Taif Rose',
      'terracotta': 'Marrakech Clay', 'sagepaper': 'Mint Tea',
      'jeju': 'Harrat Basalt', 'seoul-dusk': 'Sahara Dusk', 'busan': 'Aqaba Cove',
      'milk-tea': 'Karak Chai', 'plum': 'Fig & Plum', 'moss': 'Cedar Moss'
    },
    hi: {
      'snow-dyn': 'Himalayan Snow', 'marine-dyn': 'Andaman Reef', 'sakura-dyn': 'Bengaluru Bloom',
      'koi-dyn': 'Udaipur Lotus', 'lantern-dyn': 'Diwali Lights', 'autumn-dyn': 'Kashmir Chinar',
      'firefly-dyn': 'Western Ghats Glow', 'rain-dyn': 'Mumbai Neon', 'butterfly-dyn': 'Sikkim Wings',
      'cafe-dyn': 'Monsoon Chai', 'dandelion-dyn': 'Shimla Breeze', 'ember-dyn': 'Diya Hearth',
      'hanriver-dyn': 'Ganges Dusk', 'bamboo-dyn': 'Assam Bamboo',
      'hanji': 'Handmade Kagzi', 'wood': 'Sandalwood', 'hinoki': 'Deodar Cedar',
      'celadon': 'Jaipur Glaze', 'slate': 'Udaipur Slate', 'rose': 'Jaipur Rose',
      'terracotta': 'Kulhad Clay', 'sagepaper': 'Darjeeling Leaf',
      'jeju': 'Deccan Basalt', 'seoul-dusk': 'Varanasi Dusk', 'busan': 'Goa Cove',
      'milk-tea': 'Masala Chai', 'plum': 'Jamun Plum', 'moss': 'Munnar Moss'
    },
    ru: {
      'snow-dyn': 'Moscow Snow', 'marine-dyn': 'Baikal Ice', 'sakura-dyn': 'Sochi Blossoms',
      'koi-dyn': 'Peterhof Pond', 'lantern-dyn': 'White Nights', 'autumn-dyn': 'Golden Birch',
      'firefly-dyn': 'Taiga Glow', 'rain-dyn': 'Moscow Neon', 'butterfly-dyn': 'Steppe Wings',
      'cafe-dyn': 'Nevsky Cafe', 'dandelion-dyn': 'Volga Breeze', 'ember-dyn': 'Dacha Hearth',
      'hanriver-dyn': 'Neva Night', 'bamboo-dyn': 'Taiga Pines',
      'hanji': 'Birch Bark', 'wood': 'Siberian Cedar', 'hinoki': 'Karelian Pine',
      'celadon': 'Malachite Tile', 'slate': 'Ural Slate', 'rose': 'Pavlovsk Rose',
      'terracotta': 'Gzhel Clay', 'sagepaper': 'Ivan Chai',
      'jeju': 'Kamchatka Basalt', 'seoul-dusk': 'Kremlin Dusk', 'busan': 'Black Sea Cove',
      'milk-tea': 'Raf Coffee', 'plum': 'Siberian Berry', 'moss': 'Karelia Moss'
    },
    vi: {
      'snow-dyn': 'Fansipan Frost', 'marine-dyn': 'Ha Long Bay', 'sakura-dyn': 'Da Lat Peach',
      'koi-dyn': 'Hue Lotus Pond', 'lantern-dyn': 'Hoi An Lanterns', 'autumn-dyn': 'Hanoi Autumn',
      'firefly-dyn': 'Cuc Phuong Glow', 'rain-dyn': 'Saigon Neon', 'butterfly-dyn': 'Cat Tien Wings',
      'cafe-dyn': 'Saigon Coffee', 'dandelion-dyn': 'Mekong Breeze', 'ember-dyn': 'Highland Hearth',
      'hanriver-dyn': 'Perfume River', 'bamboo-dyn': 'Mekong Bamboo',
      'hanji': 'Dó Paper', 'wood': 'Ironwood', 'hinoki': 'Da Lat Pine',
      'celadon': 'Chu Đậu Glaze', 'slate': 'Ninh Bình Slate', 'rose': 'Lotus Blush',
      'terracotta': 'Bát Tràng Clay', 'sagepaper': 'Lotus Tea',
      'jeju': 'Lý Sơn Basalt', 'seoul-dusk': 'West Lake Dusk', 'busan': 'Phú Quốc Cove',
      'milk-tea': 'Cà Phê Sữa', 'plum': 'Mận Plum', 'moss': 'Sapa Moss'
    },
    th: {
      'snow-dyn': 'Doi Inthanon Mist', 'marine-dyn': 'Andaman Reef', 'sakura-dyn': 'Chiang Mai Bloom',
      'koi-dyn': 'Sukhothai Lotus', 'lantern-dyn': 'Yi Peng Sky', 'autumn-dyn': 'Chiang Mai Gold',
      'firefly-dyn': 'Amphawa Fireflies', 'rain-dyn': 'Bangkok Neon', 'butterfly-dyn': 'Kaeng Krachan Wings',
      'cafe-dyn': 'Ari Cafe', 'dandelion-dyn': 'Pai Breeze', 'ember-dyn': 'Temple Incense',
      'hanriver-dyn': 'Chao Phraya', 'bamboo-dyn': 'Kanchanaburi',
      'hanji': 'Saa Paper', 'wood': 'Thai Teak', 'hinoki': 'Northern Pine',
      'celadon': 'Sukhothai Glaze', 'slate': 'Temple Slate', 'rose': 'Lotus Silk',
      'terracotta': 'Dan Kwian Clay', 'sagepaper': 'Pandan Leaf',
      'jeju': 'Phanom Basalt', 'seoul-dusk': 'Wat Arun Dusk', 'busan': 'Krabi Cove',
      'milk-tea': 'Thai Milk Tea', 'plum': 'Mangosteen', 'moss': 'Khao Yai Moss'
    },
    tl: {
      'snow-dyn': 'Baguio Mist', 'marine-dyn': 'Palawan Reef', 'sakura-dyn': 'Palawan Bloom',
      'koi-dyn': 'Laguna Pond', 'lantern-dyn': 'Parol Lights', 'autumn-dyn': 'Narra Gold',
      'firefly-dyn': 'Donsol Fireflies', 'rain-dyn': 'Manila Neon', 'butterfly-dyn': 'Marinduque Wings',
      'cafe-dyn': 'Kapeng Barako', 'dandelion-dyn': 'Tagaytay Breeze', 'ember-dyn': 'Fiesta Bonfire',
      'hanriver-dyn': 'Pasig Night', 'bamboo-dyn': 'Kawayan Grove',
      'hanji': 'Capiz Paper', 'wood': 'Narra Wood', 'hinoki': 'Benguet Pine',
      'celadon': 'Vigan Glaze', 'slate': 'Intramuros Slate', 'rose': 'Sampaguita Blush',
      'terracotta': 'Vigan Clay', 'sagepaper': 'Pandan Paper',
      'jeju': 'Mayon Basalt', 'seoul-dusk': 'Manila Bay Dusk', 'busan': 'Boracay Cove',
      'milk-tea': 'Taho Cream', 'plum': 'Duhat Plum', 'moss': 'Cordillera Moss'
    },
    id: {
      'snow-dyn': 'Bromo Mist', 'marine-dyn': 'Raja Ampat', 'sakura-dyn': 'Bogor Bloom',
      'koi-dyn': 'Taman Tirta Koi', 'lantern-dyn': 'Borobudur Sky', 'autumn-dyn': 'Java Autumn',
      'firefly-dyn': 'Ubud Fireflies', 'rain-dyn': 'Jakarta Neon', 'butterfly-dyn': 'Bantimurung Wings',
      'cafe-dyn': 'Jogja Kopi', 'dandelion-dyn': 'Dieng Breeze', 'ember-dyn': 'Pendopo Hearth',
      'hanriver-dyn': 'Musi River', 'bamboo-dyn': 'Ubud Bamboo',
      'hanji': 'Dluwang Paper', 'wood': 'Java Teak', 'hinoki': 'Sumatra Pine',
      'celadon': 'Cirebon Glaze', 'slate': 'Merapi Slate', 'rose': 'Bali Hibiscus',
      'terracotta': 'Kasongan Clay', 'sagepaper': 'Pandan Leaf',
      'jeju': 'Krakatoa Basalt', 'seoul-dusk': 'Uluwatu Dusk', 'busan': 'Lombok Cove',
      'milk-tea': 'Kopi Susu', 'plum': 'Manggis Plum', 'moss': 'Cibodas Moss'
    },
    tr: {
      'snow-dyn': 'Uludağ Snow', 'marine-dyn': 'Aegean Reef', 'sakura-dyn': 'Emirgan Tulips',
      'koi-dyn': 'Topkapı Pond', 'lantern-dyn': 'Cappadocia Sky', 'autumn-dyn': 'Anatolia Fall',
      'firefly-dyn': 'Kaçkar Glow', 'rain-dyn': 'Taksim Neon', 'butterfly-dyn': 'Konya Wings',
      'cafe-dyn': 'Istanbul Çay', 'dandelion-dyn': 'Aegean Breeze', 'ember-dyn': 'Bazaar Brazier',
      'hanriver-dyn': 'Bosphorus', 'bamboo-dyn': 'Black Sea Woods',
      'hanji': 'Ebru Paper', 'wood': 'Anatolian Walnut', 'hinoki': 'Taurus Cedar',
      'celadon': 'Iznik Tile', 'slate': 'Mardin Slate', 'rose': 'Isparta Rose',
      'terracotta': 'Avanos Clay', 'sagepaper': 'Adaçayı Sage',
      'jeju': 'Nemrut Basalt', 'seoul-dusk': 'Galata Dusk', 'busan': 'Antalya Cove',
      'milk-tea': 'Sahlep Latte', 'plum': 'Mürdüm Plum', 'moss': 'Rize Moss'
    }
  };

  // Distinct per-language visual & architectural profiles for all 28 cultural themes
  const LANG_VISUAL_PROFILES = {
    ko: {
      snow: { horizon: 'namsan', sky: ['#0f213d', '#0b162a', '#070d1a'], glow: 'rgba(147,197,253,0.16)', flake: '#f0f9ff', star: '#e0f2fe', wind: 0, mist: false, sw: ['#e0f2fe', '#3b82f6'] },
      marine: { sky: ['#06354d', '#031b2c', '#020e18'], surf: '125,211,252', ray: '125,211,252', fish: ['#38bdf8', '#fbbf24', '#fb7185', '#2dd4bf'], kelp: '4,34,42', sw: ['#22d3ee', '#0284c7'] },
      sakura: { sky: ['#441936', '#1d0c19', '#11060e'], petals: ['#fbcfe8', '#f9a8d4', '#ffe4e6'], branch: 'rgba(42,16,36,0.72)', wind: 0, sw: ['#f9a8d4', '#fb7185'] },
      koi: { sky: ['#113834', '#081c1a', '#05110f'], fish: ['#fb923c', '#f8fafc', '#f97316', '#fca5a5'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#113834'] },
      lantern: { sky: ['#161830', '#101020', '#1b1218'], shape: 'kongming', pal: [['#fffbeb', '#fde047', '#fb923c', '#9a3412']], halo: '253,224,71', sw: ['#fde047', '#ea580c'] },
      autumn: { sky: ['#3b1d0e', '#20110a', '#120905'], shape: 'ginkgo', cols: ['#facc15', '#fbbf24', '#eab308', '#f59e0b'], wind: 2, sw: ['#facc15', '#b45309'] },
      firefly: { sky: ['#0c261c', '#071911', '#040d09'], g1: '163,230,53', g2: '250,204,21', tree: '6,22,16', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#101326', '#090a15', '#190b1a'], c1: '#25f4ee', c2: '#fe2c55', glow: '254,44,85', slant: -85, sw: ['#fe2c55', '#25f4ee'] },
      butterfly: { sky: ['#2d1f44', '#181124', '#100a18'], cols: ['#f472b6', '#fbbf24', '#38bdf8', '#c084fc'], sw: ['#f472b6', '#6d28d9'] },
      cafe: { sky: ['#131a2c', '#1b2235', '#130e0b'], frame: '#24160e', warm: '251,191,36', acc: '251,113,133', cool: '125,211,252', cup: '#d6c7b2', sw: ['#fbbf24', '#292524'] },
      dandelion: { sky: ['#1d2d26', '#121c18', '#0b120f'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#1d2d26'] },
      ember: { sky: ['#160d0b', '#1f100a', '#2b1208'], s1: '#facc15', s2: '#f97316', sw: ['#f97316', '#1c0f0a'] },
      river: { sky: ['#18233e', '#0d1529', '#070b16'], lm: 'namsan', br: 'arch', boat: 'ferry', w: ['#0f233b', '#0b1b30', '#06101e'], l1: '#fbbf24', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fbbf24', '#0f172a'] },
      bamboo: { sky: ['#122b23', '#0b1c17', '#06100d'], mist: '167,243,208', body: '28,92,62', leaf: '74,222,128', fall: 'rgba(134,239,172,0.48)', sw: ['#86efac', '#0b1c17'] },
      hanji: { bg: '#f1e9da', hi: '#fcf8ef', lo: '#e9decb', sw: '#efe5d2' },
      wood: { bg: '#18110c', hi: '#2c1d13', lo: '#140d09', gr: '214,158,102', sw: '#2c1d13' },
      hinoki: { bg: '#efe3cf', hi: '#f8f0e2', lo: '#e5d5bc', gr: '165,125,78', sw: '#efe3cf' },
      celadon: { bg: '#102320', hi: '#1d443d', lo: '#0d1d1a', cr: '167,243,208', sw: '#1d443d' },
      slate: { bg: '#0b1220', hi: '#13223d', lo: '#090f1c', ln: '148,163,184', sw: '#13223d' },
      rose: { bg: '#f5e7ec', hi: '#fff6f9', lo: '#edd5de', sw: '#f5e7ec' },
      terracotta: { bg: '#261410', hi: '#44221a', lo: '#21110e', sw: '#44221a' },
      sagepaper: { bg: '#e7ede4', hi: '#f5f8f3', lo: '#dbe5d7', sw: '#e7ede4' },
      jeju: { bg: '#14161a', hi: '#242930', lo: '#111317', sw: '#242930' },
      dusk: { bg: '#1a1224', hi: '#2c1e3d', lo: '#120c1a', sw: '#2c1e3d' },
      busan: { bg: '#081c2b', hi: '#0f3652', lo: '#05131f', sw: '#0f3652' },
      milktea: { bg: '#ede1d1', hi: '#f9f2e8', lo: '#e4d3bd', sw: '#ede1d1' },
      plum: { bg: '#1f0e1c', hi: '#3c1835', lo: '#190b17', sw: '#3c1835' },
      moss: { bg: '#0e1912', hi: '#1c3324', lo: '#0b140e', sw: '#1c3324' }
    },
    ja: {
      snow: { horizon: 'sapporo_gables', sky: ['#0d2029', '#091820', '#061016'], glow: 'rgba(251,191,36,0.16)', flake: '#ffffff', star: '#bae6fd', wind: -10, mist: false, sw: ['#fef3c7', '#0e7490'] },
      marine: { sky: ['#064e5e', '#032b38', '#021820'], surf: '94,234,212', ray: '103,232,249', fish: ['#2dd4bf', '#fde047', '#f472b6', '#38bdf8'], kelp: '6,52,58', sw: ['#2dd4bf', '#0369a1'] },
      sakura: { sky: ['#38182e', '#210e1c', '#120710'], petals: ['#fff1f2', '#fecdd3', '#fbcfe8'], branch: 'rgba(34,14,26,0.78)', wind: 14, sw: ['#fff1f2', '#f472b6'] },
      koi: { sky: ['#0d362d', '#07211c', '#041410'], fish: ['#ef4444', '#ffffff', '#f59e0b', '#fb7185'], pad: '20,184,166', rip: '#99f6e4', sw: ['#ef4444', '#0d362d'] },
      lantern: { sky: ['#1f0d16', '#140910', '#0c050a'], shape: 'round', pal: [['#fff1f2', '#fda4af', '#e11d48', '#881337'], ['#fef9c3', '#fde047', '#f59e0b', '#92400e']], halo: '251,113,133', sw: ['#fda4af', '#be123c'] },
      autumn: { sky: ['#3b0d14', '#24080d', '#140407'], shape: 'maple', cols: ['#ef4444', '#dc2626', '#f97316', '#b91c1c'], wind: -8, sw: ['#ef4444', '#7f1d1d'] },
      firefly: { sky: ['#0a2124', '#061518', '#030b0d'], g1: '110,231,183', g2: '253,224,71', tree: '5,18,22', sw: ['#6ee7b7', '#0f766e'] },
      rain: { sky: ['#1b1033', '#0e091f', '#0a0714'], c1: '#e879f9', c2: '#38bdf8', glow: '232,121,249', slant: -110, sw: ['#e879f9', '#38bdf8'] },
      butterfly: { sky: ['#1f1c3d', '#121026', '#0a0918'], cols: ['#fde047', '#38bdf8', '#f9a8d4', '#a7f3d0'], sw: ['#fde047', '#312e81'] },
      cafe: { sky: ['#191412', '#261b14', '#120c09'], frame: '#2c1810', warm: '245,158,11', acc: '251,146,60', cool: '148,163,184', cup: '#e7e5e4', sw: ['#d97706', '#291c14'] },
      dandelion: { sky: ['#1c2836', '#111924', '#090e14'], seed: 'rgba(224,242,254,0.62)', sw: ['#bae6fd', '#1e293b'] },
      ember: { sky: ['#1a0c0a', '#26120c', '#120705'], s1: '#fde047', s2: '#ef4444', sw: ['#ef4444', '#26120c'] },
      river: { sky: ['#171f3b', '#0d1326', '#060914'], lm: 'skytree', br: 'cable', boat: 'sampan', w: ['#0e253d', '#09192b', '#050e1a'], l1: '#fde047', l2: '#a855f7', moon: '#fef3c7', rip: '#7dd3fc', sw: ['#a855f7', '#0e253d'] },
      bamboo: { sky: ['#0d291f', '#071c15', '#04100b'], mist: '134,239,172', body: '20,83,45', leaf: '52,211,153', fall: 'rgba(110,231,183,0.48)', sw: ['#34d399', '#064e3b'] },
      hanji: { bg: '#f5efe6', hi: '#fdfbf7', lo: '#ebe1d3', sw: '#f5efe6' },
      wood: { bg: '#1e130d', hi: '#362116', lo: '#140c08', gr: '217,119,6', sw: '#362116' },
      hinoki: { bg: '#f6ebd9', hi: '#fdf6ea', lo: '#ebd9bd', gr: '180,130,75', sw: '#f6ebd9' },
      celadon: { bg: '#0e241b', hi: '#1a4734', lo: '#091a13', cr: '110,231,183', sw: '#1a4734' },
      slate: { bg: '#12151f', hi: '#22283d', lo: '#0b0d14', ln: '203,213,225', sw: '#22283d' },
      rose: { bg: '#fceef2', hi: '#fff7fa', lo: '#f7dce5', sw: '#fceef2' },
      terracotta: { bg: '#241614', hi: '#402622', lo: '#1a0f0d', sw: '#402622' },
      sagepaper: { bg: '#e3eee0', hi: '#f2f8ef', lo: '#d1e3cc', sw: '#e3eee0' },
      jeju: { bg: '#161922', hi: '#272e3f', lo: '#101218', sw: '#272e3f' },
      dusk: { bg: '#221226', hi: '#3d1c3d', lo: '#140a17', sw: '#3d1c3d' },
      busan: { bg: '#082026', hi: '#0f3d47', lo: '#051418', sw: '#0f3d47' },
      milktea: { bg: '#e8dccb', hi: '#f5ede0', lo: '#dac8b0', sw: '#e8dccb' },
      plum: { bg: '#260d1f', hi: '#4a183b', lo: '#170712', sw: '#4a183b' },
      moss: { bg: '#0c1c12', hi: '#163822', lo: '#08120c', sw: '#163822' }
    },
    'zh-Hans': {
      snow: { horizon: 'harbin_ice', sky: ['#12183a', '#0c112b', '#070a1c'], glow: 'rgba(34,211,238,0.22)', flake: '#cffafe', star: '#a5f3fc', wind: 12, mist: false, sw: ['#22d3ee', '#1e3a8a'] },
      marine: { sky: ['#054552', '#032933', '#02161c'], surf: '56,189,248', ray: '165,243,252', fish: ['#fbbf24', '#38bdf8', '#f43f5e', '#34d399'], kelp: '5,44,48', sw: ['#38bdf8', '#0e7490'] },
      sakura: { sky: ['#3b1228', '#240a18', '#14050d'], petals: ['#fda4af', '#fb7185', '#ffe4e6'], branch: 'rgba(38,10,22,0.76)', wind: 10, sw: ['#fb7185', '#be185d'] },
      koi: { sky: ['#0f2e2b', '#081c1a', '#04100f'], fish: ['#f97316', '#fde047', '#ffffff', '#ef4444'], pad: '16,185,129', rip: '#fde68a', sw: ['#fde047', '#0f2e2b'] },
      lantern: { sky: ['#24090e', '#170609', '#0d0305'], shape: 'round', pal: [['#fef08a', '#facc15', '#ef4444', '#7f1d1d'], ['#fffbeb', '#fde047', '#f97316', '#9a3412']], halo: '248,113,113', sw: ['#ef4444', '#991b1b'] },
      autumn: { sky: ['#381410', '#240c0a', '#140605'], shape: 'maple', cols: ['#dc2626', '#f59e0b', '#b91c1c', '#fbbf24'], wind: 6, sw: ['#dc2626', '#991b1b'] },
      firefly: { sky: ['#0b261e', '#061a14', '#030e0a'], g1: '250,204,21', g2: '74,222,128', tree: '5,22,18', sw: ['#facc15', '#065f46'] },
      rain: { sky: ['#1f0b18', '#120710', '#0a0409'], c1: '#fbbf24', c2: '#ef4444', glow: '239,68,68', slant: -75, sw: ['#ef4444', '#fbbf24'] },
      butterfly: { sky: ['#1b1e3b', '#101226', '#080a17'], cols: ['#38bdf8', '#a855f7', '#fbbf24', '#34d399'], sw: ['#38bdf8', '#4338ca'] },
      cafe: { sky: ['#1a1624', '#261b18', '#140d0b'], frame: '#2a1610', warm: '251,191,36', acc: '239,68,68', cool: '56,189,248', cup: '#f5f5f4', sw: ['#ef4444', '#2a1610'] },
      dandelion: { sky: ['#1a2926', '#101c1a', '#08100f'], seed: 'rgba(254,243,199,0.6)', sw: ['#fef3c7', '#134e4a'] },
      ember: { sky: ['#1c0b09', '#2b110d', '#140705'], s1: '#fbbf24', s2: '#dc2626', sw: ['#dc2626', '#1c0b09'] },
      river: { sky: ['#1e1538', '#100c24', '#080614'], lm: 'pearl_tower', br: 'suspension', boat: 'sampan', w: ['#131f3b', '#0c152b', '#060b17'], l1: '#f43f5e', l2: '#22d3ee', moon: '#fef08a', rip: '#a5b4fc', sw: ['#f43f5e', '#1e1b4b'] },
      bamboo: { sky: ['#102b24', '#091c17', '#05100d'], mist: '167,243,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(167,243,208,0.48)', sw: ['#6ee7b7', '#065f46'] },
      hanji: { bg: '#f4eee1', hi: '#fcf9f2', lo: '#e8decb', sw: '#f4eee1' },
      wood: { bg: '#211010', hi: '#3b1919', lo: '#140909', gr: '185,28,28', sw: '#3b1919' },
      hinoki: { bg: '#f2e6cf', hi: '#faf3e4', lo: '#e5d4b3', gr: '180,135,70', sw: '#f2e6cf' },
      celadon: { bg: '#0e241f', hi: '#1b473d', lo: '#091a16', cr: '167,243,208', sw: '#1b473d' },
      slate: { bg: '#101624', hi: '#1d2942', lo: '#0a0e17', ln: '148,163,184', sw: '#1d2942' },
      rose: { bg: '#f9e8ee', hi: '#fff5f8', lo: '#f0d2dc', sw: '#f9e8ee' },
      terracotta: { bg: '#291311', hi: '#4a201c', lo: '#1c0b09', sw: '#4a201c' },
      sagepaper: { bg: '#e5eee2', hi: '#f4f9f2', lo: '#d4e4cf', sw: '#e5eee2' },
      jeju: { bg: '#181a20', hi: '#2b2f3b', lo: '#101216', sw: '#2b2f3b' },
      dusk: { bg: '#1c1429', hi: '#32224a', lo: '#110c1a', sw: '#32224a' },
      busan: { bg: '#091f2e', hi: '#123e5c', lo: '#05131c', sw: '#123e5c' },
      milktea: { bg: '#efe2d0', hi: '#faf3e8', lo: '#e3d0b5', sw: '#efe2d0' },
      plum: { bg: '#240f19', hi: '#471a30', lo: '#16080f', sw: '#471a30' },
      moss: { bg: '#0f1f17', hi: '#1c3d2c', lo: '#09140e', sw: '#1c3d2c' }
    },
    'zh-Hant': {
      snow: { horizon: 'alpine_peaks', sky: ['#14213d', '#0d172b', '#070c17'], glow: 'rgba(186,230,253,0.18)', flake: '#f0f9ff', star: '#fde68a', wind: 6, mist: true, sw: ['#bae6fd', '#1d4ed8'] },
      marine: { sky: ['#055263', '#03303b', '#021b21'], surf: '34,211,238', ray: '125,211,252', fish: ['#22d3ee', '#fbbf24', '#fb7185', '#34d399'], kelp: '4,48,54', sw: ['#22d3ee', '#0e7490'] },
      sakura: { sky: ['#3d172e', '#240d1b', '#14060f'], petals: ['#fbcfe8', '#fda4af', '#fff1f2'], branch: 'rgba(40,14,28,0.74)', wind: 8, sw: ['#fda4af', '#be185d'] },
      koi: { sky: ['#0f332c', '#081f1b', '#04120f'], fish: ['#fb923c', '#ffffff', '#ef4444', '#facc15'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332c'] },
      lantern: { sky: ['#14182e', '#0d1020', '#1c1215'], shape: 'kongming', pal: [['#fffbeb', '#fde047', '#fb923c', '#9a3412'], ['#fef2f2', '#fca5a5', '#ef4444', '#991b1b']], halo: '251,191,36', sw: ['#fbbf24', '#c2410c'] },
      autumn: { sky: ['#3d1712', '#260e0b', '#140705'], shape: 'maple', cols: ['#ef4444', '#f97316', '#f59e0b', '#dc2626'], wind: 10, sw: ['#f97316', '#991b1b'] },
      firefly: { sky: ['#0b241d', '#061712', '#030d0a'], g1: '163,230,53', g2: '253,224,71', tree: '5,20,16', sw: ['#bef264', '#166534'] },
      rain: { sky: ['#141026', '#0c0918', '#1c0c1b'], c1: '#38bdf8', c2: '#fb7185', glow: '251,113,133', slant: -95, sw: ['#fb7185', '#38bdf8'] },
      butterfly: { sky: ['#1e1b3a', '#121024', '#090814'], cols: ['#fde047', '#34d399', '#38bdf8', '#f472b6'], sw: ['#34d399', '#3730a3'] },
      cafe: { sky: ['#1a1714', '#261e16', '#120d0a'], frame: '#2c1c12', warm: '251,191,36', acc: '245,158,11', cool: '148,163,184', cup: '#e7e5e4', sw: ['#f59e0b', '#2c1c12'] },
      dandelion: { sky: ['#182924', '#0f1c18', '#08100e'], seed: 'rgba(241,245,249,0.6)', sw: ['#e2e8f0', '#115e59'] },
      ember: { sky: ['#1a0d09', '#29130c', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#29130c'] },
      river: { sky: ['#18203b', '#0e1429', '#070a17'], lm: 'taipei101', br: 'cable', boat: 'ferry', w: ['#0f263d', '#0a1b2e', '#050f1c'], l1: '#fde047', l2: '#2dd4bf', moon: '#fef9c3', rip: '#7dd3fc', sw: ['#2dd4bf', '#1e293b'] },
      bamboo: { sky: ['#112b20', '#0a1c14', '#05100b'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#14532d'] },
      hanji: { bg: '#f2ece0', hi: '#fcfaf3', lo: '#e6dcc8', sw: '#f2ece0' },
      wood: { bg: '#1c130d', hi: '#332216', lo: '#120b07', gr: '194,135,76', sw: '#332216' },
      hinoki: { bg: '#f3e5cf', hi: '#fbf3e4', lo: '#e4d0b0', gr: '168,122,68', sw: '#f3e5cf' },
      celadon: { bg: '#0f2622', hi: '#1c4a42', lo: '#091a17', cr: '153,246,228', sw: '#1c4a42' },
      slate: { bg: '#131824', hi: '#222b40', lo: '#0b0e17', ln: '148,163,184', sw: '#222b40' },
      rose: { bg: '#f7e9ef', hi: '#fff6fa', lo: '#edd3de', sw: '#f7e9ef' },
      terracotta: { bg: '#261411', hi: '#45221c', lo: '#1a0c0a', sw: '#45221c' },
      sagepaper: { bg: '#e4ece0', hi: '#f3f7f0', lo: '#d4e2ce', sw: '#e4ece0' },
      jeju: { bg: '#17191d', hi: '#2a2e36', lo: '#101114', sw: '#2a2e36' },
      dusk: { bg: '#191429', hi: '#2f244d', lo: '#100c1c', sw: '#2f244d' },
      busan: { bg: '#071f2e', hi: '#0f3d59', lo: '#04121c', sw: '#0f3d59' },
      milktea: { bg: '#ede0ce', hi: '#f8f0e4', lo: '#dfd0b8', sw: '#ede0ce' },
      plum: { bg: '#220e1c', hi: '#401934', lo: '#140811', sw: '#401934' },
      moss: { bg: '#0d1c13', hi: '#193624', lo: '#08120c', sw: '#193624' }
    },
    es: {
      snow: { horizon: 'sierra_dusk', sky: ['#1f1c36', '#171529', '#2b1922'], glow: 'rgba(251,146,60,0.18)', flake: '#fef2f2', star: '#fde68a', wind: 8, mist: false, sw: ['#fed7aa', '#4338ca'] },
      marine: { sky: ['#0a3d62', '#062642', '#031526'], surf: '96,165,250', ray: '147,197,253', fish: ['#60a5fa', '#fbbf24', '#fb7185', '#34d399'], kelp: '8,36,62', sw: ['#3b82f6', '#1e3a8a'] },
      sakura: { sky: ['#331926', '#211018', '#12080d'], petals: ['#fff7ed', '#ffedd5', '#fecdd3'], branch: 'rgba(48,22,18,0.75)', wind: -6, sw: ['#fff7ed', '#f97316'] },
      koi: { sky: ['#12332a', '#0a1f19', '#05120e'], fish: ['#f59e0b', '#ffffff', '#ea580c', '#fbbf24'], pad: '22,163,74', rip: '#fde68a', sw: ['#f59e0b', '#12332a'] },
      lantern: { sky: ['#1f121e', '#140b14', '#0c060c'], shape: 'round', pal: [['#fef08a', '#facc15', '#ea580c', '#7c2d12'], ['#ffe4e6', '#fb7185', '#dc2626', '#7f1d1d']], halo: '251,146,60', sw: ['#fb923c', '#9a3412'] },
      autumn: { sky: ['#3d2110', '#261409', '#140a04'], shape: 'oval', cols: ['#d97706', '#ea580c', '#c2410c', '#f59e0b'], wind: 14, sw: ['#ea580c', '#7c2d12'] },
      firefly: { sky: ['#112116', '#0a160e', '#050c07'], g1: '250,204,21', g2: '251,146,60', tree: '12,20,14', sw: ['#fbbf24', '#3f6212'] },
      rain: { sky: ['#1d1126', '#110a17', '#1f0d16'], c1: '#fbbf24', c2: '#f43f5e', glow: '245,158,11', slant: -65, sw: ['#f43f5e', '#fbbf24'] },
      butterfly: { sky: ['#26182e', '#170e1c', '#0d0710'], cols: ['#fb923c', '#facc15', '#f472b6', '#38bdf8'], sw: ['#fb923c', '#581c87'] },
      cafe: { sky: ['#211612', '#2e1d15', '#140c08'], frame: '#361e12', warm: '251,191,36', acc: '239,68,68', cool: '253,186,116', cup: '#fef3c7', sw: ['#f59e0b', '#451a03'] },
      dandelion: { sky: ['#24261a', '#161810', '#0c0d08'], seed: 'rgba(254,243,199,0.58)', sw: ['#fde68a', '#3f3f1d'] },
      ember: { sky: ['#210e09', '#30130c', '#170805'], s1: '#fde047', s2: '#ea580c', sw: ['#ea580c', '#30130c'] },
      river: { sky: ['#29182e', '#170e1f', '#0c0712'], lm: 'torre_oro', br: 'multi_arch', boat: 'ferry', w: ['#1c213d', '#12162b', '#080b17'], l1: '#fbbf24', l2: '#fb923c', moon: '#fde68a', rip: '#fdba74', sw: ['#fb923c', '#1e1b4b'] },
      bamboo: { sky: ['#17291b', '#0e1a11', '#070f09'], mist: '253,230,138', body: '77,124,15', leaf: '163,230,53', fall: 'rgba(217,249,157,0.48)', sw: ['#a3e635', '#365314'] },
      hanji: { bg: '#f4ead7', hi: '#fcf6eb', lo: '#e8d7bc', sw: '#f4ead7' },
      wood: { bg: '#21180e', hi: '#382917', lo: '#140e08', gr: '161,120,62', sw: '#382917' },
      hinoki: { bg: '#f5e8d0', hi: '#fcf4e4', lo: '#e8d3ae', gr: '185,135,70', sw: '#f5e8d0' },
      celadon: { bg: '#0f2429', hi: '#1b434d', lo: '#09161a', cr: '125,211,252', sw: '#1b434d' },
      slate: { bg: '#16161d', hi: '#282836', lo: '#0d0d12', ln: '180,175,165', sw: '#282836' },
      rose: { bg: '#faeae8', hi: '#fff6f5', lo: '#f2d3cf', sw: '#faeae8' },
      terracotta: { bg: '#30160f', hi: '#592619', lo: '#1f0d08', sw: '#592619' },
      sagepaper: { bg: '#e9ede0', hi: '#f6f8ef', lo: '#dce3cb', sw: '#e9ede0' },
      jeju: { bg: '#1b1817', hi: '#302b28', lo: '#12100f', sw: '#302b28' },
      dusk: { bg: '#261422', hi: '#47223d', lo: '#170b14', sw: '#47223d' },
      busan: { bg: '#0b2236', hi: '#154269', lo: '#061421', sw: '#154269' },
      milktea: { bg: '#efe0cb', hi: '#faf1e3', lo: '#e2ccb0', sw: '#efe0cb' },
      plum: { bg: '#290d16', hi: '#4f182a', lo: '#19070d', sw: '#4f182a' },
      moss: { bg: '#122114', hi: '#214025', lo: '#0b140c', sw: '#214025' }
    },
    fr: {
      snow: { horizon: 'alpine_peaks', sky: ['#122238', '#0b1626', '#060c17'], glow: 'rgba(186,230,253,0.20)', flake: '#f8fafc', star: '#e0f2fe', wind: -14, mist: false, sw: ['#e0f2fe', '#1d4ed8'] },
      marine: { sky: ['#084461', '#05293d', '#031724'], surf: '125,211,252', ray: '186,230,253', fish: ['#38bdf8', '#fde047', '#f472b6', '#2dd4bf'], kelp: '6,42,58', sw: ['#38bdf8', '#0369a1'] },
      sakura: { sky: ['#361b33', '#21101f', '#120811'], petals: ['#fbcfe8', '#f9a8d4', '#f5d0fe'], branch: 'rgba(42,18,38,0.72)', wind: 6, sw: ['#f9a8d4', '#a21caf'] },
      koi: { sky: ['#143630', '#0b211d', '#061210'], fish: ['#fb7185', '#ffffff', '#f59e0b', '#f472b6'], pad: '52,211,153', rip: '#fbcfe8', sw: ['#f472b6', '#143630'] },
      lantern: { sky: ['#12142b', '#0b0c1c', '#181024'], shape: 'round', pal: [['#fef08a', '#facc15', '#f59e0b', '#78350f'], ['#e0e7ff', '#818cf8', '#4f46e5', '#312e81']], halo: '165,180,252', sw: ['#818cf8', '#312e81'] },
      autumn: { sky: ['#36121e', '#210b13', '#12050a'], shape: 'maple', cols: ['#e11d48', '#be123c', '#f59e0b', '#fbbf24'], wind: -10, sw: ['#e11d48', '#881337'] },
      firefly: { sky: ['#0d241c', '#071712', '#040d0a'], g1: '163,230,53', g2: '250,204,21', tree: '8,22,18', sw: ['#a3e635', '#14532d'] },
      rain: { sky: ['#13142b', '#0a0b1a', '#1b0e24'], c1: '#c084fc', c2: '#fb7185', glow: '192,132,252', slant: -90, sw: ['#c084fc', '#fb7185'] },
      butterfly: { sky: ['#26183b', '#170e26', '#0d0717'], cols: ['#e879f9', '#c084fc', '#fbbf24', '#38bdf8'], sw: ['#e879f9', '#6b21a8'] },
      cafe: { sky: ['#161829', '#1e1c2b', '#140e0c'], frame: '#291912', warm: '253,224,71', acc: '251,113,133', cool: '147,197,253', cup: '#fafaf9', sw: ['#fde047', '#291912'] },
      dandelion: { sky: ['#202436', '#131624', '#0a0c14'], seed: 'rgba(241,245,249,0.62)', sw: ['#e2e8f0', '#312e81'] },
      ember: { sky: ['#1c0f0c', '#291510', '#120907'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#291510'] },
      river: { sky: ['#1b1938', '#100f24', '#080714'], lm: 'eiffel', br: 'multi_arch', boat: 'ferry', w: ['#121d38', '#0b1326', '#050914'], l1: '#fde047', l2: '#c084fc', moon: '#fef9c3', rip: '#a5b4fc', sw: ['#fde047', '#1e1b4b'] },
      bamboo: { sky: ['#132924', '#0b1a16', '#060f0d'], mist: '167,243,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(167,243,208,0.45)', sw: ['#6ee7b7', '#064e3b'] },
      hanji: { bg: '#f5f0e6', hi: '#fdfbf7', lo: '#eae1d0', sw: '#f5f0e6' },
      wood: { bg: '#1f160f', hi: '#362619', lo: '#120c08', gr: '190,145,90', sw: '#362619' },
      hinoki: { bg: '#f4ead8', hi: '#fcf6ea', lo: '#e7d6ba', gr: '170,130,80', sw: '#f4ead8' },
      celadon: { bg: '#102424', hi: '#1d4545', lo: '#091717', cr: '165,243,252', sw: '#1d4545' },
      slate: { bg: '#131621', hi: '#242a40', lo: '#0b0d14', ln: '148,163,184', sw: '#242a40' },
      rose: { bg: '#faebf0', hi: '#fff6f9', lo: '#f2d5df', sw: '#faebf0' },
      terracotta: { bg: '#2b1612', hi: '#4d261f', lo: '#1c0d0a', sw: '#4d261f' },
      sagepaper: { bg: '#e8eee6', hi: '#f5f8f4', lo: '#d9e3d5', sw: '#e8eee6' },
      jeju: { bg: '#181a1f', hi: '#2b2f38', lo: '#101114', sw: '#2b2f38' },
      dusk: { bg: '#1c152e', hi: '#332654', lo: '#100c1c', sw: '#332654' },
      busan: { bg: '#082238', hi: '#10436e', lo: '#041421', sw: '#10436e' },
      milktea: { bg: '#f0e4d4', hi: '#fbf5ec', lo: '#e3d1b8', sw: '#f0e4d4' },
      plum: { bg: '#260d18', hi: '#4a172e', lo: '#17070e', sw: '#4a172e' },
      moss: { bg: '#0f1f16', hi: '#1c3b29', lo: '#09140e', sw: '#1c3b29' }
    },
    de: {
      snow: { horizon: 'alpine_peaks', sky: ['#111e33', '#0b1424', '#060a14'], glow: 'rgba(147,197,253,0.16)', flake: '#f8fafc', star: '#e2e8f0', wind: -12, mist: false, sw: ['#e2e8f0', '#1e40af'] },
      marine: { sky: ['#0a2e3d', '#061c26', '#031017'], surf: '148,163,184', ray: '186,230,253', fish: ['#38bdf8', '#94a3b8', '#fbbf24', '#2dd4bf'], kelp: '6,30,38', sw: ['#64748b', '#0c4a6e'] },
      sakura: { sky: ['#38172b', '#220d1a', '#12060e'], petals: ['#f9a8d4', '#f472b6', '#fce7f3'], branch: 'rgba(38,14,26,0.75)', wind: 8, sw: ['#f472b6', '#9d174d'] },
      koi: { sky: ['#103028', '#081c17', '#04100d'], fish: ['#f59e0b', '#ffffff', '#fb923c', '#ef4444'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#f59e0b', '#103028'] },
      lantern: { sky: ['#141629', '#0c0d1a', '#1a1114'], shape: 'kongming', pal: [['#fef9c3', '#fde047', '#f59e0b', '#92400e']], halo: '253,224,71', sw: ['#fde047', '#b45309'] },
      autumn: { sky: ['#381c0c', '#211007', '#120803'], shape: 'oval', cols: ['#f59e0b', '#d97706', '#dc2626', '#fbbf24'], wind: 10, sw: ['#f59e0b', '#92400e'] },
      firefly: { sky: ['#081c16', '#04120e', '#020a07'], g1: '163,230,53', g2: '250,204,21', tree: '4,16,12', sw: ['#a3e635', '#14532d'] },
      rain: { sky: ['#0c1220', '#070b14', '#120c1a'], c1: '#38bdf8', c2: '#a3e635', glow: '56,189,248', slant: -100, sw: ['#38bdf8', '#a3e635'] },
      butterfly: { sky: ['#1e1b33', '#12101f', '#0a0912'], cols: ['#fbbf24', '#38bdf8', '#f472b6', '#a3e635'], sw: ['#fbbf24', '#3730a3'] },
      cafe: { sky: ['#1c1612', '#291d16', '#120c09'], frame: '#291810', warm: '251,191,36', acc: '245,158,11', cool: '148,163,184', cup: '#f5f5f4', sw: ['#fbbf24', '#291810'] },
      dandelion: { sky: ['#1a2620', '#101814', '#080d0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#1e3a2f'] },
      ember: { sky: ['#1a0e0a', '#26140d', '#140906'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#26140d'] },
      river: { sky: ['#141d33', '#0b1121', '#060912'], lm: 'cathedral', br: 'arch', boat: 'ferry', w: ['#0e2036', '#091626', '#050c17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#0f172a'] },
      bamboo: { sky: ['#0a1c17', '#06120e', '#030a07'], mist: '148,163,184', body: '17,68,48', leaf: '52,211,153', fall: 'rgba(134,239,172,0.42)', sw: ['#34d399', '#064e3b'] },
      hanji: { bg: '#f2eee6', hi: '#fcfaf5', lo: '#e4ded2', sw: '#f2eee6' },
      wood: { bg: '#1a120c', hi: '#2e1f14', lo: '#100b07', gr: '175,130,82', sw: '#2e1f14' },
      hinoki: { bg: '#f2e6d3', hi: '#faf3e6', lo: '#e3d1b6', gr: '165,125,75', sw: '#f2e6d3' },
      celadon: { bg: '#112224', hi: '#1e3d40', lo: '#0b1617', cr: '165,243,252', sw: '#1e3d40' },
      slate: { bg: '#12151c', hi: '#222733', lo: '#0a0c10', ln: '148,163,184', sw: '#222733' },
      rose: { bg: '#f7eaee', hi: '#fff6f9', lo: '#ebd3db', sw: '#f7eaee' },
      terracotta: { bg: '#261511', hi: '#45241d', lo: '#1a0e0b', sw: '#45241d' },
      sagepaper: { bg: '#e6ece2', hi: '#f4f7f1', lo: '#d6e0cf', sw: '#e6ece2' },
      jeju: { bg: '#16181c', hi: '#272b33', lo: '#0f1013', sw: '#272b33' },
      dusk: { bg: '#1c1526', hi: '#332545', lo: '#110d17', sw: '#332545' },
      busan: { bg: '#0a1e2b', hi: '#143b54', lo: '#06121a', sw: '#143b54' },
      milktea: { bg: '#ede2d3', hi: '#f8f2e9', lo: '#e0d0ba', sw: '#ede2d3' },
      plum: { bg: '#221024', hi: '#401c45', lo: '#140916', sw: '#401c45' },
      moss: { bg: '#0d1c14', hi: '#193626', lo: '#08120c', sw: '#193626' }
    },
    it: {
      snow: { horizon: 'dolomites', sky: ['#28192e', '#1a1224', '#0f0b17'], glow: 'rgba(244,114,182,0.18)', flake: '#fff1f2', star: '#fde68a', wind: 4, mist: false, sw: ['#fbcfe8', '#4c1d95'] },
      marine: { sky: ['#054d6e', '#032f45', '#021a26'], surf: '56,189,248', ray: '125,211,252', fish: ['#38bdf8', '#fde047', '#fb7185', '#2dd4bf'], kelp: '4,42,58', sw: ['#0ea5e9', '#0369a1'] },
      sakura: { sky: ['#381929', '#240f1a', '#14070e'], petals: ['#fbcfe8', '#fda4af', '#fff1f2'], branch: 'rgba(44,18,28,0.74)', wind: 6, sw: ['#fda4af', '#be185d'] },
      koi: { sky: ['#12332b', '#0a1f1a', '#05120f'], fish: ['#fb923c', '#ffffff', '#ef4444', '#fbbf24'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#12332b'] },
      lantern: { sky: ['#14162b', '#0c0d1c', '#1a1019'], shape: 'round', pal: [['#fef08a', '#facc15', '#fb923c', '#9a3412'], ['#ffe4e6', '#fb7185', '#e11d48', '#881337']], halo: '251,191,36', sw: ['#fbbf24', '#9f1239'] },
      autumn: { sky: ['#381f0e', '#241308', '#140a04'], shape: 'oval', cols: ['#d97706', '#b45309', '#dc2626', '#f59e0b'], wind: 8, sw: ['#d97706', '#78350f'] },
      firefly: { sky: ['#102418', '#09170f', '#050d08'], g1: '250,204,21', g2: '163,230,53', tree: '8,22,14', sw: ['#facc15', '#166534'] },
      rain: { sky: ['#141326', '#0c0b17', '#1a0e1f'], c1: '#fbbf24', c2: '#e879f9', glow: '232,121,249', slant: -80, sw: ['#e879f9', '#fbbf24'] },
      butterfly: { sky: ['#241736', '#160e21', '#0c0712'], cols: ['#fbbf24', '#f472b6', '#38bdf8', '#34d399'], sw: ['#fbbf24', '#6d28d9'] },
      cafe: { sky: ['#1c1512', '#291c16', '#120c09'], frame: '#2e1b12', warm: '251,191,36', acc: '249,115,22', cool: '148,163,184', cup: '#fafaf9', sw: ['#f97316', '#2e1b12'] },
      dandelion: { sky: ['#1f261c', '#131811', '#0a0d09'], seed: 'rgba(254,243,199,0.58)', sw: ['#fde68a', '#365314'] },
      ember: { sky: ['#1c0d09', '#2b130d', '#140805'], s1: '#fde047', s2: '#ea580c', sw: ['#ea580c', '#2b130d'] },
      river: { sky: ['#1c1836', '#100e24', '#080714'], lm: 'dome_basilica', br: 'rialto', boat: 'gondola', w: ['#0f243b', '#091829', '#050d17'], l1: '#fde047', l2: '#fb923c', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#1e1b4b'] },
      bamboo: { sky: ['#12261c', '#0b1811', '#060e0a'], mist: '187,247,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(187,247,208,0.45)', sw: ['#4ade80', '#14532d'] },
      hanji: { bg: '#f4efe3', hi: '#fcfaf2', lo: '#e8dfd0', sw: '#f4efe3' },
      wood: { bg: '#1e180f', hi: '#332919', lo: '#120e09', gr: '185,155,85', sw: '#332919' },
      hinoki: { bg: '#f4e7d2', hi: '#fcf5e8', lo: '#e6d3b5', gr: '175,130,75', sw: '#f4e7d2' },
      celadon: { bg: '#10242b', hi: '#1c424f', lo: '#09161a', cr: '125,211,252', sw: '#1c424f' },
      slate: { bg: '#14171f', hi: '#252b3b', lo: '#0c0e14', ln: '148,163,184', sw: '#252b3b' },
      rose: { bg: '#fae9ed', hi: '#fff6f8', lo: '#f0d3da', sw: '#fae9ed' },
      terracotta: { bg: '#2e1510', hi: '#54251b', lo: '#1c0c09', sw: '#54251b' },
      sagepaper: { bg: '#e8ede1', hi: '#f5f8f0', lo: '#d9e2cc', sw: '#e8ede1' },
      jeju: { bg: '#1a1618', hi: '#2e262a', lo: '#100d0e', sw: '#2e262a' },
      dusk: { bg: '#211429', hi: '#3d234d', lo: '#140b1a', sw: '#3d234d' },
      busan: { bg: '#082233', hi: '#104263', lo: '#04141f', sw: '#104263' },
      milktea: { bg: '#efe2d0', hi: '#faf2e6', lo: '#e2ceb3', sw: '#efe2d0' },
      plum: { bg: '#260d14', hi: '#4a1725', lo: '#17070c', sw: '#4a1725' },
      moss: { bg: '#0f1f15', hi: '#1c3b27', lo: '#09140d', sw: '#1c3b27' }
    },
    pt: {
      snow: { horizon: 'alpine_peaks', sky: ['#142038', '#0d1526', '#070b14'], glow: 'rgba(186,230,253,0.18)', flake: '#f8fafc', star: '#fde68a', wind: 6, mist: false, sw: ['#e0f2fe', '#1d4ed8'] },
      marine: { sky: ['#054d5e', '#032e38', '#02191f'], surf: '45,212,191', ray: '103,232,249', fish: ['#2dd4bf', '#fde047', '#fb7185', '#38bdf8'], kelp: '4,44,50', sw: ['#2dd4bf', '#0e7490'] },
      sakura: { sky: ['#26143b', '#170c26', '#0d0617'], petals: ['#d8b4fe', '#c084fc', '#e9d5ff'], branch: 'rgba(34,18,48,0.75)', wind: 10, sw: ['#c084fc', '#6b21a8'] },
      koi: { sky: ['#0f332b', '#081f1a', '#04120f'], fish: ['#fb923c', '#ffffff', '#facc15', '#fb7185'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332b'] },
      lantern: { sky: ['#17142b', '#0e0c1c', '#1c1218'], shape: 'round', pal: [['#fef08a', '#fbbf24', '#ef4444', '#7f1d1d'], ['#bbf7d0', '#34d399', '#059669', '#064e3b']], halo: '251,191,36', sw: ['#fbbf24', '#b91c1c'] },
      autumn: { sky: ['#381c10', '#24120a', '#140905'], shape: 'oval', cols: ['#f59e0b', '#d97706', '#b45309', '#dc2626'], wind: 10, sw: ['#f59e0b', '#7c2d12'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '163,230,53', g2: '250,204,21', tree: '5,22,14', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1c0e21'], c1: '#2dd4bf', c2: '#fbbf24', glow: '45,212,191', slant: -85, sw: ['#2dd4bf', '#fbbf24'] },
      butterfly: { sky: ['#191e38', '#0f1324', '#080a14'], cols: ['#38bdf8', '#2dd4bf', '#fde047', '#f472b6'], sw: ['#38bdf8', '#0f766e'] },
      cafe: { sky: ['#1c1614', '#291e19', '#140e0b'], frame: '#2e1c14', warm: '251,191,36', acc: '251,113,133', cool: '125,211,252', cup: '#fafaf9', sw: ['#fbbf24', '#2e1c14'] },
      dandelion: { sky: ['#1d2922', '#121a15', '#0a0f0c'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0f0a', '#2b160d', '#140a06'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b160d'] },
      river: { sky: ['#1b1b38', '#101024', '#080814'], lm: 'christ_ridge', br: 'suspension', boat: 'ferry', w: ['#0f253d', '#091829', '#050d17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#7dd3fc', sw: ['#fbbf24', '#1e3a8a'] },
      bamboo: { sky: ['#0d2b1f', '#071c14', '#04100b'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#065f46'] },
      hanji: { bg: '#f4ede0', hi: '#fcf8ef', lo: '#e8dcc7', sw: '#f4ede0' },
      wood: { bg: '#211110', hi: '#3b1c1a', lo: '#140908', gr: '190,100,80', sw: '#3b1c1a' },
      hinoki: { bg: '#f2e6d0', hi: '#faf3e5', lo: '#e5d3b3', gr: '170,130,75', sw: '#f2e6d0' },
      celadon: { bg: '#0f2233', hi: '#1b3e5e', lo: '#091521', cr: '147,197,253', sw: '#1b3e5e' },
      slate: { bg: '#121622', hi: '#212940', lo: '#0a0d14', ln: '148,163,184', sw: '#212940' },
      rose: { bg: '#fae9ef', hi: '#fff6f9', lo: '#f2d3de', sw: '#fae9ef' },
      terracotta: { bg: '#2e1610', hi: '#52261b', lo: '#1c0c09', sw: '#52261b' },
      sagepaper: { bg: '#e5eee5', hi: '#f4f8f4', lo: '#d6e4d6', sw: '#e5eee5' },
      jeju: { bg: '#17191f', hi: '#2a2e38', lo: '#0f1014', sw: '#2a2e38' },
      dusk: { bg: '#1f1429', hi: '#39234d', lo: '#120b1a', sw: '#39234d' },
      busan: { bg: '#072230', hi: '#0e425e', lo: '#04141c', sw: '#0e425e' },
      milktea: { bg: '#efe1ce', hi: '#faf2e6', lo: '#e2ceb3', sw: '#efe1ce' },
      plum: { bg: '#260d17', hi: '#4a172b', lo: '#17070e', sw: '#4a172b' },
      moss: { bg: '#0d1f16', hi: '#193b2a', lo: '#08140e', sw: '#193b2a' }
    },
    en: {
      snow: { horizon: 'vermont_barn', sky: ['#121f36', '#0b1424', '#060b14'], glow: 'rgba(251,191,36,0.12)', flake: '#f8fafc', star: '#e2e8f0', wind: -8, mist: false, sw: ['#e0f2fe', '#1e3a8a'] },
      marine: { sky: ['#073b4f', '#042430', '#02141c'], surf: '125,211,252', ray: '186,230,253', fish: ['#38bdf8', '#fbbf24', '#94a3b8', '#2dd4bf'], kelp: '6,38,48', sw: ['#38bdf8', '#0c4a6e'] },
      sakura: { sky: ['#38182e', '#220e1c', '#12070f'], petals: ['#fbcfe8', '#ffffff', '#f9a8d4'], branch: 'rgba(40,16,32,0.72)', wind: 8, sw: ['#fbcfe8', '#be185d'] },
      koi: { sky: ['#11332b', '#0a1f1a', '#05120f'], fish: ['#fb923c', '#ffffff', '#f59e0b', '#ef4444'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#11332b'] },
      lantern: { sky: ['#11162b', '#0a0d1c', '#17121e'], shape: 'kongming', pal: [['#fef08a', '#fde047', '#fb923c', '#9a3412']], halo: '253,224,71', sw: ['#fde047', '#c2410c'] },
      autumn: { sky: ['#3b180e', '#240e08', '#140704'], shape: 'maple', cols: ['#dc2626', '#ea580c', '#f59e0b', '#b91c1c'], wind: 12, sw: ['#ea580c', '#991b1b'] },
      firefly: { sky: ['#0c241a', '#071710', '#040d09'], g1: '163,230,53', g2: '250,204,21', tree: '6,20,14', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#0e1224', '#080a17', '#170b1a'], c1: '#38bdf8', c2: '#f43f5e', glow: '56,189,248', slant: -95, sw: ['#38bdf8', '#f43f5e'] },
      butterfly: { sky: ['#201936', '#140f24', '#0b0814'], cols: ['#fbbf24', '#38bdf8', '#f472b6', '#a3e635'], sw: ['#fbbf24', '#4c1d95'] },
      cafe: { sky: ['#171412', '#241c17', '#100c09'], frame: '#291a12', warm: '251,191,36', acc: '245,158,11', cool: '148,163,184', cup: '#e7e5e4', sw: ['#fbbf24', '#291a12'] },
      dandelion: { sky: ['#1b2620', '#101814', '#080d0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#1e3a2f'] },
      ember: { sky: ['#1a0d09', '#29130c', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#29130c'] },
      river: { sky: ['#141d36', '#0b1124', '#060914'], lm: 'tower_bridge', br: 'bascule', boat: 'ferry', w: ['#0e2138', '#091626', '#050c17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#0f172a'] },
      bamboo: { sky: ['#10241b', '#0a1711', '#050d09'], mist: '167,243,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(134,239,172,0.45)', sw: ['#4ade80', '#14532d'] },
      hanji: { bg: '#f3ede0', hi: '#fcf9f0', lo: '#e6dcc8', sw: '#f3ede0' },
      wood: { bg: '#1c130c', hi: '#302014', lo: '#100b07', gr: '185,135,80', sw: '#302014' },
      hinoki: { bg: '#f2e6d1', hi: '#faf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f2e6d1' },
      celadon: { bg: '#132421', hi: '#22423c', lo: '#0c1715', cr: '167,243,208', sw: '#22423c' },
      slate: { bg: '#141720', hi: '#242a3b', lo: '#0b0d14', ln: '148,163,184', sw: '#242a3b' },
      rose: { bg: '#f8eaef', hi: '#fff6f9', lo: '#eed4de', sw: '#f8eaef' },
      terracotta: { bg: '#2b1410', hi: '#4d231b', lo: '#1c0c09', sw: '#4d231b' },
      sagepaper: { bg: '#e7ede4', hi: '#f5f8f3', lo: '#dbe5d7', sw: '#e7ede4' },
      jeju: { bg: '#17191d', hi: '#292d36', lo: '#0f1013', sw: '#292d36' },
      dusk: { bg: '#1a1529', hi: '#30264d', lo: '#100c1a', sw: '#30264d' },
      busan: { bg: '#092030', hi: '#123e5e', lo: '#05131c', sw: '#123e5e' },
      milktea: { bg: '#efe4d4', hi: '#faf4eb', lo: '#e2d2bb', sw: '#efe4d4' },
      plum: { bg: '#211021', hi: '#3d1c3d', lo: '#140914', sw: '#3d1c3d' },
      moss: { bg: '#0e1d15', hi: '#1a3828', lo: '#08120c', sw: '#1a3828' }
    },
    ar: {
      snow: { horizon: 'crescent_pine', sky: ['#141a33', '#0c1124', '#070a14'], glow: 'rgba(253,224,71,0.14)', flake: '#f8fafc', star: '#fef08a', wind: 4, mist: false, sw: ['#fef08a', '#1e3a8a'] },
      marine: { sky: ['#054d59', '#032e36', '#02181c'], surf: '45,212,191', ray: '125,211,252', fish: ['#fb7185', '#fbbf24', '#2dd4bf', '#38bdf8'], kelp: '4,42,48', sw: ['#2dd4bf', '#0f766e'] },
      sakura: { sky: ['#381628', '#220d18', '#12060c'], petals: ['#fda4af', '#f472b6', '#ffe4e6'], branch: 'rgba(42,16,26,0.74)', wind: 6, sw: ['#fda4af', '#9f1239'] },
      koi: { sky: ['#0f332c', '#081f1a', '#04120f'], fish: ['#fbbf24', '#ffffff', '#fb923c', '#38bdf8'], pad: '20,184,166', rip: '#a7f3d0', sw: ['#fbbf24', '#0f332c'] },
      lantern: { sky: ['#1a132b', '#100c1c', '#1f1414'], shape: 'kongming', pal: [['#fef08a', '#fbbf24', '#d97706', '#78350f'], ['#e0f2fe', '#38bdf8', '#0284c7', '#0c4a6e']], halo: '251,191,36', sw: ['#fbbf24', '#92400e'] },
      autumn: { sky: ['#361f0e', '#211308', '#120a04'], shape: 'oval', cols: ['#d97706', '#f59e0b', '#b45309', '#fbbf24'], wind: 8, sw: ['#f59e0b', '#78350f'] },
      firefly: { sky: ['#0d241c', '#071712', '#040d0a'], g1: '250,204,21', g2: '163,230,53', tree: '6,20,16', sw: ['#facc15', '#15803d'] },
      rain: { sky: ['#11162b', '#0a0d1c', '#1a1024'], c1: '#38bdf8', c2: '#fbbf24', glow: '251,191,36', slant: -70, sw: ['#fbbf24', '#38bdf8'] },
      butterfly: { sky: ['#241736', '#160e21', '#0c0712'], cols: ['#fbbf24', '#38bdf8', '#f472b6', '#34d399'], sw: ['#fbbf24', '#581c87'] },
      cafe: { sky: ['#1f1610', '#2e1e14', '#140d08'], frame: '#331d10', warm: '251,191,36', acc: '245,158,11', cool: '148,163,184', cup: '#fef3c7', sw: ['#f59e0b', '#331d10'] },
      dandelion: { sky: ['#262118', '#17140e', '#0d0b08'], seed: 'rgba(254,243,199,0.6)', sw: ['#fde68a', '#451a03'] },
      ember: { sky: ['#1f0e09', '#2e140c', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2e140c'] },
      river: { sky: ['#1f1836', '#120e24', '#080714'], lm: 'pyramids', br: 'low', boat: 'felucca', w: ['#12213b', '#0b1629', '#050c17'], l1: '#fbbf24', l2: '#fde047', moon: '#fef9c3', rip: '#fcd34d', sw: ['#fbbf24', '#1e1b4b'] },
      bamboo: { sky: ['#122620', '#0b1814', '#060e0b'], mist: '253,230,138', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(253,230,138,0.45)', sw: ['#4ade80', '#064e3b'] },
      hanji: { bg: '#f4ead6', hi: '#fcf5e8', lo: '#e8d7b7', sw: '#f4ead6' },
      wood: { bg: '#21140d', hi: '#3b2316', lo: '#140b07', gr: '190,130,70', sw: '#3b2316' },
      hinoki: { bg: '#efe2cc', hi: '#faf1e2', lo: '#e2cea8', gr: '165,120,65', sw: '#efe2cc' },
      celadon: { bg: '#0e2426', hi: '#19454a', lo: '#081617', cr: '103,232,249', sw: '#19454a' },
      slate: { bg: '#171514', hi: '#2b2624', lo: '#0e0c0b', ln: '214,195,165', sw: '#2b2624' },
      rose: { bg: '#fae8ee', hi: '#fff5f8', lo: '#f0d0dc', sw: '#fae8ee' },
      terracotta: { bg: '#331710', hi: '#5c281b', lo: '#210e09', sw: '#5c281b' },
      sagepaper: { bg: '#e5efe4', hi: '#f4f9f3', lo: '#d4e6d2', sw: '#e5efe4' },
      jeju: { bg: '#171618', hi: '#2b282d', lo: '#0e0d0f', sw: '#2b282d' },
      dusk: { bg: '#291724', hi: '#4d2942', lo: '#170c14', sw: '#4d2942' },
      busan: { bg: '#072430', hi: '#0f475e', lo: '#04151c', sw: '#0f475e' },
      milktea: { bg: '#ede0cc', hi: '#f8f0e2', lo: '#e0ccb0', sw: '#ede0cc' },
      plum: { bg: '#290e1c', hi: '#4d1934', lo: '#17070f', sw: '#4d1934' },
      moss: { bg: '#0e2116', hi: '#1b402a', lo: '#08140d', sw: '#1b402a' }
    },
    hi: {
      snow: { horizon: 'himalaya', sky: ['#1c1e3d', '#12152b', '#080b17'], glow: 'rgba(251,191,36,0.20)', flake: '#f8fafc', star: '#fde68a', wind: 6, mist: false, sw: ['#fde68a', '#312e81'] },
      marine: { sky: ['#054d59', '#032f38', '#02191f'], surf: '45,212,191', ray: '125,211,252', fish: ['#2dd4bf', '#fbbf24', '#f472b6', '#38bdf8'], kelp: '4,44,50', sw: ['#2dd4bf', '#0e7490'] },
      sakura: { sky: ['#38162c', '#220d1b', '#12060e'], petals: ['#f9a8d4', '#fbcfe8', '#fde047'], branch: 'rgba(42,16,30,0.74)', wind: 8, sw: ['#f9a8d4', '#be185d'] },
      koi: { sky: ['#12332e', '#0a1f1c', '#051210'], fish: ['#fb7185', '#ffffff', '#f59e0b', '#fbbf24'], pad: '16,185,129', rip: '#fbcfe8', sw: ['#fb7185', '#12332e'] },
      lantern: { sky: ['#1f1024', '#140a18', '#0c050f'], shape: 'round', pal: [['#fef08a', '#fde047', '#f59e0b', '#9a3412'], ['#ffe4e6', '#fb7185', '#f97316', '#7c2d12']], halo: '251,191,36', sw: ['#fbbf24', '#c2410c'] },
      autumn: { sky: ['#3b1410', '#240b09', '#140504'], shape: 'maple', cols: ['#dc2626', '#ea580c', '#f59e0b', '#b91c1c'], wind: 6, sw: ['#dc2626', '#7f1d1d'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '250,204,21', g2: '163,230,53', tree: '5,22,14', sw: ['#facc15', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1f0e21'], c1: '#38bdf8', c2: '#fb923c', glow: '251,146,60', slant: -100, sw: ['#fb923c', '#38bdf8'] },
      butterfly: { sky: ['#22183b', '#140e24', '#0a0714'], cols: ['#fbbf24', '#f472b6', '#2dd4bf', '#38bdf8'], sw: ['#fbbf24', '#6b21a8'] },
      cafe: { sky: ['#1c1410', '#291b14', '#120b08'], frame: '#2e1a10', warm: '251,191,36', acc: '249,115,22', cool: '148,163,184', cup: '#d97706', sw: ['#f59e0b', '#2e1a10'] },
      dandelion: { sky: ['#1c2924', '#101a16', '#080e0c'], seed: 'rgba(254,243,199,0.58)', sw: ['#fde68a', '#134e4a'] },
      ember: { sky: ['#1f0e09', '#2e130c', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2e130c'] },
      river: { sky: ['#261736', '#160e24', '#0b0714'], lm: 'ghats', br: 'low', boat: 'diya', w: ['#121d38', '#0b1326', '#050914'], l1: '#fbbf24', l2: '#fb923c', moon: '#fef9c3', rip: '#fcd34d', sw: ['#fb923c', '#312e81'] },
      bamboo: { sky: ['#0d291d', '#071a12', '#040f0a'], mist: '167,243,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(134,239,172,0.48)', sw: ['#4ade80', '#064e3b'] },
      hanji: { bg: '#f5ecdb', hi: '#fcf7ec', lo: '#ead9be', sw: '#f5ecdb' },
      wood: { bg: '#21140d', hi: '#3b2316', lo: '#140b07', gr: '205,145,80', sw: '#3b2316' },
      hinoki: { bg: '#f2e5ce', hi: '#faf2e4', lo: '#e4d0af', gr: '175,130,70', sw: '#f2e5ce' },
      celadon: { bg: '#10212e', hi: '#1c3c54', lo: '#09141c', cr: '125,211,252', sw: '#1c3c54' },
      slate: { bg: '#131722', hi: '#222a40', lo: '#0b0d14', ln: '148,163,184', sw: '#222a40' },
      rose: { bg: '#fbe9f0', hi: '#fff6fa', lo: '#f2d0df', sw: '#fbe9f0' },
      terracotta: { bg: '#2e150e', hi: '#542518', lo: '#1c0c08', sw: '#542518' },
      sagepaper: { bg: '#e6ede2', hi: '#f5f8f2', lo: '#d7e3d0', sw: '#e6ede2' },
      jeju: { bg: '#18181c', hi: '#2b2b33', lo: '#101013', sw: '#2b2b33' },
      dusk: { bg: '#261426', hi: '#472347', lo: '#140a14', sw: '#472347' },
      busan: { bg: '#07222e', hi: '#0f4259', lo: '#04141c', sw: '#0f4259' },
      milktea: { bg: '#eedec8', hi: '#faf1e3', lo: '#e0cab0', sw: '#eedec8' },
      plum: { bg: '#240c21', hi: '#45163f', lo: '#140612', sw: '#45163f' },
      moss: { bg: '#0e2115', hi: '#1a3d27', lo: '#08140d', sw: '#1a3d27' }
    },
    ru: {
      snow: { horizon: 'kremlin', sky: ['#141c38', '#0c1226', '#070a17'], glow: 'rgba(245,158,11,0.16)', flake: '#ffffff', star: '#bae6fd', wind: 18, mist: false, sw: ['#fde68a', '#1e3a8a'] },
      marine: { sky: ['#092b3d', '#051a26', '#020e17'], surf: '125,211,252', ray: '186,230,253', fish: ['#38bdf8', '#94a3b8', '#bae6fd', '#2dd4bf'], kelp: '6,32,44', sw: ['#7dd3fc', '#0c4a6e'] },
      sakura: { sky: ['#36182c', '#210e1b', '#12070e'], petals: ['#fbcfe8', '#f9a8d4', '#fff1f2'], branch: 'rgba(40,16,30,0.72)', wind: 8, sw: ['#f9a8d4', '#9d174d'] },
      koi: { sky: ['#0f2d2b', '#081c1a', '#04100f'], fish: ['#fb923c', '#ffffff', '#ef4444', '#facc15'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f2d2b'] },
      lantern: { sky: ['#121833', '#0b0f21', '#181426'], shape: 'kongming', pal: [['#fef08a', '#fde047', '#fb923c', '#9a3412']], halo: '253,224,71', sw: ['#fde047', '#312e81'] },
      autumn: { sky: ['#1f293b', '#141b29', '#0b0f17'], shape: 'birch', cols: ['#fde047', '#facc15', '#eab308', '#fef08a'], wind: -10, sw: ['#fde047', '#1e293b'] },
      firefly: { sky: ['#0a2118', '#06140f', '#030b08'], g1: '163,230,53', g2: '250,204,21', tree: '5,18,12', sw: ['#a3e635', '#14532d'] },
      rain: { sky: ['#121329', '#0a0b1a', '#1b0d1f'], c1: '#38bdf8', c2: '#f43f5e', glow: '244,63,94', slant: -105, sw: ['#f43f5e', '#38bdf8'] },
      butterfly: { sky: ['#1c1e36', '#101224', '#080914'], cols: ['#fde047', '#38bdf8', '#f472b6', '#a3e635'], sw: ['#38bdf8', '#312e81'] },
      cafe: { sky: ['#171624', '#221c1a', '#100c0b'], frame: '#291a14', warm: '251,191,36', acc: '251,113,133', cool: '125,211,252', cup: '#f5f5f4', sw: ['#fbbf24', '#291a14'] },
      dandelion: { sky: ['#1a2626', '#101818', '#080d0d'], seed: 'rgba(241,245,249,0.62)', sw: ['#e2e8f0', '#1e293b'] },
      ember: { sky: ['#1c0e0a', '#2b140d', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b140d'] },
      river: { sky: ['#141d38', '#0b1124', '#060914'], lm: 'spire_drawbridge', br: 'bascule', boat: 'ferry', w: ['#0e2138', '#091526', '#050b17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#1e3a8a'] },
      bamboo: { sky: ['#0c211b', '#071410', '#040b09'], mist: '186,230,253', body: '17,74,54', leaf: '52,211,153', fall: 'rgba(134,239,172,0.42)', sw: ['#34d399', '#064e3b'] },
      hanji: { bg: '#f4efe6', hi: '#fcfaf5', lo: '#e8dfd1', sw: '#f4efe6' },
      wood: { bg: '#1e140d', hi: '#332216', lo: '#120b07', gr: '190,140,85', sw: '#332216' },
      hinoki: { bg: '#f2e6d3', hi: '#faf3e6', lo: '#e4d1b4', gr: '165,125,75', sw: '#f2e6d3' },
      celadon: { bg: '#0c241c', hi: '#174536', lo: '#071711', cr: '110,231,183', sw: '#174536' },
      slate: { bg: '#121620', hi: '#21293b', lo: '#0a0d14', ln: '148,163,184', sw: '#21293b' },
      rose: { bg: '#f7e9ee', hi: '#fff6f9', lo: '#ebd1db', sw: '#f7e9ee' },
      terracotta: { bg: '#1a1e2e', hi: '#2e3654', lo: '#10131f', sw: '#2e3654' },
      sagepaper: { bg: '#e6ede6', hi: '#f4f8f4', lo: '#d7e3d7', sw: '#e6ede6' },
      jeju: { bg: '#16181d', hi: '#282c36', lo: '#0e1014', sw: '#282c36' },
      dusk: { bg: '#1c1429', hi: '#34244d', lo: '#110b1a', sw: '#34244d' },
      busan: { bg: '#091d2b', hi: '#123954', lo: '#05111a', sw: '#123954' },
      milktea: { bg: '#efe3d1', hi: '#faf3e8', lo: '#e2d0b6', sw: '#efe3d1' },
      plum: { bg: '#240e1d', hi: '#451937', lo: '#140710', sw: '#451937' },
      moss: { bg: '#0d1c15', hi: '#193628', lo: '#08120d', sw: '#193628' }
    },
    vi: {
      snow: { horizon: 'volcano_mist', sky: ['#14212e', '#0c1620', '#070e14'], glow: 'rgba(167,243,208,0.16)', flake: '#e0f2fe', star: '#bae6fd', wind: 4, mist: true, sw: ['#a7f3d0', '#1e3a8a'] },
      marine: { sky: ['#054d52', '#032e31', '#02181a'], surf: '45,212,191', ray: '167,243,208', fish: ['#2dd4bf', '#fbbf24', '#fb7185', '#38bdf8'], kelp: '4,44,44', sw: ['#2dd4bf', '#065f46'] },
      sakura: { sky: ['#3b1628', '#240c18', '#14060c'], petals: ['#fda4af', '#fb7185', '#fecdd3'], branch: 'rgba(42,14,24,0.74)', wind: 6, sw: ['#fb7185', '#be185d'] },
      koi: { sky: ['#10332b', '#091f1a', '#05120f'], fish: ['#fb7185', '#ffffff', '#fb923c', '#facc15'], pad: '16,185,129', rip: '#fbcfe8', sw: ['#fb7185', '#10332b'] },
      lantern: { sky: ['#1a132b', '#100c1c', '#1f1218'], shape: 'round', pal: [['#fef08a', '#facc15', '#ea580c', '#7c2d12'], ['#ffe4e6', '#fb7185', '#e11d48', '#881337'], ['#d1fae5', '#34d399', '#059669', '#064e3b'], ['#e0f2fe', '#38bdf8', '#0284c7', '#0c4a6e']], halo: '251,191,36', sw: ['#fb7185', '#059669'] },
      autumn: { sky: ['#381f0e', '#241308', '#140a04'], shape: 'oval', cols: ['#f59e0b', '#ea580c', '#d97706', '#fbbf24'], wind: 8, sw: ['#f59e0b', '#9a3412'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '163,230,53', g2: '250,204,21', tree: '5,22,14', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1c0e21'], c1: '#2dd4bf', c2: '#fb923c', glow: '45,212,191', slant: -85, sw: ['#2dd4bf', '#fb923c'] },
      butterfly: { sky: ['#1a2138', '#101424', '#080b14'], cols: ['#34d399', '#fbbf24', '#38bdf8', '#f472b6'], sw: ['#34d399', '#1e40af'] },
      cafe: { sky: ['#1c1512', '#291c15', '#120c09'], frame: '#2c1a10', warm: '251,191,36', acc: '245,158,11', cool: '125,211,252', cup: '#fafaf9', sw: ['#d97706', '#2c1a10'] },
      dandelion: { sky: ['#1b2922', '#101a15', '#080e0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0e09', '#2b140c', '#140805'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b140c'] },
      river: { sky: ['#1b1838', '#100e24', '#080714'], lm: 'pagoda', br: 'multi_arch', boat: 'sampan', w: ['#0f233b', '#0a182b', '#050d17'], l1: '#fde047', l2: '#fb7185', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fb7185', '#1e1b4b'] },
      bamboo: { sky: ['#0e291f', '#081a13', '#040f0a'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#065f46'] },
      hanji: { bg: '#f4ede0', hi: '#fcf8ef', lo: '#e6dac4', sw: '#f4ede0' },
      wood: { bg: '#1e110c', hi: '#361e14', lo: '#120a07', gr: '185,120,75', sw: '#361e14' },
      hinoki: { bg: '#f2e6d1', hi: '#faf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f2e6d1' },
      celadon: { bg: '#0f2422', hi: '#1b4541', lo: '#091715', cr: '153,246,228', sw: '#1b4541' },
      slate: { bg: '#131720', hi: '#222a3b', lo: '#0b0d14', ln: '148,163,184', sw: '#222a3b' },
      rose: { bg: '#fae9ef', hi: '#fff6f9', lo: '#f2d2dd', sw: '#fae9ef' },
      terracotta: { bg: '#2b1511', hi: '#4d241c', lo: '#1c0c0a', sw: '#4d241c' },
      sagepaper: { bg: '#e6efe6', hi: '#f4f9f4', lo: '#d6e5d6', sw: '#e6efe6' },
      jeju: { bg: '#17191d', hi: '#292d36', lo: '#0f1013', sw: '#292d36' },
      dusk: { bg: '#1e1429', hi: '#38244d', lo: '#110b1a', sw: '#38244d' },
      busan: { bg: '#07222e', hi: '#0f4259', lo: '#04141c', sw: '#0f4259' },
      milktea: { bg: '#ede0cc', hi: '#f8f0e2', lo: '#e0ccb0', sw: '#ede0cc' },
      plum: { bg: '#260d19', hi: '#4a1730', lo: '#17070f', sw: '#4a1730' },
      moss: { bg: '#0d1f15', hi: '#193b28', lo: '#08140d', sw: '#193b28' }
    },
    th: {
      snow: { horizon: 'volcano_mist', sky: ['#142030', '#0c1521', '#070c14'], glow: 'rgba(186,230,253,0.16)', flake: '#e0f2fe', star: '#fde68a', wind: 4, mist: true, sw: ['#bae6fd', '#1e3a8a'] },
      marine: { sky: ['#05525e', '#033038', '#021b20'], surf: '45,212,191', ray: '125,211,252', fish: ['#2dd4bf', '#fbbf24', '#fb7185', '#38bdf8'], kelp: '4,44,50', sw: ['#2dd4bf', '#0e7490'] },
      sakura: { sky: ['#38162a', '#220d1a', '#12060e'], petals: ['#f9a8d4', '#fbcfe8', '#fde047'], branch: 'rgba(40,16,28,0.74)', wind: 6, sw: ['#f9a8d4', '#be185d'] },
      koi: { sky: ['#0f332c', '#081f1a', '#04120f'], fish: ['#fb923c', '#ffffff', '#f59e0b', '#fb7185'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332c'] },
      lantern: { sky: ['#14142b', '#0b0b1c', '#1a1216'], shape: 'kongming', pal: [['#fffbeb', '#fde047', '#fb923c', '#9a3412']], halo: '253,224,71', sw: ['#fde047', '#ea580c'] },
      autumn: { sky: ['#38220d', '#241507', '#140b03'], shape: 'oval', cols: ['#facc15', '#f59e0b', '#fbbf24', '#ea580c'], wind: 6, sw: ['#facc15', '#92400e'] },
      firefly: { sky: ['#0b261c', '#061711', '#030d09'], g1: '163,230,53', g2: '250,204,21', tree: '5,22,15', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#17112b', '#0e0a1c', '#1f0d1a'], c1: '#2dd4bf', c2: '#fbbf24', glow: '251,191,36', slant: -85, sw: ['#fbbf24', '#2dd4bf'] },
      butterfly: { sky: ['#1b1e38', '#101224', '#080914'], cols: ['#34d399', '#fbbf24', '#f472b6', '#38bdf8'], sw: ['#fbbf24', '#0f766e'] },
      cafe: { sky: ['#1c1612', '#291e16', '#120c09'], frame: '#2c1c12', warm: '251,191,36', acc: '245,158,11', cool: '125,211,252', cup: '#fafaf9', sw: ['#fbbf24', '#2c1c12'] },
      dandelion: { sky: ['#1b2922', '#101a15', '#080e0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0f0a', '#2b150d', '#140906'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b150d'] },
      river: { sky: ['#1c1738', '#100d24', '#080614'], lm: 'prang', br: 'cable', boat: 'sampan', w: ['#0f233b', '#0a182b', '#050d17'], l1: '#fde047', l2: '#fb923c', moon: '#fef9c3', rip: '#fcd34d', sw: ['#fde047', '#312e81'] },
      bamboo: { sky: ['#0e2b20', '#081c14', '#04100b'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#065f46'] },
      hanji: { bg: '#f4ede0', hi: '#fcf8ef', lo: '#e6dbc4', sw: '#f4ede0' },
      wood: { bg: '#21150c', hi: '#3b2514', lo: '#140c07', gr: '195,140,75', sw: '#3b2514' },
      hinoki: { bg: '#f3e7d1', hi: '#fbf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f3e7d1' },
      celadon: { bg: '#102622', hi: '#1c473f', lo: '#091714', cr: '167,243,208', sw: '#1c473f' },
      slate: { bg: '#141720', hi: '#242a3b', lo: '#0b0d14', ln: '148,163,184', sw: '#242a3b' },
      rose: { bg: '#fae9ef', hi: '#fff6f9', lo: '#f2d2dd', sw: '#fae9ef' },
      terracotta: { bg: '#2b1510', hi: '#4d241b', lo: '#1c0c09', sw: '#4d241b' },
      sagepaper: { bg: '#e5efe4', hi: '#f4f9f3', lo: '#d5e6d3', sw: '#e5efe4' },
      jeju: { bg: '#17191d', hi: '#292d36', lo: '#0f1013', sw: '#292d36' },
      dusk: { bg: '#21152b', hi: '#3d2552', lo: '#120b1a', sw: '#3d2552' },
      busan: { bg: '#07242e', hi: '#0f4559', lo: '#04141c', sw: '#0f4559' },
      milktea: { bg: '#f2dcc4', hi: '#fcf0e2', lo: '#e6c5a3', sw: '#f2dcc4' },
      plum: { bg: '#240c1f', hi: '#45163b', lo: '#140611', sw: '#45163b' },
      moss: { bg: '#0e2115', hi: '#1a3d27', lo: '#08140d', sw: '#1a3d27' }
    },
    tl: {
      snow: { horizon: 'volcano_mist', sky: ['#14212e', '#0c1620', '#070e14'], glow: 'rgba(167,243,208,0.16)', flake: '#e0f2fe', star: '#bae6fd', wind: 4, mist: true, sw: ['#bae6fd', '#1e3a8a'] },
      marine: { sky: ['#055261', '#03303b', '#021a20'], surf: '34,211,238', ray: '125,211,252', fish: ['#22d3ee', '#fbbf24', '#fb7185', '#34d399'], kelp: '4,44,50', sw: ['#22d3ee', '#0e7490'] },
      sakura: { sky: ['#38172b', '#220e1b', '#12060e'], petals: ['#fbcfe8', '#ffffff', '#f9a8d4'], branch: 'rgba(40,16,28,0.74)', wind: 6, sw: ['#fbcfe8', '#be185d'] },
      koi: { sky: ['#0f332c', '#081f1a', '#04120f'], fish: ['#fb923c', '#ffffff', '#f59e0b', '#fb7185'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332c'] },
      lantern: { sky: ['#14162e', '#0c0d1f', '#1a1019'], shape: 'star', pal: [['#fef08a', '#fde047', '#ef4444', '#7f1d1d'], ['#e0f2fe', '#38bdf8', '#22c55e', '#14532d']], halo: '253,224,71', sw: ['#fde047', '#dc2626'] },
      autumn: { sky: ['#38220d', '#241507', '#140b03'], shape: 'oval', cols: ['#facc15', '#f59e0b', '#fbbf24', '#ea580c'], wind: 8, sw: ['#facc15', '#92400e'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '163,230,53', g2: '250,204,21', tree: '5,22,14', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1c0e21'], c1: '#38bdf8', c2: '#f43f5e', glow: '56,189,248', slant: -90, sw: ['#38bdf8', '#f43f5e'] },
      butterfly: { sky: ['#1b1e38', '#101224', '#080914'], cols: ['#fbbf24', '#f472b6', '#34d399', '#38bdf8'], sw: ['#fbbf24', '#0f766e'] },
      cafe: { sky: ['#1c1612', '#291e16', '#120c09'], frame: '#2c1c12', warm: '251,191,36', acc: '245,158,11', cool: '125,211,252', cup: '#fafaf9', sw: ['#f59e0b', '#2c1c12'] },
      dandelion: { sky: ['#1b2922', '#101a15', '#080e0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0f0a', '#2b150d', '#140906'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b150d'] },
      river: { sky: ['#1a1936', '#0f0f24', '#080714'], lm: 'namsan', br: 'arch', boat: 'ferry', w: ['#0f233b', '#0a182b', '#050d17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#1e3a8a'] },
      bamboo: { sky: ['#0e2b20', '#081c14', '#04100b'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#065f46'] },
      hanji: { bg: '#f4efe6', hi: '#fcfaf5', lo: '#e8e0d2', sw: '#f4efe6' },
      wood: { bg: '#21120c', hi: '#3b1f14', lo: '#140a07', gr: '195,120,75', sw: '#3b1f14' },
      hinoki: { bg: '#f2e6d1', hi: '#faf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f2e6d1' },
      celadon: { bg: '#0f2422', hi: '#1b4541', lo: '#091715', cr: '153,246,228', sw: '#1b4541' },
      slate: { bg: '#131720', hi: '#222a3b', lo: '#0b0d14', ln: '148,163,184', sw: '#222a3b' },
      rose: { bg: '#f8eff2', hi: '#fff9fb', lo: '#eedde3', sw: '#f8eff2' },
      terracotta: { bg: '#2b1510', hi: '#4d241b', lo: '#1c0c09', sw: '#4d241b' },
      sagepaper: { bg: '#e5efe4', hi: '#f4f9f3', lo: '#d5e6d3', sw: '#e5efe4' },
      jeju: { bg: '#17191d', hi: '#292d36', lo: '#0f1013', sw: '#292d36' },
      dusk: { bg: '#241426', hi: '#452247', lo: '#140a14', sw: '#452247' },
      busan: { bg: '#07222e', hi: '#0f4259', lo: '#04141c', sw: '#0f4259' },
      milktea: { bg: '#efe2ce', hi: '#faf2e6', lo: '#e2ceb2', sw: '#efe2ce' },
      plum: { bg: '#240d1d', hi: '#451737', lo: '#140710', sw: '#451737' },
      moss: { bg: '#0d1f15', hi: '#193b28', lo: '#08140d', sw: '#193b28' }
    },
    id: {
      snow: { horizon: 'volcano_mist', sky: ['#162030', '#0e1521', '#070b14'], glow: 'rgba(186,230,253,0.16)', flake: '#e0f2fe', star: '#fde68a', wind: 4, mist: true, sw: ['#bae6fd', '#1e3a8a'] },
      marine: { sky: ['#05525e', '#033038', '#021b20'], surf: '34,211,238', ray: '125,211,252', fish: ['#22d3ee', '#fbbf24', '#fb7185', '#34d399'], kelp: '4,44,50', sw: ['#22d3ee', '#0e7490'] },
      sakura: { sky: ['#38162a', '#220d1a', '#12060e'], petals: ['#fda4af', '#f472b6', '#ffe4e6'], branch: 'rgba(40,16,28,0.74)', wind: 6, sw: ['#f472b6', '#be185d'] },
      koi: { sky: ['#0f332c', '#081f1a', '#04120f'], fish: ['#fb923c', '#ffffff', '#f59e0b', '#fb7185'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332c'] },
      lantern: { sky: ['#14142b', '#0b0b1c', '#1a1216'], shape: 'kongming', pal: [['#fffbeb', '#fde047', '#fb923c', '#9a3412']], halo: '253,224,71', sw: ['#fde047', '#ea580c'] },
      autumn: { sky: ['#381f0e', '#241308', '#140a04'], shape: 'oval', cols: ['#f59e0b', '#ea580c', '#d97706', '#fbbf24'], wind: 8, sw: ['#f59e0b', '#9a3412'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '163,230,53', g2: '250,204,21', tree: '5,22,14', sw: ['#a3e635', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1c0e21'], c1: '#2dd4bf', c2: '#fb923c', glow: '45,212,191', slant: -85, sw: ['#2dd4bf', '#fb923c'] },
      butterfly: { sky: ['#1b1e38', '#101224', '#080914'], cols: ['#34d399', '#fbbf24', '#38bdf8', '#f472b6'], sw: ['#34d399', '#0f766e'] },
      cafe: { sky: ['#1c1612', '#291e16', '#120c09'], frame: '#2c1c12', warm: '251,191,36', acc: '245,158,11', cool: '125,211,252', cup: '#fafaf9', sw: ['#d97706', '#2c1c12'] },
      dandelion: { sky: ['#1b2922', '#101a15', '#080e0b'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0f0a', '#2b150d', '#140906'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b150d'] },
      river: { sky: ['#1a1936', '#0f0f24', '#080714'], lm: 'pagoda', br: 'suspension', boat: 'sampan', w: ['#0f233b', '#0a182b', '#050d17'], l1: '#fde047', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fde047', '#1e3a8a'] },
      bamboo: { sky: ['#0e2b20', '#081c14', '#04100b'], mist: '167,243,208', body: '21,128,61', leaf: '74,222,128', fall: 'rgba(134,239,172,0.5)', sw: ['#4ade80', '#065f46'] },
      hanji: { bg: '#f4ede0', hi: '#fcf8ef', lo: '#e6dbc4', sw: '#f4ede0' },
      wood: { bg: '#21150c', hi: '#3b2514', lo: '#140c07', gr: '195,140,75', sw: '#3b2514' },
      hinoki: { bg: '#f3e7d1', hi: '#fbf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f3e7d1' },
      celadon: { bg: '#102622', hi: '#1c473f', lo: '#091714', cr: '167,243,208', sw: '#1c473f' },
      slate: { bg: '#141720', hi: '#242a3b', lo: '#0b0d14', ln: '148,163,184', sw: '#242a3b' },
      rose: { bg: '#fae8ed', hi: '#fff5f8', lo: '#f0ced8', sw: '#fae8ed' },
      terracotta: { bg: '#2b1510', hi: '#4d241b', lo: '#1c0c09', sw: '#4d241b' },
      sagepaper: { bg: '#e5efe4', hi: '#f4f9f3', lo: '#d5e6d3', sw: '#e5efe4' },
      jeju: { bg: '#17191d', hi: '#292d36', lo: '#0f1013', sw: '#292d36' },
      dusk: { bg: '#21152b', hi: '#3d2552', lo: '#120b1a', sw: '#3d2552' },
      busan: { bg: '#07242e', hi: '#0f4559', lo: '#04141c', sw: '#0f4559' },
      milktea: { bg: '#ede0cc', hi: '#f8f0e2', lo: '#e0ccb0', sw: '#ede0cc' },
      plum: { bg: '#240c1f', hi: '#45163b', lo: '#140611', sw: '#45163b' },
      moss: { bg: '#0e2115', hi: '#1a3d27', lo: '#08140d', sw: '#1a3d27' }
    },
    tr: {
      snow: { horizon: 'alpine_peaks', sky: ['#141f38', '#0d1426', '#070b14'], glow: 'rgba(147,197,253,0.18)', flake: '#f8fafc', star: '#fde68a', wind: 8, mist: false, sw: ['#e0f2fe', '#1d4ed8'] },
      marine: { sky: ['#054d6e', '#032f45', '#021a26'], surf: '56,189,248', ray: '125,211,252', fish: ['#38bdf8', '#fbbf24', '#fb7185', '#2dd4bf'], kelp: '4,42,58', sw: ['#0ea5e9', '#0369a1'] },
      sakura: { sky: ['#3b1224', '#240a16', '#14050c'], petals: ['#fb7185', '#f43f5e', '#fbbf24'], branch: 'rgba(42,14,22,0.74)', wind: 6, sw: ['#f43f5e', '#fbbf24'] },
      koi: { sky: ['#0f332c', '#081f1a', '#04120f'], fish: ['#fb923c', '#ffffff', '#ef4444', '#fbbf24'], pad: '16,185,129', rip: '#a7f3d0', sw: ['#fb923c', '#0f332c'] },
      lantern: { sky: ['#26162e', '#170d1f', '#1c1118'], shape: 'balloon', pal: [['#fef08a', '#fb923c', '#e11d48', '#881337'], ['#e0f2fe', '#38bdf8', '#2563eb', '#1e3a8a'], ['#fce7f3', '#f472b6', '#c026d3', '#701a75']], halo: '251,146,60', sw: ['#fb923c', '#be185d'] },
      autumn: { sky: ['#381c0e', '#241208', '#140904'], shape: 'oval', cols: ['#d97706', '#ea580c', '#f59e0b', '#dc2626'], wind: 10, sw: ['#d97706', '#7c2d12'] },
      firefly: { sky: ['#0b261b', '#061710', '#030d09'], g1: '250,204,21', g2: '163,230,53', tree: '5,22,14', sw: ['#facc15', '#15803d'] },
      rain: { sky: ['#14142b', '#0c0c1a', '#1c0e21'], c1: '#38bdf8', c2: '#fb7185', glow: '251,113,133', slant: -85, sw: ['#fb7185', '#38bdf8'] },
      butterfly: { sky: ['#201936', '#140f24', '#0b0814'], cols: ['#fbbf24', '#f472b6', '#38bdf8', '#34d399'], sw: ['#fbbf24', '#581c87'] },
      cafe: { sky: ['#1f1410', '#2e1b14', '#140b08'], frame: '#331c12', warm: '251,191,36', acc: '239,68,68', cool: '148,163,184', cup: '#fafaf9', sw: ['#ef4444', '#331c12'] },
      dandelion: { sky: ['#1d2922', '#121a15', '#0a0f0c'], seed: 'rgba(241,245,249,0.58)', sw: ['#e2e8f0', '#14532d'] },
      ember: { sky: ['#1c0f0a', '#2b150d', '#140906'], s1: '#fde047', s2: '#f97316', sw: ['#f97316', '#2b150d'] },
      river: { sky: ['#1c1836', '#100e24', '#080714'], lm: 'minaret', br: 'suspension', boat: 'ferry', w: ['#0f233b', '#0a182b', '#050d17'], l1: '#fb7185', l2: '#38bdf8', moon: '#fef9c3', rip: '#93c5fd', sw: ['#fb7185', '#1e3a8a'] },
      bamboo: { sky: ['#0d261c', '#071711', '#040d09'], mist: '167,243,208', body: '22,101,52', leaf: '74,222,128', fall: 'rgba(134,239,172,0.45)', sw: ['#4ade80', '#064e3b'] },
      hanji: { bg: '#f4ede0', hi: '#fcf8ef', lo: '#e8dcc7', sw: '#f4ede0' },
      wood: { bg: '#1e140e', hi: '#332218', lo: '#120c08', gr: '180,130,80', sw: '#332218' },
      hinoki: { bg: '#f2e6d1', hi: '#faf3e5', lo: '#e4d1b2', gr: '165,125,75', sw: '#f2e6d1' },
      celadon: { bg: '#0c2333', hi: '#164261', lo: '#071621', cr: '125,211,252', sw: '#164261' },
      slate: { bg: '#16161c', hi: '#282833', lo: '#0d0d12', ln: '180,175,165', sw: '#282833' },
      rose: { bg: '#fae8ee', hi: '#fff5f8', lo: '#f0ceda', sw: '#fae8ee' },
      terracotta: { bg: '#2e1610', hi: '#52261b', lo: '#1c0c09', sw: '#52261b' },
      sagepaper: { bg: '#e7ede4', hi: '#f5f8f3', lo: '#dbe5d7', sw: '#e7ede4' },
      jeju: { bg: '#18181c', hi: '#2b2b33', lo: '#101013', sw: '#2b2b33' },
      dusk: { bg: '#241426', hi: '#452247', lo: '#140a14', sw: '#452247' },
      busan: { bg: '#082233', hi: '#104263', lo: '#04141c', sw: '#104263' },
      milktea: { bg: '#f5efe6', hi: '#fcf9f3', lo: '#e8dfd1', sw: '#f5efe6' },
      plum: { bg: '#240d1e', hi: '#451739', lo: '#140711', sw: '#451739' },
      moss: { bg: '#0e2115', hi: '#1a3d27', lo: '#08140d', sw: '#1a3d27' }
    }
  };

  const GROVE_TYPES = {
    de: 'pines', ru: 'pines', en: 'pines', tr: 'pines',
    it: 'cypress', es: 'cypress', fr: 'cypress',
    ar: 'palms', pt: 'palms'
  };
  const CAFE_STYLES = {
    ja: 'kissaten',
    fr: 'parisian', es: 'parisian', it: 'parisian', de: 'parisian', pt: 'parisian', ru: 'parisian',
    'zh-Hans': 'teahouse', 'zh-Hant': 'teahouse', vi: 'teahouse', th: 'teahouse', tl: 'teahouse', id: 'teahouse',
    ar: 'qahwa', tr: 'qahwa', hi: 'qahwa'
  };
  const PETAL_SHAPES = {
    'zh-Hans': 'plum', 'zh-Hant': 'plum', vi: 'plum', th: 'plum', tl: 'plum', id: 'plum',
    pt: 'jacaranda',
    tr: 'tulip',
    es: 'rose', fr: 'rose', it: 'rose', ar: 'rose', hi: 'rose'
  };
  const NEON_STYLES = {
    ko: 'vertical_signs', ja: 'vertical_signs', 'zh-Hans': 'vertical_signs', 'zh-Hant': 'vertical_signs',
    vi: 'vertical_signs', th: 'vertical_signs', tl: 'vertical_signs', id: 'vertical_signs'
  };
  const WATER_STYLES = {
    ru: 'ice',
    es: 'med', fr: 'med', it: 'med', tr: 'med'
  };

  function gradSwatch(a, b) {
    return 'linear-gradient(135deg,' + a + ',' + b + ')';
  }

  function getLocalizedThemeName(themeId, langId, fallbackName) {
    if (isUniversalTheme(themeId)) return fallbackName || themeId;
    const map = THEME_LOCALIZATIONS[langId] || THEME_LOCALIZATIONS.ko;
    return (map && map[themeId]) || fallbackName || themeId;
  }

  function getThemeVisualSpec(themeId, langId, baseTheme) {
    const fallbackName = baseTheme ? baseTheme.name : themeId;
    const fallbackColor = baseTheme ? baseTheme.color : '#0a1426';
    if (isUniversalTheme(themeId)) {
      return {
        id: themeId,
        name: fallbackName,
        color: fallbackColor,
        universal: true,
        bg: null,
        bgGrad: null,
        bgSize: null,
        sceneStyle: null
      };
    }

    const p = LANG_VISUAL_PROFILES[langId] || LANG_VISUAL_PROFILES.ko;
    const name = getLocalizedThemeName(themeId, langId, fallbackName);

    // 1. Dynamic Canvas Scenes (14 cultural)
    if (themeId === 'snow-dyn') {
      const s = p.snow;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 60%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { horizon: s.horizon, skyGlow: s.glow, flakeColor: s.flake, starColor: s.star, windBias: s.wind, mistMode: s.mist }
      };
    }
    if (themeId === 'marine-dyn') {
      const s = p.marine;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 55%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { surfTop: s.surf, rayColor: s.ray, fishColors: s.fish, kelpColor: s.kelp, waterStyle: WATER_STYLES[langId] || 'reef' }
      };
    }
    if (themeId === 'sakura-dyn') {
      const s = p.sakura;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'radial-gradient(circle at 30% 20%, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 55%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { petals: s.petals, branchColor: s.branch, windBias: s.wind, petalShape: PETAL_SHAPES[langId] || 'cherry', torii: langId === 'ja' }
      };
    }
    if (themeId === 'koi-dyn') {
      const s = p.koi;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[1],
        bgGrad: 'radial-gradient(circle at 50% 45%, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 78%)',
        sceneStyle: { fishColors: s.fish, padColor: s.pad, rippleColor: s.rip }
      };
    }
    if (themeId === 'lantern-dyn') {
      const s = p.lantern;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[1],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 65%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { lanternPalette: s.pal, haloRgb: s.halo, shape: langId === 'ar' ? 'fanous' : s.shape }
      };
    }
    if (themeId === 'autumn-dyn') {
      const s = p.autumn;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 60%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { leafShape: s.shape, colors: s.cols, windBias: s.wind }
      };
    }
    if (themeId === 'firefly-dyn') {
      const s = p.firefly;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 60%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { glow1Rgb: s.g1, glow2Rgb: s.g2, treeShade: s.tree }
      };
    }
    if (themeId === 'rain-dyn') {
      const s = p.rain;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[1],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 65%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { c1: s.c1, c2: s.c2, glowRgb: s.glow, slant: s.slant, neonStyle: NEON_STYLES[langId] || 'boulevard' }
      };
    }
    if (themeId === 'butterfly-dyn') {
      const s = p.butterfly;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[1],
        bgGrad: 'radial-gradient(circle at 50% 30%, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 78%)',
        sceneStyle: { wingColors: s.cols }
      };
    }
    if (themeId === 'cafe-dyn') {
      const s = p.cafe;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 55%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { frameColor: s.frame, warmBokehRgb: s.warm, accentBokehRgb: s.acc, coolBokehRgb: s.cool, cupColor: s.cup, cafeStyle: CAFE_STYLES[langId] || 'hongdae' }
      };
    }
    if (themeId === 'dandelion-dyn') {
      const s = p.dandelion;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 65%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { seedColor: s.seed }
      };
    }
    if (themeId === 'ember-dyn') {
      const s = p.ember;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[0],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 65%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { spark1: s.s1, spark2: s.s2 }
      };
    }
    if (themeId === 'hanriver-dyn') {
      const s = p.river;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 58%, ' + s.sky[2] + ' 100%)',
        sceneStyle: {
          landmark: s.lm, bridge: s.br, boat: s.boat,
          waterTop: s.w[0], waterMid: s.w[1], waterBot: s.w[2],
          lightWarm: s.l1, lightCool: s.l2, moonColor: s.moon, rippleColor: s.rip
        }
      };
    }
    if (themeId === 'bamboo-dyn') {
      const s = p.bamboo;
      return {
        id: themeId, name: name, universal: false,
        color: gradSwatch(s.sw[0], s.sw[1]),
        bg: s.sky[2],
        bgGrad: 'linear-gradient(180deg, ' + s.sky[0] + ' 0%, ' + s.sky[1] + ' 65%, ' + s.sky[2] + ' 100%)',
        sceneStyle: { mistRgb: s.mist, stalkRgb: s.body, leafRgb: s.leaf, fallingLeafColor: s.fall, groveType: GROVE_TYPES[langId] || 'bamboo' }
      };
    }

    // 2. Static Craft & Mood Themes (14 cultural)
    if (themeId === 'hanji') {
      const s = p.hanji;
      if (langId === 'tr') {
        return {
          id: themeId, name: name, universal: false, color: '#f3dce6', bg: '#f5e9ee',
          bgGrad: 'radial-gradient(circle at 22% 28%, rgba(244,114,182,0.16) 0%, transparent 48%), radial-gradient(circle at 78% 70%, rgba(56,189,248,0.14) 0%, transparent 50%), linear-gradient(135deg, #fdf6f9 0%, #efe6f0 100%)',
          bgSize: null, sceneStyle: null
        };
      }
      if (langId === 'ru') {
        return {
          id: themeId, name: name, universal: false, color: '#f2efe7', bg: '#f4f1ea',
          bgGrad: 'repeating-linear-gradient(2deg, rgba(68,64,60,0.055) 0 1px, transparent 1px 22px), radial-gradient(circle at 50% 30%, #fcfbf7 0%, #eae5da 84%)',
          bgSize: null, sceneStyle: null
        };
      }
      return {
        id: themeId, name: name, universal: false, color: s.sw, bg: s.bg,
        bgGrad: 'radial-gradient(rgba(120,95,65,0.08) 1px, transparent 1px), repeating-linear-gradient(24deg, rgba(140,110,75,0.032) 0 1px, transparent 1px 18px), radial-gradient(circle at 50% 25%, ' + s.hi + ' 0%, ' + s.lo + ' 82%)',
        bgSize: '22px 22px, 100% 100%, 100% 100%', sceneStyle: null
      };
    }
    if (themeId === 'wood') {
      const s = p.wood;
      return {
        id: themeId, name: name, universal: false,
        color: 'repeating-linear-gradient(90deg,' + s.hi + ',' + s.bg + ' 5px)', bg: s.bg,
        bgGrad: 'repeating-linear-gradient(88deg, rgba(' + s.gr + ',0.04) 0 2px, transparent 2px 7px, rgba(0,0,0,0.14) 7px 11px), radial-gradient(circle at 50% 30%, ' + s.hi + ' 0%, ' + s.lo + ' 80%)',
        bgSize: null, sceneStyle: null
      };
    }
    if (themeId === 'hinoki') {
      const s = p.hinoki;
      return {
        id: themeId, name: name, universal: false,
        color: 'repeating-linear-gradient(90deg,' + s.hi + ',' + s.lo + ' 5px)', bg: s.bg,
        bgGrad: 'repeating-linear-gradient(89deg, rgba(' + s.gr + ',0.055) 0 2px, transparent 2px 9px), radial-gradient(circle at 50% 30%, ' + s.hi + ' 0%, ' + s.lo + ' 82%)',
        bgSize: null, sceneStyle: null
      };
    }
    if (themeId === 'celadon') {
      const s = p.celadon;
      if (langId === 'es' || langId === 'pt' || langId === 'tr' || langId === 'ar') {
        return {
          id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
          bgGrad: 'repeating-linear-gradient(45deg, rgba(' + s.cr + ',0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(-45deg, rgba(' + s.cr + ',0.075) 0 1px, transparent 1px 28px), radial-gradient(circle at 45% 28%, ' + s.hi + ' 0%, ' + s.lo + ' 78%)',
          bgSize: null, sceneStyle: null
        };
      }
      if (langId === 'ru') {
        return {
          id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
          bgGrad: 'repeating-linear-gradient(125deg, rgba(' + s.cr + ',0.05) 0 8px, transparent 8px 22px), radial-gradient(circle at 45% 28%, ' + s.hi + ' 0%, ' + s.lo + ' 78%)',
          bgSize: null, sceneStyle: null
        };
      }
      return {
        id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
        bgGrad: 'linear-gradient(128deg, transparent 48%, rgba(' + s.cr + ',0.045) 49%, transparent 50%), linear-gradient(28deg, transparent 48%, rgba(' + s.cr + ',0.035) 49%, transparent 50%), radial-gradient(circle at 45% 28%, ' + s.hi + ' 0%, ' + s.lo + ' 78%)',
        bgSize: '96px 96px, 128px 128px, 100% 100%', sceneStyle: null
      };
    }
    if (themeId === 'slate') {
      const s = p.slate;
      if (langId === 'ja') {
        return {
          id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
          bgGrad: 'repeating-linear-gradient(0deg, rgba(' + s.ln + ',0.07) 0 1px, transparent 1px 64px), repeating-linear-gradient(90deg, rgba(' + s.ln + ',0.07) 0 1px, transparent 1px 32px), radial-gradient(circle at 50% 25%, ' + s.hi + ' 0%, ' + s.lo + ' 78%)',
          bgSize: null, sceneStyle: null
        };
      }
      if (langId === 'ar') {
        return {
          id: themeId, name: name, universal: false, color: gradSwatch('#4a251d', '#1c0d0a'), bg: '#241411',
          bgGrad: 'repeating-linear-gradient(3deg, rgba(251,191,36,0.045) 0 2px, transparent 2px 18px), radial-gradient(circle at 50% 25%, #4a251d 0%, #1c0d0a 78%)',
          bgSize: null, sceneStyle: null
        };
      }
      return {
        id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
        bgGrad: 'repeating-linear-gradient(0deg, rgba(' + s.ln + ',0.065) 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, rgba(' + s.ln + ',0.065) 0 1px, transparent 1px 44px), radial-gradient(circle at 50% 25%, ' + s.hi + ' 0%, ' + s.lo + ' 78%)',
        bgSize: null, sceneStyle: null
      };
    }
    if (themeId === 'rose') {
      const s = p.rose;
      return {
        id: themeId, name: name, universal: false, color: s.sw, bg: s.bg,
        bgGrad: 'radial-gradient(rgba(155,75,100,0.08) 1px, transparent 1px), repeating-linear-gradient(16deg, rgba(170,80,110,0.03) 0 1px, transparent 1px 20px), radial-gradient(circle at 50% 25%, ' + s.hi + ' 0%, ' + s.lo + ' 82%)',
        bgSize: '24px 24px, 100% 100%, 100% 100%', sceneStyle: null
      };
    }
    if (themeId === 'terracotta') {
      const s = p.terracotta;
      return {
        id: themeId, name: name, universal: false, color: gradSwatch(s.hi, s.lo), bg: s.bg,
        bgGrad: 'radial-gradient(rgba(255,220,200,0.038) 1px, transparent 1px), radial-gradient(circle at 50% 30%, ' + s.hi + ' 0%, ' + s.lo + ' 80%)',
        bgSize: '16px 16px, 100% 100%', sceneStyle: null
      };
    }
    if (themeId === 'sagepaper') {
      const s = p.sagepaper;
      return {
        id: themeId, name: name, universal: false, color: s.sw, bg: s.bg,
        bgGrad: 'radial-gradient(rgba(70,95,65,0.07) 1px, transparent 1px), repeating-linear-gradient(20deg, rgba(90,115,85,0.025) 0 1px, transparent 1px 18px), radial-gradient(circle at 50% 25%, ' + s.hi + ' 0%, ' + s.lo + ' 82%)',
        bgSize: '20px 20px, 100% 100%, 100% 100%', sceneStyle: null
      };
    }

    // Mood static themes
    const moodKeyMap = {
      'jeju': 'jeju',
      'seoul-dusk': 'dusk',
      'busan': 'busan',
      'milk-tea': 'milktea',
      'plum': 'plum',
      'moss': 'moss'
    };
    const mk = moodKeyMap[themeId];
    if (mk && p[mk]) {
      const s = p[mk];
      const isLinear = themeId === 'seoul-dusk' || themeId === 'busan';
      return {
        id: themeId, name: name, universal: false,
        color: (themeId === 'jeju' || themeId === 'milk-tea') ? s.sw : gradSwatch(s.hi, s.lo),
        bg: s.bg,
        bgGrad: isLinear
          ? 'linear-gradient(180deg, ' + s.hi + ' 0%, ' + s.bg + ' 60%, ' + s.lo + ' 100%)'
          : 'radial-gradient(circle at 50% 28%, ' + s.hi + ' 0%, ' + s.lo + ' 82%)',
        bgSize: null,
        sceneStyle: null
      };
    }

    return {
      id: themeId, name: name, color: fallbackColor, universal: false,
      bg: null, bgGrad: null, bgSize: null, sceneStyle: null
    };
  }

  global.SseukLanguages = {
    LEVEL_META: LEVEL_META,
    LANGUAGES: LANGUAGES,
    UNIVERSAL_THEME_IDS: UNIVERSAL_THEME_IDS,
    THEME_LOCALIZATIONS: THEME_LOCALIZATIONS,
    getLanguage: getLanguage,
    getLevelFeature: getLevelFeature,
    formatLanguageLabel: formatLanguageLabel,
    generateDrillForCustomCard: generateDrillForCustomCard,
    isUniversalTheme: isUniversalTheme,
    getLocalizedThemeName: getLocalizedThemeName,
    getThemeVisualSpec: getThemeVisualSpec
  };
})(window);