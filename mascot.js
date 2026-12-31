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
  const torso = make('rect', { x: 84, y: 90, width: 152, height: 122, rx: 22 }, goo);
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
  // svg.grow(d): start as a circle d units wide and turn smoothly into the full mascot
  let born = -1e9, seed = 152;
  svg.grow = (d) => { born = performance.now(); seed = d; frame.draw(born); };
  function draw(now) {
    const t = still ? 0 : now / 1000;
    const u = Math.max(0, Math.min(1, (now - born) / 1100));
    const m = u * u * (3 - 2 * u);                        // body: circle to block
    const k = 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); // limbs: pop out and settle
    const mix = (a, b) => a + (b - a) * m;
    const w = mix(seed, 152), h = mix(seed, 122);
    torso.setAttribute('x', 160 - w / 2); torso.setAttribute('y', 151 - h / 2);
    torso.setAttribute('width', w); torso.setAttribute('height', h); torso.setAttribute('rx', mix(seed / 2, 22));
    if (now - seen > 4000) { tx = Math.sin(t * 0.7) * 0.6; ty = Math.sin(t * 1.1) * 0.25; }
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;
    all.setAttribute('transform', `translate(${x * 7 * m} ${(Math.sin(t * 2) * 7 + y * 5) * m}) rotate(${(x * 4 + Math.sin(t * 1.3) * 1.5) * m} 160 160)`);
    // liquid limbs: chains of drops that sway like water, thin in the neck and round at the tip
    const put = (c, px, py, r) => { c.setAttribute('cx', 160 + (px - 160) * k); c.setAttribute('cy', 151 + (py - 151) * k); c.setAttribute('r', Math.max(0, r * m)); };
    legs.forEach(([lx, cs], i) => cs.forEach((c, j) => {
      const u = j / 8, len = 56 + Math.sin(t * 2.6 + i * 1.7) * 7;
      put(c, lx + Math.sin(t * 2.2 + i * 0.35 - u * 3) * 5 * u, 198 + u * len, j === 8 ? 12.5 : 15 - 5 * Math.sin(u * 2.4));
    }));
    arms.forEach(([side, cs], i) => cs.forEach((c, j) => {
      const u = j / 9;
      put(c, 160 + side * (66 + u * 56), 160 - u * 14 + Math.sin(t * 2.8 + i * 2 - u * 4) * 12 * u, j === 9 ? 17 : 18 - 8 * Math.sin(u * 2.4));
    }));
    drops.forEach(([p, c], i) => put(c, p[0], p[1] + Math.sin(t * 2 + i * 2) * 7, p[2]));
    face.setAttribute('transform', `translate(${x * 32} ${y * 30})`);
    const blink = !still && (t % 4.2) > 4.05;
    eyes.forEach((e) => { e.setAttribute('height', blink ? 8 : 54); e.setAttribute('y', blink ? 147 : 124); e.setAttribute('rx', blink ? 4 : 15); });
  }
  function frame(now) {
    draw(now);
    if (!still) requestAnimationFrame(frame);
  }
  frame.draw = draw;
  requestAnimationFrame(frame);
}

