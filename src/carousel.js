export function setupCarousel(section, speed) {
  const track = section.querySelector('.photo-track,.results-track');
  const controls = section.querySelector('.carousel-controls');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const originals = [...track.children];
  const rail = document.createElement('div');
  rail.className = 'carousel-rail';
  originals.forEach(card => rail.append(card));
  const copies = originals.map(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.carouselCopy = '';
    copy.querySelectorAll('a,button,[tabindex]').forEach(element => element.tabIndex = -1);
    rail.append(copy);
    return copy;
  });
  track.append(rail);
  track.classList.add('is-continuous');
  const playback = document.createElement('button');
  playback.type = 'button';
  playback.className = 'carousel-playback';
  controls.prepend(playback);
  controls.querySelectorAll('[data-direction]').forEach(button => {
    button.textContent = Number(button.dataset.direction) < 0 ? '←' : '→';
  });
  let frame;
  let lastTime;
  let position = 0;
  let loopWidth = 0;
  let inView = false;
  let running = false;
  let userPaused = reducedMotion.matches;
  const name = track.classList.contains('photo-track') ? 'photo' : 'client results';
  // Fractional transforms avoid pixel rounding in per-frame scrollLeft writes.
  // Pausing converts to native scrolling for swipes, wheel and keyboard.
  const stop = () => {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    if (!running) return;
    rail.style.transform = '';
    track.scrollTo({ left: position, behavior: 'instant' });
    running = false;
  };
  const animate = time => {
    if (lastTime !== undefined) position = (position + speed * Math.min(time - lastTime, 64) / 1000) % loopWidth;
    lastTime = time;
    rail.style.transform = `translate3d(${-position}px,0,0)`;
    frame = requestAnimationFrame(animate);
  };
  const schedule = () => {
    const canRun = inView && !userPaused && !document.hidden && !document.querySelector('dialog[open]') && loopWidth > 0;
    playback.textContent = userPaused ? 'Resume' : 'Pause';
    playback.setAttribute('aria-label', `${userPaused ? 'Resume' : 'Pause'} ${name} carousel`);
    playback.setAttribute('aria-pressed', String(userPaused));
    track.dataset.playback = canRun ? 'running' : userPaused ? 'paused' : 'suspended';
    if (!canRun) { stop(); return; }
    if (running) return;
    position = track.scrollLeft % loopWidth;
    track.scrollTo({ left: 0, behavior: 'instant' });
    rail.style.transform = `translate3d(${-position}px,0,0)`;
    running = true;
    lastTime = undefined;
    frame = requestAnimationFrame(animate);
  };
  const pause = () => { userPaused = true; schedule(); };
  playback.addEventListener('click', () => { userPaused = !userPaused; schedule(); });
  controls.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => {
    pause();
    if (!loopWidth) return;
    const direction = Number(button.dataset.direction);
    let current = track.scrollLeft % loopWidth;
    if (direction < 0 && current < 3) current = loopWidth;
    track.scrollTo({ left: current, behavior: 'instant' });
    const offsets = [...originals, ...copies].map(card => card.offsetLeft - originals[0].offsetLeft);
    const target = direction > 0 ? offsets.find(offset => offset > current + 3) : offsets.filter(offset => offset < current - 3).at(-1);
    track.scrollTo({ left: target ?? 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }));
  // Controls hover must never override an explicit Resume click.
  track.addEventListener('focusin', pause);
  track.addEventListener('wheel', event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) pause(); }, { passive: true });
  let drag;
  let dragged = false;
  track.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pause();
    dragged = false;
    if (event.pointerType === 'mouse') drag = { x: event.clientX, left: track.scrollLeft, id: event.pointerId };
  });
  track.addEventListener('pointermove', event => {
    if (!drag) return;
    const distance = event.clientX - drag.x;
    if (!dragged && Math.abs(distance) < 6) return;
    dragged = true;
    track.setPointerCapture(drag.id);
    track.classList.add('is-dragging');
    track.scrollLeft = drag.left - distance;
    event.preventDefault();
  });
  const endDrag = () => { drag = undefined; track.classList.remove('is-dragging'); };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);
  track.addEventListener('click', event => { if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; } }, true);
  track.addEventListener('dragstart', event => event.preventDefault());
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => { userPaused = reducedMotion.matches; schedule(); });
  new ResizeObserver(() => {
    stop();
    loopWidth = copies[0].offsetLeft - originals[0].offsetLeft;
    schedule();
  }).observe(track);
  new MutationObserver(schedule).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); }, { threshold: 0.08 }).observe(track);
  schedule();
}
