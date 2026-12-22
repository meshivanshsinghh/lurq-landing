// A reload opens the page at the top instead of where the visitor left it.
history.scrollRestoration = 'manual';
const mast = document.querySelector('.mast');
const products = mast.querySelector('details');
const disclosure = products.querySelector('summary');
const menuItems = [...products.querySelectorAll('.menu a')];

function updateBar() {
  mast.classList.toggle('scrolled', window.scrollY > 4);
}
updateBar();
window.addEventListener('scroll', updateBar, { passive: true });
document.addEventListener('click', event => {
  if (!products.contains(event.target) || event.target.closest('a')) products.open = false;
});
products.addEventListener('focusout', event => {
  if (event.relatedTarget && !products.contains(event.relatedTarget)) products.open = false;
});
products.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    products.open = false;
    disclosure.focus();
  }
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  products.open = true;
  const index = menuItems.indexOf(document.activeElement);
  const direction = event.key === 'ArrowUp' ? -1 : 1;
  const next = index < 0 && direction < 0 ? menuItems.length - 1 : index + direction;
  menuItems[(next + menuItems.length) % menuItems.length].focus();
});

// Hero showcase. Four surfaces share one deck that stays in place. Resting the pointer on a panel opens it; a click or Enter on its
// header does the same. Each panel tells its story once: the first when the deck comes into view, the others when first opened.
{
  const intro = document.querySelector('.intro');
  const deck = intro.querySelector('.deck');
  const cols = [...deck.querySelectorAll('.col')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let open = 0, hovered = -1, wait = 0;

  // The pull request has two working tabs, Conversation and Files changed. A closing panel goes back to Conversation.
  function pick(col, index) {
    col.querySelectorAll('[role=tab]').forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  cols.forEach(col => {
    const tabs = [...col.querySelectorAll('[role=tab]')];
    tabs.forEach((tab, i) => tab.addEventListener('click', () => pick(col, i)));
    col.querySelector('[role=tablist]')?.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = {Home:0, End:1}[event.key] ?? tabs.findIndex(tab => tab.tabIndex === 0) ^ 1;
      pick(col, next);
      tabs[next].focus();
    });
  });

  // The story starts once the column has mostly finished widening, if it is still open.
  const reveal = i => setTimeout(() => open === i && cols[i].classList.add('found'), 350);
  // A story is never left half-played: a panel that closes mid-story jumps to its finished state, the way GSAP's
  // preventOverlaps and fastScrollEnd force a skipped animation to its end. A story that never started still plays later.
  const settle = col => col.classList.contains('found') && col.getAnimations({subtree:true})
    .forEach(a => a.animationName && isFinite(a.effect.getComputedTiming().endTime) && a.finish());

  function setOpen(index) {
    if (index === open) return;
    settle(cols[open]);
    open = index;
    cols.forEach((col, i) => {
      const on = i === index;
      col.classList.toggle('is-open', on);
      col.querySelector('.col-head button').setAttribute('aria-expanded', String(on));
      col.querySelector('.work').inert = !on;
      if (!on) pick(col, 0);
    });
    if (!cols[index].classList.contains('found')) reveal(index);
  }

  // Hover only answers a hand reaching for a panel. Until the visitor has seen the last panel, scrolling alone drives the
  // deck. After any scroll, the pointer has to travel a little before hover counts again: a pointer resting while a
  // trackpad scrolls barely moves, so the panel in view stays open. A short rest then filters out a pointer passing over.
  let lastScroll = -1e9, anchor = null, hoverReady = false, auto = true;
  const stopAuto = () => { auto = false; deck.classList.remove('auto'); };
  // Reaching the last panel, by scrolling or on its own, ends the first pass: hover opens panels, nothing advances by
  // itself, and once scrolling stops the deck stops pinning, so scrolling back up keeps the last panel in view.
  const passDone = () => { hoverReady = true; stopAuto(); settleLater(); };
  addEventListener('scroll', () => { lastScroll = performance.now(); anchor = null; }, {passive:true});
  deck.addEventListener('pointermove', event => {
    if (!hoverReady || event.pointerType !== 'mouse' || performance.now() - lastScroll < 300) return;
    if (!anchor) { anchor = [event.clientX, event.clientY]; return; }
    if (anchor !== true) { if (Math.hypot(event.clientX - anchor[0], event.clientY - anchor[1]) < 16) return; anchor = true; }
    const i = cols.indexOf(event.target.closest('.col'));
    if (i === hovered) return;
    hovered = i;
    clearTimeout(wait);
    if (i >= 0 && i !== open) wait = setTimeout(() => setOpen(i), calm.matches ? 0 : 120);
  });
  deck.addEventListener('pointerleave', () => { hovered = -1; clearTimeout(wait); });
  // A panel picked by click, tap or keyboard is the visitor's choice, so the deck stops moving on by itself.
  cols.forEach((col, i) => col.addEventListener('click', event => event.target.closest('.work') || (stopAuto(), setOpen(i))));

  // The first story waits for the visitor: their first scroll with the deck on screen, or their pointer or focus reaching the deck.
  const start = () => {
    if (open === 0 && !cols[0].classList.contains('found')) reveal(0);
    removeEventListener('scroll', onScroll);
  };
  const onScroll = () => scrollY > 40 && deck.getBoundingClientRect().top < innerHeight * .7 && start();
  addEventListener('scroll', onScroll, {passive:true});
  // Scrolling while the deck is pinned steps through the panels; hover and click still pick any panel in between.
  const showcase = intro.querySelector('.showcase');
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'));
  const progress = () => {
    const box = showcase.getBoundingClientRect(), run = box.height - deck.getBoundingClientRect().height;
    return {p:(bar + 24 - box.top) / run, run};
  };
  let step = 0, idle = 0, frame = 0;
  const stepper = () => {
    frame = 0;
    if (hoverReady) return settleLater();
    const {p} = progress();
    const raw = p * 4, next = Math.max(0, Math.min(3, Math.floor(raw)));
    // A small dead zone at each boundary, so a scroll that comes to rest on the line cannot flick panels back and forth.
    // A flick past the whole runway (p >= 1) still lands on the last panel.
    if (p < 1 && (next === step || Math.abs(raw - Math.max(next, step)) < .12)) return;
    step = next;
    if (next === 3) passDone();
    setOpen(next);
  };
  const onStep = () => { frame ||= requestAnimationFrame(stepper); };
  // The runway goes away only once scrolling has stopped, so a trackpad's glide never sees the page change length.
  // Scrolling up by the part of the runway already scrolled keeps the deck, and everything above it, where it was.
  const settleLater = () => { clearTimeout(idle); idle = setTimeout(collapse, 180); };
  const collapse = () => {
    if (showcase.classList.contains('passed')) return;
    if (performance.now() - lastScroll < 160) return settleLater();
    // Keep the deck where it is on screen. Measuring covers the browser's own scroll anchoring, which already makes up
    // for the removed runway when the visitor has scrolled past it; adding the runway's height on top would jump them back up.
    const top = deck.getBoundingClientRect().top;
    removeEventListener('scroll', onStep);
    showcase.classList.add('passed');
    scrollBy({top:deck.getBoundingClientRect().top - top, behavior:'instant'});
  };
  addEventListener('scroll', onStep, {passive:true});

  // When the citron line under the open header fills (its story plus reading time), the deck moves to the next panel,
  // but only while the deck is on screen and the visitor is not scrolling; otherwise it checks again shortly.
  deck.addEventListener('animationend', event => {
    if (event.animationName !== 'story-fill') return;
    const i = cols.indexOf(event.target.closest('.col'));
    const advance = () => {
      if (!auto || open !== i || i >= 3 || showcase.classList.contains('passed')) return;
      const r = deck.getBoundingClientRect();
      if (performance.now() - lastScroll < 600 || r.top > innerHeight * .75 || r.bottom < innerHeight * .25) return void setTimeout(advance, 800);
      if (i + 1 === 3) passDone();
      setOpen(i + 1);
    };
    advance();
  });
  // Any in-page link takes the runway away before its scroll starts (capture runs ahead of the scroll handlers), so the glide is
  // measured on the page's final length and never lurches when the runway would otherwise go at the end.
  // Any in-page link ends the deck's first pass at once, before the page's smooth scroll runs: the runway goes (so the scroll is
  // measured on the final page), hover turns on and nothing advances by itself. A panel opened by "See the full example" stays open.
  document.addEventListener('click', event => {
    if (!event.target.closest('a[href^="#"]')) return;
    hoverReady = true;
    stopAuto();
    collapse();
  }, true);
  deck.addEventListener('pointerenter', start, {once:true});
  deck.addEventListener('focusin', start, {once:true});

  if (calm.matches) cols.forEach(col => col.classList.add('found'));
  else deck.classList.add('is-live', 'auto');
  // Widths animate only after the first frame, so the page never opens on a half-drawn deck.
  requestAnimationFrame(() => requestAnimationFrame(() => deck.classList.add('can-move')));

  // One visible Request access, handed over by scroll: while the hero button slides under the sticky header, the header
  // button comes in by the same amount (0 while the hero button is below the header line, 1 once it is fully behind it).
  const heroAction = intro.querySelector('.hero-links .btn');
  let actionFrame = 0;
  const syncAction = () => {
    actionFrame = 0;
    const line = mast.getBoundingClientRect().bottom, b = heroAction.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (line - b.top) / b.height));
    mast.style.setProperty('--handoff', t.toFixed(3));
    mast.classList.toggle('action-hidden', t === 0);
  };
  addEventListener('scroll', () => { actionFrame ||= requestAnimationFrame(syncAction); }, {passive:true});
  syncAction();
}

