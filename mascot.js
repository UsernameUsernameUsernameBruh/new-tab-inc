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
    face.setAttribute('transform', `translate(${x * 20} ${y * 18})`);
    const blink = !still && (t % 4.2) > 4.05;
    eyes.forEach((e) => { e.setAttribute('height', blink ? 8 : 54); e.setAttribute('y', blink ? 147 : 124); e.setAttribute('rx', blink ? 4 : 15); });
    if (!still) requestAnimationFrame(frame);
  }
  if (still && !frozen) { addEventListener('pointermove', () => requestAnimationFrame(frame), { passive: true }); }
  requestAnimationFrame(frame);
}
