// flowers.js — WebGL 3D Point-Lines Engine (Lily, Sunflower, Rose, Tulip)
(function () {
  const TAU = Math.PI * 2;
  let _s = 20270412;
  const rand = () => { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; };
  const rnd = (a, b) => a + rand() * (b - a);
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const LIGHT = norm([-0.35, 0.55, 0.78]);

  function put(arr, p, c, v, seed, flag) {
    arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
  }

  function hexToRgb(hex) {
    const n = parseInt((hex || '#f472b6').replace('#', ''), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function frame(center, axis) {
    const Z = norm(axis);
    let X = cross([0, 1, 0], Z);
    if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
    X = norm(X);
    const Y = cross(Z, X);
    return {
      pt: (p) => [
        center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
        center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
        center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
      ],
      dir: (p) => [
        X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
        X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
        X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
      ]
    };
  }

  function petalSurface(o) {
    const N = 120, R = new Float32Array(N + 1), Zt = new Float32Array(N + 1), PH = new Float32Array(N + 1);
    let r = 0.03 * o.L, z = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
      R[i] = r; Zt[i] = z; PH[i] = ph;
      r += Math.sin(ph) * o.L / N;
      z += Math.cos(ph) * o.L / N;
    }
    const ca = Math.cos(o.az), sa = Math.sin(o.az);
    const width = (u) => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.78)), 0.72);
    function pos(u, v) {
      const uc = clamp(u, 0, 1), f = uc * N, i = Math.min(N - 1, f | 0), t = f - i;
      const rr = R[i] + (R[i + 1] - R[i]) * t;
      const zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t;
      const ph = PH[i] + (PH[i + 1] - PH[i]) * t;
      const w = width(uc);
      const nr = -Math.cos(ph), nz = Math.sin(ph);
      const tw = o.tw * uc, ct = Math.cos(tw), st = Math.sin(tw);
      const off = w * (-o.k * v * v + o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.3) * v * v * smooth(0.15, 0.6, uc) - 0.09 * Math.exp(-(v * v) / 0.02));
      const sv = v * w;
      const sideAmt = sv * ct - off * st, nAmt = sv * st + off * ct;
      const rad = rr + nr * nAmt, zloc = zz + nz * nAmt, tang = sideAmt + o.bend * uc * uc * o.L;
      return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
    }
    function inner(u) {
      const i = Math.round(clamp(u, 0, 1) * N), ph = PH[i];
      return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
    }
    return { pos, width, inner };
  }

  function addPetalGL(PTS, HAIR, surfSamples, fr, o, mode, nPts, nHair, pal) {
    const S = petalSurface(o);
    const spots = [];
    if (mode === 'lily') {
      for (let i = 0; i < 95; i++) spots.push([0.07 + 0.62 * Math.pow(rand(), 1.25), rnd(-0.8, 0.8), rnd(0.004, 0.011) * o.L]);
    }
    const cDark = hexToRgb(pal[0]), cMid = hexToRgb(pal[1]), cLight = hexToRgb(pal[2]);
    const leafD = [0.10, 0.28, 0.08], leafL = [0.34, 0.58, 0.20];

    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.85), v = rnd(-1, 1), av = Math.abs(v);
      const P = S.pos(u, v), e = 0.004;
      const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      const front = n[2] > 0;
      if (!front) n = [-n[0], -n[1], -n[2]];

      let c;
      if (mode === 'leaf') {
        c = mix3(leafD, leafL, 0.25 + 0.5 * rand() * u);
        if (av < 0.06) c = mix3(c, leafL, 0.6);
      } else {
        c = mix3(cDark, cMid, smooth(0.28, 0.85, av));
        c = mix3(c, cLight, Math.max(smooth(0.78, 1.0, av), smooth(0.84, 1, u) * 0.65));
        if (mode === 'lily') {
          const nect = (1 - smooth(0.12, 0.48, u)) * (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av));
          c = mix3(c, [0.92, 0.84, 0.22], nect);
          const w = S.width(u);
          for (let s = 0; s < spots.length; s++) {
            const sp = spots[s], du = (u - sp[0]) * o.L, dv = (v - sp[1]) * w;
            if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) { c = mix3(c, [0.38, 0.02, 0.14], 0.88); break; }
          }
        }
      }

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.38 + 0.82 * diff) * (0.58 + 0.42 * smooth(0, 0.3, u)) * (0.86 + 0.28 * rand());
      if (rand() < 0.04) sh *= 1.45;
      c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
      put(PTS, W, c, [0, 0, 0], rand(), 0);
      if (i % 16 === 0) surfSamples.push(W);
    }

    for (let i = 0; i < nHair; i++) {
      const u = 0.06 + 0.94 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.45, 0.45), d[1] + rnd(-0.45, 0.45), d[2] + rnd(-0.45, 0.45)]);
      const len = o.L * rnd(0.025, 0.075) * (rand() < 0.08 ? 2.1 : 1) * (mode === 'leaf' ? 0.6 : 1);
      const W = fr.pt(P), V = fr.dir(d).map((x) => x * len);
      const base = mode === 'leaf' ? [0.45, 0.6, 0.3] : mix3(cMid, [1, 1, 1], 0.5);
      const tip = [1, 0.96, 0.98];
      const sd = rand();
      put(HAIR, W, base, V, sd, 0);
      put(HAIR, W, tip, V, sd, 1);
    }
  }

  function addStemGL(PTS, surfSamples, a, ctrl, b, rad) {
    for (let i = 0; i < 2600; i++) {
      const t = rand(), m = 1 - t, th = rnd(0, TAU);
      const c = [0, 1, 2].map((q) => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q]);
      const n = [Math.cos(th), 0, Math.sin(th)];
      const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
      const sh = (0.28 + 0.72 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) * rnd(0.8, 1.15);
      put(PTS, p, [0.22 * sh, 0.46 * sh, 0.14 * sh], [0, 0, 0], rand(), 0);
      if (i % 36 === 0) surfSamples.push(p);
    }
  }

  function buildConn(CONN, surfSamples) {
    const bins = new Map(), bh = 0.025;
    surfSamples.forEach((p, i) => {
      const k = Math.floor(p[1] / bh);
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k).push(i);
    });
    let made = 0, guard = 0;
    while (made < 2800 && guard++ < 80000) {
      const a = surfSamples[(rand() * surfSamples.length) | 0];
      const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
      if (!row) continue;
      const b = surfSamples[row[(rand() * row.length) | 0]], dx = Math.abs(a[0] - b[0]);
      if (dx < 0.22 || dx > 1.35) continue;
      const z = Math.min(a[2], b[2]) - rnd(0.18, 0.46), g = rnd(0.32, 0.88);
      const col = [g, g * 0.94, g * 0.92];
      put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
      put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
      made++;
    }
  }

  function buildFlowerData(flowerKey, pal) {
    _s = 20261110;
    const PTS = [], HAIR = [], CONN = [], surfSamples = [];
    const root = [0.04, -1.9, -0.25];

    if (flowerKey === 'lily') {
      addStemGL(PTS, surfSamples, [0, 0.1, 0], [-0.15, -0.7, -0.15], root, 0.032);
      const fr = frame([0, 0.12, 0.15], [0.06, 0.12, 0.98]);
      const base = 0.25;
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 3; i++) {
          const az = base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.08, 0.08);
          addPetalGL(PTS, HAIR, surfSamples, fr, {
            L: 1.25 * rnd(0.92, 1.05),
            W: 1.25 * (k ? 0.22 : 0.17),
            az, phi0: 0.78, a1: 1.05, a2: 1.7, tw: rnd(-0.6, 0.6), bend: rnd(-0.12, 0.12), k: 0.3, ruf: 0.22, fr: 20, ph: rnd(0, TAU)
          }, 'lily', k ? 6500 : 5200, 320, pal);
        }
      }
      // Stamens
      for (let i = 0; i < 7; i++) {
        const pist = i === 6, a = pist ? 0 : (i * TAU) / 6;
        const len = pist ? 0.9 : 0.72, spread = pist ? 0.1 : 0.34;
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let k = 0; k < 320; k++) {
          const t = rand(), r = spread * len * t * t, z = len * t * (1 - 0.15 * t);
          put(PTS, fr.pt([ca * r, sa * r, z]), pist ? [0.72, 0.85, 0.42] : [0.97, 0.82, 0.24], [0, 0, 0], rand(), 0);
        }
      }
    } else if (flowerKey === 'sunflower') {
      addStemGL(PTS, surfSamples, [0, 0.05, -0.05], [0.12, -0.85, -0.15], root, 0.036);
      const fr = frame([0, 0.18, 0.12], [0, 0.08, 1]);
      for (let i = 0; i < 4200; i++) {
        const t = i / 4200, r = 0.44 * Math.sqrt(t), th = i * 2.3999632;
        const p = fr.pt([r * Math.cos(th), r * Math.sin(th), 0.12 * (1 - t * 0.6)]);
        put(PTS, p, mix3([0.22, 0.10, 0.03], [0.58, 0.30, 0.08], t), [0, 0, 0], rand(), 0);
        if (i % 16 === 0) surfSamples.push(p);
      }
      for (let layer = 0; layer < 2; layer++) {
        const count = 16;
        for (let i = 0; i < count; i++) {
          const az = (i / count) * TAU + (layer ? Math.PI / count : 0);
          addPetalGL(PTS, HAIR, surfSamples, fr, {
            L: 1.08, W: 0.145, az, phi0: 1.48, a1: 0.12, a2: 0.15, tw: 0, bend: 0, k: 0.2, ruf: 0.08, fr: 14, ph: rnd(0, TAU)
          }, 'sun', 1200, 45, pal);
        }
      }
    } else if (flowerKey === 'rose') {
      addStemGL(PTS, surfSamples, [0, 0.0, -0.05], [-0.1, -0.8, -0.15], root, 0.03);
      const fr = frame([0, 0.18, 0.1], [0, 0.15, 0.98]);
      for (let ring = 0; ring < 5; ring++) {
        const count = 4 + ring * 2;
        const phi0 = 0.18 + ring * 0.22;
        for (let i = 0; i < count; i++) {
          const az = (i / count) * TAU + ring * 0.65;
          addPetalGL(PTS, HAIR, surfSamples, fr, {
            L: 0.45 + ring * 0.16, W: 0.26 + ring * 0.06, az, phi0, a1: 0.72, a2: 0.6, tw: rnd(-0.2, 0.2), bend: 0, k: 0.35, ruf: 0.15, fr: 12, ph: rnd(0, TAU)
          }, 'rose', 1300, 40, pal);
        }
      }
    } else {
      // Tulip
      addStemGL(PTS, surfSamples, [0, -0.35, 0], [0.08, -1.0, -0.1], root, 0.032);
      const fr = frame([0, -0.28, 0.05], [0, 0.98, 0.18]);
      for (let i = 0; i < 6; i++) {
        const az = (i / 6) * TAU;
        addPetalGL(PTS, HAIR, surfSamples, fr, {
          L: 1.18, W: 0.34, az, phi0: 0.42, a1: 0.38, a2: -0.45, tw: 0, bend: 0, k: 0.55, ruf: 0.06, fr: 8, ph: 0
        }, 'tulip', 3800, 120, pal);
      }
    }

    buildConn(CONN, surfSamples);
    return { PTS, HAIR, CONN };
  }

  // Dedicated WebGL setup on #bouquetCanvas
  let gl = null, prog = null, loc = {}, U = {}, buffers = null, activeKey = '';

  function initGL(cv) {
    gl = cv.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return false;
    const VS = `
      attribute vec3 aPos, aCol, aVec;
      attribute vec2 aSF;
      uniform mat3 uR;
      uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair;
      varying vec4 vC;
      vec3 flow(vec3 p, float t){
        return vec3(
          sin(p.y*1.9 + t*0.55) + 0.6*sin(p.z*3.1 + p.x*1.3 + t*0.37),
          sin(p.x*2.2 + t*0.47 + 1.7) + 0.6*sin(p.z*2.7 - t*0.41 + p.y*0.9),
          sin(p.x*2.9 + p.y*1.1 + t*0.43) + 0.6*sin(p.y*2.5 - t*0.52)
        );
      }
      void main(){
        float s = aSF.x, tip = aSF.y;
        vec3 p = aPos;
        p += 0.04 * flow(p, uT);
        p += 0.01 * flow(p*3.7 + 4.0, uT*1.9);
        vec3 hv = aVec * uHair * (0.7 + 0.5*sin(uT*1.4 + s*40.0));
        p += tip * hv;
        vec3 q = uR * p;
        float w = 5.6 - q.z;
        gl_Position = vec4(q.x*uF/uAsp, (q.y + 0.14)*uF, (-q.z*0.15 - uBias)*w, w);
        gl_PointSize = uPs * 5.6 / w;
        vC = vec4(aCol, uAlpha * (1.0 - 0.45*tip));
      }`;
    const FS = `precision mediump float; varying vec4 vC; void main(){ gl_FragColor = vC; }`;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    ['aPos', 'aCol', 'aVec', 'aSF'].forEach((n) => (loc[n] = gl.getAttribLocation(prog, n)));
    ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    return true;
  }

  function makeBuf(arr) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    return { b, n: arr.length / 11 };
  }

  function bindBuf(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 44, 0);
    gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, 44, 12);
    gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, 44, 24);
    gl.enableVertexAttribArray(loc.aSF);  gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, 44, 36);
  }

  window.FlowerScene = {
    drawWebGL(cv, rot, t, flowerKey, theme) {
      if (!gl && !initGL(cv)) return;
      const rect = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      gl.viewport(0, 0, cw, ch);

      const pal = (theme && theme[flowerKey]) || ['#d946ef', '#f472b6', '#fdf2f8'];
      const key = `${flowerKey}-${pal.join(',')}`;
      if (key !== activeKey) {
        activeKey = key;
        const data = buildFlowerData(flowerKey, pal);
        buffers = { pts: makeBuf(data.PTS), hair: makeBuf(data.HAIR), conn: makeBuf(data.CONN) };
      }

      const ay = rot, ax = Math.sin(t * 0.25) * 0.08;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
      const asp = cw / ch;

      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(prog);
      gl.uniformMatrix3fv(U.uR, false, R);
      gl.uniform1f(U.uT, t);
      gl.uniform1f(U.uAsp, asp);
      gl.uniform1f(U.uF, Math.min(5.6 / 2.2, (5.6 * asp) / 2.0));
      gl.uniform1f(U.uPs, Math.max(1.8, (Math.min(ch, cw * 1.2) / 900) * 2.6));
      gl.uniform1f(U.uHair, 1.0 + 0.4 * Math.sin(t * 0.55));

      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.uniform1f(U.uAlpha, 1.0);
      gl.uniform1f(U.uBias, 0.0);
      bindBuf(buffers.pts);
      gl.drawArrays(gl.POINTS, 0, buffers.pts.n);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(U.uAlpha, 0.22);
      bindBuf(buffers.conn);
      gl.drawArrays(gl.LINES, 0, buffers.conn.n);
      gl.uniform1f(U.uAlpha, 0.7);
      gl.uniform1f(U.uBias, 0.004);
      bindBuf(buffers.hair);
      gl.drawArrays(gl.LINES, 0, buffers.hair.n);
    }
  };
})();
