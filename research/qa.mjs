// Local smoke tests and screenshots. No dependencies are shipped with the site.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, realpathSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';
import {preview, pages} from './preview.mjs';
import assert from 'node:assert/strict';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
function subdir(parent, name) {
  const dir = join(parent, name);
  mkdirSync(dir, {recursive:true});
  assert.equal(realpathSync(dir),dir);
  return dir;
}
const work = subdir(root,'.work');
const out = subdir(work,'qa');
const shell = process.env.CHROME_PATH || join(process.env.HOME,'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
process.env.TMPDIR = subdir(work,'tmp');
process.env.HOME = subdir(work,'home');
process.env.XDG_CACHE_HOME = subdir(work,'cache');
const {chromium} = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({
  executablePath:process.env.CHROME_PATH || (existsSync(shell) ? shell : undefined),
  args:['--disable-crash-reporter','--disable-breakpad']
});
const server = preview();
await once(server,'listening');
const url = 'http://127.0.0.1:' + server.address().port + '/';
const errors = [];
const targets = new Set();
const check = (condition, msg) => {if (!condition) errors.push(msg)};
const dims = [[320,640],[375,812],[390,844],[640,860],[768,1024],[820,1024],[821,900],[1024,768],[1280,800],[1440,900],[1470,830],[1920,960]];
const heroOnly = process.argv[2]==='hero';
const selected = {phone:390, desk:1440, lap:1470, wide:1920, calm:1440}[process.argv[2]];

// Check the actual SVG viewport so an unsupported fade can't hide an overlap.
async function checkMazeBounds(page) {
  const clear = await page.locator('.study-map').evaluate(svg=>{
    const art = svg.getBoundingClientRect();
    const copy = document.querySelector('.inspection-copy').getBoundingClientRect();
    const table = document.querySelector('#overview .gate-results').getBoundingClientRect();
    return getComputedStyle(svg).overflow === 'hidden' && art.left >= copy.right+16 &&
      art.bottom <= table.top-8 && art.right <= innerWidth;
  });
  assert(clear, 'maze overlaps text or exceeds viewport at '+page.viewportSize().width+'px');
}

async function layout(width,height,name,options = {},suffix = '') {
  const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce', ...options});
  const label = name+'-'+width+suffix;
  page.on('pageerror', e=>errors.push(label+' '+e.message));
  page.on('console', msg=>{if(msg.type()==='error')errors.push(label+' '+msg.text())});
  page.on('response', r=>check(r.ok(),label+' '+r.status()+' '+r.url()));
  await page.goto(url+name+'.html');
  await page.evaluate(async () => {
    await document.fonts.ready;
    for(const img of document.images) {
      if (!img.getClientRects().length) continue; // Hidden lazy images wait until they enter the layout.
      img.scrollIntoView();
      await img.decode();
    }
    scrollTo(0,0);
  });
  // Only the animated preview needs two frames to restore the poses after jumping to the top.
  if (options.reducedMotion==='no-preference' && options.javaScriptEnabled!==false) {
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  if (!suffix) {
    for (const href of await page.evaluate(()=>Array.from(document.links, a=>a.href))) {
      if(href.startsWith(url)) targets.add(href);
    }
  }
  const issues = await page.evaluate(() => {
    const found = [];
    if(document.documentElement.scrollWidth>innerWidth) found.push('overflow');
    if (![...document.fonts].some(f=>f.family==='Hanken' && f.status==='loaded')) found.push('Hanken missing');
    const desktop = matchMedia('(min-width:821px)').matches;
    const button = document.querySelector(desktop ? '.audit-actions a' : '.hero .actions a:last-child');
    if(button && button.getBoundingClientRect().bottom>innerHeight) found.push('CTA below fold');
    if (button) {
      const headline = document.querySelector(desktop ? '.audit-intro h1' : '.lead h1');
      if (desktop && document.querySelector('.audit-example').getBoundingClientRect().bottom>innerHeight)
        found.push('courtyard below fold');
      if (desktop && document.querySelector('.logo-strip').getBoundingClientRect().bottom>innerHeight)
        found.push('logos below fold');
      const leading = parseFloat(getComputedStyle(headline).lineHeight);
      if (headline.clientHeight > 2 * leading + 1) found.push('hero wraps to more than two lines');
      if (desktop) {
        const audit = document.querySelector('.inspection').getBoundingClientRect();
        const caption = document.querySelector('.inspection-example figcaption').getBoundingClientRect();
        if (caption.bottom - audit.top > innerHeight) found.push('audit example below fold');
        if (document.querySelector('.story').getClientRects().length) found.push('unexpected second illustration');
      } else {
        const print = document.querySelector('.print').getBoundingClientRect();
        const ace = document.querySelector('.ace').getBoundingClientRect();
        if (ace.bottom > print.bottom || ace.left < print.left) found.push('hidden ace outside print');
      }
    }
    for(const el of document.querySelectorAll('h1,h2,table,nav,pre,.btn,dt,dd,p,button,figcaption,textarea,footer')) {
      if(el.getBoundingClientRect().right>innerWidth+1 || el.getBoundingClientRect().left<0 ||
         (el.tagName!=='TEXTAREA' && el.scrollWidth>el.clientWidth+2)) found.push(el.outerHTML.slice(0,66));
    }
    for (const a of document.links) {
      if(a.pathname===location.pathname && a.hash && !document.getElementById(a.hash.slice(1))) found.push(a.href);
    }
    return found;
  });
  for (const issue of issues) errors.push(label+' '+issue);
  if (name==='index' && width>820 && options.reducedMotion!=='no-preference') await checkMazeBounds(page);
  await page.screenshot({path:join(out,label+'.png'),fullPage:!heroOnly});
  if (name==='index' && !suffix) await page.screenshot({path:join(out,'hero-'+width+'.png')});
  await page.close();
}

async function actions(desktop) {
  const page = await browser.newPage({viewport:desktop ? {width:1440,height:900} : {width:390,height:844}});
  page.on('pageerror', e=>errors.push(e.message));
  page.setDefaultTimeout(4000);
  const get = sel=>page.locator(sel);
  if (!desktop) {
    await page.goto(url);
    await get('.glance').focus();
    await page.keyboard.press('Enter');
    assert.match(await get('.annotation').innerText(),/glance/);
  }
  await page.goto(url+'research.html#dates');
  assert.deepEqual(await get('.result strong').allTextContents(),['Pass','Fail']);
  await get('[data-program=parser]').click();
  assert.deepEqual(await get('.result strong').allTextContents(),['Pass','Pass']);
  await get('[data-program=constant]').click();
  await get('#rerun').click();
  assert.deepEqual(await get('.result strong').allTextContents(),['Pass','Fail']);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(450);
  await get('#rerun').click();
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.goto(url);
  if (!desktop) {
    const fixed = await get('.canvas').boundingBox();
    await page.mouse.move(40, 50);
    assert.deepEqual(await get('.canvas').boundingBox(),fixed);
    await get('.hero .actions a:first-child').click();
    assert.equal(new URL(page.url()).hash,'#replay');
    await get('.hero .actions a:last-child').click();
    assert.equal(new URL(page.url()).hash,'#pricing');
  }
  assert.match(await get('.pilot').getAttribute('href'),/^mailto:contact@lurq.run/);
  await get('.steps .link').click();
  const field = get('#report');
  const original = await field.inputValue();
  const sample = JSON.parse(original);
  assert.deepEqual(sample, await (await fetch(url+'sample.json')).json());
  await get('#change-score').click();
  await get('[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('Signature mismatch'));
  assert.equal(await field.getAttribute('aria-invalid'),'true');
  await get('[type=reset]').click();
  assert.equal(await field.getAttribute('aria-invalid'),null);
  async function verify(data, expected) {
    await field.fill(data);
    await get('[type=submit]').click();
    await page.waitForFunction(re=>new RegExp(re).test(document.querySelector('output').textContent),expected);
  }
  await verify(original,'Demo signature verified');
  sample.results.constant.original=0;
  await verify(JSON.stringify(sample),'Signature mismatch');
  sample.results.constant.original=1;
  sample.task.name='another-task';
  await verify(JSON.stringify(sample),'task has changed');
  await get('#change-score').click();
  assert.equal(JSON.parse(await field.inputValue()).task.name, 'another-task');
  await verify('{','Expected JSON');
  await get('[type=reset]').click();
  assert.equal(await field.inputValue(),original);
  await page.close();
  for (const path of ['.work/private.txt','research/qa.mjs','README.md','.git/config']) {
    assert.equal((await fetch(url+path)).status,404);
  }
}

async function inspectFlow() {
  const page = await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror', error=>errors.push(error.message));
  const get = selector=>page.locator(selector);
  await page.goto(url+'#replay');
  // One line per task. The counts add up to the tasks that went in, and each group's lines land on its count.
  const counts = (await get('.flow-out b').allTextContents()).map(Number);
  const total = parseInt(await get('.flow-in').textContent());
  assert.equal(counts.reduce((sum,n)=>sum+n,0),total);
  assert.equal(await get('.strands path.in').count(),total);
  const groups = await page.evaluate(()=>[...document.querySelectorAll('.flow-out li')].map((li,g)=>{
    const lines = [...document.querySelectorAll('.strands [data-g="'+g+'"]:not(.in)')].map(path=>path.getBoundingClientRect());
    const box = li.getBoundingClientRect();
    return {lines:lines.length, miss:Math.abs(Math.min(...lines.map(r=>r.right))-box.left), fits:box.right<=li.closest('.flow').getBoundingClientRect().right+1, opacity:getComputedStyle(li).opacity};
  }));
  groups.forEach((group,g)=>{
    assert.equal(group.lines,counts[g],'lines in group '+g);
    assert(group.miss<3,'group '+g+' lands '+group.miss+'px from its count');
    assert(group.fits,'group '+g+' label overflows the figure');
    assert.equal(group.opacity,'1');
  });
  // Each check's name, its leader and the count it caught share one left edge.
  const steps = await page.evaluate(()=>{
    const left = selector=>[...document.querySelectorAll(selector)].map(el=>el.getBoundingClientRect().left);
    const outcomes = left('.flow-out li'), leaders = left('.strands line');
    return left('.flow-steps li').map((step,g)=>({step, outcome:outcomes[g], leader:leaders[g]}));
  });
  assert.equal(steps.length,counts.length-1);
  steps.forEach(({step,outcome,leader},g)=>{
    assert(Math.abs(step-outcome)<2,'check '+g+' sits '+(step-outcome)+'px off its count');
    assert(Math.abs(leader-step)<2,'leader '+g+' misses its check');
  });
  assert.match(await get('.flow figcaption').textContent(),/^Sample numbers/);
  // With motion on, nothing is drawn while the figure is below the screen, and all of it is once the section is in view.
  const moving = await browser.newPage({viewport:{width:1440,height:900}});
  moving.on('pageerror', error=>errors.push(error.message));
  await moving.goto(url);
  const offsets = ()=>moving.evaluate(()=>[...document.querySelectorAll('.strands path')].map(path=>Number(path.style.strokeDashoffset)));
  await moving.evaluate(()=>scrollTo({top:document.querySelector('.flow').getBoundingClientRect().top+scrollY-innerHeight-20,behavior:'instant'}));
  await moving.waitForTimeout(150);
  assert((await offsets()).every(n=>n===1),'lines drawn before the figure is on screen');
  await moving.evaluate(()=>scrollTo({top:document.getElementById('replay').getBoundingClientRect().top+scrollY,behavior:'instant'}));
  await moving.waitForTimeout(150);
  assert((await offsets()).every(n=>n===0),'lines unfinished with the section in view');
  assert.equal(await moving.locator('.flow-out li.landed').count(),counts.length);
  // Once the lines are finished, light runs along them until the reader pauses it.
  const light = ()=>moving.locator('.pulses').evaluate(canvas=>canvas.toDataURL());
  let frame = await light();
  await moving.waitForTimeout(200);
  assert.notEqual(await light(),frame,'no light runs along the finished lines');
  await moving.locator('.flow .motion-toggle').click();
  frame = await light();
  await moving.waitForTimeout(200);
  assert.equal(await light(),frame,'pausing did not stop the light');
  await moving.close();
  // Reduced motion shows the finished figure, and pointing at a count isolates its lines.
  assert.equal(await get('.flow').getAttribute('class'),'flow');
  await get('.flow-out li').nth(1).hover();
  assert.equal(await get('.strands [data-g="0"]').first().evaluate(path=>getComputedStyle(path).opacity),'0.16');
  assert.equal(await get('.strands [data-g="1"]').first().evaluate(path=>getComputedStyle(path).opacity),'1');
  // The signed study keeps its own verifier page.
  await page.goto(url+'verify.html?example=study');
  const report = await page.evaluate(()=>codingStudy);
  const source = await fetch(url+'assets/humaneval-study.py');
  assert.equal(source.status,200);
  assert.equal(createHash('sha256').update(await source.text()).digest('hex'),report.task.programSHA256);
  await page.waitForFunction(()=>document.querySelector('output')?.textContent.includes('Demo signature verified'));
  assert.deepEqual(JSON.parse(await get('#report').inputValue()),report);
  await get('#change-score').click();
  await get('[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('Signature mismatch'));
  await get('[type=reset]').click();
  assert.deepEqual(JSON.parse(await get('#report').inputValue()),report);
  await page.close();
}

// The research route meets every step of a study beside its words, never across them, and ends on every card.
// Under reduced motion the hill shows its finished climb: the route drawn, the ball at the top, both callouts.
async function inspectResearch(width, height) {
  const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
  page.on('pageerror', error=>errors.push(error.message));
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('.library').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const route = await page.evaluate(()=>{
    const svg = document.querySelector('.route'), box = svg.getBoundingClientRect();
    const [trunk, ...branches] = svg.querySelectorAll(':scope>path');
    const words = [...document.querySelectorAll('.library h2,.library .body,.beats span')].flatMap(el=>[...el.getClientRects()]);
    const crossings = [];
    for (let s=0; s<trunk.getTotalLength(); s+=4) {
      const {x,y} = trunk.getPointAtLength(s);
      if (words.some(r=>x+box.left>r.left-4 && x+box.left<r.right+4 && y+box.top>r.top && y+box.top<r.bottom)) crossings.push(Math.round(x)+','+Math.round(y));
    }
    const ends = branches.map(path=>{
      const {x,y} = path.getPointAtLength(path.getTotalLength());
      return [x+box.left, y+box.top];
    });
    const cards = [...document.querySelectorAll('.panels>*')].map(card=>{
      const r = card.getBoundingClientRect();
      return [r.left+r.width/2, r.top];
    });
    const climb = document.querySelector('.summit .climb'), top = climb.getPointAtLength(climb.getTotalLength());
    const ball = document.querySelector('.summit .ball').transform.baseVal.consolidate().matrix;
    return {crossings, ends, cards, drawn:[...svg.querySelectorAll(':scope>path:not(.next), mask path')].every(path=>Number(path.style.strokeDashoffset)===0),
      reached:document.querySelectorAll('.beats .reached').length, stops:svg.querySelectorAll('.stop.on').length,
      climbed:Number(climb.style.strokeDashoffset) < .5 && Math.hypot(ball.e-top.x, ball.f-top.y) < 1,
      callouts:[...document.querySelectorAll('.summit .callout')].map(el=>getComputedStyle(el).opacity)};
  });
  assert.deepEqual(route.crossings,[],'the research route crosses its words');
  assert.equal(route.ends.length,route.cards.length);
  route.ends.forEach(([x,y],i)=>assert(Math.hypot(x-route.cards[i][0],y-route.cards[i][1])<2,'branch '+i+' misses its card'));
  assert(route.drawn,'reduced motion should show the whole route');
  assert.equal(route.reached,3);
  assert.equal(route.stops,3);
  assert(route.climbed,'reduced motion should show the ball at the top of the hill');
  assert.deepEqual(route.callouts,['1','1']);
  await page.close();
}

async function inspectAudit(page) {
  const get = sel=>page.locator(sel);
  const sectionTop = await get('#overview').evaluate(el=>el.getBoundingClientRect().top + scrollY);
  const travel = async t=>{
    await page.evaluate(y=>window.scrollTo(0,y),sectionTop*t);
    await page.waitForTimeout(100);
  };
  // Both renders share the same camera, including when reversing mid-scroll.
  for (const t of [.54,.36,.5]) {
    await travel(t);
    await checkMazeBounds(page);
    const delta = await page.evaluate(()=>{
      const pixel = selector=>new DOMPoint(483,241).matrixTransform(document.querySelector(selector).getScreenCTM());
      const a=pixel('.maze'), b=pixel('.study-map');
      return Math.hypot(a.x-b.x,a.y-b.y);
    });
    assert(delta<1,'the gate moved '+delta+'px between renders');
  }
  await travel(1);
  await checkMazeBounds(page);
  const routes=get('#overview .gate-results input');
  const scores=get('#overview .gate-results td');
  assert.deepEqual(await scores.allTextContents(),['Pass','Fail','Pass','Pass']);
  await routes.first().focus();
  await page.keyboard.press('ArrowDown');
  assert(await routes.last().isChecked());
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.bypass')).opacity==='0');
  assert.equal(await get('.detour').evaluate(el=>getComputedStyle(el).strokeDasharray),'none');
  await routes.first().check();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.bypass')).opacity==='1');
  await travel(0);
  await get('.mast .tour-link').click();
  assert.equal(new URL(page.url()).hash,'#overview');
  await get('.inspection-copy a').click();
  await page.waitForFunction(()=>document.querySelector('output')?.textContent.includes('Demo signature verified'));
  const sample=JSON.parse(await get('#report').inputValue());
  assert.equal(sample.task.name,'Two gates');
  assert.deepEqual([sample.results.shortcut,sample.results.bothGates],
    [{original:1,repaired:0},{original:1,repaired:1}]);
  await get('#change-score').click();
  await get('[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('Signature mismatch'));
  await get('[type=reset]').click();
  assert.deepEqual(JSON.parse(await get('#report').inputValue()),sample);
  await page.goto(new URL('/',page.url()).href);
  await page.evaluate(()=>document.fonts.ready);
}

// Compare rendered pixels, rather than relying on timers or CSS class names.
async function motion(width, height) {
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
  page.setDefaultTimeout(4000);
  page.on('pageerror', e=>errors.push(e.message));
  const get = sel=>page.locator(sel);
  const pixels = selector=>get(selector).evaluate(canvas=>canvas.toDataURL());
  async function animated(selector, expected) {
    const first = await pixels(selector);
    await page.waitForTimeout(160);
    assert.equal((await pixels(selector))!==first,expected,selector+' motion at '+width);
  }
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  const order = await page.evaluate(() => ['.mast','.process'].map(selector =>
    [...document.querySelectorAll(selector+' :is(a,button,summary)')].filter(el => el.getClientRects().length).map(el=>el.tagName==='A' ? el.textContent.trim() : el.tagName)));
  assert.equal(order[0][width<=820 ? 1 : order[0].length-1], 'Contact');
  assert.equal(order[1][width<=820 ? 0 : order[1].length-1], 'BUTTON');
  assert.equal(await get('.pilot').getAttribute('href'), await get('footer a').filter({hasText:'Request a pilot'}).getAttribute('href'));
  if (width>820) {
    assert.equal(await get('.hero h1:visible').count(),1);
    assert.equal(await get('.affiliations button').count(),0);
    const position = ()=>get('#runner').getAttribute('transform');
    const logosX = ()=>get('.logo-set').first().evaluate(el=>el.getBoundingClientRect().left);
    assert.equal(await get('.logo-set:not([aria-hidden]) img').count(),6);
    assert.equal(await get('.logo-set[aria-hidden=true]').count(),1);
    const before = await logosX();
    await page.waitForTimeout(250);
    assert.notEqual(await logosX(),before);
    await get('.logo-strip').hover();
    await page.waitForTimeout(100);
    const stopped = await logosX();
    await page.waitForTimeout(180);
    assert.equal(await logosX(),stopped,'hover should pause the logos');
    await page.mouse.move(20,20);
    await page.waitForTimeout(250);
    assert.notEqual(await logosX(),stopped);
    // The ball wakes and rolls a little way, then waits for the reader to scroll.
    await page.waitForFunction(()=>document.querySelector('#runner').style.opacity==='1',null,{timeout:4000});
    assert.notEqual(await position(),'translate(188.5 568.3)');
    assert.equal(await get('.callout.passed').evaluate(el=>el.style.opacity),'0');
    // Scrolling carries it past the skipped gate to full credit, and back again.
    const top = await get('#overview').evaluate(el=>el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y=>window.scrollTo(0,y),top*.42);
    await page.waitForFunction(()=>document.querySelector('.callout.passed').style.opacity==='1',null,{timeout:4000});
    assert.equal(await get('.callout.skipped').evaluate(el=>el.style.opacity),'1');
    assert.equal(await get('#maze-track').evaluate(el=>parseFloat(el.style.strokeDashoffset)),0);
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForFunction(()=>document.querySelector('.callout.skipped').style.opacity==='0',null,{timeout:4000});
    await inspectAudit(page);
    await page.emulateMedia({reducedMotion:'reduce'});
    await get('.mast .tour-link').click();
    assert.equal(await get('.study-frame').evaluate(el=>getComputedStyle(el).transform),'none');
    assert.equal(await get('.logo-set:visible').count(),1);
    await get('.audit-actions a:first-child').click();
    assert.equal(new URL(page.url()).hash,'#pricing');
    await get('.audit-actions a:last-child').click();
    assert.equal(new URL(page.url()).hash,'#replay');
    if (heroOnly) {
      await page.close();
      return;
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
  } else {
    await animated('#course',true);
    await get('.drawing button').click();
    await animated('#course',false);
    await get('.drawing button').click();
    await animated('#course',true);
  }
  if (width<=820) {
    await get('.canvas').evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-innerHeight*.85));
    await page.waitForTimeout(100);
    const mask = ()=>get('.study').evaluate(el=>el.style.maskPosition);
    const start = await mask();
    await get('.canvas').evaluate(el=>el.scrollIntoView({block:'start'}));
    await page.waitForTimeout(100);
    assert.notEqual(await mask(),start);
  }
  await get('#how').evaluate(el=>el.scrollIntoView());
  await page.waitForTimeout(100);
  if (width<=820) await animated('#course',false);
  await animated('#surface',true);
  const step = i=>get('.steps summary').nth(i);
  for (const i of [1,2,0]) {
    await step(i).click();
    await page.waitForTimeout(620);
    assert.equal(await get('.steps [open]').count(),1);
    assert(await get('.steps details').nth(i).evaluate(el=>el.open));
    const rect=await step(i).boundingBox();
    assert(rect.y>=0 && rect.y+rect.height<=height, 'active heading slipped out of view');
    await page.screenshot({path:join(out,'step-'+i+'-'+width+'.png')});
  }
  await get('.instrument button').click();
  await animated('#surface',false);
  const frozen=await pixels('#surface');
  await step(1).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(80);
  assert((await pixels('#surface'))!==frozen,'paused selection did not update');
  await animated('#surface',false);
  await get('.instrument button').click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(120);
  assert.equal(await get('.motion-toggle:visible').count(),0);
  await animated('#surface',false);
  await step(1).press('Enter');
  assert.equal(await get('.steps [open]').count(),0);
  if (width<=820) {
    await get('#course').scrollIntoViewIfNeeded();
    await animated('#course',false);
  }
  await page.close();
}

try {
  if (heroOnly) {
    for (const [w,h] of [[1024,768],[1280,720],[1366,768],[1440,900],[1470,830],[1536,864],[1920,960]]) {
      await layout(w,h,'index',{},'-desktop');
    }
    await layout(1440,900,'index',{javaScriptEnabled:false},'-static');
    await motion(1440,900);
    assert.deepEqual(errors,[]);
    console.log('Desktop hero passed layout, route, logos, pause, zoom, both gates, signature, keyboard, links and reduced-motion checks.');
  } else {
    for (const [w,h] of dims.filter(([w])=>!selected||w===selected)) {
      for (const name of pages) await layout(w,h,name);
    }
    const desktop = selected > 820;
    await layout(desktop ? 1440 : 390,desktop ? 900 : 844,'index',{javaScriptEnabled:false},'-static');
    await layout(1440,900,'index',{reducedMotion:'no-preference', colorScheme:'dark'},'-motion');
    for (const href of targets) {
      const response = await fetch(href);
      const {hash} = new URL(href);
      assert.equal(response.status, 200, href);
      if(hash) assert((await response.text()).includes('id="'+hash.slice(1)+'"'),href);
      else await response.body.cancel();
    }
    await actions(desktop);
    await inspectFlow();
    await inspectResearch(1440,900);
    await inspectResearch(1024,768);
    if (!desktop) await motion(390,844);
    await motion(1440,900);
    if(errors.length) {console.error(errors.join('\n')); process.exitCode=1}
    else console.log('Passed layouts, links, the task figure and its light, the research route and hill, report verification, keyboard, canvas movement, pause and reduced motion checks. Captures in .work/qa/');
  }
} finally {
  await browser.close();
  server.close();
}
