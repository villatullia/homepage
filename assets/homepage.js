// The booking site supplies consent-aware analytics and the chat widget.
import whatsapp from './faWhatsapp-BqV3myyi.js';

const heroLink = document.querySelector('.hero-booking .hero-booking-link');
const actions = document.querySelector('.booking-actions');
if (heroLink && actions) {
  actions.querySelector('path').setAttribute('d', whatsapp.svgPathData);
  actions.append(heroLink.cloneNode(true));
  // Keep the original in the hero and show separate links only after it scrolls past.
  new IntersectionObserver(([entry]) => {
    actions.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
  }).observe(heroLink);
} else if (heroLink) {
  // Keep the viewport link outside the clipped hero and its stacking context.
  // Leave the original in the React tree for layout and the no-script fallback.
  const slot = heroLink.parentElement;
  const booking = heroLink.cloneNode(true);
  booking.classList.add('booking-dock');
  document.body.append(booking);
  document.body.classList.add('has-booking-dock');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dx, dy, distance, frame, lastProgress;

  function draw() {
    frame = 0;
    const progress = Math.max(0, Math.min(1, scrollY / distance));
    if (progress === lastProgress) return;
    lastProgress = progress;
    const t = reduced.matches ? Number(progress >= 0.75) : Math.max(0, (progress - 0.1) / 0.9);
    const followScroll = reduced.matches ? Math.max(0, scrollY) : Math.min(progress, 0.1) * distance;
    // Travel sideways first, then settle gently into the corner.
    const x = 1 - (1 - t) ** 2;
    const y = t * t * (3 - 2 * t);
    booking.style.transform = t === 1 ? 'none' :
      'translate3d(' + (dx * (1 - x)) + 'px, ' + ((dy - followScroll) * (1 - y)) + 'px, 0)';
    booking.style.setProperty('--dock', Math.min(1, t * 2));
    document.body.classList.toggle('booking-away', t > 0);
    slot.style.setProperty('--savings-opacity', reduced.matches ? 1 - t : Math.max(0, 1 - progress * 10));
  }

  function measure() {
    const box = heroLink.getBoundingClientRect();
    dx = box.left + box.width / 2 - booking.offsetLeft - booking.offsetWidth / 2;
    dy = box.top + scrollY - booking.offsetTop;
    distance = Math.min(innerHeight * 0.57, 540);
    lastProgress = undefined;
    draw();
  }

  const sizes = new ResizeObserver(measure);
  sizes.observe(heroLink);
  sizes.observe(slot.closest('section'));
  sizes.observe(booking);
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
  measure();
}

