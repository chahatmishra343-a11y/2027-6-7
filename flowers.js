// flowers.js — Single Hero 3D Point-Lines Flowers (Lily, Sunflower, Rose, Tulip)
(function () {
  const TAU = Math.PI * 2;
  let seed = 20270412;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const rnd = (a, b) => a + rand() * (b - a);

  const MODELS = {};

  function createModel() {
    return { pts: [], lines: [] };
  }

  function addStem(m, x0, y0, z0, x1, y1, z1, curveX) {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * curveX;
      const cy = y0 + (y1 - y0) * t;
      const cz = z0 + (z1 - z0) * t;
      for (let j = 0; j < 2; j++) {
        m.pts.push({
          x: cx + rnd(-0.016, 0.016),
          y: cy + rnd(-0.008, 0.008),
          z: cz + rnd(-0.016, 0.016),
          role: 'stem',
          t,
          s: rnd(1.5, 2.3)
        });
      }
    }
  }

  function addLeaf(m, bx, by, bz, ang, len, wid) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let i = 0; i < 240; i++) {
      const t = rand();
      const w = wid * Math.sin(Math.PI * Math.pow(t, 0.72));
      const v = rnd(-1, 1) * w;
      const arch = -0.18 * t * t;
      m.pts.push({
        x: bx + ca * len * t - sa * v,
        y: by + sa * len * t + ca * v + arch,
        z: bz + 0.08 * Math.sin(t * Math.PI),
        role: 'stem',
        t: 0.4 + 0.5 * t,
        s: rnd(1.3, 2.0)
      });
    }
  }

  // 1. ORIENTAL LILY — curved speckled petals, wispy connector lines, golden stamens
  function buildLily() {
    seed = 1101;
    const m = createModel();
    addStem(m, 0.04, -1.15, -0.04, 0, -0.06, 0, -0.06);
    addLeaf(m, 0.02, -0.78, 0, -0.55, 0.58, 0.14);
    addLeaf(m, -0.01, -0.62, 0.02, Math.PI + 0.52, 0.56, 0.13);

    const petals = 6;
    for (let p = 0; p < petals; p++) {
      const ang = (p / petals) * TAU + 0.18;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const isInner = p % 2 === 0;
      const len = isInner ? 0.92 : 0.86;
      const maxW = isInner ? 0.30 : 0.26;
      const zTilt = isInner ? 0.14 : -0.08;

      for (let i = 0; i < 520; i++) {
        const t = Math.pow(rand(), 0.78);
        const w = maxW * Math.sin(Math.PI * Math.pow(t, 0.68));
        const v = rnd(-1, 1) * w;
        const r = t * len;
        // Graceful outward curl
        const curl = -0.34 * Math.pow(t, 2.1) + zTilt * t;
        const px = ca * r - sa * v;
        const py = sa * r + ca * v + 0.16;
        const pz = curl + 0.06 * Math.cos((v / (maxW || 1)) * Math.PI);
        const speckle = rand() < 0.08 && t > 0.2 && t < 0.72;
        m.pts.push({
          x: px,
          y: py,
          z: pz,
          role: speckle ? 'speckle' : 'primary',
          t,
          s: speckle ? rnd(2.0, 3.0) : rnd(1.3, 2.3)
        });
      }

      // Delicate wispy cross-lines across petal
      for (let k = 0; k < 18; k++) {
        const t = 0.16 + (k / 18) * 0.74;
        const w = maxW * Math.sin(Math.PI * Math.pow(t, 0.68));
        const r = t * len;
        const pz = -0.34 * Math.pow(t, 2.1) + zTilt * t;
        m.lines.push({
          a: { x: ca * r - sa * w, y: sa * r + ca * w + 0.16, z: pz },
          b: { x: ca * r + sa * w, y: sa * r - ca * w + 0.16, z: pz },
          role: 'primary'
        });
      }

      // Golden stamen
      const stLen = 0.56;
      for (let s = 0; s < 24; s++) {
        const t = s / 23;
        m.pts.push({
          x: ca * stLen * t * 0.72,
          y: sa * stLen * t * 0.72 + 0.16,
          z: 0.22 * t + 0.04,
          role: 'accent',
          t,
          s: s > 20 ? 3.5 : 1.5
        });
      }
    }
    return m;
  }

  // 2. SUNFLOWER — dense Fibonacci spiral seed center & layered golden petals
  function buildSunflower() {
    seed = 2202;
    const m = createModel();
    addStem(m, 0.02, -1.18, -0.05, 0, -0.18, 0, 0.04);
    addLeaf(m, 0.02, -0.76, -0.02, -0.45, 0.62, 0.18);
    addLeaf(m, 0.0, -0.68, 0.02, Math.PI + 0.45, 0.58, 0.17);

    // Dense Fibonacci seed disk
    const nSeeds = 900;
    for (let i = 0; i < nSeeds; i++) {
      const t = i / nSeeds;
      const r = 0.34 * Math.sqrt(t);
      const th = i * 2.3999632;
      m.pts.push({
        x: r * Math.cos(th),
        y: r * Math.sin(th) + 0.22,
        z: 0.12 * (1 - t * 0.7),
        role: 'center',
        t,
        s: rnd(1.8, 2.7)
      });
    }

    // Two layers of golden petals
    for (let layer = 0; layer < 2; layer++) {
      const count = 18;
      const offset = layer === 0 ? 0 : Math.PI / count;
      const zOff = layer === 0 ? 0.02 : -0.08;
      for (let p = 0; p < count; p++) {
        const ang = (p / count) * TAU + offset;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        for (let i = 0; i < 120; i++) {
          const t = rand();
          const rad = 0.30 + 0.68 * t;
          const w = 0.13 * Math.sin(Math.PI * Math.pow(t, 0.75));
          const v = rnd(-1, 1) * w;
          m.pts.push({
            x: ca * rad - sa * v,
            y: sa * rad + ca * v + 0.22,
            z: zOff - 0.10 * t * t,
            role: 'primary',
            t,
            s: rnd(1.3, 2.3)
          });
        }
        // Center midrib line
        m.lines.push({
          a: { x: ca * 0.32, y: sa * 0.32 + 0.22, z: zOff },
          b: { x: ca * 0.94, y: sa * 0.94 + 0.22, z: zOff - 0.09 },
          role: 'primary'
        });
      }
    }
    return m;
  }

  // 3. ROSE — tightly spiraled 3D concentric petals with wispy lines
  function buildRose() {
    seed = 3303;
    const m = createModel();
    addStem(m, 0.0, -1.16, -0.04, 0, -0.22, 0, -0.04);
    addLeaf(m, 0.0, -0.74, 0.02, -0.5, 0.54, 0.16);
    addLeaf(m, 0.0, -0.66, -0.02, Math.PI + 0.48, 0.52, 0.16);

    const layers = 8;
    for (let l = 0; l < layers; l++) {
      const f = l / (layers - 1);
      const count = 4 + Math.floor(l * 0.8);
      const baseR = 0.10 + f * 0.52;
      const h = 0.42 + f * 0.12;
      for (let p = 0; p < count; p++) {
        const ang = (p / count) * TAU + l * 0.72;
        const span = (TAU / count) * 0.82;
        let prev = null;
        for (let i = 0; i < 180; i++) {
          const u = rand();
          const v = rand();
          const th = ang + (u - 0.5) * span;
          const flare = Math.pow(v, 1.4) * (0.08 + f * 0.26);
          const rad = baseR + flare;
          const x = rad * Math.cos(th);
          const y = rad * Math.sin(th) * 0.78 + 0.22 + (v - 0.5) * h * 0.28;
          const z = (1 - f) * 0.30 + v * 0.14;
          const pt = { x, y, z, role: 'primary', t: 1 - f * 0.65 + v * 0.25, s: rnd(1.3, 2.3) };
          m.pts.push(pt);
          if (prev && i % 16 === 0) {
            m.lines.push({ a: prev, b: pt, role: 'primary' });
          }
          prev = pt;
        }
      }
    }
    return m;
  }

  // 4. TULIP — tall graceful cupped petals
  function buildTulip() {
    seed = 4404;
    const m = createModel();
    addStem(m, 0.0, -1.16, -0.02, 0, -0.26, 0, 0.03);
    addLeaf(m, -0.02, -1.02, 0.02, Math.PI * 0.36, 0.92, 0.15);
    addLeaf(m, 0.02, -0.98, -0.02, Math.PI * 0.64, 0.88, 0.14);

    const petals = 6;
    for (let p = 0; p < petals; p++) {
      const ang = (p / petals) * TAU;
      const isOuter = p % 2 === 0;
      const radMax = isOuter ? 0.42 : 0.36;
      const zOff = isOuter ? 0.06 : -0.04;
      for (let i = 0; i < 420; i++) {
        const t = rand();
        const u = rnd(-1, 1);
        const cupR = radMax * Math.sin(Math.PI * Math.pow(t, 0.62) * 0.82);
        const th = ang + u * 0.55;
        const x = cupR * Math.cos(th);
        const z = cupR * Math.sin(th) + zOff;
        const y = -0.24 + t * 0.96;
        m.pts.push({
          x,
          y,
          z,
          role: 'primary',
          t,
          s: rnd(1.3, 2.3)
        });
        if (i % 40 === 0 && t > 0.25 && t < 0.85) {
          m.lines.push({
            a: { x: cupR * Math.cos(ang - 0.45), y, z: cupR * Math.sin(ang - 0.45) + zOff },
            b: { x: cupR * Math.cos(ang + 0.45), y, z: cupR * Math.sin(ang + 0.45) + zOff },
            role: 'primary'
          });
        }
      }
    }
    return m;
  }

  MODELS.lily = buildLily();
  MODELS.sunflower = buildSunflower();
  MODELS.rose = buildRose();
  MODELS.tulip = buildTulip();

  function proj(p, rot, w, h) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const rx = p.x * c - p.z * s;
    const rz = p.x * s + p.z * c;
    const sc = (Math.min(w, h) * 1.18) / (2.95 - rz);
    return { x: w * 0.5 + rx * sc, y: h * 0.54 - (p.y + 0.08) * sc, sc };
  }

  window.FlowerScene = {
    draw(ctx, w, h, rot, t, flowerKey, theme) {
      ctx.clearRect(0, 0, w, h);
      const key = MODELS[flowerKey] ? flowerKey : 'lily';
      const model = MODELS[key];
      const th = theme || {
        lily: ['#d946ef', '#f472b6', '#fdf2f8'],
        sunflower: ['#facc15', '#f97316', '#5c2d16'],
        rose: ['#fb7185', '#e11d48', '#ffe4e6'],
        tulip: ['#a855f7', '#c4b5fd', '#ffffff']
      };
      const pal = th[key] || th.lily;

      // Wispy lines
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = pal[1];
      for (let i = 0; i < model.lines.length; i++) {
        const l = model.lines[i];
        const a = proj(l.a, rot, w, h);
        const b = proj(l.b, rot, w, h);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Shaded glowing points
      for (let i = 0; i < model.pts.length; i++) {
        const p = model.pts[i];
        const pr = proj(p, rot, w, h);
        let col = pal[1];
        if (p.role === 'stem') col = p.t > 0.65 ? '#4ade80' : '#15803d';
        else if (p.role === 'accent') col = '#fde047';
        else if (p.role === 'speckle') col = pal[0];
        else if (p.role === 'center') col = th.sunflower ? th.sunflower[2] : '#5c2d16';
        else col = p.t > 0.72 ? pal[2] : (p.t > 0.3 ? pal[1] : pal[0]);

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, p.s * (pr.sc / 195), 0, TAU);
        ctx.fill();
      }
    }
  };
})();
