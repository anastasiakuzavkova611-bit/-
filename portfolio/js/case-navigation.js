(() => {
  const rail = document.querySelector('.case-rail');
  const main = document.querySelector('main.case-reader');
  if (!rail || !main) return;

  const nav = rail.querySelector('.case-index');
  const cover = main.querySelector(':scope > .case-hero-still, :scope > .ab-intro-gallery');
  const surface = main.closest('.portfolio-surface');
  const progress = rail.querySelector('.case-progress');
  const compact = matchMedia('(max-width: 1359px)');
  const entries = [];
  const list = document.createElement('ol');
  nav.append(list);

  for (const heading of main.querySelectorAll(':scope > .case-chapter[id] > h2')) {
    const target = heading.parentElement;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + target.id;
    const label = document.createElement('span');
    label.className = 'case-index-label';
    label.textContent = heading.textContent.trim();
    link.append(label);
    item.append(link);
    list.append(item);
    entries.push({ target, link, item });
  }
  if (!entries.length) return;

  let current;
  function activate(entry) {
    if (entry === current) return;
    current?.link.removeAttribute('aria-current');
    current = entry;
    entry.link.setAttribute('aria-current', 'location');
    if (compact.matches) {
      const { left, right } = entry.link.getBoundingClientRect();
      const box = nav.getBoundingClientRect();
      if (left < box.left || right > box.right) {
        nav.scrollLeft += (left + right - box.left - box.right) / 2;
      }
    }
  }

  let frame;
  function update() {
    frame = 0;
    const height = window.innerHeight;
    const visible = surface ? Math.min(height, Math.max(0, surface.getBoundingClientRect().bottom)) : height;
    const positions = entries.map(({target}) => target.getBoundingClientRect().top);
    const coverVisible = cover && cover.getBoundingClientRect().bottom > 0;
    if (!compact.matches) nav.style.setProperty('--reading-area', visible + 'px');
    const distance = document.documentElement.scrollHeight - height;
    const fraction = Math.min(1, Math.max(0, window.scrollY / Math.max(distance, 1)));
    progress.style.setProperty('--read', fraction);
    const y = Math.max(0, window.scrollY);
    rail.classList.toggle('is-intro', Boolean(coverVisible));

    let active = entries[0];
    const marker = compact.matches ? 108 : visible * .25;
    for (const [i,entry] of entries.entries()) {
      const top = positions[i];
      const end = positions[i+1] ?? distance - y + marker;
      const read = fraction >= .999 ? 1 : Math.max(0, Math.min(1, (marker - top) / Math.max(1,end - top)));
      entry.link.style.setProperty('--read', read);
      if (top <= marker || fraction >= .999) active = entry;
    }
    activate(active);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  let settle;
  window.addEventListener('scroll', () => {
    if (!compact.matches) {
      nav.classList.add('is-scrolling');
      clearTimeout(settle);
      settle = setTimeout(() => nav.classList.remove('is-scrolling'), 180);
    }
    schedule();
  }, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  new ResizeObserver(() => {
    // Include the gap before the next heading, just as the progress calculation does.
    const offsets = entries.map(({target}) => target.getBoundingClientRect().top);
    for (const [i,{target,item}] of entries.entries()) {
      const size = i + 1 < entries.length ? offsets[i+1] - offsets[i] : target.offsetHeight;
      item.style.setProperty('--size', Math.max(1, size));
    }
    schedule();
  }).observe(main);
  update();
})();
