// QA for the landing page, desktop first with a phone pass: the load, each beat of the theatre, every section settled.
// Fails (exit 1) on console errors, uncaught exceptions, horizontal overflow, or a hero button below the first screen.
// Output: research/qa/
import { chromium } from '/Users/shivanshsingh/Professional/lurq/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'research/qa');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const PORT = 4329;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));
const URL_ = `http://127.0.0.1:${PORT}/index.html`;
const errors = [];
const browser = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell' });
const only = process.argv[2]; // optional: run one pass, e.g. "desk"

const toBeat = (page, p) => page.evaluate(p => {
  const t = document.querySelector('#theatre').getBoundingClientRect().top + scrollY;
  scrollTo(0, t + p * innerHeight);
}, p);
const toEl = (page, sel, block = 'start') => page.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ block: b }), [sel, block]);

async function run(label, opts, plan, file = 'index.html') {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(`[${label}] console: ${m.text()}`); });
  page.on('pageerror', e => errors.push(`[${label}] pageerror: ${e.message}`));
  await page.goto(URL_.replace('index.html', file));
  let clock = 0;
  for (const t of plan.load) {
    await page.waitForTimeout(t - clock); clock = t;
    await page.screenshot({ path: path.join(OUT, `${label}-load-${t}.png`) });
  }
  if (file === 'index.html') {
    const fold = await page.evaluate(() => Math.round(document.querySelector('.hero .btn').getBoundingClientRect().bottom - innerHeight));
    if (fold > 0) errors.push(`[${label}] the hero button is ${fold}px below the first screen`);
  }
  for (const [name, go, ms] of plan.shots) {
    await go(page);
    await page.waitForTimeout(ms);
    await page.screenshot({ path: path.join(OUT, `${label}-${name}.png`) });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) errors.push(`[${label}] horizontal overflow: ${overflow}px`);
  await ctx.close();
}

const desk = {
  load: [200, 700, 1300, 2200, 3600, 7000],
  shots: [
    ...[0.5, 1, 2, 3, 4, 5].map(p => [`beat-${p}`, page => toBeat(page, p), 2000]),
    ['how', page => toEl(page, '#how'), 1500],
    ['card-read', page => toEl(page, '.c-read', 'center'), 4200],
    ['card-inspect', page => toEl(page, '.c-inspect', 'center'), 4200],
    ['card-cheat', page => toEl(page, '.c-cheat', 'center'), 5600],
    ['card-rerun', page => toEl(page, '.c-rerun', 'center'), 6400],
    ['card-sign', page => toEl(page, '.c-sign', 'center'), 6000],
    ['card-sign-end', page => page.waitForTimeout(0), 3600],
    ['card-replay', page => toEl(page, '.c-replay', 'center'), 9500],
    ['scorecard', page => toEl(page, '#scorecard'), 1500],
    ['found', page => toEl(page, '.found', 'center'), 2200],
    ['say-half', page => page.evaluate(() => { const s = document.querySelector('#say'); scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight * .62); }), 900],
    ['honesty', page => toEl(page, '.legend', 'center'), 1500],
    ['pricing', page => toEl(page, '#pricing'), 1500],
    ['calc', page => toEl(page, '.calc', 'center'), 1200],
    ['audit', page => toEl(page, '#audit'), 1500],
    ['footer', page => page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)), 1200],
  ],
};
// The hero on other common desktop viewports: a 13" laptop in Chrome, and a 1080p monitor.
const hero = { load: [7000], shots: [] };
// Reduced motion: the painting must not follow the mouse.
const still = async page => {
  const cam = () => page.$eval('#cam', el => el.style.transform);
  await page.mouse.move(80, 80); await page.waitForTimeout(500);
  const a = await cam();
  await page.mouse.move(1360, 820); await page.waitForTimeout(500);
  if (a !== await cam()) errors.push('[calm] the painting moves with the mouse');
};
const calm = {
  load: [1500],
  shots: [['still', still, 0], ['beat-3', page => toBeat(page, 3), 900], ['how', page => toEl(page, '.c-cheat', 'center'), 900]],
};
// Phone (390x844): one column, the camera off, every card stacked.
const phone = {
  load: [800, 2500],
  shots: [
    ['painting', page => toEl(page, '.stage'), 900],
    ['beat-3', page => toEl(page, '.beat[data-beat="3"]'), 600],
    ['how', page => toEl(page, '#how'), 1200],
    ...['read', 'inspect', 'cheat', 'rerun', 'sign', 'replay'].map(c => [`card-${c}`, page => toEl(page, `.c-${c}`), 9500]),
    ['scorecard', page => toEl(page, '#scorecard'), 1500],
    ['upstream', page => toEl(page, '.upstream', 'center'), 1200],
    ['honesty', page => toEl(page, '#say'), 1500],
    ['legend', page => toEl(page, '.legend'), 1500],
    ['pricing', page => toEl(page, '#pricing'), 1500],
    ['calc', page => toEl(page, '.calc', 'center'), 1200],
    ['audit', page => toEl(page, '#audit'), 1500],
    ['footer', page => page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)), 1200],
  ],
};
// The method page: top and bottom.
const method = { load: [800], shots: [['end', page => page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)), 300]] };

try {
  if (!only || only === 'desk') await run('desk', { viewport: { width: 1440, height: 900 } }, desk);
  if (!only || only === 'lap') await run('lap', { viewport: { width: 1470, height: 830 } }, hero);
  if (!only || only === 'wide') await run('wide', { viewport: { width: 1920, height: 960 } }, hero);
  if (!only || only === 'calm') await run('calm', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, calm);
  if (!only || only === 'phone') await run('phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }, phone);
  if (!only || only === 'method') await run('method', { viewport: { width: 1440, height: 900 } }, method, 'method.html');
} finally {
  await browser.close();
  server.kill();
}
console.log(errors.length ? errors.join('\n') : 'QA: no console errors, no overflow');
process.exit(errors.length ? 1 : 0);
