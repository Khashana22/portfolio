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

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Stagger reveals: index each .reveal node within its own parent so grids/lists cascade in.
const parentCounts = new Map();
document.querySelectorAll('.reveal').forEach(node => {
  const parent = node.parentElement;
  const i = parentCounts.get(parent) || 0;
  node.style.setProperty('--d', Math.min(i, 8));
  parentCounts.set(parent, i + 1);
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(node => observer.observe(node));

// Scroll progress bar
const progressBar = document.querySelector('.scroll-progress');
if (progressBar) {
  let ticking = false;
  const updateProgress = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    progressBar.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%';
    ticking = false;
  };
  updateProgress();
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateProgress); ticking = true; } }, { passive: true });
  window.addEventListener('resize', updateProgress);
}

// Magnetic tilt for cards: subtle 3D rotation + cursor-follow glow
if (!reduceMotion) {
  document.querySelectorAll('.credential-card, .focus-card, .project-card').forEach(card => {
    const glow = document.createElement('span');
    glow.className = 'tilt-glow';
    card.appendChild(glow);
    card.classList.add('tilt');
    const hasPhoto = card.classList.contains('credential-card');
    const amp = hasPhoto ? 1.4 : 5; // keep photo cards nearly flat so images don't warp
    card.addEventListener('mousemove', event => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      const rx = ((y / rect.height) - .5) * -amp, ry = ((x / rect.width) - .5) * amp;
      card.style.transform = `perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      glow.style.setProperty('--mx', x + 'px');
      glow.style.setProperty('--my', y + 'px');
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .5s ease';
      card.style.transform = 'perspective(1400px) rotateX(0) rotateY(0)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  });

  // Hero parallax: background grid + signal rings drift with the cursor
  const heroEl = document.querySelector('.hero');
  const heroGrid = document.querySelector('.hero-grid');
  const signals = document.querySelectorAll('.signal');
  heroEl?.addEventListener('mousemove', event => {
    const rect = heroEl.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - .5;
    const py = (event.clientY - rect.top) / rect.height - .5;
    heroGrid && (heroGrid.style.transform = `translate(${px * -14}px, ${py * -14}px)`);
    signals.forEach((s, i) => { s.style.transform = `translate(${px * (14 + i * 10)}px, ${py * (14 + i * 10)}px)`; });
  });
  heroEl?.addEventListener('mouseleave', () => {
    heroGrid && (heroGrid.style.transform = '');
    signals.forEach(s => { s.style.transform = ''; });
  });

  // Magnetic buttons: nudge toward the cursor within a small radius
  document.querySelectorAll('.button').forEach(btn => {
    btn.addEventListener('mousemove', event => {
      const rect = btn.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .25;
      const y = (event.clientY - rect.top - rect.height / 2) * .35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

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
