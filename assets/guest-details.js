import { t as jsxRuntime, u as reactRuntime } from './jsx-runtime-ansv_aH_.js';

const { jsx, jsxs } = jsxRuntime();
const { useEffect, useState } = reactRuntime();
export const homePreview = document.documentElement.hasAttribute('data-home-preview');
const facts = ['Up to 8 guests', '4 bedrooms', 'Lake views', 'Private garden', 'Swimming pool'];
const factOrbit = [[-0.53, -0.75], [0.53, -0.75], [0.94, 0.13], [0, 0.83], [-0.94, 0.13]];
const amenities = [
  ['Garden and pool', [
    'Private garden', 'Swimming pool', 'Barbecue', 'Outdoor dining area',
    'Outdoor furniture', 'Free parking',
  ]],
  ['Kitchen and dining', [
    'Equipped kitchen', 'Kitchenette', 'Kitchenware', 'Refrigerator', 'Oven', 'Stovetop',
    'Microwave', 'Toaster', 'Electric kettle', 'Tea and coffee maker', 'Dining area and table',
  ]],
  ['Living and comfort', [
    'Fast Wi-Fi', 'Air conditioning', 'Heating', 'Smart TV', 'Fireplace', 'Sofa and seating area',
    'Desk', 'Hardwood or parquet floors', 'Tile or marble floors',
  ]],
  ['Bedrooms', [
    'Extra-long beds (over 80 inches)', 'Sofa bed', 'Bed linen', 'Bedside sockets',
    'Wardrobe or closet', 'Clothes rack',
  ]],
  ['Bathroom and laundry', [
    'Bath or shower', 'Toilet', 'Bidet', 'Toilet paper', 'Towels', 'Hairdryer',
    'Washing machine', 'Iron and ironing facilities', 'Clothes drying rack',
  ]],
  ['Access and safety', [
    'Detached villa', 'Private entrance', 'Upper floors accessible by stairs only',
    'Children’s high chair', 'Carbon monoxide detector',
  ]],
];

export const galleryPhotos = [
  ['garden', 'Villa Tullia from the garden'],
  ['villa-sun', 'Sunlight over the villa and garden path'],
  ['veranda3', 'Covered veranda with a view towards the lake'],
  ['lake', 'Evening light over Lake Garda'],
  ['sunset', 'Golden light over Lake Garda'],
  ['twilight', 'Clouds over the lake at twilight'],
  ['pool_better', 'Loungers at the swimming pool'],
  ['olive-gate', 'Olive trees and cypresses by the villa entrance'],
  ['living2', 'Living room with sofas and fireplace'],
  ['dining', 'Long dining table inside the villa'],
  ['kitchen2', 'Kitchen with a breakfast table'],
  ['room1', 'Double bedroom with a window and an armchair'],
  ['room2', 'Double bedroom with terracotta walls'],
  ['room12', 'Another view of the double bedroom'],
  ['bathroom1', 'Bathroom with shower and vanity'],
  ['bathroom2', 'Vanity and mirror in the bathroom'],
  ['bathroom3', 'Bathroom with a window and vanity'],
  ['bathroom4', 'Washbasin and mirror'],
  ['veranda2', 'The veranda seen from the garden'],
  ['veranda', 'Breakfast table on the veranda'],
  ['bbq2', 'Vegetables on the barbecue counter'],
  ['sunbedsgarden', 'Loungers on the garden patio'],
  ['interiors', 'Dining table and living area'],
  ['living', 'Living room from the dining area'],
  ['sofas', 'Sofas and seating in the living area'],
  ['kitchen3', 'Kitchen table and cabinets'],
  ['basement', 'Lower-level sitting room'],
  ['basement3', 'Sofa bed in the lower-level room'],
  ['chimney', 'Fireplace in the sitting room'],
  ['flower', 'Flowers on the dining table'],
  ['flower2', 'Decorative bowl on the dining table'],
  ['flowers', 'Flowers in bloom at Villa Tullia'],
];

const reviews = [
  ['Beautiful view from the house.', 'Zsuzsanna', 'Booking.com'],
  ['Quiet, beautifully positioned, with a lovely pool…', 'Veronika', 'Booking.com'],
  ['The property was superb: beautifully laid out and exceptionally clean.', 'Lauren Janet W.', 'Vrbo'],
  ...(homePreview ? [['Very clean and larger than expected, with a brilliant outdoor grill and everything needed in the kitchen.', 'Sarah', 'Booking.com']] : []),
];

function photoPath(name) {
  return './assets/photos/' + name + '.webp';
}

