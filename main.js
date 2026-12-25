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

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !video.paused) video.pause();
  }, { threshold: 0.15 }).observe(screen);
}
