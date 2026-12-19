/* Deep-Craft 5-Viewport Play-Test Suite for Kaila's Schedule */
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

      const brandCheck = await page.evaluate(() => {
        const logo = document.querySelector('.brand-logo');
        const title = document.querySelector('.brand-title');
        return {
          logoLoaded: Boolean(logo && logo.complete && logo.naturalWidth > 0),
          titleText: title ? title.textContent.trim() : ''
        };
      });
      assert(brandCheck.logoLoaded, `${vp.name}: Option B cat logo failed to load`);
      assert(brandCheck.titleText === "Kaila's Schedule", `${vp.name}: Expected "Kaila's Schedule", got "${brandCheck.titleText}"`);

      // Step through all 4 auto-launched tutorial steps & verify zero overflow
      for (let s = 0; s < 4; s++) {
        const cardBounds = await page.evaluate(() => {
          const c = document.getElementById('tour-card');
          const r = c.getBoundingClientRect();
          return {
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
            vw: window.innerWidth,
            vh: window.innerHeight,
            docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
          };
        });
        assert(!cardBounds.docOverflow, `${vp.name} tour step ${s + 1}: horizontal overflow`);
        assert(cardBounds.left >= 0 && cardBounds.right <= cardBounds.vw + 1, `${vp.name} tour step ${s + 1}: card clipped horizontally`);
        assert(cardBounds.top >= 0 && cardBounds.bottom <= cardBounds.vh + 1, `${vp.name} tour step ${s + 1}: card clipped vertically`);
        await page.click('#tour-next');
        await page.waitForTimeout(120);
      }

      const tourGone = await page.locator('#kaila-tour-overlay').count();
      assert(tourGone === 0, `${vp.name}: tutorial overlay should close after Done`);

      // Optical alignment & symmetry checks
      const layoutCheck = await page.evaluate(() => {
        const doc = document.documentElement;
        const headerInner = document.querySelector('.top-bar-inner').getBoundingClientRect();
        const ws = document.querySelector('.planner-workspace').getBoundingClientRect();
        const nav = document.querySelector('.main-nav').getBoundingClientRect();
        const qa = document.getElementById('quick-add-form').getBoundingClientRect();
        const calDays = Array.from(document.querySelectorAll('.cal-day')).slice(0, 7).map((el) => el.getBoundingClientRect());
        const weekdays = Array.from(document.querySelectorAll('.cal-weekdays span')).map((el) => el.getBoundingClientRect());
        return {
          hOverflow: doc.scrollWidth > doc.clientWidth,
          vw: window.innerWidth,
          headerLeftDiff: Math.abs(headerInner.left - ws.left),
          headerRightDiff: Math.abs(headerInner.right - ws.right),
          navCenterDiff: Math.abs((nav.left + nav.width / 2) - window.innerWidth / 2),
          qaRight: qa.right,
          calWidths: calDays.map((r) => r.width),
          calLeftDiffs: calDays.map((r, i) => Math.abs(r.left - weekdays[i].left))
        };
      });
      assert(!layoutCheck.hOverflow, `${vp.name}: horizontal overflow on planner`);
      assert(layoutCheck.qaRight <= layoutCheck.vw + 1, `${vp.name}: quick-add exceeds viewport`);
      const subjWidth = await page.evaluate(() => document.getElementById('qa-subject').getBoundingClientRect().width);
      assert(subjWidth >= 80, `${vp.name}: #qa-subject squeezed too narrow (${subjWidth}px)`);
      if (vp.width >= 900) {
        assert(layoutCheck.headerLeftDiff <= 2, `${vp.name}: header left misaligned by ${layoutCheck.headerLeftDiff}px`);
        assert(layoutCheck.headerRightDiff <= 2, `${vp.name}: header right misaligned by ${layoutCheck.headerRightDiff}px`);
        assert(layoutCheck.navCenterDiff <= 2, `${vp.name}: nav pill off-center by ${layoutCheck.navCenterDiff}px`);
        const minW = Math.min(...layoutCheck.calWidths);
        const maxW = Math.max(...layoutCheck.calWidths);
        assert(maxW - minW <= 1.5, `${vp.name}: calendar column widths unequal (${minW} vs ${maxW})`);
        const maxLeftDiff = Math.max(...layoutCheck.calLeftDiffs);
        assert(maxLeftDiff <= 1.5, `${vp.name}: calendar columns misaligned under weekday headers (${maxLeftDiff}px)`);
      }

      console.log(`PASS viewport ${vp.name} (${vp.width}x${vp.height})`);
      await ctx.close();
    }

    // Full E2E Play-Test on Desktop (1440x900) + Mobile (375x812)
    // 1. Desktop Play-Test: Quick-Add, More v, Big Calendar event text & Day Modal inline add
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`desktop-e2e pageerror: ${e.stack || e.message}`));

      await page.addInitScript(() => {
        localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 2, tourDone: true, seedsCleared: true, tasks: [] }));
      });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });

      // Assert zero redundancies
      const removed = [
        '.agenda-card', '#sseuk-mini-pill', '.stats-strip', '#cal-today-btn',
        '#qa-mic-btn', '#qa-est', '#focus-card', '#tour-btn', '[data-filter="day"]'
      ];
      for (const sel of removed) {
        assert((await page.locator(sel).count()) === 0, `Redundant element still present: ${sel}`);
      }

      // Add Urgent task for today -> must appear in Do today AND inside today's circled calendar cell
      await page.fill('#qa-title', 'Math Worksheet p.42');
      await page.selectOption('#qa-priority-sel', '1');
      await page.selectOption('#qa-subject', 'Math');
      await page.click('#qa-submit-btn');

      await page.waitForSelector('.cal-day.is-today .cal-ev');
      const todayEvText = await page.textContent('.cal-day.is-today .cal-ev');
      assert(todayEvText.includes('Math Worksheet'), `Expected task text under today date, got '${todayEvText}'`);

      const evBounds = await page.evaluate(() => {
        const cell = document.querySelector('.cal-day.is-today').getBoundingClientRect();
        const ev = document.querySelector('.cal-day.is-today .cal-ev').getBoundingClientRect();
        return { evRight: ev.right, cellRight: cell.right, evWidth: ev.width };
      });
      assert(evBounds.evRight <= evBounds.cellRight + 1, 'Calendar event text overflows cell right edge');

      // Expand More v -> add Daily task with notes
      await page.click('#qa-more-toggle');
      await page.selectOption('#qa-repeat', 'daily');
      await page.fill('#qa-notes', '15 minutes practice');
      await page.fill('#qa-title', 'Daily Reading');
      await page.click('#qa-submit-btn');
      const calEvCount = await page.locator('.cal-ev').count();
      assert(calEvCount >= 10, `Expected Daily task to appear across multiple calendar days, got ${calEvCount}`);

      // Click a future date cell on the big calendar -> Day Modal opens -> add assignment inline
      const futureCell = page.locator('.cal-day:not(.is-today):not(.is-out)').last();
      const futureDateStr = await futureCell.getAttribute('data-cal-date');
      await futureCell.click();
      await page.waitForSelector('#day-add-input');
      const modalOverflow = await page.evaluate(() => {
        const m = document.querySelector('.modal-card');
        return m.scrollHeight > m.clientHeight + 2;
      });
      assert(!modalOverflow, 'Day Modal has vertical overflow');
      await page.fill('#day-add-input', 'Science Quiz Prep');
      await page.click('#day-add-btn');
      await page.click('#day-close');

      const futureEvTexts = await page.locator(`.cal-day[data-cal-date="${futureDateStr}"] .cal-ev`).allTextContents();
      assert(futureEvTexts.some((t) => t.includes('Science Quiz Prep')), `Expected inline-added task on ${futureDateStr}, got '${futureEvTexts.join(', ')}'`);

      await ctx.close();
    }

    // 2. Mobile (375x812) Play-Test: Edit Classes, Priority Cycle, Photo Upload, Sseuk Yeouido Blossoms + 5 Math Decks
    {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`mobile-e2e pageerror: ${e.stack || e.message}`));

      await page.addInitScript(() => {
        localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 2, tourDone: true, seedsCleared: true, tasks: [] }));
      });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });

      // Edit Classes: add "Art", rename to "Ceramics"
      await page.click('#edit-classes-btn');
      await page.waitForSelector('#new-class-input');
      await page.fill('#new-class-input', 'Art');
      await page.click('#add-class-btn');
      const artInp = page.locator('.class-name-input[data-orig-class="Art"]');
      await artInp.waitFor({ timeout: 3000 });
      await artInp.fill('Ceramics');
      await artInp.dispatchEvent('change');
      await page.click('#cls-close');

      // Add tasks & verify priority sorting + cycling
      await page.fill('#qa-title', 'History Reading');
      await page.selectOption('#qa-priority-sel', '4');
      await page.selectOption('#qa-subject', 'History');
      await page.click('#qa-submit-btn');

      await page.fill('#qa-title', 'Glaze Ceramics Bowl');
      await page.selectOption('#qa-priority-sel', '1');
      await page.selectOption('#qa-subject', 'Ceramics');
      await page.click('#qa-submit-btn');

      const firstPrio = await page.locator('.task-card').first().getAttribute('data-prio');
      assert(firstPrio === '1', `Expected Urgent task sorted first, got ${firstPrio}`);
      await page.locator('.task-card [data-cycle-prio]').first().click();
      const cycledPrio = await page.locator('.task-card').first().getAttribute('data-prio');
      assert(cycledPrio === '2', `Expected cycled priority 2, got ${cycledPrio}`);

      // Mobile Calendar tab: verify big calendar + readable text + circled today
      await page.click('.mob-tab[data-view="calendar"]');
      const mobCalOk = await page.evaluate(() => {
        const docOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        const todayNum = document.querySelector('.cal-day.is-today .cal-num');
        const ev = document.querySelector('.cal-day.is-today .cal-ev');
        return {
          docOverflow,
          todayRadius: todayNum ? getComputedStyle(todayNum).borderRadius : '',
          evText: ev ? ev.textContent : ''
        };
      });
      assert(!mobCalOk.docOverflow, 'Mobile calendar has horizontal overflow');
      assert(mobCalOk.todayRadius === '50%', `Mobile today not circled: ${mobCalOk.todayRadius}`);
      assert(mobCalOk.evText.includes('Glaze Ceramics'), `Mobile calendar missing text under today: ${mobCalOk.evText}`);

      // Switch back to Do today & test Scan Photo upload + Lightbox
      await page.click('.mob-tab[data-view="planner"]');
      await page.click('#open-scan-btn');
      await page.waitForSelector('#scan-file-input', { state: 'attached' });
      const tmpPng = path.join('/tmp', 'kaila_test_hw.png');
      fs.writeFileSync(tmpPng, TINY_PNG);
      await page.setInputFiles('#scan-file-input', tmpPng);
      await page.waitForSelector('.scan-preview img', { timeout: 5000 });
      await page.fill('.scan-draft-row .draft-title', 'Algebra Worksheet p.19');
      await page.click('#scan-save-btn');
      await page.waitForSelector('[data-view-photo]');
      await page.click('[data-view-photo]');
      await page.waitForSelector('.lightbox-img');
      await page.click('#lb-close');

      // Sseuk tab: Yeouido Blossoms default + Korean & 5 Math decks (zero long division)
      await page.click('.mob-tab[data-view="sseuk"]');
      const sseukFrame = page.frameLocator('#sseuk-frame');
      await sseukFrame.locator('#ob-math-btn').waitFor({ timeout: 5000 });
      const defaultThemeAttr = await page.evaluate(() => {
        const fr = document.getElementById('sseuk-frame');
        return fr && fr.contentDocument ? fr.contentDocument.documentElement.getAttribute('data-theme') : '';
      });
      assert(defaultThemeAttr === 'sakura-dyn', `Expected Sseuk default theme 'sakura-dyn', got '${defaultThemeAttr}'`);

      await sseukFrame.locator('#ob-math-btn').click();
      await sseukFrame.locator('#stage-pill').waitFor({ timeout: 4000 });
      await sseukFrame.locator('#stage-pill').click();
      await sseukFrame.locator('[data-pick-lang="math"]').click();
      assert((await sseukFrame.locator('[data-pick-stage="math-division"]').count()) === 0, 'math-division must be removed');
      for (const sid of ['math-mult-1x1', 'math-mult-2x1', 'math-addsub-2x1', 'math-addsub-2x2', 'math-inequalities']) {
        assert((await sseukFrame.locator(`[data-pick-stage="${sid}"]`).count()) === 1, `Missing math stage ${sid}`);
      }
      await sseukFrame.locator('[data-pick-stage="math-mult-2x1"]').click();
      await sseukFrame.locator('.feed-slide .ko-hero').first().waitFor({ timeout: 3000 });

      // Grade one card in Anki mode & verify mobile + desktop Sseuk badge sync
      await sseukFrame.locator('#tab-anki').click();
      await sseukFrame.locator('#anki-show-btn').waitFor({ timeout: 3000 });
      await sseukFrame.locator('#anki-show-btn').click();
      await sseukFrame.locator('.anki-btn[data-rating="good"]').waitFor({ timeout: 3000 });
      await sseukFrame.locator('.anki-btn[data-rating="good"]').click();

      await page.click('.mob-tab[data-view="planner"]');
      const mobStat = await page.textContent('#mob-stat-sseuk');
      const deskStat = await page.textContent('#stat-sseuk');
      assert(mobStat === '1/20' && deskStat === '1/20', `Expected Sseuk badge 1/20, got mob=${mobStat} desk=${deskStat}`);

      await ctx.close();
    }

    assert(errors.length === 0, 'Console/page errors detected:\n' + errors.join('\n'));
    console.log('ALL 5 VIEWPORTS, OPTICAL ALIGNMENT & FULL E2E PLAY-TESTS PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