export function VillaName() {
  return jsxs('span', {
    className: 'villa-name',
    children: ['Villa ', jsx('span', { className: 'villa-name-mark', 'aria-hidden': 'true' }), 'Tullia'],
  });
}

export function VillaRosette({ cover = false }) {
  const parts = [
    ['flower-petal', '0 -7px', 0.1],
    ['leaf-1', '6px -51px', 0.72],
    ['leaf-2', '9px -59px', 0.87],
    ['leaf-3', '11px -76px', 1.15],
    ['leaf-4', '11px -80px', 1.25],
    ['leaf-5', '4px -105px', 1.75],
    ['olive-seed', '0 -86px', 1.65],
  ];
  const flower = './assets/villa-tullia-flower.svg#tullia-';
  return jsx('svg', {
    className: cover ? 'cover-plant' : 'villa-rosette',
    viewBox: '0 0 280 280',
    'aria-hidden': 'true',
    fill: 'currentColor',
    children: jsxs('g', {
      transform: 'translate(140 140)',
      children: [
        jsx('circle', { r: 3 }),
        [0, 60, 120, 180, 240, 300].map(angle => jsxs('g', {
          transform: 'rotate(' + angle + ')',
          children: [
            jsx('use', { className: 'rosette-stem', href: flower + 'stem' }),
            parts.map(([part, origin, delay]) => jsx('use', {
              className: 'rosette-leaf',
              href: flower + part,
              transform: part === 'olive-seed' ? 'rotate(30)' : undefined,
              style: { transformOrigin: origin, '--bloom-at': delay },
            }, part)),
          ],
        }, angle)),
      ],
    }),
  });
}

function WeeklyPrice() {
  const [price, setPrice] = useState(null);
  useEffect(() => {
    const request = new AbortController();
    fetch('/api/availability', { cache: 'no-store', signal: request.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!Array.isArray(data?.directRates)) return;
        // The calendar ignores soft partner closures for published direct rates.
        const blocks = [
          ...(data.authoritativePartnerBlockedRanges ?? data.partnerBlockedRanges ?? []),
          ...(data.localBlockedRanges ?? []),
        ];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const prices = data.directRates.filter(rate =>
          rate.currency === 'EUR' && Number.isFinite(rate.weeklyPrice) && rate.weeklyPrice > 0 &&
          new Date(rate.start + 'T00:00:00') >= today &&
          !blocks.some(block => block.start < rate.end && block.end > rate.start)
        ).map(rate => rate.weeklyPrice);
        if (prices.length) setPrice(new Intl.NumberFormat('en-GB', {
          style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2,
        }).format(Math.min(...prices)));
      })
      .catch(() => { /* Keep the stay details if live prices are unavailable. */ });
    return () => request.abort();
  }, []);
  return jsx('p', {
    className: 'hero-weekly-price',
    children: price ? 'From ' + price + ' per week' : 'Entire villa · Weekly stays',
  });
}

export function HeroBooking() {
  return jsxs('div', {
    className: 'hero-booking',
    children: [
      homePreview && jsx(WeeklyPrice, {}),
      jsx('a', {
        href: '/calendarw.html',
        className: 'hero-booking-link',
        children: 'Book direct',
      }),
      homePreview && jsx(ReviewRatings, { hero: true }),
      jsx('p', {
        className: 'hero-booking-savings',
        children: 'Save up to €912.90 per week vs. booking-platform prices',
      }),
    ],
  });
}

export function VillaFacts() {
  return jsxs('section', {
    id: 'villa-facts',
    className: 'villa-facts-panel',
    'aria-label': 'Villa at a glance',
    children: [
      jsxs('div', {
        className: 'villa-facts-stage',
        children: [
          jsx('ul', {
            className: 'villa-facts-list',
            children: facts.map(fact => jsx('li', {
              children: jsx('span', { children: fact }),
            }, fact)),
          }),
          jsxs('button', {
            className: 'more villa-facts-button',
            type: 'button',
            'aria-label': 'Discover all amenities',
            'aria-haspopup': 'dialog',
            'aria-controls': 'villa-amenities',
            children: [jsx('span', { children: 'Discover all' }), jsx('span', { children: 'amenities' })],
          }),
        ],
      }),
      jsxs('dialog', {
        id: 'villa-amenities',
        className: 'villa-photo-dialog villa-amenities-dialog',
        'aria-labelledby': 'villa-amenities-title',
        children: [
          jsxs('div', {
            className: 'villa-photo-header villa-amenities-header',
            children: [
              jsx('h2', { id: 'villa-amenities-title', children: 'Villa amenities' }),
              jsx('form', {
                method: 'dialog',
                children: jsx('button', {
                  className: 'villa-photo-close',
                  'aria-label': 'Close amenities',
                  children: '×',
                }),
              }),
            ],
          }),
          jsx('div', {
            className: 'villa-amenities-grid',
            children: amenities.map(([heading, items]) => jsxs('section', {
              children: [
                jsx('h3', { children: heading }),
                jsx('ul', { children: items.map(item => jsx('li', { children: item }, item)) }),
              ],
            }, heading)),
          }),
        ],
      }),
    ],
  });
}

