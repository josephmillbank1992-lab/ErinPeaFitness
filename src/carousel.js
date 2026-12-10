export function setupCarousel(section, interval) {
  const track = section.querySelector('.photo-track,.results-track');
  const previous = section.querySelector('[data-direction="-1"]');
  const next = section.querySelector('[data-direction="1"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'carousel-playback';
  section.querySelector('.carousel-controls').prepend(pause);

  let timer;
  let inView = false;
  let hovered = false;
  let userPaused = false;

  const move = direction => {
    const cards = [...track.children];
    const position = track.scrollLeft;
    const max = track.scrollWidth - track.clientWidth;
    const positions = cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    const target = direction > 0
      ? (position >= max - 5 ? 0 : Math.min(max, positions.find(left => left > position + 5) ?? max))
      : Math.max(0, positions.findLast(left => left < position - 5) ?? 0);
    track.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };

  const update = () => {
    previous.disabled = track.scrollLeft < 5;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
  };

  const schedule = () => {
    clearTimeout(timer);
    pause.disabled = reducedMotion.matches;
    pause.textContent = reducedMotion.matches ? 'Motion off' : userPaused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', reducedMotion.matches
      ? 'Automatic movement off: reduced motion preference'
      : `${userPaused ? 'Play' : 'Pause'} ${track.classList.contains('photo-track') ? 'photo' : 'client results'} carousel`);
    if (!inView || hovered || userPaused || document.hidden || reducedMotion.matches || document.querySelector('dialog[open]')) return;
    timer = setTimeout(() => { move(1); schedule(); }, interval);
  };

  pause.addEventListener('click', () => { userPaused = !userPaused; schedule(); });
  section.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => {
    userPaused = true;
    move(Number(button.dataset.direction));
    schedule();
  }));
  section.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  section.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  section.addEventListener('focusin', event => {
    if (event.target !== pause) { userPaused = true; schedule(); }
  });
  track.addEventListener('pointerdown', () => { userPaused = true; schedule(); });
  track.addEventListener('wheel', () => { userPaused = true; schedule(); }, { passive: true });
  track.addEventListener('scroll', update, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  window.addEventListener('resize', () => { update(); schedule(); });
  // Pause behind full-size photos and privacy dialogs; resume after they close.
  new MutationObserver(schedule).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    schedule();
  }, { threshold: 0.25 }).observe(track);
  requestAnimationFrame(() => { update(); schedule(); });
}
