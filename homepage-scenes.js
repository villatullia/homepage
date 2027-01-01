const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export function createHomepageScenes(requestDraw) {
  const main = document.querySelector('main');
  const navigation = document.querySelector('.story-navigation');
  const previous = navigation.querySelector('.story-prev');
  const next = navigation.querySelector('.story-next');
  const label = navigation.querySelector('.story-label');
  const indicator = navigation.querySelector('.story-progress');
  const terrace = document.querySelector('#terrace');
  const gallery = document.querySelector('.gallery-journey');
  const galleryViewport = gallery.querySelector('.gallery-window');
  const galleryTrack = gallery.querySelector('.gallery-grid-lead');
  const galleryPhotos = [...galleryTrack.children];
  const by = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const title = (node) => (node?.querySelector('h1,h2,h3')?.textContent || node?.textContent || '').replace(/\s+/g, ' ').trim();
  const anchors = new Map();
  let slots = [];
  let moved = [];
  let viewport;
  let step = 320;
  let current = -1;
  let previousAnchor;
  let rendered = [];
  let galleryStops = [];
  let galleryOffset = -1;

  function plan() {
    const perks = by('#perks');
    const features = all('#villa .feature');
    const nearby = all('#nearby .nearby-place');
    const heading = (section) => by(`#${section} .section-heading`);
    const scene = (anchor, kind, nodes, name = title(nodes[0])) => ({ anchor, kind, nodes, name });
    return [
      scene('top', 'hero', [by('.hero')]),
      scene('perks', 'perks', [perks], perks.getAttribute('aria-label')),
      { ...scene('terrace', 'terrace', [terrace]), count: 2 },
      scene('villa', 'title', [by('.villa-intro')]),
      ...features.map((feature) => scene('villa', 'feature', [feature])),
      scene('amenities', 'title', [heading('amenities')]),
      scene('amenities', 'amenities', [by('.amenity-layout')], title(heading('amenities'))),
      scene('gallery', 'gallery-title', [by('.gallery-heading')]),
      { ...scene('gallery', 'gallery', [gallery], title(by('.gallery-heading'))), count: galleryPhotos.length },
      scene('gallery', 'gallery-end', [by('.gallery-end')], by('.gallery-more summary').textContent.trim()),
      scene('reviews', 'reviews', [by('#reviews')]),
      scene('planning', 'title', [heading('planning')]),
      scene('planning', 'planning', [by('.planning-grid'), by('.booking-note')], title(heading('planning'))),
      scene('nearby', 'title', [heading('nearby')]),
      scene('nearby', 'nearby', nearby.slice(0, 2), title(heading('nearby'))),
      scene('nearby', 'nearby', [...nearby.slice(2), by('.nearby-note')], title(heading('nearby'))),
      scene('visit', 'title', [heading('visit')]),
      scene('visit', 'map', [by('.map')], title(heading('visit'))),
      scene('contact', 'contact', [by('#contact'), by('body > footer')]),
    ];
  }

  function move(node, container) {
    const marker = document.createComment('homepage scene');
    node.before(marker);
    moved.push({ marker, node });
    container.append(node);
  }

  function addScene(item) {
    const { anchor, kind, nodes, name, count = 1 } = item;
    const frame = document.createElement('div');
    const content = document.createElement('div');
    frame.className = `story-scene story-scene--${kind}`;
    content.className = 'story-content';
    frame.inert = true;
    frame.append(content);
    viewport.append(frame);
    nodes.forEach((node) => move(node, content));

    if (!anchors.has(anchor)) anchors.set(anchor, slots.length);
    const scene = { anchor, kind, frame, start: slots.length };
    for (let index = 0; index < count; index++) {
      const photoName = kind === 'gallery' ? galleryPhotos[index].dataset.caption : null;
      slots.push({ scene, name: photoName || name });
    }
  }

  function resize() {
    if (!viewport) return;
    const position = scrollY / step;
    step = Math.round(Math.max(215, Math.min(390, window.innerHeight * .5)));
    main.style.setProperty('--story-travel', `${step * (slots.length - 1)}px`);
    const width = galleryViewport.clientWidth;
    gallery.style.setProperty('--gallery-width', `${width}px`);
    const distance = Math.max(0, galleryTrack.offsetWidth - width);
    const origin = galleryPhotos[0].offsetLeft;
    galleryStops = galleryPhotos.map((card) => Math.min(distance, card.offsetLeft - origin));
    galleryOffset = -1;
    if (current >= 0) window.scrollTo({ top: position * step, behavior: 'instant' });
    requestDraw();
  }

  function go(index, behavior = 'instant') {
    if (!viewport) return;
    const stop = Math.max(0, Math.min(slots.length - 1, index));
    window.scrollTo({ top: stop * step, behavior });
    requestDraw();
  }

  function goToHash() {
    const index = anchors.get(location.hash.slice(1) || 'top');
    if (index !== undefined) go(index);
  }

  function enable() {
    if (viewport) return;
    const entries = plan();
    viewport = document.createElement('div');
    viewport.className = 'story-viewport';
    main.append(viewport);
    entries.forEach(addScene);
    main.classList.add('is-story');
    document.documentElement.classList.add('has-story');
    navigation.hidden = false;
    resize();
    goToHash();
    draw();
  }

  function disable() {
    if (!viewport) return;
    const anchor = slots[current]?.scene.anchor;
    moved.reverse().forEach(({ marker, node }) => marker.replaceWith(node));
    moved = [];
    viewport.remove();
    viewport = null;
    slots = [];
    anchors.clear();
    rendered = [];
    current = -1;
    previousAnchor = undefined;
    main.classList.remove('is-story');
    main.style.removeProperty('--story-travel');
    document.documentElement.classList.remove('has-story');
    document.documentElement.classList.remove('story-over-hero');
    navigation.hidden = true;
    if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' }));
  }

  function layer(slot, opacity, depth, active) {
    const { frame } = slot.scene;
    frame.classList.add('is-visible');
    frame.classList.toggle('is-current', active);
    frame.inert = !active;
    frame.style.opacity = opacity;
    frame.style.zIndex = depth;
    frame.style.setProperty('--scene-scale', 1 + .021 * (1 - opacity));
  }

  function draw() {
    if (!viewport) return null;
    const position = Math.max(0, Math.min(slots.length - 1, scrollY / step));
    const index = Math.floor(position);
    const from = slots[index];
    const to = slots[index + 1];
    const blend = smooth((position - index - .48) / .46);
    const activeIndex = to && blend >= .52 ? index + 1 : index;
    const active = slots[activeIndex];
    const different = to && to.scene !== from.scene && blend > 0;
    const layers = different ? [from, to] : [from];

    rendered.forEach((slot) => {
      if (layers.some((item) => item.scene === slot.scene)) return;
      slot.scene.frame.classList.remove('is-visible', 'is-current');
      slot.scene.frame.inert = true;
    });
    layer(from, 1, 0, active.scene === from.scene);
    if (different) layer(to, blend, 1, active.scene === to.scene);
    rendered = layers;

    const galleryScene = layers.find((slot) => slot.scene.kind === 'gallery')?.scene;
    if (galleryScene) {
      const last = galleryStops.length - 1;
      const photoPosition = Math.max(0, Math.min(last, position - galleryScene.start));
      const photoIndex = Math.floor(photoPosition);
      const nextStop = galleryStops[Math.min(last, photoIndex + 1)];
      const offset = galleryStops[photoIndex] + (nextStop - galleryStops[photoIndex]) * smooth((photoPosition - photoIndex - .17) / .72);
      if (offset !== galleryOffset) {
        galleryViewport.scrollLeft = offset;
        galleryOffset = offset;
      }
    }

    if (activeIndex !== current) {
      current = activeIndex;
      label.textContent = active.name;
      previous.disabled = current === 0;
      next.disabled = current === slots.length - 1;
      if (previousAnchor !== active.scene.anchor) {
        main.dispatchEvent(new CustomEvent('villa:scene', { bubbles: true, detail: active.scene.anchor }));
        previousAnchor = active.scene.anchor;
      }
    }
    indicator.value = position / (slots.length - 1);
    document.documentElement.classList.toggle('story-over-hero', active.scene.kind === 'hero');
    const terraceScene = layers.find((slot) => slot.scene.kind === 'terrace')?.scene;
    return terraceScene ? clamp((position - terraceScene.start) / 1.43) : null;
  }

  document.addEventListener('click', (event) => {
    if (!viewport || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.target) return;
    const index = anchors.get(link.hash.slice(1));
    if (index === undefined) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    go(index);
    if (link.closest('.mobile-menu')) requestAnimationFrame(() => go(index));
  });
  window.addEventListener('hashchange', goToHash);
  window.addEventListener('pageshow', () => { if (location.hash) goToHash(); });
  previous.addEventListener('click', () => go(current - 1, 'smooth'));
  next.addEventListener('click', () => go(current + 1, 'smooth'));
  galleryTrack.addEventListener('focusin', (event) => {
    if (!viewport || !event.target.matches(':focus-visible')) return;
    const frame = slots.findIndex(({ scene }) => scene.kind === 'gallery');
    const photo = galleryPhotos.indexOf(event.target);
    if (photo !== -1) go(frame + photo);
  });
  document.addEventListener('keydown', (event) => {
    if (!viewport || event.defaultPrevented || document.querySelector('dialog[open], .glightbox-container')) return;
    if (event.target.closest('a,button,input,textarea,select,summary,[contenteditable]')) return;
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(event.key)) return;
    if (event.target.closest('.story-content')?.scrollHeight > event.target.closest('.story-content')?.clientHeight + 3) return;
    event.preventDefault();
    go(current + (event.key.endsWith('Down') ? 1 : -1), 'smooth');
  });

  return { get enabled() { return Boolean(viewport); }, enable, disable, resize, draw };
}
