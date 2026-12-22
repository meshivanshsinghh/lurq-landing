// Records how a site moves: video of load + scroll, frame contact sheets, and a motion fingerprint.
// Usage: node research/capture.mjs            (all sites)
//        node research/capture.mjs exa hud    (only these)
import { chromium } from '/Users/shivanshsingh/Professional/lurq/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SITES = {
  cesara: ['https://cesara.com/'],
  usejog: ['https://usejog.com/'],
  sisyphus: ['https://sisyphuslabs.ai/'],
  mogura: ['https://mogura.ai/'],
  agentweb: ['https://www.agentweb.us/'],
  opsis: ['https://opsis.app/'],
  exa: ['https://exa.ai/'],
  hud: ['https://www.hud.ai/', 'https://hud.so/'],
  patronus: ['https://www.patronus.ai/'],
  jinko: ['https://jinko.so/', 'https://gojinko.com/'],
  flashdrive: ['https://flashdrive.ai/', 'https://www.flashdrive.dev/', 'https://getflashdrive.com/'],
  maritime: ['https://maritime.sh/'],
  phoneharness: ['https://phoneharness.com/', 'https://www.phone-harness.com/'],
  openhack: ['https://openhack.ai/', 'https://www.openhack.com/', 'https://openhack.dev/'],
  superserve: ['https://superserve.ai/'],
  lark: ['https://uselark.ai/', 'https://trylark.ai/', 'https://getlark.ai/', 'https://lark.inc/'],
  ageospatial: ['https://ageospatial.com/', 'https://ageospatial.ai/'],
  graypass: ['https://graypass.ai/', 'https://www.graypass.com/', 'https://graypass.io/'],
  // Product competitors for the receipt pivot (Dec 19)
  coderabbit: ['https://www.coderabbit.ai/'],
  greptile: ['https://www.greptile.com/'],
  meticulous: ['https://www.meticulous.ai/'],
  chromatic: ['https://www.chromatic.com/'],
  keploy: ['https://keploy.io/'],
  speedscale: ['https://speedscale.com/'],
  signadot: ['https://www.signadot.com/'],
  graphite: ['https://graphite.com/', 'https://graphite.dev/'],
  qodo: ['https://www.qodo.ai/'],
  tusk: ['https://www.usetusk.ai/'],
};

const OUT = path.resolve('research/sites');
const W = 1440, H = 900;
const only = process.argv.slice(2);
const names = Object.keys(SITES).filter(n => !only.length || only.includes(n));

