/* Kaila Ink Planner — Local-First Store, Linear Priorities, Effort & Voice Parser */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'kaila-planner-v1';
  const SSEUK_KEY = 'sseuk-state-v1';

  const SUBJECTS = ['Math', 'English', 'Science', 'History', 'Korean', 'Other'];
  const SUBJECT_COLORS = {
    Math: '#ff9a76',
    Korean: '#c9a7ff',
    English: '#8cb8ff',
    Science: '#7be0b5',
    History: '#f2cf7e',
    Other: '#b7b2a8'
  };

  const PRIORITIES = [
    { id: 1, key: 'P1', label: 'Urgent', color: '#ff5a3c' },
    { id: 2, key: 'P2', label: 'High', color: '#ff8c42' },
    { id: 3, key: 'P3', label: 'Medium', color: '#eab354' },
    { id: 4, key: 'P4', label: 'Low', color: '#8b8a94' },
    { id: 0, key: 'P0', label: 'No Priority', color: '#605f68' }
  ];

  const ESTIMATES = ['5m', '15m', '30m', '1h'];

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function formatDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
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
    const td = todayStr();
    const tmr = addDays(td, 1);
    const fri = addDays(td, 2);
    return [
      {
        id: 'seed-math-div',
        title: 'Decimal Long Division Practice (5 problems)',
        subject: 'Math',
        dueDate: td,
        repeat: 'none',
        priority: 1,
        est: '15m',
        notes: 'Move divisor & dividend decimal right, then divide step by step.',
        photoDataUrl: '',
        doneDates: {},
        createdAt: Date.now() - 4000
      },
      {
        id: 'seed-sseuk-daily',
        title: 'Sseuk Daily Sprint (Korean + Math)',
        subject: 'Korean',
        dueDate: td,
        repeat: 'daily',
        priority: 2,
        est: '10m',
        notes: '20 quick cards in Sseuk.',
        photoDataUrl: '',
        doneDates: {},
        createdAt: Date.now() - 3000
      },
      {
        id: 'seed-math-ineq',
        title: 'Inequalities & Mental Math Review',
        subject: 'Math',
        dueDate: tmr,
        repeat: 'none',
        priority: 3,
        est: '20m',
        notes: 'Flip sign when multiplying or dividing by a negative.',
        photoDataUrl: '',
        doneDates: {},
        createdAt: Date.now() - 2000
      },
      {
        id: 'seed-eng-read',
        title: 'English Reading Log + Summary',
        subject: 'English',
        dueDate: fri,
        repeat: 'weekdays',
        priority: 4,
        est: '15m',
        notes: '3-4 bullet notes after reading.',
        photoDataUrl: '',
        doneDates: {},
        createdAt: Date.now() - 1000
      }
    ];
  }

  function createInitialState() {
    return {
      version: 1,
      skin: 'ink',
      tourDone: false,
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
      if (!Array.isArray(parsed.tasks)) parsed.tasks = defaultSeedTasks();
      parsed.tasks = parsed.tasks.map(function (t) {
        return {
          id: String(t.id || uid()),
          title: String(t.title || 'Untitled assignment'),
          subject: SUBJECTS.indexOf(t.subject) !== -1 ? t.subject : 'Other',
          dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(t.dueDate || '')) ? t.dueDate : todayStr(),
          repeat: (t.repeat === 'daily' || t.repeat === 'weekdays' || t.repeat === 'weekly') ? t.repeat : 'none',
          priority: normalizePriority(t.priority),
          est: typeof t.est === 'string' ? t.est : '',
          notes: String(t.notes || ''),
          photoDataUrl: String(t.photoDataUrl || ''),
          doneDates: (t.doneDates && typeof t.doneDates === 'object') ? t.doneDates : {},
          createdAt: Number(t.createdAt || Date.now())
        };
      });
      return {
        version: 1,
        skin: parsed.skin === 'paper' ? 'paper' : 'ink',
        tourDone: Boolean(parsed.tourDone),
        tasks: parsed.tasks
      };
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
    const t = {
      id: uid(),
      title: String((data && data.title) || '').trim() || 'Assignment',
      subject: SUBJECTS.indexOf(data && data.subject) !== -1 ? data.subject : 'Other',
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String((data && data.dueDate) || '')) ? data.dueDate : todayStr(),
      repeat: (data && (data.repeat === 'daily' || data.repeat === 'weekdays' || data.repeat === 'weekly')) ? data.repeat : 'none',
      priority: normalizePriority(data && data.priority),
      est: String((data && data.est) || '').trim(),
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
    if (SUBJECTS.indexOf(patch.subject) !== -1) task.subject = patch.subject;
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
    if (typeof patch.est === 'string') task.est = patch.est.trim();
    if (typeof patch.notes === 'string') task.notes = patch.notes.trim();
    saveState(st);
    return task;
  }

  function deleteTask(st, id) {
    st.tasks = st.tasks.filter(function (t) { return t.id !== id; });
    saveState(st);
  }

  function guessSubjectFromText(line) {
    const low = line.toLowerCase();
    if (/\b(math|algebra|division|fraction|decimal|inequalit|geometry|calc|pemdas|equation|worksheet|ch\.?\s*\d|p\.?\s*\d+)\b/.test(low)) return 'Math';
    if (/\b(korean|hangul|한국어|한글|sseuk|vocab)\b/.test(low)) return 'Korean';
    if (/\b(english|essay|reading|novel|poem|grammar|lit|book)\b/.test(low)) return 'English';
    if (/\b(science|bio|chem|physics|lab|earth)\b/.test(low)) return 'Science';
    if (/\b(history|social|gov|world|us\s*history|apush)\b/.test(low)) return 'History';
    return 'Other';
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

  function parseSpokenAssignment(transcript, defaultDate) {
    const raw = String(transcript || '').trim();
    const base = defaultDate || todayStr();
    if (!raw) {
      return { title: '', notes: '', subject: 'Other', dueDate: base, priority: 3, repeat: 'none', est: '' };
    }

    const low = raw.toLowerCase();
    let priority = 3;
    if (/\b(urgent|asap|right now|test|exam|quiz|due tonight)\b/.test(low)) priority = 1;
    else if (/\b(high priority|high|important|soon)\b/.test(low)) priority = 2;
    else if (/\b(low priority|low|whenever|optional)\b/.test(low)) priority = 4;

    const subject = guessSubjectFromText(raw);
    const dueDate = guessDateFromText(raw, base);

    let repeat = 'none';
    if (/\b(every\s*day|daily)\b/.test(low)) repeat = 'daily';
    else if (/\b(weekdays|every\s*weekday)\b/.test(low)) repeat = 'weekdays';
    else if (/\b(every\s*week|weekly)\b/.test(low)) repeat = 'weekly';

    let est = '';
    if (/\b(5\s*min|5\s*minutes|5m|quick)\b/.test(low)) est = '5m';
    else if (/\b(15\s*min|15\s*minutes|15m)\b/.test(low)) est = '15m';
    else if (/\b(30\s*min|30\s*minutes|30m|half\s*hour)\b/.test(low)) est = '30m';
    else if (/\b(1\s*hour|60\s*min|1h|an\s*hour)\b/.test(low)) est = '1h';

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

    // Strip parsed metadata phrases from title cleanly
    let cleanTitle = titlePart
      .replace(/\b(urgent|asap|high priority|low priority|important)\b/gi, '')
      .replace(/\b(due\s+)?(today|tomorrow|tonight|every\s*day|daily|every\s*weekday|weekdays|every\s*week|weekly)\b/gi, '')
      .replace(/\b(on|by|next)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
      .replace(/\b(5|15|30|60)\s*(min|minutes|m|hour|h)\b/gi, '')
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
      repeat: repeat,
      est: est
    };
  }

  function parseAssignmentsFromText(rawText, defaultDate) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map(function (l) { return l.replace(/^[\s\-*•\[\]xX0-9.)]+/, '').trim(); })
      .filter(function (l) { return l.length >= 3; });
    return lines.slice(0, 12).map(function (line) {
      return {
        keep: true,
        title: line.slice(0, 120),
        subject: guessSubjectFromText(line),
        dueDate: guessDateFromText(line, defaultDate)
      };
    });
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

  function exportAllBackup(st) {
    let sseukRaw = null;
    try {
      const r = global.localStorage.getItem(SSEUK_KEY);
      if (r) sseukRaw = JSON.parse(r);
    } catch (_) {}
    return JSON.stringify({
      app: 'Kaila-To-Do-List',
      exportedAt: new Date().toISOString(),
      planner: st,
      sseuk: sseukRaw
    }, null, 2);
  }

  function importAllBackup(jsonStr) {
    const parsed = JSON.parse(String(jsonStr || ''));
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup JSON');
    const planner = parsed.planner || parsed;
    if (!planner || !Array.isArray(planner.tasks)) {
      throw new Error('Backup does not contain planner tasks');
    }
    saveState(planner);
    if (parsed.sseuk && typeof parsed.sseuk === 'object') {
      try {
        global.localStorage.setItem(SSEUK_KEY, JSON.stringify(parsed.sseuk));
      } catch (_) {}
    }
    return loadState();
  }

  global.KailaStore = {
    SUBJECTS: SUBJECTS,
    SUBJECT_COLORS: SUBJECT_COLORS,
    PRIORITIES: PRIORITIES,
    ESTIMATES: ESTIMATES,
    normalizePriority: normalizePriority,
    getPriorityMeta: getPriorityMeta,
    cyclePriority: cyclePriority,
    sortTasksByPriority: sortTasksByPriority,
    todayStr: todayStr,
    formatDate: formatDate,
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
    readSseukToday: readSseukToday,
    exportAllBackup: exportAllBackup,
    importAllBackup: importAllBackup
  };
})(window);
