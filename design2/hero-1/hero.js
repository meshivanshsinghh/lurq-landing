const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Owner slot: a hosted demo URL in data-video-url turns the secondary action into "Watch demo".
const demo = document.querySelector('[data-video-url]');
if (demo.dataset.videoUrl.trim()) {
  demo.href = demo.dataset.videoUrl.trim();
  demo.textContent = 'Watch demo';
}

/* ---------- The structure ----------
   The lurq mark (mark.svg, 22 x 30) is two strokes, each the other turned half a turn: the same thing run twice.
   Each stroke is built as a bar of parallel fibres and each fibre as a line of points. The bright stroke is the run
   after the edit, the faint one the run before it. On the middle stroke of the later run, a few fibres take another path. */
const CENTER = [10.98, 14.98];
const AFTER = [[14.24, 2.56], [5.12, 11.72], [14.24, 20.88]];
const BEFORE = AFTER.map(([x, y]) => [2 * CENTER[0] - x, 2 * CENTER[1] - y]);
const HW = 1.25, HD = 0.72, STEP = 0.095, CORNER = 1.6, LANE = 1.84, FOCAL = 800;
const LIGHT = (v => v.map(c => c / Math.hypot(...v)))([-0.42, -0.62, -0.66]);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = t => (t = Math.min(1, Math.max(0, t))) < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const spread = n => Array.from({ length: n }, (_, i) => i / (n - 1) * 2 - 1);
// The bar's front face and its two sides, as [across, into the page, face]; face 0 is the front, -1 and 1 the sides.
const FIBRES = [...spread(15).map(a => [a, -1, 0]), ...[-1, 1].flatMap(a => spread(9).slice(1).map(b => [a, b, a]))];