export function mountVillaFacts() {
  const panel = document.querySelector('.villa-facts-panel');
  if (!panel) return;

  const stage = panel.querySelector('.villa-facts-stage');
  const items = [...stage.querySelectorAll('.villa-facts-list span')];
  const opener = stage.querySelector('.villa-facts-button');
  const dialog = panel.querySelector('.villa-amenities-dialog');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let geometry;
  let frame = 0;
  let lastProgress;

  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {
    const position = clamp(value);
    return position * position * (3 - 2 * position);
  };

  function measure() {
    if (motion.matches) return;
    const stageBox = stage.getBoundingClientRect();
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const largeFont = Math.min(144, Math.max(59, width * 0.105));
    geometry = {
      compact: width < 520,
      distance: Math.max(1, panel.offsetHeight - stage.offsetHeight),
      height,
      radiusX: Math.min(290, width * 0.38, (width / 2 - 44) / 0.94),
      radiusY: Math.min(180, height * 0.24),
      slots: items.map(item => {
        const slot = item.parentElement.getBoundingClientRect();
        return {
          x: stageBox.left + width / 2 - (slot.left + slot.width / 2),
          y: stageBox.top + height * 0.43 - (slot.top + slot.height / 2),
          scale: Math.min(largeFont / parseFloat(getComputedStyle(item).fontSize),
            width * 0.9 / item.offsetWidth, height * 0.44 / item.offsetHeight),
        };
      }),
    };
    lastProgress = undefined;
    schedule();
  }

  function draw() {
    frame = 0;
    if (!geometry || motion.matches) return;
    const progress = clamp(-panel.getBoundingClientRect().top / geometry.distance);
    if (progress === lastProgress) return;
    lastProgress = progress;
    stage.style.setProperty('--facts-progress', progress.toFixed(5));

    const beat = 0.12 + progress * (items.length + 1.02);
    const rowLift = ease((beat - items.length + 0.14) / 0.36);
    // Narrow screens skip the five-column row. Fade to the final ring instead.
    const orbit = geometry.compact ? 1 : ease((beat - items.length - 0.1) / 0.78);
    const ringReveal = ease((beat - items.length + 0.2) / 0.45);
    const buttonReveal = ease((beat - items.length - 0.31) / 0.5);
    items.forEach((item, index) => {
      const elapsed = beat - index;
      // On phones, move the outgoing fact up as the next one rises into view.
      // The fades share one interval so stopping mid-swipe never blanks the stage.
      const appear = geometry.compact ? ease((elapsed + 0.3) / 0.3) : ease((elapsed + 0.12) / 0.34);
      const leave = geometry.compact ? ease((elapsed - 0.7) / 0.3) : 0;
      const settle = geometry.compact ? Number(elapsed >= 1) : ease((elapsed - 0.51) / 0.49);
      const remaining = 1 - settle;
      const slot = geometry.slots[index];
      const openingScale = slot.scale * (0.87 + appear * 0.13);
      const size = 1 + (openingScale - 1) * remaining;
      const [orbitX, orbitY] = factOrbit[index];
      const x = slot.x * remaining + orbit * (slot.x + geometry.radiusX * orbitX) * settle;
      const rowY = -geometry.height * 0.15 * rowLift;
      const finalY = slot.y + geometry.height * 0.05 + geometry.radiusY * orbitY;
      const shift = geometry.compact ? (1 - appear - leave) * geometry.height * 0.24 : 0;
      const y = (slot.y + shift) * remaining + (rowY * (1 - orbit) + finalY * orbit) * settle;
      const opacity = geometry.compact ? (settle ? ringReveal : appear * (1 - leave)) : appear;
      item.style.opacity = opacity.toFixed(3);
      item.style.transform = 'translate3d(' + x.toFixed(2) + 'px, ' +
        y.toFixed(2) + 'px, 0) scale(' + size.toFixed(4) + ')';
    });
    panel.style.setProperty('--villa-amenities-progress', buttonReveal.toFixed(3));
    opener.disabled = buttonReveal < 0.95;
  }

  function schedule() {
    if (!frame && !motion.matches) frame = requestAnimationFrame(draw);
  }

  function updatePreference() {
    panel.toggleAttribute('data-facts-motion', !motion.matches);
    opener.disabled = !motion.matches;
    if (!motion.matches) {
      measure();
      return;
    }
    stage.style.removeProperty('--facts-progress');
    panel.style.removeProperty('--villa-amenities-progress');
    items.forEach(item => {
      item.style.removeProperty('opacity');
      item.style.removeProperty('transform');
    });
  }

  function openAmenities() {
    dialog.showModal();
  }

  function closeFromBackdrop(event) {
    if (event.target === dialog) dialog.close();
  }

  function restoreFocus() {
    opener.focus({ preventScroll: true });
  }

  const sizes = new ResizeObserver(measure);
  sizes.observe(stage);
  sizes.observe(panel.querySelector('.villa-facts-list'));
  items.forEach(item => sizes.observe(item));
  window.addEventListener('scroll', schedule, { passive: true });
  motion.addEventListener('change', updatePreference);
  opener.addEventListener('click', openAmenities);
  dialog.addEventListener('click', closeFromBackdrop);
  dialog.addEventListener('close', restoreFocus);
  updatePreference();

  return () => {
    sizes.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    motion.removeEventListener('change', updatePreference);
    opener.removeEventListener('click', openAmenities);
    dialog.removeEventListener('click', closeFromBackdrop);
    dialog.removeEventListener('close', restoreFocus);
  };
}

