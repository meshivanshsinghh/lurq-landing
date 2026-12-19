// Hero flow, in the right column: the agent says done; lurq replays the same 12 store requests before and after
//    the change; what differs ignites in its hue, drops into the result card and builds the glyph beside its sentence.
// Reduced motion draws the finished frames once. Without scripting every column shows as written.
const hero = document.querySelector('.hero');
const stage = document.querySelector('[data-stage]');
const canvas = stage.querySelector('.flow');
const ctx = canvas.getContext('2d');
const check = stage.querySelector('.check');
const note = stage.querySelector('.check-head');
const msgs = [...stage.querySelectorAll('.msg')];
const tick = stage.querySelector('.tick');
const rows = [...stage.querySelectorAll('.row')];
const verdict = stage.querySelector('.verdict');
const checkNote = stage.querySelector('.check-note');
const lanes = [...stage.querySelectorAll('.lane')];
const pauseBtn = stage.querySelector('[data-pause]');
const replayBtn = stage.querySelector('[data-replay]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const root = getComputedStyle(document.documentElement);
const token = name => root.getPropertyValue(name).trim();
const INK = token('--dot-ink');
const HUE = { asked: token('--dot-asked'), flag: token('--dot-flag'), new: token('--dot-new'), unproven: token('--dot-unproven') };

// Timeline in ms. Messages at 0.15 and 0.55 s; lurq fills both versions from 0.9 to 1.9 s and scans to 3.7 s;
// each difference flies for 650 ms; the verdict lands at about 5.3 s. Then a 9 s drift, which Pause stops.
const BEATS = [150, 550], START = 900, FILL = 1900, SCAN_END = 3700, FLY = 650, HOLD = 160, LOOP = 9000;
// The illustrative sample: 12 store requests. Three student checkouts change (asked), four other checkouts
// change too (not asked), five requests match. The 13th block exists only after the change: the new outside server.
const KIND = ['same', 'asked', 'flag', 'same', 'flag', 'asked', 'same', 'flag', 'same', 'asked', 'flag', 'same', 'new'];
const SENDS = { asked: [3, 3, 3], flag: [3, 2, 2, 2], new: [9] };
const ROWS = 6, P = 6, DOT = 2.2;
let COLS = 4;
const ROW_OF = { asked: 0, flag: 1, new: 2, unproven: 3 };

const hash = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smooth = v => (v = clamp(v), v * v * (3 - 2 * v));
const outCubic = v => 1 - (1 - v) ** 3;
const inOutCubic = v => v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

let t = 0, g = null, dots = [], flights = [], blocks = [];

/* ---------- The flow ---------- */
// Stream particles keep their lane and phase across resizes, so the flow never jumps.
const stream = Array.from({ length: 340 }, (_, i) => {
  const r = hash(i, 1, 2) * 2 - 1;
  return { u: Math.sign(r) * Math.abs(r) ** 1.4, s: hash(i, 3, 4), size: 1.3 + hash(i, 5, 6) * 0.9, a: 0.3 + hash(i, 7, 8) * 0.5, ph: hash(i, 9, 1) * 6.28 };
});

// Nine landing points packed onto a marker square, so a ribbon of dots condenses into it.
const glyph = el => {
  const b = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  const cx = (b.left + b.right) / 2 - s.left, cy = (b.top + b.bottom) / 2 - s.top;
  return Array.from({ length: 9 }, (_, i) => ({ x: cx + (i % 3 - 1) * 2, y: cy + (Math.floor(i / 3) - 1) * 2 }));
};

function layout() {
  const box = stage.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const col = check.getBoundingClientRect();
  const colX0 = col.left - box.left, colX1 = col.right - box.left, pad = 24;
  const top = note.getBoundingClientRect().bottom - box.top + 34;
  const bottom = col.bottom - box.top - 26;
  const band = (ROWS - 1) * P, midY = (top + bottom) / 2;
  const split = Math.max(30, Math.min(66, (bottom - top) / 2 - band / 2));
  const beforeY = midY - split - band / 2, afterY = midY + split - band / 2;
  const forkX = colX0 + 64, trackX = colX0 + 118, trackEnd = colX1 - pad;
  COLS = (trackEnd - trackX) / KIND.length >= 30 ? 4 : 3;
  const blockW = (COLS - 1) * P, gap = (trackEnd - trackX - KIND.length * blockW) / (KIND.length - 1);
  const spread = x => 3 + 40 * (1 - clamp((x - colX0) / (forkX - colX0))) ** 1.5;
  const scanFrom = trackX - 12, scanTo = trackEnd + 8;
  g = { w: box.width, h: box.height, colX0, midY, band, beforeY, afterY, forkX, trackX, spread, scanFrom, scanTo };

  stage.style.setProperty('--track-x', trackX + 'px');
  stage.style.setProperty('--before-y', beforeY - 22 + 'px');
  stage.style.setProperty('--after-y', afterY + band + 6 + 'px');

  // Matching requests share one dot pattern before and after; a differing answer gets its own.
  dots = []; flights = []; blocks = [];
  const scanAt = x => FILL + clamp((x - scanFrom) / (scanTo - scanFrom)) * (SCAN_END - FILL);
  const targets = rows.map(r => glyph(r.querySelector('i')));
  const sent = { asked: 0, flag: 0, new: 0 }, seen = { asked: 0, flag: 0, new: 0 };
  KIND.forEach((kind, b) => {
    const bx = trackX + b * (blockW + gap), tb = scanAt(bx), diff = kind !== 'same';
    blocks.push({ x: bx + blockW / 2, kind, tb });
    const quota = diff ? SENDS[kind][seen[kind]++] : 0;
    for (let lane = 0; lane < 2; lane++) {
      if (kind === 'new' && lane === 0) continue;
      const hue = diff && lane === 1 ? kind : undefined;
      let n = 0;
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
        dots.push({ x: bx + c * P, y: (lane ? afterY : beforeY) + r * P, r, hue, diff, tb, delay: START + b * 40 + hash(b, c, r + lane) * 100 });
        if (hue && n < quota && (quota >= 9 || (c + r) % 2 === 0)) {
          const to = targets[ROW_OF[kind]][sent[kind]++];
          flights.push({ hue, x0: bx + c * P, y0: afterY + r * P, x1: to.x, y1: to.y, at: tb + HOLD + n * 45, wave: true });
          n++;
        }
      }
    }
  });
  dots.sort((a, b) => (a.hue ? ROW_OF[a.hue] + 1 : 0) - (b.hue ? ROW_OF[b.hue] + 1 : 0));

  // The agent's "all tests pass" mark leaves its message and lands as "proves nothing".
  const first = {}, last = {};
  for (const fl of flights) { first[fl.hue] = Math.min(first[fl.hue] ?? Infinity, fl.at + FLY); last[fl.hue] = Math.max(last[fl.hue] || 0, fl.at + FLY); }
  g.doubt = last.new - 250;
  const to = targets[ROW_OF.unproven];
  glyph(tick).forEach((p, n) => flights.push({ hue: 'unproven', x0: p.x, y0: p.y, x1: to[n].x, y1: to[n].y, at: g.doubt + n * 35, wave: false }));
  first.unproven = g.doubt + FLY;
  g.rowIn = [first.asked, first.flag, first.new, first.unproven];
  g.done = g.doubt + 8 * 35 + FLY + 250;
}

