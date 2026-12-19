// Sseuk (쓱) — Zero-Stutter 60fps HTML5 Canvas 2D Living-Scene Engine
(function (global) {
  'use strict';

  const DYNAMIC_SCENES = [
    'snow-dyn', 'marine-dyn', 'sakura-dyn', 'firefly-dyn', 'rain-dyn', 'cosmos-dyn',
    'autumn-dyn', 'lantern-dyn', 'koi-dyn', 'aurora-dyn', 'clouds-dyn', 'butterfly-dyn',
    'cafe-dyn', 'dandelion-dyn', 'jelly-dyn', 'ember-dyn', 'hanriver-dyn', 'bamboo-dyn'
  ];

  let canvas = null;
  let ctx = null;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let activeScene = null;
  let activeStyle = null;
  let rafId = 0;
  let lastTs = 0;
  let smoothDt = 0;
  let elapsed = 0;
  let pulseEnergy = 0;
  let state = {};
  let resizeTimer = 0;
  let hostActive = (global.innerWidth > 0 && global.innerHeight > 0);
  let scrolling = false;
  let scrollParity = 0;

  // Cache prefers-reduced-motion once via MediaQueryList listener (never poll in tick)
  const motionQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reducedMotion = Boolean(motionQuery && motionQuery.matches);
  if (motionQuery) {
    const onMotionChange = function (e) {
      reducedMotion = Boolean(e.matches);
      if (reducedMotion && rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reducedMotion && activeScene && isDynamic(activeScene) && !rafId) {
        startLoop();
      }
    };
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }

  // Offscreen radial-glow sprite cache (64x64) to eliminate per-frame CanvasGradient creation
  const glowCache = {};
  function getGlowSprite(key, stops) {
    if (glowCache[key]) return glowCache[key];
    const keys = Object.keys(glowCache);
    if (keys.length >= 64) {
      for (let i = 0; i < keys.length; i++) delete glowCache[keys[i]];
    }
    const off = document.createElement('canvas');
    off.width = 64;
    off.height = 64;
    const octx = off.getContext('2d');
    const g = octx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i < stops.length; i++) {
      g.addColorStop(stops[i][0], stops[i][1]);
    }
    octx.fillStyle = g;
    octx.fillRect(0, 0, 64, 64);
    glowCache[key] = off;
    return off;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function isDynamic(themeId) {
    return DYNAMIC_SCENES.indexOf(themeId) !== -1;
  }

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('scene-canvas');
      if (canvas) ctx = canvas.getContext('2d');
    }
    if (!canvas || !ctx) return false;
    const cw = global.innerWidth || 0;
    const ch = global.innerHeight || 0;
    if (!cw || !ch) return false;
    const inIframe = global.parent && global.parent !== global;
    const targetDpr = (inIframe || cw * ch > 600000)
      ? Math.min(global.devicePixelRatio || 1, 1.5)
      : Math.min(global.devicePixelRatio || 1, 2);
    const bw = Math.round(cw * targetDpr);
    const bh = Math.round(ch * targetDpr);
    if (w !== cw || h !== ch || dpr !== targetDpr || canvas.width !== bw || canvas.height !== bh) {
      w = cw;
      h = ch;
      dpr = targetDpr;
      canvas.width = bw;
      canvas.height = bh;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  }

  // ---------------- Scene Initializers ----------------
  function initMarine() {
    const st = activeStyle || {};
    const surfRgb = st.surfTop || '125, 211, 252';
    const rayRgb = st.rayColor || '125, 211, 252';
    const kelpRgb = st.kelpColor || '4, 34, 42';

    const surfGrad = ctx.createLinearGradient(0, 0, 0, h * 0.14);
    surfGrad.addColorStop(0, 'rgba(' + surfRgb + ', 0.22)');
    surfGrad.addColorStop(1, 'rgba(' + surfRgb + ', 0)');

    // Local-space ray gradient translated per ray
    const rayGrad = ctx.createLinearGradient(0, 0, 50, h * 0.82);
    rayGrad.addColorStop(0, 'rgba(' + rayRgb + ', 0.12)');
    rayGrad.addColorStop(1, 'rgba(' + rayRgb + ', 0)');

    const mantaGrad = ctx.createLinearGradient(0, -34, 0, 34);
    mantaGrad.addColorStop(0, 'rgba(14, 116, 144, 0.52)');
    mantaGrad.addColorStop(0.5, 'rgba(30, 58, 138, 0.62)');
    mantaGrad.addColorStop(1, 'rgba(' + surfRgb + ', 0.36)');

    const shellGrad = ctx.createRadialGradient(-2, -3, 2, 0, 0, 20);
    shellGrad.addColorStop(0, 'rgba(52, 211, 153, 0.65)');
    shellGrad.addColorStop(1, 'rgba(6, 95, 70, 0.72)');

    const jellyGradCyan = ctx.createRadialGradient(0, -6, 2, 0, -4, 18);
    jellyGradCyan.addColorStop(0, 'rgba(147, 232, 249, 0.42)');
    jellyGradCyan.addColorStop(1, 'rgba(147, 232, 249, 0.14)');

    const jellyGradPink = ctx.createRadialGradient(0, -6, 2, 0, -4, 18);
    jellyGradPink.addColorStop(0, 'rgba(232, 165, 224, 0.42)');
    jellyGradPink.addColorStop(1, 'rgba(232, 165, 224, 0.14)');

    const rays = [];
    for (let i = 0; i < 6; i++) {
      rays.push({ x: rand(0.06, 0.94), width: rand(34, 82), speed: rand(0.22, 0.48), phase: rand(0, 6.28) });
    }
    const motes = [];
    for (let i = 0; i < 36; i++) {
      motes.push({ x: rand(0, w), y: rand(0, h), r: rand(0.8, 1.8), vx: rand(-6, 6), vy: rand(-8, 4), phase: rand(0, 6.28) });
    }
    const kelp = [];
    const kelpCount = Math.max(7, Math.ceil(w / 58));
    for (let i = 0; i <= kelpCount; i++) {
      kelp.push({
        x: (i / kelpCount) * w + rand(-14, 14),
        h: rand(h * 0.1, h * 0.22),
        w: rand(7, 13),
        phase: rand(0, 6.28),
        shade: i % 2 === 0 ? ('rgba(' + kelpRgb + ', 0.72)') : ('rgba(' + kelpRgb + ', 0.50)')
      });
    }
    const bubbles = [];
    for (let i = 0; i < 24; i++) {
      bubbles.push({ x: rand(0, w), y: rand(0, h), r: rand(2, 5.8), vy: rand(20, 48), wobble: rand(0, 6.28) });
    }
    const jellies = [];
    for (let i = 0; i < 4; i++) {
      const cyan = i % 2 === 0;
      jellies.push({
        x: rand(w * 0.12, w * 0.88),
        y: rand(h * 0.15, h * 0.86),
        scale: rand(0.8, 1.25),
        vy: rand(10, 19),
        phase: rand(0, 6.28),
        grad: cyan ? jellyGradCyan : jellyGradPink,
        stroke: cyan ? 'rgba(147, 232, 249, 0.62)' : 'rgba(232, 165, 224, 0.62)',
        ring: cyan ? 'rgba(147, 232, 249, 0.48)' : 'rgba(232, 165, 224, 0.48)',
        tentacle: cyan ? 'rgba(147, 232, 249, 0.36)' : 'rgba(232, 165, 224, 0.36)'
      });
    }
    const mantas = [];
    for (let i = 0; i < 2; i++) {
      const dir = i === 0 ? 1 : -1;
      mantas.push({
        x: rand(0, w),
        y: rand(h * 0.18, h * 0.62),
        dir: dir,
        vx: dir * rand(24, 36),
        scale: rand(0.88, 1.18),
        phase: rand(0, 6.28)
      });
    }
    const turtle = { x: rand(0, w), y: rand(h * 0.34, h * 0.74), vx: 21, phase: 0 };
    const fish = [];
    const fc = (st.fishColors && st.fishColors.length >= 4) ? st.fishColors : ['#38bdf8', '#fbbf24', '#fb7185', '#2dd4bf'];
    const palette = [
      { body: fc[0], fin: fc[0], stripe: 'rgba(12,74,110,0.42)' },
      { body: fc[1], fin: fc[1], stripe: 'rgba(120,53,15,0.40)' },
      { body: fc[2], fin: fc[2], stripe: 'rgba(136,19,55,0.38)' },
      { body: fc[3], fin: fc[3], stripe: 'rgba(19,78,74,0.40)' }
    ];
    for (let i = 0; i < 18; i++) {
      const dir = i < 10 ? 1 : -1;
      const far = i % 3 === 0;
      fish.push({
        x: rand(0, w),
        y: rand(h * 0.14, h * 0.84),
        dir: dir,
        vx: dir * (far ? rand(24, 40) : rand(42, 68)),
        size: far ? rand(5.5, 8) : rand(9, 13.5),
        phase: rand(0, 6.28),
        alpha: far ? 0.28 : 0.62,
        pal: palette[i % palette.length]
      });
    }
    state = { surfGrad, rayGrad, mantaGrad, shellGrad, rays, motes, kelp, bubbles, jellies, mantas, turtle, fish, waterStyle: st.waterStyle || 'reef' };
  }

  function initSakura() {
    const st = activeStyle || {};
    const tints = (st.petals && st.petals.length) ? st.petals : ['#fbcfe8', '#f9a8d4', '#ffe4e6'];
    const branchColor = st.branchColor || 'rgba(42, 16, 36, 0.72)';
    const windBias = typeof st.windBias === 'number' ? st.windBias : 0;
    const petals = [];
    for (let i = 0; i < 46; i++) {
      petals.push({
        x: rand(-40, w + 40),
        y: rand(-40, h + 40),
        size: rand(6, 13),
        vx: rand(22, 56),
        vy: rand(26, 62),
        rot: rand(0, 6.28),
        vRot: rand(-2.2, 2.2),
        sway: rand(0, 6.28),
        tint: tints[i % tints.length],
        alpha: rand(0.55, 0.92)
      });
    }
    state = { petals, branchColor, windBias, petalShape: st.petalShape || 'cherry', torii: Boolean(st.torii) };
  }

  function initSnow() {
    const st = activeStyle || {};
    const horizon = st.horizon || 'namsan';
    const skyGlowColor = st.skyGlow || 'rgba(147, 197, 253, 0.14)';
    const flakeColor = st.flakeColor || '#f0f9ff';
    const starColor = st.starColor || '#e0f2fe';
    const windBias = typeof st.windBias === 'number' ? st.windBias : 0;
    const mistMode = Boolean(st.mistMode);

    const glowGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
    glowGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    glowGrad.addColorStop(1, skyGlowColor);

    const mistGrad = mistMode ? ctx.createLinearGradient(0, h * 0.58, 0, h * 0.88) : null;
    if (mistGrad) {
      mistGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
      mistGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.08)');
      mistGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    }

    const stars = [];
    for (let i = 0; i < 28; i++) {
      stars.push({ x: rand(0, w), y: rand(0, h * 0.55), r: rand(0.8, 1.8), phase: rand(0, 6.28) });
    }
    const flakes = [];
    const count = mistMode ? 36 : 72;
    for (let i = 0; i < count; i++) {
      const layer = i < count * 0.5 ? 0 : (i < count * 0.83 ? 1 : 2);
      flakes.push({
        layer: layer,
        x: rand(0, w),
        y: rand(0, h),
        r: layer === 0 ? rand(1.2, 2.2) : (layer === 1 ? rand(3.5, 6) : rand(6, 10)),
        vy: (layer === 0 ? rand(22, 36) : (layer === 1 ? rand(38, 58) : rand(55, 85))) * (mistMode ? 0.55 : 1),
        drift: rand(0.6, 1.8),
        phase: rand(0, 6.28),
        rot: rand(0, 6.28),
        alpha: layer === 0 ? rand(0.35, 0.65) : (layer === 1 ? rand(0.65, 0.9) : rand(0.22, 0.38))
      });
    }
    state = { stars, flakes, horizon, glowGrad, mistGrad, flakeColor, starColor, windBias, mistMode };
  }

  function initFirefly() {
    const st = activeStyle || {};
    const tRgb = st.treeShade || '6, 22, 16';
    const g1 = st.glow1Rgb || '163, 230, 53';
    const g2 = st.glow2Rgb || '250, 204, 21';

    const trees = [];
    const count = Math.max(8, Math.ceil(w / 52));
    for (let i = 0; i <= count; i++) {
      trees.push({
        x: (i / count) * w + rand(-18, 18),
        h: rand(h * 0.1, h * 0.24),
        w: rand(36, 68),
        shade: i % 2 === 0 ? ('rgba(' + tRgb + ', 0.85)') : ('rgba(' + tRgb + ', 0.72)')
      });
    }
    const limeGlow = getGlowSprite('firefly-g1-' + g1, [
      [0, 'rgba(' + g1 + ', 1)'],
      [0.35, 'rgba(' + g1 + ', 0.45)'],
      [1, 'rgba(' + g1 + ', 0)']
    ]);
    const goldGlow = getGlowSprite('firefly-g2-' + g2, [
      [0, 'rgba(' + g2 + ', 1)'],
      [0.35, 'rgba(' + g2 + ', 0.45)'],
      [1, 'rgba(' + g2 + ', 0)']
    ]);
    const flies = [];
    for (let i = 0; i < 32; i++) {
      flies.push({
        x: rand(0, w),
        y: rand(h * 0.12, h * 0.92),
        vx: rand(-18, 18),
        vy: rand(-14, 14),
        r: rand(2, 3.8),
        phase: rand(0, 6.28),
        sprite: i % 3 === 0 ? limeGlow : goldGlow
      });
    }
    state = { trees, flies };
  }

  function initRain() {
    const st = activeStyle || {};
    const c1 = st.c1 || '#25f4ee';
    const c2 = st.c2 || '#fe2c55';
    const glowRgb = st.glowRgb || '254, 44, 85';
    const slant = typeof st.slant === 'number' ? st.slant : -85;

    const cityGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    cityGrad.addColorStop(0, 'rgba(' + glowRgb + ', 0)');
    cityGrad.addColorStop(1, 'rgba(' + glowRgb + ', 0.18)');

    const drops = [];
    for (let i = 0; i < 95; i++) {
      drops.push({
        x: rand(-60, w + 60),
        y: rand(0, h),
        len: rand(16, 34),
        vy: rand(420, 680),
        vx: slant,
        alpha: rand(0.18, 0.48),
        cyan: i % 4 === 0
      });
    }
    const ripples = [];
    for (let i = 0; i < 10; i++) {
      ripples.push({
        x: rand(w * 0.08, w * 0.92),
        y: rand(h * 0.76, h * 0.96),
        r: rand(2, 18),
        maxR: rand(18, 34),
        cyan: i % 2 === 0
      });
    }
    state = { cityGrad, drops, ripples, c1, c2, neonStyle: st.neonStyle || 'boulevard' };
  }

  function initCosmos() {
    const stars = [];
    for (let i = 0; i < 85; i++) {
      stars.push({ x: rand(0, w), y: rand(0, h), r: rand(0.7, 2.1), phase: rand(0, 6.28), speed: rand(1.2, 3.2) });
    }
    const meteors = [];
    for (let i = 0; i < 3; i++) {
      meteors.push(spawnMeteor(i * 1.4));
    }
    state = { stars, meteors };
  }

  function spawnMeteor(delay) {
    return {
      x: rand(w * 0.15, w * 1.05),
      y: rand(-40, h * 0.4),
      vx: -rand(340, 520),
      vy: rand(190, 310),
      len: rand(80, 145),
      life: -delay,
      maxLife: rand(0.75, 1.25)
    };
  }

  // ---------------- Scene Renderers ----------------
  function drawMarine(dt) {
    ctx.fillStyle = state.surfGrad;
    ctx.fillRect(0, 0, w, h * 0.14);

    for (const ray of state.rays) {
      const rx = ray.x * w + Math.sin(elapsed * ray.speed + ray.phase) * 26;
      ctx.save();
      ctx.translate(rx, 0);
      ctx.fillStyle = state.rayGrad;
      ctx.beginPath();
      ctx.moveTo(-ray.width * 0.35, 0);
      ctx.lineTo(ray.width * 0.35, 0);
      ctx.lineTo(ray.width * 1.35 + 55, h * 0.82);
      ctx.lineTo(-ray.width * 0.15 + 20, h * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Batched drifting plankton motes
    ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
    ctx.beginPath();
    for (const m of state.motes) {
      m.phase += dt * 1.4;
      m.x += (m.vx + Math.sin(m.phase) * 4) * dt;
      m.y += m.vy * dt;
      if (m.y < 0) m.y = h;
      if (m.y > h) m.y = 0;
      if (m.x < 0) m.x = w;
      if (m.x > w) m.x = 0;
      ctx.moveTo(m.x + m.r, m.y);
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    }
    ctx.fill();

    // Swaying bottom kelp silhouettes (or floating Baikal ice floes when waterStyle === 'ice')
    if (state.waterStyle === 'ice') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 6; i++) {
        const ix = ((i * 0.19 + 0.05) * w) + Math.sin(elapsed * 0.4 + i) * 14;
        const iy = h * 0.06 + (i % 3) * 18;
        ctx.beginPath();
        ctx.moveTo(ix - 28, iy);
        ctx.lineTo(ix + 24, iy - 5);
        ctx.lineTo(ix + 34, iy + 8);
        ctx.lineTo(ix - 18, iy + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      for (const k of state.kelp) {
        const sway = Math.sin(elapsed * 1.15 + k.phase) * 14;
        ctx.fillStyle = k.shade;
        ctx.beginPath();
        ctx.moveTo(k.x - k.w * 0.5, h);
        ctx.quadraticCurveTo(k.x - k.w * 0.35 + sway * 0.5, h - k.h * 0.5, k.x + sway, h - k.h);
        ctx.quadraticCurveTo(k.x + k.w * 0.35 + sway * 0.5, h - k.h * 0.5, k.x + k.w * 0.5, h);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Counter-shaded crescent manta rays
    for (const m of state.mantas) {
      m.x += m.vx * dt;
      m.phase += dt * 2.3;
      if (m.dir > 0 && m.x > w + 100) m.x = -100;
      if (m.dir < 0 && m.x < -100) m.x = w + 100;
      const flap = Math.sin(m.phase) * 15;
      const tipLag = Math.sin(m.phase - 0.7) * 8;
      ctx.save();
      ctx.translate(m.x, m.y + Math.sin(m.phase * 0.6) * 5);
      ctx.scale(m.dir * m.scale, m.scale);
      ctx.fillStyle = state.mantaGrad;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(28, -4);
      ctx.quadraticCurveTo(18, -8, 10, -14);
      ctx.bezierCurveTo(2, -26, -6, -38 + flap, -12, -36 + flap + tipLag);
      ctx.quadraticCurveTo(-18, -16, -24, -3);
      ctx.lineTo(-56, 0);
      ctx.lineTo(-24, 3);
      ctx.quadraticCurveTo(-16, 16, -10, 34 - flap * 0.85 - tipLag * 0.5);
      ctx.bezierCurveTo(-4, 36 - flap * 0.85, 6, 22, 12, 12);
      ctx.quadraticCurveTo(20, 7, 28, 4);
      ctx.quadraticCurveTo(22, 0, 28, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sea turtle
    const t = state.turtle;
    t.x += t.vx * dt;
    t.y += Math.sin(elapsed * 1.05) * 6 * dt;
    t.phase += dt * 2.9;
    if (t.x > w + 75) { t.x = -75; t.y = rand(h * 0.32, h * 0.74); }
    ctx.save();
    ctx.translate(t.x, t.y);
    const strokeAngle = Math.sin(t.phase) * 0.55;
    ctx.fillStyle = 'rgba(20, 140, 110, 0.62)';
    ctx.save();
    ctx.translate(7, -10);
    ctx.rotate(-0.45 + strokeAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -12, -2, -20);
    ctx.quadraticCurveTo(-9, -12, -4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(7, 10);
    ctx.rotate(0.45 - strokeAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, 12, -2, 20);
    ctx.quadraticCurveTo(-9, 12, -4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.beginPath(); ctx.ellipse(-16, -7, 6, 3.2, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-16, 7, 6, 3.2, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(21, 0, 7.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = state.shellGrad;
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 12.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(6, 78, 59, 0.45)';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Moon jellyfish
    for (const j of state.jellies) {
      j.phase += dt * 2.0;
      const pulse = Math.sin(j.phase);
      j.y -= (j.vy + Math.max(0, pulse) * 14) * dt;
      j.x += Math.sin(elapsed * 0.65 + j.phase) * 7 * dt;
      if (j.y < -75) { j.y = h + 65; j.x = rand(w * 0.12, w * 0.88); }

      ctx.save();
      ctx.translate(j.x, j.y);
      ctx.scale(j.scale * (1 + pulse * 0.09), j.scale * (1 - pulse * 0.07));
      ctx.fillStyle = j.grad;
      ctx.strokeStyle = j.stroke;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 16, Math.PI, 0);
      ctx.quadraticCurveTo(0, 5, -16, 0);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = j.ring;
      ctx.beginPath(); ctx.arc(-4, -6, 3, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(4, -6, 3, 0, Math.PI * 2); ctx.stroke();

      ctx.strokeStyle = j.tentacle;
      for (let ti = -1.5; ti <= 1.5; ti += 1) {
        ctx.beginPath();
        ctx.moveTo(ti * 5.5, 2);
        for (let seg = 1; seg <= 5; seg++) {
          ctx.lineTo(ti * 5.5 + Math.sin(j.phase * 1.4 - seg * 0.55 + ti) * 4.2, 2 + seg * 6.5);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Reef fish shoals
    for (const f of state.fish) {
      f.x += f.vx * dt;
      f.phase += dt * 7.2;
      if (f.dir > 0 && f.x > w + 35) f.x = -35;
      if (f.dir < 0 && f.x < -35) f.x = w + 35;
      const wag = Math.sin(f.phase) * 3.2;
      const s = f.size;
      ctx.save();
      ctx.translate(f.x, f.y + Math.sin(f.phase * 0.35) * 3);
      ctx.scale(f.dir, 1);
      ctx.globalAlpha = f.alpha;

      ctx.fillStyle = f.pal.fin;
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.38);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.85, -s * 0.78, -s * 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = f.pal.body;
      ctx.beginPath();
      ctx.moveTo(s, 0);
      ctx.quadraticCurveTo(s * 0.35, -s * 0.52, -s * 0.75, -s * 0.18);
      ctx.lineTo(-s * 0.75, s * 0.18);
      ctx.quadraticCurveTo(s * 0.35, s * 0.52, s, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = f.pal.fin;
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, 0);
      ctx.lineTo(-s * 1.38, -s * 0.48 + wag);
      ctx.lineTo(-s * 1.12, wag * 0.4);
      ctx.lineTo(-s * 1.38, s * 0.48 + wag);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = f.pal.stripe;
      ctx.fillRect(s * 0.05, -s * 0.28, s * 0.16, s * 0.56);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(s * 0.58, -s * 0.08, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // Specular bubbles
    ctx.lineWidth = 1;
    for (const b of state.bubbles) {
      b.y -= b.vy * dt;
      b.wobble += dt * 2.4;
      b.x += Math.sin(b.wobble) * 9 * dt;
      if (b.y < -12) { b.y = h + 12; b.x = rand(0, w); }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.38)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.65, -2.4, -1.3);
      ctx.stroke();
    }
  }

  function drawSakura(dt) {
    if (state.torii) {
      ctx.fillStyle = 'rgba(127, 29, 29, 0.32)';
      const gx = w * 0.14;
      const gy = h * 0.86;
      ctx.fillRect(gx - 22, gy - 38, 4, 42);
      ctx.fillRect(gx + 18, gy - 38, 4, 42);
      ctx.fillRect(gx - 30, gy - 41, 60, 5);
      ctx.fillRect(gx - 24, gy - 30, 48, 3);
    }
    ctx.save();
    ctx.strokeStyle = state.branchColor || 'rgba(42, 16, 36, 0.72)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, h * 0.14);
    ctx.quadraticCurveTo(w * 0.14, h * 0.18, w * 0.28, h * 0.12);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.16);
    ctx.quadraticCurveTo(w * 0.18, h * 0.22, w * 0.25, h * 0.24);
    ctx.stroke();
    ctx.restore();

    const pShape = state.petalShape || 'cherry';
    const gust = Math.sin(elapsed * 0.7) * 28 + 30 + (state.windBias || 0);
    for (const p of state.petals) {
      p.sway += dt * 2.2;
      p.x += (p.vx + gust + Math.sin(p.sway) * 18) * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
      if (p.y > h + 24 || p.x > w + 40) {
        if (Math.random() < 0.5) {
          p.x = rand(-30, w * 0.85);
          p.y = -20;
        } else {
          p.x = -24;
          p.y = rand(0, h * 0.8);
        }
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.65 + Math.sin(p.sway) * 0.25);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      if (pShape === 'tulip') {
        ctx.moveTo(0, p.size * 0.85);
        ctx.bezierCurveTo(p.size * 0.9, p.size * 0.4, p.size * 0.8, -p.size * 0.9, 0, -p.size * 0.95);
        ctx.bezierCurveTo(-p.size * 0.8, -p.size * 0.9, -p.size * 0.9, p.size * 0.4, 0, p.size * 0.85);
      } else if (pShape === 'jacaranda') {
        ctx.moveTo(0, -p.size * 1.1);
        ctx.quadraticCurveTo(p.size * 0.65, -p.size * 0.2, p.size * 0.25, p.size * 0.95);
        ctx.lineTo(-p.size * 0.25, p.size * 0.95);
        ctx.quadraticCurveTo(-p.size * 0.65, -p.size * 0.2, 0, -p.size * 1.1);
      } else if (pShape === 'plum') {
        ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2);
      } else {
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.85, p.size * 0.6, 0, p.size * 0.85);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.6, -p.size * 0.85, -p.size * 0.5, 0, -p.size);
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawSnowHorizon() {
    const hz = state.horizon || 'namsan';
    if (state.glowGrad) {
      ctx.fillStyle = state.glowGrad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }
    if (state.mistGrad) {
      ctx.fillStyle = state.mistGrad;
      ctx.fillRect(0, h * 0.58 + Math.sin(elapsed * 0.35) * 10, w, h * 0.30);
    }
    const base = h;
    ctx.fillStyle = 'rgba(7, 12, 24, 0.62)';
    if (hz === 'namsan') {
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.lineTo(0, base - h * 0.08);
      ctx.quadraticCurveTo(w * 0.25, base - h * 0.14, w * 0.52, base - h * 0.09);
      ctx.quadraticCurveTo(w * 0.78, base - h * 0.05, w, base - h * 0.11);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
      const tx = w * 0.24;
      const ty = base - h * 0.125;
      ctx.fillRect(tx - 2, ty - 34, 4, 36);
      ctx.fillRect(tx - 6, ty - 28, 12, 7);
      ctx.fillRect(tx - 0.9, ty - 50, 1.8, 18);
      ctx.fillStyle = 'rgba(248, 113, 113, ' + (0.4 + 0.5 * Math.abs(Math.sin(elapsed * 2.2))) + ')';
      ctx.beginPath();
      ctx.arc(tx, ty - 51, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (hz === 'sapporo_gables') {
      ctx.beginPath();
      ctx.moveTo(0, base);
      const roofs = [0.06, 0.16, 0.28, 0.72, 0.84, 0.94];
      ctx.lineTo(0, base - 26);
      for (let i = 0; i < roofs.length; i++) {
        const rx = w * roofs[i];
        const rh = (i % 2 === 0) ? 46 : 36;
        ctx.lineTo(rx - 18, base - 22);
        ctx.lineTo(rx, base - rh);
        ctx.lineTo(rx + 18, base - 22);
      }
      ctx.lineTo(w, base - 24);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.52)';
      for (let i = 0; i < roofs.length; i++) {
        ctx.fillRect(w * roofs[i] - 3, base - 22, 6, 7);
      }
    } else if (hz === 'harbin_ice') {
      const spires = [0.10, 0.22, 0.34, 0.68, 0.80, 0.91];
      const shs = [42, 68, 48, 54, 74, 40];
      ctx.fillStyle = 'rgba(14, 116, 144, 0.36)';
      for (let i = 0; i < spires.length; i++) {
        const sx = w * spires[i];
        const sh = shs[i];
        ctx.beginPath();
        ctx.moveTo(sx - 14, base);
        ctx.lineTo(sx, base - sh);
        ctx.lineTo(sx + 14, base);
        ctx.closePath();
        ctx.fill();
      }
    } else if (hz === 'kremlin') {
      ctx.fillRect(0, base - 24, w, 24);
      const domes = [0.14, 0.24, 0.76, 0.86];
      for (let i = 0; i < domes.length; i++) {
        const dx = w * domes[i];
        ctx.fillRect(dx - 7, base - 46, 14, 24);
        ctx.beginPath();
        ctx.arc(dx, base - 50, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(dx - 1, base - 64, 2, 12);
      }
    } else if (hz === 'alpine_peaks' || hz === 'dolomites' || hz === 'himalaya') {
      const mult = hz === 'himalaya' ? 1.35 : (hz === 'dolomites' ? 1.2 : 1.0);
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.lineTo(w * 0.14, base - 52 * mult);
      ctx.lineTo(w * 0.28, base - 26 * mult);
      ctx.lineTo(w * 0.45, base - 64 * mult);
      ctx.lineTo(w * 0.62, base - 30 * mult);
      ctx.lineTo(w * 0.80, base - 58 * mult);
      ctx.lineTo(w, base - 24 * mult);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
    } else if (hz === 'sierra_dusk') {
      // Granada Sierra ridge + Alhambra tower silhouette
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.quadraticCurveTo(w * 0.26, base - h * 0.12, w * 0.54, base - h * 0.06);
      ctx.quadraticCurveTo(w * 0.78, base - h * 0.14, w, base - h * 0.08);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(w * 0.18, base - h * 0.14, 16, h * 0.07);
      ctx.fillRect(w * 0.18 + 3, base - h * 0.16, 10, h * 0.03);
    } else if (hz === 'vermont_barn') {
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.quadraticCurveTo(w * 0.25, base - h * 0.09, w * 0.55, base - h * 0.05);
      ctx.quadraticCurveTo(w * 0.80, base - h * 0.10, w, base - h * 0.06);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
      const bx = w * 0.22;
      ctx.fillRect(bx - 12, base - 34, 24, 22);
      ctx.beginPath(); ctx.moveTo(bx - 15, base - 34); ctx.lineTo(bx, base - 48); ctx.lineTo(bx + 15, base - 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.fillRect(bx - 3, base - 26, 6, 6);
    } else if (hz === 'volcano_mist') {
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.lineTo(w * 0.18, base - h * 0.06);
      ctx.lineTo(w * 0.42, base - h * 0.15);
      ctx.lineTo(w * 0.54, base - h * 0.14);
      ctx.lineTo(w * 0.78, base - h * 0.06);
      ctx.lineTo(w, base - h * 0.08);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
    } else if (hz === 'crescent_pine') {
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.quadraticCurveTo(w * 0.24, base - h * 0.11, w * 0.52, base - h * 0.06);
      ctx.quadraticCurveTo(w * 0.78, base - h * 0.12, w, base - h * 0.07);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.beginPath(); ctx.arc(w * 0.22, h * 0.16, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#141a33';
      ctx.beginPath(); ctx.arc(w * 0.22 + 4, h * 0.16 - 2, 9, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, base);
      ctx.quadraticCurveTo(w * 0.22, base - h * 0.11, w * 0.48, base - h * 0.06);
      ctx.quadraticCurveTo(w * 0.74, base - h * 0.13, w, base - h * 0.07);
      ctx.lineTo(w, base);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawSnow(dt) {
    drawSnowHorizon();

    ctx.fillStyle = state.starColor || '#e0f2fe';
    for (const s of state.stars) {
      s.phase += dt * 2;
      ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const wind = Math.sin(elapsed * 0.45) * 16 + (state.windBias || 0);
    ctx.strokeStyle = state.starColor || '#e0f2fe';
    ctx.fillStyle = state.flakeColor || '#f0f9ff';
    ctx.lineWidth = 1.2;
    for (const f of state.flakes) {
      f.phase += dt * f.drift;
      f.y += f.vy * dt;
      f.x += (wind + Math.sin(f.phase) * 18) * dt;
      f.rot += dt * 0.6;
      if (f.y > h + 16) { f.y = -16; f.x = rand(0, w); }
      if (f.x > w + 16) f.x = -16;
      if (f.x < -16) f.x = w + 16;

      ctx.globalAlpha = f.alpha;
      if (f.layer === 1 && !state.mistMode) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        for (let k = 0; k < 3; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(-f.r, 0);
          ctx.lineTo(f.r, 0);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawFirefly(dt) {
    for (const tr of state.trees) {
      ctx.fillStyle = tr.shade;
      ctx.beginPath();
      ctx.moveTo(tr.x, h - tr.h);
      ctx.lineTo(tr.x - tr.w * 0.5, h);
      ctx.lineTo(tr.x + tr.w * 0.5, h);
      ctx.closePath();
      ctx.fill();
    }

    for (const f of state.flies) {
      f.phase += dt * 2.8;
      f.vx += rand(-18, 18) * dt;
      f.vy += rand(-16, 16) * dt;
      f.vx = Math.max(-28, Math.min(28, f.vx));
      f.vy = Math.max(-24, Math.min(24, f.vy));
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < -10) f.x = w + 10;
      if (f.x > w + 10) f.x = -10;
      if (f.y < h * 0.08) f.vy = Math.abs(f.vy);
      if (f.y > h * 0.94) f.vy = -Math.abs(f.vy);

      const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(f.phase));
      const rad = f.r * (3.5 + glow * 2.5);
      ctx.globalAlpha = glow;
      ctx.drawImage(f.sprite, f.x - rad, f.y - rad, rad * 2, rad * 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawRain(dt) {
    ctx.fillStyle = state.cityGrad;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    const c1 = state.c1 || '#25f4ee';
    const c2 = state.c2 || '#fe2c55';

    // Regional neon backdrop: vertical glowing storefront signs (East Asia) vs warm boulevard lamps (Europe/Global)
    if (state.neonStyle === 'vertical_signs') {
      const signs = [0.09, 0.16, 0.82, 0.90];
      for (let i = 0; i < signs.length; i++) {
        ctx.globalAlpha = 0.14 + 0.05 * Math.sin(elapsed * 2 + i);
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.fillRect(w * signs[i], h * 0.72, 6, 36);
      }
    } else {
      const lamps = [0.12, 0.88];
      for (let i = 0; i < lamps.length; i++) {
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.arc(w * lamps[i], h * 0.82, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    ctx.lineWidth = 1.25;
    for (const d of state.drops) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > h + 20) { d.y = -30; d.x = rand(-40, w + 80); }
      ctx.globalAlpha = d.alpha;
      ctx.strokeStyle = d.cyan ? c1 : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + d.vx * 0.032, d.y + d.len);
      ctx.stroke();
    }

    ctx.lineWidth = 1.1;
    for (const r of state.ripples) {
      r.r += dt * 24;
      if (r.r > r.maxR) {
        r.r = 2;
        r.x = rand(w * 0.08, w * 0.92);
        r.y = rand(h * 0.76, h * 0.96);
      }
      ctx.globalAlpha = (1 - r.r / r.maxR) * 0.42;
      ctx.strokeStyle = r.cyan ? c1 : c2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawCosmos(dt) {
    ctx.fillStyle = '#f1f5f9';
    for (const s of state.stars) {
      s.phase += dt * s.speed;
      ctx.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineCap = 'round';
    for (let i = 0; i < state.meteors.length; i++) {
      const m = state.meteors[i];
      m.life += dt;
      if (m.life < 0) continue;
      if (m.life > m.maxLife) {
        state.meteors[i] = spawnMeteor(rand(0.4, 2.2));
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const fade = Math.sin((m.life / m.maxLife) * Math.PI);
      const norm = Math.hypot(m.vx, m.vy) || 1;
      const ux = m.vx / norm;
      const uy = m.vy / norm;
      const tx = m.x - ux * m.len;
      const ty = m.y - uy * m.len;
      const mx = m.x - ux * (m.len * 0.35);
      const my = m.y - uy * (m.len * 0.35);

      ctx.globalAlpha = 0.45 * fade;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.globalAlpha = 0.92 * fade;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(mx, my);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- Additional & Reworked Living Scenes ----------------
  function initAutumn() {
    const st = activeStyle || {};
    const leafShape = st.leafShape || 'mix';
    const colors = (st.colors && st.colors.length) ? st.colors : ['#f59e0b', '#fbbf24', '#ea580c', '#dc2626', '#d97706'];
    const windBias = typeof st.windBias === 'number' ? st.windBias : 0;
    const leaves = [];
    for (let i = 0; i < 40; i++) {
      const shape = leafShape === 'mix' ? (i % 2 === 0 ? 'ginkgo' : 'maple') : leafShape;
      leaves.push({
        x: rand(-30, w + 30), y: rand(-30, h + 30),
        size: rand(8, 15), vx: rand(18, 48), vy: rand(24, 52),
        rot: rand(0, 6.28), vRot: rand(-2, 2), sway: rand(0, 6.28),
        shape: shape, color: colors[i % colors.length], alpha: rand(0.55, 0.9)
      });
    }
    state = { leaves, windBias };
  }

  function drawAutumn(dt) {
    const gust = Math.sin(elapsed * 0.6) * 24 + 22 + (state.windBias || 0);
    for (const l of state.leaves) {
      l.sway += dt * 2;
      l.x += (l.vx + gust + Math.sin(l.sway) * 16) * dt;
      l.y += l.vy * dt;
      l.rot += l.vRot * dt;
      if (l.y > h + 24 || l.x > w + 35) { l.x = rand(-20, w * 0.8); l.y = -20; }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.globalAlpha = l.alpha;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      if (l.shape === 'ginkgo') {
        // Fan-shaped bilobed ginkgo leaf
        ctx.moveTo(0, l.size * 0.8);
        ctx.lineTo(-l.size * 0.9, -l.size * 0.25);
        ctx.quadraticCurveTo(-l.size * 0.45, -l.size * 0.95, 0, -l.size * 0.55);
        ctx.quadraticCurveTo(l.size * 0.45, -l.size * 0.95, l.size * 0.9, -l.size * 0.25);
      } else if (l.shape === 'maple') {
        // 5-pointed palmate maple leaf (momiji)
        const s = l.size;
        ctx.moveTo(0, s * 0.75);
        ctx.lineTo(-s * 0.2, s * 0.25);
        ctx.lineTo(-s * 0.9, s * 0.35);
        ctx.lineTo(-s * 0.45, -s * 0.05);
        ctx.lineTo(-s * 0.75, -s * 0.55);
        ctx.lineTo(-s * 0.22, -s * 0.35);
        ctx.lineTo(0, -s * 1.0);
        ctx.lineTo(s * 0.22, -s * 0.35);
        ctx.lineTo(s * 0.75, -s * 0.55);
        ctx.lineTo(s * 0.45, -s * 0.05);
        ctx.lineTo(s * 0.9, s * 0.35);
        ctx.lineTo(s * 0.2, s * 0.25);
      } else if (l.shape === 'birch') {
        // Crisp diamond birch leaf
        ctx.moveTo(0, -l.size);
        ctx.lineTo(l.size * 0.65, 0);
        ctx.lineTo(0, l.size * 0.75);
        ctx.lineTo(-l.size * 0.65, 0);
      } else {
        // Broad oval autumn leaf
        ctx.moveTo(0, -l.size);
        ctx.quadraticCurveTo(l.size * 0.85, -l.size * 0.2, 0, l.size * 0.85);
        ctx.quadraticCurveTo(-l.size * 0.85, -l.size * 0.2, 0, -l.size);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Sculpted Sky Lanterns / Cultural Lights / Balloons
  function initLantern() {
    const st = activeStyle || {};
    const haloRgb = st.haloRgb || '253, 224, 71';
    const shape = st.shape || 'kongming';
    const palList = (st.lanternPalette && st.lanternPalette.length)
      ? st.lanternPalette
      : [['#fffbeb', '#fde047', '#fb923c', '#9a3412']];

    const haloSprite = getGlowSprite('lantern-halo-' + haloRgb, [
      [0, 'rgba(' + haloRgb + ', 0.44)'],
      [0.45, 'rgba(' + haloRgb + ', 0.20)'],
      [1, 'rgba(' + haloRgb + ', 0)']
    ]);

    const bodyGrads = palList.map(function (c) {
      const g = ctx.createRadialGradient(0, 9, 2, 0, -2, 23);
      g.addColorStop(0, c[0]);
      g.addColorStop(0.28, c[1]);
      g.addColorStop(0.65, c[2]);
      g.addColorStop(1, c[3]);
      return g;
    });

    const specks = [];
    for (let i = 0; i < 18; i++) {
      specks.push({
        x: rand(w * 0.06, w * 0.94),
        y: rand(0, h * 0.85),
        r: rand(1.1, 2.2),
        vy: rand(4, 9),
        phase: rand(0, 6.28)
      });
    }

    const lanterns = [];
    for (let i = 0; i < 22; i++) {
      const scale = i < 8 ? rand(0.36, 0.58) : (i < 16 ? rand(0.62, 0.90) : rand(0.95, 1.18));
      lanterns.push({
        x: rand(w * 0.06, w * 0.94),
        y: rand(-30, h + 30),
        scale: scale,
        vy: 10 + scale * 15,
        sway: rand(0, 6.28),
        flicker: rand(0, 6.28),
        alpha: Math.min(0.96, 0.48 + scale * 0.45),
        grad: bodyGrads[i % bodyGrads.length]
      });
    }
    lanterns.sort(function (a, b) { return a.scale - b.scale; });
    state = { haloSprite, bodyGrads, specks, lanterns, shape, speckColor: palList[0][2] };
  }

  function drawLantern(dt) {
    // Distant high-sky glowing specks
    ctx.fillStyle = state.speckColor || '#fdba74';
    for (const sp of state.specks) {
      sp.y -= sp.vy * dt;
      sp.phase += dt * 2.4;
      if (sp.y < -12) { sp.y = h + 12; sp.x = rand(w * 0.06, w * 0.94); }
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(sp.phase));
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const l of state.lanterns) {
      l.y -= l.vy * dt;
      l.sway += dt * 1.05;
      l.flicker += dt * 5.8;
      l.x += Math.sin(l.sway) * 8 * dt;
      if (l.y < -65) {
        l.y = h + 55;
        l.x = rand(w * 0.06, w * 0.94);
      }

      const glow = 0.68 + 0.24 * Math.sin(l.flicker);
      const tilt = Math.sin(l.sway * 0.85) * 0.075;

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(tilt);
      ctx.scale(l.scale, l.scale);
      ctx.globalAlpha = l.alpha;

      // Soft warm ambient halo
      ctx.save();
      ctx.globalAlpha = l.alpha * glow;
      ctx.drawImage(state.haloSprite, -38, -34, 76, 76);
      ctx.restore();

      ctx.fillStyle = l.grad;
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.36)';
      ctx.lineWidth = 0.9;

      if (state.shape === 'round') {
        // Round silk lantern (Hoi An / Obon / Yuanxiao) + tassel
        ctx.beginPath();
        ctx.ellipse(0, -1, 13, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-5, -16, 10, 2.5);
        ctx.fillRect(-5, 12.5, 10, 2.5);
        ctx.strokeStyle = 'rgba(253, 186, 116, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, 15);
        ctx.lineTo(0, 21);
        ctx.stroke();
      } else if (state.shape === 'star') {
        // 5-pointed Parol star lantern
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const rad = k % 2 === 0 ? 15 : 6.5;
          const a = (k * Math.PI) / 5 - Math.PI / 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (state.shape === 'fanous') {
        // Ornate faceted Arabic Fanous lantern
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(10, -7);
        ctx.lineTo(7, 13);
        ctx.lineTo(-7, 13);
        ctx.lineTo(-10, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-5, 13, 10, 3);
      } else if (state.shape === 'balloon') {
        // Cappadocia hot-air balloon + gondola basket
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.bezierCurveTo(13, -19, 15, -5, 5, 10);
        ctx.lineTo(-5, 10);
        ctx.bezierCurveTo(-15, -5, -13, -19, 0, -19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 215, 170, 0.5)';
        ctx.beginPath();
        ctx.moveTo(-4, 10); ctx.lineTo(-3, 16);
        ctx.moveTo(4, 10); ctx.lineTo(3, 16);
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-4, 16, 8, 5);
      } else {
        // Sculpted tapered Kongming paper sky lantern
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(9, -18, 14, -12, 13.5, -5);
        ctx.bezierCurveTo(13, 3, 9.5, 10, 7.0, 14);
        ctx.lineTo(-7.0, 14);
        ctx.bezierCurveTo(-9.5, 10, -13, 3, -13.5, -5);
        ctx.bezierCurveTo(-14, -12, -9, -18, 0, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(124, 45, 18, 0.30)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(-6, -10, -7, 2, -4.5, 13.5);
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(6, -10, 7, 2, 4.5, 13.5);
        ctx.moveTo(0, -18);
        ctx.lineTo(0, 13.5);
        ctx.stroke();

        ctx.fillStyle = '#451a03';
        ctx.strokeStyle = 'rgba(253, 186, 116, 0.45)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 14, 7.0, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const fx = Math.sin(l.flicker * 0.7) * 0.6;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(fx, 8.2);
        ctx.quadraticCurveTo(2.4 + fx, 11.4, 0, 13.6);
        ctx.quadraticCurveTo(-2.4 + fx, 11.4, fx, 8.2);
        ctx.fill();
      }

      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function initKoi() {
    const st = activeStyle || {};
    const pads = [];
    for (let i = 0; i < 6; i++) {
      pads.push({ x: rand(w * 0.1, w * 0.9), y: rand(h * 0.12, h * 0.88), r: rand(16, 28), rot: rand(0, 6.28) });
    }
    const koi = [];
    const cols = (st.fishColors && st.fishColors.length) ? st.fishColors : ['#fb923c', '#f8fafc', '#f97316', '#fca5a5'];
    for (let i = 0; i < 7; i++) {
      const ang = rand(0, 6.28);
      const spd = rand(24, 42);
      koi.push({
        x: rand(0, w), y: rand(0, h),
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        size: rand(14, 22), phase: rand(0, 6.28), color: cols[i % cols.length]
      });
    }
    const ripples = [];
    for (let i = 0; i < 5; i++) ripples.push({ x: rand(0, w), y: rand(0, h), r: rand(4, 36), maxR: rand(35, 58) });
    state = { pads, koi, ripples, padColor: st.padColor || '16, 185, 129', rippleColor: st.rippleColor || '#a7f3d0' };
  }

  function drawKoi(dt) {
    ctx.strokeStyle = state.rippleColor || '#a7f3d0';
    ctx.lineWidth = 1;
    for (const r of state.ripples) {
      r.r += dt * 14;
      if (r.r > r.maxR) { r.r = 2; r.x = rand(w * 0.1, w * 0.9); r.y = rand(h * 0.1, h * 0.9); }
      ctx.globalAlpha = (1 - r.r / r.maxR) * 0.25;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 0.72;
    for (const k of state.koi) {
      k.x += k.vx * dt; k.y += k.vy * dt; k.phase += dt * 5.2;
      if (k.x < -40) k.x = w + 40; if (k.x > w + 40) k.x = -40;
      if (k.y < -40) k.y = h + 40; if (k.y > h + 40) k.y = -40;
      const ang = Math.atan2(k.vy, k.vx);
      const wag = Math.sin(k.phase) * 5;
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(ang);
      ctx.fillStyle = k.color;
      ctx.beginPath();
      ctx.moveTo(k.size, 0);
      ctx.quadraticCurveTo(k.size * 0.3, -k.size * 0.38, -k.size * 0.9, wag * 0.35);
      ctx.lineTo(-k.size * 1.45, -k.size * 0.38 + wag);
      ctx.lineTo(-k.size * 1.45, k.size * 0.38 + wag);
      ctx.lineTo(-k.size * 0.9, wag * 0.35);
      ctx.quadraticCurveTo(k.size * 0.3, k.size * 0.38, k.size, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    const pRgb = state.padColor || '16, 185, 129';
    for (const p of state.pads) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(' + pRgb + ', 0.24)';
      ctx.strokeStyle = 'rgba(' + pRgb + ', 0.38)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, p.r, 0.25, Math.PI * 2 - 0.25);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function makeAuroraRaySprite(key, vStops, width) {
    if (glowCache[key]) return glowCache[key];
    const keys = Object.keys(glowCache);
    if (keys.length >= 64) {
      for (let i = 0; i < keys.length; i++) delete glowCache[keys[i]];
    }
    const sw = width || 64;
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = 256;
    const octx = off.getContext('2d');
    const vg = octx.createLinearGradient(0, 0, 0, 256);
    for (let i = 0; i < vStops.length; i++) {
      vg.addColorStop(vStops[i][0], vStops[i][1]);
    }
    octx.fillStyle = vg;
    octx.fillRect(0, 0, sw, 256);

    // Multiply horizontally by a wide Gaussian-like bell curve
    octx.globalCompositeOperation = 'destination-in';
    const hg = octx.createLinearGradient(0, 0, sw, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    hg.addColorStop(0.5, 'rgba(255,255,255,1)');
    hg.addColorStop(0.75, 'rgba(255,255,255,0.55)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = hg;
    octx.fillRect(0, 0, sw, 256);
    octx.globalCompositeOperation = 'source-over';

    glowCache[key] = off;
    return off;
  }

  function initAurora() {
    const horizonY = h * 0.78;

    const skyGlowGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    skyGlowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.04)');
    skyGlowGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)');
    skyGlowGrad.addColorStop(1, 'rgba(6, 78, 59, 0.10)');

    const horizonRimGrad = ctx.createLinearGradient(0, horizonY - 56, 0, horizonY + 6);
    horizonRimGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    horizonRimGrad.addColorStop(1, 'rgba(52, 211, 153, 0.16)');

    const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    lakeGrad.addColorStop(0, '#061a24');
    lakeGrad.addColorStop(0.5, '#04111a');
    lakeGrad.addColorStop(1, '#02080e');

    const lakeAuraGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    lakeAuraGrad.addColorStop(0.0, 'rgba(52, 211, 153, 0.24)');
    lakeAuraGrad.addColorStop(0.45, 'rgba(45, 212, 191, 0.14)');
    lakeAuraGrad.addColorStop(0.80, 'rgba(139, 92, 246, 0.06)');
    lakeAuraGrad.addColorStop(1.0, 'rgba(16, 185, 129, 0)');

    // 3 full-resolution vertical curtain gradients (each fades smoothly to 0 at top & bottom)
    const gradBack = ctx.createLinearGradient(0, 0, 0, horizonY * 0.78);
    gradBack.addColorStop(0.0, 'rgba(192, 132, 252, 0)');
    gradBack.addColorStop(0.24, 'rgba(192, 132, 252, 0.24)');
    gradBack.addColorStop(0.56, 'rgba(45, 212, 191, 0.34)');
    gradBack.addColorStop(0.80, 'rgba(52, 211, 153, 0.44)');
    gradBack.addColorStop(1.0, 'rgba(16, 185, 129, 0)');

    const gradMain = ctx.createLinearGradient(0, horizonY * 0.08, 0, horizonY * 0.92);
    gradMain.addColorStop(0.0, 'rgba(139, 92, 246, 0)');
    gradMain.addColorStop(0.24, 'rgba(139, 92, 246, 0.24)');
    gradMain.addColorStop(0.50, 'rgba(34, 211, 238, 0.44)');
    gradMain.addColorStop(0.74, 'rgba(52, 211, 153, 0.68)');
    gradMain.addColorStop(0.88, 'rgba(167, 243, 208, 0.60)');
    gradMain.addColorStop(1.0, 'rgba(16, 185, 129, 0)');

    const gradFront = ctx.createLinearGradient(0, horizonY * 0.24, 0, horizonY);
    gradFront.addColorStop(0.0, 'rgba(99, 102, 241, 0)');
    gradFront.addColorStop(0.32, 'rgba(99, 102, 241, 0.18)');
    gradFront.addColorStop(0.64, 'rgba(45, 212, 191, 0.44)');
    gradFront.addColorStop(0.86, 'rgba(110, 231, 183, 0.52)');
    gradFront.addColorStop(1.0, 'rgba(16, 185, 129, 0)');

    const veilSprite = makeAuroraRaySprite('aurora-veil-hd', [
      [0.0, 'rgba(168, 85, 247, 0)'],
      [0.28, 'rgba(45, 212, 191, 0.18)'],
      [0.65, 'rgba(52, 211, 153, 0.36)'],
      [0.86, 'rgba(167, 243, 208, 0.42)'],
      [1.0, 'rgba(16, 185, 129, 0)']
    ], 64);

    const stars = [];
    const starCols = ['#f8fafc', '#e0f2fe', '#fef3c7'];
    for (let i = 0; i < 68; i++) {
      stars.push({
        x: rand(0, w),
        y: rand(0, horizonY - 14),
        r: rand(0.6, 1.7),
        phase: rand(0, 6.28),
        speed: rand(1.1, 2.8),
        color: starCols[i % starCols.length]
      });
    }

    const meteor = {
      x: rand(w * 0.2, w * 0.9),
      y: rand(h * 0.04, h * 0.22),
      vx: -rand(260, 380),
      vy: rand(120, 190),
      len: rand(55, 95),
      life: -rand(1.5, 4.0),
      maxLife: 0.9
    };

    const curtains = [
      { baseY: horizonY * 0.44, height: horizonY * 0.44, speed: 0.18, freq1: 4.2, freq2: 7.5, freq3: 3.1, amp1: horizonY * 0.08, amp2: horizonY * 0.04, phase: 0.5, grad: gradBack, hemRgb: '192, 132, 252' },
      { baseY: horizonY * 0.58, height: horizonY * 0.48, speed: 0.24, freq1: 5.0, freq2: 8.8, freq3: 3.8, amp1: horizonY * 0.09, amp2: horizonY * 0.045, phase: 2.1, grad: gradMain, hemRgb: '167, 243, 208' },
      { baseY: horizonY * 0.72, height: horizonY * 0.38, speed: 0.15, freq1: 3.8, freq2: 6.4, freq3: 2.6, amp1: horizonY * 0.06, amp2: horizonY * 0.03, phase: 4.0, grad: gradFront, hemRgb: '110, 231, 183' }
    ];

    const farPeaks = [
      { x: 0, y: horizonY - 18 },
      { x: w * 0.14, y: horizonY - 62 },
      { x: w * 0.28, y: horizonY - 34 },
      { x: w * 0.46, y: horizonY - 72 },
      { x: w * 0.64, y: horizonY - 28 },
      { x: w * 0.82, y: horizonY - 66 },
      { x: w, y: horizonY - 22 }
    ];
    const nearPeaks = [
      { x: 0, y: horizonY - 12 },
      { x: w * 0.10, y: horizonY - 42 },
      { x: w * 0.24, y: horizonY - 18 },
      { x: w * 0.38, y: horizonY - 46 },
      { x: w * 0.55, y: horizonY - 16 },
      { x: w * 0.72, y: horizonY - 52 },
      { x: w * 0.88, y: horizonY - 26 },
      { x: w, y: horizonY - 38 }
    ];

    const pines = [];
    for (let i = 0; i < 16; i++) {
      const leftSide = i < 8;
      pines.push({
        x: leftSide ? rand(4, w * 0.26) : rand(w * 0.74, w - 4),
        h: rand(14, 28),
        w: rand(7, 12)
      });
    }

    const lakeRipples = [];
    for (let i = 0; i < 22; i++) {
      const depth = rand(0.06, 0.94);
      lakeRipples.push({
        x: rand(0, w),
        y: horizonY + depth * (h - horizonY),
        w: 18 + depth * 52,
        vx: (6 + depth * 12) * (i % 2 === 0 ? 1 : -0.8),
        alpha: 0.06 + depth * 0.09,
        phase: rand(0, 6.28)
      });
    }

    state = {
      horizonY, skyGlowGrad, horizonRimGrad, lakeGrad, lakeAuraGrad, veilSprite,
      stars, meteor, curtains, farPeaks, nearPeaks, pines, lakeRipples
    };
  }

  function traceSmoothCurve(xs, ys, startIdx, endIdx, moveStart) {
    const dir = startIdx <= endIdx ? 1 : -1;
    if (moveStart) ctx.moveTo(xs[startIdx], ys[startIdx]);
    else ctx.lineTo(xs[startIdx], ys[startIdx]);
    for (let i = startIdx; i !== endIdx; i += dir) {
      const next = i + dir;
      const mx = (xs[i] + xs[next]) * 0.5;
      const my = (ys[i] + ys[next]) * 0.5;
      ctx.quadraticCurveTo(xs[i], ys[i], mx, my);
    }
    ctx.lineTo(xs[endIdx], ys[endIdx]);
  }

  function drawAurora(dt) {
    const hy = state.horizonY;

    // 1. Deep Arctic Sky Wash & Crisp Full-Res Starfield
    ctx.fillStyle = state.skyGlowGrad;
    ctx.fillRect(0, 0, w, h * 0.72);

    for (const s of state.stars) {
      s.phase += dt * s.speed;
      ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(s.phase));
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Occasional upper-sky shooting star
    const mt = state.meteor;
    mt.life += dt;
    if (mt.life > mt.maxLife) {
      mt.x = rand(w * 0.25, w * 0.95);
      mt.y = rand(h * 0.04, h * 0.20);
      mt.life = -rand(3.5, 7.0);
    } else if (mt.life > 0) {
      mt.x += mt.vx * dt;
      mt.y += mt.vy * dt;
      const fade = Math.sin((mt.life / mt.maxLife) * Math.PI);
      const norm = Math.hypot(mt.vx, mt.vy) || 1;
      ctx.globalAlpha = 0.75 * fade;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mt.x, mt.y);
      ctx.lineTo(mt.x - (mt.vx / norm) * mt.len, mt.y - (mt.vy / norm) * mt.len);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 2. Native Full-Resolution Silky Bezier Aurora Curtains + Soft Optical Bloom Hem
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const steps = 25;
    for (let c = 0; c < state.curtains.length; c++) {
      const ct = state.curtains[c];
      const xs = [];
      const topYs = [];
      const botYs = [];
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const px = (-0.04 + u * 1.08) * w;
        const yb = ct.baseY +
          Math.sin(u * ct.freq1 + elapsed * ct.speed + ct.phase) * ct.amp1 +
          Math.cos(u * ct.freq2 - elapsed * ct.speed * 0.6 + ct.phase) * ct.amp2;
        const hMod = ct.height * (0.65 + 0.35 * Math.sin(u * ct.freq3 + elapsed * ct.speed * 0.8 + ct.phase));
        xs.push(px);
        botYs.push(yb);
        topYs.push(yb - hMod);
      }

      ctx.fillStyle = ct.grad;
      ctx.beginPath();
      traceSmoothCurve(xs, topYs, 0, steps - 1, true);
      traceSmoothCurve(xs, botYs, steps - 1, 0, false);
      ctx.closePath();
      ctx.fill();

      // 3 concentric translucent bloom strokes along the lower hem (pixel-free optical glow)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const hemWidths = [16, 7, 2.2];
      const hemAlphas = [0.08, 0.16, 0.30];
      for (let hb = 0; hb < 3; hb++) {
        ctx.strokeStyle = 'rgba(' + ct.hemRgb + ', ' + hemAlphas[hb] + ')';
        ctx.lineWidth = hemWidths[hb];
        ctx.beginPath();
        traceSmoothCurve(xs, botYs, 0, steps - 1, true);
        ctx.stroke();
      }
    }

    // 10 wide, unrotated high-res vertical shimmer veils gliding slowly along the main curtain
    const mainCt = state.curtains[1];
    const veilW = Math.max(68, w * 0.22);
    for (let v = 0; v < 10; v++) {
      const u = ((v / 10) + elapsed * 0.016) % 1;
      const vx = (-0.06 + u * 1.12) * w;
      const vy = mainCt.baseY + Math.sin(u * mainCt.freq1 + elapsed * mainCt.speed + mainCt.phase) * mainCt.amp1;
      const vh = mainCt.height * 0.92;
      ctx.globalAlpha = 0.16 + 0.10 * Math.sin(elapsed * 0.55 + v * 1.3);
      ctx.drawImage(state.veilSprite, vx - veilW * 0.5, vy - vh, veilW, vh);
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    // 3. Arctic Fjord Mountain Range & Shoreline Pines
    ctx.fillStyle = state.horizonRimGrad;
    ctx.fillRect(0, hy - 56, w, 62);

    ctx.fillStyle = '#081520';
    ctx.beginPath();
    ctx.moveTo(0, hy);
    for (let i = 0; i < state.farPeaks.length; i++) ctx.lineTo(state.farPeaks[i].x, state.farPeaks[i].y);
    ctx.lineTo(w, hy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#040a12';
    ctx.beginPath();
    ctx.moveTo(0, hy);
    for (let i = 0; i < state.nearPeaks.length; i++) ctx.lineTo(state.nearPeaks[i].x, state.nearPeaks[i].y);
    ctx.lineTo(w, hy);
    ctx.closePath();
    ctx.fill();

    // Subtle snow-ridge rim highlight
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.18)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < state.nearPeaks.length; i++) {
      if (i === 0) ctx.moveTo(state.nearPeaks[i].x, state.nearPeaks[i].y);
      else ctx.lineTo(state.nearPeaks[i].x, state.nearPeaks[i].y);
    }
    ctx.stroke();

    // Dark spruce/pine trees along far left & right banks
    ctx.fillStyle = '#03080e';
    for (const pn of state.pines) {
      ctx.beginPath();
      ctx.moveTo(pn.x, hy - pn.h);
      ctx.lineTo(pn.x - pn.w * 0.5, hy);
      ctx.lineTo(pn.x + pn.w * 0.5, hy);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Glassy Fjord Lake with Native Full-Res Smooth Aurora Reflection
    ctx.fillStyle = state.lakeGrad;
    ctx.fillRect(0, hy, w, h - hy);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, hy, w, h - hy);
    ctx.clip();

    // Inverted dark mountain reflection
    ctx.save();
    ctx.translate(0, hy * 2);
    ctx.scale(1, -0.42);
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#02060b';
    ctx.beginPath();
    ctx.moveTo(0, hy);
    for (let i = 0; i < state.nearPeaks.length; i++) ctx.lineTo(state.nearPeaks[i].x, state.nearPeaks[i].y);
    ctx.lineTo(w, hy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Smooth full-resolution lake aurora wash + undulating Bezier reflection ribbons
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = state.lakeAuraGrad;
    ctx.fillRect(0, hy, w, h - hy);

    const lakeH = h - hy;
    for (let rb = 0; rb < 2; rb++) {
      const rxs = [];
      const rTop = [];
      const rBot = [];
      const yMid = hy + lakeH * (rb === 0 ? 0.32 : 0.60);
      const bandH = lakeH * (rb === 0 ? 0.34 : 0.28);
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const px = (-0.04 + u * 1.08) * w;
        const und = Math.sin(u * 4.5 + elapsed * 0.25 + rb * 2.1) * (lakeH * 0.08);
        rxs.push(px);
        rTop.push(yMid - bandH * 0.5 + und);
        rBot.push(yMid + bandH * 0.5 + und);
      }
      ctx.fillStyle = rb === 0 ? 'rgba(52, 211, 153, 0.20)' : 'rgba(139, 92, 246, 0.14)';
      ctx.beginPath();
      traceSmoothCurve(rxs, rTop, 0, steps - 1, true);
      traceSmoothCurve(rxs, rBot, steps - 1, 0, false);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';

    // Subtle fjord water ripple glints
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.32)';
    ctx.lineWidth = 1;
    for (const rp of state.lakeRipples) {
      rp.x += rp.vx * dt;
      rp.phase += dt * 1.4;
      if (rp.x > w + rp.w) rp.x = -rp.w;
      if (rp.x < -rp.w) rp.x = w + rp.w;
      ctx.globalAlpha = rp.alpha * (0.7 + 0.3 * Math.sin(rp.phase));
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(rp.x + rp.w, rp.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function initClouds() {
    const clouds = [];
    for (let i = 0; i < 8; i++) {
      clouds.push({ x: rand(-80, w + 80), y: rand(h * 0.1, h * 0.75), scale: rand(0.7, 1.45), vx: rand(10, 22), alpha: rand(0.45, 0.78) });
    }
    state = { clouds };
  }

  function drawClouds(dt) {
    ctx.fillStyle = '#ffffff';
    for (const c of state.clouds) {
      c.x += c.vx * dt;
      if (c.x > w + 120) c.x = -120;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.globalAlpha = c.alpha;
      ctx.beginPath();
      ctx.arc(-26, 6, 18, 0, Math.PI * 2);
      ctx.arc(0, -4, 24, 0, Math.PI * 2);
      ctx.arc(28, 6, 18, 0, Math.PI * 2);
      ctx.arc(0, 10, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function initButterfly() {
    const st = activeStyle || {};
    const flies = [];
    const cols = (st.wingColors && st.wingColors.length) ? st.wingColors : ['#f472b6', '#fbbf24', '#38bdf8', '#c084fc'];
    for (let i = 0; i < 12; i++) {
      flies.push({
        x: rand(0, w), y: rand(h * 0.15, h * 0.85),
        vx: rand(-22, 22), vy: rand(-16, 16),
        flap: rand(0, 6.28), color: cols[i % cols.length], scale: rand(0.7, 1.15)
      });
    }
    state = { flies };
  }

  function drawButterfly(dt) {
    for (const f of state.flies) {
      f.flap += dt * 11;
      f.vx += rand(-20, 20) * dt; f.vy += rand(-18, 18) * dt;
      f.vx = Math.max(-36, Math.min(36, f.vx));
      f.vy = Math.max(-28, Math.min(28, f.vy));
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.x < -20) f.x = w + 20; if (f.x > w + 20) f.x = -20;
      if (f.y < h * 0.1) f.vy = Math.abs(f.vy); if (f.y > h * 0.9) f.vy = -Math.abs(f.vy);
      const wing = Math.abs(Math.sin(f.flap));
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(Math.atan2(f.vy, f.vx) + Math.PI / 2);
      ctx.scale(f.scale, f.scale);
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.ellipse(-7 * wing, -3, 7 * wing + 1.5, 5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7 * wing, -3, 7 * wing + 1.5, 5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-5 * wing, 5, 5 * wing + 1, 4, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5 * wing, 5, 5 * wing + 1, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Reworked Scene 3: Warm-vs-Cool Rainy Cafe Window at Twilight
  function initCafe() {
    const st = activeStyle || {};
    const warmRgb = st.warmBokehRgb || '251, 191, 36';
    const accRgb = st.accentBokehRgb || '251, 113, 133';
    const coolRgb = st.coolBokehRgb || '125, 211, 252';
    const frameColor = st.frameColor || '#24160e';
    const cupColor = st.cupColor || '#d6c7b2';

    const warmBokeh = getGlowSprite('cafe-warm-' + warmRgb, [
      [0, 'rgba(' + warmRgb + ', 0.85)'],
      [0.55, 'rgba(' + warmRgb + ', 0.36)'],
      [1, 'rgba(' + warmRgb + ', 0)']
    ]);
    const tailBokeh = getGlowSprite('cafe-acc-' + accRgb, [
      [0, 'rgba(' + accRgb + ', 0.82)'],
      [0.55, 'rgba(' + accRgb + ', 0.30)'],
      [1, 'rgba(' + accRgb + ', 0)']
    ]);
    const coolBokeh = getGlowSprite('cafe-cool-' + coolRgb, [
      [0, 'rgba(' + coolRgb + ', 0.72)'],
      [0.55, 'rgba(' + coolRgb + ', 0.28)'],
      [1, 'rgba(' + coolRgb + ', 0)']
    ]);
    const lampHalo = getGlowSprite('cafe-lamp-halo', [
      [0, 'rgba(254, 240, 138, 0.80)'],
      [0.4, 'rgba(251, 191, 36, 0.32)'],
      [1, 'rgba(251, 191, 36, 0)']
    ]);
    const fairyHalo = getGlowSprite('cafe-fairy-halo', [
      [0, 'rgba(254, 243, 199, 0.88)'],
      [0.45, 'rgba(251, 191, 36, 0.34)'],
      [1, 'rgba(251, 191, 36, 0)']
    ]);
    const candleHalo = getGlowSprite('cafe-candle-halo', [
      [0, 'rgba(253, 224, 71, 0.78)'],
      [0.45, 'rgba(249, 115, 22, 0.28)'],
      [1, 'rgba(249, 115, 22, 0)']
    ]);

    const sillY = h * 0.865;
    const streetGrad = ctx.createLinearGradient(0, h * 0.66, 0, sillY);
    streetGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    streetGrad.addColorStop(1, 'rgba(10, 14, 24, 0.68)');

    const lampConeGrad = ctx.createLinearGradient(0, 0, 0, h * 0.34);
    lampConeGrad.addColorStop(0, 'rgba(253, 224, 71, 0.14)');
    lampConeGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.05)');
    lampConeGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');

    const sillGrad = ctx.createLinearGradient(0, sillY, 0, h);
    sillGrad.addColorStop(0, '#3d261a');
    sillGrad.addColorStop(0.18, '#2b1a11');
    sillGrad.addColorStop(1, '#140c08');

    // Across-the-street twilight buildings & warm glowing windows
    const buildings = [];
    let bx = 0;
    let bIdx = 0;
    while (bx < w) {
      const bw = Math.max(46, Math.min(92, w * rand(0.14, 0.23)));
      const bh = h * rand(0.16, 0.34);
      const topY = sillY - bh;
      const wins = [];
      const cols = Math.max(2, Math.floor(bw / 22));
      const rows = Math.max(2, Math.floor(bh / 34));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c + bIdx) % 3 === 0 || (r === rows - 1 && c % 2 === 0)) {
            wins.push({
              x: bx + 10 + c * ((bw - 18) / cols),
              y: topY + 14 + r * 26,
              w: r === rows - 1 ? 12 : 8,
              h: r === rows - 1 ? 16 : 11,
              warm: (c + bIdx) % 4 !== 0
            });
          }
        }
      }
      buildings.push({ x: bx, w: bw, topY: topY, h: bh, wins: wins });
      bx += bw + 4;
      bIdx += 1;
    }

    const bokeh = [];
    for (let i = 0; i < 16; i++) {
      const pick = i % 5;
      bokeh.push({
        x: rand(w * 0.06, w * 0.94),
        y: rand(h * 0.22, sillY - 24),
        r: rand(18, 40),
        phase: rand(0, 6.28),
        sprite: pick === 0 ? tailBokeh : (pick === 1 ? coolBokeh : warmBokeh)
      });
    }

    const extRain = [];
    for (let i = 0; i < 55; i++) {
      extRain.push({
        x: rand(-20, w + 40),
        y: rand(0, sillY),
        len: rand(14, 28),
        vy: rand(280, 430),
        vx: -54,
        alpha: rand(0.10, 0.22)
      });
    }

    const beads = [];
    for (let i = 0; i < 45; i++) {
      beads.push({
        x: rand(16, w - 16),
        y: rand(h * 0.16, sillY - 8),
        r: rand(1.1, 2.3)
      });
    }

    const rivulets = [];
    for (let i = 0; i < 16; i++) {
      rivulets.push({
        x: rand(20, w - 20),
        y: rand(h * 0.16, sillY - 12),
        r: rand(2.3, 3.8),
        vy: rand(18, 46),
        pause: rand(0, 1.5),
        wobble: rand(0, 6.28),
        trail: rand(26, 58)
      });
    }

    const steam = [];
    for (let i = 0; i < 3; i++) {
      steam.push({ phase: i * 2.1, offset: i * 0.33 });
    }

    state = {
      warmBokeh, tailBokeh, coolBokeh, lampHalo, fairyHalo, candleHalo,
      streetGrad, lampConeGrad, sillGrad,
      buildings, bokeh, extRain, beads, rivulets, steam,
      frameColor, cupColor, cafeStyle: st.cafeStyle || 'hongdae'
    };
  }

  function drawCafe(dt) {
    const frameW = Math.max(10, Math.min(20, w * 0.032));
    const transomY = h * 0.155;
    const sillY = h * 0.865;

    // -------- LAYER 1 & 2: Outside Street + Glass Raindrops (clipped to window pane) --------
    ctx.save();
    ctx.beginPath();
    ctx.rect(frameW, 0, Math.max(10, w - frameW * 2), sillY);
    ctx.clip();

    // 1a. Distant across-the-street twilight buildings & warm glowing windows
    ctx.fillStyle = 'rgba(11, 16, 28, 0.72)';
    for (const b of state.buildings) {
      ctx.fillRect(b.x, b.topY, b.w, b.h);
    }
    for (const b of state.buildings) {
      for (const wn of b.wins) {
        ctx.fillStyle = wn.warm ? 'rgba(251, 191, 36, 0.24)' : 'rgba(253, 186, 116, 0.17)';
        ctx.fillRect(wn.x, wn.y, wn.w, wn.h);
        // Subtle wet-pavement reflection below storefront windows
        ctx.fillStyle = wn.warm ? 'rgba(251, 191, 36, 0.07)' : 'rgba(253, 186, 116, 0.05)';
        ctx.fillRect(wn.x + 1, sillY - 22, wn.w - 2, 22);
      }
    }

    ctx.fillStyle = state.streetGrad;
    ctx.fillRect(frameW, h * 0.66, w - frameW * 2, sillY - h * 0.66);

    // 1b. Multi-colored exterior bokeh orbs
    for (const b of state.bokeh) {
      b.phase += dt * 0.85;
      ctx.globalAlpha = 0.16 + 0.09 * Math.sin(b.phase);
      ctx.drawImage(b.sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }

    // 1c. Exterior slanted rain streaks
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.05;
    for (const r of state.extRain) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.y > sillY + 10) { r.y = -20; r.x = rand(-20, w + 50); }
      ctx.globalAlpha = r.alpha;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + r.vx * 0.05, r.y + r.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 2a. Static glass condensation beads
    ctx.fillStyle = 'rgba(226, 232, 240, 0.20)';
    ctx.beginPath();
    for (const b of state.beads) {
      ctx.moveTo(b.x + b.r, b.y);
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    for (const b of state.beads) {
      const gx = b.x - b.r * 0.32;
      const gy = b.y - b.r * 0.32;
      ctx.moveTo(gx + b.r * 0.28, gy);
      ctx.arc(gx, gy, b.r * 0.28, 0, Math.PI * 2);
    }
    ctx.fill();

    // 2b. Glossy meandering glass raindrops + wet trails
    for (const d of state.rivulets) {
      if (d.pause > 0) {
        d.pause -= dt;
      } else {
        d.y += d.vy * dt;
        d.wobble += dt * 3.2;
        d.x += Math.sin(d.wobble) * 5 * dt;
        if (d.y > sillY - 4) {
          d.y = transomY + 4;
          d.x = rand(frameW + 10, w - frameW - 10);
          d.pause = rand(0.2, 1.4);
        }
      }
      const trailTop = Math.max(transomY, d.y - d.trail);
      const midX = d.x - Math.sin(d.wobble) * 3.2;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
      ctx.lineWidth = d.r * 0.62;
      ctx.beginPath();
      ctx.moveTo(d.x, trailTop);
      ctx.quadraticCurveTo(midX, (trailTop + d.y) * 0.5, d.x, d.y);
      ctx.stroke();

      // Pinned micro-beads along trail
      ctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
      ctx.beginPath();
      ctx.arc(midX, trailTop + (d.y - trailTop) * 0.38, d.r * 0.34, 0, Math.PI * 2);
      ctx.arc(d.x - Math.sin(d.wobble) * 1.4, trailTop + (d.y - trailTop) * 0.72, d.r * 0.30, 0, Math.PI * 2);
      ctx.fill();

      // Drop lower rim shadow + translucent lens + specular highlight
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.arc(d.x, d.y + 0.7, d.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(226, 232, 240, 0.38)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.beginPath();
      ctx.arc(d.x - d.r * 0.32, d.y - d.r * 0.32, d.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // End glass clip

    // -------- LAYER 3: Warm Cozy Cafe Interior Framing (unclipped) --------
    // 3a. Culturally tailored window mullions (European arch, Moorish arch, Teahouse lattice, or Walnut transom)
    ctx.fillStyle = state.frameColor || '#24160e';
    ctx.fillRect(0, 0, frameW, sillY);
    ctx.fillRect(w - frameW, 0, frameW, sillY);
    ctx.fillRect(0, transomY - 3, w, 6);
    if (state.cafeStyle === 'parisian' || state.cafeStyle === 'kissaten') {
      ctx.strokeStyle = state.frameColor || '#24160e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w * 0.5, transomY + 12, (w - frameW * 2) * 0.48, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(w * 0.5 - 2, 0, 4, transomY);
    } else if (state.cafeStyle === 'qahwa') {
      ctx.strokeStyle = state.frameColor || '#24160e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(frameW, transomY + 4);
      ctx.quadraticCurveTo(w * 0.5, -18, w - frameW, transomY + 4);
      ctx.stroke();
    } else if (state.cafeStyle === 'teahouse') {
      ctx.fillRect(w * 0.34 - 2, 0, 4, transomY);
      ctx.fillRect(w * 0.66 - 2, 0, 4, transomY);
      ctx.fillRect(frameW, transomY * 0.5, w - frameW * 2, 3);
    } else {
      ctx.fillRect(w * 0.34 - 2, 0, 4, transomY);
      ctx.fillRect(w * 0.66 - 2, 0, 4, transomY);
    }

    // Subtle warm bevels on wood frame
    ctx.fillStyle = 'rgba(217, 159, 68, 0.18)';
    ctx.fillRect(frameW - 1.5, 0, 1.5, sillY);
    ctx.fillRect(w - frameW, 0, 1.5, sillY);
    ctx.fillRect(0, transomY + 2, w, 1.2);

    // Walnut wood counter/sill at bottom
    ctx.fillStyle = state.sillGrad;
    ctx.fillRect(0, sillY, w, h - sillY);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.fillRect(0, sillY, w, 2);

    // 3b. Draped warm fairy string lights along upper transom
    const spanW = w - frameW * 2;
    const midX = w * 0.5;
    ctx.strokeStyle = 'rgba(46, 30, 20, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(frameW, transomY + 2);
    ctx.quadraticCurveTo((frameW + midX) * 0.5, transomY + 24, midX, transomY + 3);
    ctx.quadraticCurveTo((midX + w - frameW) * 0.5, transomY + 24, w - frameW, transomY + 2);
    ctx.stroke();

    for (let i = 1; i <= 9; i++) {
      const u = i / 10;
      const fx = frameW + u * spanW;
      const localU = (u < 0.5) ? (u * 2) : ((u - 0.5) * 2);
      const fy = transomY + 2 + Math.sin(localU * Math.PI) * 18;
      const tw = 0.72 + 0.28 * Math.sin(elapsed * 2.4 + i * 1.1);
      ctx.globalAlpha = 0.55 * tw;
      ctx.drawImage(state.fairyHalo, fx - 12, fy - 12, 24, 24);
      ctx.globalAlpha = 0.92 * tw;
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3c. Two hanging brass cafe pendant lamps (left & right corners)
    const lampXs = [w * 0.15, w * 0.85];
    const lampY = h < 460 ? h * 0.11 : h * 0.125;
    for (let i = 0; i < lampXs.length; i++) {
      const lx = lampXs[i];
      const sway = 0.92 + 0.08 * Math.sin(elapsed * 1.9 + i);

      // Soft downward golden light cone
      ctx.save();
      ctx.translate(lx, lampY + 4);
      ctx.globalAlpha = sway;
      ctx.fillStyle = state.lampConeGrad;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(66, h * 0.34);
      ctx.lineTo(-66, h * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.globalAlpha = 0.62 * sway;
      ctx.drawImage(state.lampHalo, lx - 52, lampY - 26, 104, 104);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(38, 28, 20, 0.92)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, lampY - 10);
      ctx.stroke();

      // Flared dark-brass dome shade + warm inner lip
      ctx.fillStyle = '#2a1c13';
      ctx.strokeStyle = 'rgba(217, 159, 68, 0.58)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx - 4, lampY - 11);
      ctx.lineTo(lx + 4, lampY - 11);
      ctx.quadraticCurveTo(lx + 18, lampY - 4, lx + 19, lampY + 4);
      ctx.lineTo(lx - 19, lampY + 4);
      ctx.quadraticCurveTo(lx - 18, lampY - 4, lx - 4, lampY - 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lx, lampY + 5, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3d. Cozy tabletop vignette resting ON the wooden sill (skip only on ultra-short landscape)
    if (h >= 460) {
      // Left: Cream ceramic coffee cup on saucer + rising steam
      const mx = Math.max(52, w * 0.17);
      const my = sillY;
      ctx.save();

      // Saucer
      ctx.fillStyle = '#8b735b';
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(mx, my + 0.5, 19, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cup body (tailored per cafeStyle: pinched Turkish cay glass, handleless matcha cup, or mug)
      if (state.cafeStyle === 'qahwa') {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(mx - 8, my - 21);
        ctx.quadraticCurveTo(mx - 4, my - 10, mx - 9, my - 1);
        ctx.lineTo(mx + 9, my - 1);
        ctx.quadraticCurveTo(mx + 4, my - 10, mx + 8, my - 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = state.cupColor || '#d6c7b2';
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(mx - 12, my - 20, 24, 19, [2, 2, 7, 7]);
        ctx.fill();
        ctx.stroke();

        // Warm coffee/tea rim peek + optional handle
        ctx.fillStyle = state.cafeStyle === 'kissaten' ? '#15803d' : '#451a03';
        ctx.beginPath();
        ctx.ellipse(mx, my - 19, 10, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        if (state.cafeStyle !== 'kissaten') {
          ctx.strokeStyle = state.cupColor || '#d6c7b2';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(mx + 12, my - 11, 5.2, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
        }
      }

      // Rising translucent steam wisps
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      for (const s of state.steam) {
        const t = (elapsed * 0.38 + s.offset) % 1;
        const sx = mx + (s.offset - 0.33) * 14 + Math.sin(t * 5 + s.phase) * 4;
        const sy = my - 24 - t * 36;
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.34;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 10);
        ctx.quadraticCurveTo(sx + Math.cos(t * 6 + s.phase) * 5, sy + 5, sx, sy);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // Beside cup: Warm glowing votive candle
      const cx = Math.max(mx + 40, w * 0.29);
      const flicker = 0.8 + 0.2 * Math.sin(elapsed * 7.5);
      ctx.globalAlpha = 0.55 * flicker;
      ctx.drawImage(state.candleHalo, cx - 26, my - 30, 52, 52);
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - 7, my - 13, 14, 13, [2, 2, 3, 3]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(elapsed * 9) * 0.6, my - 15.5, 2.1, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, my - 15, 1.0, 0, Math.PI * 2);
      ctx.fill();

      // Right-of-center (clear of right-rail): Terracotta pot with trailing plant leaves
      const px = Math.min(w - 86, w * 0.72);
      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 10, my - 18);
      ctx.lineTo(px + 10, my - 18);
      ctx.lineTo(px + 7.5, my);
      ctx.lineTo(px - 7.5, my);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.fillRect(px - 11.5, my - 21, 23, 3.5);

      const leafSpecs = [
        { ang: -0.95, len: 16, col: '#15803d' },
        { ang: -0.45, len: 20, col: '#16a34a' },
        { ang: 0.05, len: 18, col: '#22c55e' },
        { ang: 0.55, len: 19, col: '#15803d' },
        { ang: 1.05, len: 15, col: '#4ade80' }
      ];
      for (let li = 0; li < leafSpecs.length; li++) {
        const lf = leafSpecs[li];
        const sw = Math.sin(elapsed * 1.4 + li * 0.9) * 0.06;
        ctx.save();
        ctx.translate(px, my - 21);
        ctx.rotate(lf.ang + sw);
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -lf.len);
        ctx.stroke();

        ctx.fillStyle = lf.col;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, -lf.len + 2);
        ctx.quadraticCurveTo(6, -lf.len - 4, 0, -lf.len - 10);
        ctx.quadraticCurveTo(-6, -lf.len - 4, 0, -lf.len + 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  function initDandelion() {
    const st = activeStyle || {};
    const seeds = [];
    for (let i = 0; i < 26; i++) {
      seeds.push({ x: rand(0, w), y: rand(0, h), vx: rand(14, 30), vy: rand(-14, 12), rot: rand(-0.3, 0.3), phase: rand(0, 6.28), scale: rand(0.7, 1.2) });
    }
    state = { seeds, seedColor: st.seedColor || 'rgba(241, 245, 249, 0.55)' };
  }

  function drawDandelion(dt) {
    ctx.strokeStyle = state.seedColor || 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = 1;
    for (const s of state.seeds) {
      s.phase += dt * 1.8;
      s.x += (s.vx + Math.sin(s.phase) * 8) * dt;
      s.y += (s.vy + Math.cos(s.phase) * 10) * dt;
      if (s.x > w + 30) { s.x = -24; s.y = rand(0, h); }
      if (s.y < -25) s.y = h + 20; if (s.y > h + 25) s.y = -20;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot + Math.sin(s.phase) * 0.15);
      ctx.scale(s.scale, s.scale);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
      for (let a = -0.8; a <= 0.8; a += 0.4) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 9, -Math.cos(a) * 8); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function initJelly() {
    const gradCyan = ctx.createRadialGradient(0, -4, 2, 0, -4, 22);
    gradCyan.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
    gradCyan.addColorStop(1, 'rgba(34, 211, 238, 0.1)');
    const gradPurple = ctx.createRadialGradient(0, -4, 2, 0, -4, 22);
    gradPurple.addColorStop(0, 'rgba(168, 85, 247, 0.55)');
    gradPurple.addColorStop(1, 'rgba(168, 85, 247, 0.1)');

    const jellies = [];
    for (let i = 0; i < 7; i++) {
      const cyan = i % 2 === 0;
      jellies.push({
        x: rand(w * 0.08, w * 0.92), y: rand(0, h),
        scale: rand(0.65, 1.3), vy: rand(12, 24), phase: rand(0, 6.28),
        grad: cyan ? gradCyan : gradPurple,
        stroke: cyan ? 'rgba(34, 211, 238, 0.8)' : 'rgba(168, 85, 247, 0.8)',
        tentacle: cyan ? 'rgba(34, 211, 238, 0.45)' : 'rgba(168, 85, 247, 0.45)'
      });
    }
    const sparks = [];
    for (let i = 0; i < 30; i++) sparks.push({ x: rand(0, w), y: rand(0, h), r: rand(1, 2.5), phase: rand(0, 6.28) });
    state = { jellies, sparks };
  }

  function drawJelly(dt) {
    ctx.fillStyle = '#38bdf8';
    for (const sp of state.sparks) {
      sp.phase += dt * 3;
      ctx.globalAlpha = 0.15 + 0.55 * Math.abs(Math.sin(sp.phase));
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const j of state.jellies) {
      j.phase += dt * 2.2;
      const pulse = Math.sin(j.phase);
      j.y -= (j.vy + Math.max(0, pulse) * 14) * dt;
      if (j.y < -70) { j.y = h + 60; j.x = rand(w * 0.08, w * 0.92); }
      ctx.save();
      ctx.translate(j.x, j.y);
      ctx.scale(j.scale * (1 + pulse * 0.09), j.scale * (1 - pulse * 0.07));
      ctx.fillStyle = j.grad;
      ctx.strokeStyle = j.stroke;
      ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI, 0); ctx.quadraticCurveTo(0, 5, -16, 0); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = j.tentacle;
      for (let ti = -1.5; ti <= 1.5; ti += 1) {
        ctx.beginPath(); ctx.moveTo(ti * 5.5, 2);
        for (let seg = 1; seg <= 5; seg++) ctx.lineTo(ti * 5.5 + Math.sin(j.phase * 1.4 - seg * 0.5 + ti) * 4, 2 + seg * 6.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function initEmber() {
    const st = activeStyle || {};
    const embers = [];
    for (let i = 0; i < 42; i++) {
      embers.push({ x: rand(0, w), y: rand(0, h), r: rand(1.4, 3.6), vy: rand(26, 65), phase: rand(0, 6.28), gold: i % 3 === 0 });
    }
    state = { embers, s1: st.spark1 || '#facc15', s2: st.spark2 || '#f97316' };
  }

  function drawEmber(dt) {
    for (const e of state.embers) {
      e.phase += dt * 3;
      e.y -= e.vy * dt;
      e.x += Math.sin(e.phase) * 14 * dt;
      if (e.y < -16) { e.y = h + 16; e.x = rand(0, w); }
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(e.phase));
      ctx.fillStyle = e.gold ? (state.s1 || '#facc15') : (state.s2 || '#f97316');
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Reworked Scene 4: Cinematic Night River with Skyline, Bridge Traffic, Rainbow Fountain & Realistic Water Reflections
  function initHanRiver() {
    const st = activeStyle || {};
    const horizonY = h * 0.45;
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, st.waterTop || '#0f2540');
    waterGrad.addColorStop(0.45, st.waterMid || '#0a192e');
    waterGrad.addColorStop(1, st.waterBot || '#050d1a');

    const horizonGlowGrad = ctx.createLinearGradient(0, horizonY - 84, 0, horizonY + 6);
    horizonGlowGrad.addColorStop(0, 'rgba(30, 58, 138, 0)');
    horizonGlowGrad.addColorStop(0.65, 'rgba(251, 191, 36, 0.06)');
    horizonGlowGrad.addColorStop(1, 'rgba(251, 146, 60, 0.14)');

    const waterMistGrad = ctx.createLinearGradient(0, horizonY - 4, 0, horizonY + 28);
    waterMistGrad.addColorStop(0, 'rgba(148, 163, 184, 0.12)');
    waterMistGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.06)');
    waterMistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');

    const moonHalo = getGlowSprite('river-moon-halo', [
      [0, 'rgba(254, 249, 195, 0.50)'],
      [0.42, 'rgba(186, 230, 253, 0.18)'],
      [1, 'rgba(186, 230, 253, 0)']
    ]);
    const warmSprite = getGlowSprite('river-warm-glow', [
      [0, 'rgba(251, 191, 36, 0.55)'],
      [0.45, 'rgba(245, 158, 11, 0.20)'],
      [1, 'rgba(245, 158, 11, 0)']
    ]);
    const coolSprite = getGlowSprite('river-cool-glow', [
      [0, 'rgba(56, 189, 248, 0.52)'],
      [0.45, 'rgba(56, 189, 248, 0.18)'],
      [1, 'rgba(56, 189, 248, 0)']
    ]);
    const roseSprite = getGlowSprite('river-rose-glow', [
      [0, 'rgba(251, 113, 133, 0.50)'],
      [0.45, 'rgba(244, 63, 94, 0.16)'],
      [1, 'rgba(244, 63, 94, 0)']
    ]);

    const stars = [];
    for (let i = 0; i < 34; i++) {
      stars.push({ x: rand(0, w), y: rand(h * 0.03, horizonY - 36), r: rand(0.6, 1.5), phase: rand(0, 6.28) });
    }

    const clouds = [];
    for (let i = 0; i < 4; i++) {
      clouds.push({
        x: rand(-60, w + 60),
        y: rand(h * 0.09, h * 0.30),
        w: rand(70, 135),
        h: rand(14, 24),
        vx: rand(4, 9),
        alpha: rand(0.04, 0.08)
      });
    }

    // Layered distant & midground skyline with tiny twinkling windows
    const farTowers = [];
    let fx = 0;
    while (fx < w) {
      const bw = rand(14, 30);
      const bh = rand(18, 48);
      farTowers.push({ x: fx, w: bw, h: bh });
      fx += bw + rand(2, 8);
    }

    const nearTowers = [];
    let nx = 0;
    while (nx < w) {
      const bw = rand(12, 24);
      const bh = rand(12, 34);
      const wins = [];
      const cols = Math.max(1, Math.floor((bw - 4) / 5));
      const rows = Math.max(1, Math.floor((bh - 6) / 6));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c) % 2 === 0 && Math.random() < 0.58) {
            wins.push({
              x: nx + 3 + c * 5,
              y: horizonY - bh + 4 + r * 6,
              warm: (r * 3 + c) % 4 !== 0,
              phase: rand(0, 6.28)
            });
          }
        }
      }
      nearTowers.push({ x: nx, w: bw, h: bh, wins: wins });
      nx += bw + rand(3, 10);
    }

    const bridgeLights = [];
    const lightCount = 15;
    for (let i = 0; i < lightCount; i++) {
      const lx = w * (0.10 + (i / (lightCount - 1)) * 0.80);
      bridgeLights.push({
        x: lx,
        warm: i % 3 !== 0,
        phase: rand(0, 6.28)
      });
    }

    // Moving tiny cars across the bridge deck (headlights right, taillights left)
    const cars = [];
    for (let i = 0; i < 8; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      cars.push({
        x: rand(w * 0.10, w * 0.90),
        dir: dir,
        vx: dir * rand(22, 38),
        warm: dir > 0
      });
    }

    // Banpo Moonlight Rainbow Fountain jets (enabled for Korean 'namsan')
    const fountainJets = [];
    const jetCols = ['#38bdf8', '#a78bfa', '#f472b6', '#fde047', '#34d399'];
    for (let i = 0; i < 14; i++) {
      const side = i < 7 ? 0 : 1;
      const u = (i % 7) / 6;
      const jx = side === 0 ? w * (0.16 + u * 0.14) : w * (0.70 + u * 0.14);
      fountainJets.push({
        x: jx,
        color: jetCols[i % jetCols.length],
        phase: i * 0.45,
        spread: (i % 3 - 1) * 4
      });
    }

    // Continuous perspective moonlight glitter slices (38 organic lens glints)
    const moonBands = [];
    for (let i = 0; i < 38; i++) {
      const t = i / 37;
      const curvedT = Math.pow(t, 1.35);
      moonBands.push({
        t: curvedT,
        y: horizonY + 4 + curvedT * (h - horizonY - 18),
        baseW: 6 + curvedT * 42,
        freq: 1.5 + t * 2.1,
        phase: rand(0, 6.28),
        jitter: rand(-3, 3)
      });
    }

    // Soft vertical city-light reflection columns
    const cityCols = [];
    for (let i = 0; i < 14; i++) {
      const cx = w * (0.06 + (i / 13) * 0.88);
      const kind = i % 3;
      cityCols.push({
        x: cx,
        len: rand(h * 0.14, h * 0.34),
        w: rand(12, 24),
        sprite: kind === 0 ? warmSprite : (kind === 1 ? coolSprite : roseSprite),
        color: kind === 0 ? (st.lightWarm || '#fbbf24') : (kind === 1 ? (st.lightCool || '#38bdf8') : '#fb7185'),
        phase: rand(0, 6.28),
        alpha: rand(0.20, 0.38)
      });
    }

    // Subtle horizontal perspective wave-crest contours
    const waves = [];
    for (let i = 0; i < 26; i++) {
      const depth = rand(0.06, 0.96);
      waves.push({
        x: rand(0, w),
        y: horizonY + depth * (h - horizonY),
        w: 18 + depth * 56,
        vx: (10 + depth * 18) * (i % 2 === 0 ? 1 : 0.72),
        alpha: 0.05 + depth * 0.09,
        phase: rand(0, 6.28)
      });
    }

    const boat = {
      x: w * 0.25,
      y: h * 0.64,
      vx: 16
    };

    const plane = {
      x: w * 0.12,
      y: h * 0.11,
      vx: 14,
      blink: 0
    };

    state = {
      horizonY, waterGrad, horizonGlowGrad, waterMistGrad,
      moonHalo, warmSprite, coolSprite, roseSprite,
      stars, clouds, farTowers, nearTowers, bridgeLights, cars, fountainJets,
      moonBands, cityCols, waves, boat, plane,
      landmark: st.landmark || 'namsan',
      bridge: st.bridge || 'arch',
      boatType: st.boat || 'ferry',
      lightWarm: st.lightWarm || '#fbbf24',
      lightCool: st.lightCool || '#38bdf8',
      moonColor: st.moonColor || '#fef9c3',
      rippleColor: st.rippleColor || '#93c5fd'
    };
  }

  function drawRiverLandmark(hy) {
    const lm = state.landmark || 'namsan';
    const lx = w * 0.22;

    if (lm === 'namsan') {
      // Left-mid: Namsan Mountain + N Seoul Tower with glowing observation ring & beacon
      ctx.fillStyle = '#09111f';
      ctx.beginPath();
      ctx.moveTo(lx - 44, hy);
      ctx.quadraticCurveTo(lx, hy - 22, lx + 44, hy);
      ctx.closePath();
      ctx.fill();

      const ty = hy - 14;
      ctx.fillStyle = '#0e182d';
      ctx.fillRect(lx - 2.5, ty - 34, 5, 36);
      ctx.fillRect(lx - 7, ty - 29, 14, 7);
      ctx.fillRect(lx - 0.9, ty - 50, 1.8, 17);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.fillRect(lx - 6, ty - 27, 12, 2);
      ctx.fillStyle = 'rgba(248, 113, 113, ' + (0.4 + 0.55 * Math.abs(Math.sin(elapsed * 2.4))) + ')';
      ctx.beginPath(); ctx.arc(lx, ty - 51, 1.8, 0, Math.PI * 2); ctx.fill();

      // Right-mid: Lotte World Tower sleek tapered supertall spire
      const rx = w * 0.84;
      ctx.fillStyle = '#0c1629';
      ctx.beginPath();
      ctx.moveTo(rx - 9, hy);
      ctx.lineTo(rx - 2, hy - 68);
      ctx.lineTo(rx + 2, hy - 68);
      ctx.lineTo(rx + 9, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.fillRect(rx - 0.8, hy - 58, 1.6, 36);
      ctx.fillStyle = 'rgba(248, 113, 113, ' + (0.35 + 0.55 * Math.abs(Math.cos(elapsed * 2.1))) + ')';
      ctx.beginPath(); ctx.arc(rx, hy - 70, 1.5, 0, Math.PI * 2); ctx.fill();
      return;
    }

    ctx.fillStyle = '#0c1629';
    if (lm === 'skytree' || lm === 'taipei101') {
      const th = lm === 'skytree' ? 56 : 52;
      ctx.fillRect(lx - 2.5, hy - th, 5, th);
      ctx.fillRect(lx - 6, hy - th * 0.65, 12, 6);
      ctx.fillRect(lx - 1, hy - th - 14, 2, 14);
      ctx.fillStyle = state.lightCool || '#38bdf8';
      ctx.beginPath(); ctx.arc(lx, hy - th - 15, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (lm === 'pearl_tower') {
      ctx.fillRect(lx - 1.5, hy - 56, 3, 56);
      ctx.beginPath(); ctx.arc(lx, hy - 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(lx, hy - 42, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(lx, hy - 58, 2, 0, Math.PI * 2); ctx.fill();
    } else if (lm === 'eiffel') {
      ctx.beginPath();
      ctx.moveTo(lx - 12, hy);
      ctx.quadraticCurveTo(lx - 4, hy - 28, lx - 1.5, hy - 58);
      ctx.lineTo(lx + 1.5, hy - 58);
      ctx.quadraticCurveTo(lx + 4, hy - 28, lx + 12, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = state.lightWarm || '#fde047';
      ctx.beginPath(); ctx.arc(lx, hy - 59, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (lm === 'torre_oro' || lm === 'minaret' || lm === 'prang') {
      ctx.fillRect(lx - 7, hy - 36, 14, 36);
      ctx.fillRect(lx - 4.5, hy - 48, 9, 12);
      ctx.beginPath();
      ctx.moveTo(lx - 5, hy - 48);
      ctx.lineTo(lx, hy - 60);
      ctx.lineTo(lx + 5, hy - 48);
      ctx.closePath();
      ctx.fill();
    } else if (lm === 'dome_basilica' || lm === 'cathedral') {
      ctx.fillRect(lx - 12, hy - 26, 24, 26);
      ctx.beginPath();
      ctx.arc(lx, hy - 26, 11, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(lx - 1.2, hy - 44, 2.4, 8);
    } else if (lm === 'pyramids') {
      ctx.beginPath();
      ctx.moveTo(lx - 26, hy); ctx.lineTo(lx - 4, hy - 34); ctx.lineTo(lx + 18, hy);
      ctx.moveTo(lx + 6, hy); ctx.lineTo(lx + 24, hy - 24); ctx.lineTo(lx + 42, hy);
      ctx.closePath();
      ctx.fill();
    } else if (lm === 'tower_bridge') {
      ctx.fillRect(lx - 14, hy - 38, 8, 38);
      ctx.fillRect(lx + 6, hy - 38, 8, 38);
      ctx.fillRect(lx - 14, hy - 32, 28, 4);
    }
  }

  function drawHanRiver(dt) {
    const hy = state.horizonY;

    // 1. Sky Atmosphere: Twinkling stars, drifting night clouds, high-altitude plane & glowing moon
    ctx.fillStyle = '#e2e8f0';
    for (const s of state.stars) {
      s.phase += dt * 1.5;
      ctx.globalAlpha = 0.2 + 0.5 * Math.abs(Math.sin(s.phase));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#94a3b8';
    for (const cl of state.clouds) {
      cl.x += cl.vx * dt;
      if (cl.x > w + cl.w) cl.x = -cl.w;
      ctx.globalAlpha = cl.alpha;
      ctx.beginPath();
      ctx.ellipse(cl.x, cl.y, cl.w * 0.5, cl.h * 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x - cl.w * 0.24, cl.y + 3, cl.w * 0.32, cl.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x + cl.w * 0.24, cl.y + 3, cl.w * 0.30, cl.h * 0.40, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Distant airplane with blinking beacon
    const pl = state.plane;
    pl.x += pl.vx * dt;
    pl.blink += dt * 4.2;
    if (pl.x > w + 30) pl.x = -30;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.beginPath(); ctx.arc(pl.x, pl.y, 1.0, 0, Math.PI * 2); ctx.fill();
    if (Math.sin(pl.blink) > 0.65) {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(pl.x - 3, pl.y, 1.3, 0, Math.PI * 2); ctx.fill();
    }

    const moonX = w * 0.76;
    const moonY = h * 0.17;
    ctx.drawImage(state.moonHalo, moonX - 54, moonY - 54, 108, 108);
    ctx.fillStyle = state.moonColor || '#fef9c3';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Soft city-light atmospheric glow along the horizon sky
    ctx.fillStyle = state.horizonGlowGrad;
    ctx.fillRect(0, hy - 84, w, 90);

    // 2. Layered Distant Hills, Far Skyline, Near Illuminated Skyline & Cultural Landmarks
    ctx.fillStyle = '#080f1d';
    ctx.beginPath();
    ctx.moveTo(0, hy);
    ctx.quadraticCurveTo(w * 0.16, hy - 22, w * 0.34, hy - 6);
    ctx.quadraticCurveTo(w * 0.55, hy - 28, w * 0.78, hy - 10);
    ctx.quadraticCurveTo(w * 0.92, hy - 18, w, hy - 4);
    ctx.lineTo(w, hy + 2);
    ctx.lineTo(0, hy + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#091224';
    for (const ft of state.farTowers) {
      ctx.fillRect(ft.x, hy - ft.h, ft.w, ft.h);
    }

    for (const nt of state.nearTowers) {
      ctx.fillStyle = '#0c162b';
      ctx.fillRect(nt.x, hy - nt.h, nt.w, nt.h);
      for (const wn of nt.wins) {
        wn.phase += dt * 0.9;
        ctx.globalAlpha = 0.25 + 0.25 * Math.sin(wn.phase);
        ctx.fillStyle = wn.warm ? (state.lightWarm || '#fbbf24') : (state.lightCool || '#7dd3fc');
        ctx.fillRect(wn.x, wn.y, 2.2, 2.6);
      }
    }
    ctx.globalAlpha = 1;

    drawRiverLandmark(hy);

    // 3. River Plane & Multi-Layer Water Reflections
    ctx.fillStyle = state.waterGrad;
    ctx.fillRect(0, hy, w, h - hy);

    // 3a. Soft Mirrored Skyline Reflection on upper water
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, hy, w, (h - hy) * 0.36);
    ctx.clip();
    ctx.translate(0, hy * 2);
    ctx.scale(1, -0.45);
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = '#050a14';
    for (const nt of state.nearTowers) {
      ctx.fillRect(nt.x, hy - nt.h, nt.w, nt.h);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // 3b. Soft Vertical City-Light & Bridge Bokeh Reflection Columns + Wavy Specular Glints
    for (const col of state.cityCols) {
      col.phase += dt * 1.4;
      const pulse = 0.8 + 0.2 * Math.sin(col.phase);
      ctx.globalAlpha = col.alpha * 0.65 * pulse;
      ctx.drawImage(col.sprite, col.x - col.w * 0.7, hy - 6, col.w * 1.4, col.len);

      ctx.fillStyle = col.color;
      const steps = 9;
      for (let s = 0; s < steps; s++) {
        const stT = s / (steps - 1);
        const gy = hy + 6 + stT * (col.len * 0.82);
        const waveShift = Math.sin(elapsed * 2.2 + gy * 0.14 + col.x * 0.04) * (2.5 + stT * 4.5);
        const gw = (3 + stT * 7) * (0.7 + 0.3 * Math.cos(elapsed * 1.8 + s));
        ctx.globalAlpha = col.alpha * (1 - stT * 0.82) * pulse;
        ctx.beginPath();
        ctx.ellipse(col.x + waveShift, gy, gw, 1.0 + stT * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 3c. Soft Stretched Moonlight Sheen + Continuous Undulating Glitter Path
    ctx.globalAlpha = 0.22;
    ctx.drawImage(state.moonHalo, moonX - 36, hy - 8, 72, (h - hy) * 0.88);
    ctx.fillStyle = state.moonColor || '#fef9c3';
    for (let i = 0; i < state.moonBands.length; i++) {
      const mb = state.moonBands[i];
      const sway = Math.sin(elapsed * mb.freq + mb.phase + mb.y * 0.09) * (3 + mb.t * 9);
      const breath = 0.78 + 0.22 * Math.sin(elapsed * 2.6 + mb.phase);
      const rw = mb.baseW * breath;
      const rh = 1.1 + mb.t * 1.15;
      ctx.globalAlpha = (0.34 - mb.t * 0.24) * breath;
      ctx.beginPath();
      ctx.ellipse(moonX + sway + mb.jitter, mb.y, rw * 0.5, rh, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3d. Banpo Bridge Moonlight Rainbow Fountain (Korean 'namsan')
    if (state.landmark === 'namsan') {
      const bDeckY = hy - 7;
      for (const jet of state.fountainJets) {
        const sway = Math.sin(elapsed * 2.2 + jet.phase) * 3;
        ctx.strokeStyle = jet.color;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 0.26;
        ctx.beginPath();
        ctx.moveTo(jet.x, bDeckY);
        ctx.quadraticCurveTo(jet.x + jet.spread + sway * 0.4, hy + 2, jet.x + jet.spread * 2 + sway, hy + 16);
        ctx.stroke();

        // Colorful water reflection shimmering below fountain splash
        ctx.fillStyle = jet.color;
        for (let r = 0; r < 3; r++) {
          const ry = hy + 18 + r * 8;
          const rx = jet.x + jet.spread * 2 + Math.sin(elapsed * 2.6 + jet.phase + r) * 3;
          ctx.globalAlpha = 0.16 - r * 0.04;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 3.5 + r * 1.5, 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // 3e. Moving Bridge Traffic Water Reflections + Perspective Wave Contours
    const bDeckY = hy - 7;
    for (const car of state.cars) {
      car.x += car.vx * dt;
      if (car.dir > 0 && car.x > w * 0.90) car.x = w * 0.10;
      if (car.dir < 0 && car.x < w * 0.10) car.x = w * 0.90;
      ctx.fillStyle = car.warm ? '#fef08a' : '#fb7185';
      for (let r = 0; r < 3; r++) {
        const ry = hy + 5 + r * 7;
        const rx = car.x + Math.sin(elapsed * 3.1 + r + car.x * 0.05) * 2;
        ctx.globalAlpha = 0.22 - r * 0.06;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 2.4 + r * 0.8, 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = state.rippleColor || '#93c5fd';
    ctx.lineWidth = 1.05;
    for (const wv of state.waves) {
      wv.x += wv.vx * dt;
      wv.phase += dt * 1.5;
      if (wv.x > w + wv.w) wv.x = -wv.w;
      ctx.globalAlpha = wv.alpha * (0.7 + 0.3 * Math.sin(wv.phase));
      ctx.beginPath();
      ctx.moveTo(wv.x, wv.y);
      ctx.quadraticCurveTo(wv.x + wv.w * 0.5, wv.y + Math.sin(wv.phase) * 2.0, wv.x + wv.w, wv.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 3f. Horizon Mist Band & Hangang Riverside Park Shorelines
    ctx.fillStyle = state.waterMistGrad;
    ctx.fillRect(0, hy - 4, w, 32);

    ctx.fillStyle = '#050a14';
    ctx.beginPath();
    ctx.moveTo(0, hy);
    ctx.lineTo(w * 0.19, hy);
    ctx.quadraticCurveTo(w * 0.09, hy + (h - hy) * 0.15, 0, hy + (h - hy) * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, hy);
    ctx.lineTo(w * 0.81, hy);
    ctx.quadraticCurveTo(w * 0.91, hy + (h - hy) * 0.15, w, hy + (h - hy) * 0.25);
    ctx.closePath();
    ctx.fill();

    // 4. Illuminated Bridge Structure, Piers, Lamps & Traffic
    const bLeft = w * 0.08;
    const bRight = w * 0.92;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bLeft, bDeckY);
    ctx.lineTo(bRight, bDeckY);
    ctx.stroke();

    // Bridge piers extending to water + dark mirrored pier reflections
    ctx.fillStyle = '#0f172a';
    for (let p = 0; p < 5; p++) {
      const px = bLeft + ((p + 0.5) / 5) * (bRight - bLeft);
      ctx.fillRect(px - 2, bDeckY, 4, hy - bDeckY + 1);
      ctx.globalAlpha = 0.26;
      ctx.fillRect(px - 2, hy + 1, 4, 14);
      ctx.globalAlpha = 1;
    }

    const br = state.bridge || 'arch';
    ctx.lineWidth = 1.6;
    if (br === 'suspension' || br === 'cable') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w * 0.32 - 2, bDeckY - 26, 4, 28);
      ctx.fillRect(w * 0.68 - 2, bDeckY - 26, 4, 28);
      ctx.beginPath();
      ctx.moveTo(bLeft, bDeckY);
      ctx.quadraticCurveTo(w * 0.22, bDeckY - 4, w * 0.32, bDeckY - 25);
      ctx.quadraticCurveTo(w * 0.50, bDeckY - 6, w * 0.68, bDeckY - 25);
      ctx.quadraticCurveTo(w * 0.78, bDeckY - 4, bRight, bDeckY);
      ctx.stroke();
    } else if (br === 'multi_arch' || br === 'rialto') {
      const arches = br === 'rialto' ? 1 : 3;
      const span = (bRight - bLeft) / arches;
      for (let ai = 0; ai < arches; ai++) {
        const ax0 = bLeft + ai * span;
        ctx.beginPath();
        ctx.moveTo(ax0, bDeckY + 5);
        ctx.quadraticCurveTo(ax0 + span * 0.5, bDeckY - (br === 'rialto' ? 18 : 11), ax0 + span, bDeckY + 5);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(w * 0.28, bDeckY);
      ctx.quadraticCurveTo(w * 0.50, bDeckY - 24, w * 0.72, bDeckY);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w * 0.28 - 2, bDeckY - 14, 4, 16);
      ctx.fillRect(w * 0.72 - 2, bDeckY - 14, 4, 16);
    }

    for (const bl of state.bridgeLights) {
      bl.phase += dt * 2.1;
      const pulse = 0.60 + 0.35 * Math.sin(bl.phase);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = bl.warm ? (state.lightWarm || '#fbbf24') : (state.lightCool || '#38bdf8');
      ctx.beginPath();
      ctx.arc(bl.x, bDeckY - 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moving cars on bridge deck
    ctx.globalAlpha = 0.92;
    for (const car of state.cars) {
      ctx.fillStyle = car.warm ? '#fef08a' : '#fb7185';
      ctx.beginPath();
      ctx.arc(car.x, bDeckY - 2.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Upgraded Watercraft + Rippling Golden Water Reflection + Wake
    const bt = state.boat;
    bt.x += bt.vx * dt;
    if (bt.x > w + 90) bt.x = -90;
    const by = bt.y + Math.sin(elapsed * 1.8) * 1.5;

    // Rippling reflection directly below watercraft
    ctx.globalAlpha = 0.26;
    ctx.drawImage(state.warmSprite, bt.x - 26, by + 4, 52, 26);
    ctx.fillStyle = state.lightWarm || '#fde047';
    for (let r = 0; r < 6; r++) {
      const ry = by + 9 + r * 3.8;
      const rx = bt.x + Math.sin(elapsed * 3.0 + r) * (2.5 + r * 0.6);
      const rw = (18 - r * 1.8) * (0.8 + 0.2 * Math.cos(elapsed * 2.4 + r));
      ctx.globalAlpha = 0.24 - r * 0.032;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw * 0.5, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Curved twin V-wake foam lines behind stern
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = state.rippleColor || '#bae6fd';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bt.x - 18, by + 3);
    ctx.quadraticCurveTo(bt.x - 44, by - 2, bt.x - 74, by - 10);
    ctx.moveTo(bt.x - 18, by + 4);
    ctx.quadraticCurveTo(bt.x - 44, by + 9, bt.x - 78, by + 15);
    ctx.stroke();

    ctx.globalAlpha = 1;
    const btype = state.boatType || 'ferry';
    ctx.fillStyle = '#0f172a';
    if (btype === 'gondola') {
      ctx.beginPath();
      ctx.moveTo(bt.x - 24, by - 4);
      ctx.quadraticCurveTo(bt.x, by + 10, bt.x + 24, by - 5);
      ctx.quadraticCurveTo(bt.x, by + 4, bt.x - 24, by - 4);
      ctx.fill();
      ctx.fillStyle = state.lightWarm || '#fde047';
      ctx.beginPath(); ctx.arc(bt.x + 14, by - 3, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (btype === 'felucca') {
      ctx.beginPath();
      ctx.moveTo(bt.x - 18, by); ctx.lineTo(bt.x + 18, by); ctx.lineTo(bt.x + 12, by + 6); ctx.lineTo(bt.x - 13, by + 6); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.beginPath(); ctx.moveTo(bt.x - 2, by); ctx.lineTo(bt.x - 2, by - 22); ctx.lineTo(bt.x + 14, by - 2); ctx.closePath(); ctx.fill();
    } else if (btype === 'diya') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.ellipse(bt.x, by + 3, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(bt.x, by - 1, 2.8, 0, Math.PI * 2); ctx.fill();
    } else {
      // Sleek 2-deck Hangang Cruise Ferry
      ctx.beginPath();
      ctx.moveTo(bt.x - 24, by);
      ctx.lineTo(bt.x + 26, by);
      ctx.lineTo(bt.x + 18, by + 7);
      ctx.lineTo(bt.x - 20, by + 7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bt.x - 14, by - 6, 26, 6);
      ctx.fillStyle = '#334155';
      ctx.fillRect(bt.x - 9, by - 10, 16, 4);
      ctx.fillStyle = state.lightWarm || '#fde047';
      ctx.fillRect(bt.x - 11, by - 4.5, 4, 2.6);
      ctx.fillRect(bt.x - 4, by - 4.5, 4, 2.6);
      ctx.fillRect(bt.x + 3, by - 4.5, 4, 2.6);
      ctx.fillRect(bt.x - 6, by - 8.8, 3.5, 2.0);
      ctx.fillRect(bt.x + 1, by - 8.8, 3.5, 2.0);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(bt.x - 17, by - 2, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(bt.x + 21, by - 2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Reworked Scene 2: Segmented Misty Bamboo Grove with Pointed Leaves & Mist
  function initBamboo() {
    const st = activeStyle || {};
    const mistRgb = st.mistRgb || '167, 243, 208';
    const stalkRgb = st.stalkRgb || '28, 92, 62';
    const leafRgb = st.leafRgb || '74, 222, 128';
    const fallingLeafColor = st.fallingLeafColor || 'rgba(134, 239, 172, 0.48)';

    const mistGrad1 = ctx.createLinearGradient(0, h * 0.22, 0, h * 0.56);
    mistGrad1.addColorStop(0, 'rgba(' + mistRgb + ', 0)');
    mistGrad1.addColorStop(0.5, 'rgba(' + mistRgb + ', 0.08)');
    mistGrad1.addColorStop(1, 'rgba(' + mistRgb + ', 0)');

    const mistGrad2 = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.90);
    mistGrad2.addColorStop(0, 'rgba(' + mistRgb + ', 0)');
    mistGrad2.addColorStop(0.5, 'rgba(' + mistRgb + ', 0.11)');
    mistGrad2.addColorStop(1, 'rgba(' + mistRgb + ', 0)');

    // 3 depth layers framed mostly along left & right thirds so center card stays readable
    const stalks = [];
    const specs = [
      // Far misty grove
      { xRatio: 0.05, layer: 0, width: 6, lean: -14 },
      { xRatio: 0.14, layer: 0, width: 7, lean: 12 },
      { xRatio: 0.24, layer: 0, width: 6, lean: -8 },
      { xRatio: 0.76, layer: 0, width: 6, lean: 10 },
      { xRatio: 0.87, layer: 0, width: 7, lean: -12 },
      { xRatio: 0.95, layer: 0, width: 6, lean: 14 },
      // Midground segmented culms
      { xRatio: 0.08, layer: 1, width: 10, lean: 18 },
      { xRatio: 0.19, layer: 1, width: 9, lean: -16 },
      { xRatio: 0.81, layer: 1, width: 9, lean: 16 },
      { xRatio: 0.91, layer: 1, width: 10, lean: -18 },
      // Foreground framing culms
      { xRatio: 0.04, layer: 2, width: 14, lean: 14 },
      { xRatio: 0.15, layer: 2, width: 12, lean: 22 },
      { xRatio: 0.85, layer: 2, width: 12, lean: -22 },
      { xRatio: 0.96, layer: 2, width: 14, lean: -14 }
    ];

    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const segH = sp.layer === 0 ? 52 : (sp.layer === 1 ? 64 : 76);
      const segCount = Math.ceil((h + 40) / segH);
      const twigs = [];
      for (let s = 2; s < segCount - 1; s++) {
        if ((s + i) % 2 === 0) {
          twigs.push({
            seg: s,
            side: (s + i) % 4 < 2 ? 1 : -1,
            len: rand(20, 34),
            angle: rand(0.35, 0.7)
          });
        }
      }
      stalks.push({
        baseX: sp.xRatio * w,
        layer: sp.layer,
        width: sp.width,
        lean: sp.lean,
        segH: segH,
        segCount: segCount,
        phase: rand(0, 6.28),
        twigs: twigs
      });
    }

    const leaves = [];
    for (let i = 0; i < 20; i++) {
      leaves.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(12, 26),
        vy: rand(18, 34),
        rot: rand(0, 6.28),
        vRot: rand(-1.4, 1.4),
        size: rand(9, 14)
      });
    }
    state = { mistGrad1, mistGrad2, stalks, leaves, stalkRgb, leafRgb, fallingLeafColor, groveType: st.groveType || 'bamboo' };
  }

  function drawPointedLeaf(len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
    ctx.fill();
  }

  function drawBamboo(dt) {
    const sRgb = state.stalkRgb || '28, 92, 62';
    const lRgb = state.leafRgb || '74, 222, 128';
    const gType = state.groveType || 'bamboo';
    const layerColors = [
      { body: 'rgba(' + sRgb + ', 0.34)', hi: 'rgba(' + lRgb + ', 0.14)', crease: 'rgba(6, 28, 20, 0.40)', collar: 'rgba(' + lRgb + ', 0.24)', leaf: 'rgba(' + lRgb + ', 0.32)' },
      { body: 'rgba(' + sRgb + ', 0.56)', hi: 'rgba(' + lRgb + ', 0.24)', crease: 'rgba(5, 24, 16, 0.65)', collar: 'rgba(' + lRgb + ', 0.36)', leaf: 'rgba(' + lRgb + ', 0.48)' },
      { body: 'rgba(' + sRgb + ', 0.72)', hi: 'rgba(' + lRgb + ', 0.30)', crease: 'rgba(4, 20, 12, 0.80)', collar: 'rgba(' + lRgb + ', 0.44)', leaf: 'rgba(' + lRgb + ', 0.60)' }
    ];

    if (gType !== 'bamboo') {
      // Regional non-bamboo groves: European Pines, Mediterranean Cypress, or Oasis Palms
      ctx.fillStyle = state.mistGrad1;
      ctx.fillRect(0, h * 0.22 + Math.sin(elapsed * 0.3) * 14, w, h * 0.34);
      ctx.fillStyle = state.mistGrad2;
      ctx.fillRect(0, h * 0.56 + Math.cos(elapsed * 0.25) * 12, w, h * 0.34);

      const treeCols = [0.06, 0.14, 0.22, 0.78, 0.86, 0.94];
      for (let ti = 0; ti < treeCols.length; ti++) {
        const tx = w * treeCols[ti];
        const sway = Math.sin(elapsed * 0.7 + ti) * 6;
        const pal = layerColors[ti % 3];
        if (gType === 'pines') {
          ctx.fillStyle = pal.body;
          for (let tier = 0; tier < 5; tier++) {
            const ty = h - tier * (h * 0.14) - h * 0.12;
            const tw = 46 - tier * 6;
            ctx.beginPath();
            ctx.moveTo(tx + sway * (tier * 0.2), ty - h * 0.20);
            ctx.lineTo(tx - tw, ty);
            ctx.lineTo(tx + tw, ty);
            ctx.closePath();
            ctx.fill();
          }
        } else if (gType === 'cypress') {
          ctx.fillStyle = pal.body;
          const th = h * (0.58 + (ti % 2) * 0.16);
          ctx.beginPath();
          ctx.moveTo(tx - 16, h);
          ctx.quadraticCurveTo(tx - 24, h - th * 0.55, tx + sway, h - th);
          ctx.quadraticCurveTo(tx + 24, h - th * 0.55, tx + 16, h);
          ctx.closePath();
          ctx.fill();
        } else if (gType === 'palms') {
          const topX = tx + (tx < w * 0.5 ? 24 : -24) + sway;
          const topY = h * (0.28 + (ti % 2) * 0.10);
          ctx.strokeStyle = pal.body;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(tx, h);
          ctx.quadraticCurveTo(tx, h * 0.6, topX, topY);
          ctx.stroke();
          ctx.fillStyle = pal.leaf;
          for (let fi = -2; fi <= 2; fi++) {
            ctx.save();
            ctx.translate(topX, topY);
            ctx.rotate(fi * 0.52 + Math.sin(elapsed * 1.1 + ti + fi) * 0.06);
            drawPointedLeaf(44, 7);
            ctx.restore();
          }
        }
      }
      ctx.fillStyle = state.fallingLeafColor || 'rgba(134, 239, 172, 0.48)';
      for (const l of state.leaves) {
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.rot += l.vRot * dt;
        if (l.y > h + 20 || l.x > w + 20) { l.y = -16; l.x = rand(-20, w); }
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        drawPointedLeaf(l.size, 2.2);
        ctx.restore();
      }
      return;
    }

    for (let layer = 0; layer <= 2; layer++) {
      // Drifting mist bands between depth layers
      if (layer === 1) {
        ctx.fillStyle = state.mistGrad1;
        ctx.fillRect(0, h * 0.22 + Math.sin(elapsed * 0.3) * 14, w, h * 0.34);
      } else if (layer === 2) {
        ctx.fillStyle = state.mistGrad2;
        ctx.fillRect(0, h * 0.56 + Math.cos(elapsed * 0.25) * 12, w, h * 0.34);
      }

      const pal = layerColors[layer];
      for (const st of state.stalks) {
        if (st.layer !== layer) continue;
        const sway = Math.sin(elapsed * 0.75 + st.phase) * (8 + layer * 4);

        // Compute segment joints along gentle curve pinned at y = h
        const pts = [];
        for (let s = 0; s <= st.segCount; s++) {
          const t = s / st.segCount;
          const x = st.baseX + (st.lean + sway) * (t * t);
          const y = h - s * st.segH;
          pts.push({ x: x, y: y, w: st.width * (1 - t * 0.28) });
        }

        // Draw each cylindrical internode segment + highlight ridge + horizontal node ring
        for (let s = 0; s < pts.length - 1; s++) {
          const p0 = pts[s];
          const p1 = pts[s + 1];
          const hw0 = p0.w * 0.5;
          const hw1 = p1.w * 0.5;

          ctx.fillStyle = pal.body;
          ctx.beginPath();
          ctx.moveTo(p0.x - hw0, p0.y);
          ctx.lineTo(p1.x - hw1, p1.y);
          ctx.lineTo(p1.x + hw1, p1.y);
          ctx.lineTo(p0.x + hw0, p0.y);
          ctx.closePath();
          ctx.fill();

          // Slender vertical highlight ridge along left side of culm
          ctx.strokeStyle = pal.hi;
          ctx.lineWidth = Math.max(1, p0.w * 0.16);
          ctx.beginPath();
          ctx.moveTo(p0.x - hw0 * 0.45, p0.y - 2);
          ctx.lineTo(p1.x - hw1 * 0.45, p1.y + 2);
          ctx.stroke();

          // Crisp horizontal bamboo node ring (dark crease + pale raised collar)
          ctx.strokeStyle = pal.crease;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(p1.x - hw1 - 1.5, p1.y);
          ctx.lineTo(p1.x + hw1 + 1.5, p1.y);
          ctx.stroke();

          ctx.strokeStyle = pal.collar;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p1.x - hw1 - 1.2, p1.y - 1.8);
          ctx.lineTo(p1.x + hw1 + 1.2, p1.y - 1.8);
          ctx.stroke();
        }

        // Twigs + fans of 3–5 pointed lanceolate bamboo leaves at nodes
        for (const tw of st.twigs) {
          const joint = pts[tw.seg];
          if (!joint || joint.y < -10 || joint.y > h) continue;
          const tx = joint.x + tw.side * tw.len;
          const ty = joint.y - tw.len * 0.55;

          ctx.strokeStyle = pal.body;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(joint.x, joint.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.fillStyle = pal.leaf;
          const fanOffsets = [-0.45, -0.15, 0.15, 0.45];
          for (let fi = 0; fi < fanOffsets.length; fi++) {
            const ang = (tw.side > 0 ? 0.25 : Math.PI - 0.25) + fanOffsets[fi] + Math.sin(elapsed * 1.4 + st.phase + fi) * 0.05;
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(ang);
            drawPointedLeaf(16 + (layer * 4), 2.8);
            ctx.restore();
          }
        }
      }
    }

    // Gently falling pointed bamboo leaves
    ctx.fillStyle = state.fallingLeafColor || 'rgba(134, 239, 172, 0.48)';
    for (const l of state.leaves) {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vRot * dt;
      if (l.y > h + 20 || l.x > w + 20) { l.y = -16; l.x = rand(-20, w); }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      drawPointedLeaf(l.size, 2.4);
      ctx.restore();
    }
  }

  const SCENE_REGISTRY = {
    'marine-dyn': [initMarine, drawMarine],
    'sakura-dyn': [initSakura, drawSakura],
    'snow-dyn': [initSnow, drawSnow],
    'firefly-dyn': [initFirefly, drawFirefly],
    'rain-dyn': [initRain, drawRain],
    'cosmos-dyn': [initCosmos, drawCosmos],
    'autumn-dyn': [initAutumn, drawAutumn],
    'lantern-dyn': [initLantern, drawLantern],
    'koi-dyn': [initKoi, drawKoi],
    'aurora-dyn': [initAurora, drawAurora],
    'clouds-dyn': [initClouds, drawClouds],
    'butterfly-dyn': [initButterfly, drawButterfly],
    'cafe-dyn': [initCafe, drawCafe],
    'dandelion-dyn': [initDandelion, drawDandelion],
    'jelly-dyn': [initJelly, drawJelly],
    'ember-dyn': [initEmber, drawEmber],
    'hanriver-dyn': [initHanRiver, drawHanRiver],
    'bamboo-dyn': [initBamboo, drawBamboo]
  };

  function initSceneData() {
    if (!ensureCanvas()) return false;
    const entry = SCENE_REGISTRY[activeScene];
    if (entry) entry[0]();
    return Boolean(entry);
  }

  function tick(ts) {
    const entry = SCENE_REGISTRY[activeScene];
    if (!entry || document.hidden || reducedMotion || !hostActive || !global.innerWidth || !global.innerHeight) {
      rafId = 0;
      return;
    }
    if (scrolling) {
      scrollParity ^= 1;
      if (scrollParity) {
        rafId = global.requestAnimationFrame(tick);
        return;
      }
    }
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    smoothDt = smoothDt ? Math.min(0.033, smoothDt * 0.82 + rawDt * 0.18) : rawDt;
    pulseEnergy = Math.max(0, pulseEnergy - smoothDt * 1.15);
    const frameDt = smoothDt * (1 + pulseEnergy * 0.45);
    elapsed += frameDt;

    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      entry[1](frameDt);
      ctx.globalAlpha = 1;
    }
    rafId = global.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId) global.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTs = 0;
    smoothDt = 0;
    if (activeScene && isDynamic(activeScene) && !reducedMotion && hostActive && global.innerWidth > 0 && global.innerHeight > 0) {
      rafId = global.requestAnimationFrame(tick);
    }
  }

  function setTheme(themeId, sceneStyle) {
    activeScene = themeId;
    activeStyle = sceneStyle || null;
    const entry = SCENE_REGISTRY[activeScene];
    if (!entry) {
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (ensureCanvas()) ctx.clearRect(0, 0, w, h);
      return;
    }
    if (initSceneData() && ctx) {
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      entry[1](0.016);
      ctx.globalAlpha = 1;
    }
    startLoop();
  }

  global.addEventListener('resize', function () {
    if (!activeScene || !isDynamic(activeScene)) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const cw = global.innerWidth || 0;
      const ch = global.innerHeight || 0;
      if (!cw || !ch) return;
      if (Math.abs(cw - w) < 2 && Math.abs(ch - h) < 16) return;
      initSceneData();
      if (hostActive && !rafId) startLoop();
    }, 150);
  });

  global.addEventListener('message', function (ev) {
    if (!ev || !ev.data || ev.data.type !== 'kaila-sseuk-active') return;
    hostActive = Boolean(ev.data.active);
    if (!hostActive) {
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      scrolling = false;
      return;
    }
    if (activeScene && isDynamic(activeScene)) {
      const cw = global.innerWidth || 0;
      const ch = global.innerHeight || 0;
      if (cw > 0 && ch > 0 && (!w || !h || Math.abs(cw - w) >= 2 || Math.abs(ch - h) >= 16)) {
        initSceneData();
      }
      startLoop();
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && activeScene && isDynamic(activeScene) && !rafId) {
      startLoop();
    }
  });

  function pulse(kind, intensity) {
    pulseEnergy = Math.min(1, pulseEnergy + (intensity || 0.75));
    if (!activeScene || !state) return;

    if (activeScene === 'lantern-dyn' && state.lanterns && state.lanterns.length) {
      let best = state.lanterns[0];
      for (let i = 1; i < state.lanterns.length; i++) {
        if (state.lanterns[i].y < best.y) best = state.lanterns[i];
      }
      best.x = w * rand(0.32, 0.68);
      best.y = h + 20;
    } else if (activeScene === 'cosmos-dyn' && state.meteors && state.meteors.length) {
      for (let i = 0; i < state.meteors.length; i++) {
        if (state.meteors[i].life < 0) {
          state.meteors[i].life = 0.01;
          break;
        }
      }
    } else if (activeScene === 'koi-dyn' && state.ripples && state.ripples.length) {
      const rp = state.ripples[0];
      rp.x = w * rand(0.3, 0.7);
      rp.y = h * rand(0.35, 0.65);
      rp.r = 4;
    }
  }

  global.SseukScenes = {
    DYNAMIC_SCENES: DYNAMIC_SCENES,
    isDynamic: isDynamic,
    setTheme: setTheme,
    setScrolling: function (v) { scrolling = Boolean(v); },
    pulse: pulse,
    getActiveScene: function () { return activeScene; }
  };
})(window);
