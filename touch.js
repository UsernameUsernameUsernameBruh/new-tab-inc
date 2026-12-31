// Phone and tablet support for the games. play.html loads this file.
// On a touch screen it shrinks fixed-size games to fit the screen, shows on-screen
// buttons that press the same keys a keyboard would, and turns finger drags into mouse moves.
//
// To set up a game, add a line to GAMES. Every part is optional:
//   fit:  [width, height] the space the game needs. Use 0 for a side that may scroll.
//   pad:  move pad on the left.  'arrows' or 'wasd', then ':' and the directions it needs (l r u d)
//   pad2: a second pad on the right, for two players on one device
//   one:  1 = only one direction at a time (grid games)
//   btn:  buttons on the right, as [label, key] or [label, key, 'hold'] (tap on, tap off)
//         a key can also be 'mouse0' (left click) or 'mouse2' (right click)
//   drag: what a finger does on the game itself:
//         'mouse' = moves and presses the mouse, 'look' = looks around, tap = click,
//         'right' = drags with the right mouse button, 'keys' = looks around with the arrow keys,
//         'swipe' = a swipe presses an arrow key
//   css:  extra styles for the game page on touch screens
//   tip:  a short hint shown when the game starts
(() => {
  const BUILD = 'button,a,input,select,textarea,label,option,[onclick],[role=button]';
  const GAMES = {
    // Arrow or WASD games with a fixed size
    '2048': { fit: [420, 560], drag: 'swipe', tip: 'Swipe to move the tiles' },
    '2d-car-crush-physics': { fit: [830, 740], pad: 'arrows', btn: [['Repair', 'r']] },
    '2d-drone-simulator': { fit: [820, 620], pad: 'arrows:lr', btn: [['Fly', 'ArrowUp']] },
    'acelerator': { fit: [500, 370], css: 'button{font-size:26px;padding:16px 26px;touch-action:none;-webkit-user-select:none;user-select:none}', drag: 'press', tip: 'Hold ACCELERATE to stay in the air' },
    'aero-hockey': { fit: [420, 640], drag: 'mouse', tip: 'Slide your finger to move the paddle' },
    'antivirus-sim': { fit: [830, 530] },
    'block-buster': { drag: 'mouse', tip: 'Slide your finger to move the paddle' },
    'block-jump': { fit: [385, 680], pad: 'arrows:lr' },
    'bomberwoman-e': { fit: [965, 836], pad: 'arrows', one: 1, btn: [['Bomb', ' ']] },
    'books-vs-zondies': { fit: [860, 480] },
    'brickbuster': { fit: [404, 504], pad: 'arrows:lr', btn: [['Launch', ' ']] },
    'bubble-3ir': { fit: [290, 420], pad: 'arrows:lr', btn: [['Shoot', ' ']] },
    'calculator': { fit: [380, 560] },
    'chess-matrian': { fit: [440, 570] },
    'chess-stockbird': { fit: [470, 580] },
    'untitled': { fit: [480, 600] },
    'untitled-2': { fit: [480, 600] },
    'untitled-3': { fit: [480, 600] },
    'stalkerfish-chess': {},
    '5d-chess': { fit: [660, 420] },
    'connect-4': { fit: [390, 560] },
    'cpu-soccer': { fit: [820, 640], tip: 'Tap to push your player away from your finger' },
    'cubeometry-dash': { fit: [815, 415], tip: 'Tap to jump' },
    'dodger': { pad: 'arrows:lr' },
    'dogger-5': { fit: [630, 724], pad: 'arrows', one: 1 },
    'driving-simulator-3d': { pad: 'wasd:lr', btn: [['Brake', 's'], ['Gas', 'w']] },
    'eating-machine': { fit: [430, 580], pad: 'arrows', one: 1 },
    'emoji-kong': { fit: [495, 640], pad: 'arrows', btn: [['Jump', ' ']] },
    'five-nights-at-zondie-s': { fit: [820, 620] },
    'flappy-square': { fit: [412, 612], btn: [['Flap', ' ']], drag: 'space', tip: 'Tap to flap' },
    'foodos': { fit: [520, 490], pad: 'arrows', one: 1 },
    'fruit-ninjaw': { drag: 'mouse', tip: 'Swipe through the food to slice it' },
    'goodle-dino': { fit: [610, 260], btn: [['Jump', ' ']], drag: 'space', tip: 'Tap to jump' },
    'hangout-1-0': { fit: [620, 580], pad: 'arrows' },
    'hangout-1-2': { fit: [1020, 0], pad: 'wasd', btn: [['Hit', ' ']] },
    'infinite-driver': {},
    'ink-paint': { fit: [920, 720], drag: 'mouse' },
    'match': { fit: [450, 500] },
    'minimalistic-delivery': { fit: [392, 340], pad: 'arrows:lr', btn: [['Pick up / Drop', 'ArrowDown']] },
    'missle-defence': { fit: [806, 556], tip: 'Tap where you want to shoot' },
    'no-score-pong': { fit: [754, 590], pad: 'wasd:ud', pad2: 'arrows:ud', tip: 'Left pad: player 1. Right pad: player 2.' },
    'obby-plat-p1-l3': { fit: [820, 420], pad: 'arrows:lr', btn: [['Jump', 'ArrowUp']] },
    'paint-race': { fit: [920, 610], pad: 'wasd', btn: [['Super', ' ']] },
    'parkour': { fit: [900, 500], pad: 'arrows:lr', btn: [['Jump', ' ']] },
    'part-man': { fit: [400, 580], pad: 'arrows', one: 1, btn: [['Pause', 'p'], ['New game', 'n']] },
    'pinball': { fit: [540, 740], btn: [['Launch', ' ']], pad: 'none', flip: 1 },
    'pixel-paint-race': { fit: [730, 680], pad: 'arrows', one: 1 },
    'planet-jumper': { fit: [410, 610], tip: 'Tap to jump' },
    'platformer-game-maker-p1-2': { fit: [720, 480], pad: 'wasd:lru', pad2: 'arrows:lru', tip: 'Left pad: player 1. Right pad: player 2.' },
    'pong-with-music': { fit: [810, 510], drag: 'mouse', tip: 'Slide your finger to move the paddle' },
    'quick-hands-challange': { drag: 'mouse', tip: 'Keep your finger moving on the screen' },
    'slime-lab-21': { fit: [420, 0] },
    'slop-machine': { fit: [400, 440] },
    'snacks-letters': { fit: [520, 0] },
    'snake-game-no-wall-hitbox': { fit: [406, 406], pad: 'arrows', one: 1, drag: 'swipe' },
    'space-shooter': { fit: [612, 640], pad: 'arrows:lr', btn: [['Shoot', ' ']] },
    'spell-cow-animals': {},
    'squario-mario-nintendo-pls-don-t-ban': { fit: [820, 420], pad: 'arrows:lr', btn: [['Run', 'Shift', 'hold'], ['Jump', 'ArrowUp']] },
    'stock-game': { fit: [640, 0] },
    'tag-p2': { fit: [620, 580], pad: 'wasd', pad2: 'arrows', tip: 'Left pad: red player. Right pad: blue player.' },
    'taga': { fit: [516, 580], pad: 'arrows', one: 1, drag: 'swipe' },
    'tentris': { fit: [326, 646], pad: 'arrows:lrd', one: 1, btn: [['Turn', 'ArrowUp']] },
    'tube-connector': { fit: [470, 620] },
    'turbo-tag': { fit: [820, 640], pad: 'wasd', pad2: 'arrows', tip: 'Left pad: player 1. Right pad: player 2.' },
    'whack-o-mud': { fit: [620, 600] },
    'wheel-of-fortune': { fit: [420, 570] },
    'zondie-survival': { fit: [812, 640], pad: 'wasd', tip: 'Tap where you want to shoot' },
    'tag': { fit: [1000, 0], pad: 'wasd', btn: [['Jump', 'w']] },
    'turbotag-zondie-mode': { fit: [760, 0], pad: 'wasd:lr', btn: [['Jump', 'w']] },

    // 3D and bigger games
    'astro-boat-bad': { fit: [460, 400], pad: 'wasd', drag: 'keys', btn: [['Left fist', 'q'], ['Punch', 'e'], ['Suit', 'r'], ['Jump', ' ']], css: '.bottom-dock{display:none!important}' },
    'boblox': { fit: [460, 420], pad: 'arrows:lr', btn: [['Build', 'b'], ['Erase', 'e'], ['Jump', ' ']], drag: 'touch' },
    'boldys-basics': { fit: [460, 480], pad: 'wasd', btn: [['Run', 'Shift', 'hold'], ['Use item', 'f'], ['Item 1', '1'], ['Item 2', '2'], ['Item 3', '3'], ['Open', 'e']], css: '#title-screen{overflow-y:auto;justify-content:flex-start!important;gap:10px}#mobile-controls{display:none!important}' },
    'book-surt': { fit: [400, 400], pad: 'wasd', drag: 'look', btn: [['Take / Put', 'f']], css: '#start-screen{overflow-y:auto;justify-content:flex-start!important}' },
    'five-nights-at-zofred-s': { fit: [600, 460], pad: 'wasd', drag: 'look', btn: [['L door', 'z'], ['R door', 'x'], ['L light', 'c'], ['R light', 'v'], ['Torch', 'f'], ['Refuel', 'e'], ['Run', 'Shift', 'hold'], ['Cameras', 'q']], css: '#hud-overlay .panel-box:has(.badge){display:none!important}' },
    'football': { fit: [760, 440], pad: 'wasd', btn: [['Juke L', 'j'], ['Juke R', 'k'], ['Spin', 'l'], ['Hurdle', 'u'], ['Truck', 'i'], ['Rush', 'e'], ['Run', 'Shift'], ['Snap / Kick', ' ']], css: '#mode-modal{overflow-y:auto;justify-content:safe center!important}' },
    'gta-6-1': { fit: [440, 420], pad: 'wasd', drag: 'touch', btn: [['Car', 'f'], ['Hit', 'v'], ['Shoot', 'q'], ['Run', 'Shift', 'hold'], ['Camera', 'r'], ['Jump', ' ']], css: '#controls-bar{display:none!important}' },
    'horizon-zero-protocol': { fit: [540, 440], pad: 'wasd', drag: 'mouse', btn: [['Aim', 'q', 'hold'], ['Visor', 'ShiftRight'], ['Loot', 'z'], ['Critical', 'f'], ['Weapon', '1234'], ['Roll', 'c'], ['Run', 'Shift', 'hold'], ['Jump', ' '], ['Attack', 'e']], css: '.bottom-row>.panel.mono{display:none!important}' },
    'jscraft': { fit: [600, 520], pad: 'wasd', drag: 'look', target: 'canvas', btn: [['Bag', 'e'], ['Block', '123456789'], ['Down', 'Shift'], ['Break', 'mouse0'], ['Place', 'mouse2'], ['Jump', ' ']] },
    'minecraft-alpha': { fit: [600, 400], pad: 'wasd', drag: 'look', btn: [['Bag', 'e'], ['Block', '123456789'], ['Down', 'Shift'], ['Break', 'mouse0'], ['Place', 'mouse2'], ['Jump', ' ']] },
    'lemon-adventure': { fit: [460, 460], pad: 'wasd', drag: 'right', btn: [['Up', 'e'], ['Down', 'q'], ['Talk', 'f'], ['Upgrades', 'u'], ['Zap', 'j'], ['Beam', ' ']] },
    'lidar-game': { fit: [600, 420], pad: 'wasd', drag: 'look', btn: [['Walls', '1'], ['Radar', '2'], ['Scan', ' '], ['Fire', 'x']] },
    'out-of-law-sugar': { fit: [440, 440], pad: 'wasd', drag: 'touch', btn: [['Map', 'm'], ['Tool', '123'], ['Jump', ' '], ['Use', 'e']] },
    'redstone-studio-pro': { fit: [600, 420], pad: 'wasd', drag: 'mouse', btn: [['Bag', 'i'], ['Item', '123456789'], ['Down', 'Shift'], ['Break', 'q'], ['Place', 'e'], ['Jump', ' ']] },
    'space-flight': { fit: [1000, 600], pad: 'arrows', drag: 'touch', btn: [['Stage', ' ']] },
    'space-flight-2': { fit: [0, 430], tip: 'Drag to fly' },
    'splatpen-3d': { fit: [600, 460], pad: 'wasd', drag: 'right', btn: [['Swim', 'q', 'hold'], ['Jetpack', 'f'], ['Sniper', 'r', 'hold'], ['Blast', 'x'], ['Jump', ' '], ['Shoot', 'e']], css: '.controls-info{display:none!important}' },
    'time-lab': { fit: [700, 660], pad: 'wasd:lrd', btn: [['Dash', 'Shift'], ['Grab', 'e'], ['Throw', 'f'], ['Pulse', 'x'], ['Rewind', 'r'], ['Jump', ' ']], drag: 'touch' },
    'zodes-3d': { fit: [400, 480], pad: 'wasd', drag: 'look', btn: [['Gun', '123'], ['Jump', ' '], ['Shoot', 'mouse0']] },
    'shooter-emh': { drag: 'touch', tip: 'Drag to look, tap to shoot' },
    '3d-printing-game': { fit: [0, 480], drag: 'touch' },
    'portal-playground': { drag: 'touch' },
    'liquid': { drag: 'touch' },
    'home-618-animation-software': { fit: [900, 0], drag: 'touch' },
    'pant': { drag: 'mouse' },
    'pc-builder': { fit: [700, 0] },
    'weblox': { fit: [540, 0] },

    'the-tunnel': { fit: [460, 490] },

    'copy-of-nti-clicker': { fit: [420, 0], css: 'body{overflow-y:auto!important}' },
    'mineswaper': { fit: [430, 0] },
    'malware': { fit: [400, 480] },
    'momo-factory': { fit: [380, 480] },
    'tamagotchi': { fit: [0, 410] },
    'morse-code-lesson': { fit: [0, 390] },
    'motionforge': { fit: [760, 480], drag: 'touch' },
    'copycat-this-game-works-but-not-on-google-sites': { fit: [0, 420] },

    // Bring their own touch controls
    'retro-kart': { fit: [390, 420] },
    'multiplayer-3-0': { fit: [540, 0] },
    'online-game': {},
    'tesla-rodster': {},
    'dino-game': { fit: [600, 420], tip: 'Tap to jump' }
  };

  const NAMES = { ' ': ['Space', 32], Shift: ['ShiftLeft', 16], ShiftRight: ['ShiftRight', 16], Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40] };
  function keyInfo(k) {
    if (NAMES[k]) return { key: k === 'ShiftRight' ? 'Shift' : k, code: NAMES[k][0], num: NAMES[k][1] };
    if (/^\d$/.test(k)) return { key: k, code: 'Digit' + k, num: k.charCodeAt(0) };
    return { key: k, code: 'Key' + k.toUpperCase(), num: k.toUpperCase().charCodeAt(0) };
  }
  const DIRS = { arrows: { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown' }, wasd: { l: 'a', r: 'd', u: 'w', d: 's' } };

  const STYLE = `
  .nt-stage{position:relative;flex:1;min-height:0;min-width:0;overflow:hidden;background:#0d0908}
  .nt-stage iframe{position:absolute;left:0;top:0;width:100%;height:100%;flex:none;transform-origin:0 0}
  .nt-play{flex:1;min-height:0;display:flex}
  .nt-play[hidden]{display:none}
  .nt-pad{display:none;box-sizing:border-box;align-items:center;justify-content:center;background:#15100d;
    touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
  .nt-pad.nt-empty{visibility:hidden}
  .nt-dpad{position:relative;width:148px;height:148px;border-radius:50%;background:#221813;border:1px solid #4a372d;touch-action:none}
  .nt-dpad.nt-lr{height:104px;border-radius:26px}
  .nt-dpad.nt-ud{width:104px;border-radius:26px}
  .nt-dpad i{position:absolute;width:44px;height:44px;margin:-22px;display:flex;align-items:center;justify-content:center;
    font:700 20px system-ui,sans-serif;color:#d9c3b2;border-radius:12px;pointer-events:none}
  .nt-dpad i.on{background:#e8a87c;color:#1a0f09}
  .nt-btns{display:flex;flex-wrap:wrap-reverse;flex-direction:row-reverse;justify-content:center;align-content:center;gap:8px;width:100%}
  .nt-btns button{flex:0 0 auto;min-width:62px;height:52px;padding:0 10px;margin:0;border-radius:16px;border:1px solid #4a372d;background:#221813;color:#fff5ea;
    font:600 13px/1.1 system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none;white-space:normal;max-width:104px}
  .nt-btns button:first-child{background:#5a3a26;border-color:#e8a87c;min-width:78px;height:60px;font-size:15px}
  .nt-btns button.on{background:#e8a87c;border-color:#e8a87c;color:#1a0f09}
  .nt-btns.nt-many button{min-width:50px;height:42px;padding:0 6px;font-size:12px;border-radius:12px;max-width:84px}
  .nt-btns.nt-many button:first-child{min-width:64px;height:46px;font-size:13px}
  .nt-tip{position:absolute;left:50%;top:10px;transform:translateX(-50%);max-width:88%;padding:8px 14px;border-radius:10px;background:#0d0908;color:#fff5ea;
    border:1px solid #4a372d;font:600 14px system-ui,sans-serif;text-align:center;pointer-events:none;transition:opacity .4s;z-index:3}
  @media (orientation:portrait){
    .nt-on .nt-play{display:grid;grid-template:1fr auto/minmax(0,1fr) minmax(0,1fr)}
    .nt-on .nt-stage{grid-column:1/3}
    .nt-on .nt-pad{display:flex;min-height:176px;padding:12px 8px max(12px,env(safe-area-inset-bottom))}
    .nt-on.nt-solo .nt-play{grid-template:1fr auto/minmax(0,1fr)}
    .nt-on.nt-solo .nt-stage{grid-column:1}
    .nt-on.nt-solo .nt-left{display:none}
    .nt-on.nt-solo .nt-pad{min-height:96px}
  }
  @media (orientation:landscape){
    .nt-on .nt-left{order:0}.nt-on .nt-stage{order:1}.nt-on .nt-right{order:2}
    .nt-on .nt-pad{display:flex;width:164px;flex:none;align-items:flex-end;padding:8px 8px max(18px,env(safe-area-inset-bottom))}
    .nt-on .nt-left{padding-left:max(8px,env(safe-area-inset-left));width:calc(156px + max(8px,env(safe-area-inset-left)))}
    .nt-on .nt-right{padding-right:max(8px,env(safe-area-inset-right));width:calc(156px + max(8px,env(safe-area-inset-right)))}
    .nt-on.nt-solo .nt-left{display:none}
  }
  @media (orientation:landscape) and (max-height:520px){
    .nt-touch header{padding:3px max(10px,env(safe-area-inset-left))}
    .nt-touch header button,.nt-touch header a{padding:7px 12px;font-size:.8rem;border-radius:8px}
    .nt-touch h1{font-size:.85rem}
  }
  @media (min-width:700px) and (min-height:700px){
    .nt-dpad{width:190px;height:190px}.nt-dpad.nt-lr{height:120px}.nt-dpad.nt-ud{width:120px}
    .nt-btns button,.nt-btns.nt-many button{min-width:76px;height:58px;font-size:15px;max-width:140px}
    .nt-btns button:first-child,.nt-btns.nt-many button:first-child{min-width:92px;height:68px;font-size:17px}
    .nt-on .nt-pad{align-items:center}
  }
  @media (min-width:700px) and (min-height:700px) and (orientation:landscape){
    .nt-on .nt-left,.nt-on .nt-right{width:212px}
  }
  @media (max-width:480px){.nt-touch header{gap:6px;padding:6px 8px}.nt-touch header button,.nt-touch header a{padding:9px 11px;font-size:.8rem}}
  #pads{display:none}.nt-touch.nt-has #pads{display:block}
  .nt-off #pads{opacity:.55}`;

  window.NTITouch = { init };

  function init(slug, frame) {
    const has = Object.prototype.hasOwnProperty.call(GAMES, slug);
    const game = has ? GAMES[slug] : {};
    const root = document.documentElement;
    const css = document.createElement('style');
    css.textContent = STYLE;
    document.head.append(css);

    // Put the game between the two control areas
    const play = el('div', 'nt-play'), stage = el('div', 'nt-stage'), left = el('div', 'nt-pad nt-left'), right = el('div', 'nt-pad nt-right');
    frame.before(play);
    stage.append(frame);
    play.append(stage, left, right);
    const showPlay = () => { play.hidden = frame.hidden; };
    new MutationObserver(showPlay).observe(frame, { attributes: true, attributeFilter: ['hidden'] });
    showPlay();

    let on = false, padsOn = true, fitted = null;
    const doc = () => { try { return frame.contentDocument; } catch (e) { return null; } };

    // ---- Keys -------------------------------------------------------------
    const down = new Map();
    let last = null, timer = 0;
    function send(type, k, repeat) {
      const d = doc();
      if (!d || !d.body) return;
      if (k.startsWith('mouse')) { if (!repeat) clickCenter(type === 'keydown' ? 'mousedown' : 'mouseup', Number(k[5])); return; }
      const active = d.activeElement;
      if (type === 'keydown' && !repeat && active && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(active.tagName)) active.blur();
      const info = keyInfo(k), W = frame.contentWindow;
      const ev = new W.KeyboardEvent(type, { key: info.key, code: info.code, bubbles: true, cancelable: true, repeat: !!repeat, shiftKey: info.key === 'Shift' && type === 'keydown' });
      for (const p of ['keyCode', 'which']) Object.defineProperty(ev, p, { get: () => info.num });
      ((game.target && d.querySelector(game.target)) || d.body).dispatchEvent(ev);
    }
    function press(k) {
      const n = down.get(k) || 0;
      down.set(k, n + 1);
      if (n) return;
      send('keydown', k);
      // Like a real keyboard, the last key held down repeats
      last = k;
      clearInterval(timer);
      const start = performance.now();
      timer = setInterval(() => { if (performance.now() - start > 380 && down.has(last)) send('keydown', last, true); }, 55);
    }
    function release(k) {
      const n = down.get(k) || 0;
      if (n > 1) { down.set(k, n - 1); return; }
      if (!n) return;
      down.delete(k);
      if (last === k) clearInterval(timer);
      send('keyup', k);
    }
    function releaseAll() {
      for (const k of [...down.keys()]) { down.set(k, 1); release(k); }
      play.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
    }
    addEventListener('blur', () => setTimeout(() => { if (document.hidden) releaseAll(); }, 0));
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

    // ---- On-screen controls -------------------------------------------------
    function makePad(spec) {
      const [set, want] = spec.split(':'), dirs = want || 'lrud', keys = DIRS[set];
      const lr = !/[ud]/.test(dirs), ud = !/[lr]/.test(dirs);
      const pad = el('div', 'nt-dpad' + (lr ? ' nt-lr' : ud ? ' nt-ud' : ''));
      const at = { l: ['17%', '50%', '◀'], r: ['83%', '50%', '▶'], u: ['50%', '17%', '▲'], d: ['50%', '83%', '▼'] }, marks = {};
      for (const c of dirs) { const i = el('i'); i.style.left = at[c][0]; i.style.top = at[c][1]; i.textContent = at[c][2]; pad.append(i); marks[c] = i; }
      let held = '';
      const set2 = (next) => {
        for (const c of held) if (!next.includes(c)) { release(keys[c]); marks[c].classList.remove('on'); }
        for (const c of next) if (!held.includes(c)) { press(keys[c]); marks[c].classList.add('on'); }
        held = next;
      };
      const read = (e) => {
        const b = pad.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / (b.width / 2), y = (e.clientY - b.top - b.height / 2) / (b.height / 2);
        if (lr) return x < 0 ? 'l' : 'r';
        if (ud) return y < 0 ? 'u' : 'd';
        if (Math.hypot(x, y) < 0.2) return '';
        const h = x < 0 ? 'l' : 'r', v = y < 0 ? 'u' : 'd', ax = Math.abs(x), ay = Math.abs(y);
        let out = game.one ? (ax > ay ? h : v) : (ax > ay * 0.42 ? h : '') + (ay > ax * 0.42 ? v : '');
        return [...out].filter((c) => dirs.includes(c)).join('');
      };
      let finger = null;
      pad.addEventListener('pointerdown', (e) => { e.preventDefault(); if (finger !== null) return; finger = e.pointerId; capture(pad, e); set2(read(e)); });
      pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) set2(read(e)); });
      const end = (e) => { if (e.pointerId === finger) { finger = null; set2(''); } };
      pad.addEventListener('pointerup', end);
      pad.addEventListener('pointercancel', end);
      pad.addEventListener('lostpointercapture', end);
      return pad;
    }
    function makeButton([label, key, mode]) {
      const b = el('button');
      b.type = 'button';
      b.textContent = label;
      b.tabIndex = -1;
      let step = 0, finger = null, now = null;
      const cycle = key.length > 1 && /^\d+$/.test(key);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (finger !== null) return;
        finger = e.pointerId;
        capture(b, e);
        if (mode === 'hold') {
          if (now) { release(now); now = null; b.classList.remove('on'); } else { now = key; press(key); b.classList.add('on'); }
          return;
        }
        now = cycle ? key[step = (step + 1) % key.length] : key;
        if (cycle) b.textContent = label + ' ' + now;
        press(now);
        b.classList.add('on');
      });
      const end = (e) => {
        if (e.pointerId !== finger) return;
        finger = null;
        if (mode === 'hold') return;
        // Keep very quick taps down long enough for the game to notice
        const k = now;
        now = null;
        setTimeout(() => release(k), 45);
        b.classList.remove('on');
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener('lostpointercapture', end);
      return b;
    }
    const list = game.btn || [];
    const hasPads = !!(game.pad || game.pad2 || list.length);
    if (game.flip) {
      // Pinball: one flipper under each thumb
      const wrap = (k) => { const w = el('div', 'nt-btns'); w.append(k); return w; };
      left.append(wrap(makeButton(['◀ Flip', 'ArrowLeft'])));
      const w = wrap(makeButton(['Flip ▶', 'ArrowRight']));
      list.forEach((x) => w.append(makeButton(x)));
      right.append(w);
    } else if (hasPads) {
      if (game.pad) left.append(makePad(game.pad));
      if (game.pad2) right.append(makePad(game.pad2));
      else {
        const w = el('div', 'nt-btns' + (list.length > 5 ? ' nt-many' : ''));
        // The last button in the list is the main one, so it goes nearest the thumb
        [...list].reverse().forEach((x) => w.append(makeButton(x)));
        right.append(w);
      }
      if (!list.length && !game.pad2) right.classList.add('nt-empty');
    }
    if (hasPads) root.classList.add('nt-has');
    if (hasPads && !game.pad) root.classList.add('nt-solo');
    if (game.flip) root.classList.remove('nt-solo');
    for (const p of [left, right]) {
      p.addEventListener('contextmenu', (e) => e.preventDefault());
      p.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    }
    const toggle = document.getElementById('pads');
    if (toggle) toggle.addEventListener('click', () => { padsOn = !padsOn; show(); });

    function show() {
      if (!padsOn) releaseAll();
      root.classList.toggle('nt-touch', on);
      root.classList.toggle('nt-on', on && hasPads && padsOn);
      root.classList.toggle('nt-off', !padsOn);
      fit();
    }

    // ---- Screen fitting -----------------------------------------------------
    function fit() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      let s = 1;
      if (on && game.fit) s = Math.min(1, game.fit[0] ? w / game.fit[0] : 1, game.fit[1] ? h / game.fit[1] : 1);
      const next = s < 1 ? [Math.ceil(w / s), Math.ceil(h / s), s].join() : '';
      if (next === fitted) return;
      fitted = next;
      frame.style.width = next ? Math.ceil(w / s) + 'px' : '';
      frame.style.height = next ? Math.ceil(h / s) + 'px' : '';
      frame.style.transform = next ? 'scale(' + s + ')' : '';
    }
    new ResizeObserver(fit).observe(stage);

    // ---- Fingers on the game itself -----------------------------------------
    let mouseAt = null;
    function mouse(type, target, x, y, dx, dy, button, buttons) {
      const W = frame.contentWindow;
      const ev = new W.MouseEvent(type, { bubbles: true, cancelable: true, view: W, clientX: x, clientY: y, screenX: x, screenY: y, button, buttons, detail: 1 });
      Object.defineProperty(ev, 'movementX', { get: () => dx });
      Object.defineProperty(ev, 'movementY', { get: () => dy });
      target.dispatchEvent(ev);
    }
    function clickCenter(type, button) {
      const d = doc(), W = frame.contentWindow, x = W.innerWidth / 2, y = W.innerHeight / 2;
      const t = d.pointerLockElement || d.querySelector('canvas') || d.body;
      mouse(type, t, x, y, 0, 0, button, type === 'mousedown' ? (button === 2 ? 2 : 1) : 0);
    }

    function setUpPage(d) {
      if (d.ntReady) return;
      d.ntReady = true;
      const W = frame.contentWindow;
      const st = d.createElement('style');
      const own = ['mouse', 'look', 'right', 'keys', 'swipe', 'space', 'touch'].includes(game.drag) || hasPads;
      st.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%;touch-action:manipulation}' +
        (own ? 'canvas{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' : '') +
        (hasPads && !(game.fit && game.fit[1] === 0) ? 'body{overscroll-behavior:none;-webkit-user-select:none;user-select:none}' : '') + (game.css || '');
      (d.head || d.documentElement).append(st);
      if (game.drag === 'look') fakeLock(d, W);
      addFingers(d, W);
      tip();
    }
    // Phones have no pointer lock, so act as if the game got it
    function fakeLock(d, W) {
      let locked = null;
      const change = (to) => { locked = to; setTimeout(() => d.dispatchEvent(new W.Event('pointerlockchange')), 0); };
      try { Object.defineProperty(d, 'pointerLockElement', { configurable: true, get: () => locked }); } catch (e) {}
      W.Element.prototype.requestPointerLock = function () { change(this); return Promise.resolve(); };
      W.Document.prototype.exitPointerLock = () => { if (locked) change(null); };
    }
    function addFingers(d, W) {
      const mode = game.drag;
      if (!mode || mode === 'touch') return;
      let id = null, sx = 0, sy = 0, lx = 0, ly = 0, target = null, moved = false, t0 = 0, keys = '';
      const find = (e) => [...e.changedTouches].find((t) => t.identifier === id);
      const lookKeys = (dx, dy) => {
        const next = (dx < -14 ? 'l' : dx > 14 ? 'r' : '') + (dy < -18 ? 'u' : dy > 18 ? 'd' : '');
        for (const c of keys) if (!next.includes(c)) release(DIRS.arrows[c]);
        for (const c of next) if (!keys.includes(c)) press(DIRS.arrows[c]);
        keys = next;
      };
      d.addEventListener('touchstart', (e) => {
        if (!on || id !== null) return;
        const el = e.target;
        if (mode === 'press') {
          // Hold-down buttons that only listen for a mouse
          if (!el.closest('button')) return;
        } else if (el.closest(BUILD) && !el.closest('canvas')) return;
        const t = e.changedTouches[0];
        // A page or menu that scrolls keeps scrolling
        if (mode !== 'press' && !el.closest('canvas') && scrolls(el, W)) return;
        id = t.identifier; sx = lx = t.clientX; sy = ly = t.clientY; target = el; moved = false; t0 = performance.now();
        e.preventDefault();
        if (W.document.activeElement && W.document.activeElement !== d.body && W.document.activeElement.blur) W.document.activeElement.blur();
        if (mode === 'mouse' || mode === 'press') { mouse('mousemove', target, lx, ly, 0, 0, 0, 0); mouse('mousedown', target, lx, ly, 0, 0, 0, 1); }
        else if (mode === 'right') mouse('mousedown', target, lx, ly, 0, 0, 2, 2);
        else if (mode === 'space') press(' ');
      }, { passive: false, capture: true });
      d.addEventListener('touchmove', (e) => {
        const t = find(e);
        if (!t) return;
        e.preventDefault();
        const dx = t.clientX - lx, dy = t.clientY - ly;
        if (Math.hypot(t.clientX - sx, t.clientY - sy) > 9) moved = true;
        lx = t.clientX; ly = t.clientY;
        const over = d.elementFromPoint(lx, ly) || target;
        if (mode === 'mouse') mouse('mousemove', over, lx, ly, dx, dy, 0, 1);
        else if (mode === 'right') mouse('mousemove', target, lx, ly, dx, dy, 0, 2);
        else if (mode === 'look' && moved) mouse('mousemove', d.pointerLockElement || target, lx, ly, dx * 2.2, dy * 2.2, 0, 0);
        else if (mode === 'keys') lookKeys(lx - sx, ly - sy);
        else if (mode === 'swipe' && target) {
          const ax = lx - sx, ay = ly - sy;
          if (Math.max(Math.abs(ax), Math.abs(ay)) > 26) {
            const k = DIRS.arrows[Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'l' : 'r') : (ay < 0 ? 'u' : 'd')];
            press(k); release(k);
            sx = lx; sy = ly;
            if (slug === '2048') target = null; // one move for each swipe
          }
        }
      }, { passive: false, capture: true });
      const end = (e) => {
        if (!find(e)) return;
        id = null;
        if (mode === 'keys') lookKeys(0, 0);
        else if (mode === 'space') { release(' '); return; }
        else if (mode === 'right') mouse('mouseup', target, lx, ly, 0, 0, 2, 0);
        else if (mode === 'mouse' || mode === 'press') mouse('mouseup', d.elementFromPoint(lx, ly) || target, lx, ly, 0, 0, 0, 0);
        if (target && !moved && e.type === 'touchend' && performance.now() - t0 < 600) {
          const t = target;
          if (mode === 'look' || mode === 'right') {
            mouse('mousemove', t, lx, ly, 0, 0, 0, 0);
            mouse('mousedown', t, lx, ly, 0, 0, 0, 1);
            setTimeout(() => { mouse('mouseup', t, lx, ly, 0, 0, 0, 0); }, 60);
          }
          mouse('click', t, lx, ly, 0, 0, 0, 0);
          if (t.tagName === 'CANVAS' && t.tabIndex >= 0) t.focus();
        }
      };
      d.addEventListener('touchend', end, { capture: true });
      d.addEventListener('touchcancel', end, { capture: true });
    }
    function scrolls(e, W) {
      for (; e && e.nodeType === 1; e = e.parentElement) {
        if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(W.getComputedStyle(e).overflowY)) return true;
      }
      return false;
    }
    function tip() {
      if (!game.tip || !on) return;
      stage.querySelectorAll('.nt-tip').forEach((t) => t.remove());
      const t = el('div', 'nt-tip');
      t.textContent = game.tip;
      stage.append(t);
      setTimeout(() => { t.style.opacity = 0; }, 4000);
      setTimeout(() => t.remove(), 4600);
    }

    // The game page can take a while to finish loading, so set it up as soon as it exists
    function look() {
      const d = doc();
      if (on && d && d.body && !d.ntReady && /\/games\//.test(d.URL)) setUpPage(d);
    }
    setInterval(look, 150);
    frame.addEventListener('load', () => { releaseAll(); look(); });

    // Turn on for phones and tablets, or the first time someone uses a finger
    function turnOn() { if (!on) { on = true; show(); look(); } }
    if (matchMedia('(pointer:coarse)').matches) turnOn();
    else {
      show();
      const first = (e) => { if (e.pointerType === 'touch') turnOn(); };
      addEventListener('pointerdown', first, true);
      frame.addEventListener('load', () => { const d = doc(); if (d) d.addEventListener('pointerdown', first, true); });
    }
  }

  function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function capture(e, ev) { try { e.setPointerCapture(ev.pointerId); } catch (x) {} }
})();