let fill = '';
function dot(x, y, size, alpha, color) {
  if (alpha <= 0.01) return;
  if (color !== fill) ctx.fillStyle = fill = color;
  ctx.globalAlpha = alpha;
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
}

function draw() {
  const { w, h, colX0, midY, band, beforeY, afterY, forkX, trackX, spread, scanFrom, scanTo } = g;
  ctx.clearRect(0, 0, w, h);
  fill = '';
  const wave = t * 6.2832 / LOOP;
  const sway = x => Math.sin(x * 0.018 + wave) * 1.2;

  // The stream: requests enter from the agent's side and fork, each one going to both versions.
  const show = smooth((t - START + 200) / 600), len = trackX - colX0;
  for (const p of stream) {
    const x = colX0 + p.s * len, a = p.a * show * smooth(p.s / 0.12);
    const wob = Math.sin(wave * 3 + p.ph);
    if (x < forkX) { dot(x, midY + p.u * spread(x) + wob, p.size, a, INK); continue; }
    const k = (x - forkX) / (trackX - forkX), e = smooth(k), fade = 1 - smooth((k - 0.7) / 0.3);
    const off = p.u * band / 2 * k;
    dot(x, midY + (beforeY + band / 2 - midY) * e + off, p.size, a * fade, INK);
    dot(x, midY + (afterY + band / 2 - midY) * e + off, p.size, a * fade, INK);
  }

  // Where a pair differs, a line joins before and after for a moment, drawn from both ends.
  for (const b of blocks) {
    if (b.kind === 'same' || b.kind === 'new' || t < b.tb) continue;
    const grow = outCubic(clamp((t - b.tb) / 240)), a = 1 - smooth((t - b.tb - 1100) / 500);
    if (a <= 0) continue;
    const y0 = beforeY + band + 6, y1 = afterY - 6, half = (y1 - y0) / 2 * grow;
    for (let y = y0; y <= y1; y += 5) if (y - y0 <= half || y1 - y <= half) dot(b.x, y, 1.6, 0.8 * a, HUE[b.kind]);
  }

  // Both versions: requests settle in; the scan dims what matches; a differing answer ignites row by row.
  for (const d of dots) {
    const p = outCubic(clamp((t - d.delay) / 520));
    if (p <= 0) continue;
    const y = d.y + sway(d.x);
    const x = p < 1 ? bez(forkX, forkX + (trackX - forkX) * 0.7, trackX - 24, d.x, p) : d.x;
    const yy = p < 1 ? bez(midY, midY, y, y, p) : y;
    const fade = Math.min(1, p * 1.4);
    if (!d.hue) {
      const k = clamp((t - d.tb - (d.diff ? 300 : 0)) / 420);
      dot(x, yy, DOT, (0.95 - (d.diff ? 0.45 : 0.62) * k) * fade, INK);
      continue;
    }
    const k = clamp((t - d.tb - d.r * 24) / 260);
    if (k < 1) dot(x, yy, DOT, 0.95 * (1 - k) * fade, INK);
    if (k > 0) dot(x, yy, DOT + 1.4 * Math.sin(Math.PI * k), k * fade, HUE[d.hue]);
  }

  // Flights: a short ribbon per dot; once landed, the dot stays as part of the glyph beside its sentence.
  for (const fl of flights) {
    if (t < fl.at || t >= fl.at + FLY) continue;
    const y0 = fl.y0 + (fl.wave ? sway(fl.x0) : 0), drop = fl.wave ? 56 : 130;
    for (let j = 0; j < 4; j++) {
      const p = clamp((t - fl.at) / FLY - j * 0.04);
      if (p <= 0 || p >= 1) continue;
      const e = inOutCubic(p);
      const x = bez(fl.x0, fl.x0, fl.x1, fl.x1, e);
      const y = bez(y0, y0 + drop, fl.y1 - drop, fl.y1, e);
      dot(x, y, DOT + 0.3, (1 - j * 0.28) * 0.95, HUE[fl.hue]);
    }
  }

  // The scan line, first request to last, then gone.
  if (t >= FILL && t < SCAN_END + 300) {
    const x = scanFrom + clamp((t - FILL) / (SCAN_END - FILL)) * (scanTo - scanFrom);
    if (INK !== fill) ctx.fillStyle = fill = INK;
    ctx.globalAlpha = 0.5 * (t > SCAN_END ? 1 - (t - SCAN_END) / 300 : 1);
    ctx.fillRect(Math.round(x), beforeY - 14, 1, afterY + band - beforeY + 28);
  }
  ctx.globalAlpha = 1;
}

