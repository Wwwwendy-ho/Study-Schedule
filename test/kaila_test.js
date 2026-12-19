/* Comprehensive 5-Viewport Playwright Verification for Study Schedule (Pink UI, Editable Classes, Priority List & Sseuk) */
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

      const layoutCheck = await page.evaluate(() => {
        const doc = document.documentElement;
        const header = document.querySelector('.top-bar').getBoundingClientRect();
        const qa = document.getElementById('quick-add-form').getBoundingClientRect();
        return {
          hOverflow: doc.scrollWidth > doc.clientWidth,
          headerRight: header.right,
          qaRight: qa.right,
          vw: window.innerWidth,
          emptySeedTasks: document.querySelectorAll('.task-card').length
        };
      });
      assert(!layoutCheck.hOverflow, `${vp.name}: horizontal overflow on planner`);
      assert(layoutCheck.headerRight <= layoutCheck.vw + 1, `${vp.name}: header exceeds viewport`);
      assert(layoutCheck.qaRight <= layoutCheck.vw + 1, `${vp.name}: quick-add exceeds viewport`);
      assert(layoutCheck.emptySeedTasks === 0, `${vp.name}: expected 0 filler seed tasks, got ${layoutCheck.emptySeedTasks}`);

      console.log(`PASS viewport ${vp.name} (${vp.width}x${vp.height})`);
      await ctx.close();
    }

    // Functional E2E test on iPhone XS (375x812)
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`e2e pageerror: ${e.stack || e.message}`));

    await page.addInitScript(() => {
      localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 2, tourDone: true, seedsCleared: true, tasks: [] }));
    });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // Verify removed elements are absent
    const removedSelectors = [
      '#kaila-buddy', '#cal-today-btn', '#skin-toggle-btn', '#backup-btn',
      '#focus-card', '#qa-est', '#qa-mic-btn', '.brand-tag', '#tour-btn',
      '.stats-strip', '[data-filter="day"]'
    ];
    for (const sel of removedSelectors) {
      const cnt = await page.locator(sel).count();
      assert(cnt === 0, `Removed element still present: ${sel}`);
    }

    // Verify priority options have NO P1/P2/P3/P4
    const prioOptionsText = await page.locator('#qa-priority-sel').textContent();
    assert(!/\bP[1-4]\b/.test(prioOptionsText), `Priority select must not contain P#: ${prioOptionsText}`);

    // Verify left agenda title is "Do today"
    const agendaTitle = await page.textContent('#agenda-date-label');
    assert(agendaTitle.trim() === 'Do today', `Expected 'Do today', got '${agendaTitle}'`);

    // 1. Edit Classes modal: add "Art", rename to "Ceramics", use on a new task
    await page.click('#edit-classes-btn');
    await page.waitForSelector('#new-class-input');
    await page.fill('#new-class-input', 'Art');
    await page.click('#add-class-btn');
    const artInput = page.locator('.class-name-input[data-orig-class="Art"]');
    await artInput.waitFor({ timeout: 3000 });
    await artInput.fill('Ceramics');
    await artInput.dispatchEvent('change');
    await page.click('#cls-close');

    // Add Low-priority History task and Urgent Ceramics task
    await page.fill('#qa-title', 'Read History Chapter 3');
    await page.selectOption('#qa-priority-sel', '4');
    await page.selectOption('#qa-subject', 'History');
    await page.click('#qa-submit-btn');

    await page.fill('#qa-title', 'Finish Ceramics Bowl');
    await page.selectOption('#qa-priority-sel', '1');
    await page.selectOption('#qa-subject', 'Ceramics');
    await page.click('#qa-submit-btn');

    await page.waitForSelector('.task-card');
    const firstPrio = await page.locator('.task-card').first().getAttribute('data-prio');
    assert(firstPrio === '1', `Expected Urgent task sorted first, got ${firstPrio}`);

    // Cycle priority (1 -> 2)
    await page.locator('.task-card [data-cycle-prio]').first().click();
    const cycledPrio = await page.locator('.task-card').first().getAttribute('data-prio');
    assert(cycledPrio === '2', `Expected cycled priority 2, got ${cycledPrio}`);

    // 2. Switch to Calendar tab & verify circled today + dots
    await page.click('.mob-tab[data-view="calendar"]');
    const todayCircleRadius = await page.evaluate(() => {
      const el = document.querySelector('.cal-day.is-today .cal-num');
      return el ? getComputedStyle(el).borderRadius : '';
    });
    assert(todayCircleRadius === '50%', `Expected circled today border-radius 50%, got ${todayCircleRadius}`);
    const dotCount = await page.locator('.cal-dot').count();
    assert(dotCount >= 1, 'Calendar should show colored dots for tasks');

    // Switch back to Checklist
    await page.click('.mob-tab[data-view="planner"]');

    // 3. Scan Photo upload test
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

    // 4. Open Sseuk tab & verify Yeouido Blossoms default + new Math decks (zero long division)
    await page.click('.mob-tab[data-view="sseuk"]');
    const sseukFrame = page.frameLocator('#sseuk-frame');
    await sseukFrame.locator('#ob-math-btn').waitFor({ timeout: 5000 });

    const defaultThemeAttr = await page.evaluate(() => {
      const fr = document.getElementById('sseuk-frame');
      return fr && fr.contentDocument ? fr.contentDocument.documentElement.getAttribute('data-theme') : '';
    });
    assert(defaultThemeAttr === 'sakura-dyn', `Expected Sseuk default theme 'sakura-dyn' (Yeouido Blossoms), got '${defaultThemeAttr}'`);

    await sseukFrame.locator('#ob-math-btn').click();
    await sseukFrame.locator('#stage-pill').waitFor({ timeout: 4000 });

    // Open Study sheet & verify ONLY Korean | Math + new Math stages (zero math-division)
    await sseukFrame.locator('#stage-pill').click();
    await sseukFrame.locator('[data-pick-lang="math"]').waitFor({ timeout: 3000 });
    await sseukFrame.locator('[data-pick-lang="math"]').click();
    const divCount = await sseukFrame.locator('[data-pick-stage="math-division"]').count();
    assert(divCount === 0, 'math-division (Long Division) deck must be removed');

    await sseukFrame.locator('[data-pick-stage="math-mult-2x1"]').waitFor({ timeout: 3000 });
    await sseukFrame.locator('[data-pick-stage="math-mult-2x1"]').click();
    await sseukFrame.locator('.feed-slide .ko-hero').first().waitFor({ timeout: 3000 });
    const cardTxt = await sseukFrame.locator('.feed-slide .ko-hero').first().textContent();
    assert(cardTxt.includes('×'), `Expected 2-digit x 1-digit multiplication card, got ${cardTxt}`);

    // Grade one card in Anki mode so todayCount increments
    await sseukFrame.locator('#tab-anki').click();
    await sseukFrame.locator('#anki-show-btn').waitFor({ timeout: 3000 });
    await sseukFrame.locator('#anki-show-btn').click();
    await sseukFrame.locator('.anki-btn[data-rating="good"]').waitFor({ timeout: 3000 });
    await sseukFrame.locator('.anki-btn[data-rating="good"]').click();

    // Switch back to Checklist and verify Sseuk stat synced (1/20)
    await page.click('.mob-tab[data-view="planner"]');
    const sseukStat = await page.textContent('#stat-sseuk');
    assert(sseukStat !== '0/20', `Expected Sseuk stat synced > 0/20, got ${sseukStat}`);

    assert(errors.length === 0, 'Console/page errors detected:\n' + errors.join('\n'));
    console.log('ALL 5 VIEWPORTS & E2E CHECKS PASSED! Sseuk stat synced:', sseukStat);
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
