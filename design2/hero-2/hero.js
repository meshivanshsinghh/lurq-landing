const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Owner slot: a hosted demo URL in data-video-url turns the secondary action into "Watch demo".
const demo = document.querySelector('[data-video-url]');
if (demo.dataset.videoUrl.trim()) {
  demo.href = demo.dataset.videoUrl.trim();
  demo.textContent = 'Watch demo';
}

/* ---------- The structure ----------
   The lurq mark (mark.svg, 22 x 30) is two strokes, each the other turned half a turn: the same thing run twice.
   Here each stroke is engraved as eleven hairlines. The dark stroke is the run after the edit, the grey one the run
   before it. Three hairlines of the later run leave their path along its middle stroke and come back. */
const CENTER = [10.98, 14.98];
const AFTER = [[14.24, 2.56], [5.12, 11.72], [14.24, 20.88]];
const BEFORE = AFTER.map(([x, y]) => [2 * CENTER[0] - x, 2 * CENTER[1] - y]);
const HW = 1.25, STEP = 0.08, CORNER = 1.6, LINES = 11, OUT = 8;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = t => (t = Math.min(1, Math.max(0, t))) < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

// A stroke's centre line, sampled evenly: two straight runs joined by a rounded corner. Kept as the segments between
// samples, so the stroke can be unbent by turning each segment toward one heading.
function stroke([p0, p1, p2], flat) {
  const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const a = at(p0, p1, 1 - CORNER / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
  const b = at(p1, p2, CORNER / Math.hypot(p2[0] - p1[0], p2[1] - p1[1]));
  const dense = [];
  for (let i = 0; i < 400; i++) dense.push(at(p0, a, i / 400));
  for (let i = 0; i < 60; i++) { const t = i / 60, u = 1 - t; dense.push([u * u * a[0] + 2 * u * t * p1[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p1[1] + t * t * b[1]]); }
  for (let i = 0; i <= 400; i++) dense.push(at(b, p2, i / 400));
  const sums = [0];
  for (let i = 1; i < dense.length; i++) sums.push(sums[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = sums.at(-1), points = [];
  for (let d = 0, j = 0; d < total; d += STEP) {
    while (sums[j + 1] < d) j++;
    points.push(at(dense[j], dense[j + 1], (d - sums[j]) / (sums[j + 1] - sums[j])));
  }
  points.push(p2);
  const heading = [], length = [];
  for (let i = 1; i < points.length; i++) {
    heading.push(Math.atan2(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]));
    length.push(Math.hypot(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]));
  }
  const mid = points.length >> 1;
  return { points, heading, length, mid, flat, s: points.map((_, i) => i / (points.length - 1)) };
}

// Before runs right to left once flat, after runs left to right: both strokes turn the same way as they unbend.
const runs = [stroke(BEFORE, -Math.PI), stroke(AFTER, 0)];
const offsets = Array.from({ length: LINES }, (_, j) => (j / (LINES - 1) * 2 - 1) * HW);
// How far the later run's outer hairlines leave the middle stroke, by position along the stroke.
const detour = runs[1].s.map(s => smooth(0.57, 0.7, s) * (1 - smooth(0.78, 0.91, s)));

/* ---------- Drawing ---------- */
const field = document.querySelector('.field');
const canvas = field.querySelector('canvas');
const ctx = canvas.getContext('2d');
const hero = document.querySelector('.hero');
const figure = document.querySelector('.figure');
const clear = [...document.querySelectorAll('[data-clear]')];
let W = 0, H = 0, ink = '#000', flag = '#c33', heroAt, laneAt, start = 0, progress = 0;

// Where each stroke's centre line sits for an unbending amount e, around its middle sample.
function bend(run, e) {
  const { heading, length, mid, flat } = run, n = heading.length;
  const turned = heading.map(h => h + e * (flat - h));
  const xs = new Float32Array(n + 1), ys = new Float32Array(n + 1), nx = new Float32Array(n + 1), ny = new Float32Array(n + 1);
  for (let i = mid + 1; i <= n; i++) { xs[i] = xs[i - 1] + length[i - 1] * Math.cos(turned[i - 1]); ys[i] = ys[i - 1] + length[i - 1] * Math.sin(turned[i - 1]); }
  for (let i = mid - 1; i >= 0; i--) { xs[i] = xs[i + 1] - length[i] * Math.cos(turned[i]); ys[i] = ys[i + 1] - length[i] * Math.sin(turned[i]); }
  for (let i = 0; i <= n; i++) {
    const h = (turned[Math.max(0, i - 1)] + turned[Math.min(n - 1, i)]) / 2;
    nx[i] = -Math.sin(h); ny[i] = Math.cos(h);
  }
  return { xs, ys, nx, ny };
}

function draw(now) {
  const time = reduce.matches ? 1e9 : now - start;
  // The mark holds still while the logos pass, then unbends.
  const e = smooth(0.3, 0.95, progress);
  const scale = heroAt.k * (laneAt.k / heroAt.k) ** e;
  const across = 1 + e * (laneAt.across - 1), away = 1 + e * (laneAt.away - 1);
  const grow = ease((time - 1650) / 650);
  const dpr = Math.min(devicePixelRatio, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = 'round';

  runs.forEach((run, r) => {
    const { xs, ys, nx, ny } = bend(run, e);
    const ax = heroAt.anchor[r][0] + e * (laneAt.anchor[r][0] - heroAt.anchor[r][0]);
    const ay = heroAt.anchor[r][1] + e * (laneAt.anchor[r][1] - heroAt.anchor[r][1]);
    const last = xs.length - 1;
    offsets.forEach((o, j) => {
      // A plotter draws the hairlines one after another, across the stroke.
      const reach = Math.floor(last * ease((time - 120 - j * 55) / 900));
      if (reach < 1) return;
      const out = r === 1 && j >= OUT ? (1.5 + 0.2 * (j - OUT)) * grow : 0;
      const x = i => ax + scale * (xs[i] + nx[i] * (o * across + out * detour[i] * away));
      const y = i => ay + scale * (ys[i] + ny[i] * (o * across + out * detour[i] * away));
      const changed = i => out > 0 && detour[i] > 0;
      const path = take => {
        ctx.beginPath();
        let on = false;
        for (let i = 0; i <= reach; i++) {
          if (!take(i)) { on = false; continue; }
          if (on) ctx.lineTo(x(i), y(i)); else ctx.moveTo(x(i), y(i));
          on = true;
        }
        ctx.stroke();
      };
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink;
      ctx.globalAlpha = r ? 0.9 : 0.34;
      path(i => !changed(i));
      if (out > 0) {
        const near = i => changed(i) || changed(i - 1) || changed(i + 1);
        ctx.globalAlpha = 0.9 * (1 - grow);
        path(near);
        ctx.lineWidth = 1.15;
        ctx.strokeStyle = flag;
        ctx.globalAlpha = grow;
        path(near);
      }
    });
  });

  // Text and logos that pass over the field always sit on clear ground.
  const set = e > 0.94;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.filter = 'blur(12px)';
  for (const el of clear) {
    if (!set && field.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > -40 && r.top < H + 40) ctx.fillRect(r.left - 14, r.top - 8, r.width + 28, r.height + 16);
  }
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-over';
  field.classList.toggle('is-set', set);
  return time < 2400;
}

let frame = 0;
function request() { if (!frame) frame = requestAnimationFrame(tick); }
function tick(now) { frame = 0; if (draw(now)) request(); }

// Fit the mark to its column, and lay the two lanes across the container for the next section.
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const styles = getComputedStyle(document.documentElement);
  ink = styles.getPropertyValue('--color-ink').trim();
  flag = styles.getPropertyValue('--color-flag').trim();
  const box = figure.getBoundingClientRect(), top = box.top + scrollY;
  const k = Math.min(box.height / 26.6, box.width / 14.6);
  const middle = run => [(run.points[run.mid][0] - CENTER[0]) * k + box.left + box.width / 2, (run.points[run.mid][1] - CENTER[1]) * k + top + box.height / 2];
  heroAt = { k, anchor: runs.map(middle) };
  const wide = Math.min(W - 128, 1312), length = runs[1].length.reduce((a, b) => a + b, 0);
  const lk = wide / length, across = 0.36, gap = 46, y = H * 0.34;
  laneAt = { k: lk, across, away: 0.55, anchor: [[W / 2, y - gap], [W / 2, y + gap]] };
  const band = HW * across * lk;
  field.style.setProperty('--lane-x', `${Math.round((W - wide) / 2)}px`);
  field.style.setProperty('--before-y', `${Math.round(y - gap - band - 10)}px`);
  field.style.setProperty('--after-y', `${Math.round(y + gap - band - 10)}px`);
  request();
}

function onScroll() {
  const end = hero.offsetTop + hero.offsetHeight;
  progress = Math.min(1, Math.max(0, scrollY / end));
  if (reduce.matches) progress = progress < 0.5 ? 0 : 1;
  request();
}

function setup() {
  resize();
  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll', onScroll, { passive: true });
  reduce.addEventListener('change', onScroll);
  start = performance.now();
  onScroll();
}
// The palette and the figure's place are read once the stylesheet and fonts are in.
if (document.readyState === 'complete') setup();
else addEventListener('load', setup, { once: true });

/* ---------- Affiliations: as on the main page, one accessible set plus a visual copy for the moving row ---------- */
const strip = document.querySelector('.affiliations');
const logos = strip.querySelector('.logo-set');
const copy = logos.cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
logos.after(copy);
strip.classList.add('moving');
