(() => {
  const nav = document.querySelector('.home-navigation');
  if (!nav) return;
  const links = [...nav.querySelectorAll('[data-section]')];
  const sections = links.map(link => document.getElementById(link.dataset.section)).filter(Boolean);
  let scheduled = false;
  function sync() {
    scheduled = false;
    let active = 'cases';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 160) active = section.id;
    }
    // A short final section can reach the bottom before its heading reaches
    // the activation line. It should still highlight the final navigation item.
    if (sections.length && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      active = sections[sections.length - 1].id;
    }
    for (const link of links) {
      if (link.dataset.section === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(sync); }
  }
  window.addEventListener('scroll', schedule, { passive:true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', sync);
  window.addEventListener('hashchange', schedule);
  sync();
})();