export function LakeGuideScene() {
  return jsx('section', {
    id: 'lake',
    className: 'villa-lake-guide',
    'aria-labelledby': 'lake-guide-title',
    children: jsxs('div', {
      className: 'villa-lake-stage',
      children: [
        responsivePhoto('twilight', 'Pink and blue skies over Lake Garda', 'max(100vw, 130svh)'),
        jsxs('div', {
          className: 'villa-lake-guide-content',
          children: [
            jsx('h2', { id: 'lake-guide-title', children: 'Padenghe sul Garda' }),
            jsx('p', { children: 'The castle, lakeside walks and the wines of Valtenesi.' }),
            jsxs('a', {
              className: 'villa-lake-guide-link',
              href: '/guide/things-to-do-padenghe-sul-garda/',
              children: [
                'Read the local guide',
                jsx('span', { 'aria-hidden': 'true', children: '→' }),
              ],
            }),
          ],
        }),
      ],
    }),
  });
}

const photoDimensions = {
  bathroom2: [800, 1200],
  bathroom3: [800, 1200],
  bathroom4: [800, 1200],
  bbq2: [800, 1200],
  chimney: [800, 1200],
  'villa-sun': [1920, 1440],
  'olive-gate': [1920, 2560],
  twilight: [1920, 1440],
  sunset: [1920, 1440],
  pool_better: [1248, 831],
};

export function photoSources(name) {
  const [width, height] = photoDimensions[name] ?? [1200, 800];
  return {
    src: photoPath(name),
    srcSet: [480, 768, 1024].filter(size => size < width).map(size => photoPath(name + '-' + size) + ' ' + size + 'w')
      .concat(photoPath(name) + ' ' + width + 'w').join(', '),
    width,
    height,
  };
}

function responsivePhoto(name, alt, sizes) {
  return jsx('img', {
    ...photoSources(name),
    sizes,
    alt,
    loading: 'lazy',
    decoding: 'async',
  });
}

