// Only the shadow follows the pointer. Leave dragging text to the browser.
const dynamicShadow = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
for (const note of document.querySelectorAll('.home-notes > li')) {
  note.addEventListener('pointermove', event => {
    if (!dynamicShadow.matches || event.buttons || event.pointerType === 'touch') return;
    const bounds = note.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    note.style.setProperty('--shadow-x', (0.5 - x) * 14 + 'px');
    note.style.setProperty('--shadow-y', 15 - y * 10 + 'px');
  });
  note.addEventListener('pointerleave', () => {
    note.style.removeProperty('--shadow-x');
    note.style.removeProperty('--shadow-y');
  });
}
