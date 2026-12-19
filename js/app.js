/* Kaila's Schedule — Deep-Crafted Pink Stationery UI, Big Calendar with Event Text & Editable Classes */
(function () {
  'use strict';

  const Store = window.KailaStore;
  const Scanner = window.KailaScanner;

  let state = Store.loadState();
  let viewDate = Store.parseDate(Store.todayStr());
  let activeFilter = 'today';
  let doneCollapsed = true;
  let toastTimer = null;

  const SVG_PENCIL = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  const SVG_CLOSE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const SVG_CAL = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';

  const els = {
    plannerWorkspace: document.getElementById('planner-workspace'),
    sseukWorkspace: document.getElementById('sseuk-workspace'),
    calMonthLabel: document.getElementById('cal-month-label'),
    calGrid: document.getElementById('cal-grid'),
    calPrevBtn: document.getElementById('cal-prev-btn'),
    calNextBtn: document.getElementById('cal-next-btn'),
    quickAddForm: document.getElementById('quick-add-form'),
    qaTitle: document.getElementById('qa-title'),
    qaMoreToggle: document.getElementById('qa-more-toggle'),
    qaMoreLabel: document.getElementById('qa-more-label'),
    qaMoreRow: document.getElementById('qa-more-row'),
    qaNotes: document.getElementById('qa-notes'),
    qaPrioritySel: document.getElementById('qa-priority-sel'),
    qaPriorityDisplay: document.getElementById('qa-priority-display'),
    qaSubject: document.getElementById('qa-subject'),
    qaSubjectDisplay: document.getElementById('qa-subject-display'),
    editClassesBtn: document.getElementById('edit-classes-btn'),
    qaDate: document.getElementById('qa-date'),
    qaDateDisplay: document.getElementById('qa-date-display'),
    qaRepeat: document.getElementById('qa-repeat'),
    checklistItems: document.getElementById('checklist-items'),
    openScanBtn: document.getElementById('open-scan-btn'),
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
    }, 2200);
  }

  function renderPriorityIcon(level) {
    const p = Store.normalizePriority(level);
    const meta = Store.getPriorityMeta(p);
    const c = meta.color;
    if (p === 1) {
      return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<rect x="1.5" y="1.5" width="13" height="13" rx="4" fill="' + c + '"/>' +
        '<path d="M8 4.2v4.6M8 11.4v.4" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/></svg>';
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

  function syncQuickSelectDisplays() {
    if (els.qaPrioritySel && els.qaPriorityDisplay) {
      const opt = els.qaPrioritySel.options[els.qaPrioritySel.selectedIndex];
      els.qaPriorityDisplay.textContent = opt ? opt.textContent.trim() : 'Priority';
    }
    if (els.qaSubject && els.qaSubjectDisplay) {
      const opt = els.qaSubject.options[els.qaSubject.selectedIndex];
      els.qaSubjectDisplay.textContent = opt ? opt.textContent.trim() : '';
    }
  }

  function renderSubjectSelect(selectEl, selectedValue) {
    if (!selectEl) return;
    const subjects = Store.getSubjects(state);
    const chosen = selectedValue && subjects.indexOf(selectedValue) !== -1 ? selectedValue : subjects[0];
    selectEl.innerHTML = subjects.map(function (s) {
      return '<option value="' + escapeHtml(s) + '"' + (s === chosen ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
    }).join('');
    if (selectEl === els.qaSubject) syncQuickSelectDisplays();
  }

  function syncQuickDateDisplay() {
    if (!els.qaDate || !els.qaDateDisplay) return;
    els.qaDateDisplay.textContent = Store.formatMDY(els.qaDate.value || Store.todayStr());
  }

  function formatFriendlyDate(dateStr) {
    const td = Store.todayStr();
    if (dateStr === td) return 'Today';
    if (dateStr === Store.addDays(td, 1)) return 'Tomorrow';
    if (dateStr === Store.addDays(td, -1)) return 'Yesterday';
    return Store.formatMDY(dateStr);
  }

  function setView(view) {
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
    const subjects = Store.getSubjects(state);
    const maxShown = window.innerWidth < 900 ? 2 : 3;

    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const dStr = Store.formatDate(d);
      const isOut = d.getMonth() !== mo;
      const isToday = dStr === td;
      const dayTasks = Store.sortTasksByPriority(
        state.tasks.filter(function (t) { return Store.isTaskScheduledOn(t, dStr); })
      );
      const shown = dayTasks.slice(0, maxShown);
      const extra = dayTasks.length - shown.length;
      const eventsHtml = shown.map(function (t) {
        const isDone = Store.isTaskDoneOn(t, dStr);
        const col = Store.getSubjectColor(t.subject, subjects);
        return '<span class="cal-ev' + (isDone ? ' done' : '') + '" style="border-left-color:' + col + '" title="' + escapeHtml(t.title) + '">' + escapeHtml(t.title) + '</span>';
      }).join('') + (extra > 0 ? '<span class="cal-more">+' + extra + ' more</span>' : '');

      cells.push(
        '<button type="button" class="cal-day' +
          (isOut ? ' is-out' : '') +
          (isToday ? ' is-today' : '') +
        '" data-cal-date="' + dStr + '" aria-label="' + dStr + '">' +
          '<span class="cal-num">' + d.getDate() + '</span>' +
          '<div class="cal-events">' + eventsHtml + '</div>' +
        '</button>'
      );
    }
    els.calGrid.innerHTML = cells.join('');
    els.calGrid.querySelectorAll('[data-cal-date]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDayModal(btn.getAttribute('data-cal-date'));
      });
    });
  }

  function getFilteredChecklist() {
    const td = Store.todayStr();
    let list;
    if (activeFilter === 'today') {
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
    const col = Store.getSubjectColor(t.subject, Store.getSubjects(state));
    const repeatLabel = t.repeat !== 'none' ? (' · ' + t.repeat) : '';
    const pMeta = Store.getPriorityMeta(t.priority);
    return (
      '<article class="task-card ' + (done ? 'is-done' : '') + '" data-task-id="' + escapeHtml(t.id) + '" data-prio="' + pMeta.id + '">' +
        '<button type="button" class="prio-btn" data-cycle-prio="' + escapeHtml(t.id) + '" title="' + escapeHtml(pMeta.label) + ' (tap to change)" aria-label="Priority ' + escapeHtml(pMeta.label) + '">' +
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
            '<span class="badge-subj" style="color:' + col + '">' + escapeHtml(t.subject) + '</span>' +
            '<span>' + escapeHtml(formatFriendlyDate(dateRef)) + escapeHtml(repeatLabel) + '</span>' +
          '</div>' +
          (t.photoDataUrl
            ? '<div class="task-photo-wrap"><button type="button" class="chip-btn" data-view-photo="' + escapeHtml(t.id) + '">View Photo</button></div>'
            : '') +
        '</div>' +
        '<div class="task-actions">' +
          '<button type="button" class="mini-btn" data-edit-id="' + escapeHtml(t.id) + '" aria-label="Edit assignment" title="Edit">' + SVG_PENCIL + '</button>' +
          '<button type="button" class="mini-btn danger" data-del-id="' + escapeHtml(t.id) + '" aria-label="Delete assignment" title="Delete">' + SVG_CLOSE + '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderChecklist() {
    const items = getFilteredChecklist();
    if (!items.length) {
      els.checklistItems.innerHTML = '<div class="empty-state">All clear! Add an assignment above when you have one.</div>';
      return;
    }

    if (activeFilter === 'done') {
      els.checklistItems.innerHTML = '<div class="prio-sheet">' + items.map(renderTaskCardHtml).join('') + '</div>';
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
        '<div class="prio-sheet">' +
          '<div class="prio-group-head">' +
            '<span class="prio-group-left"><span class="prio-head-icon">' + renderPriorityIcon(pGroup.id) + '</span><span>' + escapeHtml(pGroup.label) + '</span></span>' +
            '<span>' + groupEntries.length + '</span>' +
          '</div>' +
          groupEntries.map(renderTaskCardHtml).join('') +
        '</div>';
    });

    if (doneItems.length) {
      html +=
        '<button type="button" class="done-group-toggle" id="toggle-done-group">' +
          '<span>Completed (' + doneItems.length + ')</span>' +
          '<span>' + (doneCollapsed ? 'Show ▾' : 'Hide ▴') + '</span>' +
        '</button>';
      if (!doneCollapsed) {
        html += '<div class="prio-sheet">' + doneItems.map(renderTaskCardHtml).join('') + '</div>';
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

  function wireTaskButtons(root, onAfterChange) {
    root.querySelectorAll('[data-toggle-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-toggle-id');
        const dt = btn.getAttribute('data-toggle-date') || Store.todayStr();
        const t = state.tasks.find(function (x) { return x.id === id; });
        const wasDone = t ? Store.isTaskDoneOn(t, dt) : false;
        Store.toggleTaskDoneOn(state, id, dt);
        if (!wasDone) showToast('Checked off!');
        renderAll();
        if (onAfterChange) onAfterChange();
      });
    });
    root.querySelectorAll('[data-cycle-prio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextP = Store.cyclePriority(state, btn.getAttribute('data-cycle-prio'));
        const meta = Store.getPriorityMeta(nextP);
        renderAll();
        showToast('Priority: ' + meta.label);
        if (onAfterChange) onAfterChange();
      });
    });
    root.querySelectorAll('[data-del-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.deleteTask(state, btn.getAttribute('data-del-id'));
        renderAll();
        showToast('Assignment removed');
        if (onAfterChange) onAfterChange();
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

  function closeModal() {
    els.modalRoot.classList.add('hidden');
    els.modalRoot.innerHTML = '';
  }

  /* ── Day Modal (View & Add Directly on Any Calendar Date) ── */
  function openDayModal(dateStr) {
    function drawDay() {
      const subjects = Store.getSubjects(state);
      const dayTasks = Store.sortTasksByPriority(
        state.tasks.filter(function (t) { return Store.isTaskScheduledOn(t, dateStr); })
      );
      const rowsHtml = dayTasks.length
        ? dayTasks.map(function (t) {
            const done = Store.isTaskDoneOn(t, dateStr);
            const col = Store.getSubjectColor(t.subject, subjects);
            return (
              '<div class="day-modal-row ' + (done ? 'is-done' : '') + '">' +
                '<button type="button" class="prio-btn" data-cycle-prio="' + escapeHtml(t.id) + '" title="Change priority">' +
                  renderPriorityIcon(t.priority) +
                '</button>' +
                '<button type="button" class="check-box ' + (done ? 'checked' : '') + '" data-toggle-id="' + escapeHtml(t.id) + '" data-toggle-date="' + dateStr + '" aria-label="Toggle done">' +
                  (done ? '✓' : '') +
                '</button>' +
                '<span class="task-title">' + escapeHtml(t.title) + '</span>' +
                '<span class="badge-subj" style="color:' + col + '">' + escapeHtml(t.subject) + '</span>' +
                '<button type="button" class="mini-btn" data-edit-id="' + escapeHtml(t.id) + '" title="Edit">' + SVG_PENCIL + '</button>' +
                '<button type="button" class="mini-btn danger" data-del-id="' + escapeHtml(t.id) + '" title="Delete">' + SVG_CLOSE + '</button>' +
              '</div>'
            );
          }).join('')
        : '<div class="empty-state" style="padding:16px">Nothing due on this date yet.</div>';

      const subjOpts = subjects.map(function (s) {
        return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
      }).join('');

      const mdy = Store.formatMDY(dateStr);
      els.modalRoot.innerHTML =
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + escapeHtml(mdy) + '">' +
          '<div class="modal-head">' +
            '<h3 class="modal-title">' + escapeHtml(mdy) + '</h3>' +
            '<button type="button" class="chip-btn" id="day-close">Done</button>' +
          '</div>' +
          '<div class="day-modal-list">' + rowsHtml + '</div>' +
          '<form id="day-add-form" class="day-add-form" autocomplete="off">' +
            '<input type="text" id="day-add-input" class="ink-input" placeholder="Add to ' + escapeHtml(mdy) + '…" required />' +
            '<select id="day-add-subj" class="ink-select">' + subjOpts + '</select>' +
            '<button type="submit" id="day-add-btn" class="btn-accent">Add</button>' +
          '</form>' +
        '</div>';
      els.modalRoot.classList.remove('hidden');

      els.modalRoot.querySelector('#day-close').addEventListener('click', closeModal);
      wireTaskButtons(els.modalRoot, drawDay);

      const form = els.modalRoot.querySelector('#day-add-form');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const inp = els.modalRoot.querySelector('#day-add-input');
        const title = inp.value.trim();
        if (!title) return;
        Store.addTask(state, {
          title: title,
          subject: els.modalRoot.querySelector('#day-add-subj').value,
          dueDate: dateStr,
          priority: 3
        });
        renderAll();
        drawDay();
        showToast('Added');
      });

      els.modalRoot.onclick = function (e) { if (e.target === els.modalRoot) closeModal(); };
    }

    drawDay();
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

  function openClassesModal() {
    function drawClasses() {
      const subjects = Store.getSubjects(state);
      const rowsHtml = subjects.map(function (s) {
        const col = Store.getSubjectColor(s, subjects);
        return (
          '<div class="class-row">' +
            '<span class="class-dot" style="background:' + col + '"></span>' +
            '<input type="text" class="ink-input class-name-input" data-orig-class="' + escapeHtml(s) + '" value="' + escapeHtml(s) + '" />' +
            '<button type="button" class="mini-btn danger" data-del-class="' + escapeHtml(s) + '"' + (subjects.length <= 1 ? ' disabled' : '') + ' title="Remove class">' + SVG_CLOSE + '</button>' +
          '</div>'
        );
      }).join('');

      els.modalRoot.innerHTML =
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="Edit Classes">' +
          '<div class="modal-head">' +
            '<h3 class="modal-title">Edit Classes</h3>' +
            '<button type="button" class="chip-btn" id="cls-close">Done</button>' +
          '</div>' +
          '<div class="class-add-row">' +
            '<input type="text" id="new-class-input" class="ink-input" placeholder="Add a class (e.g. Art, Biology)…" maxlength="32" />' +
            '<button type="button" id="add-class-btn" class="btn-accent">Add</button>' +
          '</div>' +
          '<div class="class-list">' + rowsHtml + '</div>' +
        '</div>';
      els.modalRoot.classList.remove('hidden');

      els.modalRoot.querySelector('#cls-close').addEventListener('click', function () {
        closeModal();
        renderSubjectSelect(els.qaSubject, els.qaSubject.value);
        renderAll();
      });

      const addInput = els.modalRoot.querySelector('#new-class-input');
      const addBtn = els.modalRoot.querySelector('#add-class-btn');
      function handleAdd() {
        const val = addInput.value.trim();
        if (!val) return;
        if (Store.addSubject(state, val)) {
          renderSubjectSelect(els.qaSubject, val);
          drawClasses();
          renderAll();
        } else {
          showToast('Class already exists');
        }
      }
      addBtn.addEventListener('click', handleAdd);
      addInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); handleAdd(); }
      });

      els.modalRoot.querySelectorAll('.class-name-input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const orig = inp.getAttribute('data-orig-class');
          const next = inp.value.trim();
          if (next && next !== orig && Store.renameSubject(state, orig, next)) {
            renderSubjectSelect(els.qaSubject, next);
            drawClasses();
            renderAll();
          } else {
            inp.value = orig;
          }
        });
      });

      els.modalRoot.querySelectorAll('[data-del-class]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const target = btn.getAttribute('data-del-class');
          if (Store.deleteSubject(state, target)) {
            renderSubjectSelect(els.qaSubject);
            drawClasses();
            renderAll();
          }
        });
      });

      els.modalRoot.onclick = function (e) {
        if (e.target === els.modalRoot) {
          closeModal();
          renderSubjectSelect(els.qaSubject, els.qaSubject.value);
          renderAll();
        }
      };
    }

    drawClasses();
  }

  function openEditModal(taskId) {
    const task = state.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return;
    const subjects = Store.getSubjects(state);
    const prioOpts = Store.PRIORITIES.map(function (p) {
      return '<option value="' + p.id + '"' + (Store.normalizePriority(task.priority) === p.id ? ' selected' : '') + '>' + escapeHtml(p.label) + '</option>';
    }).join('');
    const subjOpts = subjects.map(function (s) {
      return '<option value="' + escapeHtml(s) + '"' + (task.subject === s ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
    }).join('');
    const repOpts = ['none', 'daily', 'weekdays', 'weekly'].map(function (r) {
      return '<option value="' + r + '"' + (task.repeat === r ? ' selected' : '') + '>' + r + '</option>';
    }).join('');

    els.modalRoot.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">Edit Assignment</h3>' +
          '<button type="button" class="chip-btn" id="ed-close">Close</button>' +
        '</div>' +
        '<input type="text" id="ed-title" class="ink-input" value="' + escapeHtml(task.title) + '" />' +
        '<div class="quick-row-meta" style="grid-template-columns:1fr 1fr">' +
          '<select id="ed-prio" class="ink-select">' + prioOpts + '</select>' +
          '<select id="ed-subj" class="ink-select">' + subjOpts + '</select>' +
          '<label class="date-pill" for="ed-date">' +
            '<span id="ed-date-disp" class="date-pill-text">' + escapeHtml(Store.formatMDY(task.dueDate)) + '</span>' +
            SVG_CAL +
            '<input type="date" id="ed-date" class="date-native-overlay" value="' + escapeHtml(task.dueDate) + '" />' +
          '</label>' +
          '<select id="ed-rep" class="ink-select">' + repOpts + '</select>' +
        '</div>' +
        '<textarea id="ed-notes" class="ink-textarea" rows="3" placeholder="Steps, pages, or notes…">' + escapeHtml(task.notes) + '</textarea>' +
        '<div class="cta-row">' +
          '<button type="button" class="btn-accent" id="ed-save">Save</button>' +
        '</div>' +
      '</div>';
    els.modalRoot.classList.remove('hidden');
    els.modalRoot.querySelector('#ed-close').addEventListener('click', closeModal);
    const edDate = els.modalRoot.querySelector('#ed-date');
    const edDateDisp = els.modalRoot.querySelector('#ed-date-disp');
    if (edDate && edDateDisp) {
      edDate.addEventListener('change', function () {
        edDateDisp.textContent = Store.formatMDY(edDate.value || task.dueDate);
      });
    }
    els.modalRoot.querySelector('#ed-save').addEventListener('click', function () {
      Store.updateTask(state, task.id, {
        title: els.modalRoot.querySelector('#ed-title').value,
        priority: Number(els.modalRoot.querySelector('#ed-prio').value),
        subject: els.modalRoot.querySelector('#ed-subj').value,
        dueDate: edDate.value,
        repeat: els.modalRoot.querySelector('#ed-rep').value,
        notes: els.modalRoot.querySelector('#ed-notes').value
      });
      closeModal();
      renderAll();
      showToast('Saved');
    });
    els.modalRoot.onclick = function (e) { if (e.target === els.modalRoot) closeModal(); };
  }

  /* ── First-Open 4-Step Guided Tutorial ── */
  function startTutorial() {
    const existing = document.getElementById('kaila-tour-overlay');
    if (existing) existing.remove();

    if (state.tasks.length === 0) {
      const td = Store.todayStr();
      state.tasks = [
        {
          id: '__tour-eng',
          title: 'English',
          subject: 'English',
          dueDate: td,
          repeat: 'none',
          priority: 1,
          notes: '',
          photoDataUrl: '',
          doneDates: {},
          createdAt: Date.now() - 200
        },
        {
          id: '__tour-hist',
          title: 'History SAW',
          subject: 'History',
          dueDate: td,
          repeat: 'none',
          priority: 3,
          notes: '',
          photoDataUrl: '',
          doneDates: {},
          createdAt: Date.now() - 100
        }
      ];
      renderAll();
    }

    const isMobile = window.innerWidth < 900;
    const steps = [
      {
        title: '1. Add Assignments & Edit Classes',
        body: 'Type your assignment, pick a priority, and tap the pencil next to your class anytime to customize your classes.',
        getTarget: function () { return els.quickAddForm; },
        before: function () { setView('planner'); }
      },
      {
        title: '2. Scan Photo or Upload PDF',
        body: 'Tap Scan / PDF to upload a worksheet photo or PDF. It synthesizes the title and summarizes what the questions are about.',
        getTarget: function () { return els.openScanBtn; },
        before: function () { setView('planner'); }
      },
      {
        title: '3. Big Calendar with Due Dates',
        body: 'Today is circled in pink, and every date shows your assignments right underneath it. Tap any day to view or add homework!',
        getTarget: function () {
          return isMobile ? document.querySelector('.mob-tab[data-view="calendar"]') : document.querySelector('.cal-card');
        },
        before: function () { setView(isMobile ? 'calendar' : 'planner'); }
      },
      {
        title: '4. Sseuk Korean + Math',
        body: 'Tap Sseuk for quick Korean and Math flashcards (1-digit & 2-digit multiplication, addition/subtraction, and inequalities).',
        getTarget: function () {
          return isMobile ? document.querySelector('.mob-tab[data-view="sseuk"]') : document.querySelector('.nav-tab[data-view="sseuk"]');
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
      state.tasks = state.tasks.filter(function (t) {
        return String(t.id || '').indexOf('__tour-') !== 0;
      });
      state.tourDone = true;
      Store.saveState(state);
      overlay.remove();
      setView('planner');
      renderAll();
    }

    function positionStep() {
      const s = steps[idx];
      if (s.before) s.before();
      pill.textContent = (idx + 1) + ' of ' + steps.length;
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

        const cardH = card.offsetHeight || 190;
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
    renderCalendar();
    renderChecklist();
  }

  function init() {
    renderSubjectSelect(els.qaSubject);
    els.qaDate.value = Store.todayStr();
    syncQuickDateDisplay();
    syncQuickSelectDisplays();
    els.qaDate.addEventListener('change', syncQuickDateDisplay);
    els.qaDate.addEventListener('input', syncQuickDateDisplay);
    if (els.qaPrioritySel) els.qaPrioritySel.addEventListener('change', syncQuickSelectDisplays);
    if (els.qaSubject) els.qaSubject.addEventListener('change', syncQuickSelectDisplays);

    document.querySelectorAll('.nav-tab, .mob-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setView(btn.getAttribute('data-view'));
      });
    });

    els.calPrevBtn.addEventListener('click', function () {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
      renderCalendar();
    });
    els.calNextBtn.addEventListener('click', function () {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
      renderCalendar();
    });

    if (els.editClassesBtn) {
      els.editClassesBtn.addEventListener('click', openClassesModal);
    }

    if (els.qaMoreToggle && els.qaMoreRow) {
      els.qaMoreToggle.addEventListener('click', function () {
        const isHidden = els.qaMoreRow.classList.toggle('hidden');
        els.qaMoreToggle.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
        if (els.qaMoreLabel) els.qaMoreLabel.textContent = isHidden ? 'More' : 'Less';
      });
    }

    els.quickAddForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = els.qaTitle.value.trim();
      if (!title) return;
      const prioVal = els.qaPrioritySel.value === '' ? 3 : Number(els.qaPrioritySel.value);
      Store.addTask(state, {
        title: title,
        subject: els.qaSubject.value,
        dueDate: els.qaDate.value || Store.todayStr(),
        repeat: els.qaRepeat.value,
        priority: prioVal,
        notes: els.qaNotes ? els.qaNotes.value.trim() : ''
      });
      els.qaTitle.value = '';
      if (els.qaNotes) els.qaNotes.value = '';
      if (els.qaMoreRow) els.qaMoreRow.classList.add('hidden');
      if (els.qaMoreToggle) {
        els.qaMoreToggle.setAttribute('aria-expanded', 'false');
        if (els.qaMoreLabel) els.qaMoreLabel.textContent = 'More';
      }
      els.qaRepeat.value = 'none';
      els.qaPrioritySel.value = '';
      syncQuickSelectDisplays();
      renderAll();
      showToast('Added');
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
        defaultDate: els.qaDate.value || Store.todayStr(),
        onImport: function (chosen) {
          chosen.forEach(function (item) { Store.addTask(state, item); });
          renderAll();
          showToast('Added ' + chosen.length + ' assignment(s)');
        }
      });
    });

    window.addEventListener('resize', function () {
      renderCalendar();
    });

    setView('planner');
    renderAll();

    if (!state.tourDone) {
      setTimeout(startTutorial, 250);
    }
  }

  init();
})();
