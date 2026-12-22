// Product disclosure: toggle, Escape, outside click, focus leaving the Product group.
const product = document.querySelector('.product');
const button = product.querySelector('button');
const menu = product.querySelector('[data-menu]');
const set = open => { button.setAttribute('aria-expanded', open); menu.hidden = !open; };

button.addEventListener('click', () => set(menu.hidden));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !menu.hidden) { set(false); button.focus(); }
});
document.addEventListener('click', e => { if (!product.contains(e.target)) set(false); });
// A null relatedTarget is a click on blank space; the click handler above covers outside clicks.
product.addEventListener('focusout', e => { if (e.relatedTarget && !product.contains(e.relatedTarget)) set(false); });
