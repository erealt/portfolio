
// year
document.getElementById('year').textContent = new Date().getFullYear();

// theme toggle
const root = document.documentElement;
const themeBtn = document.querySelector('.theme-toggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const currentTheme = () => root.dataset.theme || (prefersDark.matches ? 'dark' : 'light');
const syncThemeColor = () => {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = currentTheme() === 'dark' ? '#160c26' : '#cbbbe0';
};
syncThemeColor();
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeColor();
  });
}

// mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.topnav');
if (toggle && nav) {
  const close = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// menubar clock
const clock = document.querySelector('.clock');
if (clock) {
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 15000);
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// typewriter in the hero input
const typed = document.querySelector('.typed');
if (typed && !reduceMotion) {
  const words = typed.dataset.words.split('|');
  let w = 0, i = words[0].length, deleting = true;
  const step = () => {
    const word = words[w];
    i += deleting ? -1 : 1;
    typed.textContent = word.slice(0, i);
    let delay = deleting ? 40 : 85;
    if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
    else if (!deleting && i === words[w].length) { deleting = true; delay = 2200; }
    setTimeout(step, delay);
  };
  setTimeout(step, 2600);
}

// draggable hero windows (desktop pointers only)
let zTop = 10;
if (window.matchMedia('(pointer: fine) and (min-width: 981px)').matches) {
  document.querySelectorAll('[data-drag]').forEach(win => {
    const bar = win.querySelector('.win-bar');
    let x = 0, y = 0, sx = 0, sy = 0;
    win.addEventListener('pointerdown', () => { win.style.zIndex = ++zTop; });
    bar.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      sx = e.clientX - x; sy = e.clientY - y;
      bar.setPointerCapture(e.pointerId);
      win.classList.add('dragging');
      win.style.animation = 'none';
    });
    bar.addEventListener('pointermove', e => {
      if (!win.classList.contains('dragging')) return;
      x = e.clientX - sx; y = e.clientY - sy;
      win.style.transform = `translate(${x}px, ${y}px)`;
    });
    const stop = () => win.classList.remove('dragging');
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
  });
}

// menubar shadow + scroll progress
const topbar = document.querySelector('.menubar');
const progress = document.querySelector('.progress');
const onScroll = () => {
  const y = window.scrollY;
  topbar.classList.toggle('scrolled', y > 10);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// reveal on scroll
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  // active nav link
  const links = new Map();
  document.querySelectorAll('.topnav a[href^="#"]').forEach(a => links.set(a.getAttribute('href').slice(1), a));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.classList.remove('active'));
      const link = links.get(entry.target.id);
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

// copy email
const copyBtn = document.getElementById('copy-email');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      const original = copyBtn.textContent;
      copyBtn.textContent = 'Copiado ✓';
      setTimeout(() => { copyBtn.textContent = original; }, 1800);
    } catch (err) {
      console.error('No se pudo copiar el email', err);
    }
  });
}