const fingerprint = () => {
  const scripts = [...document.scripts].map(s => s.src).filter(Boolean);
  const any = re => scripts.some(s => re.test(s));
  const gen = document.querySelector('meta[name=generator]')?.content || '';
  const libs = {
    gsap: !!window.gsap || any(/gsap/i), scrollTrigger: !!window.ScrollTrigger || any(/ScrollTrigger/i),
    lenis: !!window.Lenis || !!window.lenis || document.documentElement.className.includes('lenis') || any(/lenis/i),
    three: !!window.THREE || any(/three/i), framer: /framer/i.test(gen) || !!document.querySelector('[data-framer-name]'),
    webflow: /webflow/i.test(gen) || !!window.Webflow, next: !!window.__NEXT_DATA__ || any(/\/_next\//),
    unicornStudio: !!window.UnicornStudio || !!document.querySelector('[data-us-project]') || any(/unicorn/i),
    spline: !!document.querySelector('spline-viewer') || any(/spline/i), rive: any(/rive/i) || !!document.querySelector('canvas[class*=rive]'),
    lottie: !!window.lottie || !!document.querySelector('lottie-player,dotlottie-player,[data-lottie],[data-animation-type=lottie]') || any(/lottie/i),
  };
  const keyframes = new Set(); const cssFlags = new Set(); let cssLen = 0;
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { cssFlags.add('cross-origin-sheet'); continue; }
    const walk = rs => { for (const r of rs) {
      if (r.type === CSSRule.KEYFRAMES_RULE) keyframes.add(r.name + ': ' + [...r.cssRules].map(k => k.keyText + '{' + k.style.cssText.slice(0, 90) + '}').join(' ').slice(0, 260));
      else if (r.cssRules) walk(r.cssRules);
      const t = r.cssText || ''; cssLen += t.length;
      for (const f of ['animation-timeline', 'view-timeline', 'scroll-timeline', 'backdrop-filter', 'mix-blend-mode', 'mask-image', 'clip-path', 'conic-gradient', 'text-stroke', 'cubic-bezier', 'view-transition', 'filter: blur', 'filter: url'])
        if (t.includes(f)) cssFlags.add(f);
    } };
    walk(rules);
  }
  const eases = new Map();
  const anims = document.getAnimations().slice(0, 120).map(a => {
    const t = a.effect?.getTiming?.() || {}; const tg = a.effect?.target;
    const e = String(t.easing || ''); eases.set(e, (eases.get(e) || 0) + 1);
    return `${a.constructor.name}:${a.animationName || a.transitionProperty || ''} ${t.duration}ms x${t.iterations} ${e} on <${tg?.tagName?.toLowerCase()}>`;
  });
  const area = new Map(), ink = new Map();
  const els = [...document.querySelectorAll('body *')].slice(0, 4000);
  for (const el of els) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)') area.set(s.backgroundColor, (area.get(s.backgroundColor) || 0) + r.width * r.height);
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
    if (own) ink.set(s.color, (ink.get(s.color) || 0) + own.length);
  }
  const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
  const type = sel => { const el = document.querySelector(sel); if (!el) return null; const s = getComputedStyle(el);
    return { text: el.textContent.trim().slice(0, 120), font: s.fontFamily.slice(0, 80), size: s.fontSize, weight: s.fontWeight, tracking: s.letterSpacing, leading: s.lineHeight, color: s.color }; };
  const bodyS = getComputedStyle(document.body);
  return {
    url: location.href, title: document.title, generator: gen, libs,
    description: document.querySelector('meta[name=description]')?.content || '',
    pageHeight: document.documentElement.scrollHeight,
    counts: { canvas: document.querySelectorAll('canvas').length, video: document.querySelectorAll('video').length, svg: document.querySelectorAll('svg').length, svgPath: document.querySelectorAll('svg path').length, img: document.images.length, iframe: document.querySelectorAll('iframe').length },
    fonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')))].slice(0, 14),
    h1: type('h1'), h2: type('h2'), body: { font: bodyS.fontFamily.slice(0, 80), size: bodyS.fontSize, bg: bodyS.backgroundColor, color: bodyS.color },
    bgByArea: top(area, 8), textByLength: top(ink, 6),
    cssFlags: [...cssFlags], keyframes: [...keyframes].slice(0, 30), easings: top(eases, 8), activeAnimations: anims.length, animations: anims.slice(0, 40),
    externalScripts: scripts.map(s => { try { return new URL(s).hostname + new URL(s).pathname.slice(0, 50); } catch { return s; } }).slice(0, 25),
  };
};

