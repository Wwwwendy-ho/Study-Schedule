/* Comprehensive 5-Viewport Playwright Verification for Kaila Ink Planner, ADHD Focus, Linear Priority, Mic & Sseuk */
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
      assert(bg === 'rgb(18, 18, 18)', `${vp.name}: Ink background expected rgb(18, 18, 18), got ${bg}`);

      const buddyVisible = await page.locator('#kaila-buddy').isVisible();
      assert(buddyVisible, `${vp.name}: cute #kaila-buddy SVG should be visible`);

      // Step through all 5 tutorial steps & verify zero overflow
      for (let s = 0; s < 5; s++) {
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
        const focus = document.getElementById('focus-card').getBoundingClientRect();
        return {
          hOverflow: doc.scrollWidth > doc.clientWidth,
          headerRight: header.right,
          qaRight: qa.right,
          focusRight: focus.right,
          vw: window.innerWidth
        };
      });
      assert(!layoutCheck.hOverflow, `${vp.name}: horizontal overflow on planner`);
      assert(layoutCheck.headerRight <= layoutCheck.vw + 1, `${vp.name}: header exceeds viewport`);
      assert(layoutCheck.qaRight <= layoutCheck.vw + 1, `${vp.name}: quick-add exceeds viewport`);
      assert(layoutCheck.focusRight <= layoutCheck.vw + 1, `${vp.name}: focus card exceeds viewport`);

      console.log(`PASS viewport ${vp.name} (${vp.width}x${vp.height})`);
      await ctx.close();
    }

    // Functional E2E test on iPhone XS (375x812): Linear Priority, Focus Timer, Mic Voice Parser, Calendar, Photo Upload, Sseuk Korean + Math
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`e2e pageerror: ${e.message}`));

    await page.addInitScript(() => {
      localStorage.setItem('kaila-planner-v1', JSON.stringify({ version: 1, skin: 'ink', tourDone: true, tasks: [] }));
      // Mock Web Speech API for deterministic voice capture test
      window.webkitSpeechRecognition = function () {
        this.lang = 'en-US';
        this.interimResults = true;
        this.maxAlternatives = 1;
        this.start = () => {
          setTimeout(() => {
            if (this.onresult) {
              this.onresult({
                resultIndex: 0,
                results: [
                  Object.assign([{ transcript: 'Urgent math homework due tomorrow, I have to do page 42 problems 1 to 10' }], { isFinal: true })
                ]
              });
            }
            if (this.onend) this.onend();
          }, 40);
        };
        this.stop = () => {};
      };
    });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Add a Low-priority task manually
    await page.fill('#qa-title', 'Read History Chapter 3');
    await page.selectOption('#qa-priority-sel', '4');
    await page.selectOption('#qa-subject', 'History');
    await page.selectOption('#qa-est', '15m');
    await page.click('#qa-submit-btn');
    await page.waitForSelector('.task-card');

    // 2. Use Microphone button to speak an Urgent Math task
    await page.click('#qa-mic-btn');
    await page.waitForFunction(() => {
      const el = document.getElementById('qa-title');
      return el && el.value.length > 0;
    }, { timeout: 3000 });

    const spokenValues = await page.evaluate(() => ({
      title: document.getElementById('qa-title').value,
      notes: document.getElementById('qa-notes').value,
      prio: document.getElementById('qa-priority-sel').value,
      subj: document.getElementById('qa-subject').value
    }));
    assert(spokenValues.prio === '1', `Expected spoken priority 1 (Urgent), got ${spokenValues.prio}`);
    assert(spokenValues.subj === 'Math', `Expected spoken subject Math, got ${spokenValues.subj}`);
    assert(spokenValues.notes.toLowerCase().includes('page 42'), `Expected spoken notes with 'page 42', got ${spokenValues.notes}`);
    await page.click('#qa-submit-btn');

    // Switch to All filter to see both Today + Tomorrow tasks ranked by Linear priority
    await page.click('.filter-tab[data-filter="all"]');
    const firstPrio = await page.locator('.task-card').first().getAttribute('data-prio');
    assert(firstPrio === '1', `Expected P1 Urgent task sorted first, got P${firstPrio}`);

    // Verify Focus card shows Urgent task & 10m timer starts/pauses
    const focusTitle = await page.textContent('#focus-card .focus-title');
    assert(focusTitle && focusTitle.toLowerCase().includes('math'), `Expected Focus card to show Urgent Math task, got ${focusTitle}`);
    await page.click('#focus-timer-btn');
    await page.waitForTimeout(1100);
    const timerTxt = await page.textContent('#focus-timer-btn');
    assert(timerTxt.includes('Pause'), `Expected running timer button 'Pause ...', got ${timerTxt}`);
    await page.click('#focus-timer-btn');

    // Cycle priority on first task (1 -> 2)
    await page.locator('.task-card [data-cycle-prio]').first().click();
    const cycledPrio = await page.locator('.task-card').first().getAttribute('data-prio');
    assert(cycledPrio === '2', `Expected cycled priority 2, got ${cycledPrio}`);

    // 3. Switch to Mobile Calendar tab & verify dot
    await page.click('.mob-tab[data-view="calendar"]');
    const dotCount = await page.locator('.cal-dot').count();
    assert(dotCount >= 1, 'Calendar should show colored dots for tasks');

    // Switch back to Checklist
    await page.click('.mob-tab[data-view="planner"]');

    // 4. Scan Photo upload test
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

    // 5. Open Sseuk tab and test Korean + Math ONLY
    await page.click('.mob-tab[data-view="sseuk"]');
    const sseukFrame = page.frameLocator('#sseuk-frame');
    await sseukFrame.locator('#ob-math-btn').waitFor({ timeout: 5000 });

    await sseukFrame.locator('#ob-math-btn').click();
    await sseukFrame.locator('#stage-pill').waitFor({ timeout: 4000 });
    const stagePillText = await sseukFrame.locator('#stage-pill').textContent();
    assert(stagePillText.includes('Mental Math') || stagePillText.includes('∑'), `Expected Math stage pill, got ${stagePillText}`);

    // Open Study sheet & verify ONLY Korean | Math (no Switch (18))
    await sseukFrame.locator('#stage-pill').click();
    await sseukFrame.locator('[data-pick-lang="math"]').waitFor({ timeout: 3000 });
    const switch18Count = await sseukFrame.locator('#toggle-lang-picker').count();
    assert(switch18Count === 0, 'Other 18 languages picker must be completely removed');

    await sseukFrame.locator('[data-pick-lang="math"]').click();
    await sseukFrame.locator('[data-pick-stage="math-division"]').waitFor({ timeout: 3000 });
    await sseukFrame.locator('[data-pick-stage="math-division"]').click();
    await sseukFrame.locator('.feed-slide .ko-hero').first().waitFor({ timeout: 3000 });
    const divCardText = await sseukFrame.locator('.feed-slide .ko-hero').first().textContent();
    assert(divCardText.includes('14.25'), `Expected 14.25 ÷ 3.8 card, got ${divCardText}`);

    // Tap to reveal answer (3.75) and open Math Walkthrough Notes
    await sseukFrame.locator('.feed-slide .card-stage').first().click();
    await sseukFrame.locator('.feed-slide .reveal-box:not(.hidden)').first().waitFor({ timeout: 3000 });
    const revText = await sseukFrame.locator('.feed-slide .reveal-box').first().textContent();
    assert(revText.includes('3.75'), `Expected revealed answer 3.75, got ${revText}`);

    await sseukFrame.locator('#rail-breakdown').click();
    await sseukFrame.locator('.modal-title').waitFor({ timeout: 3000 });
    const notesTitle = await sseukFrame.locator('.modal-title').textContent();
    assert(notesTitle.includes('Math Walkthrough'), `Expected Math Walkthrough notes, got ${notesTitle}`);
    await sseukFrame.locator('#sheet-close').click();

    // Grade one card in Anki mode so todayCount increments
    await sseukFrame.locator('#tab-anki').click();
    await sseukFrame.locator('#anki-show-btn').waitFor({ timeout: 3000 });
    await sseukFrame.locator('#anki-show-btn').click();
    await sseukFrame.locator('.anki-btn[data-rating="good"]').waitFor({ timeout: 3000 });
    await sseukFrame.locator('.anki-btn[data-rating="good"]').click();

    // Switch back to Checklist and verify Sseuk stat synced (> 0/20)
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
