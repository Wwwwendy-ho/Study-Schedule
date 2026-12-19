/* Kaila's Schedule — Photo & PDF Scanner with Synthesized Title + Question Summary */
(function (global) {
  'use strict';

  const Store = global.KailaStore;
  let tesseractLoading = null;
  let pdfJsLoading = null;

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
      s.onerror = function () { reject(new Error('Offline or OCR script blocked')); };
      document.head.appendChild(s);
    });
    return tesseractLoading;
  }

  function loadPdfJs() {
    if (global.pdfjsLib) return Promise.resolve(global.pdfjsLib);
    if (pdfJsLoading) return pdfJsLoading;
    pdfJsLoading = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
      s.async = true;
      s.onload = function () {
        if (global.pdfjsLib) {
          global.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
          resolve(global.pdfjsLib);
        } else {
          reject(new Error('pdf.js unavailable'));
        }
      };
      s.onerror = function () { reject(new Error('Offline or PDF reader blocked')); };
      document.head.appendChild(s);
    });
    return pdfJsLoading;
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
            if (w >= h) { h = Math.round((h * limit) / w); w = limit; }
            else { w = Math.round((w * limit) / h); h = limit; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try { resolve(canvas.toDataURL('image/jpeg', 0.8)); }
          catch (_) { resolve(String(reader.result || '')); }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function extractPdf(file, onProgress) {
    return file.arrayBuffer().then(function (buf) {
      return loadPdfJs().then(function (pdfjsLib) {
        return pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise.then(function (pdf) {
          const total = Math.min(pdf.numPages || 1, 3);
          const pageTexts = [];
          let previewUrl = '';

          function processPage(pageNum) {
            if (onProgress) onProgress(Math.round((pageNum / (total + 1)) * 75));
            return pdf.getPage(pageNum).then(function (page) {
              const renderPromise = (pageNum === 1)
                ? (function () {
                    const vp0 = page.getViewport({ scale: 1 });
                    const scale = Math.min(2, 720 / Math.max(vp0.width, 1));
                    const vp = page.getViewport({ scale: scale });
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(vp.width));
                    canvas.height = Math.max(1, Math.round(vp.height));
                    return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise.then(function () {
                      previewUrl = canvas.toDataURL('image/jpeg', 0.82);
                    });
                  })()
                : Promise.resolve();

              return renderPromise.then(function () {
                return page.getTextContent().then(function (tc) {
                  const lines = (tc.items || []).map(function (it) { return it.str || ''; });
                  pageTexts.push(lines.join(' '));
                  if (pageNum < total) return processPage(pageNum + 1);
                });
              });
            });
          }

          return processPage(1).then(function () {
            const combined = pageTexts.join('\n').trim();
            return { text: combined, previewUrl: previewUrl, pages: pdf.numPages || 1 };
          });
        });
      });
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
    let rawExtracted = '';
    let statusMsg = '';
    let progPct = 0;
    let synthesized = null;
    let isClosed = false;

    function renderModal() {
      if (isClosed) return;
      const subjects = Store.getSubjects(Store.loadState());
      const subjOpts = subjects.map(function (s) {
        const sel = synthesized && synthesized.subject === s;
        return '<option value="' + escapeHtml(s) + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
      }).join('');
      const prioOpts = Store.PRIORITIES.map(function (p) {
        const sel = synthesized && Number(synthesized.priority) === p.id;
        return '<option value="' + p.id + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(p.label) + '</option>';
      }).join('');

      const synHtml = synthesized
        ? '<div class="scan-syn-form">' +
            '<input type="text" id="scan-syn-title" class="ink-input" value="' + escapeHtml(synthesized.title) + '" placeholder="Assignment title" />' +
            '<div class="quick-row-meta" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
              '<select id="scan-syn-prio" class="ink-select" aria-label="Priority">' + prioOpts + '</select>' +
              '<select id="scan-syn-subj" class="ink-select" aria-label="Class">' + subjOpts + '</select>' +
              '<button type="button" id="scan-syn-date-btn" class="date-pill" aria-label="Pick due date">' +
                '<span id="scan-syn-date-disp" class="date-pill-text">' + escapeHtml(Store.formatMDY(synthesized.dueDate)) + '</span>' +
                '<svg class="pill-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
              '</button>' +
              '<input type="hidden" id="scan-syn-date" value="' + escapeHtml(synthesized.dueDate) + '" />' +
            '</div>' +
            '<textarea id="scan-syn-summary" class="ink-textarea" rows="3" placeholder="What the questions are about…">' + escapeHtml(synthesized.summary) + '</textarea>' +
            (rawExtracted
              ? '<details class="scan-raw-details"><summary>View extracted text</summary><pre class="scan-raw-pre">' + escapeHtml(rawExtracted.slice(0, 1200)) + '</pre></details>'
              : '') +
          '</div>'
        : '';

      modalRoot.innerHTML =
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="Scan Photo or PDF">' +
          '<div class="modal-head">' +
            '<h3 class="modal-title">Scan Photo or PDF</h3>' +
            '<button type="button" class="chip-btn" id="scan-close-btn">Close</button>' +
          '</div>' +
          '<p class="modal-sub">Upload a photo or PDF of a worksheet, syllabus, or board to generate a title and question summary.</p>' +
          '<div class="scan-drop" id="scan-drop">' +
            '<input type="file" id="scan-file-input" accept="image/*,.pdf,application/pdf" style="display:none" />' +
            '<strong>Tap to choose a photo or PDF</strong>' +
            '<span>Or drag &amp; drop a file here</span>' +
          '</div>' +
          (currentPhotoUrl || statusMsg
            ? '<div class="scan-preview">' +
                (currentPhotoUrl ? '<img src="' + currentPhotoUrl + '" alt="Assignment preview" />' : '') +
                '<div style="flex:1;min-width:0">' +
                  '<div id="scan-status-text" style="font-size:12.5px;font-weight:700">' + escapeHtml(statusMsg || 'Ready') + '</div>' +
                  '<div class="scan-progress-track" style="margin-top:6px"><div class="scan-progress-fill" id="scan-prog-fill" style="width:' + progPct + '%"></div></div>' +
                '</div>' +
              '</div>'
            : '') +
          synHtml +
          '<div class="cta-row">' +
            '<button type="button" class="btn-accent" id="scan-save-btn"' + (synthesized ? '' : ' disabled') + '>Add Assignment</button>' +
          '</div>' +
        '</div>';

      modalRoot.classList.remove('hidden');
      wireModalEvents();
    }

    function close() {
      isClosed = true;
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
      if (opts && typeof opts.onClose === 'function') opts.onClose();
    }

    function applySynthesizedText(text, fileName, doneLabel) {
      if (isClosed) return;
      rawExtracted = String(text || '').trim();
      const subjects = Store.getSubjects(Store.loadState());
      synthesized = Store.synthesizeAssignmentFromText(rawExtracted, defaultDate, subjects, fileName);
      statusMsg = doneLabel;
      progPct = 100;
      renderModal();
    }

    function handleFile(file) {
      if (!file) return;
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
      const isImg = file.type && file.type.indexOf('image/') === 0;
      if (!isPdf && !isImg) return;

      rawExtracted = '';
      const subjects = Store.getSubjects(Store.loadState());

      if (isPdf) {
        statusMsg = 'Reading PDF…';
        progPct = 20;
        synthesized = Store.synthesizeAssignmentFromText('', defaultDate, subjects, file.name);
        renderModal();

        extractPdf(file, function (pct) {
          const fl = modalRoot.querySelector('#scan-prog-fill');
          if (fl) fl.style.width = pct + '%';
        }).then(function (res) {
          currentPhotoUrl = res.previewUrl || '';
          if (res.text && res.text.length >= 25) {
            applySynthesizedText(res.text, file.name, 'Synthesized from ' + res.pages + ' PDF page(s)');
            return;
          }
          // Scanned image-only PDF: OCR page 1 preview
          if (currentPhotoUrl) {
            statusMsg = 'Scanning PDF page 1…';
            progPct = 50;
            renderModal();
            return loadTesseract().then(function (Tesseract) {
              return Tesseract.recognize(currentPhotoUrl, 'eng');
            }).then(function (ocr) {
              applySynthesizedText((ocr && ocr.data && ocr.data.text) || '', file.name, 'Synthesized from scanned PDF');
            });
          }
          applySynthesizedText('', file.name, 'PDF attached — edit title & summary');
        }).catch(function () {
          applySynthesizedText('', file.name, 'PDF loaded (offline mode — edit title & summary)');
        });
        return;
      }

      // Image upload
      compressImageFile(file, 720).then(function (dataUrl) {
        currentPhotoUrl = dataUrl;
        synthesized = Store.synthesizeAssignmentFromText('', defaultDate, subjects, file.name);
        statusMsg = 'Scanning photo…';
        progPct = 25;
        renderModal();

        loadTesseract().then(function (Tesseract) {
          return Tesseract.recognize(dataUrl, 'eng', {
            logger: function (m) {
              if (m && m.status === 'recognizing text') {
                const fl = modalRoot.querySelector('#scan-prog-fill');
                if (fl) fl.style.width = Math.max(25, Math.round((m.progress || 0) * 100)) + '%';
              }
            }
          });
        }).then(function (res) {
          const text = (res && res.data && res.data.text) || '';
          applySynthesizedText(text, file.name, text.trim() ? 'Synthesized title & question summary' : 'Photo attached — add details below');
        }).catch(function () {
          applySynthesizedText('', file.name, 'Photo attached (offline mode — edit details below)');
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

      const synDate = modalRoot.querySelector('#scan-syn-date');
      const synDateBtn = modalRoot.querySelector('#scan-syn-date-btn');
      const synDateDisp = modalRoot.querySelector('#scan-syn-date-disp');
      if (synDate && synDateBtn && synDateDisp && window.KailaDatePicker) {
        synDateBtn.addEventListener('click', function () {
          window.KailaDatePicker.open(synDateBtn, synDate.value || defaultDate, function (iso) {
            synDate.value = iso;
            synDateDisp.textContent = Store.formatMDY(iso);
          });
        });
      }

      const saveBtn = modalRoot.querySelector('#scan-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          const titleEl = modalRoot.querySelector('#scan-syn-title');
          const subjEl = modalRoot.querySelector('#scan-syn-subj');
          const prioEl = modalRoot.querySelector('#scan-syn-prio');
          const dateEl = modalRoot.querySelector('#scan-syn-date');
          const sumEl = modalRoot.querySelector('#scan-syn-summary');
          const title = titleEl ? titleEl.value.trim() : '';
          if (!title) return;
          if (opts && typeof opts.onImport === 'function') {
            opts.onImport([{
              title: title,
              subject: subjEl ? subjEl.value : 'Other',
              priority: prioEl ? Number(prioEl.value) : 3,
              dueDate: (dateEl && dateEl.value) ? dateEl.value : defaultDate,
              notes: sumEl ? sumEl.value.trim() : '',
              photoDataUrl: currentPhotoUrl
            }]);
          }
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
