/* Mumbai Creatives */
const today = document.querySelector('#today');
today.textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});

const menu = document.querySelector('#menu');
const menuButton = document.querySelector('#menuBtn');
const menuLabel = document.querySelector('#menuLabel');
const desktop = matchMedia('(min-width: 901px)');
document.querySelector('.nav').classList.add('has-menu');

function setMenu(open, returnFocus = false) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
  document.body.classList.toggle('menu-open', open);
  if (returnFocus) menuButton.focus();
}

menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) setMenu(false, true);
});
desktop.addEventListener('change', () => {
  if (desktop.matches) setMenu(false);
});

const video = document.querySelector('#tvVideo');
const playButton = document.querySelector('#tvPlay');
const screen = document.querySelector('.tv-screen');

playButton.addEventListener('click', async () => {
  playButton.disabled = true;
  if (!video.getAttribute('src')) video.src = video.dataset.src;
  video.hidden = false;
  try {
    await video.play();
    screen.classList.add('is-playing');
    playButton.hidden = true;
    video.focus({ preventScroll: true });
  } catch {
    video.hidden = true;
    playButton.querySelector('em').textContent = 'Try again';
  } finally {
    playButton.disabled = false;
  }
});

const mascot = document.querySelector('.mascot');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sections = new Map([
  ['hero', { side: 'right', pose: 'front' }],
  ['welcome', { side: 'left', pose: 'front' }],
  ['about', { side: 'right', pose: 'front' }],
  ['services', { side: 'left', pose: 'front' }],
  ['work', { side: 'right', pose: 'crouch' }],
  ['why', { side: 'left', pose: 'front' }],
  ['contact', { side: 'right', pose: 'sit' }]
]);

let activeSection;
let arrival;

function moveMascot(section) {
  if (section === activeSection) return;
  activeSection = section;
  const { side, pose } = sections.get(section);
  const moves = side !== mascot.dataset.side;
  clearTimeout(arrival);
  mascot.dataset.side = side;
  if (!moves || reducedMotion.matches) {
    mascot.dataset.pose = pose;
    return;
  }
  mascot.dataset.pose = 'walk';
  arrival = setTimeout(() => { mascot.dataset.pose = pose; }, 680);
}

if ('IntersectionObserver' in window) {
  let sectionObserver;
  function observeSections() {
    sectionObserver?.disconnect();
    const margin = Math.floor(innerHeight * 0.45);
    const visible = new Set();
    sectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      const section = Array.from(visible).at(-1);
      if (section) moveMascot(section);
    }, { rootMargin: `-${margin}px 0px -${margin}px 0px` });
    sections.forEach((_, id) => sectionObserver.observe(document.getElementById(id)));
  }
  observeSections();
  window.addEventListener('resize', observeSections);

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !video.paused) video.pause();
  }, { threshold: 0.15 }).observe(screen);
}
