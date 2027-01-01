const header = document.querySelector('.topbar');
const hero = document.querySelector('.hero');
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const parallaxPhotos = [...document.querySelectorAll('[data-parallax]')].map((image) => {
  const strength = Number(image.dataset.parallax);
  image.style.setProperty('--parallax-zoom', 1 + Math.abs(strength) * 2.1);
  return { image, frame: image.parentElement, strength };
});
let scrollFrame = 0;

function renderScroll() {
  scrollFrame = 0;
  const heroBounds = hero.getBoundingClientRect();
  const overHero = heroBounds.bottom > header.offsetHeight;
  const viewportHeight = window.innerHeight;

  // Measure the still frames before applying any movement to their images.
  const offsets = motion.matches ? parallaxPhotos.map(({ image, frame, strength }) => {
    const { top, height } = frame.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (viewportHeight - top) / (viewportHeight + height)));
    const travel = Math.min(100, height * Math.abs(strength)) * Math.sign(strength);
    return { image, offset: ((2 * progress - 1) * travel).toFixed(2) };
  }) : [];

  header.classList.toggle('is-over-hero', overHero);
  if (!motion.matches) return;

  const progress = Math.max(0, Math.min(1, -heroBounds.top / heroBounds.height));
  hero.style.setProperty('--hero-progress', progress.toFixed(4));
  offsets.forEach(({ image, offset }) => image.style.setProperty('--parallax-y', `${offset}px`));
}

function queueScrollRender() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScroll);
}

renderScroll();
window.addEventListener('scroll', queueScrollRender, { passive: true });
window.addEventListener('resize', queueScrollRender);
motion.addEventListener('change', queueScrollRender);

if ('IntersectionObserver' in window) {
  const entrances = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
      if (!isIntersecting && boundingClientRect.bottom > 0) return;
      target.classList.add('is-visible');
      observer.unobserve(target);
    });
  }, { rootMargin: '0px 0px -7% 0px' });

  document.querySelectorAll('[data-enter]').forEach((element) => entrances.observe(element));
  document.documentElement.classList.add('has-reveals');
}

const openMenu = document.querySelector('.menu-toggle');
const menu = document.getElementById('site-menu');

if (typeof menu.showModal === 'function') {
  openMenu.hidden = false;
  openMenu.addEventListener('click', () => menu.showModal());

  menu.querySelectorAll('nav a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.close();
      const section = document.querySelector(link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    });
  });
}

const roomGallery = document.getElementById('room-gallery');
const roomCards = [...roomGallery.querySelectorAll('.room-card')];
const roomControls = document.querySelector('.room-controls');
const [previousRoom, nextRoom] = roomControls.querySelectorAll('button');

function roomScrollLimit() {
  return roomGallery.scrollWidth - roomGallery.clientWidth;
}

function updateRoomControls() {
  previousRoom.disabled = roomGallery.scrollLeft <= 1;
  nextRoom.disabled = roomGallery.scrollLeft >= roomScrollLimit() - 1;
}

function moveRoom(step) {
  const stop = roomScrollLimit();
  const positions = roomCards.map((card) => Math.min(stop, card.offsetLeft));
  const current = positions.reduce((nearest, position, index) => {
    return Math.abs(position - roomGallery.scrollLeft) < Math.abs(positions[nearest] - roomGallery.scrollLeft) ? index : nearest;
  }, 0);
  const target = Math.max(0, Math.min(roomCards.length - 1, current + step));
  roomGallery.scrollTo({ left: positions[target], behavior: motion.matches ? 'smooth' : 'instant' });
}

roomControls.hidden = false;
previousRoom.addEventListener('click', () => moveRoom(-1));
nextRoom.addEventListener('click', () => moveRoom(1));
roomGallery.addEventListener('scroll', updateRoomControls, { passive: true });
window.addEventListener('resize', updateRoomControls);
roomGallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveRoom(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
updateRoomControls();

const tiles = [...document.querySelectorAll('.photo-tile')];
const lightbox = document.getElementById('lightbox');
const lightboxImage = lightbox.querySelector('img');
const caption = lightbox.querySelector('figcaption');
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + tiles.length) % tiles.length;
  const tile = tiles[currentPhoto];
  lightboxImage.src = tile.href;
  lightboxImage.alt = tile.querySelector('img').alt;
  caption.textContent = `${tile.dataset.caption} · ${currentPhoto + 1} / ${tiles.length}`;
}

if (typeof lightbox.showModal === 'function') {
  tiles.forEach((tile, index) => {
    tile.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelectorAll('[data-photo-step]').forEach((button) => {
    button.addEventListener('click', () => showPhoto(currentPhoto + Number(button.dataset.photoStep)));
  });

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
}