// A stroke's centre line: two straight runs joined by a rounded corner, sampled at an even spacing.
function centreLine([p0, p1, p2]) {
  const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const a = at(p0, p1, 1 - CORNER / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
  const b = at(p1, p2, CORNER / Math.hypot(p2[0] - p1[0], p2[1] - p1[1]));
  const dense = [];
  for (let i = 0; i < 400; i++) dense.push(at(p0, a, i / 400));
  for (let i = 0; i < 60; i++) { const t = i / 60, u = 1 - t; dense.push([u * u * a[0] + 2 * u * t * p1[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p1[1] + t * t * b[1]]); }
  for (let i = 0; i <= 400; i++) dense.push(at(b, p2, i / 400));
  const sums = [0];
  for (let i = 1; i < dense.length; i++) sums.push(sums[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = sums.at(-1), out = [];
  for (let d = 0, j = 0; d < total; d += STEP) {
    while (sums[j + 1] < d) j++;
    const [x, y] = at(dense[j], dense[j + 1], (d - sums[j]) / (sums[j + 1] - sums[j]));
    const q = dense[Math.min(j + 2, dense.length - 1)], o = dense[Math.max(j - 1, 0)], tl = Math.hypot(q[0] - o[0], q[1] - o[1]);
    out.push({ x: x - CENTER[0], y: y - CENTER[1], tx: (q[0] - o[0]) / tl, ty: (q[1] - o[1]) / tl, s: d / total });
  }
  return out;
}

const runs = [centreLine(BEFORE), centreLine(AFTER)];
const NF = FIBRES.length, FRONT = 15, BASE = [0, runs[0].length * NF];
const count = runs.reduce((n, line) => n + line.length * NF, 0);
const X = new Float32Array(count), Y = new Float32Array(count), Z = new Float32Array(count);
const DX = new Float32Array(count), DY = new Float32Array(count), DZ = new Float32Array(count);
const S = new Float32Array(count), ALONG = new Float32Array(count), LIT = new Float32Array(count);
const RUN = new Uint8Array(count), FLAG = new Uint8Array(count);
{
  let n = 0;
  runs.forEach((line, run) => {
    for (const pt of line) {
      const nx = -pt.ty, ny = pt.tx;
      // The later run's middle stroke leaves its path for a stretch and comes back.
      const out = run ? smooth(0.6, 0.69, pt.s) * (1 - smooth(0.79, 0.88, pt.s)) : 0;
      for (const [a, b, face] of FIBRES) {
        X[n] = pt.x + nx * a * HW; Y[n] = pt.y + ny * a * HW; Z[n] = b * HD;
        const normal = face ? [nx * face, ny * face, 0] : [0, 0, -1];
        let lit = 0.16 + 0.84 * Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
        if (!face && Math.abs(a) === 1) lit = Math.min(1, lit + 0.24);
        LIT[n] = lit * (run ? 1 : 0.46);
        S[n] = pt.s; RUN[n] = run;
        // Position along the two middle strokes once they lie flat: the outer strokes and the corners sit past 6.
        ALONG[n] = Math.abs(pt.x + pt.y) / Math.SQRT2;
        // The outer part of the bar splits off as one piece, its far side a little further out.
        if (out && (face === 1 || (!face && a > 0.4))) {
          const reach = out * (1.55 + (face ? 0.25 + 0.1 * (b + 1) : 0.4 * (a - 0.4)));
          DX[n] = nx * reach; DY[n] = ny * reach; DZ[n] = -0.35 * reach;
          FLAG[n] = 1;
        }
        n++;
      }
    }
  });
}

/* ---------- Drawing ---------- */
const field = document.querySelector('.field');
const canvas = field.querySelector('canvas');
const ctx = canvas.getContext('2d');
const hero = document.querySelector('.hero');
const strip = document.querySelector('.affiliations');
const clear = [...document.querySelectorAll('[data-clear]')];
const SX = new Float32Array(count), SY = new Float32Array(count), SS = new Float32Array(count), SEEN = new Uint32Array(count);
let stamp = 0;
const LEVELS = 16;
const buckets = Array.from({ length: LEVELS * 2 }, () => ({ list: new Int32Array(count), n: 0 }));
let W = 0, H = 0, ink = '#fff', flag = '#f66', heroPose, lanePose;
let start = 0, progress = 0, tilt = [0, 0], aim = [0, 0];

function blend(a, b, t) {
  const out = {};
  for (const key in a) out[key] = key === 'k' ? a.k * (b.k / a.k) ** t : a[key] + (b[key] - a[key]) * t;
  return out;
}

function put(colour, alpha, i) {
  if (alpha < 0.02) return;
  const bucket = buckets[colour * LEVELS + Math.min(LEVELS - 1, Math.round(alpha * (LEVELS - 1)))];
  bucket.list[bucket.n++] = i;
}

function draw(now) {
  const time = reduce.matches ? 1e9 : now - start;
  const morph = smooth(0.1, 0.9, progress);
  const pose = blend(heroPose, lanePose, morph);
  pose.yaw += tilt[0] * (1 - morph);
  pose.pitch += tilt[1] * (1 - morph);
  const cr = Math.cos(pose.roll), sr = Math.sin(pose.roll), cw = Math.cos(pose.yaw), sw = Math.sin(pose.yaw);
  const cp = Math.cos(pose.pitch), sp = Math.sin(pose.pitch), { k, cx, cy, squash } = pose;
  // Both runs are traced at once, then the same pass runs through both, and the later run parts where it changed.
  const build = 1.1 * ease((time - 200) / 1300) - 0.05;
  const pass = 1.3 * (time - 1500) / 1050 - 0.1;
  const glow = time < 3200;
  const outer = 1 - smooth(0, 0.45, morph);
  const size = Math.min(2.4, Math.max(1.15, 0.05 * k));
  // Lying flat, the sides drop away and each front fibre is drawn as one ruled line along its lane.
  const flat = smooth(0.6, 1, morph);
  for (const bucket of buckets) bucket.n = 0;
  stamp++;

  for (let i = 0; i < count; i++) {
    const s = S[i];
    const shown = Math.min(1, (build - s) / 0.03);
    if (shown <= 0) continue;
    const lane = 1 - smooth(4.3, 6, ALONG[i]);
    const keep = lane + (1 - lane) * outer;
    if (keep < 0.01) continue;
    const g = FLAG[i] ? smooth(s - 0.02, s + 0.12, pass) : 0;
    const x = X[i] + DX[i] * g, y = Y[i] + DY[i] * g, z = Z[i] + DZ[i] * g;
    const x1 = x * cr - y * sr, y1 = (x * sr + y * cr) * squash;
    const x2 = x1 * cw + z * sw, z2 = -x1 * sw + z * cw;
    const y3 = y1 * cp - z2 * sp, z3 = y1 * sp + z2 * cp;
    const f = FOCAL / (FOCAL + z3 * k);
    SX[i] = cx + x2 * k * f; SY[i] = cy + y3 * k * f; SS[i] = f; SEEN[i] = stamp;
    let alpha = LIT[i];
    if (glow) alpha += 0.9 * Math.exp(-(((build - s) / 0.025) ** 2)) + (RUN[i] ? 0.55 : 0.4) * Math.exp(-(((pass - s) / 0.05) ** 2));
    alpha = Math.min(1, alpha * shown * keep * (1 - flat) * Math.min(1.12, Math.max(0.5, 1 - z3 * 0.045)));
    if (g > 0) {
      const red = smooth(0.1, 0.6, g);
      put(1, Math.max(alpha, (0.55 + 0.45 * LIT[i]) * keep * (1 - flat)) * red, i);
      put(0, alpha * (1 - red), i);
    } else put(0, alpha, i);
  }

  const dpr = Math.min(devicePixelRatio, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  buckets.forEach((bucket, b) => {
    if (!bucket.n) return;
    ctx.globalAlpha = (b % LEVELS) / (LEVELS - 1);
    ctx.fillStyle = b < LEVELS ? ink : flag;
    for (let j = 0; j < bucket.n; j++) {
      const i = bucket.list[j], d = size * SS[i];
      ctx.fillRect(SX[i] - d / 2, SY[i] - d / 2, d, d);
    }
  });
  if (flat > 0.01) lines(flat, cx, k);
  // Text and logos that pass over the field always sit on clear ground.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.filter = 'blur(14px)';
  const set = morph > 0.94;
  for (const el of clear) {
    if (!set && field.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > -40 && r.top < H + 40) ctx.fillRect(r.left - 16, r.top - 10, r.width + 32, r.height + 20);
  }
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-over';
  field.classList.toggle('is-set', set);
  return time < 3300 || Math.abs(aim[0] - tilt[0]) + Math.abs(aim[1] - tilt[1]) > 1e-4;
}

// The lanes: each front fibre as one stroke, fading out at both ends, its changed stretch in coral.
function lines(flat, cx, k) {
  const fade = colour => {
    const g = ctx.createLinearGradient(cx - 6 * k, 0, cx + 6 * k, 0);
    g.addColorStop(0, 'transparent'); g.addColorStop(0.14, colour); g.addColorStop(0.86, colour); g.addColorStop(1, 'transparent');
    return g;
  };
  const inkFade = fade(ink);
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  runs.forEach((line, run) => {
    for (let f = 0; f < FRONT; f++) {
      const first = BASE[run] + f, last = line.length - 1;
      const at = j => first + j * NF;
      const usable = i => SEEN[i] === stamp && ALONG[i] < 6;
      const stroke = (style, alpha, take) => {
        ctx.strokeStyle = style; ctx.globalAlpha = alpha;
        ctx.beginPath();
        let on = false;
        for (let j = 0; j <= last; j++) {
          const i = at(j);
          if (!usable(i) || !take(j)) { on = false; continue; }
          if (on) ctx.lineTo(SX[i], SY[i]); else ctx.moveTo(SX[i], SY[i]);
          on = true;
        }
        ctx.stroke();
      };
      const flagged = j => j >= 0 && j <= last && FLAG[at(j)] === 1;
      stroke(inkFade, Math.min(1, LIT[first] * 1.15) * flat, j => !flagged(j));
      if (run) stroke(flag, flat, j => flagged(j) || flagged(j - 1) || flagged(j + 1));
    }
  });
  ctx.globalAlpha = 1;
}

let frame = 0;
function request() { if (!frame) frame = requestAnimationFrame(tick); }
function tick(now) {
  frame = 0;
  tilt = tilt.map((t, i) => t + (aim[i] - t) * 0.07);
  if (draw(now)) request();
}

// Size the canvas, fit the mark between the masthead and the logos, and put the lane labels on the lanes.
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const styles = getComputedStyle(document.documentElement);
  ink = styles.getPropertyValue('--color-night-ink').trim();
  flag = styles.getPropertyValue('--dot-flag').trim();
  const top = 100, bottom = strip.getBoundingClientRect().top + scrollY - 26;
  const wide = Math.min(W - 128, 1312);
  heroPose = { cx: W * 0.77, cy: (top + bottom) / 2, k: (bottom - top) / 26.4, roll: 0, yaw: -0.46, pitch: 0.2, squash: 1 };
  lanePose = { cx: W / 2, cy: H * 0.665, k: wide / 10.6, roll: -Math.PI / 4, yaw: 0, pitch: 0.1, squash: 0.26 };
  // The middle of each lane's front face, where its label sits.
  const edge = middle => {
    const y1 = middle * lanePose.squash, z = -HD;
    const y3 = y1 * Math.cos(lanePose.pitch) - z * Math.sin(lanePose.pitch);
    const z3 = y1 * Math.sin(lanePose.pitch) + z * Math.cos(lanePose.pitch);
    return Math.round(lanePose.cy + y3 * lanePose.k * FOCAL / (FOCAL + z3 * lanePose.k));
  };
  field.style.setProperty('--lane-x', `${Math.round((W - wide) / 2)}px`);
  field.style.setProperty('--before-y', `${edge(-LANE)}px`);
  field.style.setProperty('--after-y', `${edge(LANE)}px`);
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
  addEventListener('pointermove', event => {
    if (reduce.matches) return;
    aim = [(event.clientX / innerWidth - 0.5) * 0.16, (event.clientY / innerHeight - 0.5) * -0.08];
    request();
  }, { passive: true });
  reduce.addEventListener('change', () => { aim = [0, 0]; onScroll(); });
  start = performance.now();
  onScroll();
}
// The palette and the logo row's place are read once the stylesheet and fonts are in.
if (document.readyState === 'complete') setup();
else addEventListener('load', setup, { once: true });

/* ---------- Affiliations: as on the main page, one accessible set plus a visual copy for the moving row ---------- */
const logos = strip.querySelector('.logo-set');
const copy = logos.cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
logos.after(copy);
strip.classList.add('moving');
