import { createHomepageScenes } from '/homepage-scenes.js?v=1';

(() => {
  const header = document.querySelector('.site-nav');
  const hero = document.querySelector('.hero');
  const welcome = document.getElementById('welcomeScreen');
  const flight = welcome.querySelector('.arrival-flight');
  const skipFlight = flight.querySelector('.arrival-skip');
  const terrace = document.querySelector('.terrace-reveal');
  const stage = terrace.querySelector('.terrace-stage');
  const photo = stage.querySelector('.terrace-image');
  const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const duration = 1000;
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const easing = 'cubic-bezier(.36,.03,.19,1)';
  let terraceAnimations = [];
  let previousTerraceProgress;
  let frame = null;
  let globeReady;
  const story = createHomepageScenes(requestDraw);

  function bindReveal() {
    terrace.classList.add('is-animated');
    terraceAnimations = [
      [photo, [
        { clipPath: 'inset(49.9% 49.9%)', easing },
        { clipPath: 'inset(45% 21%)', easing, offset: .33 },
        { clipPath: 'inset(13% 7%)', easing, offset: .61 },
        { clipPath: 'inset(0%)' },
      ], .08, .73],
      [photo.querySelector('img'), [
        { transform: 'translateY(3%) scale(1.31)' },
        { transform: 'scale(1.02)' },
      ], .06, 1],
      [stage.querySelector('.terrace-title span'), [
        { transform: 'translateY(0)', opacity: 1, easing },
        { transform: 'translateY(-42vh)', opacity: 0 },
      ], .09, .65],
      [stage.querySelector('.terrace-title em'), [
        { transform: 'translateY(0)', opacity: 1, easing },
        { transform: 'translateY(42vh)', opacity: 0 },
      ], .09, .65],
      [stage.querySelector('.terrace-caption'), [
        { transform: 'translateY(34px)', opacity: 0, easing },
        { transform: 'translateY(0)', opacity: 1 },
      ], .54, .83],
    ].map(([element, keyframes, start, end]) => {
      const animation = element.animate(keyframes, { duration, fill: 'both' });
      animation.pause();
      animation.currentTime = 0;
      return { animation, start, end };
    });
  }

  function draw() {
    frame = null;
    if (!story.enabled) {
      header.classList.toggle('is-solid', hero.getBoundingClientRect().bottom <= header.offsetHeight + 20);
      return;
    }

    const progress = story.draw();
    header.classList.toggle('is-solid', !document.documentElement.classList.contains('story-over-hero'));
    if (progress === null || progress === previousTerraceProgress) return;
    previousTerraceProgress = progress;
    terraceAnimations.forEach(({ animation, start, end }) => {
      animation.currentTime = duration * clamp((progress - start) / (end - start));
    });
  }

  function requestDraw() {
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function prepareWords(element) {
    if (element.querySelector('.word')) return;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    nodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      node.data.split(/(\s+)/).filter(Boolean).forEach((part) => {
        if (!part.trim()) {
          fragment.append(part);
          return;
        }
        const word = document.createElement('span');
        word.className = 'word';
        word.style.setProperty('--word-index', index++);
        word.textContent = part;
        fragment.append(word);
      });
      node.replaceWith(fragment);
    });
  }

  function startHero() {
    hero.classList.add('is-entering');
    hero.querySelectorAll('[data-words]').forEach((element) => element.classList.add('words-visible'));
  }

  function finishWelcome() {
    if (!welcome.open) return;
    startHero();
    welcome.close();
    globeReady?.then((globe) => globe?.dispose());
    document.getElementById('home-title').focus({ preventScroll: true });
  }

  function warmGlobe() {
    globeReady ??= import('/homepage-globe.js?v=1')
      .then(({ prepareGlobe }) => prepareGlobe(flight.querySelector('canvas')))
      .catch(() => null);
    return globeReady;
  }

  function unveilLanding() {
    if (!welcome.open) return;
    startHero();
    welcome.classList.add('is-unveiling');
    flight.classList.add('is-fading');
    const fade = flight.getAnimations?.().find((animation) => animation.animationName === 'arrival-out');
    if (fade) fade.finished.then(finishWelcome, finishWelcome);
    else finishWelcome();
  }

  async function leaveWelcome(event) {
    event.preventDefault();
    if (event.type === 'cancel' || !preference.matches) return finishWelcome();
    if (welcome.classList.contains('is-leaving')) return;
    welcome.classList.add('is-leaving');

    let timeout;
    const deadline = new Promise((resolve) => { timeout = setTimeout(resolve, 850); });
    const globe = await Promise.race([warmGlobe(), deadline]);
    clearTimeout(timeout);
    if (!welcome.open) return;
    if (!globe || !preference.matches) return finishWelcome();

    flight.hidden = false;
    skipFlight.focus({ preventScroll: true });
    globe.play(() => flight.classList.add('is-arriving'), unveilLanding);
  }

  function updatePreference() {
    if (preference.matches && typeof stage.animate === 'function') {
      document.querySelectorAll('[data-words]').forEach(prepareWords);
      bindReveal();
      story.enable();
    } else {
      if (welcome.classList.contains('is-leaving')) finishWelcome();
      story.disable();
      terraceAnimations.forEach(({ animation }) => animation.cancel());
      terraceAnimations = [];
      terrace.classList.remove('is-animated');
      previousTerraceProgress = undefined;
    }
    requestDraw();
  }

  document.querySelectorAll('.button-label').forEach((label) => {
    const text = label.textContent;
    const roll = document.createElement('span');
    const copy = document.createElement('span');
    roll.className = 'button-roll';
    copy.textContent = text;
    copy.setAttribute('aria-hidden', 'true');
    roll.append(text, copy);
    label.replaceChildren(roll);
  });
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', () => { story.resize(); requestDraw(); });
  preference.addEventListener('change', updatePreference);
  updatePreference();
  if (welcome.open) {
    welcome.addEventListener('submit', leaveWelcome);
    welcome.addEventListener('cancel', leaveWelcome);
    skipFlight.addEventListener('click', finishWelcome);
    if (preference.matches) warmGlobe();
  } else {
    startHero();
  }
})();
