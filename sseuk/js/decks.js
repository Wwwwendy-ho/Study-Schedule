// Sseuk (쓱) — Language Custom Decks + JSON / CSV / Anki .apkg Engine
(function (global) {
  'use strict';

  const SAMPLE_LANGUAGE_DECK = {
    title: 'Math Formulas Starter',
    kind: 'language',
    langId: 'ko',
    cards: [
      {
        front: '14.25 ÷ 3.8',
        back: '3.75',
        hint: 'Shift decimal 1 place right → 142.5 ÷ 38',
        example: '38 × 3 = 114, remainder 28.5 → 38 × 0.75 = 28.5',
        notes: 'Always make the divisor (outside number) a whole number first!',
        tags: ['math', 'division']
      },
      {
        front: '−2x > 10',
        back: 'x < −5',
        hint: 'Divide by −2 and FLIP the sign',
        example: 'Dividing or multiplying by a negative flips > to <',
        notes: 'Test x = −6: −2(−6) = 12 > 10 ✓',
        tags: ['math', 'inequality']
      },
      {
        front: '15% of 80',
        back: '12',
        hint: '10% (8) + 5% (4)',
        example: '10% of 80 = 8; half of 8 = 4; 8 + 4 = 12',
        notes: 'Break any percent into 10% + 5% + 1% chunks.',
        tags: ['math', 'mental']
      },
      {
        front: '3/4 as a decimal & %',
        back: '0.75 · 75%',
        hint: 'Three quarters = 75 cents',
        example: '3 ÷ 4 = 0.75',
        notes: 'Benchmark fraction worth memorizing cold.',
        tags: ['math', 'fractions']
      },
      {
        front: '6 ÷ 1/2',
        back: '12',
        hint: 'Keep · Change · Flip → 6 × 2',
        example: 'How many halves fit into 6 wholes? 12 halves!',
        notes: 'Dividing by a fraction < 1 makes the answer BIGGER.',
        tags: ['math', 'fractions']
      }
    ]
  };

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function parseCloze(text) {
    const raw = String(text || '');
    const re = /\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g;
    if (!re.test(raw)) {
      return { hasCloze: false, masked: raw, revealed: raw, plain: raw };
    }
    const masked = raw.replace(/\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g, function (_, ans, hint) {
      return '<span class="cloze-blank">' + escapeHtml(hint ? '[' + hint + ']' : '[...]') + '</span>';
    });
    const revealed = raw.replace(/\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g, function (_, ans) {
      return '<span class="cloze-reveal">' + escapeHtml(ans) + '</span>';
    });
    const plain = raw.replace(/\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g, '$1');
    return { hasCloze: true, masked: masked, revealed: revealed, plain: plain };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtmlKeepCloze(html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(div|p|li|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\[sound:[^\]]+\]/gi, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function getDecks(state) {
    state.customDecks = Array.isArray(state.customDecks) ? state.customDecks : [];
    return state.customDecks;
  }

  function getDeck(state, deckId) {
    return getDecks(state).find(function (d) { return d.id === deckId; }) || null;
  }

  function createDeck(state, opts) {
    opts = opts || {};
    const decks = getDecks(state);
    const deck = {
      id: opts.id || uid('deck'),
      title: String(opts.title || 'Untitled Deck').trim() || 'Untitled Deck',
      kind: 'language',
      langId: opts.langId || 'es',
      createdAt: Date.now(),
      cards: []
    };
    (opts.cards || []).forEach(function (c) {
      if (c && (c.front || c.back)) {
        deck.cards.push(normalizeCardInput(c));
      }
    });
    decks.unshift(deck);
    return deck;
  }

  function normalizeCardInput(c) {
    return {
      id: c.id || uid('c'),
      front: String(c.front || '').trim(),
      back: String(c.back || '').trim(),
      hint: String(c.hint || '').trim(),
      example: String(c.example || '').trim(),
      notes: String(c.notes || '').trim(),
      tags: Array.isArray(c.tags)
        ? c.tags.map(String).filter(Boolean)
        : String(c.tags || '').split(/[\s,]+/).map(function (t) { return t.trim(); }).filter(Boolean)
    };
  }

  function updateDeck(state, deckId, patch) {
    const deck = getDeck(state, deckId);
    if (!deck) return null;
    if (patch.title !== undefined) deck.title = String(patch.title || '').trim() || deck.title;
    deck.kind = 'language';
    if (patch.langId !== undefined) deck.langId = patch.langId || deck.langId || 'es';
    return deck;
  }

  function deleteDeck(state, deckId) {
    state.customDecks = getDecks(state).filter(function (d) { return d.id !== deckId; });
    if (state.activeDeckId === deckId) state.activeDeckId = '';
  }

  function addCard(state, deckId, cardData) {
    const deck = getDeck(state, deckId);
    if (!deck) return null;
    const card = normalizeCardInput(cardData || {});
    if (!card.front && !card.back) return null;
    deck.cards.push(card);
    return card;
  }

  function updateCard(state, deckId, cardId, patch) {
    const deck = getDeck(state, deckId);
    if (!deck) return null;
    const card = deck.cards.find(function (c) { return c.id === cardId; });
    if (!card) return null;
    if (patch.front !== undefined) card.front = String(patch.front).trim();
    if (patch.back !== undefined) card.back = String(patch.back).trim();
    if (patch.hint !== undefined) card.hint = String(patch.hint).trim();
    if (patch.example !== undefined) card.example = String(patch.example).trim();
    if (patch.notes !== undefined) card.notes = String(patch.notes).trim();
    if (patch.tags !== undefined) {
      card.tags = Array.isArray(patch.tags) ? patch.tags : String(patch.tags).split(/[\s,]+/).filter(Boolean);
    }
    return card;
  }

  function deleteCard(state, deckId, cardId) {
    const deck = getDeck(state, deckId);
    if (!deck) return;
    deck.cards = deck.cards.filter(function (c) { return c.id !== cardId; });
  }

  function toPlayableCard(c, deck) {
    return {
      id: c.id,
      stage: deck.id,
      deckId: deck.id,
      isCustom: true,
      deckKind: deck.kind || 'general',
      langId: deck.langId || '',
      ko: c.front,
      en: c.back,
      rom: c.hint || '',
      ex: c.example || '',
      tip: c.notes || '',
      tags: c.tags || []
    };
  }

  function getPlayableCardsForDeck(deck) {
    if (!deck || !Array.isArray(deck.cards)) return [];
    return deck.cards.map(function (c) { return toPlayableCard(c, deck); });
  }

  function findCustomCardById(state, cardId) {
    const decks = getDecks(state);
    for (let i = 0; i < decks.length; i++) {
      const d = decks[i];
      for (let j = 0; j < d.cards.length; j++) {
        if (d.cards[j].id === cardId) return toPlayableCard(d.cards[j], d);
      }
    }
    return null;
  }

  // ---- JSON Import / Export ----

  function exportJson(deck) {
    return JSON.stringify({
      format: 'sseuk-deck-v1',
      exportedAt: new Date().toISOString(),
      deck: {
        title: deck.title,
        kind: 'language',
        langId: deck.langId || 'es',
        cards: deck.cards || []
      }
    }, null, 2);
  }

  function importJson(text, fallbackTitle) {
    const parsed = JSON.parse(text);
    const src = parsed && parsed.deck ? parsed.deck : parsed;
    if (!src || !Array.isArray(src.cards)) {
      throw new Error('Invalid JSON deck format');
    }
    return {
      title: src.title || fallbackTitle || 'Imported Deck',
      kind: 'language',
      langId: src.langId || 'es',
      cards: src.cards.map(normalizeCardInput).filter(function (c) { return c.front || c.back; })
    };
  }

  // ---- CSV / TSV Import / Export ----

  function csvEscape(val) {
    const s = String(val || '');
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function exportCsv(deck) {
    const header = ['Front', 'Back', 'Hint', 'Example', 'Notes', 'Tags'].join(',');
    const rows = (deck.cards || []).map(function (c) {
      return [
        csvEscape(c.front),
        csvEscape(c.back),
        csvEscape(c.hint),
        csvEscape(c.example),
        csvEscape(c.notes),
        csvEscape((c.tags || []).join(' '))
      ].join(',');
    });
    return '\uFEFF' + [header].concat(rows).join('\r\n');
  }

  function parseDelimitedRows(text, delimiter) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 1; }
          else { inQuotes = false; }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          row.push(field);
          field = '';
        } else if (ch === '\r') {
          if (text[i + 1] === '\n') i += 1;
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else if (ch === '\n') {
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function parseCsvOrTsv(rawText, fallbackTitle) {
    let text = String(rawText || '').replace(/^\uFEFF/, '');
    const lines = text.split(/\r?\n/).filter(function (l) {
      return l.trim() && !/^\s*#(separator|html|columns|tags|notetype|deck)/i.test(l);
    });
    if (!lines.length) throw new Error('No cards found in text/CSV');
    const cleaned = lines.join('\n');
    const first = lines[0];
    let delim = '\t';
    if (first.indexOf('\t') < 0) {
      delim = first.indexOf(',') >= 0 ? ',' : (first.indexOf(';') >= 0 ? ';' : '\t');
    }
    const rows = parseDelimitedRows(cleaned, delim);
    if (!rows.length) throw new Error('No rows parsed');

    let startIdx = 0;
    const h0 = String(rows[0][0] || '').trim().toLowerCase();
    const h1 = String(rows[0][1] || '').trim().toLowerCase();
    if ((h0 === 'front' || h0 === 'question' || h0 === 'term') && (h1 === 'back' || h1 === 'answer' || h1 === 'definition')) {
      startIdx = 1;
    }

    const cards = [];
    for (let i = startIdx; i < rows.length; i++) {
      const r = rows[i];
      const front = stripHtmlKeepCloze(r[0] || '');
      const back = stripHtmlKeepCloze(r[1] || '');
      if (!front && !back) continue;
      cards.push(normalizeCardInput({
        front: front,
        back: back || front,
        hint: stripHtmlKeepCloze(r[2] || ''),
        example: stripHtmlKeepCloze(r[3] || ''),
        notes: stripHtmlKeepCloze(r[4] || ''),
        tags: String(r[5] || '').trim()
      }));
    }
    if (!cards.length) throw new Error('No valid cards found');
    return {
      title: fallbackTitle || 'Imported Deck',
      kind: 'language',
      langId: 'es',
      cards: cards
    };
  }

  // ---- Pure-JS ZIP Reader / Writer (STORE + DEFLATE) ----

  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(function (entry) {
      const nameBytes = enc.encode(entry.name);
      const data = entry.data instanceof Uint8Array ? entry.data : enc.encode(String(entry.data || ''));
      const crc = crc32(data);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // STORE
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, data);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + data.length;
    });

    let cdSize = 0;
    centralParts.forEach(function (p) { cdSize += p.length; });

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + cdSize + 22;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    localParts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    centralParts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return out;
  }

  async function inflateRaw(compressed) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Browser does not support deflate decompression');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressed);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function readZip(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocdPos = -1;
    const minPos = Math.max(0, bytes.length - 65558);
    for (let i = bytes.length - 22; i >= minPos; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdPos = i;
        break;
      }
    }
    if (eocdPos < 0) throw new Error('Not a valid .apkg / ZIP archive');

    const totalEntries = view.getUint16(eocdPos + 10, true);
    let cdOffset = view.getUint32(eocdPos + 16, true);
    const dec = new TextDecoder();
    const files = {};

    for (let idx = 0; idx < totalEntries; idx++) {
      if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const method = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localOffset = view.getUint32(cdOffset + 42, true);
      const name = dec.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (view.getUint32(localOffset, true) !== 0x04034b50) continue;
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        files[name] = slice;
      } else if (method === 8) {
        files[name] = await inflateRaw(slice);
      }
    }
    return files;
  }

  // ---- Lazy Vendor Loaders for Anki .apkg (sql.js + fzstd) ----

  const loadedScripts = {};
  let sqlPromise = null;

  function loadScriptOnce(src) {
    if (loadedScripts[src]) return loadedScripts[src];
    loadedScripts[src] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Failed to load ' + src)); };
      document.head.appendChild(s);
    });
    return loadedScripts[src];
  }

  async function getSqlJs() {
    if (!sqlPromise) {
      sqlPromise = loadScriptOnce('./vendor/sql-wasm.js').then(function () {
        return global.initSqlJs({
          locateFile: function () { return './vendor/sql-wasm.wasm'; }
        });
      });
    }
    return sqlPromise;
  }

  async function getFzstd() {
    if (!global.fzstd) {
      await loadScriptOnce('./vendor/fzstd.umd.js');
    }
    return global.fzstd;
  }

  function ankiChecksum(str) {
    // Numeric prefix hash compatible with Anki field checksums
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  async function exportApkgBytes(deck) {
    const SQL = await getSqlJs();
    const db = new SQL.Database();
    const nowSec = Math.floor(Date.now() / 1000);
    const nowMs = Date.now();
    const deckId = Math.max(1000000000, nowMs);
    const modelId = deckId + 1;

    db.run(
      'CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);' +
      'CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld text not null, csum integer not null, flags integer not null, data text not null);' +
      'CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);' +
      'CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);' +
      'CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);'
    );

    const models = {};
    models[String(modelId)] = {
      id: modelId,
      name: 'Sseuk Basic',
      type: 0,
      mod: nowSec,
      usn: -1,
      sortf: 0,
      did: deckId,
      tmpls: [{
        name: 'Card 1',
        ord: 0,
        qfmt: '{{Front}}',
        afmt: '{{FrontSide}}<hr id=answer>{{Back}}{{#Hint}}<br><small>{{Hint}}</small>{{/Hint}}{{#Notes}}<br><small>{{Notes}}</small>{{/Notes}}',
        bqfmt: '',
        bafmt: '',
        did: null
      }],
      flds: [
        { name: 'Front', ord: 0, sticky: false, rtl: false, font: 'Arial', size: 20 },
        { name: 'Back', ord: 1, sticky: false, rtl: false, font: 'Arial', size: 20 },
        { name: 'Hint', ord: 2, sticky: false, rtl: false, font: 'Arial', size: 16 },
        { name: 'Notes', ord: 3, sticky: false, rtl: false, font: 'Arial', size: 14 }
      ],
      css: '.card { font-family: arial; font-size: 20px; text-align: center; color: black; background-color: white; }',
      latexPre: '',
      latexPost: '',
      req: [[0, 'any', [0]]]
    };

    const decks = {};
    decks['1'] = { id: 1, name: 'Default', mod: nowSec, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, desc: '', dyn: 0, conf: 1 };
    decks[String(deckId)] = { id: deckId, name: deck.title || 'Sseuk Deck', mod: nowSec, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, desc: '', dyn: 0, conf: 1 };

    const dconf = {
      '1': {
        id: 1, name: 'Default', mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true,
        new: { bury: true, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20 },
        rev: { bury: true, ease4: 1.3, fuzz: 0.05, ivlFct: 1, maxIvl: 36500, minSpace: 1, perDay: 200 },
        lapse: { delays: [10], leechAction: 0, leechFails: 8, minInt: 1, mult: 0 }
      }
    };

    const conf = { activeDecks: [deckId], curDeck: deckId, newSpread: 0, collapseTime: 1200, timeLim: 0, estTimes: true, dueCounts: true, curModel: String(modelId), nextPos: 1, sortType: 'noteFld', sortBackwards: false, addToCur: true };

    db.run(
      'INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, "{}")',
      [nowSec, nowMs, nowMs, JSON.stringify(conf), JSON.stringify(models), JSON.stringify(decks), JSON.stringify(dconf)]
    );

    const insNote = db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, "")');
    const insCard = db.prepare('INSERT INTO cards VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 2500, 0, 0, 0, 0, 0, 0, "")');

    (deck.cards || []).forEach(function (c, i) {
      const nid = nowMs + i * 2 + 10;
      const cid = nid + 1;
      const guid = uid('g');
      const flds = [c.front || '', c.back || '', c.hint || '', c.notes || c.example || ''].join('\x1f');
      const tags = (c.tags && c.tags.length) ? (' ' + c.tags.join(' ') + ' ') : '';
      insNote.run([nid, guid, modelId, nowSec, tags, flds, c.front || '', ankiChecksum(c.front || '')]);
      insCard.run([cid, nid, deckId, nowSec, i + 1]);
    });

    insNote.free();
    insCard.free();

    const dbBytes = db.export();
    db.close();

    return buildZip([
      { name: 'collection.anki2', data: dbBytes },
      { name: 'media', data: '{}' }
    ]);
  }

  async function importApkgBytes(uint8Array, filename) {
    const files = await readZip(uint8Array);
    let dbBytes = null;
    if (files['collection.anki21b']) {
      const fz = await getFzstd();
      dbBytes = fz.decompress(files['collection.anki21b']);
    } else if (files['collection.anki21']) {
      dbBytes = files['collection.anki21'];
    } else if (files['collection.anki2']) {
      dbBytes = files['collection.anki2'];
    }
    if (!dbBytes) {
      throw new Error('Could not find Anki collection inside .apkg');
    }

    const SQL = await getSqlJs();
    const db = new SQL.Database(dbBytes);
    let deckTitle = String(filename || 'Imported Anki Deck').replace(/\.apkg$/i, '');

    try {
      const colRes = db.exec('SELECT decks FROM col LIMIT 1');
      if (colRes.length && colRes[0].values.length) {
        const decksObj = JSON.parse(colRes[0].values[0][0] || '{}');
        const names = Object.keys(decksObj)
          .map(function (k) { return decksObj[k] && decksObj[k].name; })
          .filter(function (n) { return n && n !== 'Default'; });
        if (names.length) deckTitle = names[0].split('::').pop();
      }
    } catch (_) {}

    const notesRes = db.exec('SELECT id, flds, tags FROM notes');
    const cards = [];
    if (notesRes.length && notesRes[0].values.length) {
      notesRes[0].values.forEach(function (row) {
        const rawFields = String(row[1] || '').split('\x1f');
        const front = stripHtmlKeepCloze(rawFields[0] || '');
        const back = stripHtmlKeepCloze(rawFields[1] || '');
        const hint = stripHtmlKeepCloze(rawFields[2] || '');
        const notes = stripHtmlKeepCloze(rawFields[3] || '');
        if (!front && !back) return;
        if (front.indexOf('Please update to the latest Anki version') >= 0) return;
        cards.push(normalizeCardInput({
          front: front,
          back: back || front,
          hint: hint,
          notes: notes,
          tags: String(row[2] || '').trim()
        }));
      });
    }
    db.close();

    if (!cards.length) throw new Error('No cards found in .apkg');
    return {
      title: deckTitle,
      kind: 'language',
      langId: 'es',
      cards: cards
    };
  }

  function triggerDownload(data, filename, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  }

  const STARTER_DECKS = {};

  function getStarterDeck(langId) {
    return STARTER_DECKS[langId] || null;
  }

  function parseQuickPaste(rawText, title, langId) {
    const lines = String(rawText || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) throw new Error('Paste at least 1 line first');
    const cards = [];
    const sepRe = /\s*(?:\t|\s+—\s+|\s+–\s+|\s+-\s+|\s+:\s+|\s+=\s+|\s*\|\s*)\s*/;
    let hasDelimited = lines.some(function (l) { return sepRe.test(l); });

    if (hasDelimited) {
      lines.forEach(function (line) {
        const parts = line.split(sepRe);
        const front = stripHtmlKeepCloze(parts[0] || '');
        const back = stripHtmlKeepCloze(parts.slice(1).join(' · ') || '');
        if (front && back) {
          cards.push(normalizeCardInput({ front: front, back: back, hint: '', example: '', notes: '', tags: ['pasted'] }));
        }
      });
    } else if (lines.length >= 2) {
      for (let i = 0; i + 1 < lines.length; i += 2) {
        cards.push(normalizeCardInput({
          front: stripHtmlKeepCloze(lines[i]),
          back: stripHtmlKeepCloze(lines[i + 1]),
          hint: '',
          example: '',
          notes: '',
          tags: ['pasted']
        }));
      }
    }

    if (!cards.length) throw new Error('Could not parse pairs (use "word - meaning" per line)');
    return {
      title: String(title || '').trim() || 'Quick Paste Deck',
      kind: 'language',
      langId: langId || 'ko',
      cards: cards
    };
  }

  function encodeDeckShareHash(deck) {
    if (!deck || !Array.isArray(deck.cards) || !deck.cards.length) {
      throw new Error('Deck has no cards to share');
    }
    const compact = {
      t: String(deck.title || 'Shared Deck').slice(0, 60),
      l: deck.langId || 'es',
      c: deck.cards.slice(0, 40).map(function (c) {
        const item = [c.front || '', c.back || ''];
        if (c.hint || c.example || c.notes) item.push(c.hint || '');
        if (c.example || c.notes) item.push(c.example || '');
        if (c.notes) item.push(c.notes || '');
        return item;
      })
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return '#deck=' + b64url;
  }

  function decodeDeckShareHash(hashStr) {
    const raw = String(hashStr || '').trim();
    const idx = raw.indexOf('deck=');
    if (idx === -1) return null;
    let b64 = raw.slice(idx + 5).split('&')[0].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.c) || !parsed.c.length) {
      throw new Error('Invalid shared deck link');
    }
    return {
      title: String(parsed.t || 'Shared Deck'),
      kind: 'language',
      langId: String(parsed.l || 'es'),
      cards: parsed.c.map(function (row) {
        return normalizeCardInput({
          front: row[0] || '',
          back: row[1] || '',
          hint: row[2] || '',
          example: row[3] || '',
          notes: row[4] || '',
          tags: ['shared']
        });
      }).filter(function (c) { return c.front && c.back; })
    };
  }

  global.SseukDecks = {
    SAMPLE_LANGUAGE_DECK: SAMPLE_LANGUAGE_DECK,
    STARTER_DECKS: STARTER_DECKS,
    getStarterDeck: getStarterDeck,
    parseQuickPaste: parseQuickPaste,
    encodeDeckShareHash: encodeDeckShareHash,
    decodeDeckShareHash: decodeDeckShareHash,
    parseCloze: parseCloze,
    getDecks: getDecks,
    getDeck: getDeck,
    createDeck: createDeck,
    updateDeck: updateDeck,
    deleteDeck: deleteDeck,
    addCard: addCard,
    updateCard: updateCard,
    deleteCard: deleteCard,
    toPlayableCard: toPlayableCard,
    getPlayableCardsForDeck: getPlayableCardsForDeck,
    findCustomCardById: findCustomCardById,
    exportJson: exportJson,
    importJson: importJson,
    exportCsv: exportCsv,
    parseCsvOrTsv: parseCsvOrTsv,
    exportApkgBytes: exportApkgBytes,
    importApkgBytes: importApkgBytes,
    triggerDownload: triggerDownload
  };
})(window);
