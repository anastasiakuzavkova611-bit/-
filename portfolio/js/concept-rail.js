(() => {
  const rail = document.querySelector('.concept-rail');
  if (!rail) return;
  const original = rail.querySelector('[data-concept-original]');
  if (!original) return;
  // Build repeats before the artwork helpers run, so every visible copy retains
  // the existing live artwork. Only the middle group participates in tab order.
  for (const before of [true, false]) {
    const copy = original.cloneNode(true);
    copy.removeAttribute('data-concept-original');
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('.scroll-card').forEach(card => card.dataset.copy = '');
    if (before) original.before(copy);
    else original.after(copy);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cycle = 0, visible = false, hovered = false, drag = null;
  let frame = 0, lastTime = 0, pauseUntil = 0, ignoreClickUntil = 0, drift = 0;
  const gutter = () => Math.max(24, (rail.clientWidth - 1120) / 2);
  function measure() {
    const relative = cycle ? (rail.scrollLeft - cycle) / cycle : 0;
    cycle = original.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap);
    rail.scrollLeft = cycle + (relative || -gutter() / cycle) * cycle;
  }
  function normalize() {
    if (!cycle || drag || (rail.contains(document.activeElement) && document.activeElement !== rail)) return;
    if (rail.scrollLeft < cycle * .5) rail.scrollLeft += cycle;
    else if (rail.scrollLeft > cycle * 1.5) rail.scrollLeft -= cycle;
  }
  function tick(time) {
    const delta = lastTime ? Math.min(time - lastTime, 50) : 0;
    lastTime = time;
    if (!hovered && !drag && !rail.contains(document.activeElement) &&
        !document.querySelector('dialog[open]') && time > pauseUntil) {
      // Retain fractional movement: scrollLeft can round to device pixels.
      drift += delta * .025;
      const before = rail.scrollLeft;
      rail.scrollLeft += drift;
      drift -= rail.scrollLeft - before;
      normalize();
    } else drift = 0;
    frame = requestAnimationFrame(tick);
  }
  function updatePlayback() {
    const play = visible && !document.hidden && !reduced.matches;
    if (play && !frame) { lastTime = 0; frame = requestAnimationFrame(tick); }
    else if (!play && frame) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
  }
  measure();
  new ResizeObserver(measure).observe(rail);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }, { threshold:.05 }).observe(rail);
  reduced.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  rail.addEventListener('pointerenter', () => hovered = true);
  rail.addEventListener('pointerleave', () => hovered = false);
  rail.addEventListener('wheel', () => pauseUntil = performance.now() + 2000, { passive:true });
  rail.addEventListener('scroll', normalize, { passive:true });
  rail.addEventListener('keydown', event => {
    if (event.target.closest('.art-controls') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    pauseUntil = performance.now() + 3000;
    rail.scrollBy({ left:(event.key === 'ArrowLeft' ? -1 : 1) * 416, behavior:reduced.matches ? 'instant' : 'smooth' });
  });
  rail.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('.art-controls')) return;
    drag = { id:event.pointerId, x:event.clientX, scroll:rail.scrollLeft, moved:false };
  });
  rail.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      rail.setPointerCapture(event.pointerId);
      rail.classList.add('is-dragging');
    }
    event.preventDefault();
    rail.scrollLeft = drag.scroll - distance;
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.moved) {
      ignoreClickUntil = performance.now() + 200;
      pauseUntil = performance.now() + 2000;
    }
    if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    rail.classList.remove('is-dragging');
    drag = null;
    normalize();
  }
  rail.addEventListener('pointerup', endDrag);
  rail.addEventListener('pointercancel', endDrag);
  rail.addEventListener('click', event => {
    if (performance.now() < ignoreClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  rail.addEventListener('click', event => {
    if (event.target.closest('button')) return;
    event.target.closest('.concept-tile')?.querySelector('.concept-open')?.click();
  });
})();