function reveal() {
  msgs.forEach((m, i) => m.classList.toggle('is-in', t >= BEATS[i]));
  // The check names itself as the stream arrives, and each version is labelled as its first dots land.
  checkNote.classList.toggle('is-in', t >= START - 150);
  lanes.forEach(l => l.classList.toggle('is-in', t >= START + 300));
  rows.forEach((r, i) => r.classList.toggle('is-in', t >= g.rowIn[i]));
  tick.classList.toggle('is-doubted', t >= g.doubt);
  verdict.classList.toggle('is-in', t >= g.done);
}

/* ---------- The loop ---------- */
// Runs only while the first screen is visible, the tab is shown, motion is allowed and nobody paused it.
let raf = 0, last = 0, paused = false, visible = true, started = false;
const shouldRun = () => started && !paused && visible && !document.hidden && !reduce.matches;
function frame(now) {
  raf = 0;
  const dt = Math.min(now - (last || now), 50);
  t += dt; last = now;
  if (t > START) {
    const step = dt * (1 + 3 * (1 - smooth((t - START) / 1400))) / LOOP;
    for (const p of stream) p.s = (p.s + step * (1 + p.u * p.u * 0.15)) % 1;
  }
  draw(); reveal();
  if (shouldRun()) raf = requestAnimationFrame(frame);
}
function run() { if (!raf && shouldRun()) { last = 0; raf = requestAnimationFrame(frame); } }
function halt() { cancelAnimationFrame(raf); raf = 0; }

