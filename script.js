const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
});
document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(node => observer.observe(node));

const triggers = [...document.querySelectorAll('.lightbox-trigger')];
const dialog = document.querySelector('.lightbox');
const image = dialog.querySelector('img');
const caption = dialog.querySelector('figcaption');
let activeIndex = 0;
function showImage(index) {
  activeIndex = (index + triggers.length) % triggers.length;
  const trigger = triggers[activeIndex];
  image.src = trigger.dataset.image;
  image.alt = trigger.querySelector('img')?.alt || trigger.dataset.title;
  caption.textContent = trigger.dataset.title;
}
triggers.forEach((trigger, index) => trigger.addEventListener('click', () => { showImage(index); dialog.showModal(); }));
dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
dialog.querySelector('.lightbox-prev').addEventListener('click', () => showImage(activeIndex - 1));
dialog.querySelector('.lightbox-next').addEventListener('click', () => showImage(activeIndex + 1));
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', event => { if (event.key === 'ArrowLeft') showImage(activeIndex - 1); if (event.key === 'ArrowRight') showImage(activeIndex + 1); });
document.querySelector('#year').textContent = new Date().getFullYear();
