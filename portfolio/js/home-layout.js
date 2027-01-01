(() => {
  const aliases = { '#deck-cases':'cases', '#work':'cases', '#deck-concepts':'concepts', '#visuals':'concepts' };
  function restoreSection() {
    const id = aliases[location.hash] || location.hash.slice(1);
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior:'instant' });
    else if (!location.hash) window.scrollTo({ top:0, behavior:'instant' });
  }
  restoreSection();
  window.addEventListener('pageshow', restoreSection, { once:true });
})();