export function VillaGallery() {
  return jsxs('section', {
    id: 'gallery',
    className: 'villa-gallery',
    'aria-labelledby': 'villa-gallery-title',
    children: [
      jsxs('div', {
        className: 'villa-gallery-photo villa-gallery-lake',
        children: [
          responsivePhoto('sunset', 'Golden light over Lake Garda, seen from Villa Tullia',
            '(min-width: 100rem) 52rem, (min-width: 48rem) 54vw, max(100vw, 140svh)'),
          jsxs('div', {
            className: 'villa-gallery-content',
            children: [
              jsx('h2', { id: 'villa-gallery-title', children: 'A little closer to the lake' }),
              jsx('button', {
                className: 'villa-gallery-open',
                type: 'button',
                'aria-haspopup': 'dialog',
                'aria-controls': 'villa-photo-gallery',
                children: 'View all photos',
              }),
            ],
          }),
        ],
      }),
      jsx('figure', {
        className: 'villa-gallery-photo villa-gallery-detail',
        children: responsivePhoto('flower', 'Flowers on the dining table at Villa Tullia',
          '(min-width: 100rem) 35rem, (min-width: 48rem) 38vw, 82vw'),
      }),
      jsxs('dialog', {
        id: 'villa-photo-gallery',
        className: 'villa-photo-dialog',
        'aria-labelledby': 'villa-photo-title',
        children: [
          jsxs('div', {
            className: 'villa-photo-header',
            children: [
              jsx('h2', { id: 'villa-photo-title', children: 'Inside and around Villa Tullia' }),
              jsx('form', {
                method: 'dialog',
                children: jsx('button', {
                  className: 'villa-photo-close',
                  'aria-label': 'Close photo gallery',
                  children: '×',
                }),
              }),
            ],
          }),
          jsxs('figure', {
            className: 'villa-photo-viewer',
            children: [
              jsx('div', { className: 'villa-photo-media' }),
              jsx('figcaption', { className: 'villa-photo-caption', 'aria-live': 'polite' }),
            ],
          }),
          jsxs('div', {
            className: 'villa-photo-controls',
            children: [
              jsx('button', { type: 'button', 'data-gallery-step': '-1', 'aria-label': 'Previous photo', children: '←' }),
              jsx('span', { className: 'villa-photo-count' }),
              jsx('button', { type: 'button', 'data-gallery-step': '1', 'aria-label': 'Next photo', children: '→' }),
            ],
          }),
          jsx('div', { className: 'villa-photo-thumbnails', role: 'group', 'aria-label': 'Choose a photo' }),
        ],
      }),
    ],
  });
}

const roomSlides = [
  ['room1', 'Double bedroom with a window and an armchair', 'Four bedrooms', 'Space for up to eight guests'],
  ['interiors', 'Dining table and living area', 'Living and dining', 'Room for everyone around the table'],
  ['sofas', 'Sofas in the living room', 'The sitting room', 'A quiet corner for a book or a long conversation'],
  ['kitchen2', 'Kitchen with a breakfast table', 'Kitchen and table', 'An equipped kitchen and room to gather'],
  ['bathroom1', 'Bathroom with shower and vanity', 'Bathrooms', 'Shower, washbasin and mirror', 'bathroom4'],
  ['pool_better', 'Sun loungers beside the swimming pool', 'Terrace and pool', 'Lake views and a swimming pool'],
  ['sunbedsgarden', 'Two loungers on the garden patio', 'The private garden', 'A quiet spot outdoors'],
];

export function RoomsCarousel() {
  return jsxs('div', {
    className: 'villa-rooms-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
    'aria-label': 'Rooms and spaces',
    children: [
      jsx('ul', {
        id: 'villa-rooms-track',
        className: 'villa-rooms-track',
        tabIndex: 0,
        'aria-label': 'Rooms and spaces photos',
        children: roomSlides.map(([photo, alt, title, description, detail]) => jsxs('li', {
          className: detail ? 'villa-room-slide villa-room-pair' : 'villa-room-slide',
          children: [
            jsxs('div', {
              className: 'villa-room-media',
              children: [
                jsx('div', {
                  className: 'villa-room-image',
                  children: responsivePhoto(photo, alt,
                    '(min-width: 100rem) 68rem, (min-width: 48rem) 66vw, 82vw'),
                }),
                detail && jsx('div', {
                  className: 'villa-room-image',
                  children: responsivePhoto(detail, 'Washbasin and mirror', '30vw'),
                }),
              ],
            }),
            jsx('h3', { children: title }),
            jsx('p', { children: description }),
          ],
        }, photo)),
      }),
      jsxs('div', {
        className: 'villa-rooms-controls',
        hidden: true,
        children: [
          jsx('span', { className: 'villa-rooms-position', role: 'status', children: '1 / ' + roomSlides.length }),
          jsx('button', {
            type: 'button',
            'aria-label': 'Previous room photo',
            'aria-controls': 'villa-rooms-track',
            'aria-disabled': 'true',
            children: '←',
          }),
          jsx('button', {
            type: 'button',
            'aria-label': 'Next room photo',
            'aria-controls': 'villa-rooms-track',
            'aria-disabled': 'false',
            children: '→',
          }),
        ],
      }),
    ],
  });
}

