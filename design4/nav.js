// Product disclosure: a button that shows a band of links. Escape, an outside click or focus leaving closes it.
const product = document.querySelector('.product');
const band = document.getElementById(product.getAttribute('aria-controls'));
const inside = node => product.contains(node) || band.contains(node);

function setOpen(open) {
  product.setAttribute('aria-expanded', String(open));
  band.hidden = !open;
}
product.addEventListener('click', () => setOpen(band.hidden));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || band.hidden) return;
  setOpen(false);
  product.focus();
});
document.addEventListener('click', event => { if (!inside(event.target)) setOpen(false); });
[product, band].forEach(el => el.addEventListener('focusout', event => {
  if (event.relatedTarget && !inside(event.relatedTarget)) setOpen(false);
}));
