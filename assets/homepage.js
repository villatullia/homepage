// The booking site supplies consent-aware analytics and the chat widget.
const booking = document.querySelector('.hero-booking-link');
if (booking) {
  const slot = booking.parentElement;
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
    // Keep the original grid row in place while the same link becomes fixed.
    document.body.classList.add('has-booking-dock');
    const box = slot.getBoundingClientRect();
    dx = box.left + box.width / 2 - booking.offsetLeft - booking.offsetWidth / 2;
    dy = box.top + scrollY - booking.offsetTop;
    distance = Math.min(innerHeight * 0.57, 540);
    lastProgress = undefined;
    draw();
  }

  const sizes = new ResizeObserver(measure);
  sizes.observe(slot);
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

document.addEventListener('click', event => {
  const target = event.target.closest('a, button');
  if (!target) return;
  const placement = target.closest('.hero-booking') ? 'hero'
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