const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
function sheet(video, times, cols, out) {
  const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.f-'));
  const frames = [];
  times.forEach((t, i) => { const f = path.join(tmp, `${String(i).padStart(2, '0')}.png`);
    try { ff('-ss', String(Math.max(0, t)), '-i', video, '-frames:v', '1', '-vf', 'scale=640:400', f); frames.push(f); } catch {} });
  if (frames.length) {
    const rows = Math.ceil(frames.length / cols);
    ff('-framerate', '1', '-i', path.join(tmp, '%02d.png'), '-vf', `tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', out);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

async function captureOne(browser, name) {
  const dir = path.join(OUT, name), raw = path.join(dir, 'raw');
  fs.mkdirSync(raw, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: raw, size: { width: W, height: H } }, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36' });
  const page = await ctx.newPage();
  const born = Date.now();
  const sec = () => (Date.now() - born) / 1000;
  let navAt = 0, url = null;
  for (const u of SITES[name]) {
    try { navAt = sec(); const r = await page.goto(u, { waitUntil: 'commit', timeout: 20000 }); if (r && r.status() < 400) { url = u; break; } } catch {}
  }
  if (!url) { await ctx.close(); return { name, error: 'no candidate URL loaded' }; }
  await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  // anchor the load sheet to first contentful paint, not to the request
  const fcp = await page.evaluate(() => ({ o: performance.timeOrigin, f: performance.getEntriesByName('first-contentful-paint')[0]?.startTime })).catch(() => ({}));
  if (fcp.f) navAt = Math.max(0, (fcp.o + fcp.f - born) / 1000 - 0.15);
  await page.waitForTimeout(3500);
  // cursor sweep across the hero for hover / cursor effects
  const sweepAt = sec();
  for (let i = 0; i <= 20; i++) await page.mouse.move(200 + i * 52, 300 + Math.sin(i / 3) * 150, { steps: 3 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(dir, 'hero.jpg'), type: 'jpeg', quality: 85 });
  let fp = {}; try { fp = await page.evaluate(fingerprint); } catch (e) { fp = { error: String(e) }; }
  // scroll like a person: wheel ticks, a pause per viewport
  const steps = [];
  const height = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => H * 6);
  const n = Math.min(10, Math.max(3, Math.ceil(height / (H * 0.8))));
  for (let i = 1; i <= n; i++) {
    steps.push(sec());
    for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); }
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(raw, `scroll-${String(i).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 70 });
  }
  const fullH = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
  await page.screenshot({ path: path.join(raw, 'full.jpg'), type: 'jpeg', quality: 60, fullPage: true }).catch(() => {});
  const video = page.video();
  await ctx.close();
  const vpath = await video.path();
  fs.renameSync(vpath, path.join(raw, 'session.webm'));
  const v = path.join(raw, 'session.webm');
  // load choreography: first 4.5s after navigation
  sheet(v, [0.2, 0.5, 0.8, 1.2, 1.6, 2.1, 2.8, 3.6, 4.6].map(t => navAt + t), 3, path.join(dir, 'sheet-load.jpg'));
  // scroll reveals mid-flight: 0.15s, 0.45s and 1.0s into each of the first 3 scroll steps
  sheet(v, steps.slice(0, 3).flatMap(s => [s + 0.15, s + 0.45, s + 1.0]), 3, path.join(dir, 'sheet-reveal.jpg'));
  // settled sections
  const shots = fs.readdirSync(raw).filter(f => f.startsWith('scroll-')).sort().slice(0, 9);
  if (shots.length) {
    const tmp = fs.mkdtempSync(path.join(dir, '.s-'));
    shots.forEach((f, i) => ff('-i', path.join(raw, f), '-vf', 'scale=640:400', path.join(tmp, `${String(i).padStart(2, '0')}.png`)));
    ff('-framerate', '1', '-i', path.join(tmp, '%02d.png'), '-vf', `tile=3x${Math.ceil(shots.length / 3)}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', path.join(dir, 'sheet-sections.jpg'));
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const meta = { name, url, navAt, sweepAt, scrollSteps: steps, fullHeight: fullH, ...fp };
  fs.writeFileSync(path.join(dir, 'fingerprint.json'), JSON.stringify(meta, null, 2));
  return { name, url, ok: true };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const queue = [...names];
const results = [];
await Promise.all([0, 1, 2].map(async () => {
  while (queue.length) {
    const n = queue.shift();
    try { results.push(await captureOne(browser, n)); } catch (e) { results.push({ name: n, error: String(e).slice(0, 200) }); }
    console.log(JSON.stringify(results.at(-1)));
  }
}));
await browser.close();
