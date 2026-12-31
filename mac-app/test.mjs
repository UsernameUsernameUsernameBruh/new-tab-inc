// Checks the finished app on a real Mac: opens it, plays, goes offline, restarts, and saves pictures.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const bin = process.argv[2]; fs.mkdirSync('shots', { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open() {
  const p = spawn(bin, ['--remote-debugging-port=9222'], { stdio: 'inherit' });
  for (let i = 0; i < 40; i++) { await wait(1000); try { const b = await chromium.connectOverCDP('http://127.0.0.1:9222'); const pg = b.contexts()[0].pages()[0]; if (pg) return { p, b, pg }; } catch {} }
  throw new Error('app did not open');
}
const log = (...a) => { console.log(...a); fs.appendFileSync('shots/log.txt', a.join(' ') + '\n'); };
let { p, pg } = await open();
await pg.waitForLoadState('load'); await wait(3000);
log('1 home:', pg.url(), '|', await pg.title(), '| cards', await pg.locator('a[href*="play.html"]').count());
await pg.screenshot({ path: 'shots/1-home.png' });
await pg.goto('https://newtabinc.com/play.html?g=lemon-adventure'); await pg.locator('#newGame').click(); await wait(6000);
const f = pg.frames().find((x) => x.url().includes('/games/'));
log('2 lemon:', f?.url(), '| WebGL missing message:', await f?.getByText('WebGL 3D is unavailable').isVisible().catch(() => false));
await pg.screenshot({ path: 'shots/2-lemon.png' });
await pg.evaluate(() => localStorage.setItem('ntiAppTest', 'kept'));
await pg.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; document.body.append(a); a.click(); }); await wait(1500);
log('3 outside link kept app on:', pg.url());
const cdp = await pg.context().newCDPSession(pg);
await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await pg.evaluate(() => { location.href = '/?offline-test'; }).catch(() => {}); await wait(3000);
log('4 offline page:', pg.url().replace(/.*app\.asar/, 'asar'), '|', await pg.locator('h1').innerText().catch(() => 'no h1')); await pg.screenshot({ path: 'shots/4-offline.png' });
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }).catch(() => {});
await pg.locator('button').first().click().catch(() => {}); await wait(5000);
log('5 back online:', pg.url());
p.kill('SIGTERM'); await wait(4000);
({ p, pg } = await open()); await pg.waitForLoadState('load'); await wait(1500);
log('6 save kept after restart:', await pg.evaluate(() => localStorage.getItem('ntiAppTest')));
p.kill('SIGTERM'); process.exit(0);
