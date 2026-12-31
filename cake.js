// cake.js — Full unclipped 3D Point-Lines Cake + Proper Text Hierarchy
(function () {
  const TAU = Math.PI * 2;
  let seed = 20270101;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const rnd = (a, b) => a + rand() * (b - a);

  const cakePts = [];
  const cakeLines = [];
  const surfSamples = [];

  function addCakeStand(yTop) {
    for (let i = 0; i < 1900; i++) {
      const r = 1.24 * Math.sqrt(rand());
      const th = rnd(0, TAU);
      const rim = r > 1.08 ? 0.035 : 0;
      const p = {
        x: r * Math.cos(th),
        y: yTop + rim + rnd(-0.008, 0.008),
        z: r * Math.sin(th),
        c: r < 1.06 && rand() < 0.45 ? '#8d6447' : '#f5d08a',
        s: rnd(1.2, 2.2),
        f: 0
      };
      cakePts.push(p);
      if (i % 18 === 0) surfSamples.push(p);
    }
    for (let i = 0; i < 950; i++) {
      const t = rand();
      const th = rnd(0, TAU);
      const y = yTop - 0.02 - t * 0.40;
      const rad = 0.16 + 0.39 * Math.pow(t, 2.3);
      cakePts.push({
        x: rad * Math.cos(th),
        y,
        z: rad * Math.sin(th),
        c: t > 0.45 ? '#d9a45c' : '#7a5234',
        s: rnd(1.2, 2.0),
        f: 0
      });
    }
  }

  function addTier(yBase, rad, h, colA, colB, dripCol, nDrips, nPts) {
    const drops = Array.from({ length: nDrips }, () => h * rnd(0.28, 0.74));
    for (let i = 0; i < nPts; i++) {
      const th = rnd(0, TAU);
      const u = rand();
      const y = yBase + u * h;
      const sec = (th / TAU) * nDrips;
      const frac = sec - Math.floor(sec);
      const lobe = Math.pow(Math.max(0, Math.sin(frac * Math.PI)), 1.65);
      const drop = 0.06 * h + drops[Math.floor(sec) % nDrips] * lobe;
      const inDrip = (h - u * h) < drop;
      const r = rad + (inDrip ? 0.019 : 0) + rnd(-0.005, 0.005);
      const p = {
        x: r * Math.cos(th),
        y,
        z: r * Math.sin(th),
        c: inDrip ? dripCol : (u > 0.5 ? colB : colA),
        s: rnd(1.3, 2.3),
        f: 0
      };
      cakePts.push(p);
      if (i % 24 === 0) surfSamples.push(p);
    }
    for (let i = 0; i < nPts * 0.32; i++) {
      const r = rad * Math.sqrt(rand());
      const th = rnd(0, TAU);
      cakePts.push({
        x: r * Math.cos(th),
        y: yBase + h + rnd(-0.004, 0.004),
        z: r * Math.sin(th),
        c: '#fff6ee',
        s: rnd(1.2, 2.0),
        f: 0
      });
    }
    const pearls = Math.round(rad * 36);
    for (let k = 0; k < pearls; k++) {
      const th = (k / pearls) * TAU;
      for (let j = 0; j < 7; j++) {
        cakePts.push({
          x: (rad + 0.026) * Math.cos(th) + rnd(-0.018, 0.018),
          y: yBase + 0.02 + rnd(-0.016, 0.016),
          z: (rad + 0.026) * Math.sin(th) + rnd(-0.018, 0.018),
          c: '#fff9f2',
          s: 2.0,
          f: 0
        });
      }
    }
  }

  function addCandle(cx, yBase, cz, h) {
    for (let i = 0; i < 280; i++) {
      const t = rand();
      const th = rnd(0, TAU);
      const stripe = Math.sin(t * 20 + th * 2) > 0;
      cakePts.push({
        x: cx + 0.026 * Math.cos(th),
        y: yBase + t * h,
        z: cz + 0.026 * Math.sin(th),
        c: stripe ? '#f472b6' : '#fff7ed',
        s: 1.6,
        f: 0
      });
    }
    for (let i = 0; i < 120; i++) {
      const u = Math.pow(rand(), 0.72);
      const r = 0.038 * Math.sin(Math.PI * Math.pow(u, 0.62)) * Math.sqrt(rand());
      const th = rnd(0, TAU);
      const c = u < 0.25 ? '#7dd3fc' : (u < 0.7 ? '#fde047' : '#fb923c');
      cakePts.push({
        x: cx + r * Math.cos(th),
        y: yBase + h + 0.04 + 0.19 * u,
        z: cz + r * Math.sin(th),
        c,
        s: 2.4,
        f: 1,
        ph: rand() * TAU
      });
    }
  }

  const standY = -0.88;
  addCakeStand(standY);
  addTier(standY + 0.02, 0.92, 0.54, '#9f1239', '#ec4899', '#5c2416', 16, 3800);
  const tY = standY + 0.56;
  addTier(tY, 0.60, 0.44, '#f9a8d4', '#fff1f2', '#f43f5e', 12, 2800);
  const topY = tY + 0.44;

  for (let i = 0; i < 12; i++) {
    const th = (i / 12) * TAU;
    const rx = 0.48 * Math.cos(th);
    const rz = 0.48 * Math.sin(th);
    for (let k = 0; k < 46; k++) {
      const t = k / 46;
      const a = t * TAU * 3.2;
      const r = 0.055 * Math.sqrt(1 - t * 0.8);
      cakePts.push({
        x: rx + r * Math.cos(a),
        y: topY + 0.056 * t,
        z: rz + r * Math.sin(a),
        c: i % 2 ? '#fb7185' : '#fef08a',
        s: 1.8,
        f: 0
      });
    }
  }

  for (let i = 0; i < 5; i++) {
    const frac = i / 4 - 0.5;
    const ang = frac * 1.65;
    addCandle(0.27 * Math.sin(ang), topY, 0.17 * Math.cos(ang), 0.30 + 0.05 * (1 - Math.abs(frac) * 2));
  }

  for (let i = 0; i < 520; i++) {
    const a = surfSamples[Math.floor(rand() * surfSamples.length)];
    const b = surfSamples[Math.floor(rand() * surfSamples.length)];
    if (Math.abs(a.y - b.y) < 0.075 && Math.abs(a.x - b.x) > 0.32) {
      const z = Math.min(a.z, b.z) - rnd(0.2, 0.48);
      cakeLines.push({
        a: { x: a.x, y: a.y, z },
        b: { x: b.x, y: b.y, z },
        c: 'rgba(255, 220, 180, 0.22)'
      });
    }
  }

  // Pulled camera back (3.65) and slightly lower framing so the front stand never clips
  function proj(p, rot, w, h) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const rx = p.x * c - p.z * s;
    const rz = p.x * s + p.z * c;
    const sc = (Math.min(w, h) * 0.96) / (3.65 - rz);
    return { x: w * 0.5 + rx * sc, y: h * 0.59 - (p.y - 0.12) * sc, sc };
  }

  window.CakeScene = {
    draw(ctx, w, h, rot, t, recipientName, accentColor) {
      ctx.clearRect(0, 0, w, h);

      // 1) HAPPY NEW YEAR 2027 on TOP, glowing gradient
      ctx.save();
      ctx.textAlign = 'center';
      const bob = Math.sin(t * 1.5) * 3;
      const topSize = Math.round(Math.min(w, h) * 0.044);
      ctx.font = `700 ${topSize}px "Trebuchet MS", -apple-system, sans-serif`;
      ctx.letterSpacing = '0.18em';
      const grad = ctx.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
      grad.addColorStop(0, '#fde68a');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, accentColor || '#f472b6');
      ctx.fillStyle = grad;
      ctx.shadowColor = accentColor || '#f472b6';
      ctx.shadowBlur = 18;
      ctx.fillText('HAPPY NEW YEAR 2027', w * 0.5, h * 0.11 + bob);

      // 2) Recipient Name BELOW it, large & luminous
      const nameSize = Math.round(Math.min(w, h) * 0.092);
      ctx.font = `italic 800 ${nameSize}px Georgia, "Times New Roman", serif`;
      ctx.fillStyle = '#fff9f2';
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 24;
      ctx.fillText((recipientName || 'YOU').toUpperCase(), w * 0.5, h * 0.205 + bob * 0.7);
      ctx.restore();

      // Wispy lines
      ctx.lineWidth = 0.75;
      for (let i = 0; i < cakeLines.length; i++) {
        const l = cakeLines[i];
        const a = proj(l.a, rot, w, h);
        const b = proj(l.b, rot, w, h);
        ctx.strokeStyle = l.c;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Glowing points
      for (let i = 0; i < cakePts.length; i++) {
        const p = cakePts[i];
        let x = p.x;
        let y = p.y;
        if (p.f === 1) {
          x += Math.sin(t * 9 + p.ph) * 0.012;
          y += Math.cos(t * 11 + p.ph) * 0.016;
        }
        const pr = proj({ x, y, z: p.z }, rot, w, h);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, p.s * (pr.sc / 170), 0, TAU);
        ctx.fill();
      }
    }
  };
})();
