// app.js — Ties together Cake, Single Flowers, Fireworks, Music, URL Sync & Red Wax Seal
(function () {
  const THEMES = {
    pastel: {
      label: 'Pastel Glow',
      swatch: 'linear-gradient(135deg,#7dd3fc,#f9a8d4,#fde68a)',
      palette: ['#ff4da6', '#ff9f1c', '#ffe600', '#00f5d4', '#60a5fa', '#c084fc', '#ffffff'],
      lily: ['#d946ef', '#f472b6', '#fdf2f8'],
      sunflower: ['#facc15', '#f97316', '#5c2d16'],
      rose: ['#fb7185', '#e11d48', '#ffe4e6'],
      tulip: ['#a855f7', '#c4b5fd', '#ffffff']
    },
    rose: {
      label: 'Rose & Lily',
      swatch: 'linear-gradient(135deg,#fb7185,#f43f5e,#fecdd3)',
      palette: ['#ff4d79', '#fb7185', '#f472b6', '#fda4af', '#fde047', '#ffffff'],
      lily: ['#e11d48', '#f472b6', '#fff1f2'],
      sunflower: ['#fde047', '#fb923c', '#7c2d12'],
      rose: ['#e11d48', '#fb7185', '#fecdd3'],
      tulip: ['#f43f5e', '#fda4af', '#ffffff']
    },
    lavender: {
      label: 'Lavender Dream',
      swatch: 'linear-gradient(135deg,#8b5cf6,#d946ef,#a5f3fc)',
      palette: ['#a78bfa', '#c084fc', '#e879f9', '#38bdf8', '#f0abfc', '#ffffff'],
      lily: ['#a855f7', '#e879f9', '#faf5ff'],
      sunflower: ['#fde047', '#f59e0b', '#581c87'],
      rose: ['#c084fc', '#e9d5ff', '#ffffff'],
      tulip: ['#818cf8', '#c7d2fe', '#f5f3ff']
    },
    ocean: {
      label: 'Ocean Mint',
      swatch: 'linear-gradient(135deg,#10b981,#06b6d4,#3b82f6)',
      palette: ['#38bdf8', '#22d3ee', '#34d399', '#6ee7b7', '#fde047', '#ffffff'],
      lily: ['#0ea5e9', '#38bdf8', '#f0f9ff'],
      sunflower: ['#fde047', '#2dd4bf', '#1e3a8a'],
      rose: ['#06b6d4', '#67e8f9', '#ecfeff'],
      tulip: ['#10b981', '#6ee7b7', '#ffffff']
    },
    sunset: {
      label: 'Sunset Gold',
      swatch: 'linear-gradient(135deg,#f59e0b,#f97316,#f43f5e)',
      palette: ['#fb923c', '#fbbf24', '#f87171', '#f472b6', '#fde047', '#ffffff'],
      lily: ['#f97316', '#fdba74', '#fff7ed'],
      sunflower: ['#facc15', '#ea580c', '#451a03'],
      rose: ['#f43f5e', '#fb7185', '#fef3c7'],
      tulip: ['#f59e0b', '#fcd34d', '#ffffff']
    }
  };

  const FLOWER_LABELS = {
    lily: 'An Oriental Lily For You',
    sunflower: 'A Golden Sunflower For You',
    rose: 'A Velvet Rose For You',
    tulip: 'A Graceful Tulip For You'
  };

  const DEFAULT_MSG =
    'May 2027 bring you soft mornings, loud laughs, blooming new beginnings, and quiet moments that feel like a warm cup of coffee.\n\nKeep shining, keep growing, and never forget how loved you are. Happy New Year!';

  const params = new URLSearchParams(window.location.search);
  let recipientName = (params.get('to') || params.get('name') || 'YOU').trim().slice(0, 16) || 'YOU';
  let customMessage = (params.get('msg') || DEFAULT_MSG).trim().slice(0, 280);
  let currentThemeKey = THEMES[params.get('theme')] ? params.get('theme') : 'pastel';
  let currentFlower = FLOWER_LABELS[params.get('flower')] ? params.get('flower') : 'lily';

  const TAU = Math.PI * 2;

  // Ambient FX canvas (floating petals & fireworks)
  const fx = document.getElementById('fx');
  const fctx = fx.getContext('2d');
  let FW = 0, FH = 0;

  function resizeFX() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    FW = window.innerWidth;
    FH = window.innerHeight;
    fx.width = FW * dpr;
    fx.height = FH * dpr;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeFX);
  resizeFX();

  const floaters = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 2 + Math.random() * 3.6,
    vy: 0.0003 + Math.random() * 0.00065,
    vx: (Math.random() - 0.5) * 0.00028,
    idx: Math.floor(Math.random() * 6),
    petal: Math.random() < 0.48,
    phase: Math.random() * TAU
  }));

  const sparks = [];
  function burst(cx, cy) {
    const pal = THEMES[currentThemeKey].palette;
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * TAU + (Math.random() - 0.5) * 0.18;
      const s = 2.0 + Math.random() * 4.8;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        decay: 0.014 + Math.random() * 0.014,
        color: pal[Math.floor(Math.random() * pal.length)],
        size: 2.0 + Math.random() * 3.2
      });
    }
  }

  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.gift-ui') || e.target.closest('.wax-seal')) return;
    burst(e.clientX, e.clientY);
  });

  // Scene canvases
  const cakeCv = document.getElementById('cakeCanvas');
  const cctx = cakeCv.getContext('2d');
  const bqCv = document.getElementById('bouquetCanvas');
  const bctx = bqCv.getContext('2d');

  function fitCanvas(cv, ctx) {
    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(rect.width * dpr));
    cv.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: rect.width, h: rect.height };
  }

  let t = 0, autoTimer = 0, cakeRot = 0, flRot = 0, targetRot = 0;
  window.addEventListener('pointermove', (e) => {
    targetRot = (e.clientX / (window.innerWidth || 1) - 0.5) * 0.65;
  });

  function loop() {
    t += 0.025;
    cakeRot += (Math.sin(t * 0.4) * 0.32 + targetRot - cakeRot) * 0.05;
    flRot += (Math.sin(t * 0.32) * 0.28 + targetRot * 0.85 - flRot) * 0.05;
    const th = THEMES[currentThemeKey];

    // FX layer
    fctx.clearRect(0, 0, FW, FH);
    for (const f of floaters) {
      f.y -= f.vy;
      f.x += f.vx;
      if (f.y < -0.05) { f.y = 1.05; f.x = Math.random(); }
      fctx.fillStyle = th.palette[f.idx % th.palette.length];
      fctx.globalAlpha = 0.38 + 0.3 * Math.sin(t * 2 + f.phase);
      fctx.save();
      fctx.translate(f.x * FW, f.y * FH);
      fctx.rotate(t * 0.6 + f.phase);
      fctx.beginPath();
      if (f.petal) fctx.ellipse(0, 0, f.r * 1.35, f.r * 0.68, 0, 0, TAU);
      else fctx.arc(0, 0, f.r * 0.7, 0, TAU);
      fctx.fill();
      fctx.restore();
    }
    fctx.globalAlpha = 1;

    autoTimer += 0.016;
    if (autoTimer > 2.1) {
      autoTimer = 0;
      burst(FW * (0.16 + Math.random() * 0.68), FH * (0.14 + Math.random() * 0.44));
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.08;
      sp.vx *= 0.985;
      sp.life -= sp.decay;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      fctx.globalAlpha = sp.life;
      fctx.fillStyle = sp.color;
      fctx.beginPath();
      fctx.arc(sp.x, sp.y, sp.size * sp.life, 0, TAU);
      fctx.fill();
    }
    fctx.globalAlpha = 1;

    // Draw Cake
    if (window.CakeScene) {
      const cs = fitCanvas(cakeCv, cctx);
      window.CakeScene.draw(cctx, cs.w, cs.h, cakeRot, t, recipientName, th.palette[0]);
    }

    // Draw Single Hero Flower
    if (window.FlowerScene) {
      const fs = fitCanvas(bqCv, bctx);
      window.FlowerScene.draw(bctx, fs.w, fs.h, flRot, t, currentFlower, th);
    }

    requestAnimationFrame(loop);
  }
  loop();

  // UI Controls & Sync
  const toggleBtn = document.getElementById('toggleBtn');
  const giftPanel = document.getElementById('giftPanel');
  const nameInput = document.getElementById('nameInput');
  const msgInput = document.getElementById('msgInput');
  const flowerTitle = document.getElementById('flowerTitle');
  const flowerChips = document.getElementById('flowerChips');
  const swatchesEl = document.getElementById('swatches');
  const copyBtn = document.getElementById('copyBtn');
  const musicBtn = document.getElementById('musicBtn');
  const bgMusic = document.getElementById('bgMusic');
  const letterTo = document.getElementById('letterTo');
  const letterBody = document.getElementById('letterBody');
  const envelope = document.getElementById('envelope');
  const waxSeal = document.getElementById('waxSeal');
  const sealHint = document.getElementById('sealHint');

  function syncLetter() {
    letterTo.textContent = `Dear ${recipientName === 'YOU' ? 'You' : recipientName},`;
    letterBody.textContent = customMessage;
  }

  function syncURL() {
    const url = new URL(window.location.href);
    if (recipientName === 'YOU') url.searchParams.delete('to');
    else url.searchParams.set('to', recipientName);
    if (!customMessage || customMessage === DEFAULT_MSG) url.searchParams.delete('msg');
    else url.searchParams.set('msg', customMessage);
    url.searchParams.set('theme', currentThemeKey);
    url.searchParams.set('flower', currentFlower);
    window.history.replaceState({}, '', url);
  }

  function applyTheme(key) {
    currentThemeKey = THEMES[key] ? key : 'pastel';
    document.querySelectorAll('.swatch').forEach((el) => {
      el.classList.toggle('active', el.dataset.key === currentThemeKey);
    });
    syncURL();
  }

  function applyFlower(key) {
    currentFlower = FLOWER_LABELS[key] ? key : 'lily';
    flowerTitle.textContent = FLOWER_LABELS[currentFlower];
    document.querySelectorAll('.chip').forEach((el) => {
      el.classList.toggle('active', el.dataset.flower === currentFlower);
    });
    syncURL();
  }

  // Build swatches
  Object.entries(THEMES).forEach(([key, th]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.title = th.label;
    b.dataset.key = key;
    b.style.background = th.swatch;
    b.addEventListener('click', () => {
      applyTheme(key);
      burst(FW * 0.5, FH * 0.35);
    });
    swatchesEl.appendChild(b);
  });

  // Hide the "mixed" chip if it's still in index.html so only single flowers show
  const mixedChip = flowerChips.querySelector('[data-flower="mixed"]');
  if (mixedChip) mixedChip.remove();

  flowerChips.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn || !btn.dataset.flower) return;
    applyFlower(btn.dataset.flower);
    burst(FW * 0.5, FH * 0.45);
  });

  nameInput.value = recipientName === 'YOU' ? '' : recipientName;
  msgInput.value = customMessage;
  syncLetter();
  applyTheme(currentThemeKey);
  applyFlower(currentFlower);

  toggleBtn.addEventListener('click', () => giftPanel.classList.toggle('open'));

  nameInput.addEventListener('input', () => {
    recipientName = (nameInput.value.trim() || 'YOU').slice(0, 16);
    syncLetter();
    syncURL();
  });

  msgInput.addEventListener('input', () => {
    customMessage = (msgInput.value.trim() || DEFAULT_MSG).slice(0, 280);
    syncLetter();
    syncURL();
  });

  copyBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(window.location.href);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => (copyBtn.textContent = 'Copy Gift Link'), 1500);
  });

  musicBtn.addEventListener('click', async () => {
    if (bgMusic.paused) {
      try {
        await bgMusic.play();
        musicBtn.textContent = '♪ Music: ON';
      } catch {
        musicBtn.textContent = '♪ Tap to Retry';
      }
    } else {
      bgMusic.pause();
      musicBtn.textContent = '♪ Music: OFF';
    }
  });

  // Red Wax Seal open magic
  waxSeal.addEventListener('click', () => {
    envelope.classList.add('open');
    sealHint.classList.add('hidden');
    const rect = waxSeal.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
})();
