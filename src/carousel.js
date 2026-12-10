export function setupCarousel(section, speed) {
  const track = section.querySelector('.photo-track,.results-track');
  const previous = section.querySelector('[data-direction="-1"]');
  const next = section.querySelector('[data-direction="1"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const originals = [...track.children];
  // An identical visual set allows a wrap of exactly one set's width.
  const copies = originals.map(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.carouselCopy = '';
    copy.querySelectorAll('a,button,[tabindex]').forEach(element => element.tabIndex = -1);
    track.append(copy);
    return copy;
  });
  track.classList.add('is-continuous');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'carousel-playback';
  section.querySelector('.carousel-controls').prepend(pause);

  let frame;
  let lastTime;
  let position = 0;
  let loopWidth = 0;
  let inView = false;
  let hovered = false;
  let userPaused = false;
  const measure = () => { loopWidth = copies[0].offsetLeft - originals[0].offsetLeft; };

  const animate = time => {
    if (lastTime !== undefined && loopWidth > 0) {
      position = (position + speed * Math.min(time - lastTime, 50) / 1000) % loopWidth;
      track.scrollLeft = position;
    }
    lastTime = time;
    frame = requestAnimationFrame(animate);
  };

  const schedule = () => {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    position = track.scrollLeft;
    pause.disabled = reducedMotion.matches;
    pause.textContent = reducedMotion.matches ? 'Motion off' : userPaused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', reducedMotion.matches
      ? 'Automatic movement off: reduced motion preference'
      : `${userPaused ? 'Play' : 'Pause'} ${track.classList.contains('photo-track') ? 'photo' : 'client results'} carousel`);
    if (!inView || hovered || userPaused || document.hidden || reducedMotion.matches || document.querySelector('dialog[open]')) return;
    frame = requestAnimationFrame(animate);
  };

  const move = direction => {
    measure();
    const step = originals[1].offsetLeft - originals[0].offsetLeft;
    let current = track.scrollLeft % loopWidth;
    if (direction < 0 && current < 5) current = loopWidth;
    track.scrollTo({ left: current, behavior: 'instant' });
    const target = direction > 0
      ? Math.min(loopWidth, (Math.floor((current + 5) / step) + 1) * step)
      : Math.max(0, (Math.ceil((current - 5) / step) - 1) * step);
    track.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };

  previous.disabled = false;
  next.disabled = false;
  pause.addEventListener('click', () => { userPaused = !userPaused; schedule(); });
  section.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => {
    userPaused = true;
    schedule();
    move(Number(button.dataset.direction));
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
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  new ResizeObserver(() => { measure(); schedule(); }).observe(track);
  new MutationObserver(schedule).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); }, { threshold: 0.25 }).observe(track);
  requestAnimationFrame(() => { measure(); schedule(); });
}