// Grab the mascot and pull: pieces tear off him and fall. Pieces that touch merge into a bigger one.
// Each piece he loses makes him smaller. When all of him is merged into one blob, it flows up and is him again.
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
  const S = 30;          // size of a single piece
  const TOTAL = 6;       // he is made of this many pieces
  let pieces = [], last = 0, running = false, quiet = 0;

  const out = () => pieces.reduce((n, p) => n + (p.stuck ? 0 : p.units), 0);
  const size = () => Math.max(0, 1 - out() / TOTAL);
  const rad = (p) => (S / 2) * Math.sqrt(p.units); // merged pieces keep their total area
  // where he is and how wide he would be at full size (still known after he has vanished)
  const shape = () => { const r = svg.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: svg.parentNode.clientWidth }; };
  const inside = (x, y) => { const me = shape(); return Math.hypot(x - me.x, y - me.y) < me.w * Math.max(0.2, 0.3 * size()); };
  const run = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  // A free piece lives in page coordinates (ox is measured from the middle of the page, wy from its top).
  const mid = () => document.documentElement.clientWidth / 2;
  const freeAt = (x, y) => [...pieces].reverse().find((p) => p.free && Math.hypot(x - p.x, y - p.y) <= rad(p) + 4);
  function release(p, x, y) {
    Object.assign(p, { free: true, x, y, ox: x - mid(), wy: y + scrollY, floor: scrollY + innerHeight - 4, onBar: false, t: 0, tail: [] });
    p.vx = Math.max(-300, Math.min(300, p.vx * 0.3)); p.vy = Math.max(-300, Math.min(300, p.vy * 0.3)); // only a gentle toss
  }
  function grab(p, e) {
    pieces.splice(pieces.indexOf(p), 1); pieces.push(p); // the one in your hand is on top
    Object.assign(p, { id: e.pointerId, held: true, free: false, home: false, hx: e.clientX, hy: e.clientY, sx: e.clientX, sy: e.clientY, t: 0, vx: 0, vy: 0 });
    document.documentElement.style.cursor = 'grabbing';
    run();
  }

  // gravity: pieces fall onto the search bar or the bottom of the screen, and merge when they touch
  function physics(dt) {
    const input = document.getElementById('searchInput'), b = input && input.getBoundingClientRect(), free = pieces.filter((p) => p.free);
    free.forEach((p) => {
      const r = rad(p), top = b ? b.top + scrollY : 0, over = !!b && Math.abs(mid() + p.ox - (b.left + b.width / 2)) <= b.width / 2 + 4;
      const before = p.wy + r;
      p.vy += 1500 * dt; p.wy += p.vy * dt; p.ox += p.vx * dt;
      const edge = Math.max(0, mid() - r);
      if (Math.abs(p.ox) > edge) { p.ox = Math.sign(p.ox) * edge; p.vx *= -0.4; }
      let ground = null;
      if (over && (p.onBar || before <= top + 2) && p.wy + r >= top) ground = top;
      else if (p.wy + r >= p.floor) ground = p.floor;
      p.onBar = over && ground === top;
      if (ground !== null) {
        p.wy = ground - r;
        if (p.vy > 220) { p.vy *= -0.28; p.t = 0; } else p.vy = 0;
        p.vx *= Math.exp(-6 * dt);
      }
    });
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        const a = free[i], c = free[j];
        if (a.gone || c.gone || Math.hypot(a.ox - c.ox, a.wy - c.wy) > rad(a) + rad(c) + 1) continue;
        const [big, small] = a.units >= c.units ? [a, c] : [c, a], n = big.units + small.units, f = small.units / n;
        big.ox += (small.ox - big.ox) * f; big.wy += (small.wy - big.wy) * f;
        big.vx += (small.vx - big.vx) * f; big.vy += (small.vy - big.vy) * f;
        big.floor = Math.max(big.floor, small.floor); big.onBar = big.onBar || small.onBar;
        big.units = n; big.t = 0; small.gone = true;
      }
    }
    if (pieces.some((p) => p.gone)) pieces = pieces.filter((p) => !p.gone);
  }

  // every piece has the same two plain eyes, and they follow the cursor
  let px = 0, py = 0, moved = -1e4;
  const watch = (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); };
  addEventListener('pointermove', watch, { passive: true });
  addEventListener('pointerdown', watch, { passive: true });
  function eyes(p, now) {
    const z = Math.sqrt(p.units);
    let ex = Math.sin(now / 1400) * 0.6, ey = Math.sin(now / 900) * 0.25;
    if (now - moved < 4000) { const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); ex = (dx / d) * k; ey = (dy / d) * k; }
    const h = now % 4200 > 4050 ? 2 : 11;
    g.fillStyle = '#fff';
    [-1, 1].forEach((side) => { g.beginPath(); g.roundRect(p.x + (side * 5.5 - 3 + ex * 5) * z, p.y + (ey * 6 - h / 2) * z, 6 * z, h * z, Math.min(3, h / 2) * z); g.fill(); });
    g.fillStyle = '#ff7a2f';
  }
  function circle(p, now, w = rad(p) * 2, h = rad(p) * 2) {
    g.beginPath(); g.ellipse(p.x, p.y, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.strokeStyle = 'rgba(90,30,0,.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(p.x, p.y, w / 2 - 0.5, h / 2 - 0.5, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    eyes(p, now);
  }

  body.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // don't scroll while pulling him
  addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; if (pieces.some((p) => p.held) || freeAt(t.clientX, t.clientY)) e.preventDefault(); }, { passive: false, capture: true });
  body.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || size() === 0) return;
    e.preventDefault();
    const p = { stuck: true, units: 1, x: e.clientX, y: e.clientY, vx: 0, vy: 0, tail: [] };
    pieces.push(p); grab(p, e);
  });
  addEventListener('pointerdown', (e) => {
    const p = e.button > 0 ? null : freeAt(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault(); e.stopPropagation(); grab(p, e);
  }, true);
  // dragging a piece must not also click whatever is underneath it
  addEventListener('click', (e) => { if (performance.now() < quiet) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('pointermove', (e) => pieces.forEach((p) => { if (p.held && p.id === e.pointerId) { p.hx = e.clientX; p.hy = e.clientY; } }), { passive: true });
  const drop = (e) => {
    pieces.forEach((p) => {
      if (!p.held || p.id !== e.pointerId) return;
      p.held = false; p.t = 0; quiet = performance.now() + 60;
      const x = e.type === 'pointerup' ? e.clientX : p.hx, y = e.type === 'pointerup' ? e.clientY : p.hy;
      // never torn off, or put back inside him: it flows home. Otherwise gravity takes it.
      if (!p.stuck && !inside(x, y)) release(p, x, y); else p.home = true;
    });
    document.documentElement.style.cursor = '';
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000)); last = now;
    const me = shape(), k = Math.min(devicePixelRatio || 1, 2), vw = canvas.clientWidth || innerWidth, vh = canvas.clientHeight || innerHeight;
    canvas.style.display = 'block';
    if (canvas.width !== Math.round(vw * k) || canvas.height !== Math.round(vh * k)) { canvas.width = vw * k; canvas.height = vh * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, vw, vh);
    g.fillStyle = g.strokeStyle = '#ff7a2f'; g.lineCap = 'round';
    const tear = Math.max(22, me.w * size() * 0.24); // how far you pull before a piece rips off
    physics(dt);
    pieces = pieces.filter((p) => {
      p.t += dt;
      const r = rad(p);
      if (p.free) {
        p.x = mid() + p.ox; p.y = p.wy - scrollY;
        const squash = Math.sin(p.t * 20) * 0.18 * Math.exp(-p.t * 7);
        if (p.y > 64 + r) circle(p, now, r * 2 * (1 + squash), r * 2 * (1 - squash)); // otherwise it has scrolled under the header
        // all of him in one blob: it lifts off and flows back up
        if (p.units >= TOTAL && p.t > 0.6) Object.assign(p, { free: false, home: true, t: 0, vx: 0, vy: 0, tail: [] });
        return true;
      }
      if (p.home && p.units >= TOTAL) {
        // the whole of him: glide up to his spot, then grow back into the mascot
        const host = svg.parentNode.getBoundingClientRect(), to = { x: host.left + host.width / 2, y: host.top + host.width * 151 / 320 };
        if (!p.from) p.from = { x: p.x, y: p.y };
        const u = Math.min(1, p.t / 0.85), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        p.x = p.from.x + (to.x - p.from.x) * e; p.y = p.from.y + (to.y - p.from.y) * e;
        const s = Math.sin(Math.PI * e) * 0.22;
        circle(p, now, r * 2 * (1 - s), r * 2 * (1 + s));
        if (u < 1) return true;
        svg.style.transition = 'none'; svg.style.scale = '1';
        svg.grow(r * 2 * 320 / host.width);
        requestAnimationFrame(() => { svg.style.transition = 'scale .25s cubic-bezier(.3,2.2,.5,1)'; });
        return false;
      }
      if (p.held) {
        // the piece follows your finger a little late, like something thick
        const f = 1 - Math.pow(0.0001, dt), ox = p.x, oy = p.y;
        p.x += (p.hx - p.x) * f; p.y += (p.hy - p.y) * f;
        p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt;
        if (p.stuck && Math.hypot(p.hx - p.sx, p.hy - p.sy) > tear) p.stuck = false;
      } else {
        // flowing home: pulled toward him, faster the longer it has been loose
        const pull = 50 + p.t * 200, damp = Math.exp(-15 * dt);
        p.vx = (p.vx + (me.x - p.x) * pull * dt) * damp; p.vy = (p.vy + (me.y - p.y) * pull * dt) * damp;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.tail.push({ x: p.x, y: p.y, t: 0 });
      }
      p.tail.forEach((q) => { q.t += dt; });
      p.tail = p.tail.filter((q) => q.t < 0.18);
      const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1;
      if (!p.held && (d < me.w * 0.18 || p.t > 3)) return false;
      if (p.held && p.stuck) {
        // the neck that still joins it to him, thinning until it tears
        const ux = dx / d, uy = dy / d, ax = me.x + ux * me.w * size() * 0.15, ay = me.y + uy * me.w * size() * 0.15;
        const thin = Math.max(0.25, 1 - Math.hypot(p.hx - p.sx, p.hy - p.sy) / tear), nx = -uy, ny = ux, A = r * 1.1, B = r * 0.9, mx = (ax + p.x) / 2, my = (ay + p.y) / 2;
        g.beginPath();
        g.moveTo(ax + nx * A, ay + ny * A);
        g.quadraticCurveTo(mx + nx * r * 0.7 * thin, my + ny * r * 0.7 * thin, p.x + nx * B, p.y + ny * B);
        g.lineTo(p.x - nx * B, p.y - ny * B);
        g.quadraticCurveTo(mx - nx * r * 0.7 * thin, my - ny * r * 0.7 * thin, ax - nx * A, ay - ny * A);
        g.closePath(); g.fill();
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
      } else {
        for (let i = 1; i < p.tail.length; i++) {
          const a = p.tail[i - 1], b = p.tail[i];
          g.lineWidth = r * 1.6 * (1 - b.t / 0.18);
          g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        }
        if (!p.stuck) circle(p, now);
      }
      return true;
    });
    svg.style.scale = String(size());
    if (!pieces.length) { canvas.style.display = 'none'; running = false; return; }
    requestAnimationFrame(frame);
  }
}
