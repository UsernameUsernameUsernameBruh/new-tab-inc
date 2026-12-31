// Builds /game/ and /game/NAME/: a shareable page for each standout game, with its own
// title, description and picture for search engines and link previews.
// Add a game to G, put a 1200x630 picture at share/NAME.jpg, then run: node tools/build-game-pages.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), site = 'https://newtabinc.com';
const G = [
  ['mafia', 'Midnight Dossier', 'Mafia against bots, in 3D noir', 'Strategy', 'Take a seat at a table of 4 to 24 players and work out who the Syndicate is before dawn. You play solo against bots that give themselves away through body language, with 15 roles to learn and clues to piece together each night.', 'Mouse or touch'],
  ['retro-collecter', 'Retro Desk Arcade', 'A 3D shelf of playable old consoles', 'Arcade', 'A handheld console sits on a 3D desk, and it really works. Slot in a cartridge, play it on the little screen, earn cash and spend it on more consoles and games for the desk.', 'Mouse, touch or the on-screen D-pad'],
  ['silicon-scope', 'SiliconScope', 'Zoom from a CPU down to a single quark', 'Science', 'Start above a whole processor and keep zooming: cores, logic gates, transistors, atoms, and finally one quark. Change the voltage and clock speed to watch heat and power react, or build your own chip in the sandbox.', 'Mouse or touch'],
  ['press-the-butin', 'The Impossible Button', 'All you have to do is press it', 'Reaction', 'There is one button and it does not want to be pressed. It dodges, it taunts you, and it gets worse every stage. Earn Rage Coins when it escapes and spend them on glue, magnets, freeze rays and black holes.', 'Mouse or touch'],
  ['out-of-law-sugar', 'Underground Sugar Works', 'Run a secret 3D sugar factory', 'Simulation', 'Harvest canes, wash, squeeze, boil, freeze, crush and press them into sugar in a hidden underground factory. Fix the machines when they break, sweep up the waste, and fill your quota before the shift ends.', 'WASD to move, arrow keys to look, E to use, Space to jump'],
  ['lemon-adventure', 'Lemon Saucer 3D', 'Fly a UFO and abduct cows', 'Adventure', 'Fly a lemon-coloured saucer through 10 sectors of open 3D valleys. Beam up cows, including rare golden, diamond and rainbow ones, trade at the Sky Bazaar, and upgrade your ship before the humans shoot it down.', 'WASD to fly, arrow keys to look, Q and E for height, Space for the beam'],
  ['lidar-game', 'Whiteout LiDAR', 'A facility you cannot see until you scan it', 'Action', 'Everything around you is plain white. Fire your scanner to draw the walls as lines, track robots on radar, collect 4 Data Cores and find the exit while cameras hunt for you.', 'WASD to move, arrow keys to look, 1 and 2 to scan, Space for a pulse, X to fire'],
  ['tag', 'Tag Arena', 'Tag for up to 4 players on one screen', 'Multiplayer', 'Fast platform tag for one to four players on the same keyboard, with bots filling the empty spots. Hide in bushes, push crates, ride portals and grab boosts across four maps.', 'WASD, arrow keys, IJKL and TFGH'],
  ['innocent-cooking', 'Short Order', 'Cook every ticket before customers walk out', 'Cooking', 'Tickets pile up fast. Chop on the board, watch the grill and the oven, and plate each dish exactly as written. Take food off in the green band or it burns.', 'Mouse or touch'],
  ['pc-builder', 'RigForge', 'Build PCs for picky clients', 'Simulation', 'Each client has a budget, a frame rate target and a noise limit. Pick the case, board, CPU, cooler, RAM, graphics card and power supply, then switch it on and see whether it passes.', 'Mouse or touch'],
  ['math-billy', 'Arithmetical Billiards', 'Hypnotic billiards on impossible tables', 'Science', 'Release a burst of balls on a table shaped like a stadium, a star, a Penrose room or even a fractal, and watch the trails turn into patterns. You can draw your own table too.', 'Mouse or touch'],
  ['time-lab', 'ChronoDraft 2D', 'A physics sandbox with time portals', 'Sandbox', 'Throw crates through portals, rewind time, switch off gravity and play with 4D shapes. Run around inside your own experiment or build it from conveyors, springs, plates and gates.', 'WASD to move, Space to jump, E to grab, drag to build'],
  ['liquid', 'ElasticFluid', 'Pour liquid and squash soft things', 'Sandbox', 'Pour water, honey or mercury, drop in wobbly cubes, blobs and rings, then stir, cut and squash them. Every slider changes how it behaves.', 'Mouse or touch, 1 to 8 for tools'],
  ['music-maker', 'Twilight Lab', 'Make dreamcore and phonk in your browser', 'Music', 'A step sequencer with ready-made songs to start from and a long list of voices, from music box and kalimba to 808 bass and choir. Change the notes, press play and export what you made.', 'Mouse or touch'],
  ['motionforge', 'MotionForge 2D', 'A free 2D animation studio', 'Creative', 'Draw shapes, add text and particles, pose characters with bones and put it all on a timeline. Runs in the browser with nothing to install, and you can export the result.', 'Mouse and keyboard']
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (o) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="New Tab Inc">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${o.url}">
<meta property="og:image" content="${site}/share/${o.img}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png?v=4" type="image/png" sizes="256x256">
<link rel="stylesheet" href="/game/style.css?v=1">
<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="brand" href="/"><img src="/favicon.svg?v=4" alt="" width="34" height="34">New Tab Inc.</a><a href="/">All 140+ games</a></header>
<main>
${o.body}
</main>
</body>
</html>
`;
const card = (g) => `<a class="card" href="/game/${g[0]}/"><img src="/share/${g[0]}.jpg" alt="" width="1200" height="630" loading="lazy"><b>${esc(g[1])}</b><span>${esc(g[2])}</span></a>`;
const write = (dir, html) => { fs.mkdirSync(path.join(root, dir), { recursive: true }); fs.writeFileSync(path.join(root, dir, 'index.html'), html); };
G.forEach((g, i) => {
  const [slug, name, hook, genre, text, controls] = g, url = `${site}/game/${slug}/`;
  const more = [1, 2, 3].map((k) => card(G[(i + k) % G.length])).join('\n');
  write(`game/${slug}`, page({
    title: `${name}: ${hook} | New Tab Inc`, desc: text.length > 158 ? text.slice(0, 155).replace(/\s+\S*$/, '') + '...' : text, url, img: slug,
    ld: { '@context': 'https://schema.org', '@type': 'VideoGame', name, description: text, url, image: `${site}/share/${slug}.jpg`, genre, gamePlatform: 'Web browser', operatingSystem: 'Any', applicationCategory: 'Game', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: 'New Tab Inc', url: site + '/' } },
    body: `<h1>${esc(name)}</h1>
<p class="hook">${esc(hook)}</p>
<a class="shot" href="/play.html?g=${slug}"><img src="/share/${slug}.jpg" alt="${esc(name)} screenshot" width="1200" height="630"></a>
<a class="play" href="/play.html?g=${slug}">Play free</a>
<p>${esc(text)}</p>
<p class="dim"><b>Controls:</b> ${esc(controls)}<br>Free, no download, no account.</p>
<h2>Try next</h2>
<div class="grid">
${more}
</div>`
  }));
});
write('game', page({
  title: 'Best free browser games on New Tab Inc: no download, no account', desc: 'Fifteen standout free games from New Tab Inc: 3D noir Mafia, a secret sugar factory, a button that dodges you, playable old consoles and more.', url: `${site}/game/`, img: 'home',
  ld: { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: G.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g[1], url: `${site}/game/${g[0]}/` })) },
  body: `<h1>Start with these</h1>
<p class="hook">Our standout games. All free, all in your browser.</p>
<div class="grid">
${G.map(card).join('\n')}
</div>`
}));
// Sitemap: the page of a standout game stands in for its bare file
const sm = path.join(root, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8').replace(/<url><loc>[^<]*\/game\/[^<]*<\/loc><\/url>\n?/g, '');
G.forEach((g) => { x = x.replace(`<url><loc>${site}/games/${g[0]}.html</loc></url>\n`, ''); });
x = x.replace('</urlset>', ['', ...G.map((g) => g[0] + '/')].map((p) => `<url><loc>${site}/game/${p}</loc></url>\n`).join('') + '</urlset>');
fs.writeFileSync(sm, x);
