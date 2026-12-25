(() => {
  const stage = document.querySelector('.card-stage, .ab-intro-gallery');
  if (!stage || !window.PortfolioViewer) return;
  const ribbon = stage.classList.contains('ab-intro-gallery');
  const selector = ribbon ? '.screen-original' : '.card-back';
  const originals = [...stage.querySelectorAll(ribbon
    ? '.ab-ribbon-group:first-child .screen-original'
    : '.scroll-card:not([data-copy]) .card-back')];
  const key = card => ribbon ? card.querySelector('img').src : card.dataset.image;
  const title = card => ribbon ? card.querySelector('img').alt : card.dataset.title;
  let index = 0, active, marker, ratio = 1;
  const shell = PortfolioViewer.create({
    className:'concept-viewer', stageClass:'viewer-stage',
    previous:() => show(index-1), next:() => show(index+1),
    closed:() => { restore(); delete shell.dialog.dataset.viewing; }
  });
  const dialog = shell.dialog, viewport = shell.stage;

  function transfer(parent, node, before = null) {
    if (parent.moveBefore) parent.moveBefore(node, before);
    else parent.insertBefore(node, before);
  }
  function restore() {
    if (!active) return;
    if (ribbon) active.remove();
    else {
      transfer(marker.parentNode, active, marker);
      marker.remove();
    }
    active = null;
  }
  function fit() {
    if (!active) return;
    const widget = ['charge', 'prices'].includes(active.dataset.motion);
    const height = Math.min(viewport.clientHeight, viewport.clientWidth / ratio, widget ? 360 / ratio : Infinity);
    active.style.setProperty('--viewer-width', height * ratio + 'px');
    active.style.setProperty('--viewer-height', height + 'px');
  }
  new ResizeObserver(fit).observe(viewport);
  function show(i, selected) {
    restore();
    index = (i + originals.length) % originals.length;
    const card = selected || originals[index];
    if (ribbon) {
      // Keep the track width constant while displaying the same layered artwork.
      active = card.cloneNode(true);
      active.querySelector('.concept-open')?.remove();
      const image = active.querySelector('img');
      ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
      viewport.append(active);
    } else {
      active = card;
      const frame = active.closest('.scroll-card');
      ratio = Number(frame.dataset.conceptWidth) / Number(frame.dataset.conceptHeight);
      marker = document.createComment('concept in viewer');
      active.before(marker);
      transfer(viewport, active);
    }
    shell.setInfo({title:title(card), index:ribbon ? 0 : index, count:ribbon ? 1 : originals.length});
    fit();
  }
  for (const card of stage.querySelectorAll(selector)) {
    const open = document.createElement('button');
    open.className = 'concept-open';
    open.type = 'button';
    open.setAttribute('aria-label','Открыть «'+title(card)+'»');
    open.setAttribute('aria-haspopup','dialog');
    if (card.closest('[data-copy], [aria-hidden=true]')) open.tabIndex = -1;
    card.prepend(open);
    open.addEventListener('click', () => {
      dialog.dataset.viewing = "";
      shell.show(open);
      show(originals.findIndex(item => key(item) === key(card)), card);
    });
  }
})();
