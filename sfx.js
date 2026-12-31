// Small synth sound effects. The Sound button on the home page turns them off.
(() => {
  let ctx = null, unlocked = false, lastHover = null;
  const muted = () => { try { return localStorage.getItem('ntiMuted') === '1'; } catch { return false; } };
  function tone(freq, to, length, volume, type = 'sine', delay = 0) {
    if (!unlocked || muted()) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + length + 0.02);
  }
  const sfx = window.NTISfx = {
    hover: () => tone(520, 660, 0.06, 0.025),
    click: () => tone(330, 620, 0.09, 0.07, 'triangle'),
    save: () => { tone(660, 660, 0.1, 0.06, 'triangle'); tone(990, 990, 0.16, 0.06, 'triangle', 0.09); },
    play: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 0.06, 'square', i * 0.06))
  };
  // Browsers only allow sound after the first click or key press
  ['pointerdown', 'keydown'].forEach((n) => addEventListener(n, () => { unlocked = true; }, true));
  const HOVER = '.game-card, .tile-card, .az-list > *, button, .btn-primary';
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest && e.target.closest(HOVER);
    if (el && el !== lastHover) sfx.hover();
    lastHover = el;
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('a, button');
    if (!el) return;
    if (/^save/i.test(el.getAttribute('aria-label') || el.textContent.trim())) sfx.save();
    else if (el.matches('[data-launch], #heroPlayBtn')) sfx.play();
    else sfx.click();
  }, true);
})();