// Sticky positioning holds each scene. Drive the transitions with the actual
// scroll position, including on phones without CSS view timelines.
function mountMobileScenes() {
  const phone = matchMedia('(max-width: 47.99rem)');
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [];
  let frame = 0;
  const ramp = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };

  function draw() {
    frame = 0;
    for (const scene of scenes) {
      const { section, stage } = scene;
      const distance = section.offsetHeight - stage.offsetHeight;
      scene.next = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, distance)));
    }
    for (const scene of scenes) {
      const { stage, next, kind } = scene;
      if (scene.last === next) continue;
      scene.last = next;
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--scene', next);
      if (kind === 'day') {
        // Hold the captions between wipes and leave the last one fully visible.
        const midday = ramp((next - 0.19) / 0.22);
        const evening = ramp((next - 0.58) / 0.22);
        set('--midday', midday);
        set('--evening', evening);
        set('--caption-1', 1 - ramp((midday - 0.06) / 0.36));
        set('--caption-2', ramp((midday - 0.56) / 0.42) * (1 - ramp((evening - 0.06) / 0.36)));
        set('--caption-3', ramp((evening - 0.56) / 0.42));
      } else if (kind === 'reviews') {
        for (let i = 0; i < 3; i++) set('--review-' + (i + 1), ramp((next - i * 0.28) / 0.22));
      } else {
        set('--reveal', ramp(next / 0.65));
      }
    }
  }

  function schedule() {
    if (scenes.length && !frame) frame = requestAnimationFrame(draw);
  }
  const sizes = new ResizeObserver(schedule);
  function add(section, stage, kind) {
    if (!stage) return;
    section.dataset.pin = kind;
    scenes.push({ section, stage, kind });
    sizes.observe(section);
    sizes.observe(stage);
  }
  function configure() {
    sizes.disconnect();
    for (const { section } of scenes) delete section.dataset.pin;
    scenes.length = 0;
    if (reduced.matches) return;
    if (phone.matches || portrait.matches) {
      add(document.querySelector('#day'), document.querySelector('#day .build-stage'), 'day');
    }
    if (phone.matches) {
      for (const section of document.querySelectorAll('#story, #dining, #wellness, #lake')) {
        add(section, section.firstElementChild, 'feature');
      }
      for (const title of document.querySelectorAll('#top > div > .drift')) {
        add(title.parentElement, title, 'title');
      }
      add(document.querySelector('#reviews'), document.querySelector('.villa-reviews-stage'), 'reviews');
    }
    draw();
  }
  for (const query of [phone, portrait, reduced]) query.addEventListener('change', configure);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('pageshow', schedule);
  addEventListener('resize', schedule);
  configure();
}
mountMobileScenes();

document.addEventListener('click', event => {
  const target = event.target.closest('a, button');
  if (!target) return;
  const placement = target.closest('.hero-booking, .booking-dock') ? 'hero'
    : target.closest('header, [role="dialog"] nav') ? 'navigation'
    : target.closest('footer') ? 'footer'
    : target.closest('#contact') ? 'contact_section' : 'page';
  const cro = window.cro;
  if (target.matches('.villa-gallery-open')) cro.trackOnce('gallery_opened', 'gallery_opened');
  if (target.matches('[data-gallery-step], [data-gallery-index]')) {
    cro.track('gallery_interacted', { action: 'slide_changed', index: Number.parseInt(document.querySelector('.villa-photo-count').textContent, 10) });
  }
  if (target.matches('.villa-facts-button')) {
    cro.track('amenities_opened', { count: document.querySelectorAll('.villa-amenities-grid li').length });
  }
  if (!target.matches('a')) return;
  if (target.hreflang) cro.track('language_selected', { language: target.hreflang, placement });
  if (target.pathname === '/calendarw.html') {
    if (placement === 'hero') cro.track('hero_cta_clicked', { text: target.textContent.trim(), destination: target.pathname });
    cro.track('availability_clicked', { placement });
  }
  if (target.hostname === 'wa.me') {
    cro.track('whatsapp_clicked', { placement });
    cro.track('contact_clicked', { method: 'whatsapp', placement });
  }
  if (target.protocol === 'mailto:') cro.track('contact_clicked', { method: 'email', placement });
  if (target.pathname === '/maps/dir/') cro.track('location_clicked', { placement: 'location_section' });
});

const sections = { story: 'villa', gallery: 'gallery', reviews: 'reviews', visit: 'location', contact: 'contact' };
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const section = sections[entry.target.id];
    if (window.cro.trackOnce('section:' + section, 'section_viewed', { section }) && section === 'reviews') {
      window.cro.track('reviews_viewed');
    }
    observer.unobserve(entry.target);
  }
}, { threshold: 0.1 });
for (const id of Object.keys(sections)) {
  const section = document.getElementById(id);
  if (section) observer.observe(section);
}

const milestones = [25, 50, 75, 90];
function trackScroll() {
  const depth = 100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  while (milestones.length && depth >= milestones[0]) {
    const percent = milestones.shift();
    window.cro.trackOnce('scroll:' + percent, 'scroll_depth_reached', { percent });
  }
  if (!milestones.length) removeEventListener('scroll', trackScroll);
}
addEventListener('scroll', trackScroll, { passive: true });
