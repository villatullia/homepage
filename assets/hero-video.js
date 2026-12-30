export function mountHeroVideo() {
  const video = document.getElementById('villa-hero-video');
  const toggle = document.querySelector('.hero-video-toggle');
  if (!video || !toggle) return;

  const hero = video.parentElement;
  const main = hero.closest('main');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
  let visible = false;
  let pausedByVisitor = false;
  let autoplayBlocked = false;
  let failed = false;

  const canShowVideo = () => visible && !document.hidden &&
    !reducedMotion.matches && !main.querySelector('.cover') && !failed;

  function updateToggle() {
    toggle.hidden = !canShowVideo() ||
      (!video.hasAttribute('data-active') && !autoplayBlocked);
    toggle.toggleAttribute('data-paused', video.paused);
    toggle.setAttribute('aria-label', video.paused ? 'Play hero video' : 'Pause hero video');
  }

  function updatePlayback() {
    if (!canShowVideo() || pausedByVisitor) {
      video.pause();
    } else {
      if (!video.hasAttribute('src')) {
        video.src = portrait.matches ? video.dataset.portraitSrc : video.dataset.src;
      }
      if (video.paused && !autoplayBlocked) {
        video.play().catch(error => {
          if (error.name === 'AbortError') return;
          autoplayBlocked = true;
          updateToggle();
        });
      }
    }
    updateToggle();
  }

  function onPlaying() {
    autoplayBlocked = false;
    video.setAttribute('data-active', '');
    updateToggle();
  }

  function onError() {
    failed = true;
    video.removeAttribute('data-active');
    updateToggle();
  }

  function onToggle() {
    pausedByVisitor = !video.paused;
    autoplayBlocked = false;
    updatePlayback();
  }

  video.muted = true;
  video.addEventListener('playing', onPlaying);
  video.addEventListener('pause', updateToggle);
  video.addEventListener('error', onError);
  toggle.addEventListener('click', onToggle);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.15;
    updatePlayback();
  }, { threshold: 0.15 });
  viewport.observe(hero);

  const cover = new MutationObserver(updatePlayback);
  cover.observe(main, { childList: true });

  return () => {
    viewport.disconnect();
    cover.disconnect();
    video.removeEventListener('playing', onPlaying);
    video.removeEventListener('pause', updateToggle);
    video.removeEventListener('error', onError);
    toggle.removeEventListener('click', onToggle);
    document.removeEventListener('visibilitychange', updatePlayback);
    reducedMotion.removeEventListener('change', updatePlayback);
    video.pause();
  };
}
