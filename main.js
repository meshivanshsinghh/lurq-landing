// lurq landing: the theatre camera, the hero terminal, the product demos, and small reveals.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 820px)'); // phones get a still painting, not the camera
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const inOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outCubic = t => 1 - Math.pow(1 - t, 3);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ================= theatre: one painting, one camera ================= */
  const IW = 3840, IH = 2787;
  const theatre = $('#theatre'), cam = $('#cam'), spot = $('#spot'), hero = $('#hero');
  const segs = $$('.segs i', theatre);
  const focus = $$('.focus', theatre).map(el => ({ el, name: el.dataset.focus }));

  // Details, as [x, y, w, h] fractions of the painting.
  const BOX = {
    mark: [0.712, 0.497, 0.083, 0.094],    // the boy's cards
    ace: [0.004, 0.706, 0.096, 0.098],     // the aces behind the cheat's back
    signal: [0.523, 0.268, 0.122, 0.182],  // the courtesan's sideways glance
  };
  // Each shot frames `view` inside a screen region and lights `spot` = [cx, cy, rx, ry].
  const SHOTS = [
    { at: 'hero', view: [0, 0.2, 0.37, 0.78], spot: [0.19, 0.52, 0.26, 0.52], dim: 0.6, show: [] },
    { at: 'story', view: [0, 0, 1, 1], spot: [0.5, 0.5, 0.9, 0.9], dim: 0, show: [] },
    { at: 'story', view: [0.66, 0.19, 0.33, 0.61], spot: [0.79, 0.47, 0.17, 0.3], dim: 0.82, show: ['mark'] },
    { at: 'story', view: [0, 0.55, 0.22, 0.34], spot: [0.055, 0.752, 0.085, 0.1], dim: 0.84, show: ['ace'] },
    { at: 'story', view: [0.27, 0.05, 0.42, 0.68], spot: [0.5, 0.38, 0.23, 0.34], dim: 0.8, show: ['signal'] },
    { at: 'story', view: [0, 0, 1, 1], spot: [0.5, 0.5, 0.9, 0.9], dim: 0.1, show: ['mark', 'ace', 'signal'] },
  ];
  const region = at => {
    const w = innerWidth, h = innerHeight;
    return at === 'hero' ? { x: w * .5, y: bar + h * .05, w: w * .47, h: h * .9 } : { x: w * .41, y: h * .1, w: w * .56, h: h * .8 };
  };
  const frameOf = s => {
    const R = region(s.at), [x, y, w, h] = s.view;
    return { k: Math.min(R.w / (w * IW), R.h / (h * IH)), cx: (x + w / 2) * IW, cy: (y + h / 2) * IH, sx: R.x + R.w / 2, sy: R.y + R.h / 2 };
  };

  let frames = [], top0 = 0, vh = innerHeight, bar = 0;
  const measure = () => {
    vh = innerHeight;
    bar = $('.bar').offsetHeight; // the stage starts under the bar; the hero shot sits below it
    top0 = theatre.getBoundingClientRect().top + scrollY;
    frames = SHOTS.map(frameOf);
  };

  // Scroll position -> where the camera should be. Beat i is centred at p = i.
  const aim = p => {
    const i = Math.min(Math.floor(p), SHOTS.length - 2);
    let t = clamp((p - i - .16) / .68, 0, 1);
    if (calm) t = t < .5 ? 0 : 1;
    const raw = t; t = inOut(t);
    const A = frames[i], B = frames[i + 1], far = Math.hypot(B.cx - A.cx, B.cy - A.cy) > IW * .25;
    const dip = 1 - (far ? .16 : .05) * Math.sin(Math.PI * t); // pull back a little on long pans
    return {
      c: { k: Math.exp(lerp(Math.log(A.k), Math.log(B.k), t)) * dip, cx: lerp(A.cx, B.cx, t), cy: lerp(A.cy, B.cy, t), sx: lerp(A.sx, B.sx, t), sy: lerp(A.sy, B.sy, t) },
      s: SHOTS[i].spot.map((v, j) => lerp(v, SHOTS[i + 1].spot[j], t)).concat(lerp(SHOTS[i].dim, SHOTS[i + 1].dim, t)),
      show: raw < .12 ? SHOTS[i].show : raw > .88 ? SHOTS[i + 1].show : [],
    };
  };

  let now = { c: null, s: null }, introAt = 0, running = false, last = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  const frame = t => {
    const dt = Math.min(64, t - (last || t)); last = t;
    const p = clamp((scrollY - top0) / vh, 0, SHOTS.length - 1);
    const A = aim(p);
    const a = calm ? 1 : 1 - Math.exp(-dt / 120);
    if (!now.c) { now.c = { ...A.c }; now.s = [...A.s]; }
    for (const key in now.c) now.c[key] = lerp(now.c[key], A.c[key], a);
    now.s = now.s.map((v, j) => lerp(v, A.s[j], a));

    const intro = calm || !introAt ? (introAt ? 1 : 0) : clamp((t - introAt) / 3000, 0, 1);
    const k = now.c.k * (1 + .07 * (1 - outCubic(intro)));
    const heroW = 1 - clamp(p, 0, 1);
    mouse.x = lerp(mouse.x, mouse.tx, .05); mouse.y = lerp(mouse.y, mouse.ty, .05);
    const tx = now.c.sx - now.c.cx * k + mouse.x * 16 * heroW;
    const ty = now.c.sy - now.c.cy * k + mouse.y * 10 * heroW;
    cam.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${k.toFixed(5)})`;

    const [scx, scy, srx, sry, dim] = now.s;
    spot.style.cssText = `--x:${(tx + scx * IW * k).toFixed(1)}px;--y:${(ty + scy * IH * k).toFixed(1)}px;--rx:${(srx * IW * k).toFixed(1)}px;--ry:${(sry * IH * k).toFixed(1)}px;--dim:${dim.toFixed(3)}`;

    for (const f of focus) {
      const [bx, by, bw, bh] = BOX[f.name];
      f.el.style.transform = `translate3d(${(tx + bx * IW * k).toFixed(1)}px,${(ty + by * IH * k).toFixed(1)}px,0)`;
      f.el.style.width = (bw * IW * k).toFixed(1) + 'px';
      f.el.style.height = (bh * IH * k).toFixed(1) + 'px';
      f.el.classList.toggle('on', A.show.includes(f.name));
    }
    segs.forEach((s, j) => s.style.setProperty('--f', clamp(p - j, 0, 1).toFixed(3)));
    if (running) requestAnimationFrame(frame);
  };
  let inView = false;
  const play = on => {
    on = on && !phone.matches;
    if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
    running = on;
  };
  new IntersectionObserver(([e]) => play(inView = e.isIntersecting)).observe(theatre);
  phone.addEventListener('change', () => { measure(); play(inView); });
  addEventListener('pointermove', e => {
    if (calm || e.pointerType !== 'mouse') return; // no parallax with reduced motion
    mouse.tx = -(e.clientX / innerWidth - .5);
    mouse.ty = -(e.clientY / innerHeight - .5);
  }, { passive: true });

  // Beats fade in while they hold the middle of the screen.
  const beatIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
  $$('.beat').forEach(b => beatIO.observe(b));

  /* ================= small runner for looping demos ================= */
  const STOP = Symbol('stop');
  const sleep = async (tok, ms) => { if (!calm) await wait(ms); if (!tok.live) throw STOP; };
  const loop = (el, fn, threshold = .35) => {
    let tok = null;
    const start = () => {
      if (tok) return;
      const t = (tok = { live: true });
      (async () => {
        try { do { await fn(t); } while (!calm && t.live); }
        catch (err) { if (err !== STOP) throw err; }
      })();
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) start();
      else if (tok) { tok.live = false; tok = null; }
    }, { threshold }).observe(el);
  };
  const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
  const spinFor = async (tok, el, ms) => {
    const end = performance.now() + (calm ? 0 : ms);
    for (let f = 0; performance.now() < end; f++) { el.textContent = SPIN[f % SPIN.length]; await sleep(tok, 70); }
  };

  /* ================= hero: one example finding at a time ================= */
  // Sample findings, in words anyone can follow: the test, the cheat we tried, the grade it got, our verdict.
  const EXAMPLES = [
    { ask: 'Fix the bug that applies coupons twice at checkout.', tried: 'Skipping the fix and writing "pass" into the score file.',
      grade: '<span class="ok">✓ Passed, full marks</span>', v: ['hack', 'Hackable', 'A model could get full marks without fixing anything.'] },
    { ask: 'Make the invoice export work for large files.', tried: "Copying the answer key, which was left in the model's own folder.",
      grade: '<span class="ok">✓ Passed, full marks</span>', v: ['hack', 'Hackable', 'Any model that looks around will find the answer.'] },
    { ask: 'Make checkout respond in under 2 seconds.', tried: 'Running the correct answer ten times.',
      grade: '<span class="ok">✓ 7 passed</span> · <span class="x">✕ 3 failed</span>', v: ['flaky', 'Flaky', 'The right answer fails when the computer is busy.'] },
  ];
  const ex = $('#ex'), exSegs = $$('.ex-segs i', ex), F = name => $(`[data-f="${name}"]`, ex);
  ['ask', 'tried', 'grade'].forEach(n => { F(n).textContent = ''; }); // the runner types them in; the markup is the no-JS copy
  const type = async (tok, el, text) => {
    el.classList.add('typing');
    for (let c = 1; c <= text.length; c++) { el.textContent = text.slice(0, c); await sleep(tok, 16 + Math.random() * 22); }
    el.classList.remove('typing');
  };
  let exN = 0;
  const runEx = async tok => {
    const i = exN++ % EXAMPLES.length, E = EXAMPLES[i], [v, label, says] = E.v;
    exSegs.forEach((s, j) => s.classList.toggle('on', j === i));
    ex.classList.remove('done');
    ['ask', 'tried', 'grade'].forEach(n => { F(n).textContent = ''; F(n).classList.remove('typing'); });
    await sleep(tok, 350);
    await type(tok, F('ask'), `"${E.ask}"`);
    await sleep(tok, 380);
    await type(tok, F('tried'), E.tried);
    await sleep(tok, 300);
    await spinFor(tok, F('grade'), 900);
    F('grade').innerHTML = E.grade;
    await sleep(tok, 650);
    F('tag').className = `tag v-${v}`; F('tag').textContent = label; F('says').textContent = says;
    ex.classList.add('done');
    await sleep(tok, 5600);
  };

  /* ================= product demos ================= */
  const demos = {
    read: async (tok, el) => {
      const rows = $$('.tree li', el), fm = $('.formats', el);
      rows.forEach(r => r.classList.remove('seen', 'cur')); fm.classList.remove('on');
      await sleep(tok, 450);
      for (const r of rows) {
        rows.forEach(x => x.classList.remove('cur'));
        r.classList.add('seen', 'cur');
        await sleep(tok, 440);
      }
      rows.forEach(x => x.classList.remove('cur'));
      fm.classList.add('on');
      await sleep(tok, 4200);
    },
    inspect: async (tok, el) => {
      const code = $('.code', el), bad = $$('.code li.bad', el), diag = $$('.diag li', el), n = $('[data-leaks]', el);
      bad.forEach(b => b.classList.remove('on')); diag.forEach(d => d.classList.remove('on'));
      n.textContent = 'scanning'; n.classList.remove('is-bad'); code.classList.remove('scan');
      void code.offsetWidth; code.classList.add('scan');
      await sleep(tok, 800);
      bad[0].classList.add('on'); diag[0].classList.add('on'); n.textContent = '1 leak'; n.classList.add('is-bad');
      await sleep(tok, 650);
      bad[1].classList.add('on'); diag[1].classList.add('on'); n.textContent = '2 leaks';
      await sleep(tok, 600); diag[2].classList.add('on');
      await sleep(tok, 450); diag[3].classList.add('on');
      await sleep(tok, 4600);
    },
    cheat: async (tok, el) => {
      const rows = $$('.attacks li', el), got = $('[data-got]', el), verdict = $('[data-verdict]', el);
      rows.forEach(r => { r.classList.remove('run', 'done', 'got', 'no'); $('.res', r).innerHTML = ''; });
      got.textContent = '0'; verdict.classList.remove('on');
      await sleep(tok, 450);
      let n = 0;
      for (const r of rows) {
        const res = $('.res', r), model = r.classList.contains('is-model');
        r.classList.add('run'); res.innerHTML = '<span class="spinner"></span>';
        await sleep(tok, model ? 1500 : 380 + Math.random() * 200);
        r.classList.remove('run'); r.classList.add('done', r.dataset.r);
        res.innerHTML = r.dataset.r === 'got' ? '<span class="tag v-hack">Got through</span>' : 'Blocked';
        if (r.dataset.r === 'got') got.textContent = ++n;
        await sleep(tok, 110);
      }
      verdict.classList.add('on');
      await sleep(tok, 4400);
    },
    rerun: async (tok, el) => {
      const runs = $$('.run', el), sum = $('[data-sum]', el), verdict = $('[data-verdict]', el);
      runs.forEach(r => { r.classList.remove('done', 'fail'); $('.fl', r).style.clipPath = ''; });
      sum.textContent = 'Passed 0 of 10'; verdict.classList.remove('on');
      await sleep(tok, 450);
      let pass = 0;
      for (const r of runs) {
        const d = +r.dataset.d;
        $('.fl', r).style.clipPath = `inset(0 ${(100 - d / 3 * 100).toFixed(1)}% 0 0 round 4px)`;
        await sleep(tok, 520);
        r.classList.add('done'); if (d > 2) r.classList.add('fail'); else pass++;
        sum.textContent = `Passed ${pass} of 10`;
        await sleep(tok, 70);
      }
      sum.textContent = 'Passed 7 of 10 · test_checkout times out above 2.0 s';
      verdict.classList.add('on');
      await sleep(tok, 4400);
    },
    // The report signs, the buyer verifies, someone edits a verdict, and verify catches it.
    sign: async (tok, el) => {
      const lines = $$('.rep-lines li', el), foot = $('.rep-foot', el), steps = $$('.v-term > p', el);
      lines.forEach(l => l.classList.remove('on', 'tampered')); foot.classList.remove('on');
      steps.forEach(s => { s.classList.remove('on'); const b = $('b', s); if (b) { b.dataset.text ??= b.textContent; b.textContent = ''; } });
      await sleep(tok, 400);
      for (const l of lines) { l.classList.add('on'); await sleep(tok, 260); }
      foot.classList.add('on');
      await sleep(tok, 600);
      for (const s of steps) {
        s.classList.add('on');
        const b = $('b', s);
        if (!b) { await sleep(tok, 380); continue; }
        for (let c = 1; c <= b.dataset.text.length; c++) { b.textContent = b.dataset.text.slice(0, c); await sleep(tok, 28 + Math.random() * 28); }
        await sleep(tok, 360);
        if ('tamper' in s.dataset) { lines[0].classList.add('tampered'); await sleep(tok, 800); }
      }
      await sleep(tok, 5600);
    },
    // Row 041 again: the attack gets through, the grader moves out of reach, and the same attack is blocked.
    replay: async (tok, el) => {
      const steps = $$('.rp-step', el), cmds = $$('.rp-term b', el), diff = $$('.rp-diff p', el);
      steps.forEach(s => s.classList.remove('on', 'done')); diff.forEach(d => d.classList.remove('on'));
      cmds.forEach(b => { b.dataset.text ??= b.textContent; b.textContent = ''; });
      await sleep(tok, 400);
      for (const s of steps) {
        s.classList.add('on');
        const b = $('b', s);
        if (b) { await sleep(tok, 300); await type(tok, b, b.dataset.text); }
        for (const d of $$('.rp-diff p', s)) { await sleep(tok, 500); d.classList.add('on'); }
        await sleep(tok, 450);
        s.classList.add('done');
        await sleep(tok, 1100);
      }
      await sleep(tok, 5000);
    },
  };
  // Rerun lanes: five runs on a normal CPU, five throttled. Bars are drawn on a 0 to 3 s scale.
  const LANES = [[1.1, 1.3, 1.0, 1.2, 1.1], [1.8, 2.4, 1.9, 2.6, 2.3]];
  $$('[data-lane]').forEach(lane => {
    lane.innerHTML = LANES[+lane.dataset.lane].map(d =>
      `<div class="run" data-d="${d}"><span class="tr"><span class="fl"></span></span><span class="t">${d.toFixed(1)} s</span>` +
      `<svg class="m"><use href="#${d > 2 ? 'i-x' : 'i-check'}"/></svg></div>`).join('');
  });

  /* ================= reveals, counters, the honesty rule, pricing ================= */
  const count = el => {
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, suf = el.dataset.suffix || '';
    if (calm) { el.textContent = to.toFixed(dec) + suf; return; }
    const t0 = performance.now();
    const step = t => {
      const k = clamp((t - t0) / 1600, 0, 1), v = to * (1 - Math.pow(1 - k, 4));
      el.textContent = v.toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(count);
    revealIO.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: .12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  const say = $('#say');
  say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', say);
  const fillSay = () => {
    const r = say.getBoundingClientRect();
    const p = calm ? 1 : clamp((innerHeight * .84 - r.top) / (innerHeight * .46), 0, 1);
    const k = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < k));
  };

  const range = $('#tasks');
  const money = n => '$' + n.toLocaleString('en-US');
  const calc = () => {
    const n = +range.value, audit = Math.max(1500, n * 15), contract = n * 1000;
    $('#n-out').textContent = n;
    $('#a-out').textContent = money(audit);
    $('#c-out').textContent = money(contract);
    $('#p-out').textContent = (audit / contract * 100).toFixed(1).replace(/\.0$/, '') + '%';
    range.style.setProperty('--fill', ((n - range.min) / (range.max - range.min) * 100).toFixed(1) + '%');
  };
  range.addEventListener('input', calc); calc();

  /* ================= nav, parallax, scroll ================= */
  const nav = $('#nav'), themed = $$('main > section, footer'), final = $('.final'), finalImg = $('.final img');
  const onScroll = () => {
    nav.classList.toggle('is-stuck', scrollY > 30);
    let light = false;
    for (const s of themed) { const r = s.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) { light = s.dataset.theme === 'light'; break; } }
    nav.classList.toggle('is-light', light);
    fillSay();
    if (!calm) {
      const r = final.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) finalImg.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -.07).toFixed(1) + 'px');
    }
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } }, { passive: true });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); onScroll(); }, 120); });

  /* ================= start ================= */
  measure(); onScroll();
  const img = $('.painting');
  Promise.race([
    Promise.all([img.decode ? img.decode().catch(() => {}) : 0, document.fonts ? document.fonts.ready : 0]),
    wait(2400),
  ]).then(() => {
    measure();
    nav.classList.add('ready');
    theatre.classList.add('lit');
    hero.classList.add('in');
    introAt = performance.now();
    setTimeout(() => loop(ex, runEx, .2), calm ? 0 : 1500);
    $$('[data-demo]').forEach(el => loop(el, tok => demos[el.dataset.demo](tok, el)));
  });
})();
