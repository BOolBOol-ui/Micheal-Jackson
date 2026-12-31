const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 650));
$('#year').textContent = new Date().getFullYear();

// Mobile navigation
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open'); menuToggle.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false');
}));

// Reveal elements as they enter the viewport
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
}), { threshold: 0.12 });
$$('.reveal').forEach(el => revealObserver.observe(el));

// Active navigation state
const sections = $$('main section[id]');
const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    $$('.main-nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
  }
}), { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(section => navObserver.observe(section));

// Gallery lightbox
const lightbox = $('#lightbox');
$$('.gallery-card').forEach(card => card.addEventListener('click', () => {
  $('#lightboxImage').src = card.dataset.image;
  $('#lightboxImage').alt = card.querySelector('img').alt;
  $('#lightboxCaption').textContent = card.dataset.title;
  lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
}));
function closeLightbox() { lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); }
$('#lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

// Era selector
$$('.era-item').forEach(item => item.addEventListener('click', () => {
  $$('.era-item').forEach(el => el.classList.remove('active'));
  item.classList.add('active');
  $('#eraYears').textContent = item.dataset.years;
  $('#eraTitle').textContent = item.dataset.era;
  $('#eraDesc').textContent = item.dataset.desc;
}));

// Demo cart: no payment or checkout integration
let cart = [];
const cartPanel = $('#cartPanel');
const cartBackdrop = $('#cartBackdrop');
function openCart() { cartPanel.classList.add('open'); cartBackdrop.classList.add('open'); cartPanel.setAttribute('aria-hidden', 'false'); }
function closeCart() { cartPanel.classList.remove('open'); cartBackdrop.classList.remove('open'); cartPanel.setAttribute('aria-hidden', 'true'); }
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  $('#cartCount').textContent = count; $('#fabCount').textContent = count; $('#cartTotal').textContent = `$${total}`;
  const items = $('#cartItems');
  if (!cart.length) { items.innerHTML = '<p class="cart-empty">Your bag is waiting for a little magic.</p>'; return; }
  items.innerHTML = cart.map((item, index) => `<div class="cart-row"><span>${item.name} × ${item.qty}</span><span>$${item.price * item.qty} <button data-remove="${index}" aria-label="Remove ${item.name}">×</button></span></div>`).join('');
  $$('[data-remove]', items).forEach(button => button.addEventListener('click', () => { cart.splice(Number(button.dataset.remove), 1); renderCart(); }));
}
$$('.add-cart').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.product; const price = Number(button.dataset.price);
  const existing = cart.find(item => item.name === name);
  if (existing) existing.qty++; else cart.push({ name, price, qty: 1 });
  renderCart(); openCart();
}));
$('#cartOpen').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
$('#checkoutDemo').addEventListener('click', () => alert('This is a fan-site demo. No orders or payments are processed.'));

// Utility controls
$('#backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => $('#backTop').classList.toggle('show', window.scrollY > 650), { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeLightbox(); closeCart(); } });
