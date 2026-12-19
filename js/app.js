/* Kaila Ink Planner — ADHD-Friendly Focus, Linear Priority List, Voice Capture, Calendar & Sseuk Sync */
(function () {
  'use strict';

  const Store = window.KailaStore;
  const Scanner = window.KailaScanner;

  let state = Store.loadState();
  let selectedDate = Store.todayStr();
  let viewDate = Store.parseDate(selectedDate);
  let activeFilter = 'day';
  let activeView = 'planner';
  let doneCollapsed = true;
  let focusSkipIdx = 0;
  let toastTimer = null;

  // 10-minute Focus Sprint Timer state
  let timerSeconds = 600;
  let timerTotal = 600;
  let timerRunning = false;
  let timerInterval = null;

  const els = {
    buddy: document.getElementById('kaila-buddy'),
    plannerWorkspace: document.getElementById('planner-workspace'),
    sseukWorkspace: document.getElementById('sseuk-workspace'),
    calMonthLabel: document.getElementById('cal-month-label'),
    calGrid: document.getElementById('cal-grid'),
    calTodayBtn: document.getElementById('cal-today-btn'),
    calPrevBtn: document.getElementById('cal-prev-btn'),
    calNextBtn: document.getElementById('cal-next-btn'),
    agendaDateLabel: document.getElementById('agenda-date-label'),
    agendaList: document.getElementById('agenda-list'),
    agendaAddBtn: document.getElementById('agenda-add-btn'),
    statDue: document.getElementById('stat-due'),
    statDone: document.getElementById('stat-done'),
    statSseuk: document.getElementById('stat-sseuk'),
    statSseukCard: document.getElementById('stat-sseuk-card'),
    quickAddForm: document.getElementById('quick-add-form'),
    qaMicBtn: document.getElementById('qa-mic-btn'),
    qaTitle: document.getElementById('qa-title'),
    qaNotesRow: document.getElementById('qa-notes-row'),
    qaNotes: document.getElementById('qa-notes'),
    qaNotesToggle: document.getElementById('qa-notes-toggle'),
    qaPrioritySel: document.getElementById('qa-priority-sel'),
    qaSubject: document.getElementById('qa-subject'),
    qaDate: document.getElementById('qa-date'),
    qaRepeat: document.getElementById('qa-repeat'),
    qaEst: document.getElementById('qa-est'),
    voiceBar: document.getElementById('voice-bar'),
    voiceStatus: document.getElementById('voice-status'),
    voiceStopBtn: document.getElementById('voice-stop-btn'),
    focusCard: document.getElementById('focus-card'),
    checklistItems: document.getElementById('checklist-items'),
    openScanBtn: document.getElementById('open-scan-btn'),
    tourBtn: document.getElementById('tour-btn'),
    skinToggleBtn: document.getElementById('skin-toggle-btn'),
    backupBtn: document.getElementById('backup-btn'),
    modalRoot: document.getElementById('modal-root'),
    toast: document.getElementById('toast')
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.add('hidden');
    }, 2400);
  }

  function celebrateBuddy() {
    if (!els.buddy) return;
    els.buddy.classList.add('happy');
    setTimeout(function () {
      els.buddy.classList.remove('happy');
    }, 900);
  }

  function renderPriorityIcon(level) {
    const p = Store.normalizePriority(level);
    const meta = Store.getPriorityMeta(p);
    const c = meta.color;
    if (p === 1) {
      return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<rect x="1.5" y="1.5" width="13" height="13" rx="3.5" fill="' + c + '"/>' +
        '<path d="M8 4.2v4.6M8 11.4v.4" stroke="#121212" stroke-width="1.9" stroke-linecap="round"/></svg>';
    }
    if (p === 2) {
      return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<rect x="2" y="9" width="2.5" height="5" rx="1" fill="' + c + '"/>' +
        '<rect x="6.7" y="5.5" width="2.5" height="8.5" rx="1" fill="' + c + '"/>' +
        '<rect x="11.5" y="2.5" width="2.5" height="11.5" rx="1" fill="' + c + '"/></svg>';
    }
    if (p === 3) {
      return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<rect x="2" y="9" width="2.5" height="5" rx="1" fill="' + c + '"/>' +
        '<rect x="6.7" y="5.5" width="2.5" height="8.5" rx="1" fill="' + c + '"/>' +
        '<rect x="11.5" y="2.5" width="2.5" height="11.5" rx="1" fill="' + c + '" opacity="0.28"/></svg>';
    }
    if (p === 4) {
      return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<rect x="2" y="9" width="2.5" height="5" rx="1" fill="' + c + '"/>' +
        '<rect x="6.7" y="5.5" width="2.5" height="8.5" rx="1" fill="' + c + '" opacity="0.28"/>' +
        '<rect x="11.5" y="2.5" width="2.5" height="11.5" rx="1" fill="' + c + '" opacity="0.28"/></svg>';
    }
    return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<circle cx="3.5" cy="8" r="1.2" fill="' + c + '"/>' +
      '<circle cx="8" cy="8" r="1.2" fill="' + c + '"/>' +
      '<circle cx="12.5" cy="8" r="1.2" fill="' + c + '"/></svg>';
  }

  function applySkin(skin) {
    const clean = skin === 'paper' ? 'paper' : 'ink';
    state.skin = clean;
    document.documentElement.setAttribute('data-skin', clean);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', clean === 'paper' ? '#f7f5f0' : '#121212');
    Store.saveState(state);
  }

  function formatFriendlyDate(dateStr) {
    const td = Store.todayStr();
    if (dateStr === td) return 'Today';
    if (dateStr === Store.addDays(td, 1)) return 'Tomorrow';
    if (dateStr === Store.addDays(td, -1)) return 'Yesterday';
    const d = Store.parseDate(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function setView(view) {
    activeView = view;
    document.querySelectorAll('.nav-tab, .mob-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });

    if (view === 'sseuk') {
      els.plannerWorkspace.classList.add('hidden');
      els.sseukWorkspace.classList.remove('hidden');
      document.body.classList.add('mobile-sseuk-active');
    } else {
      els.sseukWorkspace.classList.add('hidden');
      els.plannerWorkspace.classList.remove('hidden');
      document.body.classList.remove('mobile-sseuk-active');
      els.plannerWorkspace.classList.toggle('mob-calendar', view === 'calendar');
      els.plannerWorkspace.classList.toggle('mob-checklist', view === 'planner');
      syncSseukStats();
    }
  }

  function syncSseukStats() {
    const info = Store.readSseukToday();
    if (els.statSseuk) {
      els.statSseuk.textContent = info.count + '/' + info.goal;
    }
  }

  function renderStats() {
    const td = Store.todayStr();
    const todayTasks = state.tasks.filter(function (t) { return Store.isTaskScheduledOn(t, td); });
    const doneToday = todayTasks.filter(function (t) { return Store.isTaskDoneOn(t, td); }).length;
    if (els.statDue) els.statDue.textContent = String(todayTasks.length);
    if (els.statDone) els.statDone.textContent = String(doneToday);
    syncSseukStats();
  }

  /* ── Focus Spotlight Card ("Do First") + Calm 10m Timer ── */
  function getFocusCandidates() {
    const td = Store.todayStr();
    const active = state.tasks.filter(function (t) {
      const ref = t.repeat === 'none' ? t.dueDate : td;
      return !Store.isTaskDoneOn(t, ref);
    });
    const dueNow = active.filter(function (t) {
      return Store.normalizePriority(t.priority) === 1 || t.dueDate <= td || Store.isTaskScheduledOn(t, td);
    });
    const pool = dueNow.length ? dueNow : active;
    return Store.sortTasksByPriority(pool);
  }

  function stopFocusTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function renderFocusCard() {
    if (!els.focusCard) return;
    const candidates = getFocusCandidates();
    if (!candidates.length) {
      stopFocusTimer();
      els.focusCard.innerHTML =
        '<div class="focus-head">' +
          '<span class="focus-pill">All caught up</span>' +
        '</div>' +
        '<p class="focus-title">Nice work, Kaila — nothing urgent waiting.</p>' +
        '<p class="focus-notes">Tap Sseuk to knock out a few Korean or Math cards, or add a new task above.</p>';
      return;
    }

    if (focusSkipIdx >= candidates.length) focusSkipIdx = 0;
    const task = candidates[focusSkipIdx];
    const refDate = task.repeat === 'none' ? task.dueDate : Store.todayStr();
    const prio = Store.getPriorityMeta(task.priority);
    const col = Store.SUBJECT_COLORS[task.subject] || '#b7b2a8';
    const pct = timerTotal > 0 ? Math.min(100, Math.round(((timerTotal - timerSeconds) / timerTotal) * 100)) : 0;

    els.focusCard.innerHTML =
      '<div class="focus-head">' +
        '<span class="focus-pill">' + renderPriorityIcon(task.priority) + ' Do First · ' + escapeHtml(prio.label) + '</span>' +
        '<span class="badge-subj" style="border-color:' + col + '66;color:' + col + '">' + escapeHtml(task.subject) + (task.est ? ' · ' + escapeHtml(task.est) : '') + '</span>' +
      '</div>' +
      '<h3 class="focus-title">' + escapeHtml(task.title) + '</h3>' +
      (task.notes ? '<p class="focus-notes">' + escapeHtml(task.notes) + '</p>' : '') +
      '<div class="focus-timer-track"><div class="focus-timer-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="focus-actions">' +
        '<div class="focus-btns-left">' +
          '<button type="button" class="btn-accent" id="focus-timer-btn">' + (timerRunning ? 'Pause ' : 'Start ') + formatClock(timerSeconds) + '</button>' +
          '<button type="button" class="chip-btn" id="focus-plus-btn">+5m</button>' +
          '<button type="button" class="chip-btn" id="focus-reset-btn">Reset</button>' +
        '</div>' +
        '<div class="focus-btns-right">' +
          (candidates.length > 1 ? '<button type="button" class="chip-btn" id="focus-skip-btn">Skip →</button>' : '') +
          '<button type="button" class="chip-btn chip-accent" id="focus-done-btn">✓ Done</button>' +
        '</div>' +
      '</div>';

    const timerBtn = els.focusCard.querySelector('#focus-timer-btn');
    if (timerBtn) {
      timerBtn.addEventListener('click', function () {
        if (timerRunning) {
          stopFocusTimer();
          renderFocusCard();
        } else {
          timerRunning = true;
          renderFocusCard();
          timerInterval = setInterval(function () {
            if (timerSeconds > 0) {
              timerSeconds -= 1;
              renderFocusCard();
            } else {
              stopFocusTimer();
              timerSeconds = 600;
              timerTotal = 600;
              celebrateBuddy();
              showToast('10-minute focus sprint done!');
              renderFocusCard();
            }
          }, 1000);
        }
      });
    }

    const plusBtn = els.focusCard.querySelector('#focus-plus-btn');
    if (plusBtn) {
      plusBtn.addEventListener('click', function () {
        timerSeconds += 300;
        timerTotal = Math.max(timerTotal, timerSeconds);
        renderFocusCard();
      });
    }

    const resetBtn = els.focusCard.querySelector('#focus-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopFocusTimer();
        timerSeconds = 600;
        timerTotal = 600;
        renderFocusCard();
      });
    }

    const skipBtn = els.focusCard.querySelector('#focus-skip-btn');
    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        focusSkipIdx = (focusSkipIdx + 1) % candidates.length;
        renderFocusCard();
      });
    }

    const doneBtn = els.focusCard.querySelector('#focus-done-btn');
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        Store.toggleTaskDoneOn(state, task.id, refDate);
        stopFocusTimer();
        timerSeconds = 600;
        timerTotal = 600;
        celebrateBuddy();
        showToast('Nice! One less thing to carry.');
        renderAll();
      });
    }
  }

  function renderCalendar() {
    const yr = viewDate.getFullYear();
    const mo = viewDate.getMonth();
    const monthName = new Date(yr, mo, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    els.calMonthLabel.textContent = monthName;

    const firstDay = new Date(yr, mo, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(yr, mo, 1 - startOffset);
    const td = Store.todayStr();

    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const dStr = Store.formatDate(d);
      const isOut = d.getMonth() !== mo;
      const isToday = dStr === td;
      const isSelected = dStr === selectedDate;
      const dayTasks = Store.sortTasksByPriority(
        state.tasks.filter(function (t) { return Store.isTaskScheduledOn(t, dStr); })
      );
      const dotsHtml = dayTasks.slice(0, 4).map(function (t) {
        const isDone = Store.isTaskDoneOn(t, dStr);
        const col = Store.SUBJECT_COLORS[t.subject] || '#b7b2a8';
        return '<span class="cal-dot ' + (isDone ? 'done' : '') + '" style="background:' + col + '"></span>';
      }).join('');
      cells.push(
        '<button type="button" class="cal-day' +
          (isOut ? ' is-out' : '') +
          (isToday ? ' is-today' : '') +
          (isSelected ? ' is-selected' : '') +
        '" data-cal-date="' + dStr + '">' +
          '<span class="cal-num">' + d.getDate() + '</span>' +
          '<span class="cal-dots">' + dotsHtml + '</span>' +
        '</button>'
      );
    }
    els.calGrid.innerHTML = cells.join('');
    els.calGrid.querySelectorAll('[data-cal-date]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedDate = btn.getAttribute('data-cal-date');
        els.qaDate.value = selectedDate;
        activeFilter = 'day';
        document.querySelectorAll('.filter-tab').forEach(function (ft) {
          ft.classList.toggle('active', ft.getAttribute('data-filter') === 'day');
        });
        renderAll();
      });
    });
  }

  function renderAgenda() {
    els.agendaDateLabel.textContent = formatFriendlyDate(selectedDate) + ' (' + selectedDate + ')';
    const dayTasks = Store.sortTasksByPriority(
      state.tasks.filter(function (t) { return Store.isTaskScheduledOn(t, selectedDate); })
    );
    if (!dayTasks.length) {
      els.agendaList.innerHTML = '<div class="empty-state">Nothing scheduled for this day. Tap + Add here or Scan Photo.</div>';
      return;
    }
    els.agendaList.innerHTML = dayTasks.map(function (t) {
      const done = Store.isTaskDoneOn(t, selectedDate);
      const col = Store.SUBJECT_COLORS[t.subject] || '#b7b2a8';
      return (
        '<div class="agenda-item ' + (done ? 'is-done' : '') + '">' +
          '<button type="button" class="check-box ' + (done ? 'checked' : '') + '" data-toggle-id="' + escapeHtml(t.id) + '" data-toggle-date="' + selectedDate + '" aria-label="Toggle done">' +
            (done ? '✓' : '') +
          '</button>' +
          '<div class="agenda-main">' +
            '<span class="task-title">' + escapeHtml(t.title) + '</span>' +
            '<span class="badge-subj" style="border-color:' + col + '55;color:' + col + '">' + escapeHtml(t.subject) + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    wireTaskButtons(els.agendaList);
  }

  function getFilteredChecklist() {
    const td = Store.todayStr();
    let list;
    if (activeFilter === 'day') {
      list = state.tasks
        .filter(function (t) { return Store.isTaskScheduledOn(t, selectedDate); })
        .map(function (t) { return { task: t, dateRef: selectedDate }; });
    } else if (activeFilter === 'today') {
      list = state.tasks
        .filter(function (t) { return Store.isTaskScheduledOn(t, td); })
        .map(function (t) { return { task: t, dateRef: td }; });
    } else if (activeFilter === 'upcoming') {
      list = state.tasks
        .filter(function (t) { return t.dueDate >= td && !Store.isTaskDoneOn(t, t.dueDate); })
        .map(function (t) { return { task: t, dateRef: t.dueDate }; });
    } else if (activeFilter === 'done') {
      list = state.tasks
        .filter(function (t) {
          const ref = t.repeat === 'none' ? t.dueDate : td;
          return Store.isTaskDoneOn(t, ref);
        })
        .map(function (t) { return { task: t, dateRef: t.repeat === 'none' ? t.dueDate : td }; });
    } else {
      list = state.tasks.map(function (t) {
        return { task: t, dateRef: t.repeat === 'none' ? t.dueDate : td };
      });
    }
    const sorted = Store.sortTasksByPriority(list.map(function (e) { return e.task; }));
    const refMap = {};
    list.forEach(function (e) { refMap[e.task.id] = e.dateRef; });
    return sorted.map(function (t) { return { task: t, dateRef: refMap[t.id] }; });
  }

  function renderTaskCardHtml(entry) {
    const t = entry.task;
    const dateRef = entry.dateRef;
    const done = Store.isTaskDoneOn(t, dateRef);
    const col = Store.SUBJECT_COLORS[t.subject] || '#b7b2a8';
    const repeatLabel = t.repeat !== 'none' ? (' · ' + t.repeat) : '';
    const pMeta = Store.getPriorityMeta(t.priority);
    return (
      '<article class="task-card ' + (done ? 'is-done' : '') + '" data-task-id="' + escapeHtml(t.id) + '" data-prio="' + pMeta.id + '">' +
        '<button type="button" class="prio-btn" data-cycle-prio="' + escapeHtml(t.id) + '" title="Priority: ' + escapeHtml(pMeta.label) + ' (tap to change)" aria-label="Priority ' + escapeHtml(pMeta.label) + '">' +
          renderPriorityIcon(t.priority) +
        '</button>' +
        '<button type="button" class="check-box ' + (done ? 'checked' : '') + '" data-toggle-id="' + escapeHtml(t.id) + '" data-toggle-date="' + dateRef + '" aria-label="Mark complete">' +
          (done ? '✓' : '') +
        '</button>' +
        '<div class="task-body">' +
          '<div class="task-top">' +
            '<span class="task-title">' + escapeHtml(t.title) + '</span>' +
          '</div>' +
          (t.notes ? '<div class="task-notes-preview">' + escapeHtml(t.notes) + '</div>' : '') +
          '<div class="task-meta">' +
            '<span class="badge-subj" style="border-color:' + col + '66;color:' + col + '">' + escapeHtml(t.subject) + '</span>' +
            (t.est ? '<span class="est-chip">' + escapeHtml(t.est) + '</span>' : '') +
            '<span>' + escapeHtml(formatFriendlyDate(dateRef)) + escapeHtml(repeatLabel) + '</span>' +
          '</div>' +
          (t.photoDataUrl
            ? '<div class="task-photo-wrap"><button type="button" class="chip-btn" data-view-photo="' + escapeHtml(t.id) + '">View Photo</button></div>'
            : '') +
        '</div>' +
        '<div class="task-actions">' +
          '<button type="button" class="mini-btn" data-edit-id="' + escapeHtml(t.id) + '" aria-label="Edit assignment" title="Edit">✎</button>' +
          '<button type="button" class="mini-btn danger" data-del-id="' + escapeHtml(t.id) + '" aria-label="Delete assignment" title="Delete">✕</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderChecklist() {
    const items = getFilteredChecklist();
    if (!items.length) {
      els.checklistItems.innerHTML = '<div class="empty-state">All clear here! Tap the mic or type above to add an assignment.</div>';
      return;
    }

    if (activeFilter === 'done') {
      els.checklistItems.innerHTML = items.map(renderTaskCardHtml).join('');
      wireTaskButtons(els.checklistItems);
      return;
    }

    const activeItems = [];
    const doneItems = [];
    items.forEach(function (entry) {
      if (Store.isTaskDoneOn(entry.task, entry.dateRef)) doneItems.push(entry);
      else activeItems.push(entry);
    });

    let html = '';
    Store.PRIORITIES.forEach(function (pGroup) {
      const groupEntries = activeItems.filter(function (e) {
        return Store.normalizePriority(e.task.priority) === pGroup.id;
      });
      if (!groupEntries.length) return;
      html +=
        '<div class="prio-group-head">' +
          '<span class="prio-group-left">' + renderPriorityIcon(pGroup.id) + ' <span>' + escapeHtml(pGroup.label) + '</span></span>' +
          '<span>' + groupEntries.length + '</span>' +
        '</div>' +
        groupEntries.map(renderTaskCardHtml).join('');
    });

    if (doneItems.length) {
      html +=
        '<button type="button" class="done-group-toggle" id="toggle-done-group">' +
          '<span>Completed (' + doneItems.length + ')</span>' +
          '<span>' + (doneCollapsed ? 'Show ▾' : 'Hide ▴') + '</span>' +
        '</button>';
      if (!doneCollapsed) {
        html += doneItems.map(renderTaskCardHtml).join('');
      }
    }

    els.checklistItems.innerHTML = html;
    wireTaskButtons(els.checklistItems);
    const doneToggle = els.checklistItems.querySelector('#toggle-done-group');
    if (doneToggle) {
      doneToggle.addEventListener('click', function () {
        doneCollapsed = !doneCollapsed;
        renderChecklist();
      });
    }
  }

  function wireTaskButtons(root) {
    root.querySelectorAll('[data-toggle-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-toggle-id');
        const dt = btn.getAttribute('data-toggle-date') || selectedDate;
        const t = state.tasks.find(function (x) { return x.id === id; });
        const wasDone = t ? Store.isTaskDoneOn(t, dt) : false;
        Store.toggleTaskDoneOn(state, id, dt);
        if (!wasDone) {
          celebrateBuddy();
          showToast('Checked off!');
        }
        renderAll();
      });
    });
    root.querySelectorAll('[data-cycle-prio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextP = Store.cyclePriority(state, btn.getAttribute('data-cycle-prio'));
        const meta = Store.getPriorityMeta(nextP);
        renderAll();
        showToast('Priority: ' + meta.label);
      });
    });
    root.querySelectorAll('[data-del-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.deleteTask(state, btn.getAttribute('data-del-id'));
        renderAll();
        showToast('Assignment removed');
      });
    });
    root.querySelectorAll('[data-edit-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditModal(btn.getAttribute('data-edit-id'));
      });
    });
    root.querySelectorAll('[data-view-photo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const t = state.tasks.find(function (x) { return x.id === btn.getAttribute('data-view-photo'); });
        if (t && t.photoDataUrl) openPhotoLightbox(t.title, t.photoDataUrl);
      });
    });
  }

  /* ── Microphone Voice Capture ── */
  function wireVoiceCapture() {
    let activeRec = null;

    function stopRec() {
      if (activeRec) {
        try { activeRec.stop(); } catch (_) {}
      }
      activeRec = null;
      if (els.qaMicBtn) els.qaMicBtn.classList.remove('recording');
      if (els.voiceBar) els.voiceBar.classList.add('hidden');
    }

    if (els.voiceStopBtn) {
      els.voiceStopBtn.addEventListener('click', stopRec);
    }

    if (els.qaMicBtn) {
      els.qaMicBtn.addEventListener('click', function () {
        if (activeRec) {
          stopRec();
          return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          els.qaTitle.focus();
          showToast('Tap the mic key on your iPhone keyboard to speak!');
          return;
        }
        try {
          const rec = new SR();
          activeRec = rec;
          rec.lang = 'en-US';
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          els.qaMicBtn.classList.add('recording');
          els.voiceBar.classList.remove('hidden');
          els.voiceStatus.textContent = 'Listening… say assignment & what to do';

          let finalText = '';
          rec.onresult = function (ev) {
            let interim = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const t = ev.results[i][0].transcript || '';
              if (ev.results[i].isFinal) finalText += t + ' ';
              else interim += t;
            }
            const shown = (finalText + interim).trim();
            if (shown) els.voiceStatus.textContent = '“' + shown + '”';
          };
          rec.onerror = function () {
            stopRec();
            showToast('Could not hear clearly — try again or type.');
          };
          rec.onend = function () {
            const spoken = finalText.trim();
            stopRec();
            if (!spoken) return;
            const parsed = Store.parseSpokenAssignment(spoken, selectedDate);
            els.qaTitle.value = parsed.title;
            els.qaSubject.value = parsed.subject;
            els.qaDate.value = parsed.dueDate;
            els.qaPrioritySel.value = String(parsed.priority);
            els.qaRepeat.value = parsed.repeat;
            els.qaEst.value = parsed.est;
            if (parsed.notes) {
              els.qaNotes.value = parsed.notes;
              els.qaNotesRow.classList.remove('hidden');
              els.qaNotesToggle.setAttribute('aria-expanded', 'true');
            }
            showToast('Filled from voice! Review & tap + Add.');
          };
          rec.start();
        } catch (_) {
          stopRec();
          els.qaTitle.focus();
          showToast('Tap the mic key on your keyboard to speak!');
        }
      });
    }
  }

  function closeModal() {
    els.modalRoot.classList.add('hidden');
    els.modalRoot.innerHTML = '';
  }

  function openPhotoLightbox(title, src) {
    els.modalRoot.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">' + escapeHtml(title) + '</h3>' +
          '<button type="button" class="chip-btn" id="lb-close">Close</button>' +
        '</div>' +
        '<img class="lightbox-img" src="' + src + '" alt="' + escapeHtml(title) + '" />' +
      '</div>';
    els.modalRoot.classList.remove('hidden');
    els.modalRoot.querySelector('#lb-close').addEventListener('click', closeModal);
    els.modalRoot.onclick = function (e) { if (e.target === els.modalRoot) closeModal(); };
  }

  function openEditModal(taskId) {
    const task = state.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return;
    const prioOpts = Store.PRIORITIES.map(function (p) {
      return '<option value="' + p.id + '"' + (Store.normalizePriority(task.priority) === p.id ? ' selected' : '') + '>' + p.key + ' · ' + p.label + '</option>';
    }).join('');
    const subjOpts = Store.SUBJECTS.map(function (s) {
      return '<option value="' + s + '"' + (task.subject === s ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
    const repOpts = ['none', 'daily', 'weekdays', 'weekly'].map(function (r) {
      return '<option value="' + r + '"' + (task.repeat === r ? ' selected' : '') + '>' + r + '</option>';
    }).join('');
    const estOpts = [''].concat(Store.ESTIMATES).map(function (e) {
      return '<option value="' + e + '"' + (task.est === e ? ' selected' : '') + '>' + (e || 'Est…') + '</option>';
    }).join('');

    els.modalRoot.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">Edit Assignment</h3>' +
          '<button type="button" class="chip-btn" id="ed-close">Close</button>' +
        '</div>' +
        '<input type="text" id="ed-title" class="ink-input" value="' + escapeHtml(task.title) + '" />' +
        '<div class="quick-row-meta">' +
          '<select id="ed-prio" class="ink-select">' + prioOpts + '</select>' +
          '<select id="ed-subj" class="ink-select">' + subjOpts + '</select>' +
          '<input type="date" id="ed-date" class="ink-input" value="' + escapeHtml(task.dueDate) + '" />' +
          '<select id="ed-rep" class="ink-select">' + repOpts + '</select>' +
          '<select id="ed-est" class="ink-select">' + estOpts + '</select>' +
        '</div>' +
        '<div style="display:flex;gap:6px;align-items:flex-start">' +
          '<textarea id="ed-notes" class="ink-textarea" rows="3" style="flex:1" placeholder="What I have to do (steps, pages, reminders)…">' + escapeHtml(task.notes) + '</textarea>' +
          '<button type="button" id="ed-mic-btn" class="mic-btn" aria-label="Dictate what to do" title="Speak what to do">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="cta-row">' +
          '<button type="button" class="btn-accent" id="ed-save">Save Changes</button>' +
        '</div>' +
      '</div>';
    els.modalRoot.classList.remove('hidden');
    els.modalRoot.querySelector('#ed-close').addEventListener('click', closeModal);

    const edMicBtn = els.modalRoot.querySelector('#ed-mic-btn');
    const edNotes = els.modalRoot.querySelector('#ed-notes');
    if (edMicBtn) {
      edMicBtn.addEventListener('click', function () {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          edNotes.focus();
          showToast('Tap the mic key on your keyboard to dictate notes!');
          return;
        }
        try {
          const rec = new SR();
          rec.lang = 'en-US';
          rec.interimResults = false;
          edMicBtn.classList.add('recording');
          rec.onresult = function (ev) {
            const spoken = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
            if (spoken) {
              edNotes.value = (edNotes.value ? edNotes.value + ' ' : '') + spoken.trim();
            }
          };
          rec.onend = function () { edMicBtn.classList.remove('recording'); };
          rec.onerror = function () { edMicBtn.classList.remove('recording'); };
          rec.start();
        } catch (_) {
          edMicBtn.classList.remove('recording');
        }
      });
    }

    els.modalRoot.querySelector('#ed-save').addEventListener('click', function () {
      Store.updateTask(state, task.id, {
        title: els.modalRoot.querySelector('#ed-title').value,
        priority: Number(els.modalRoot.querySelector('#ed-prio').value),
        subject: els.modalRoot.querySelector('#ed-subj').value,
        dueDate: els.modalRoot.querySelector('#ed-date').value,
        repeat: els.modalRoot.querySelector('#ed-rep').value,
        est: els.modalRoot.querySelector('#ed-est').value,
        notes: edNotes.value
      });
      closeModal();
      renderAll();
      showToast('Saved');
    });
    els.modalRoot.onclick = function (e) { if (e.target === els.modalRoot) closeModal(); };
  }

  function openBackupModal() {
    const jsonStr = Store.exportAllBackup(state);
    els.modalRoot.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">Backup &amp; Restore</h3>' +
          '<button type="button" class="chip-btn" id="bk-close">Close</button>' +
        '</div>' +
        '<p class="modal-sub">Copy your backup JSON to save your planner + Sseuk Korean/Math progress, or paste a backup below to restore.</p>' +
        '<textarea id="bk-text" class="ink-input" rows="5" style="font-family:monospace;font-size:11.5px;width:100%">' + escapeHtml(jsonStr) + '</textarea>' +
        '<div class="cta-row">' +
          '<button type="button" class="chip-btn" id="bk-copy">Copy Backup</button>' +
          '<button type="button" class="btn-accent" id="bk-import">Restore JSON</button>' +
        '</div>' +
      '</div>';
    els.modalRoot.classList.remove('hidden');
    els.modalRoot.querySelector('#bk-close').addEventListener('click', closeModal);
    els.modalRoot.querySelector('#bk-copy').addEventListener('click', function () {
      const ta = els.modalRoot.querySelector('#bk-text');
      ta.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () { showToast('Backup copied'); }).catch(function () {});
      }
    });
    els.modalRoot.querySelector('#bk-import').addEventListener('click', function () {
      try {
        state = Store.importAllBackup(els.modalRoot.querySelector('#bk-text').value);
        applySkin(state.skin);
        closeModal();
        renderAll();
        showToast('Backup restored!');
      } catch (err) {
        showToast(err && err.message ? err.message : 'Invalid JSON');
      }
    });
    els.modalRoot.onclick = function (e) { if (e.target === els.modalRoot) closeModal(); };
  }

  /* ── 5-Step First-Open Guided Tutorial ── */
  function startTutorial() {
    const existing = document.getElementById('kaila-tour-overlay');
    if (existing) existing.remove();

    const isMobile = window.innerWidth < 900;
    const steps = [
      {
        title: '1. Type or Tap Mic to Add',
        body: 'Say something like "Urgent math homework due tomorrow, I have to do page 42" and it fills the title, priority, date, and steps automatically!',
        getTarget: function () { return els.quickAddForm; },
        before: function () { setView('planner'); }
      },
      {
        title: '2. "Do First" Focus & Priority Icons',
        body: 'Your #1 task stays right at the top with a calm 10-minute focus timer. Tap any priority icon on the left of a task to bump it up or down.',
        getTarget: function () { return els.focusCard; },
        before: function () { setView('planner'); }
      },
      {
        title: '3. Scan Assignment Photos',
        body: 'Tap the camera button anytime to snap or upload a worksheet or board photo. It reads the text and turns lines into tasks.',
        getTarget: function () { return els.openScanBtn; },
        before: function () { setView('planner'); }
      },
      {
        title: '4. Calendar Dots',
        body: 'Colored dots show what is due each day. Tap any date to view or add homework right on that day.',
        getTarget: function () {
          return isMobile ? document.querySelector('.mob-tab[data-view="calendar"]') : document.querySelector('.cal-card');
        },
        before: function () { setView(isMobile ? 'calendar' : 'planner'); }
      },
      {
        title: '5. Sseuk Korean + Math',
        body: 'Tap Sseuk for quick TikTok-style Korean AND Math flashcards (Decimal Division like 14.25 ÷ 3.8, Inequalities, and Mental Math).',
        getTarget: function () {
          return isMobile ? document.querySelector('.mob-tab[data-view="sseuk"]') : els.statSseukCard;
        },
        before: function () { setView('planner'); }
      }
    ];

    let idx = 0;
    const overlay = document.createElement('div');
    overlay.id = 'kaila-tour-overlay';
    overlay.className = 'tour-overlay';
    overlay.innerHTML =
      '<div class="tour-spotlight" id="tour-spot"></div>' +
      '<div class="tour-card" id="tour-card" role="dialog" aria-modal="true">' +
        '<span class="tour-step-pill" id="tour-pill"></span>' +
        '<h3 class="tour-title" id="tour-title"></h3>' +
        '<p class="tour-body" id="tour-body"></p>' +
        '<div class="tour-actions">' +
          '<button type="button" class="chip-btn" id="tour-skip">Skip</button>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="chip-btn" id="tour-prev">Back</button>' +
            '<button type="button" class="btn-accent" id="tour-next">Next</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    const spot = overlay.querySelector('#tour-spot');
    const card = overlay.querySelector('#tour-card');
    const pill = overlay.querySelector('#tour-pill');
    const titleEl = overlay.querySelector('#tour-title');
    const bodyEl = overlay.querySelector('#tour-body');
    const prevBtn = overlay.querySelector('#tour-prev');
    const nextBtn = overlay.querySelector('#tour-next');

    function finishTour() {
      state.tourDone = true;
      Store.saveState(state);
      overlay.remove();
      setView('planner');
    }

    function positionStep() {
      const s = steps[idx];
      if (s.before) s.before();
      pill.textContent = 'Guide ' + (idx + 1) + ' of ' + steps.length;
      titleEl.textContent = s.title;
      bodyEl.textContent = s.body;
      prevBtn.style.visibility = idx === 0 ? 'hidden' : 'visible';
      nextBtn.textContent = idx === steps.length - 1 ? 'Done' : 'Next';

      const target = s.getTarget ? s.getTarget() : null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (target) {
        const rect = target.getBoundingClientRect();
        const pad = 6;
        spot.style.display = 'block';
        spot.style.left = Math.max(4, rect.left - pad) + 'px';
        spot.style.top = Math.max(4, rect.top - pad) + 'px';
        spot.style.width = Math.min(vw - 8, rect.width + pad * 2) + 'px';
        spot.style.height = Math.min(vh - 8, rect.height + pad * 2) + 'px';

        const cardH = card.offsetHeight || 200;
        const cardW = card.offsetWidth || 320;
        let top = rect.bottom + 14;
        if (top + cardH > vh - 14) {
          top = Math.max(12, rect.top - cardH - 14);
        }
        const left = Math.max(12, Math.min(vw - cardW - 12, rect.left));
        card.style.top = top + 'px';
        card.style.left = left + 'px';
      } else {
        spot.style.display = 'none';
        card.style.top = '50%';
        card.style.left = '50%';
        card.style.transform = 'translate(-50%, -50%)';
      }
    }

    overlay.querySelector('#tour-skip').addEventListener('click', finishTour);
    prevBtn.addEventListener('click', function () {
      if (idx > 0) { idx--; positionStep(); }
    });
    nextBtn.addEventListener('click', function () {
      if (idx < steps.length - 1) { idx++; positionStep(); }
      else finishTour();
    });

    positionStep();
  }

  function renderAll() {
    renderStats();
    renderFocusCard();
    renderCalendar();
    renderAgenda();
    renderChecklist();
  }

  function init() {
    applySkin(state.skin);
    els.qaDate.value = selectedDate;

    document.querySelectorAll('.nav-tab, .mob-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setView(btn.getAttribute('data-view'));
      });
    });

    els.statSseukCard.addEventListener('click', function () { setView('sseuk'); });
    els.statSseukCard.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setView('sseuk'); }
    });

    els.calPrevBtn.addEventListener('click', function () {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
      renderCalendar();
    });
    els.calNextBtn.addEventListener('click', function () {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
      renderCalendar();
    });
    els.calTodayBtn.addEventListener('click', function () {
      selectedDate = Store.todayStr();
      viewDate = Store.parseDate(selectedDate);
      els.qaDate.value = selectedDate;
      renderAll();
    });
    els.agendaAddBtn.addEventListener('click', function () {
      setView('planner');
      els.qaDate.value = selectedDate;
      els.qaTitle.focus();
    });

    if (els.qaNotesToggle) {
      els.qaNotesToggle.addEventListener('click', function () {
        const isHidden = els.qaNotesRow.classList.toggle('hidden');
        els.qaNotesToggle.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
        if (!isHidden) els.qaNotes.focus();
      });
    }

    wireVoiceCapture();

    els.quickAddForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = els.qaTitle.value.trim();
      if (!title) return;
      Store.addTask(state, {
        title: title,
        subject: els.qaSubject.value,
        dueDate: els.qaDate.value || selectedDate,
        repeat: els.qaRepeat.value,
        priority: Number(els.qaPrioritySel.value),
        est: els.qaEst.value,
        notes: els.qaNotes ? els.qaNotes.value.trim() : ''
      });
      els.qaTitle.value = '';
      if (els.qaNotes) els.qaNotes.value = '';
      if (els.qaNotesRow) els.qaNotesRow.classList.add('hidden');
      if (els.qaNotesToggle) els.qaNotesToggle.setAttribute('aria-expanded', 'false');
      els.qaPrioritySel.value = '3';
      els.qaEst.value = '';
      renderAll();
      showToast('Assignment added');
    });

    document.querySelectorAll('.filter-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        document.querySelectorAll('.filter-tab').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderChecklist();
      });
    });

    els.openScanBtn.addEventListener('click', function () {
      Scanner.openScannerModal({
        defaultDate: selectedDate,
        onImport: function (chosen) {
          chosen.forEach(function (item) { Store.addTask(state, item); });
          renderAll();
          showToast('Added ' + chosen.length + ' assignment(s)');
        }
      });
    });

    els.skinToggleBtn.addEventListener('click', function () {
      applySkin(state.skin === 'ink' ? 'paper' : 'ink');
    });

    els.backupBtn.addEventListener('click', openBackupModal);
    els.tourBtn.addEventListener('click', startTutorial);

    window.addEventListener('storage', function (e) {
      if (e.key === 'sseuk-state-v1') syncSseukStats();
    });

    setView('planner');
    renderAll();

    if (!state.tourDone) {
      setTimeout(startTutorial, 250);
    }
  }

  init();
})();