export function mountRoomsCarousel() {
  const track = document.getElementById('villa-rooms-track');
  if (!track) return;

  const controls = track.nextElementSibling;
  const slides = [...track.children];
  const position = controls.querySelector('.villa-rooms-position');
  const [previous, next] = controls.querySelectorAll('button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let destination = null;
  let drag = null;
  let animationFrame;
  let settleTimer;

  const leftOf = index => slides[index].offsetLeft - slides[0].offsetLeft;
  const last = slides.length - 1;
  const limitIndex = index => Math.min(last, Math.max(0, index));

  function nearest() {
    return slides.reduce((closest, _, index) => {
      return Math.abs(leftOf(index) - track.scrollLeft) < Math.abs(leftOf(closest) - track.scrollLeft)
        ? index : closest;
    }, 0);
  }

  function showPosition(index) {
    if (slides[index].hasAttribute('aria-current')) return;
    track.querySelector('[aria-current]')?.removeAttribute('aria-current');
    slides[index].setAttribute('aria-current', 'true');
    position.textContent = (index + 1) + ' / ' + slides.length;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === last));
  }

  function onScroll() {
    if (destination !== null || drag?.active) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      showPosition(nearest());
    }, 150);
  }

  function stopMotion() {
    cancelAnimationFrame(animationFrame);
    track.removeAttribute('data-rooms-moving');
    destination = null;
  }

  function onManualInput() {
    if (destination === null) return;
    stopMotion();
    showPosition(nearest());
  }

  function glideTo(index) {
    clearTimeout(settleTimer);
    cancelAnimationFrame(animationFrame);
    showPosition(index);

    const from = track.scrollLeft;
    const distance = leftOf(index) - from;
    if (reducedMotion.matches || Math.abs(distance) < 1) {
      stopMotion();
      track.scrollLeft = leftOf(index);
      return;
    }

    const start = performance.now();
    const duration = 1000;
    destination = index;
    track.setAttribute('data-rooms-moving', '');

    function advance(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      track.scrollLeft = from + distance * eased;
      if (progress < 1) {
        animationFrame = requestAnimationFrame(advance);
      } else {
        track.scrollLeft = leftOf(index);
        stopMotion();
      }
    }

    animationFrame = requestAnimationFrame(advance);
  }

  function move(step) {
    const current = destination ?? nearest();
    const index = limitIndex(current + step);
    if (index !== current) glideTo(index);
  }

  function onPointerDown(event) {
    if (!event.isPrimary) return;
    onManualInput();
    if (event.pointerType !== 'touch') return;
    drag = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: track.scrollLeft,
      index: nearest(),
      active: false,
    };
  }

  function onPointerMove(event) {
    if (drag?.pointer !== event.pointerId) return;
    const dx = drag.x - event.clientX;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(event.clientY - drag.y)) return;
      drag.active = true;
      clearTimeout(settleTimer);
      track.setAttribute('data-rooms-moving', '');
    }

    const left = leftOf(limitIndex(drag.index - 1));
    const right = leftOf(limitIndex(drag.index + 1));
    track.scrollLeft = Math.min(right, Math.max(left, drag.left + dx * 0.65));
  }

  function onPointerEnd(event) {
    if (drag?.pointer !== event.pointerId) return;
    const { x, index, active } = drag;
    drag = null;
    if (!active) return;
    const dx = x - event.clientX;
    const step = event.type === 'pointerup' && Math.abs(dx) >= 48 ? Math.sign(dx) : 0;
    glideTo(limitIndex(index + step));
  }

  const back = () => move(-1);
  const forward = () => move(1);
  function onKey(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  showPosition(nearest());
  controls.hidden = false;
  track.addEventListener('keydown', onKey);
  track.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('pointerdown', onPointerDown);
  track.addEventListener('pointermove', onPointerMove);
  track.addEventListener('pointerup', onPointerEnd);
  track.addEventListener('pointercancel', onPointerEnd);
  track.addEventListener('wheel', onManualInput, { passive: true });
  previous.addEventListener('click', back);
  next.addEventListener('click', forward);

  return () => {
    clearTimeout(settleTimer);
    stopMotion();
    controls.hidden = true;
    track.querySelector('[aria-current]')?.removeAttribute('aria-current');
    track.removeEventListener('keydown', onKey);
    track.removeEventListener('scroll', onScroll);
    track.removeEventListener('pointerdown', onPointerDown);
    track.removeEventListener('pointermove', onPointerMove);
    track.removeEventListener('pointerup', onPointerEnd);
    track.removeEventListener('pointercancel', onPointerEnd);
    track.removeEventListener('wheel', onManualInput);
    previous.removeEventListener('click', back);
    next.removeEventListener('click', forward);
  };
}

