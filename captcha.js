// The "I am not a robot" box by New Tab Industries. Just for show: it checks nothing and sends nothing.
// Tick it and the site starts. It is shown once per visit (per browser tab).
(function () {
  try { if (sessionStorage.getItem('ntiHuman')) return; } catch (e) { /* storage blocked: just show it */ }

  const css = document.createElement('style');
  css.textContent = `
  #ntiGate{position:fixed;inset:0;z-index:1100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:20px;
    background:radial-gradient(circle at 50% 42%,#241409 0%,#0b0705 55%,#060403 100%);color:#fff7ed;transition:opacity .45s ease;
    font-family:"Instrument Sans",ui-sans-serif,system-ui,sans-serif}
  #ntiGate.gone{opacity:0;pointer-events:none}
  #ntiGate h2{margin:0;font-family:"Bricolage Grotesque",ui-sans-serif,system-ui,sans-serif;font-size:1.5rem;letter-spacing:-.02em;text-align:center}
  .nti-box{display:flex;align-items:center;justify-content:space-between;gap:16px;width:min(340px,100%);padding:16px 16px 16px 18px;box-sizing:border-box;
    border:1px solid rgba(255,238,220,.24);border-radius:18px;background:rgba(22,15,12,.94);box-shadow:0 26px 64px -18px rgba(0,0,0,.88)}
  .nti-check{display:flex;align-items:center;gap:14px;background:none;border:0;padding:0;color:inherit;font:600 1rem/1.3 inherit;font-family:inherit;cursor:pointer;text-align:left}
  .nti-mark{position:relative;flex:0 0 32px;width:32px;height:32px;box-sizing:border-box;border:2px solid rgba(255,238,220,.45);border-radius:10px;background:#0a0807;transition:.2s}
  .nti-check:hover .nti-mark{border-color:#ff7b30}
  .nti-check:focus-visible{outline:2px solid #ff7b30;outline-offset:6px;border-radius:8px}
  .busy .nti-mark{border-radius:50%;border-color:rgba(255,123,48,.25);border-top-color:#ff7b30;background:transparent;animation:ntiSpin .7s linear infinite}
  .ok .nti-mark{background:#ff7b30;border-color:#ff7b30;animation:ntiPop .3s ease}
  .ok .nti-mark::after{content:"";position:absolute;left:9px;top:3px;width:7px;height:16px;border:solid #fff;border-width:0 3.5px 3.5px 0;border-radius:2px;transform:rotate(45deg)}
  .nti-by{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:.62rem;line-height:1.25;color:rgba(255,240,224,.66);text-align:center}
  .nti-by img{width:34px;height:34px}
  @keyframes ntiSpin{to{transform:rotate(360deg)}}
  @keyframes ntiPop{50%{transform:scale(1.18)}}`;
  document.head.appendChild(css);

  const gate = document.createElement('div');
  gate.id = 'ntiGate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'ntiGateTitle');
  gate.innerHTML = `
    <h2 id="ntiGateTitle">Before you jump in</h2>
    <div class="nti-box">
      <button type="button" class="nti-check" role="checkbox" aria-checked="false"><span class="nti-mark" aria-hidden="true"></span>I am not a robot</button>
      <div class="nti-by"><img src="/favicon.svg?v=4" alt=""><span>New Tab<br>Industries</span></div>
    </div>`;
  document.body.appendChild(gate);
  const root = document.documentElement, was = root.style.overflow;
  root.style.overflow = 'hidden';

  // whoever waits on this (the opening animation) starts after the box is ticked
  let pass;
  window.ntiGate = new Promise((done) => { pass = done; });

  const button = gate.querySelector('button');
  // keep the page's keyboard shortcuts quiet while the box is up
  const keys = (e) => {
    e.stopImmediatePropagation();
    if (e.key === 'Tab') { e.preventDefault(); button.focus(); }
  };
  addEventListener('keydown', keys, true);
  button.addEventListener('click', () => {
    if (button.classList.contains('busy') || button.classList.contains('ok')) return;
    button.classList.add('busy');
    setTimeout(() => {
      button.classList.replace('busy', 'ok');
      button.setAttribute('aria-checked', 'true');
      setTimeout(() => {
        try { sessionStorage.setItem('ntiHuman', '1'); } catch (e) { /* not remembered */ }
        removeEventListener('keydown', keys, true);
        root.style.overflow = was;
        gate.classList.add('gone');
        setTimeout(() => gate.remove(), 500);
        pass();
      }, 550);
    }, 1100);
  });
})();