// Who uses lurq. The row stays hidden on the first screen and shows once the deck pins under the header, the same point the panel scroll starts from.
// A hidden second copy of the logos makes the loop seamless; reduced motion keeps one still row.
{
  const users = document.querySelector('.users'), deck = document.querySelector('.deck');
  if (users && deck) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const set = users.querySelector('.users-set'), pause = users.querySelector('.users-pause'), copy = set.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true'); set.after(copy);
      users.classList.add('moving'); pause.hidden = false;
      pause.addEventListener('click', () => pause.setAttribute('aria-pressed', users.classList.toggle('paused')));
    }
    users.classList.add('is-live');
    const bar = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'));
    const sync = () => users.classList.toggle('shown', deck.getBoundingClientRect().top <= bar() + 25);
    // It docks 24px under the pinned deck, or 20px above the screen's bottom edge when the screen is too short for that.
    const dock = () => users.style.bottom = Math.max(20, innerHeight - (bar() + 24 + deck.getBoundingClientRect().height + 24 + users.offsetHeight)) + 'px';
    addEventListener('scroll', sync, {passive:true});
    addEventListener('resize', dock);
    dock(); sync();
  }
}

// Voices: both quotes rise in once they are on screen.
// Benchmark: when the heading scrolls in, its words rise one after another. When the table is well on screen, a line sweeps down the lurq columns and each "with lurq" score counts up from the model-alone score as it passes. Reduced motion, or no script, shows everything at once.
{
  // Runs once when an element's top is lift% above the screen's bottom edge, or already above the screen after a reload further down.
  const when = (el, lift, run) => new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
    observer.disconnect(); run();
  }, {rootMargin:`0px 0px -${lift}% 0px`}).observe(el);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, voices = document.querySelector('.voices'), bench = document.querySelector('.bench');
  if (voices && !still) { voices.classList.add('is-live'); when(voices, 10, () => voices.classList.add('seen')); }
  if (bench && !still) {
    bench.classList.add('is-live');
    when(bench.querySelector('h2'), 8, () => bench.classList.add('title-seen'));
    when(bench.querySelector('.bench-board'), 22, () => {
      bench.classList.add('seen');
      bench.querySelectorAll('[data-from]').forEach((el, n) => {
        const from = +el.dataset.from, to = parseInt(el.textContent), t0 = performance.now() + 250 + n * 60;
        const tick = now => {
          const p = Math.min(1, Math.max(0, (now - t0) / 1100));
          el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)) + '%';
          if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = from + '%'; requestAnimationFrame(tick);
      });
    });
  }
  // Where lurq runs: a line crosses the path a change takes and lights lurq's two stops; the three ways in rise below.
  const where = document.querySelector('.where');
  if (where && !still) { where.classList.add('is-live'); when(where.querySelector('.path'), 20, () => where.classList.add('seen')); }
  // Pricing: the plans rise in one after another.
  const price = document.querySelector('.price');
  if (price && !still) { price.classList.add('is-live'); when(price.querySelector('.plans'), 15, () => price.classList.add('seen')); }

  // Footer call to action: a globe of blocks turns slowly behind the heading, its last words type themselves out, and now and then
  // a land block lights up citron and fades. Land is Natural Earth 110m (public domain) at 2.5 degrees a cell, 144 x 72, packed
  // one bit a cell. Reduced motion draws one still frame. The globe only animates while it is on screen.
  const foot = document.querySelector('.foot'), globe = foot?.querySelector('.foot-globe'), typed = foot?.querySelector('.foot-type');
  if (globe?.getContext) {
    const land = Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/5///gAAAAAAAAAAAAAAAAEz/P//8ABwAAAADAAAAAAAABKZAP//8AAAAA4AH4AAAAAAADwDQAP/8AAAAGAH/4AIAAgEAAfG/gH/4AAAAGHf//9/gAB///1Ds4H/gAAf4F6///////8/////w+H8BAB/0/////////AP////UcHwCAD3/////////+A////8BgDgAAPn////////74AeB//+B6AAAAPn///////4CAAIAf//h+AAACFP///////gOAAAAP//7/gAANH////////wMAAAAH////wAAD/////////wAAAAAD///04AAD/////////wAAAAAD///8AAAB//X3/////gAAAAAD///wAAAB6+Dv/////EAAAAAD///gAAAPhvbz////8IAAAAAB///AAAAPAp/z///+IIAAAAAB///AAAAA8Af/////EwAAAAAAf/+AAAAH8AP/////BAAAAAAAX/4AAAAP/uv/////gAAAAAAAP8EAAAAP///v////gAAAAAAAD4EAAAA///3z////AAAAAAAAB4AAAAA///3+H//+gAAAAAAAA4gAAAB///7/D+fgAAAAAAAAA9gYAAA///7+B8PQAAAAAAAAAHgAAAB///94B4HggAAAAAAAAA4AAAB////gAwHwwAAAAAAAAAAoAAA///+QAwFgAAAAAAAAAAF/AAAf///wAAEAIAAAAAAAAAB/gAAPv//wAICAAAAAAAAAAAB/8AAAD//gAAGGAAAAAAAAAAD/8AAAD//AAADOAAAAAAAAAAD//AAAD/+AAADOjAAAAAAAAAD//4AAD/8AAABAg8AAAAAAAAD//8AAB/8AAAAgAeAAAAAAAAD//8AAB/8AAAABoIAAAAAAAAB//4AAB/8AAAAAAAAAAAAAAAB//wAAB/8QAAAADAAAAAAAAAAf/wAAB/8wAAAAfkAAAAAAAAAP/wAAB/wwAAAAf+AAAAAAAAAP/wAAB/xgAAAD//AAAAAAAAAP/AAAA/xgAAAH//AAAAAAAAAP+AAAA/gAAAAH//gAAAAAAAAf8AAAAfgAAAAD//gAAAAAAAAf8AAAAfAAAAAD//gAAAAAAAAf4AAAAcAAAAADw/gAAAAAAAAfgAAAAAAAAAAAAPAAAAAAAAAfAAAAAAAAAAAAACACAAAAAAA8AAAAAAAAAAAAACAEAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAwgAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAACAAAAAAAGAABEAAAAAAAAAAAEAAAAAAR/8f////gAAAAAAAA+AAAF////5//////wAAABAf+/AAB////////////gAAP////wAAP///////////+AAT////+ADj/////////////gAD/////4AH////////////8AAB/////////////////////w////////////////////////////////////////////////'), ch => ch.charCodeAt(0));
    const at = (x, y) => land[(y * 144 + x) >> 3] & (128 >> ((y * 144 + x) & 7));
    const c = globe.getContext('2d'), cell = 8, tilt = .4, ct = Math.cos(tilt), st = Math.sin(tilt), pings = [];
    let W, H, R, cx, cy, spin = 30, last = 0, frame = 0;
    const size = () => {
      const dpr = devicePixelRatio || 1;
      W = globe.clientWidth; H = globe.clientHeight; R = Math.floor(H * .46 / cell) * cell; cx = Math.round(W / 2); cy = Math.round(H / 2);
      globe.width = W * dpr; globe.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = now => {
      c.clearRect(0, 0, W, H);
      for (let y = cy - R; y < cy + R; y += cell) for (let x = cx - R; x < cx + R; x += cell) {
        const nx = (x + cell / 2 - cx) / R, ny = (cy - y - cell / 2) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        const nz = Math.sqrt(1 - d), gy = ny * ct + nz * st, gz = nz * ct - ny * st;
        const lat = Math.asin(gy) * 57.3, lon = ((Math.atan2(nx, gz) * 57.3 - spin) % 360 + 540) % 360 - 180;
        const on = at(Math.min(143, Math.floor((lon + 180) / 2.5)), Math.min(71, Math.floor((90 - lat) / 2.5)));
        c.fillStyle = on ? `rgba(214,218,224,${.05 + .15 * nz})` : `rgba(255,255,255,${.02 + .06 * (1 - nz) ** 4})`;
        c.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      }
      for (let i = pings.length; i--;) {
        const p = pings[i], age = (now - p.t) / 1800;
        if (age >= 1) { pings.splice(i, 1); continue; }
        const L = (p.lon + spin) / 57.3, la = p.lat / 57.3, X = Math.cos(la) * Math.sin(L), Yg = Math.sin(la), Zg = Math.cos(la) * Math.cos(L);
        const Y = Yg * ct - Zg * st, Z = Yg * st + Zg * ct;
        if (Z <= .15) continue;
        const x = cx - R + Math.floor((X * R + R) / cell) * cell, y = cy - R + Math.floor((R - Y * R) / cell) * cell;
        c.fillStyle = `rgba(196,244,90,${(1 - age) * Z})`;
        c.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      }
    };
    const tick = now => {
      spin += Math.min(50, now - (last || now)) * .004; last = now;
      if (Math.random() < .05) for (let n = 0; n < 20; n++) {
        const x = Math.random() * 144 | 0, y = 8 + Math.random() * 52 | 0;
        if (at(x, y)) { pings.push({lon: -180 + (x + .5) * 2.5, lat: 90 - (y + .5) * 2.5, t: now}); break; }
      }
      draw(now); frame = requestAnimationFrame(tick);
    };
    size(); draw(0);
    if (!still) new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !frame) { last = 0; frame = requestAnimationFrame(tick); }
      else if (!e.isIntersecting && frame) { cancelAnimationFrame(frame); frame = 0; }
    }).observe(globe);
    let resize;
    addEventListener('resize', () => { clearTimeout(resize); resize = setTimeout(() => { size(); draw(performance.now()); }, 150); });
  }
  if (typed) {
    const chars = [...typed.textContent].map(t => Object.assign(document.createElement('span'), {textContent: t})), caret = document.createElement('i');
    caret.className = 'caret';
    typed.replaceChildren(...chars, caret);
    if (!still) {
      chars.forEach(c => c.style.visibility = 'hidden'); typed.prepend(caret);
      when(typed, 10, () => chars.forEach((c, n) => setTimeout(() => { c.style.visibility = ''; c.after(caret); }, 250 + n * 60)));
    }
  }
}

// In-page links (header, footer, Back to top) glide to their section instead of jumping, and jump under reduced motion. Links whose own
// script already scrolls (the product section's) call preventDefault first and are left alone; the skip link keeps its native focus move.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]:not(.skip)'), to = a?.hash.length > 1 && document.querySelector(a.hash);
  if (!to || e.defaultPrevented) return;
  e.preventDefault(); history.pushState(null, '', a.hash);
  to.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
});

// Install commands (hero and footer) copy themselves; the label says so for two seconds.
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', () => navigator.clipboard.writeText(button.dataset.copy).then(() => {
  const label = button.querySelector('em');
  label.textContent = 'Copied';
  setTimeout(() => label.textContent = 'Copy', 2000);
})));
