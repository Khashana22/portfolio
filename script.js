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

// Journey timeline: fill the rail and light up dots as steps come into view
const journeyTrack = document.querySelector('#journeyTrack');
const journeyFill = document.querySelector('#journeyFill');
if (journeyTrack && journeyFill) {
  const steps = [...journeyTrack.querySelectorAll('.journey-step')];
  const dotObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle('in-view', entry.isIntersecting);
  }), { rootMargin: '-50% 0px -45% 0px' });
  steps.forEach(step => dotObserver.observe(step));

  let railTicking = false;
  const updateRail = () => {
    const rect = journeyTrack.getBoundingClientRect();
    const viewportMid = window.innerHeight * 0.55;
    const fraction = (viewportMid - rect.top) / rect.height;
    journeyFill.style.height = Math.max(0, Math.min(1, fraction)) * 100 + '%';
    railTicking = false;
  };
  updateRail();
  window.addEventListener('scroll', () => { if (!railTicking) { requestAnimationFrame(updateRail); railTicking = true; } }, { passive: true });
  window.addEventListener('resize', updateRail);
}

// Hero "live recon feed" terminal: typewriter effect, static for reduced motion
const scopeLines = document.querySelector('#scopeLines');
if (scopeLines) {
  const script = [
    { type: 'cmd', text: 'whoami' },
    { type: 'dim', text: 'sayed.khashana — web & api security researcher' },
    { type: 'cmd', text: 'recon target.lab --surface' },
    { type: 'ok', text: '[+] mapped 14 endpoints' },
    { type: 'ok', text: '[+] 3 auth flows observed' },
    { type: 'warn', text: '[!] 1 business-logic path flagged' },
    { type: 'cmd', text: 'validate finding --evidence' },
    { type: 'ok', text: '[OK] evidence captured' },
    { type: 'ok', text: '[OK] impact confirmed' },
    { type: 'ok', text: '[→] remediation drafted' },
    { type: 'cmd', text: 'report --status' },
    { type: 'dim', text: '5 findings · 17-page report · ready for review' },
  ];

  const renderStatic = () => {
    scopeLines.innerHTML = script.map(l => `<span class="${l.type}">${l.type === 'cmd' ? '$ ' : '  '}${l.text}</span>`).join('\n');
  };

  if (reduceMotion) {
    renderStatic();
  } else {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const typeLoop = async () => {
      while (true) {
        scopeLines.innerHTML = '';
        for (const line of script) {
          const span = document.createElement('span');
          span.className = line.type;
          scopeLines.appendChild(span);
          if (line.type === 'cmd') {
            span.textContent = '$ ';
            for (const ch of line.text) { span.textContent += ch; await sleep(26); }
            await sleep(220);
          } else {
            span.textContent = '  ' + line.text;
            await sleep(260);
          }
          scopeLines.appendChild(document.createTextNode('\n'));
        }
        await sleep(2400);
      }
    };
    typeLoop();
  }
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

document.querySelector('#year').textContent = new Date().getFullYear();

// ---- 3D credential carousel: continuously rotating ring, pauses on hover, focuses on click ----
(() => {
  const stage = document.querySelector('#credStage');
  const ring = document.querySelector('#credRing');
  const resumeBtn = document.querySelector('#credResume');
  if (!stage || !ring) return;
  const items = [...ring.querySelectorAll('.cred-item')];
  const count = items.length;
  const step = 360 / count;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    stage.classList.add('no-motion');
    items.forEach(item => item.setAttribute('aria-pressed', 'false'));
    return; // show every credential plainly, laid out and fully visible, no motion required
  }

  let radius = 0;
  function measure() {
    const w = parseFloat(getComputedStyle(stage).getPropertyValue('--cred-w'));
    radius = Math.round((w / 2) / Math.tan(Math.PI / count)) + 46;
  }
  measure();
  window.addEventListener('resize', measure);

  let angle = 0;           // current ring rotation (deg)
  let spinning = !reduceMotion;
  let paused = false;      // hover pause
  let focused = -1;        // index of item locked to the front, -1 = none
  let target = null;       // {from, to, start, duration} when animating to a focused item
  const SPEED = 6.5;       // degrees / second

  function norm(a) { a %= 360; return a < 0 ? a + 360 : a; }
  function shortestDelta(from, to) { let d = norm(to - from); if (d > 180) d -= 360; return d; }

  function render() {
    ring.style.transform = `translate3d(0,0,0) rotateY(${angle}deg)`;
    items.forEach((item, i) => {
      const itemAngle = norm(i * step + angle);
      const rad = (itemAngle * Math.PI) / 180;
      const front = Math.cos(rad); // 1 = facing viewer, -1 = facing away
      const isActive = i === focused;
      const scale = isActive ? 1.18 : 0.74 + 0.3 * Math.max(0, front);
      const opacity = isActive ? 1 : 0.32 + 0.68 * Math.max(0, front);
      const z = radius + (isActive ? 70 : 0);
      item.style.transform = `rotateY(${i * step}deg) translateZ(${z}px) scale(${scale})`;
      item.style.opacity = opacity.toFixed(2);
      item.style.zIndex = Math.round(front * 100);
      item.style.pointerEvents = opacity < 0.2 ? 'none' : 'auto';
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });
  }

  let last = performance.now();
  function tick(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (target) {
      const t = Math.min(1, (now - target.start) / target.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      angle = target.from + target.delta * eased;
      if (t >= 1) target = null;
    } else if (spinning && !paused && focused === -1) {
      angle += SPEED * dt;
    }
    render();
    requestAnimationFrame(tick);
  }

  function focusItem(i) {
    focused = i;
    target = { from: angle, delta: shortestDelta(angle, -i * step), start: performance.now(), duration: 650 };
    resumeBtn.hidden = false;
  }
  function resume() {
    focused = -1;
    target = null;
    paused = false;
    resumeBtn.hidden = true;
  }

  items.forEach((item, i) => {
    item.addEventListener('click', () => { focused === i ? resume() : focusItem(i); });
  });
  resumeBtn.addEventListener('click', resume);
  stage.addEventListener('mouseenter', () => { paused = true; });
  stage.addEventListener('mouseleave', () => { paused = false; });
  stage.addEventListener('focusin', () => { paused = true; });
  stage.addEventListener('focusout', () => { paused = false; });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && focused !== -1) resume(); });

  measure();
  render();
  requestAnimationFrame(t => { last = t; requestAnimationFrame(tick); });
})();
