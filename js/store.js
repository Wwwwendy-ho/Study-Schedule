/* Kaila Study Planner — Local-First Store, Editable Classes, Linear Priorities & Voice Parser */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'kaila-planner-v1';
  const SSEUK_KEY = 'sseuk-state-v1';

  const DEFAULT_SUBJECTS = ['Math', 'English', 'Science', 'History', 'Korean', 'Other'];
  const SUBJECT_PALETTE = [
    '#d9587a',
    '#8f63d2',
    '#4d82d6',
    '#2d9f76',
    '#c4892a',
    '#7c6270',
    '#c8609e',
    '#3f969e'
  ];

  const PRIORITIES = [
    { id: 1, key: 'P1', label: 'Urgent', color: '#e5484d' },
    { id: 2, key: 'P2', label: 'High', color: '#ea7b30' },
    { id: 3, key: 'P3', label: 'Medium', color: '#d09423' },
    { id: 4, key: 'P4', label: 'Low', color: '#846071' },
    { id: 0, key: 'P0', label: 'No Priority', color: '#a88c99' }
  ];

  const LEGACY_SEED_IDS = {
    'seed-math-div': true,
    'seed-sseuk-daily': true,
    'seed-math-ineq': true,
    'seed-eng-read': true
  };

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function formatDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatMDY(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return String(dateStr || '');
    return m[2] + '/' + m[3] + '/' + m[1];
  }

  function parseDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
    if (!m) return new Date();
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function todayStr() {
    return formatDate(new Date());
  }

  function addDays(dateStr, delta) {
    const d = parseDate(dateStr);
    d.setDate(d.getDate() + delta);
    return formatDate(d);
  }

  function uid() {
    return 't-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function normalizeSubjects(arr) {
    if (!Array.isArray(arr) || !arr.length) return DEFAULT_SUBJECTS.slice();
    const out = [];
    const seen = {};
    arr.forEach(function (item) {
      const clean = String(item || '').trim().slice(0, 32);
      if (clean && !seen[clean.toLowerCase()]) {
        seen[clean.toLowerCase()] = true;
        out.push(clean);
      }
    });
    return out.length ? out : DEFAULT_SUBJECTS.slice();
  }

  function getSubjects(st) {
    return (st && Array.isArray(st.subjects) && st.subjects.length) ? st.subjects : DEFAULT_SUBJECTS.slice();
  }

  function getSubjectColor(name, subjects) {
    const list = Array.isArray(subjects) && subjects.length ? subjects : DEFAULT_SUBJECTS;
    const idx = list.indexOf(name);
    if (idx !== -1) return SUBJECT_PALETTE[idx % SUBJECT_PALETTE.length];
    let hash = 0;
    const str = String(name || '');
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    return SUBJECT_PALETTE[hash % SUBJECT_PALETTE.length];
  }

  function addSubject(st, name) {
    const clean = String(name || '').trim().slice(0, 32);
    if (!clean) return false;
    st.subjects = getSubjects(st);
    const exists = st.subjects.some(function (s) { return s.toLowerCase() === clean.toLowerCase(); });
    if (exists) return false;
    st.subjects.push(clean);
    saveState(st);
    return true;
  }

  function renameSubject(st, oldName, newName) {
    const clean = String(newName || '').trim().slice(0, 32);
    if (!clean || oldName === clean) return false;
    st.subjects = getSubjects(st);
    const idx = st.subjects.indexOf(oldName);
    if (idx === -1) return false;
    const dup = st.subjects.some(function (s, i) { return i !== idx && s.toLowerCase() === clean.toLowerCase(); });
    if (dup) return false;
    st.subjects[idx] = clean;
    st.tasks.forEach(function (t) {
      if (t.subject === oldName) t.subject = clean;
    });
    saveState(st);
    return true;
  }

  function deleteSubject(st, name) {
    st.subjects = getSubjects(st);
    if (st.subjects.length <= 1) return false;
    const next = st.subjects.filter(function (s) { return s !== name; });
    if (next.length === st.subjects.length) return false;
    st.subjects = next;
    const fallback = st.subjects[0] || 'General';
    st.tasks.forEach(function (t) {
      if (t.subject === name) t.subject = fallback;
    });
    saveState(st);
    return true;
  }

  function normalizePriority(val) {
    if (val === true) return 1;
    if (val === false || val === undefined || val === null || val === '') return 3;
    const n = Number(val);
    if (n === 0 || n === 1 || n === 2 || n === 3 || n === 4) return n;
    return 3;
  }

  function priorityRank(p) {
    const n = normalizePriority(p);
    return n === 0 ? 5 : n;
  }

  function getPriorityMeta(p) {
    const n = normalizePriority(p);
    return PRIORITIES.find(function (item) { return item.id === n; }) || PRIORITIES[2];
  }

  function defaultSeedTasks() {
    return [];
  }

  function createInitialState() {
    return {
      version: 2,
      tourDone: false,
      seedsCleared: true,
      verifierCleaned: true,
      subjects: DEFAULT_SUBJECTS.slice(),
      tasks: defaultSeedTasks()
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = createInitialState();
        saveState(init);
        return init;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return createInitialState();
      const subjects = normalizeSubjects(parsed.subjects);
      if (!Array.isArray(parsed.tasks)) parsed.tasks = [];
      let needsSave = !parsed.seedsCleared || !parsed.verifierCleaned;
      if (!parsed.seedsCleared) {
        parsed.tasks = parsed.tasks.filter(function (t) {
          return t && !LEGACY_SEED_IDS[t.id];
        });
      }
      if (!parsed.verifierCleaned) {
        const verifierTitles = {
          'Physics lab writeup': true,
          'Sketchbook drawing': true,
          'History chapter notes': true,
          'Math Worksheet p.42': true
        };
        parsed.tasks = parsed.tasks.filter(function (t) {
          return t && !verifierTitles[String(t.title || '').trim()];
        });
      }
      const normalizedTasks = parsed.tasks.map(function (t) {
        const subj = String(t.subject || '').trim();
        return {
          id: String(t.id || uid()),
          title: String(t.title || 'Untitled assignment'),
          subject: subj || subjects[0],
          dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(t.dueDate || '')) ? t.dueDate : todayStr(),
          repeat: (t.repeat === 'daily' || t.repeat === 'weekdays' || t.repeat === 'weekly') ? t.repeat : 'none',
          priority: normalizePriority(t.priority),
          notes: String(t.notes || ''),
          photoDataUrl: String(t.photoDataUrl || ''),
          doneDates: (t.doneDates && typeof t.doneDates === 'object') ? t.doneDates : {},
          createdAt: Number(t.createdAt || Date.now())
        };
      });
      const st = {
        version: 2,
        tourDone: Boolean(parsed.tourDone),
        seedsCleared: true,
        verifierCleaned: true,
        subjects: subjects,
        tasks: normalizedTasks
      };
      if (needsSave) saveState(st);
      return st;
    } catch (_) {
      return createInitialState();
    }
  }

  function saveState(st) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function isTaskScheduledOn(task, dateStr) {
    if (!task || !task.dueDate || !dateStr) return false;
    if (dateStr < task.dueDate) return false;
    if (task.repeat === 'none') return task.dueDate === dateStr;
    if (task.repeat === 'daily') return true;
    const d = parseDate(dateStr);
    const dow = d.getDay();
    if (task.repeat === 'weekdays') return dow >= 1 && dow <= 5;
    if (task.repeat === 'weekly') {
      const startDow = parseDate(task.dueDate).getDay();
      return dow === startDow;
    }
    return task.dueDate === dateStr;
  }

  function isTaskDoneOn(task, dateStr) {
    if (!task || !task.doneDates) return false;
    const key = task.repeat === 'none' ? task.dueDate : dateStr;
    return Boolean(task.doneDates[key]);
  }

  function toggleTaskDoneOn(st, taskId, dateStr) {
    const task = st.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return st;
    if (!task.doneDates) task.doneDates = {};
    const key = task.repeat === 'none' ? task.dueDate : (dateStr || todayStr());
    if (task.doneDates[key]) {
      delete task.doneDates[key];
    } else {
      task.doneDates[key] = true;
    }
    saveState(st);
    return st;
  }

  function cyclePriority(st, taskId) {
    const task = st.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return 3;
    const order = [1, 2, 3, 4, 0];
    const cur = normalizePriority(task.priority);
    const next = order[(order.indexOf(cur) + 1) % order.length];
    task.priority = next;
    saveState(st);
    return next;
  }

  function sortTasksByPriority(tasks) {
    return tasks.slice().sort(function (a, b) {
      const pa = priorityRank(a.priority);
      const pb = priorityRank(b.priority);
      if (pa !== pb) return pa - pb;
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function addTask(st, data) {
    const subjects = getSubjects(st);
    const subj = String((data && data.subject) || '').trim();
    const t = {
      id: uid(),
      title: String((data && data.title) || '').trim() || 'Assignment',
      subject: subj || subjects[0],
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String((data && data.dueDate) || '')) ? data.dueDate : todayStr(),
      repeat: (data && (data.repeat === 'daily' || data.repeat === 'weekdays' || data.repeat === 'weekly')) ? data.repeat : 'none',
      priority: normalizePriority(data && data.priority),
      notes: String((data && data.notes) || '').trim(),
      photoDataUrl: String((data && data.photoDataUrl) || ''),
      doneDates: {},
      createdAt: Date.now()
    };
    st.tasks.unshift(t);
    saveState(st);
    return t;
  }

  function updateTask(st, id, patch) {
    const task = st.tasks.find(function (t) { return t.id === id; });
    if (!task || !patch) return null;
    if (typeof patch.title === 'string' && patch.title.trim()) task.title = patch.title.trim();
    if (typeof patch.subject === 'string' && patch.subject.trim()) task.subject = patch.subject.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(patch.dueDate || ''))) {
      const oldDate = task.dueDate;
      task.dueDate = patch.dueDate;
      if (task.repeat === 'none' && task.doneDates && task.doneDates[oldDate]) {
        delete task.doneDates[oldDate];
        task.doneDates[patch.dueDate] = true;
      }
    }
    if (patch.repeat === 'none' || patch.repeat === 'daily' || patch.repeat === 'weekdays' || patch.repeat === 'weekly') {
      task.repeat = patch.repeat;
    }
    if (patch.priority !== undefined) task.priority = normalizePriority(patch.priority);
    if (typeof patch.notes === 'string') task.notes = patch.notes.trim();
    saveState(st);
    return task;
  }

  function deleteTask(st, id) {
    st.tasks = st.tasks.filter(function (t) { return t.id !== id; });
    saveState(st);
  }

  function guessSubjectFromText(line, subjects) {
    const list = Array.isArray(subjects) && subjects.length ? subjects : DEFAULT_SUBJECTS;
    const low = String(line || '').toLowerCase();
    for (let i = 0; i < list.length; i++) {
      if (low.indexOf(list[i].toLowerCase()) !== -1) return list[i];
    }
    if (/\b(math|algebra|division|fraction\w*|decimal\w*|inequalit\w*|geometry|calc\w*|pemdas|equation\w*|graph\w*|multiply|multiplicat\w*|worksheet|ch\.?\s*\d|p\.?\s*\d+)\b/.test(low)) {
      return list.indexOf('Math') !== -1 ? 'Math' : list[0];
    }
    if (/\b(korean|hangul|한국어|한글|sseuk|vocab)\b/.test(low)) {
      return list.indexOf('Korean') !== -1 ? 'Korean' : list[0];
    }
    if (/\b(english|essay|reading|novel|poem|grammar|lit|book)\b/.test(low)) {
      return list.indexOf('English') !== -1 ? 'English' : list[0];
    }
    if (/\b(science|bio|chem|physics|lab|earth)\b/.test(low)) {
      return list.indexOf('Science') !== -1 ? 'Science' : list[0];
    }
    if (/\b(history|social|gov|world|us\s*history|apush)\b/.test(low)) {
      return list.indexOf('History') !== -1 ? 'History' : list[0];
    }
    return list.indexOf('Other') !== -1 ? 'Other' : list[list.length - 1];
  }

  function guessDateFromText(line, defaultDate) {
    const base = defaultDate || todayStr();
    const low = line.toLowerCase();
    if (/\btomorrow\b/.test(low)) return addDays(base, 1);
    if (/\btoday\b|\btonight\b/.test(low)) return base;

    const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < weekdays.length; i++) {
      const re = new RegExp('\\b(?:on\\s+|next\\s+|by\\s+)?' + weekdays[i] + '\\b', 'i');
      if (re.test(low)) {
        const cur = parseDate(base);
        const curDow = cur.getDay();
        let diff = (i - curDow + 7) % 7;
        if (diff === 0) diff = 7;
        return addDays(base, diff);
      }
    }

    const mdy = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(line);
    if (mdy) {
      const now = new Date();
      let yr = mdy[3] ? Number(mdy[3]) : now.getFullYear();
      if (yr < 100) yr += 2000;
      const mo = Number(mdy[1]);
      const dy = Number(mdy[2]);
      if (mo >= 1 && mo <= 12 && dy >= 1 && dy <= 31) {
        return yr + '-' + pad2(mo) + '-' + pad2(dy);
      }
    }
    return base;
  }

  function parseSpokenAssignment(transcript, defaultDate, subjects) {
    const raw = String(transcript || '').trim();
    const base = defaultDate || todayStr();
    const list = Array.isArray(subjects) && subjects.length ? subjects : DEFAULT_SUBJECTS;
    if (!raw) {
      return { title: '', notes: '', subject: list[0], dueDate: base, priority: 3, repeat: 'none' };
    }

    const low = raw.toLowerCase();
    let priority = 3;
    if (/\b(urgent|asap|right now|test|exam|quiz|due tonight)\b/.test(low)) priority = 1;
    else if (/\b(high priority|high|important|soon)\b/.test(low)) priority = 2;
    else if (/\b(low priority|low|whenever|optional)\b/.test(low)) priority = 4;

    const subject = guessSubjectFromText(raw, list);
    const dueDate = guessDateFromText(raw, base);

    let repeat = 'none';
    if (/\b(every\s*day|daily)\b/.test(low)) repeat = 'daily';
    else if (/\b(weekdays|every\s*weekday)\b/.test(low)) repeat = 'weekdays';
    else if (/\b(every\s*week|weekly)\b/.test(low)) repeat = 'weekly';

    let titlePart = raw;
    let notesPart = '';
    const splitMatch = /\b(?:i have to|i need to|need to|have to|to do:|notes?:)\s+(.+)$/i.exec(raw)
      || /(?:,\s*do\s+|\.\s+)(.+)$/i.exec(raw);
    if (splitMatch && splitMatch.index > 2) {
      titlePart = raw.slice(0, splitMatch.index).trim();
      notesPart = splitMatch[1].trim();
      if (notesPart) {
        notesPart = notesPart.charAt(0).toUpperCase() + notesPart.slice(1);
      }
    }

    let cleanTitle = titlePart
      .replace(/\b(urgent|asap|high priority|low priority|important)\b/gi, '')
      .replace(/\b(due\s+)?(today|tomorrow|tonight|every\s*day|daily|every\s*weekday|weekdays|every\s*week|weekly)\b/gi, '')
      .replace(/\b(on|by|next)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
      .replace(/[,;:\s]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (!cleanTitle) cleanTitle = raw;
    cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

    return {
      title: cleanTitle.slice(0, 120),
      notes: notesPart.slice(0, 220),
      subject: subject,
      dueDate: dueDate,
      priority: priority,
      repeat: repeat
    };
  }

  function parseAssignmentsFromText(rawText, defaultDate, subjects) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map(function (l) { return l.replace(/^[\s\-*•\[\]xX0-9.)]+/, '').trim(); })
      .filter(function (l) { return l.length >= 3; });
    return lines.slice(0, 12).map(function (line) {
      return {
        keep: true,
        title: line.slice(0, 120),
        subject: guessSubjectFromText(line, subjects),
        dueDate: guessDateFromText(line, defaultDate)
      };
    });
  }

  function synthesizeAssignmentFromText(rawText, defaultDate, subjects, fileName) {
    const text = String(rawText || '').trim();
    const subj = guessSubjectFromText(text + ' ' + (fileName || ''), subjects);
    const due = guessDateFromText(text, defaultDate);
    const low = text.toLowerCase();
    const priority = /\b(test|exam|quiz|midterm|final|urgent)\b/.test(low) ? 1 : 3;

    const lines = text
      .split(/\r?\n/)
      .map(function (l) { return l.replace(/\s+/g, ' ').trim(); })
      .filter(function (l) {
        if (l.length < 3) return false;
        if (/^(name|date|period|class|teacher|score|grade|page)\s*[:_]/i.test(l)) return false;
        if (/^\d{1,2}\s*\/\s*\d{1,2}(\s*\/\s*\d{2,4})?$/.test(l)) return false;
        return true;
      });

    // Detect question/problem count
    const numbered = lines.filter(function (l) { return /^(?:#?\d+[.)]\s+|\(\d+\)\s+|q\d+[:.\s])/i.test(l); });
    const rangeMatch = /\bproblems?\s*#?(\d+)\s*(?:-|to|–)\s*(\d+)\b/i.exec(text);
    const problemCount = rangeMatch
      ? Math.max(1, Number(rangeMatch[2]) - Number(rangeMatch[1]) + 1)
      : numbered.length;

    // Detect topic themes
    const topics = [];
    if (/\binequalit|<|>|≤|≥/.test(low)) topics.push('solving inequalities');
    if (/\bequation|solve for [a-z]|algebra|variable/.test(low)) topics.push('equations');
    if (/\bgraph|number line|plot|coordinate/.test(low)) topics.push('graphing');
    if (/\bmultiply|multiplication|product|×/.test(low)) topics.push('multiplication');
    if (/\badd|subtract|sum|difference/.test(low)) topics.push('addition & subtraction');
    if (/\bfraction|decimal|percent/.test(low)) topics.push('fractions & decimals');
    if (/\breading|passage|comprehension|chapter|story/.test(low)) topics.push('reading comprehension');
    if (/\bvocab|vocabulary|define|definition|matching/.test(low)) topics.push('vocabulary & definitions');
    if (/\bessay|paragraph|explain|short answer|write about/.test(low)) topics.push('written responses');
    if (/\bmultiple choice|circle the correct/.test(low)) topics.push('multiple choice');

    // Pick crisp heading as title
    let heading = '';
    for (let i = 0; i < Math.min(lines.length, 6); i++) {
      const l = lines[i];
      if (!/^(?:#?\d+[.)]|directions?:|instructions?:)/i.test(l) && l.length >= 4 && l.length <= 72) {
        heading = l.replace(/[:\-–\s]+$/, '');
        break;
      }
    }
    const cleanStem = String(fileName || '')
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();

    let title = heading;
    if (!title) {
      if (topics.length) title = subj + ' — ' + topics[0].charAt(0).toUpperCase() + topics[0].slice(1);
      else if (cleanStem) title = cleanStem.charAt(0).toUpperCase() + cleanStem.slice(1);
      else title = subj + ' Assignment';
    }
    title = title.slice(0, 90);

    // Build concise summary of what the questions are about
    const dirLine = lines.find(function (l) { return /^(directions?|instructions?|note)\s*:/i.test(l); });
    const parts = [];
    if (problemCount > 0 && topics.length) {
      parts.push(problemCount + ' questions covering ' + topics.slice(0, 3).join(', ') + '.');
    } else if (problemCount > 0) {
      parts.push(problemCount + ' practice questions.');
    } else if (topics.length) {
      parts.push('Covers ' + topics.slice(0, 3).join(', ') + '.');
    }
    if (dirLine) {
      parts.push(dirLine.slice(0, 110));
    } else if (!parts.length && lines.length) {
      const preview = lines.filter(function (l) { return l !== heading; }).slice(0, 2).join(' · ');
      if (preview) parts.push(preview.slice(0, 160));
    }

    return {
      title: title,
      subject: subj,
      priority: priority,
      dueDate: due,
      summary: parts.join(' ').slice(0, 220)
    };
  }

  function readSseukToday() {
    try {
      const raw = global.localStorage.getItem(SSEUK_KEY);
      if (!raw) return { count: 0, goal: 20, streak: 0 };
      const s = JSON.parse(raw);
      const td = todayStr();
      const utcTd = new Date().toISOString().slice(0, 10);
      const isToday = s && (s.todayDate === td || s.todayDate === utcTd);
      const count = isToday ? Number(s.todayCount || 0) : 0;
      const goal = Number((s && s.dailyGoal) || 20);
      const streak = Number((s && s.streak) || 0);
      return { count: count, goal: goal, streak: streak };
    } catch (_) {
      return { count: 0, goal: 20, streak: 0 };
    }
  }

  global.KailaStore = {
    DEFAULT_SUBJECTS: DEFAULT_SUBJECTS,
    PRIORITIES: PRIORITIES,
    getSubjects: getSubjects,
    getSubjectColor: getSubjectColor,
    addSubject: addSubject,
    renameSubject: renameSubject,
    deleteSubject: deleteSubject,
    normalizePriority: normalizePriority,
    getPriorityMeta: getPriorityMeta,
    cyclePriority: cyclePriority,
    sortTasksByPriority: sortTasksByPriority,
    todayStr: todayStr,
    formatDate: formatDate,
    formatMDY: formatMDY,
    parseDate: parseDate,
    addDays: addDays,
    loadState: loadState,
    saveState: saveState,
    isTaskScheduledOn: isTaskScheduledOn,
    isTaskDoneOn: isTaskDoneOn,
    toggleTaskDoneOn: toggleTaskDoneOn,
    addTask: addTask,
    updateTask: updateTask,
    deleteTask: deleteTask,
    parseSpokenAssignment: parseSpokenAssignment,
    parseAssignmentsFromText: parseAssignmentsFromText,
    synthesizeAssignmentFromText: synthesizeAssignmentFromText,
    readSseukToday: readSseukToday
  };
})(window);
