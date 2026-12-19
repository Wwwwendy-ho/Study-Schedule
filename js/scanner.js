/* Kaila Ink Planner — Assignment Photo Upload, Compression & OCR Scanner */
(function (global) {
  'use strict';

  const Store = global.KailaStore;
  let tesseractLoading = null;

  function loadTesseract() {
    if (global.Tesseract) return Promise.resolve(global.Tesseract);
    if (tesseractLoading) return tesseractLoading;
    tesseractLoading = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.async = true;
      s.onload = function () {
        if (global.Tesseract) resolve(global.Tesseract);
        else reject(new Error('Tesseract unavailable'));
      };
      s.onerror = function () {
        reject(new Error('Offline or OCR script blocked'));
      };
      document.head.appendChild(s);
    });
    return tesseractLoading;
  }

  function compressImageFile(file, maxDim) {
    const limit = maxDim || 720;
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read image')); };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () { reject(new Error('Invalid image file')); };
        img.onload = function () {
          let w = img.naturalWidth || img.width || 600;
          let h = img.naturalHeight || img.height || 600;
          if (w > limit || h > limit) {
            if (w >= h) {
              h = Math.round((h * limit) / w);
              w = limit;
            } else {
              w = Math.round((w * limit) / h);
              h = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.78));
          } catch (_) {
            resolve(String(reader.result || ''));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openScannerModal(opts) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const defaultDate = (opts && opts.defaultDate) || Store.todayStr();
    let currentPhotoUrl = '';
    let draftRows = [];

    function renderModal() {
      const subjects = Store.getSubjects(Store.loadState());
      const rowsHtml = draftRows.map(function (row, idx) {
        const subjOpts = subjects.map(function (s) {
          return '<option value="' + escapeHtml(s) + '"' + (row.subject === s ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
        }).join('');
        return (
          '<div class="scan-draft-row" data-idx="' + idx + '">' +
            '<input type="checkbox" class="draft-keep" ' + (row.keep !== false ? 'checked' : '') + ' aria-label="Include assignment" />' +
            '<input type="text" class="ink-input draft-title" value="' + escapeHtml(row.title) + '" placeholder="Assignment title" />' +
            '<select class="ink-select draft-subj">' + subjOpts + '</select>' +
            '<input type="date" class="ink-input draft-date" value="' + escapeHtml(row.dueDate || defaultDate) + '" />' +
          '</div>'
        );
      }).join('');

      modalRoot.innerHTML =
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="Scan Assignment Photo">' +
          '<div class="modal-head">' +
            '<h3 class="modal-title">Scan Assignment Photo</h3>' +
            '<button type="button" class="chip-btn" id="scan-close-btn">Close</button>' +
          '</div>' +
          '<p class="modal-sub">Upload or snap a photo of your syllabus, worksheet, or whiteboard. We attach the photo and extract assignments you can edit before saving.</p>' +
          '<div class="scan-drop" id="scan-drop">' +
            '<input type="file" id="scan-file-input" accept="image/*" style="display:none" />' +
            '<strong>Tap to choose photo or take picture</strong>' +
            '<span>Or drag &amp; drop / paste an image here</span>' +
          '</div>' +
          (currentPhotoUrl
            ? '<div class="scan-preview">' +
                '<img src="' + currentPhotoUrl + '" alt="Uploaded assignment" />' +
                '<div style="flex:1;min-width:0">' +
                  '<div id="scan-status-text" style="font-size:12.5px;font-weight:700">Photo attached</div>' +
                  '<div class="scan-progress-track" style="margin-top:6px"><div class="scan-progress-fill" id="scan-prog-fill"></div></div>' +
                '</div>' +
              '</div>'
            : '') +
          '<div id="scan-draft-list" class="scan-draft-list">' + rowsHtml + '</div>' +
          '<div class="cta-row">' +
            '<button type="button" class="chip-btn" id="scan-add-row-btn">+ Add Row</button>' +
            '<button type="button" class="btn-accent" id="scan-save-btn"' + (draftRows.length ? '' : ' disabled') + '>Add Selected (' + draftRows.filter(function (r) { return r.keep !== false && r.title.trim(); }).length + ')</button>' +
          '</div>' +
        '</div>';

      modalRoot.classList.remove('hidden');
      wireModalEvents();
    }

    function syncDraftsFromDom() {
      modalRoot.querySelectorAll('.scan-draft-row').forEach(function (el) {
        const idx = Number(el.getAttribute('data-idx'));
        if (!draftRows[idx]) return;
        draftRows[idx].keep = el.querySelector('.draft-keep').checked;
        draftRows[idx].title = el.querySelector('.draft-title').value;
        draftRows[idx].subject = el.querySelector('.draft-subj').value;
        draftRows[idx].dueDate = el.querySelector('.draft-date').value || defaultDate;
      });
    }

    function close() {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
      if (opts && typeof opts.onClose === 'function') opts.onClose();
    }

    function handleFile(file) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) return;
      compressImageFile(file, 720).then(function (dataUrl) {
        currentPhotoUrl = dataUrl;
        if (!draftRows.length) {
          draftRows = [{
            keep: true,
            title: 'Photo Assignment (' + defaultDate + ')',
            subject: 'Math',
            dueDate: defaultDate
          }];
        }
        renderModal();
        const statusEl = modalRoot.querySelector('#scan-status-text');
        const fillEl = modalRoot.querySelector('#scan-prog-fill');
        if (statusEl) statusEl.textContent = 'Reading text from image…';
        if (fillEl) fillEl.style.width = '20%';

        loadTesseract().then(function (Tesseract) {
          return Tesseract.recognize(dataUrl, 'eng', {
            logger: function (m) {
              if (m && m.status === 'recognizing text' && fillEl) {
                fillEl.style.width = Math.max(20, Math.round((m.progress || 0) * 100)) + '%';
              }
            }
          });
        }).then(function (res) {
          const text = (res && res.data && res.data.text) || '';
          const parsed = Store.parseAssignmentsFromText(text, defaultDate, Store.getSubjects(Store.loadState()));
          if (parsed.length) {
            draftRows = parsed;
            renderModal();
            const st = modalRoot.querySelector('#scan-status-text');
            const fl = modalRoot.querySelector('#scan-prog-fill');
            if (st) st.textContent = 'Found ' + parsed.length + ' assignment(s) — edit if needed';
            if (fl) fl.style.width = '100%';
          } else {
            if (statusEl) statusEl.textContent = 'Photo attached — edit row below or + Add Row';
            if (fillEl) fillEl.style.width = '100%';
          }
        }).catch(function () {
          if (statusEl) statusEl.textContent = 'Photo attached (offline mode — edit title below)';
          if (fillEl) fillEl.style.width = '100%';
        });
      }).catch(function () {});
    }

    function wireModalEvents() {
      const closeBtn = modalRoot.querySelector('#scan-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', close);

      const drop = modalRoot.querySelector('#scan-drop');
      const fileInput = modalRoot.querySelector('#scan-file-input');
      if (drop && fileInput) {
        drop.addEventListener('click', function () { fileInput.click(); });
        fileInput.addEventListener('change', function () {
          if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0]);
        });
        drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('dragover'); });
        drop.addEventListener('dragleave', function () { drop.classList.remove('dragover'); });
        drop.addEventListener('drop', function (e) {
          e.preventDefault();
          drop.classList.remove('dragover');
          if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
          }
        });
      }

      const addRowBtn = modalRoot.querySelector('#scan-add-row-btn');
      if (addRowBtn) {
        addRowBtn.addEventListener('click', function () {
          syncDraftsFromDom();
          draftRows.push({ keep: true, title: '', subject: 'Math', dueDate: defaultDate });
          renderModal();
        });
      }

      const saveBtn = modalRoot.querySelector('#scan-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          syncDraftsFromDom();
          const chosen = draftRows.filter(function (r) {
            return r.keep !== false && String(r.title || '').trim().length > 0;
          }).map(function (r) {
            return {
              title: r.title.trim(),
              subject: r.subject,
              dueDate: r.dueDate || defaultDate,
              photoDataUrl: currentPhotoUrl
            };
          });
          if (!chosen.length) return;
          if (opts && typeof opts.onImport === 'function') opts.onImport(chosen);
          close();
        });
      }

      modalRoot.onclick = function (e) {
        if (e.target === modalRoot) close();
      };
    }

    renderModal();
  }

  global.KailaScanner = {
    openScannerModal: openScannerModal,
    compressImageFile: compressImageFile
  };
})(window);
