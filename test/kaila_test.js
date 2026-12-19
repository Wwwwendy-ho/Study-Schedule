/* Deep-Craft 5-Viewport & Sub-Pixel Optical Alignment Play-Test Suite for Kaila's Schedule */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('/mnt/c/Users/20750/.gemini/antigravity/scratch/Coral-Classroom/game/tools/check/node_modules/playwright');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let rel = decodeURIComponent(cleanUrl);
      if (rel === '/') rel = '/index.html';
      else if (rel.endsWith('/')) rel += 'index.html';
      const filePath = path.join(ROOT, rel);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function assert(cond, msg) {
  if (!cond) throw new Error('ASSERTION FAILED: ' + msg);
}

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mP8z8BQz0AEYBxVSF8ABQwC/f4U5hMAAAAASUVORK5CYII=',
  'base64'
);

const MINIMAL_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<<>>endobj\n2 0 obj<< /Length 44 >>stream\nBT /F1 12 Tf 72 720 Td (Unit 4 Inequalities) Tj ET\nendstream\nendobj\ntrailer<<>>\n%%EOF\n',
  'utf8'
);

(async () => {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const browser = await chromium.launch({ headless: true });
  const errors = [];

  try {
    const viewports = [
      { name: 'iphone-se', width: 375, height: 667 },
      { name: 'iphone-xs', width: 375, height: 812 },
      { name: 'iphone-pro-max', width: 430, height: 932 },
      { name: 'ipad', width: 768, height: 1024 },
      { name: 'desktop', width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${vp.name} pageerror: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(`${vp.name} console.error: ${m.text()}`);
      });

      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      await page.waitForSelector('#kaila-tour-overlay', { timeout: 4000 });

      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert(bg === 'rgb(255, 208, 227)', `${vp.name}: Pink background expected rgb(255, 208, 227), got ${bg}`);

      // Verify tutorial-only examples ("English" and "History SAW") appear during tutorial
      const tourDemoTexts = await page.locator('.task-card .task-title').allTextContents();
      assert(tourDemoTexts.includes('English') && tourDemoTexts.includes('History SAW'), `${vp.name}: Expected tutorial demo tasks English & History SAW, got ${tourDemoTexts}`);
      const tourCalTexts = await page.locator('.cal-day.is-today .cal-ev').allTextContents();
      assert(tourCalTexts.includes('English') && tourCalTexts.includes('History SAW'), `${vp.name}: Expected tutorial demo tasks on calendar, got ${tourCalTexts}`);

      // Step through all 8 auto-launched tutorial steps (Planner + Sseuk) & verify zero overflow + spotlight
      for (let s = 0; s < 8; s++) {
        await page.waitForTimeout(80);
        const cardBounds = await page.evaluate(() => {
          const c = document.getElementById('tour-card');
          const r = c.getBoundingClientRect();
          const sp = document.getElementById('tour-spot');
          return {
            left: r.left, right: r.right, top: r.top, bottom: r.bottom,
            spotVisible: sp ? sp.style.display !== 'none' : false,
            vw: window.innerWidth, vh: window.innerHeight,
            docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
          };
        });
        assert(!cardBounds.docOverflow, `${vp.name} tour step ${s + 1}: horizontal overflow`);
        assert(cardBounds.spotVisible, `${vp.name} tour step ${s + 1}: spotlight missing`);
        assert(cardBounds.left >= 0 && cardBounds.right <= cardBounds.vw + 1, `${vp.name} tour step ${s + 1}: clipped horizontally`);
        assert(cardBounds.top >= 0 && cardBounds.bottom <= cardBounds.vh + 1, `${vp.name} tour step ${s + 1}: clipped vertically`);
        await page.click('#tour-next');
        await page.waitForTimeout(100);
      }

      assert((await page.locator('.task-card').count()) === 0, `${vp.name}: Expected tutorial demo tasks cleared after Done`);

      assert((await page.locator('#stat-sseuk, #mob-stat-sseuk').count()) === 0, `${vp.name}: Sseuk 0/20 badge must be removed`);

      // Check Priority default label & MM/DD/YYYY date display
      const qaChecks = await page.evaluate(() => {
        const prioSel = document.getElementById('qa-priority-sel');
        const prioText = document.getElementById('qa-priority-display').textContent.trim();
        const prioDisp = document.getElementById('qa-priority-display').getBoundingClientRect();
        const dateDispEl = document.getElementById('qa-date-display');
        const dateDisp = dateDispEl.textContent.trim();
        const dateDispRect = dateDispEl.getBoundingClientRect();
        const subjDisp = document.getElementById('qa-subject-display').getBoundingClientRect();
        const moreLbl = document.getElementById('qa-more-label').getBoundingClientRect();
        const prioPill = prioSel.closest('.select-pill').getBoundingClientRect();
        const prioIcon = prioSel.closest('.select-pill').querySelector('.pill-icon').getBoundingClientRect();
        const dateIcon = document.querySelector('.date-pill .pill-icon').getBoundingClientRect();
        const sCombo = document.querySelector('.subj-combo').getBoundingClientRect();
        const subjPill = document.querySelector('.subj-select-pill').getBoundingClientRect();
        const editBtn = document.getElementById('edit-classes-btn').getBoundingClientRect();
        const dPill = document.querySelector('.date-pill').getBoundingClientRect();
        const moreBtn = document.getElementById('qa-more-toggle').getBoundingClientRect();
        return {
          prioText,
          dateDisp,
          hOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          heights: [prioPill.height, sCombo.height, dPill.height, moreBtn.height],
          row1YDiff: Math.abs((prioPill.top + prioPill.height / 2) - (sCombo.top + sCombo.height / 2)),
          row2YDiff: Math.abs((dPill.top + dPill.height / 2) - (moreBtn.top + moreBtn.height / 2)),
          leftColTextDiff: Math.abs(prioDisp.left - dateDispRect.left),
          rightColTextDiff: Math.abs(subjDisp.left - moreLbl.left),
          leftColIconDiff: Math.abs(prioIcon.right - dateIcon.right),
          subjWidth: subjPill.width,
          subjOverlap: subjPill.right > editBtn.left + 0.5
        };
      });
      assert(!qaChecks.hOverflow, `${vp.name}: horizontal overflow`);
      assert(qaChecks.prioText === 'Priority', `${vp.name}: Expected default label 'Priority', got '${qaChecks.prioText}'`);
      assert(/^\d{2}\/\d{2}\/\d{4}$/.test(qaChecks.dateDisp), `${vp.name}: Expected MM/DD/YYYY date, got '${qaChecks.dateDisp}'`);
      assert(Math.max(...qaChecks.heights) - Math.min(...qaChecks.heights) <= 0.5, `${vp.name}: Quick-Add heights unequal: ${qaChecks.heights}`);
      assert(qaChecks.row1YDiff <= 1, `${vp.name}: Quick-Add row 1 Y misaligned (${qaChecks.row1YDiff}px)`);
      assert(qaChecks.row2YDiff <= 1, `${vp.name}: Quick-Add row 2 Y misaligned (${qaChecks.row2YDiff}px)`);
      assert(qaChecks.leftColTextDiff <= 0.5, `${vp.name}: Priority vs Date text left-edge misaligned (${qaChecks.leftColTextDiff}px)`);
      assert(qaChecks.rightColTextDiff <= 0.5, `${vp.name}: Subject vs More text left-edge misaligned (${qaChecks.rightColTextDiff}px)`);
      assert(qaChecks.leftColIconDiff <= 0.5, `${vp.name}: Priority chevron vs Date icon right-edge misaligned (${qaChecks.leftColIconDiff}px)`);
      assert(qaChecks.subjWidth >= 80, `${vp.name}: #qa-subject too narrow (${qaChecks.subjWidth}px)`);
      assert(!qaChecks.subjOverlap, `${vp.name}: #qa-subject overlaps #edit-classes-btn`);

      // Test custom pink-and-white date picker by clicking the calendar SVG icon directly
      await page.click('#qa-date-btn .pill-icon');
      await page.waitForSelector('.dp-popover', { timeout: 3000 });
      const dpCheck = await page.evaluate(() => {
        const pop = document.querySelector('.dp-popover');
        const sel = document.querySelector('.dp-day.is-selected');
        return {
          bg: getComputedStyle(pop).backgroundColor,
          selBg: sel ? getComputedStyle(sel).backgroundColor : '',
          overflowY: pop.scrollHeight > pop.clientHeight,
          top: pop.getBoundingClientRect().top,
          bottom: pop.getBoundingClientRect().bottom,
          vh: window.innerHeight
        };
      });
      assert(dpCheck.bg === 'rgb(255, 255, 255)', `${vp.name}: Date picker should be white card, got ${dpCheck.bg}`);
      assert(dpCheck.selBg === 'rgb(230, 62, 128)', `${vp.name}: Date picker selected day should be pink, got ${dpCheck.selBg}`);
      assert(!dpCheck.overflowY, `${vp.name}: Date picker has vertical overflow`);
      assert(dpCheck.top >= 0 && dpCheck.bottom <= dpCheck.vh + 1, `${vp.name}: Date picker clipped vertically`);
      await page.locator('.dp-quick-btn[data-dp-pick]').nth(1).click();
      await page.waitForSelector('.dp-popover', { state: 'detached', timeout: 2000 });
      const pickedDateDisp = await page.locator('#qa-date-display').textContent();
      assert(/^\d{2}\/\d{2}\/\d{4}$/.test(pickedDateDisp.trim()), `${vp.name}: Expected MM/DD/YYYY after picking Tomorrow`);

      if (vp.width >= 900) {
        const desktopAlign = await page.evaluate(() => {
          const headerInner = document.querySelector('.top-bar-inner').getBoundingClientRect();
          const ws = document.querySelector('.planner-workspace').getBoundingClientRect();
          const nav = document.querySelector('.main-nav').getBoundingClientRect();
          const brandLogo = document.querySelector('.brand-logo').getBoundingClientRect();
          const scanBtn = document.getElementById('open-scan-btn').getBoundingClientRect();
          const calNums = Array.from(document.querySelectorAll('.cal-day')).slice(0, 7).map((el) => el.querySelector('.cal-num').getBoundingClientRect());
          const weekdays = Array.from(document.querySelectorAll('.cal-weekdays span')).map((el) => el.getBoundingClientRect());
          return {
            headerLeftDiff: Math.abs(headerInner.left - ws.left),
            headerRightDiff: Math.abs(headerInner.right - ws.right),
            navCenterDiff: Math.abs((nav.left + nav.width / 2) - window.innerWidth / 2),
            headerYDiff: Math.abs((brandLogo.top + brandLogo.height / 2) - (scanBtn.top + scanBtn.height / 2)),
            calCenterDiffs: calNums.map((r, i) => Math.abs((r.left + r.width / 2) - (weekdays[i].left + weekdays[i].width / 2)))
          };
        });
        assert(desktopAlign.headerLeftDiff <= 2, `${vp.name}: header left misaligned (${desktopAlign.headerLeftDiff}px)`);
        assert(desktopAlign.headerRightDiff <= 2, `${vp.name}: header right misaligned (${desktopAlign.headerRightDiff}px)`);
        assert(desktopAlign.navCenterDiff <= 2, `${vp.name}: nav off-center (${desktopAlign.navCenterDiff}px)`);
        assert(desktopAlign.headerYDiff <= 1.5, `${vp.name}: header Y misaligned (${desktopAlign.headerYDiff}px)`);
        assert(Math.max(...desktopAlign.calCenterDiffs) <= 1.5, `${vp.name}: calendar date numbers off-center under weekdays`);
      }

      console.log(`PASS viewport ${vp.name} (${vp.width}x${vp.height})`);
      await ctx.close();
    }

    // Desktop Sub-Pixel Priority Alignment + Synthesis + Scan / PDF Play-Test
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`desktop-e2e pageerror: ${e.stack || e.message}`));

      await page.addInitScript(() => {
        localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 2, tourDone: true, seedsCleared: true, tasks: [] }));
      });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });

      // Test document synthesis helper directly
      const synth = await page.evaluate(() => {
        return window.KailaStore.synthesizeAssignmentFromText(
          'Name: Kaila\nUnit 4: Solving Inequalities\nDirections: Show your work.\n1. 2x + 3 < 11\n2. -3x >= 12\n3. Graph x > 4 on the number line',
          '2026-12-18',
          ['Math', 'English'],
          'unit4.pdf'
        );
      });
      assert(synth.title.includes('Unit 4: Solving Inequalities'), `Expected synthesized title, got '${synth.title}'`);
      assert(synth.subject === 'Math', `Expected synthesized subject Math, got '${synth.subject}'`);
      assert(synth.summary.includes('3 questions') && synth.summary.includes('inequalities'), `Expected summary of questions, got '${synth.summary}'`);

      // Add a task using default "Priority" -> creates Medium task, resets select to "Priority"
      await page.fill('#qa-title', 'Math Worksheet p.42');
      await page.click('#qa-submit-btn');
      await page.waitForSelector('.task-card');
      const resetPrioText = await page.evaluate(() => {
        const s = document.getElementById('qa-priority-sel');
        return s.options[s.selectedIndex].textContent.trim();
      });
      assert(resetPrioText === 'Priority', `Expected select to reset to 'Priority', got '${resetPrioText}'`);

      // Sub-pixel Priority Symbol & Task Row Alignment check!
      const prioAlign = await page.evaluate(() => {
        const headIcon = document.querySelector('.prio-head-icon svg').getBoundingClientRect();
        const cardIcon = document.querySelector('.task-card .prio-btn svg').getBoundingClientRect();
        const prioBtn = document.querySelector('.task-card .prio-btn').getBoundingClientRect();
        const checkBox = document.querySelector('.task-card .check-box').getBoundingClientRect();
        const editBtn = document.querySelector('.task-card [data-edit-id]').getBoundingClientRect();
        return {
          iconXDiff: Math.abs((headIcon.left + headIcon.width / 2) - (cardIcon.left + cardIcon.width / 2)),
          prioCheckYDiff: Math.abs((prioBtn.top + prioBtn.height / 2) - (checkBox.top + checkBox.height / 2)),
          prioEditYDiff: Math.abs((prioBtn.top + prioBtn.height / 2) - (editBtn.top + editBtn.height / 2))
        };
      });
      assert(prioAlign.iconXDiff <= 1, `Priority header & card icons X misaligned (${prioAlign.iconXDiff}px)`);
      assert(prioAlign.prioCheckYDiff <= 1.5, `Priority icon & checkbox Y misaligned (${prioAlign.prioCheckYDiff}px)`);
      assert(prioAlign.prioEditYDiff <= 1.5, `Priority icon & edit button Y misaligned (${prioAlign.prioEditYDiff}px)`);

      // Test Scan / PDF modal with PNG upload & Synthesized Title/Summary form
      await page.click('#open-scan-btn');
      await page.waitForSelector('#scan-file-input', { state: 'attached' });
      const tmpPng = path.join('/tmp', 'kaila_test_hw.png');
      fs.writeFileSync(tmpPng, TINY_PNG);
      await page.setInputFiles('#scan-file-input', tmpPng);
      await page.waitForSelector('#scan-syn-title', { timeout: 5000 });
      await page.fill('#scan-syn-title', 'Chapter 5 Study Sheet');
      await page.fill('#scan-syn-summary', '5 questions covering 2-digit multiplication.');
      await page.click('#scan-save-btn');
      await page.waitForSelector('[data-view-photo]');

      // Also test Scan / PDF modal accepts a .pdf file cleanly
      await page.click('#open-scan-btn');
      await page.waitForSelector('#scan-file-input', { state: 'attached' });
      const tmpPdf = path.join('/tmp', 'unit4_inequalities.pdf');
      fs.writeFileSync(tmpPdf, MINIMAL_PDF);
      await page.setInputFiles('#scan-file-input', tmpPdf);
      await page.waitForSelector('#scan-syn-title', { timeout: 5000 });
      await page.click('#scan-close-btn');

      // Verify Sseuk tab opens & has Yeouido Blossoms + 5 Math decks
      await page.click('.nav-tab[data-view="sseuk"]');
      const sseukFrame = page.frameLocator('#sseuk-frame');
      await sseukFrame.locator('#ob-math-btn').waitFor({ timeout: 5000 });
      const themeAttr = await page.evaluate(() => {
        const fr = document.getElementById('sseuk-frame');
        return fr && fr.contentDocument ? fr.contentDocument.documentElement.getAttribute('data-theme') : '';
      });
      assert(themeAttr === 'sakura-dyn', `Expected Yeouido Blossoms 'sakura-dyn', got '${themeAttr}'`);

      await sseukFrame.locator('#ob-math-btn').click();
      await sseukFrame.locator('#stage-pill').waitFor({ timeout: 4000 });
      await sseukFrame.locator('#stage-pill').click();
      await sseukFrame.locator('[data-pick-lang="math"]').click();
      for (const sid of ['math-mult-1x1', 'math-mult-2x1', 'math-addsub-2x1', 'math-addsub-2x2', 'math-inequalities']) {
        assert((await sseukFrame.locator(`[data-pick-stage="${sid}"]`).count()) === 1, `Missing math stage ${sid}`);
      }
      await sseukFrame.locator('#sheet-close').click();

      // Test single-tap Review queue & double-tap clear on #rail-soon
      await sseukFrame.locator('#rail-soon').click();
      await page.waitForTimeout(320);
      const queuedLbl = await sseukFrame.locator('#rail-soon-count').textContent();
      assert(queuedLbl.trim() === 'Queued', `Expected 'Queued' after single tap, got '${queuedLbl}'`);
      await sseukFrame.locator('#rail-soon').dblclick();
      await page.waitForTimeout(120);
      const clearedLbl = await sseukFrame.locator('#rail-soon-count').textContent();
      assert(clearedLbl.trim() === 'Review', `Expected 'Review' after double-tap clear, got '${clearedLbl}'`);

      await ctx.close();
    }

    // Mobile iPhone XS Sseuk iframe sizing + canvas match check
    {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`iphone-sseuk pageerror: ${e.stack || e.message}`));
      await page.addInitScript(() => {
        localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 2, tourDone: true, seedsCleared: true, verifierCleaned: true, tasks: [] }));
        localStorage.setItem('sseuk-state-v1', JSON.stringify({ version: 1, onboarded: true, tier: 'complete_beginner', stageId: 'cb-vowels', mode: 'scroll', theme: 'sakura-dyn', blossomDefaulted: true, muted: true, cards: {}, reviewSoon: {} }));
      });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      await page.click('.mob-tab[data-view="sseuk"]');
      await page.waitForTimeout(300);
      const mobSseuk = await page.evaluate(() => {
        const fr = document.getElementById('sseuk-frame');
        const c = fr && fr.contentDocument ? fr.contentDocument.getElementById('scene-canvas') : null;
        return {
          bodySseukActive: document.body.classList.contains('sseuk-active'),
          frameH: fr ? Math.round(fr.getBoundingClientRect().height) : 0,
          winH: fr && fr.contentWindow ? fr.contentWindow.innerHeight : 0,
          canvasStyleH: c ? parseInt(c.style.height, 10) : 0
        };
      });
      assert(mobSseuk.bodySseukActive, 'Expected body.sseuk-active on mobile Sseuk tab');
      assert(Math.abs(mobSseuk.canvasStyleH - mobSseuk.winH) <= 2, `Canvas height (${mobSseuk.canvasStyleH}) must match iframe height (${mobSseuk.winH})`);
      await ctx.close();
    }

    assert(errors.length === 0, 'Console/page errors detected:\n' + errors.join('\n'));
    console.log('ALL 5 VIEWPORTS, SUB-PIXEL ALIGNMENT & SCAN/PDF PLAY-TESTS PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
