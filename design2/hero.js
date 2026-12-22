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

// The links lead to readable articles without JS. With JS they share one view.
const explorer = document.querySelector('#product');
const choices = explorer.querySelector('.choices');
const tabs = [...choices.querySelectorAll('a')];
const panels = tabs.map(tab => document.querySelector(tab.hash));
const paging = explorer.querySelector('.paging');
let selected = 0;

choices.setAttribute('role', 'tablist');
choices.setAttribute('aria-label', 'Product checks');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].setAttribute('aria-labelledby', tab.id);
  panels[index].tabIndex = 0;
});
paging.hidden = false;

function showCheck(index) {
  selected = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => {
    const active = i === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
}

function changeCheck(index, focusTab) {
  showCheck(index);
  history.replaceState(null, '', tabs[selected].hash);
  if (focusTab) tabs[selected].focus({ preventScroll: true });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    changeCheck(index, true);
  });
});
choices.addEventListener('keydown', event => {
  let next;
  switch (event.key) {
    case 'ArrowRight': next = selected + 1; break;
    case 'ArrowLeft': next = selected - 1; break;
    case 'Home': next = 0; break;
    case 'End': next = tabs.length - 1; break;
    case ' ': next = tabs.indexOf(event.target); break;
    default: return;
  }
  event.preventDefault();
  changeCheck(next, true);
});
paging.querySelectorAll('button').forEach((button, index) => {
  button.addEventListener('click', () => changeCheck(selected + (index ? 1 : -1), false));
});

// Preserve the title and the full selector when opening a Product link.
function openLinkedCheck() {
  const index = tabs.findIndex(tab => tab.hash === location.hash);
  if (index < 0) return;
  showCheck(index);
  explorer.scrollIntoView({ block: 'start' });
}
menuItems.forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    openLinkedCheck();
    tabs[selected].focus({ preventScroll: true });
  });
});
showCheck(Math.max(0, tabs.findIndex(tab => tab.hash === location.hash)));
window.addEventListener('hashchange', openLinkedCheck);
window.addEventListener('load', () => requestAnimationFrame(openLinkedCheck), { once: true });

// The two versions of this sample function run locally against the same input.
const testInputs = document.querySelector('.test-inputs');
const testOptions = [...testInputs.querySelectorAll('button')];
const oldDisplayName = name => name;
const newDisplayName = name => name.trim();
testInputs.hidden = false;
testOptions.forEach((button, index) => {
  button.addEventListener('click', () => {
    const input = index === 0 ? 'Noor' : ' Noor ';
    const before = oldDisplayName(input);
    const after = newDisplayName(input);
    const caught = before !== 'Noor' && after === 'Noor';
    testOptions.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#input-value').textContent = JSON.stringify(input);
    document.querySelector('#before-name').textContent = JSON.stringify(before);
    document.querySelector('#after-name').textContent = JSON.stringify(after);
    const result = document.querySelector('#before-result');
    result.textContent = before === 'Noor' ? 'Passed' : 'Failed';
    result.classList.toggle('failed', before !== 'Noor');
    document.querySelector('#after-result').textContent = after === 'Noor' ? 'Passed' : 'Failed';
    document.querySelector('#test-conclusion').textContent = caught
      ? 'Only the new version passes. This test catches the old bug.'
      : 'Both versions pass. This test would miss the old bug.';
  });
});

// Hero sample review. One selection drives the tab indicator, the second headline line and the example.
// Autoplay advances every seven seconds, returns to the first tab and stops. Reduced motion never autoplays.
{
  const intro = document.querySelector('.intro');
  const review = intro.querySelector('.review');
  const tablist = review.querySelector('[role=tablist]');
  const reviewTabs = [...tablist.querySelectorAll('[role=tab]')];
  const reviewPanels = reviewTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const phrases = [...intro.querySelectorAll('.swap > span')];
  const indicator = tablist.querySelector('.indicator');
  const control = review.querySelector('.autoplay');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const step = 7000;
  let current = 0, state = 'paused', timer = 0, due = 0, left = step, onScreen = true;

  function place() {
    indicator.style.setProperty('--x', reviewTabs[current].offsetLeft + 'px');
    indicator.style.setProperty('--w', reviewTabs[current].offsetWidth + 'px');
  }

  function select(index, smooth) {
    if (index === current) return;
    intro.dataset.motion = smooth && !calm.matches ? 'smooth' : 'instant';
    const outgoing = phrases[current], incoming = phrases[index];
    current = index;
    reviewTabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      reviewPanels[i].classList.toggle('is-active', i === index);
    });
    // Cancel any phrase still leaving, so the incoming one always rises from 12px below.
    phrases.forEach(phrase => phrase.classList.remove('is-leaving'));
    void incoming.offsetWidth;
    outgoing.classList.replace('is-current', 'is-leaving');
    incoming.classList.add('is-current');
    phrases.forEach(phrase => phrase === incoming ? phrase.removeAttribute('aria-hidden') : phrase.setAttribute('aria-hidden', 'true'));
    place();
  }

  // Replays the emphasis on the example that is already showing.
  function replay() {
    intro.dataset.motion = 'instant';
    void intro.offsetWidth;
    intro.dataset.motion = 'smooth';
  }

  function stopClock() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    left = Math.max(0, due - performance.now());
  }

  function runClock() {
    stopClock();
    if (state !== 'playing' || !onScreen || document.hidden) return;
    due = performance.now() + left;
    timer = setTimeout(advance, left);
  }

  function advance() {
    timer = 0;
    left = step;
    if (current === reviewTabs.length - 1) {
      select(0, true);
      setState('done');
    } else {
      select(current + 1, true);
      runClock();
    }
  }

  function setState(next) {
    stopClock();
    state = next;
    if (next === 'done') left = step;
    control.querySelector('span').textContent = {playing:'Pause', paused:'Resume', done:'Replay'}[next];
    control.querySelector('use').setAttribute('href', {playing:'#pause', paused:'#resume', done:'#replay'}[next]);
    runClock();
  }

  function stopAutoplay() {
    if (state === 'playing') setState('paused');
  }

  control.addEventListener('click', () => {
    if (state === 'playing') return setState('paused');
    if (state === 'done') replay();
    setState('playing');
  });
  reviewTabs.forEach((tab, index) => tab.addEventListener('click', event => {
    stopAutoplay();
    select(index, event.detail > 0);
  }));
  tablist.addEventListener('keydown', event => {
    const keys = {ArrowRight:current + 1, ArrowLeft:current - 1, Home:0, End:reviewTabs.length - 1};
    if (!(event.key in keys)) return;
    event.preventDefault();
    stopAutoplay();
    const next = (keys[event.key] + reviewTabs.length) % reviewTabs.length;
    select(next, false);
    reviewTabs[next].focus();
  });
  tablist.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) stopAutoplay();
  });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    runClock();
  }, {threshold:0.3}).observe(review);
  document.addEventListener('visibilitychange', () => document.hidden ? stopClock() : runClock());
  addEventListener('resize', place);
  document.fonts.ready.then(place);

  place();
  if (!calm.matches) {
    control.hidden = false;
    setState('playing');
    requestAnimationFrame(() => setTimeout(replay, 300));
  }
}
