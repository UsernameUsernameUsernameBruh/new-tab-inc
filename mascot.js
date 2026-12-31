// NTi Jumper: idles, blinks and watches the cursor. mountJumper(element, frozen)
function mountJumper(el, frozen) {
  const NS = 'http://www.w3.org/2000/svg', O = '#ff7a2f';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 320 320'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'New Tab Inc mascot');
  svg.style.cssText = 'width:100%;height:auto;overflow:visible';
  const make = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const all = make('g', {});
  const f = make('filter', { id: 'nti-goo', x: '-30%', y: '-30%', width: '160%', height: '160%', 'color-interpolation-filters': 'sRGB' }, make('defs', {}));
  make('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 6, result: 'b' }, f);
  make('feColorMatrix', { in: 'b', mode: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11' }, f);
  const goo = make('g', { filter: 'url(#nti-goo)', fill: O }, all);
  make('rect', { x: 84, y: 90, width: 152, height: 122, rx: 22 }, goo);
  const chain = (n) => Array.from({ length: n }, () => make('circle', {}, goo));
  const legs = [99, 140, 180, 221].map((x) => [x, chain(9)]);
  const arms = [-1, 1].map((side) => [side, chain(10)]);
  const drops = [[62, 70, 10], [266, 76, 13], [232, 46, 7]].map((p) => [p, make('circle', { cx: p[0], cy: p[1], r: p[2] }, goo)]);
  const face = make('g', {}, all);
  // each eye is a capsule on a stretchy stalk that reaches toward the cursor
  const stalks = [133, 187].map((cx) => make('line', { x1: cx, y1: 151, x2: cx, y2: 151, stroke: '#fff', 'stroke-width': 30, 'stroke-linecap': 'round' }, face));
  const eyes = [0, 1].map((i) => make('rect', { x: 118 + i * 54, y: 124, width: 30, height: 54, rx: 15, fill: '#fff' }, face));
  el.appendChild(svg);
  const still = frozen || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, x = 0, y = 0, seen = 0;
  const look = (e) => {
    const b = svg.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    tx = (dx / d) * k; ty = (dy / d) * k; seen = performance.now();
  };
  if (!frozen) { addEventListener('pointermove', look, { passive: true }); addEventListener('pointerdown', look, { passive: true }); }
  function frame(now) {
    const t = still ? 0 : now / 1000;
    if (now - seen > 4000) { tx = Math.sin(t * 0.7) * 0.6; ty = Math.sin(t * 1.1) * 0.25; }
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;
    all.setAttribute('transform', `translate(${x * 7} ${Math.sin(t * 2) * 7 + y * 5}) rotate(${x * 4 + Math.sin(t * 1.3) * 1.5} 160 160)`);
    // liquid limbs: chains of drops that sway like water, thin in the neck and round at the tip
    const put = (c, px, py, r) => { c.setAttribute('cx', px); c.setAttribute('cy', py); c.setAttribute('r', r); };
    legs.forEach(([lx, cs], i) => cs.forEach((c, j) => {
      const u = j / 8, len = 56 + Math.sin(t * 2.6 + i * 1.7) * 7;
      put(c, lx + Math.sin(t * 2.2 + i * 0.35 - u * 3) * 5 * u, 198 + u * len, j === 8 ? 12.5 : 15 - 5 * Math.sin(u * 2.4));
    }));
    arms.forEach(([side, cs], i) => cs.forEach((c, j) => {
      const u = j / 9;
      put(c, 160 + side * (66 + u * 56), 160 - u * 14 + Math.sin(t * 2.8 + i * 2 - u * 4) * 12 * u, j === 9 ? 17 : 18 - 8 * Math.sin(u * 2.4));
    }));
    drops.forEach(([p, c], i) => { c.setAttribute('cy', p[1] + Math.sin(t * 2 + i * 2) * 7); });
    face.setAttribute('transform', `translate(${x * 8} ${y * 8})`);
    const blink = !still && (t % 4.2) > 4.05;
    const reach = Math.min(1, Math.hypot(x, y)), ey = y * 44, h = blink ? 8 : 54 - reach * 24;
    eyes.forEach((e, i) => {
      const ex = x * ((i ? x > 0 : x < 0) ? 42 : 22); // the eye on that side reaches further, so they never merge
      e.setAttribute('x', 118 + i * 54 + ex); e.setAttribute('y', 151 - h / 2 + ey); e.setAttribute('height', h); e.setAttribute('rx', blink ? 4 : 15);
      const line = stalks[i];
      line.setAttribute('x2', 133 + i * 54 + ex); line.setAttribute('y2', 151 + ey);
      line.setAttribute('stroke-width', blink ? 8 : 30);
    });
    if (!still) requestAnimationFrame(frame);
  }
  if (still && !frozen) { addEventListener('pointermove', () => requestAnimationFrame(frame), { passive: true }); }
  requestAnimationFrame(frame);
}

// After you scroll, the hero mascot pours out to the left side and floats there.
// He ignores clicks and taps, so he never blocks anything.
function floatJumper(slot) {
  const svg = slot.querySelector('svg');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('div'), trail = document.createElement('canvas');
  box.style.cssText = 'position:fixed;left:0;top:0;z-index:31;pointer-events:none;display:none;will-change:transform';
  trail.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none;display:none';
  trail.setAttribute('aria-hidden', 'true');
  document.body.append(trail, box);
  const g = trail.getContext('2d');
  let out = false, flying = false, start = 0, from = null, last = 0, running = false, px = -1e4, py = -1e4, fade = 1;
  let tail = [], drops = [], prev = null;
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });

  // where he rests: in the empty margin if there is one, else small in the bottom corner
  function dock(t) {
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    const margin = Math.max(0, (vw - 1152) / 2) + 24;
    const bob = calm ? 0 : Math.sin(t * 1.4) * 10, drift = calm ? 0 : Math.sin(t * 0.9) * 4;
    if (margin >= 90) { const w = Math.min(110, margin - 16); return { x: (margin - w) / 2 + drift, y: vh * 0.55 + bob, w, a: 0.95 }; }
    const w = vw < 700 ? 58 : 76;
    return { x: 4 + drift * 0.5, y: vh - w - 14 + bob * 0.6, w, a: 0.8 };
  }
  const home = () => { const r = slot.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, a: 1 }; };

  function check() {
    const want = out ? scrollY > 40 : scrollY > 90;
    if (want === out) return;
    from = flying ? prev : (out ? dock(performance.now() / 1000) : home());
    if (out) from = { x: from.x, y: Math.max(40, from.y), w: from.w, a: from.a };
    if (!out && !flying) { slot.style.height = slot.offsetHeight + 'px'; box.appendChild(svg); box.style.display = 'block'; }
    out = want; flying = true; start = performance.now();
    if (!running) { running = true; last = start; requestAnimationFrame(frame); }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    const to = out ? dock(now / 1000) : home();
    let pos = to, sx = 0, sy = 0;
    if (flying) {
      const u = calm ? 1 : Math.min(1, (now - start) / 950);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const arc = Math.sin(Math.PI * e) * (out ? 90 : -60);
      pos = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e + arc, w: from.w + (to.w - from.w) * e, a: from.a + (to.a - from.a) * e };
      if (u >= 1) flying = false;
    }
    const cx = pos.x + pos.w / 2, cy = pos.y + pos.w * 0.47;
    if (prev) { sx = (cx - (prev.x + prev.w / 2)) / dt; sy = (cy - (prev.y + prev.w * 0.47)) / dt; }
    prev = pos;
    // he turns see-through when the mouse is near, so you can see what is behind him
    fade += ((out && !flying && Math.hypot(px - cx, py - cy) < pos.w ? 0.25 : 1) - fade) * Math.min(1, dt * 10);
    // squash and stretch along the flight path
    const s = flying && !calm ? Math.min(0.45, Math.hypot(sx, sy) / 2600) : 0, ang = Math.atan2(sy, sx);
    box.style.width = pos.w + 'px';
    box.style.opacity = pos.a * fade;
    box.style.transform = `translate(${pos.x}px,${pos.y}px) rotate(${ang}rad) scale(${1 + s},${1 - s * 0.55}) rotate(${-ang}rad)`;
    liquid(cx, cy, pos.w, sx, sy, dt);
    if (!out && !flying) {
      slot.appendChild(svg); slot.style.height = ''; box.style.display = 'none';
      prev = null; tail = []; drops = []; trail.style.display = 'none'; running = false;
      return;
    }
    requestAnimationFrame(frame);
  }

  // the liquid he leaves behind: a tapering orange stream and falling drops
  function liquid(cx, cy, w, sx, sy, dt) {
    if (flying && !calm) {
      tail.push({ x: cx, y: cy + w * 0.08, r: w * 0.2, t: 0 });
      if (Math.random() < 0.6) drops.push({ x: cx + (Math.random() - 0.5) * w * 0.5, y: cy + w * 0.1, vx: sx * 0.15 + (Math.random() - 0.5) * 140, vy: sy * 0.15 - Math.random() * 90, r: w * (0.03 + Math.random() * 0.05), t: 0 });
    }
    tail.forEach((p) => { p.t += dt; });
    tail = tail.filter((p) => p.t < 0.4);
    drops.forEach((d) => { d.t += dt; d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; });
    drops = drops.filter((d) => d.t < 0.7);
    if (!tail.length && !drops.length) { trail.style.display = 'none'; return; }
    trail.style.display = 'block';
    const k = Math.min(devicePixelRatio || 1, 2), vw = trail.clientWidth, vh = trail.clientHeight;
    if (trail.width !== Math.round(vw * k) || trail.height !== Math.round(vh * k)) { trail.width = vw * k; trail.height = vh * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, vw, vh);
    g.fillStyle = g.strokeStyle = '#ff7a2f'; g.lineCap = 'round';
    for (let i = 1; i < tail.length; i++) {
      const a = tail[i - 1], b = tail[i];
      g.lineWidth = 2 * b.r * (1 - b.t / 0.4);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    drops.forEach((d) => { g.beginPath(); g.arc(d.x, d.y, d.r * (1 - d.t / 0.7), 0, Math.PI * 2); g.fill(); });
  }

  addEventListener('scroll', check, { passive: true });
  check();
}