function still() {
  t = 60000;
  draw();
  tick.classList.add('is-doubted');
}
function setMode() {
  halt(); started = true;
  stage.classList.toggle('is-live', !reduce.matches);
  if (reduce.matches) return still();
  run();
}

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.setAttribute('aria-pressed', paused);
  pauseBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
  paused ? halt() : run();
});
replayBtn.addEventListener('click', () => {
  t = 0; paused = false;
  pauseBtn.setAttribute('aria-pressed', false);
  pauseBtn.setAttribute('aria-label', 'Pause');
  reveal(); run();
});
reduce.addEventListener('change', setMode);
document.addEventListener('visibilitychange', () => document.hidden ? halt() : run());
new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : halt(); }).observe(stage);
new ResizeObserver(() => {
  if (!g) return;
  layout();
  if (!raf) reduce.matches ? still() : draw();
}).observe(hero);

document.fonts.ready.then(() => {
  stage.classList.toggle('is-live', !reduce.matches);
  layout();
  if (reduce.matches) return setMode();
  reveal(); draw();
  setTimeout(setMode, 300);
});

/* ---------- The handoff ---------- */
// As the next section scrolls in, the result card glides down onto its slot in the pull request, a little slower than
// the page, and stays there. The rest of the pull request fades in around it; the logos fade first so nothing crosses
// the card. Desktop with motion only: otherwise the docked copy in the next section shows as written.
const handoff = document.querySelector('.handoff');
const found = stage.querySelector('.found');
const slot = handoff.querySelector('.found');
const late = [...handoff.querySelectorAll('[data-late]')];
const affiliations = document.querySelector('.affiliations');
const wide = matchMedia('(min-width: 821px)');
let end = 1, dx = 0, dy = 0, k = 1, dockFrame = 0;
function dock() {
  dockFrame = 0;
  const p = clamp(scrollY / end);
  if (p > 0 && g && t < g.done) { t = g.done; reveal(); draw(); }
  found.style.transform = p ? `translate(${dx * p}px, ${dy * p}px) scale(${1 + (k - 1) * p})` : '';
  found.style.zIndex = p ? 4 : '';
  affiliations.style.opacity = 1 - smooth(p / 0.1);
  late.forEach(el => { el.style.opacity = smooth((p - 0.86) / 0.14); });
}
const onScroll = () => { dockFrame ||= requestAnimationFrame(dock); };
function measureDock() {
  removeEventListener('scroll', onScroll);
  found.style.transform = found.style.zIndex = affiliations.style.opacity = '';
  late.forEach(el => { el.style.opacity = ''; });
  const on = wide.matches && !reduce.matches;
  handoff.classList.toggle('is-docking', on);
  if (!on) return;
  const a = found.getBoundingClientRect(), b = slot.getBoundingClientRect();
  // Docked exactly where a jump to #pull-requests lands, which stops short by the page's scroll padding.
  end = handoff.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || 0);
  dx = b.left - a.left; dy = b.top - a.top; k = b.width / a.width;
  found.style.transformOrigin = '0 0';
  addEventListener('scroll', onScroll, { passive: true });
  dock();
}
const dockSize = new ResizeObserver(measureDock);
// The whole document too: images and fonts above the pull request move it without resizing either box.
dockSize.observe(stage); dockSize.observe(handoff); dockSize.observe(document.documentElement);
// The hero centres its content, so a late logo or font moves the card without resizing anything observed.
addEventListener('load', measureDock);
document.fonts.ready.then(measureDock);
reduce.addEventListener('change', measureDock);
wide.addEventListener('change', measureDock);

/* ---------- The agent session ---------- */
// Plays once when it is mostly in view: each turn arrives in order. Hidden only once this script has run, so the
// session reads in full without scripting; with reduced motion every turn is shown at once.
const session = document.querySelector('[data-session]');
const turns = [...session.children];
if (reduce.matches) turns.forEach(el => el.classList.add('is-in'));
else {
  session.classList.add('is-waiting');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    turns.forEach((el, i) => setTimeout(() => el.classList.add('is-in'), 200 + i * 650));
  }, { threshold: 0.6 }).observe(session);
}

// Affiliations: one accessible set, plus a visual copy for the moving row, as on the main page.
const logos = document.querySelector('.logo-set');
const copy = logos.cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
copy.querySelectorAll('img').forEach(img => { img.alt = ''; });
logos.after(copy);
affiliations.classList.add('moving');