function jumpToReviews(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const section = document.getElementById('reviews');
  const stage = section.querySelector('.villa-reviews-stage');
  event.preventDefault();
  // Land after the last quote fades in, while the review layout is still pinned.
  const offset = getComputedStyle(stage).position === 'sticky'
    ? (section.offsetHeight - stage.offsetHeight) * 0.9 : 0;
  section.focus({ preventScroll: true });
  window.scrollTo({
    top: window.scrollY + section.getBoundingClientRect().top + offset,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

let bookingRatingRequest;
function ReviewRatings({ hero = false }) {
  const [booking, setBooking] = useState(null);
  useEffect(() => {
    bookingRatingRequest ??= fetch('/api/ratings')
      .then(response => response.ok ? response.json() : null)
      .then(data => data?.booking)
      .catch(() => null);
    bookingRatingRequest.then(setBooking);
  }, []);

  const score = Number.isFinite(booking?.score) ? booking.score.toFixed(1) : '9.0';
  const count = !hero && booking?.reviews > 0 ? ' (' + booking.reviews + ')' : '';
  // The villa's own Google listing is distinct from the Google Travel aggregate.
  const google = [jsx('strong', { children: '4.9/5' }), ' Google'];
  return jsxs(hero ? 'a' : 'p', {
    className: 'villa-review-ratings',
    href: hero ? '#reviews' : undefined,
    onClick: hero ? jumpToReviews : undefined,
    children: [
      jsxs('span', { children: [jsx('strong', { children: score + '/10' }), ' Booking.com' + count] }),
      hero ? jsxs('span', { children: google }) : jsxs('a', {
        href: 'https://share.google/EXLEKz3B1z63DXeIu', target: '_blank', rel: 'noopener', children: google,
      }),
    ],
  });
}

export function GuestReviews() {
  const heading = jsx('h2', { id: 'villa-reviews-title', className: 'villa-reviews-heading', children: 'What guests remember' });
  return jsx('section', {
    id: 'reviews',
    tabIndex: homePreview ? -1 : undefined,
    className: 'villa-guest-reviews',
    'aria-labelledby': 'villa-reviews-title',
    children: jsxs('div', {
      className: 'villa-reviews-stage',
      children: [
        jsx(VillaRosette, {}),
        homePreview ? jsxs('div', {
          className: 'villa-review-summary',
          children: [heading, jsx(ReviewRatings, {})],
        }) : heading,
        jsx('div', {
          className: 'villa-review-list',
          children: reviews.map(([quote, guest, platform]) => jsxs('figure', {
            children: [
              jsx('blockquote', { children: '“' + quote + '”' }),
              jsx('figcaption', { children: guest + ' · ' + platform }),
            ],
          }, guest)),
        }),
      ],
    }),
  });
}

export function FinalBooking() {
  return jsxs('section', {
    id: 'luxury',
    className: 'villa-final-booking',
    'aria-labelledby': 'villa-final-title',
    children: [
      jsx(VillaRosette, {}),
      jsx('p', { className: 'label', children: 'Plan your week on Garda' }),
      jsx('h2', { id: 'villa-final-title', className: 'giant spread', children: jsx(VillaName, {}) }),
      jsx('p', { className: 'villa-final-offer', children: 'Book now and save more than 10% every week' }),
      jsx('p', { className: 'villa-final-comparison', children: 'Compared with Booking.com or Airbnb.' }),
      jsxs('a', {
        className: 'villa-final-link',
        href: '/calendarw.html',
        children: ['Check availability', jsx('span', { 'aria-hidden': 'true', children: '→' })],
      }),
    ],
  });
}

export function VisitAndContact() {
  return jsxs('section', {
    className: 'villa-visit',
    id: 'visit',
    'aria-labelledby': 'villa-visit-title',
    children: [
      jsx('figure', {
        className: 'villa-visit-photo',
        children: responsivePhoto('olive-gate', 'Olive trees and cypresses by the villa entrance',
          '(min-width: 840px) 42vw, 90vw'),
      }),
      jsxs('div', {
        className: 'villa-visit-details',
        children: [
          jsxs('div', {
            children: [
              jsx('h2', { id: 'villa-visit-title', className: 'villa-guest-heading', children: 'Find us in Padenghe' }),
              jsx('address', { children: 'Via Don Sturzo 3, 25080 Padenghe sul Garda, Italy' }),
              jsx('a', {
                className: 'villa-text-link',
                href: 'https://www.google.com/maps/dir/?api=1&destination=Villa+Tullia+Lake+Garda',
                children: 'Get directions',
              }),
            ],
          }),
          jsxs('div', {
            id: 'contact',
            children: [
              jsx('h2', { className: 'villa-guest-heading', children: 'Questions about your stay?' }),
              jsx('p', { children: 'Ask us about the villa or planning your stay on Lake Garda.' }),
              jsxs('ul', {
                children: [
                  jsx('li', {
                    children: jsx('button', {
                      type: 'button', className: 'villa-text-link', 'data-villa-chat-open': '', children: 'Chat with Alex',
                    }),
                  }),
                  jsx('li', {
                    children: jsx('a', { className: 'villa-text-link', href: 'https://wa.me/393466733267', children: 'WhatsApp' }),
                  }),
                  jsx('li', {
                    children: jsx('a', { className: 'villa-text-link', href: 'mailto:info.villatullia@gmail.com', children: 'Email' }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

export function FooterLinks() {
  return jsxs('div', {
    className: 'villa-footer-links',
    children: [
      jsxs('nav', {
        'aria-label': 'Languages',
        children: [
          jsx('span', { lang: 'en', 'aria-current': 'true', children: 'English' }),
          jsx('a', { href: '/it/', hrefLang: 'it', lang: 'it', children: 'Italiano' }),
          jsx('a', { href: '/de/', hrefLang: 'de', lang: 'de', children: 'Deutsch' }),
          jsx('a', { href: '/nl/', hrefLang: 'nl', lang: 'nl', children: 'Nederlands' }),
        ],
      }),
      jsx('a', { href: '/privacy.html', children: 'Privacy' }),
    ],
  });
}

export function mountGuestGallery() {
  const opener = document.querySelector('.villa-gallery-open');
  const dialog = document.getElementById('villa-photo-gallery');
  if (!opener || !dialog) return;

  const media = dialog.querySelector('.villa-photo-media');
  const caption = dialog.querySelector('.villa-photo-caption');
  const count = dialog.querySelector('.villa-photo-count');
  const thumbnails = dialog.querySelector('.villa-photo-thumbnails');
  const photo = document.createElement('img');
  photo.decoding = 'async';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let photoTransition;
  const thumbnailButtons = [];

  function show(index) {
    selected = (index + galleryPhotos.length) % galleryPhotos.length;
    const position = selected;
    const [name, description] = galleryPhotos[selected];
    photo.alt = description;
    photo.src = photoPath(name + '-480');
    photoTransition?.cancel();
    if (!reducedMotion.matches) {
      photoTransition = photo.animate([
        { opacity: 0.65, transform: 'scale(0.985)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 230, easing: 'ease-out' });
    }
    const fullSize = new Image();
    fullSize.src = photoPath(name);
    fullSize.decode().then(() => {
      if (selected === position && dialog.open) photo.src = fullSize.src;
    }, () => {
      // The thumbnail remains visible if the full-size file cannot be decoded.
    });
    caption.textContent = description;
    count.textContent = (selected + 1) + ' / ' + galleryPhotos.length;
    thumbnailButtons.forEach((button, position) => {
      button.setAttribute('aria-pressed', String(position === selected));
    });
    const active = thumbnailButtons[selected];
    thumbnails.scrollLeft = active.offsetLeft - (thumbnails.clientWidth - active.offsetWidth) / 2;
  }

  function open() {
    if (!thumbnailButtons.length) {
      media.append(photo);
      galleryPhotos.forEach(([name, description], index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.galleryIndex = index;
        button.setAttribute('aria-label', description);
        const thumbnail = document.createElement('img');
        [thumbnail.width, thumbnail.height] = photoDimensions[name] ?? [1200, 800];
        thumbnail.alt = '';
        thumbnail.loading = 'lazy';
        thumbnail.decoding = 'async';
        thumbnail.src = photoPath(name + '-480');
        button.append(thumbnail);
        thumbnails.append(button);
        thumbnailButtons.push(button);
      });
    }
    dialog.showModal();
    show(selected);
    dialog.querySelector('.villa-photo-close').focus();
  }

  function onClick(event) {
    if (event.target === dialog) {
      dialog.close();
      return;
    }
    const button = event.target.closest('[data-gallery-step], [data-gallery-index]');
    if (!button) return;
    show(button.hasAttribute('data-gallery-step')
      ? selected + Number(button.dataset.galleryStep)
      : Number(button.dataset.galleryIndex));
  }

  function onKeydown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(selected + (event.key === 'ArrowLeft' ? -1 : 1));
  }

  function returnFocus() {
    opener.focus({ preventScroll: true });
  }

  opener.addEventListener('click', open);
  dialog.addEventListener('click', onClick);
  dialog.addEventListener('keydown', onKeydown);
  dialog.addEventListener('close', returnFocus);
  return () => {
    opener.removeEventListener('click', open);
    dialog.removeEventListener('click', onClick);
    dialog.removeEventListener('keydown', onKeydown);
    dialog.removeEventListener('close', returnFocus);
  };
}
