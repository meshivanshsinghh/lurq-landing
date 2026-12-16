// Each illustration owns its clock. Keep the frame still while off screen or paused.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function illustration(canvas, paint) {
  const context = canvas.getContext('2d');
  const toggle = canvas.parentElement.querySelector('.motion-toggle');
  let time = 0, frame = 0, last = 0, width, height;
  let visible = false, paused = false;
  function draw() {
    context.clearRect(0, 0, width, height);
    paint(context, width, height, time, reduced.matches);
  }
  function tick(now) {
    if (last) time += Math.min(64, now - last) / 1000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    toggle.hidden = reduced.matches;
    draw();
    if (visible && !document.hidden && !paused && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    update();
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    update();
  });
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  return {draw, get paused() { return paused || reduced.matches; }};
}

const palette = getComputedStyle(document.documentElement);
const ink = palette.getPropertyValue('--ink').trim();
const accent = palette.getPropertyValue('--accent').trim();
const paper = palette.getPropertyValue('--paper').trim();
const {sin, cos, PI} = Math;
const tau = 2 * PI;
const mix = (a, b, t) => a + (b - a) * t;

// A family of cubic curves. Each control point has a position and a spread.
// All the threads come together at two knots where the shorter route splits off.
const longRoute = [
  [-80,232,0,162],
  [68,369,-18,0], [103,241,-52,-162], [191,132,-12,-63],
  [273,31,30,17], [281,20,14,119], [356,145,64,69],
  [409,233,49,14], [417,276,54,0], [488,276,0,0],
  [626,276,-69,0], [552,48,85,102], [708,48,27,131],
  [805,48,-53,91], [832,69,-57,63], [791,140,-51,28],
  [744,222,-35,-16], [837,236,-6,-21], [957,279,0,0],
  [1044,185,-15,35], [1033,24,28,186], [1150,84,28,154],
  [1276,149,-39,89], [1206,329,42,-151], [1340,329,-2,-157],
  [1430,329,-38,-157], [1467,202,-2,-200], [1510,155,0,-106]
];
function course(ctx, w, h, time, still) {
  const compact = w < 720;
  const sx = w / 1440, sy = (h - (compact ? 36 : 14)) / 410;
  const count = compact ? 23 : 43;
  // The first stroke opens into a bundle of threads on first view.
  const opening = still ? 1 : 1 - .84 * Math.pow(1 - Math.min(1,time/1.15),3);
  const phase = still ? .36 : (time / 4.4 + .06) % 1;
  const progress = Math.min(1,phase/.65);
  // As the bead arrives, the strands draw taut and tug at both ends.
  const tension = Math.exp(-Math.pow((phase - .65)*9,2));
  const lines = longRoute.map(([x,y,dx,dy], i) => {
    const travel = i === 9 || i === 18 ? 0 : 1;
    return [x + travel * sin(time * .76 + i * .68) * 22,
      y + travel * cos(time * .92 - i * .54) * 24,dx * opening,dy * opening];
  });
  const start = lines[9], end = lines[18];
  start[0] += 22*tension;
  end[0] -= 22*tension;
  const spread = 1 - .92*tension;
  const shortRoute = [start,[654,276+62*spread,-42,72*spread],[799,279+58*spread,42,70*spread],end];
  function thread(route,f) {
    const points = route.map(([x,y,dx,dy], i) => {
      const r = f + .13 * sin(PI * f) * sin(time * 1.14 + i * .95 + f * 2.2);
      return [(x + r * dx) * sx, (y + r * dy) * sy];
    });
    // Align the handles at each join to keep the threads smooth in motion.
    for(let i=3; i<points.length-1; i+=3) {
      const a=points[i-1], b=points[i], c=points[i+1];
      for (let k=0;k<2;k++) {
        const length = (c[k]-a[k])*.5;
        a[k] = b[k]-length;
        c[k] = b[k]+length;
      }
    }
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i=1; i<points.length; i+=3) ctx.bezierCurveTo(...points[i], ...points[i+1], ...points[i+2]);
    ctx.stroke();
    return points;
  }
  ctx.strokeStyle = ink;
  for (let j=0; j<=count; j++) {
    ctx.lineWidth = (compact ? .62 : .89) * (j % 7 ? 1 : 1.55);
    thread(lines, j/count);
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = (compact ? .95 : 1.55) + tension*1.5;
  for (let n=0; n<=8; n++) thread(shortRoute, n/26);
  const middle = thread(shortRoute, 4/26);
  function dot(x,y,radius,color) {
    ctx.beginPath();
    ctx.arc(x,y,radius,0,tau);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const radius = Math.max(4.5, Math.min(11, w/160));
  for (const [x,y] of [middle[0], middle[3]]) {
    dot(x,y,radius+2,paper);
    dot(x,y,radius,accent);
  }
  const t = progress, u = 1 - t;
  const position = [0,1].map(k => u*u*u*middle[0][k] + 3*u*u*t*middle[1][k] +
    3*u*t*t*middle[2][k] + t*t*t*middle[3][k]);
  const size = radius * Math.min(1,t*10,u*10);
  dot(...position,size,paper);
  dot(...position,size*.62,accent);
}
const courseCanvas = document.querySelector('#course');
if (courseCanvas.getContext('2d')) {
  illustration(courseCanvas, course);
  document.querySelector('.sketch').setAttribute('hidden','');
}

// Align two renders of the same model in screen space. The page scrolls normally,
// and the model counters the scroll so it holds still while the ball rolls.
// Without motion the renders stay in their own sections.
function connectCourtyard(onScroll) {
  const opening = document.querySelector('.opening');
  const affiliations = opening.querySelector('.affiliations');
  const overview = opening.querySelector('.inspection');
  const model = opening.querySelector('.maze');
  const drawing = opening.querySelector('.study-frame');
  const notes = drawing.querySelector('.map-notes');
  const desktop = matchMedia('(min-width:821px)');
  const fade = (start,end,value) => {
    const t = Math.min(1,Math.max(0,(value-start)/(end-start)));
    return t*t*(3-2*t);
  };
  let end, dx, dy, ratio, last, frame;
  function move(element,x,y,k) {
    element.style.transform = 'translate('+x+'px,'+y+'px) scale('+k+')';
  }
  function render() {
    frame = 0;
    const t = Math.max(0,Math.min(1,scrollY/end));
    if (t===last) return;
    last = t;
    // 0 to .4: the ball rolls. .4 on: the camera moves into the drawing.
    const z = fade(.4,.94,t);
    const k = mix(1,ratio,z);
    move(model,dx*z,dy*t,k);
    move(drawing,dx*(z-1),dy*(t-1),k/ratio);
    model.style.opacity = 1-fade(.6,.8,t);
    drawing.style.opacity = fade(.58,.78,t);
    notes.style.opacity = fade(.8,.95,t);
    affiliations.style.opacity = 1-fade(.05,.2,t);
    affiliations.style.transform = 'translateY('+Math.min(.2,t)*end*.83+'px)';
    affiliations.style.visibility = t>=.2 ? 'hidden' : '';
    onScroll(t);
  }
  function scroll() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function measure() {
    cancelAnimationFrame(frame);
    frame=0;
    last=-1;
    window.removeEventListener('scroll',scroll);
    model.style.transform = drawing.style.transform = '';
    if (reduced.matches || !desktop.matches) {
      for (const el of [model,drawing,notes,affiliations]) el.style.opacity='';
      affiliations.style.transform = affiliations.style.visibility = '';
      onScroll(null);
      return;
    }
    const a = model.getBoundingClientRect(), b = drawing.getBoundingClientRect();
    end = overview.getBoundingClientRect().top + scrollY;
    dx = b.left - a.left + (b.width - a.width)/2;
    dy = b.top - a.top + (b.height - a.height)/2;
    ratio = b.width/Math.min(a.width,a.height*4/3);
    window.addEventListener('scroll',scroll,{passive:true});
    render();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(opening.querySelector('.hero'));
  resize.observe(overview);
  resize.observe(affiliations);
  reduced.addEventListener('change',measure);
  desktop.addEventListener('change',measure);
  measure();
}

// The solid route bypasses the required stop on the dashed route.
// The ball wakes on load and rolls a little way; scrolling carries it to the exit.
function setupMaze() {
  const track = document.getElementById('maze-track');
  const ball = document.getElementById('runner');
  const skipped = document.querySelector('.callout.skipped');
  const passed = document.querySelector('.callout.passed');
  const length = track.getTotalLength();
  const clamp = v => Math.min(1,Math.max(0,v));
  let still = true, intro = 0, shown = 0, target = 0, begin = 0, frame = 0;
  track.style.strokeDasharray = String(length);

  // p runs from 0 at the start to 1 at the exit. The easing rolls off and settles.
  function paint() {
    const p = still ? 1 : intro + (1-intro)*shown;
    const distance = length * (p - .6*sin(p*tau)/tau);
    const position = track.getPointAtLength(distance);
    ball.setAttribute('transform','translate('+position.x+' '+position.y+')');
    track.style.strokeDashoffset = String(length-distance);
    ball.style.opacity = still ? '' : String(clamp(Math.max(intro*12,shown*20)));
    skipped.style.opacity = String(clamp((p-.52)/.1));
    passed.style.opacity = String(clamp((p-.93)/.07));
  }
  // One loop eases the ball toward the scroll position and plays the wake-up.
  function tick(now) {
    begin ||= now;
    const k = clamp((now-begin-500)/1100);
    intro = .14*(1-(1-k)**3);
    shown += (target-shown)*.2;
    if (Math.abs(target-shown) < .0005) shown = target;
    paint();
    frame = k < 1 || shown !== target ? requestAnimationFrame(tick) : 0;
  }
  connectCourtyard(t => {
    still = t === null;
    if (still) {
      cancelAnimationFrame(frame);
      frame = 0;
      paint();
      return;
    }
    target = clamp(t/.4);
    if (!frame) frame = requestAnimationFrame(tick);
  });
}

// One accessible set of affiliations, plus a visual copy for the moving row.
function setupLogos() {
  const section = document.querySelector('.affiliations');
  const logos = section.querySelector('.logo-set');
  const copy = logos.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');

  logos.after(copy);
  section.classList.add('moving');
}
setupLogos();
setupMaze();

// Project the same grid as a sheet, a pinched tube, an unbroken ring and a closed sphere.
// Interpolate the geometry so a second click can redirect a change in progress.
const steps = [...document.querySelectorAll('.steps details')];
const surface = document.querySelector('#surface');
if (surface.getContext('2d')) {
  const instrument = surface.parentElement;
  instrument.hidden = false;
  // Keep the keyboard order in sync with the stacked layout.
  const narrow = matchMedia('(max-width:820px)');
  function positionInstrument() {
    const instructions = document.querySelector('.steps');
    if (narrow.matches) instructions.before(instrument);
    else instructions.after(instrument);
  }
  positionInstrument();
  narrow.addEventListener('change',positionInstrument);
  const segments = 32;
  const grid = [];
  const paths = [];
  for (let i=0; i<=segments; i++) {
    const u = i/segments;
    for (let j=0; j<=segments; j++) {
      const v = j/segments, a = tau*u, b = tau*v;
      const r = .41 + 1.26 * (v-.5)**2, ring = .565 + .245*cos(b);
      grid.push([
        [(u-.5)*1.35, .19*cos(a)*sin(b*.5) - .17*sin(a+b), (v-.5)*1.35],
        [r*cos(a+v), (v-.5)*1.3, r*sin(a+v)],
        [ring*cos(a),.245*sin(b),ring*sin(a)],
        [.68*sin(PI*v)*cos(a), .68*cos(PI*v), .68*sin(PI*v)*sin(a)]
      ]);
    }
    if (i%2===0) {
      const ids = Array.from({length:segments+1},(_,k) => k);
      paths.push(ids.map(k=>i*(segments+1)+k), ids.map(k=>k*(segments+1)+i));
    }
  }
  const weights = [1,0,0,0];
  const points = grid.map(() => [0,0]);
  let active = 0, previous = 0;
  const figure = illustration(surface, (ctx,w,h,time,still) => {
    const factor = still ? 1 : 1 - Math.exp(-8 * (time-previous));
    previous = time;
    for (let i=0; i<weights.length; i++) weights[i] = mix(weights[i], Number(i===active), factor);
    const spin = time * .26 + .68, tilt = .47 + .19 * sin(time * .53) + .34 * weights[2];
    const ca = cos(spin), sa = sin(spin), cb = cos(tilt), sb = sin(tilt);
    for (let i=0; i<grid.length; i++) {
      let x = 0, y = 0, z = 0;
      grid[i].forEach((shape,n) => {
        x += shape[0]*weights[n];
        y += shape[1]*weights[n];
        z += shape[2]*weights[n];
      });
      const depth = z*ca - x*sa;
      const scale = w*.435 / (1 - (depth*cb+y*sb)*.16);
      points[i][0] = w*.5 + (x*ca+z*sa)*scale;
      points[i][1] = h*.5 + (y*cb-depth*sb)*scale;
    }
    ctx.lineWidth = Math.max(.85, w/420);
    ctx.setLineDash([w/95,w/118]);
    ctx.strokeStyle = ink;
    ctx.beginPath();
    for (const path of paths) {
      ctx.moveTo(...points[path[0]]);
      for (let p=1;p<path.length;p++) ctx.lineTo(...points[path[p]]);
    }
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth *= 2.2;
    ctx.setLineDash([]);
    ctx.beginPath();
    for (const index of paths[17]) ctx.lineTo(...points[index]);
    ctx.stroke();
  });
  steps.forEach((item,i) => {
    item.addEventListener('toggle', () => {
      if (!item.open || active===i) return;
      active = i;
      if (figure.paused) weights.forEach((_,n) => weights[n] = Number(n===i));
      figure.draw();
      // Closing a taller panel above this one can move its summary off screen.
      if (item.getBoundingClientRect().top < 0) item.scrollIntoView({block:'nearest'});
    });
  });
}

// Section 3: once the lines are drawn, light runs along them, one task at a time.
// A pulse is white until its check catches it, then it takes that verdict's colour.
const flowFigure = document.querySelector('.flow');
const pulseCanvas = flowFigure.querySelector('.pulses');
if (pulseCanvas.getContext('2d')) {
  const tone = getComputedStyle(flowFigure);
  const colours = {broken:'--violet-lit', hackable:'--red-lit', flaky:'--amber-lit', ok:'--green-lit'};
  for (const name in colours) colours[name] = tone.getPropertyValue(colours[name]).trim();
  const spacing = 3, speed = 330, every = .24, tail = 96; // px between samples, px a second, seconds between pulses, px of trail
  const golden = .6180339887;
  let routes = [], sampledAt = 0, longest = 0, since = null;
  function sample(width) {
    const svg = flowFigure.querySelector('.strands');
    const scale = width / svg.viewBox.baseVal.width;
    const lines = [...svg.querySelectorAll('path')];
    routes = [];
    // main.js writes each task as a pair: the line in, then the turn down to its count.
    for (let i=0; i<lines.length; i+=2) {
      const points = [];
      let bend = 0;
      for (const path of [lines[i], lines[i+1]]) {
        if (path === lines[i+1]) bend = points.length;
        const length = path.getTotalLength();
        for (let s=0; s<length; s+=spacing/scale) {
          const {x, y} = path.getPointAtLength(s);
          points.push([x*scale, y*scale]);
        }
      }
      routes.push({points, bend, colour:colours[lines[i+1].getAttribute('class')]});
    }
    longest = Math.max(...routes.map(r => r.points.length)) * spacing + tail;
    sampledAt = width;
  }
  illustration(pulseCanvas, (ctx, w, h, time, still) => {
    if (still || !w || !flowFigure.classList.contains('drawn')) {
      since = null;
      return;
    }
    if (sampledAt !== w) sample(w);
    since ??= time;
    const now = time - since;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = ctx.lineJoin = 'round';
    for (let k=Math.floor(now/every); k>=0; k--) {
      const age = now - k*every, pace = speed * (.86 + .28*((k*.7548776662) % 1));
      if (age * speed * .86 > longest) break;
      if (age * pace > longest) continue;
      // A low-discrepancy sequence spreads consecutive pulses across all fifty tasks.
      const {points, bend, colour} = routes[Math.floor(((k+1)*golden % 1) * routes.length)];
      const head = Math.min(Math.floor(age*pace/spacing), points.length-1);
      const end = Math.max(0, Math.floor((age*pace - tail)/spacing));
      if (head - end < 1) continue;
      // Caught pulses burn brighter than the ones still on their way.
      const caught = head >= bend, hue = caught ? colour : '#d9dee6';
      const trail = ctx.createLinearGradient(...points[end], ...points[head]);
      trail.addColorStop(0, hue + '00');
      trail.addColorStop(1, hue);
      ctx.beginPath();
      ctx.moveTo(...points[end]);
      for (let i=end+1; i<=head; i++) ctx.lineTo(...points[i]);
      ctx.strokeStyle = trail;
      ctx.globalAlpha = caught ? .38 : .12;
      ctx.lineWidth = caught ? 6 : 5;
      ctx.stroke();
      ctx.globalAlpha = caught ? 1 : .7;
      ctx.lineWidth = caught ? 2 : 1.5;
      ctx.stroke();
    }
  });
}

// Reveal the painting as it enters.
// All effects are decorative and the unenhanced page shows the final frame.
function onView(element, paint) {
  function render() {
    const rect = element.getBoundingClientRect();
    const distance = Math.min(innerHeight*.8, rect.height + innerHeight*.12);
    const fraction = (innerHeight - rect.top) / distance;
    paint(reduced.matches ? 1 : Math.max(0,Math.min(1,fraction)));
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll',render,{passive:true});
      window.addEventListener('resize',render);
      render();
    } else {
      window.removeEventListener('scroll',render);
      window.removeEventListener('resize',render);
    }
  }).observe(element);
  reduced.addEventListener('change',render);
  render();
}
if (CSS.supports('mask-position','0% 0%')) {
  const painting = document.querySelector('.canvas');
  const study = painting.querySelector('img').cloneNode();
  study.alt = '';
  study.className = 'study';
  painting.insertBefore(study,painting.lastElementChild);
  onView(painting, fraction => {
    study.style.maskPosition = (100 * (1-fraction)) + '% 0%';
  });
}
// Research: one line visits each step of a study, then branches into what we've published.
// It is drawn down to the reader's eye line, 62% of the way down the screen.
// Every bend is vertical where it meets a point, so the line meets each stop head on.
function wave(points) {
  return points.slice(1).reduce((d, p, i) => {
    const q = points[i], t = (p[1]-q[1])/2;
    return d + `C${q[0]} ${q[1]+t} ${p[0]} ${p[1]-t} ${p}`;
  }, 'M' + points[0]);
}
const library = document.querySelector('.library');
const route = library.querySelector('.route');
const beats = [...library.querySelectorAll('.beats li')];
let strokes = [], stops = [];
function plotRoute() {
  const box = route.getBoundingClientRect();
  if (!box.width) return;
  const local = (x, y) => [Math.round(x-box.left), Math.round(y-box.top)];
  const heading = library.querySelector('h2').getBoundingClientRect();
  const start = local(box.left+box.width*.72, heading.top+heading.height*.55);
  // Each stop sits just past its sentence, level with the middle of it, so the line never crosses the words.
  stops = beats.map(li => {
    const lines = [...li.firstElementChild.getClientRects()];
    const block = li.getBoundingClientRect();
    return local(Math.max(...lines.map(line => line.right))+28, block.top+block.height/2);
  });
  const last = stops.at(-1)[1];
  const fan = [Math.round(box.width/2), Math.round(last + (box.height-last)*.3)];
  // Between stops the line swings out to the right, less each time, like a route being explored.
  const points = [start];
  stops.forEach((stop,i) => {
    points.push(stop);
    if (stops[i+1]) points.push([stop[0]+box.width*(.22-.08*i), (stop[1]+stops[i+1][1])/2]);
  });
  points.push(fan);
  const ends = [...library.querySelectorAll('.panels > *')].map(card => {
    const rect = card.getBoundingClientRect();
    return [Math.round(rect.left-box.left+rect.width/2), Math.round(box.height)];
  });
  const branch = end => wave([fan, end]);
  // The study that hasn't run yet gets a dashed branch, revealed through a mask.
  const planned = branch(ends.pop());
  route.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  route.innerHTML = `<mask id="route-next" maskUnits="userSpaceOnUse"><path d="${planned}" fill="none" stroke="#fff" stroke-width="12"/></mask>`
    + `<path d="${wave(points)}"/>` + ends.map(end => `<path d="${branch(end)}"/>`).join('')
    + `<path class="next" d="${planned}" mask="url(#route-next)"/>`
    + `<circle cx="${start[0]}" cy="${start[1]}" r="9"/>`
    + stops.map(([x,y]) => `<circle class="stop" cx="${x}" cy="${y}" r="6"/>`).join('');
  // Sample each stroke once, so the scroll handler only has to look up a length.
  strokes = [...route.querySelectorAll('path:not(.next)')].map(path => {
    const total = path.getTotalLength(), samples = [];
    for (let s=0; s<=total; s+=6) samples.push([s, path.getPointAtLength(s).y]);
    path.style.strokeDasharray = total;
    return {path, total, samples};
  });
  library.classList.add('armed');
  drawRoute();
}
function drawRoute() {
  const eye = reduced.matches ? Infinity : innerHeight*.62 - route.getBoundingClientRect().top;
  for (const {path, total, samples} of strokes) {
    const next = samples.find(([,y]) => y > eye);
    path.style.strokeDashoffset = next ? total - next[0] : 0;
  }
  route.querySelectorAll('.stop').forEach((stop,i) => {
    const reached = stops[i][1] <= eye;
    stop.classList.toggle('on', reached);
    beats[i].classList.toggle('reached', reached);
  });
}
let routeFrame = 0;
addEventListener('scroll', () => { routeFrame ||= requestAnimationFrame(() => { routeFrame = 0; drawRoute(); }); }, {passive:true});
reduced.addEventListener('change', drawRoute);
new ResizeObserver(plotRoute).observe(library);
document.fonts.ready.then(plotRoute);

// Touchscreens show the same color details as a pointer hover.
if (matchMedia('(hover:none)').matches) {
  document.querySelectorAll('.panels a').forEach(panel => {
    onView(panel, fraction => panel.classList.toggle('in-color',fraction > .7));
  });
}
