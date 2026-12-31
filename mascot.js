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
  const eyes = [0, 1].map((i) => make('rect', { x: 118 + i * 54, y: 124, width: 30, height: 54, rx: 15, fill: '#fff' }, face));
  el.appendChild(svg);
  const still = frozen; // the hero keeps moving even with "reduce motion" on: the owner wants him alive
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
    face.setAttribute('transform', `translate(${x * 32} ${y * 30})`);
    const blink = !still && (t % 4.2) > 4.05;
    eyes.forEach((e) => { e.setAttribute('height', blink ? 8 : 54); e.setAttribute('y', blink ? 147 : 124); e.setAttribute('rx', blink ? 4 : 15); });
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// After you scroll, the hero mascot pours out to the left side and floats there.
// Only his body catches the mouse or finger; everything around him clicks through.
function floatJumper(slot) {
  const svg = slot.querySelector('svg');
  const calm = false;
  const box = document.createElement('div'), trail = document.createElement('canvas');
  box.style.cssText = 'position:fixed;left:0;top:0;z-index:31;pointer-events:none;display:none;will-change:transform';
  trail.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none;display:none';
  trail.setAttribute('aria-hidden', 'true');
  document.body.append(trail, box);
  const g = trail.getContext('2d');
  let out = false, flying = false, start = 0, from = null, last = 0, running = false;
  let tail = [], drops = [], prev = null;

  // where he rests: in the empty margin if there is one, else small in the bottom corner
  function dock(t) {
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    const margin = Math.max(0, (vw - 1152) / 2) + 24;
    const bob = calm ? 0 : Math.sin(t * 1.4) * 10, drift = calm ? 0 : Math.sin(t * 0.9) * 4;
    if (margin >= 130) { const w = Math.min(150, margin - 10); return { x: (margin - w) / 2 + drift, y: vh * 0.5 + bob, w, a: 1 }; }
    const w = vw < 700 ? 100 : 130;
    return { x: 2 + drift * 0.5, y: vh - w - 12 + bob * 0.6, w, a: 0.92 };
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
    // squash and stretch along the flight path
    const s = flying && !calm ? Math.min(0.45, Math.hypot(sx, sy) / 2600) : 0, ang = Math.atan2(sy, sx);
    box.style.width = pos.w + 'px';
    box.style.opacity = pos.a;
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

// Grab the mascot and pull: a piece of him stretches off, then flows back into him.
function pullJumper(svg) {
  const body = svg.querySelector('g');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:80;pointer-events:none;display:none';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const g = canvas.getContext('2d');
  svg.style.pointerEvents = 'none';
  svg.style.transition = 'scale .25s cubic-bezier(.3,2.2,.5,1)';
  body.style.cssText = 'pointer-events:visiblePainted;cursor:grab';
  let pieces = [], last = 0, running = false;

  const shape = () => { const r = svg.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.47, w: r.width }; };

  // Pieces dropped on the search bar stay as bricks that snap onto it and onto each other.
  // A brick's place is a grid cell: col counts from the bar's left end, row from its top edge.
  const S = 30;
  const bar = () => document.getElementById('searchInput');
  const seated = () => pieces.filter((p) => p.landed);
  const seat = (p, b) => ({ x: b.left + (p.col + 0.5) * S, y: b.top - (p.row + 0.5) * S });
  const landedAt = (x, y) => pieces.find((p) => p.landed && Math.abs(x - p.x) <= S / 2 && Math.abs(y - p.y) <= S / 2);
  const run = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // the free cell nearest the drop: on the bar itself, or touching a brick that is already there
  function spot(x, y) {
    if (!bar()) return null;
    const b = bar().getBoundingClientRect(), used = new Set(seated().map((q) => q.col + ',' + q.row)), cells = [];
    for (let c = 0; c < Math.floor(b.width / S); c++) cells.push([c, 0]);
    seated().forEach((q) => NEXT.forEach(([dc, dr]) => { if (q.row + dr >= 0) cells.push([q.col + dc, q.row + dr]); }));
    let best = null, near = 56;
    cells.forEach(([col, row]) => {
      const at = seat({ col, row }, b), d = Math.hypot(x - at.x, y - at.y);
      if (!used.has(col + ',' + row) && d < near && at.x > S / 2 && at.x < document.documentElement.clientWidth - S / 2) { best = { col, row }; near = d; }
    });
    return best;
  }
  function land(p, at) {
    Object.assign(p, at, { landed: true, stuck: false, t: 0, tail: [] });
    if (seated().length > 30) { seated()[0].landed = false; settle(); } // the oldest one goes home
  }
  // bricks that no longer connect down to the bar flow back to him
  function settle() {
    const all = seated(), held = new Set(), b = bar().getBoundingClientRect(), cols = Math.floor(b.width / S);
    const queue = all.filter((q) => q.row === 0 && q.col >= 0 && q.col < cols);
    queue.forEach((q) => held.add(q));
    while (queue.length) {
      const q = queue.pop();
      all.forEach((o) => { if (!held.has(o) && Math.abs(o.col - q.col) + Math.abs(o.row - q.row) === 1) { held.add(o); queue.push(o); } });
    }
    all.forEach((o) => { if (!held.has(o)) { o.landed = false; o.t = 0; o.vx = o.vy = 0; } });
  }
  function grab(p, e) {
    const was = p.landed;
    Object.assign(p, { id: e.pointerId, held: true, landed: false, hx: e.clientX, hy: e.clientY, sx: e.clientX, sy: e.clientY, t: 0, vx: 0, vy: 0 });
    if (was) settle();
    document.documentElement.style.cursor = 'grabbing';
    run();
  }

  // every brick has the same two plain eyes, and they follow the cursor
  let px = 0, py = 0, moved = -1e4;
  const watch = (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); };
  addEventListener('pointermove', watch, { passive: true });
  addEventListener('pointerdown', watch, { passive: true });
  function eyes(p, now) {
    let ex = Math.sin(now / 1400) * 0.6, ey = Math.sin(now / 900) * 0.25;
    if (now - moved < 4000) { const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); ex = (dx / d) * k; ey = (dy / d) * k; }
    const h = now % 4200 > 4050 ? 2 : 11;
    g.fillStyle = '#fff';
    [-1, 1].forEach((side) => { g.beginPath(); g.roundRect(p.x + side * 5.5 - 3 + ex * 5, p.y - h / 2 + ey * 6, 6, h, Math.min(3, h / 2)); g.fill(); });
    g.fillStyle = '#ff7a2f';
  }
  function brick(p, now, w = S, h = S) {
    const x = p.x - w / 2, y = p.y - h / 2;
    g.beginPath(); g.roundRect(x + 4, y - 4, 8, 7, 2); g.roundRect(x + w - 12, y - 4, 8, 7, 2); g.fill(); // studs
    g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill();
    g.save(); g.strokeStyle = 'rgba(90,30,0,.55)'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 5.5); g.stroke(); g.restore();
    eyes(p, now);
  }

  body.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // don't scroll while pulling him
  addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; if (landedAt(t.clientX, t.clientY)) e.preventDefault(); }, { passive: false, capture: true });
  body.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    const me = shape();
    const p = { stuck: true, x: e.clientX, y: e.clientY, vx: 0, vy: 0, r: S / 2, tail: [] };
    pieces.push(p); grab(p, e);
  });
  addEventListener('pointerdown', (e) => {
    const p = e.button > 0 ? null : landedAt(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault(); e.stopPropagation(); grab(p, e);
    p.sat = true;
  }, true);
  addEventListener('pointermove', (e) => pieces.forEach((p) => { if (p.held && p.id === e.pointerId) { p.hx = e.clientX; p.hy = e.clientY; } }), { passive: true });
  const drop = (e) => {
    pieces.forEach((p) => {
      if (!p.held || p.id !== e.pointerId) return;
      p.held = false; p.t = 0;
      const tapped = p.sat && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 6; // a tap on a sitting piece sends it home
      p.sat = false;
      const at = e.type === 'pointerup' && !tapped ? spot(e.clientX, e.clientY) : null;
      if (at) { p.x = e.clientX; p.y = e.clientY; land(p, at); }
    });
    document.documentElement.style.cursor = '';
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  // the logo look (white eyes, slightly tilted) with a different expression for each piece
  function face(p, now) {
    const r = p.r, blink = (now / 1000 + p.face * 0.7) % 3.6 < 0.14;
    g.save(); g.translate(p.x, p.y); g.rotate([-0.16, 0.14, 0, -0.1, 0.2, 0.05, -0.22][p.face]);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = r * 0.16; g.lineCap = 'round';
    const eye = (x, w, h) => { const hh = blink ? r * 0.14 : h; g.beginPath(); g.roundRect(x * r - w / 2, -r * 0.08 - hh / 2, w, hh, Math.min(w, hh) / 2); g.fill(); };
    const arc = (x, y, rad, a, b) => { g.beginPath(); g.arc(x * r, y * r, rad * r, a * Math.PI, b * Math.PI); g.stroke(); };
    const W = r * 0.34, H = r * 0.9;
    if (p.face === 0) { eye(-0.3, W, H); eye(0.3, W, H); }                                             // the logo itself
    if (p.face === 1) { eye(-0.3, W, H * 0.8); arc(0.34, 0, 0.2, 1.1, 1.9); arc(0, 0.34, 0.24, 0.15, 0.85); } // wink
    if (p.face === 2) { arc(-0.34, 0, 0.2, 1.1, 1.9); arc(0.34, 0, 0.2, 1.1, 1.9); arc(0, 0.18, 0.34, 0.15, 0.85); } // happy
    if (p.face === 3) { eye(-0.32, r * 0.46, r * 0.46); eye(0.32, r * 0.46, r * 0.46); arc(0, 0.5, 0.14, 0, 2); } // surprised
    if (p.face === 4) { eye(-0.3, W, H); eye(0.32, r * 0.24, H * 0.5); }                              // curious
    if (p.face === 5) { eye(-0.32, r * 0.42, r * 0.16); eye(0.32, r * 0.42, r * 0.16); arc(0, 0.42, 0.14, 0.1, 0.9); } // sleepy
    if (p.face === 6) { eye(-0.3, W, H * 0.6); eye(0.3, W, H * 0.6); g.beginPath(); g.moveTo(-r * 0.6, -r * 0.62); g.lineTo(-r * 0.16, -r * 0.4); g.moveTo(r * 0.6, -r * 0.62); g.lineTo(r * 0.16, -r * 0.4); g.stroke(); } // grumpy
    g.restore();
  }

  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000)); last = now;
    const me = shape(), k = Math.min(devicePixelRatio || 1, 2), vw = canvas.clientWidth || innerWidth, vh = canvas.clientHeight || innerHeight;
    canvas.style.display = 'block';
    if (canvas.width !== Math.round(vw * k) || canvas.height !== Math.round(vh * k)) { canvas.width = vw * k; canvas.height = vh * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, vw, vh);
    g.fillStyle = g.strokeStyle = '#ff7a2f'; g.lineCap = 'round';
    // lower rows are drawn first so upper bricks sit over their studs; loose pieces go on top
    pieces.sort((a, b) => (a.landed ? a.row : 1e3) - (b.landed ? b.row : 1e3));
    pieces = pieces.filter((p) => {
      p.t += dt;
      if (p.landed) {
        // clicks into place with a small squash, then stays glued to the bar while the page scrolls
        const to = seat(p, bar().getBoundingClientRect()), f = p.t > 0.3 ? 1 : 1 - Math.exp(-18 * dt);
        p.x += (to.x - p.x) * f; p.y += (to.y - p.y) * f;
        const squash = Math.sin(p.t * 20) * 0.18 * Math.exp(-p.t * 7);
        if (p.y > 64 + S / 2) brick(p, now, S * (1 + squash), S * (1 - squash)); // never over the header
        return true;
      }
      if (p.held) {
        // the piece follows your finger a little late, like something thick
        const ox = p.x, oy = p.y, f = 1 - Math.pow(0.0001, dt);
        p.x += (p.hx - p.x) * f; p.y += (p.hy - p.y) * f;
        p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt;
      } else {
        // flowing home: pulled toward him, faster the longer it has been loose
        const pull = 50 + p.t * 200;
        p.vx += (me.x - p.x) * pull * dt; p.vy += (me.y - p.y) * pull * dt;
        const damp = Math.exp(-15 * dt); p.vx *= damp; p.vy *= damp;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.tail.push({ x: p.x, y: p.y, t: 0 });
      }
      p.tail.forEach((q) => { q.t += dt; });
      p.tail = p.tail.filter((q) => q.t < 0.18);
      const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1;
      if (!p.held && ((d < me.w * 0.18 && p.t > 0.08) || p.t > 2.5)) return false;
      const snap = me.w * 1.25;
      if (p.held && d > snap) p.stuck = false;
      else if (p.held && d < me.w * 0.3) p.stuck = true; // pushed back in: it joins again
      const inside = d < me.w * 0.24;
      if (p.stuck && p.held && !inside) {
        // the neck: thick at both ends, thinner in the middle the further you pull
        const ux = dx / d, uy = dy / d, ax = me.x + ux * me.w * 0.18, ay = me.y + uy * me.w * 0.18;
        const thin = Math.max(0.12, 1 - d / snap), nx = -uy, ny = ux, A = p.r * 1.05, B = p.r * 0.85, mx = (ax + p.x) / 2, my = (ay + p.y) / 2 + d * 0.04, M = p.r * thin * 0.8;
        g.beginPath();
        g.moveTo(ax + nx * A, ay + ny * A);
        g.quadraticCurveTo(mx + nx * M, my + ny * M, p.x + nx * B, p.y + ny * B);
        g.lineTo(p.x - nx * B, p.y - ny * B);
        g.quadraticCurveTo(mx - nx * M, my - ny * M, ax - nx * A, ay - ny * A);
        g.closePath(); g.fill();
      }
      for (let i = 1; i < p.tail.length; i++) {
        const a = p.tail[i - 1], b = p.tail[i];
        g.lineWidth = 1.7 * p.r * (1 - b.t / 0.18);
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      }
      if (!inside) {
        if (!p.stuck) brick(p, now); // broken off: it is a little brick now
        else { g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r, 0, 0, Math.PI * 2); g.fill(); }
      }
      return true;
    });
    // he is a bit smaller while a piece is off him, and bounces back when it returns
    svg.style.scale = String(1 - Math.min(0.12, pieces.filter((p) => !p.stuck || !p.held).length * 0.04));
    if (!pieces.length) { canvas.style.display = 'none'; running = false; return; }
    requestAnimationFrame(frame);
  }
}
