/* The intro picture: 128 sentences from four clients, plus your own 32, drawn as short bars.
   Each bar has one state per step, and scrolling moves it between neighbouring states.
   How many bars return at each step comes from the real run. Which bars return is random. */
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => t * t * (3 - 2 * t);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const GREY = rgb('#9AA0A6'), YOU = rgb('#3C4043');

/* One entry per sentence. `round` is the round in which it comes back, or Infinity. */
export function makeBars({ clients, rounds, total }) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const per = total / clients.length, bars = [];
  for (let c = 0; c <= clients.length; c++) for (let j = 0; j < per; j++) bars.push({ c, j, len: 0.55 + rnd() * 0.45, r: [rnd(), rnd(), rnd(), rnd()], col: c < clients.length ? rgb(clients[c]) : YOU, round: Infinity });
  const order = bars.filter((b) => b.c < clients.length).map((b) => [rnd(), b]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  let k = 0;
  rounds.forEach((n, r) => { for (let i = 0; i < n; i++) order[k++].round = r + 1; });
  return bars;
}

export function makeScene(cv, bars, { clients, rounds, total }) {
  const g = cv.getContext('2d'), per = total / clients.length;
  let W = 0, H = 0, L = {};
  function resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    const wide = W >= 860 || matchMedia('(min-width:440px) and (max-height:560px)').matches;
    const x = wide ? W * 0.45 : 20, w = wide ? W * 0.51 : W - 40;
    const y = wide ? H * 0.17 : H * 0.45, h = wide ? H * 0.62 : H * 0.42;
    const gap = wide ? 26 : 12, cw = (w - gap * 3) / 4, rows = 16, pitch = (h * 0.52) / rows, bh = Math.max(3, Math.min(9, pitch * 0.56));
    L = { wide, x, y, w, h, gap, cw, pitch, bh, cx: x + w / 2, cy: y + h * 0.84, my: y + h * 0.5, core: { w: Math.min(w * 0.62, 380), h: h * 0.26 } };
  }

  const home = (b) => {
    const half = (L.cw - 5) / 2, col = b.j % 2, row = b.j >> 1;
    if (b.c < 4) return { x: L.x + b.c * (L.cw + L.gap) + col * (half + 5), y: L.y + row * L.pitch, w: half * b.len, h: L.bh };
    const p = L.core.h / 16; // your own block sits below the other four
    return { x: L.cx - L.cw / 2 + col * (half + 5), y: L.cy - L.core.h / 2 + row * p, w: half * b.len, h: Math.min(L.bh, p * 0.6) };
  };
  const core = (b) => {
    const w = L.core.w * (0.3 + 0.4 * b.r[2]), rows = 13;
    const row = Math.floor(b.r[1] * rows);
    return { x: L.cx - L.core.w / 2 + b.r[0] * (L.core.w - w), y: L.cy - L.core.h / 2 + (row * L.core.h) / rows, w, h: (L.core.h / rows) * 0.72, a: 0.26, col: GREY, rot: 0 };
  };
  /* With nothing else on screen, the blended block takes the middle and grows. */
  const alone = (b) => {
    const q = core(b), z = L.wide ? 1.45 : 1.25;
    return { ...q, x: L.cx + (q.x - L.cx) * z, y: L.my + (q.y - L.cy) * z, w: q.w * z, h: q.h * z };
  };
  /* Title screen: four coloured streams running into one grey block. */
  const stream = (b, time) => {
    const tx = L.wide ? W * 0.7 : W * 0.5, ty = L.wide ? H * 0.52 : H * 0.68;
    if (b.c === 4) { const q = core(b); return { ...q, x: q.x - L.cx + tx, y: q.y - L.cy + ty, a: 0.3 }; }
    const u = (b.j / per + b.r[0] / per + time * 0.012) % 1;
    const E = L.wide ? [[W * 0.62, -60], [W + 80, H * 0.1], [W + 80, H * 0.86], [W * 0.6, H + 60]] : [[-60, H * 0.5], [W + 60, H * 0.44], [W + 60, H * 0.88], [-60, H * 0.88]];
    const B = L.wide ? [[W * 0.52, H * 0.32], [W * 0.84, H * 0.1], [W * 0.88, H * 0.74], [W * 0.56, H * 0.8]] : [[W * 0.3, H * 0.52], [W * 0.62, H * 0.52], [W * 0.66, H * 0.86], [W * 0.34, H * 0.86]];
    const [ex, ey] = E[b.c], [bx, by] = B[b.c], v = 1 - u;
    const x = v * v * ex + 2 * v * u * bx + u * u * tx, y = v * v * ey + 2 * v * u * by + u * u * ty;
    const dx = 2 * v * (bx - ex) + 2 * u * (tx - bx), dy = 2 * v * (by - ey) + 2 * u * (ty - by), n = Math.hypot(dx, dy);
    const spread = (b.r[1] - 0.5) * mix(L.wide ? 150 : 80, 60, u), grey = ease(clamp((u - 0.62) / 0.33));
    const w = (L.wide ? 92 : 46) * b.len, h = L.wide ? 10 : 6;
    let rot = Math.atan2(dy, dx); if (rot > Math.PI / 2) rot -= Math.PI; if (rot < -Math.PI / 2) rot += Math.PI;
    return { x: x - (dy / n) * spread - w / 2, y: y + (dx / n) * spread - h / 2, w, h, rot, col: b.col.map((q, i) => mix(q, GREY[i], grey)), a: mix(0.95, 0.3, grey) * clamp(u * 12) * clamp((1 - u) * 14) };
  };
  const DONE = [0, 0, 0, 0, 1, 2, rounds.length]; // rounds finished at each step
  const at = (b, s, time) => {
    if (s === 0) return stream(b, time);
    if (s === 1) return { ...home(b), a: 1, col: b.col, rot: 0 };
    if (s === 2) return alone(b);
    if (b.c === 4) { const q = home(b); return { ...q, x: q.x, y: q.y + H * 0.3, a: 0, col: YOU, rot: 0 }; }
    return b.round <= DONE[s] ? { ...home(b), a: 1, col: b.col, rot: 0 } : s === 3 ? alone(b) : core(b);
  };
  const text = (s, x, y, a, align = 'left', col = '#5F6368') => {
    if (a <= 0) return;
    g.globalAlpha = a; g.fillStyle = col; g.textAlign = align;
    g.font = `500 ${L.wide ? 14 : 13}px "Google Sans Variable", "Google Sans", sans-serif`;
    g.fillText(s, x, y, align === 'center' ? L.w : L.cw);
  };
  const pillShape = (w, h) => { g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill(); };

  function draw(p, time) {
    if (!W) resize();
    g.clearRect(0, 0, W, H);
    const s = Math.min(5, Math.floor(p)), f = clamp((p - s - 0.12) / 0.7);
    const near = (a, z) => clamp((p - a + 0.35) * 4) * clamp((z + 0.35 - p) * 4);

    // Empty places for sentences that have not come back yet.
    const slots = clamp((p - 3) * 2.5);
    if (slots) { g.fillStyle = '#E8EAED'; for (const b of bars) if (b.c < 4) { const q = home(b); g.globalAlpha = slots * 0.75; g.save(); g.translate(q.x, q.y); pillShape(q.w, q.h); g.restore(); } }

    for (const b of bars) {
      const A = at(b, s, time), Z = at(b, s + 1, time), t = ease(clamp((f - b.r[3] * 0.4) / 0.6));
      const w = mix(A.w, Z.w, t), h = mix(A.h, Z.h, t), a = mix(A.a, Z.a, t);
      if (a < 0.01) continue;
      g.globalAlpha = a;
      g.fillStyle = `rgb(${A.col.map((q, i) => Math.round(mix(q, Z.col[i], t))).join()})`;
      g.save();
      g.translate(mix(A.x, Z.x, t) + w / 2, mix(A.y, Z.y, t) + h / 2); g.rotate(mix(A.rot, Z.rot, t)); g.translate(-w / 2, -h / 2);
      pillShape(w, h); g.restore();
    }

    const labels = near(1, 1) + clamp((p - 3) * 2.5);
    for (let c = 0; c < 4; c++) text(L.wide ? `Client ${c + 1}` : `${c + 1}`, L.x + c * (L.cw + L.gap), L.y - 14, clamp(labels), 'left', '#3C4043');
    if (!L.wide) text('Client', L.x, L.y - 32, clamp(labels));
    const ly = L.cy + L.core.h / 2 + 26, my = L.my + L.core.h * (L.wide ? 0.725 : 0.625) + 28;
    text('You', L.cx - L.cw / 2, L.cy - L.core.h / 2 - 12, near(1, 1), 'left', '#3C4043');
    text('The average of all five gradients', L.cx, my, near(2, 2), 'center');
    text('What’s left after you subtract your own', L.cx, my, near(3, 3), 'center');
    text('The gradient, minus every recovered sentence', L.cx, ly, near(4, 6), 'center');
    g.globalAlpha = 1;
  }
  resize();
  return { draw, resize };
}
