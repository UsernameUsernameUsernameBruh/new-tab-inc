// The "I am not a robot" box by New Tab Industries. Just for fun: it protects nothing and sends nothing.
// Wiggle the mouse (or a finger) in curls before ticking it and you are in. Move straight, or not at all,
// and you get a "find our mascot" puzzle. After 5 misses there is a Skip button.
// It shows on every visit and reload, and half the time when you come back from a game.
// Even a curly mover gets the puzzle now and then.
(function () {
  const nav = performance.getEntriesByType('navigation')[0];
  const comingBack = (nav && nav.type === 'back_forward') || (nav && nav.type === 'navigate' && document.referrer.startsWith(location.origin + '/'));
  try { if (comingBack && sessionStorage.getItem('ntiHuman') && Math.random() < 0.5) return; } catch (e) { /* storage blocked: just show it */ }

  const O = '#ff7a2f', NS = 'http://www.w3.org/2000/svg';
  const css = document.createElement('style');
  css.textContent = `
  #ntiGate{position:fixed;inset:0;z-index:1100;display:flex;overflow:auto;padding:20px;box-sizing:border-box;touch-action:none;
    background:radial-gradient(circle at 50% 42%,#241409 0%,#0b0705 55%,#060403 100%);color:#fff;transition:opacity .45s ease;
    font-family:"Instrument Sans",ui-sans-serif,system-ui,sans-serif;-webkit-user-select:none;user-select:none}
  #ntiGate.gone{opacity:0;pointer-events:none}
  #ntiGate.puzzle{touch-action:manipulation}
  #ntiGate canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
  .nti-wrap{position:relative;margin:auto;width:min(340px,100%)}
  .nti-goo{position:absolute;left:-40px;top:-40px;overflow:visible;pointer-events:none}
  .nti-card{position:relative;box-sizing:border-box;padding:18px}
  .nti-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
  .nti-check{display:flex;align-items:center;gap:14px;background:none;border:0;padding:4px 0;color:#fff;font:700 1.05rem/1.3 inherit;font-family:inherit;cursor:pointer;text-align:left}
  .nti-mark{position:relative;flex:0 0 34px;width:34px;height:34px;box-sizing:border-box;background:#fff;border-radius:46% 54% 50% 50%/52% 46% 54% 48%;animation:ntiBlob 3s ease-in-out infinite}
  .busy .nti-mark{background:transparent;border:4px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ntiSpin .7s linear infinite}
  .ok .nti-mark{animation:ntiPop .3s ease}
  .ok .nti-mark::after{content:"";position:absolute;left:13px;top:6px;width:7px;height:16px;border:solid ${O};border-width:0 4px 4px 0;border-radius:2px;transform:rotate(45deg)}
  .nti-by{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:.62rem;font-weight:700;line-height:1.25;text-align:center}
  .nti-by img{width:34px;height:34px;border-radius:10px;box-shadow:0 0 0 2px #fff}
  .nti-ref{position:relative;width:112px;margin:0 auto -26px;z-index:1;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #fff)}
  .nti-title{margin:4px 0 12px;text-align:center;font-family:"Bricolage Grotesque",ui-sans-serif,system-ui,sans-serif;font-size:1.15rem;font-weight:700;line-height:1.25}
  .nti-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .nti-tile{position:relative;aspect-ratio:1;min-width:0;padding:8px;box-sizing:border-box;border:3px solid transparent;border-radius:18px;background:#120b07;cursor:pointer;overflow:hidden}
  .nti-tile svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
  .nti-tile[aria-pressed="true"]{border-color:#fff;transform:scale(.94)}
  .nti-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;min-height:40px}
  .nti-note{flex:1;font-size:.78rem;font-weight:700}
  .nti-btn{border:0;border-radius:999px;padding:10px 18px;font:700 .9rem inherit;font-family:inherit;cursor:pointer;background:#fff;color:#8a3200}
  .nti-btn.skip{background:#120b07;color:#fff}
  .nti-shake{animation:ntiShake .4s ease}
  #ntiGate button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  @keyframes ntiBlob{50%{border-radius:54% 46% 46% 54%/46% 56% 44% 54%}}
  @keyframes ntiSpin{to{transform:rotate(360deg)}}
  @keyframes ntiPop{50%{transform:scale(1.2)}}
  @keyframes ntiShake{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}`;
  document.head.appendChild(css);

  const gate = document.createElement('div');
  gate.id = 'ntiGate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-label', 'Robot check');
  gate.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="nti-wrap"><div class="nti-card"><div class="nti-row">
      <button type="button" class="nti-check" role="checkbox" aria-checked="false"><span class="nti-mark" aria-hidden="true"></span>I am not a robot</button>
      <div class="nti-by"><img src="/favicon.svg?v=4" alt=""><span>New Tab<br>Industries</span></div>
    </div></div></div>`;
  document.body.appendChild(gate);
  const root = document.documentElement, was = root.style.overflow;
  root.style.overflow = 'hidden';

  // whoever waits on this (the opening animation) starts after the check is passed
  let pass;
  window.ntiGate = new Promise((done) => { pass = done; });
  let open = true;

  const wrap = gate.querySelector('.nti-wrap'), card = gate.querySelector('.nti-card');
  const keys = (e) => e.stopImmediatePropagation(); // keep the page's keyboard shortcuts quiet
  addEventListener('keydown', keys, true);

  // ---- the liquid card: an orange pool whose edge sways, with drops dripping off it ----
  const goo = document.createElementNS(NS, 'svg');
  goo.setAttribute('class', 'nti-goo'); goo.setAttribute('aria-hidden', 'true');
  goo.innerHTML = `<defs><filter id="ntiCardGoo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter></defs>
    <g filter="url(#ntiCardGoo)" fill="${O}"><rect rx="30"/></g>`;
  wrap.insertBefore(goo, card);
  const pool = goo.querySelector('g'), base = pool.querySelector('rect');
  const blobs = Array.from({ length: 30 }, () => pool.appendChild(document.createElementNS(NS, 'circle')));
  const set = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };

  function sway(now) {
    const t = now / 1000, w = card.offsetWidth, h = card.offsetHeight, round = 2 * (w + h);
    set(goo, { width: w + 80, height: h + 130 });
    set(base, { x: 40, y: 40, width: w, height: h });
    goo.style.top = card.offsetTop - 40 + 'px'; // the pool sits under the card, not under the mascot above it
    blobs.forEach((c, i) => {
      if (i >= 26) { // drips falling from the bottom edge
        const k = (t * 0.45 + i * 0.37) % 1;
        set(c, { cx: 40 + w * (0.16 + (i - 26) * 0.23), cy: 40 + h - 8 + k * k * 74, r: 11 * (1 - k * 0.75) });
        return;
      }
      const s = ((i / 26) * round + t * 14) % round;
      let x, y;
      if (s < w) { x = s; y = 0; } else if (s < w + h) { x = w; y = s - w; } else if (s < 2 * w + h) { x = w - (s - w - h); y = h; } else { x = 0; y = h - (s - 2 * w - h); }
      x = Math.max(12, Math.min(w - 12, x)); y = Math.max(12, Math.min(h - 12, y));
      set(c, { cx: 40 + x + Math.sin(t * 2.1 + i * 1.7) * 5, cy: 40 + y + Math.cos(t * 1.7 + i * 2.3) * 5, r: 15 + Math.sin(t * 2.6 + i * 1.3) * 4 });
    });
  }

  // ---- watching the pointer ----
  const canvas = gate.querySelector('canvas'), g = canvas.getContext('2d');
  const path = [];
  const note = (p) => { path.push(p); if (path.length > 600) path.shift(); };
  gate.addEventListener('pointermove', (e) => note({ x: e.clientX, y: e.clientY, t: performance.now() }));
  // a lifted finger ends the stroke, so two taps do not count as a line between them
  gate.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') note(null); });
  gate.addEventListener('pointercancel', () => note(null));

  // curly means the last few seconds of movement kept bending (loops, waves, spirals)
  function curly() {
    const since = performance.now() - 5000;
    let from = null, angle = null, length = 0, turned = 0;
    for (const p of path) {
      if (!p) { from = angle = null; continue; }
      if (p.t < since) continue;
      if (!from) { from = p; continue; }
      const d = Math.hypot(p.x - from.x, p.y - from.y);
      if (d < 14) continue; // ignore hand jitter
      const a = Math.atan2(p.y - from.y, p.x - from.x);
      if (angle !== null) {
        const bend = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
        if (bend < 2.4) turned += bend; // going straight back and forth is not a curl
      }
      angle = a; from = p; length += d;
    }
    return length > 250 && turned > 5.5; // about one full loop
  }

  // the liquid trail that follows the pointer
  function trail(now) {
    const k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = w * k; canvas.height = h * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    g.strokeStyle = O; g.lineCap = 'round';
    for (let i = path.length - 1; i > 0; i--) {
      const a = path[i - 1], b = path[i];
      if (b && now - b.t > 450) break;
      if (!a || !b) continue;
      g.lineWidth = Math.max(0.5, 16 * (1 - Math.max(0, now - b.t) / 450));
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
  }

  (function loop() {
    if (!open) return;
    const now = performance.now();
    sway(now); trail(now);
    requestAnimationFrame(loop);
  })();

  function done() {
    try { sessionStorage.setItem('ntiHuman', '1'); } catch (e) { /* not remembered */ }
    removeEventListener('keydown', keys, true);
    root.style.overflow = was;
    gate.classList.add('gone');
    setTimeout(() => { open = false; gate.remove(); }, 500);
    pass();
  }

  const box = gate.querySelector('.nti-check');
  box.addEventListener('click', () => {
    if (box.classList.contains('busy') || box.classList.contains('ok')) return;
    const human = curly() && Math.random() < 0.5; // half of the curly ones still get the puzzle
    box.classList.add('busy');
    setTimeout(() => {
      if (!human) { puzzle(); return; }
      box.classList.replace('busy', 'ok');
      box.setAttribute('aria-checked', 'true');
      setTimeout(done, 550);
    }, 1100);
  });

  // ---- the puzzle: find our mascot among orange look-alikes ----
  const art = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const DECOYS = {
    // a drawn orange fruit
    orange: () => art(`<defs><radialGradient id="ntiPeel" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#ffc56b"/><stop offset=".55" stop-color="#ff8a24"/><stop offset="1" stop-color="#c24e08"/></radialGradient></defs>
      <circle cx="50" cy="55" r="36" fill="url(#ntiPeel)"/>
      <g fill="#b44a06" opacity=".45">${[[34, 46], [45, 38], [62, 45], [70, 60], [56, 70], [40, 66], [30, 58], [52, 54], [64, 76], [44, 80], [73, 46], [58, 33]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.1"/>`).join('')}</g>
      <path d="M50 21q-1-9 5-13" stroke="#6b4a1f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 17q14-13 28-4-13 13-28 4z" fill="#4f9d3a"/><path d="M55 17q12-5 22-4" stroke="#2f6b22" stroke-width="1.5" fill="none"/>`),
    // our own little squid
    squid: () => art(`<g fill="${O}"><path d="M50 6C68 18 76 34 74 56H26C24 34 32 18 50 6z"/><path d="M31 30L10 40l20 8zM69 30l21 10-20 8z"/>
      ${[31, 44, 57, 70].map((x, i) => `<path d="M${x} 52q${i % 2 ? 9 : -9} 16 0 26t${i < 2 ? -5 : 5} 16" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}</g>
      <circle cx="40" cy="43" r="8" fill="#fff"/><circle cx="60" cy="43" r="8" fill="#fff"/><circle cx="41" cy="44" r="3.5" fill="#1b0f08"/><circle cx="59" cy="44" r="3.5" fill="#1b0f08"/>`),
    // our own pixel critter: a little bug robot with antennae
    critter: () => {
      const rows = ['.x.....x.', '..x...x..', '..xxxxx..', '.xxxxxxx.', 'xxoxxxoxx', 'xxxxxxxxx', '.xxxxxxx.', '..x.x.x..', '.x..x..x.'];
      return art(rows.map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<rect x="${5 + x * 10}" y="${5 + y * 10}" width="10.4" height="10.4" fill="${c === 'o' ? '#1b0f08' : O}"/>`)).join('')).join(''));
    }
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // the site's mascot, drawn by mascot.js (which may still be loading)
  const mascot = (el, still) => {
    if (!window.mountJumper) { setTimeout(() => mascot(el, still), 100); return; }
    mountJumper(el, still);
    el.querySelector('svg').setAttribute('aria-hidden', 'true');
  };

  function puzzle() {
    let misses = 0, solved = false;
    gate.classList.add('puzzle');
    card.innerHTML = `<p class="nti-title">Select every square with me</p><div class="nti-grid"></div>
      <div class="nti-foot"><span class="nti-note" role="status"></span><button type="button" class="nti-btn skip" hidden>Skip</button><button type="button" class="nti-btn verify">Verify</button></div>`;
    // our mascot sits on top of the card, so you know who to look for
    const ref = document.createElement('div');
    ref.className = 'nti-ref';
    wrap.insertBefore(ref, card);
    mascot(ref, false);
    const grid = card.querySelector('.nti-grid'), status = card.querySelector('.nti-note');
    const skip = card.querySelector('.skip'), verify = card.querySelector('.verify');

    function deal() {
      grid.textContent = '';
      shuffle(['me', 'me', 'me', 'orange', 'orange', 'squid', 'squid', 'critter', 'critter']).forEach((kind, i) => {
        const tile = document.createElement('button');
        tile.type = 'button'; tile.className = 'nti-tile'; tile.dataset.kind = kind;
        tile.setAttribute('aria-pressed', 'false');
        tile.setAttribute('aria-label', 'Square ' + (i + 1));
        if (kind === 'me') mascot(tile, true); else tile.innerHTML = DECOYS[kind]();
        tile.addEventListener('click', () => tile.setAttribute('aria-pressed', String(tile.getAttribute('aria-pressed') !== 'true')));
        grid.appendChild(tile);
      });
    }
    deal();

    verify.addEventListener('click', () => {
      if (solved) return;
      const right = [...grid.children].every((t) => (t.getAttribute('aria-pressed') === 'true') === (t.dataset.kind === 'me'));
      if (right) { solved = true; status.textContent = 'That is me!'; setTimeout(done, 700); return; }
      misses++;
      status.textContent = misses >= 5 ? 'Tricky one? You can skip.' : `Not quite, try again (${misses}/5)`;
      skip.hidden = misses < 5;
      wrap.classList.remove('nti-shake'); void wrap.offsetWidth; wrap.classList.add('nti-shake');
      deal();
    });
    skip.addEventListener('click', () => { if (!solved) { solved = true; done(); } });
  }
})();
