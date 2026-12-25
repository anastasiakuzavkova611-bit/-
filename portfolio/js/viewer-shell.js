(() => {
  const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  window.PortfolioViewer = {
    create({className = '', stageClass = '', previous, next, closed}) {
      const dialog = document.createElement('dialog');
      dialog.className = 'portfolio-viewer ' + className;
      dialog.dataset.portfolioViewer = '';
      dialog.setAttribute('aria-label', 'Просмотр изображения');
      dialog.innerHTML = '<button type="button" class="viewer-close" aria-label="Закрыть просмотр"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="portfolio-viewer-stage ' + stageClass + '"></div><nav class="viewer-controls" aria-label="Переключение изображений"><button type="button" class="viewer-prev" aria-label="Предыдущее изображение">' + arrow + '</button><span class="viewer-counter" aria-live="polite" aria-atomic="true"></span><button type="button" class="viewer-next" aria-label="Следующее изображение">' + arrow + '</button></nav>';
      document.body.append(dialog);
      const stage = dialog.querySelector('.portfolio-viewer-stage'), counter = dialog.querySelector('.viewer-counter');
      const prevButton = dialog.querySelector('.viewer-prev'), nextButton = dialog.querySelector('.viewer-next');
      let opener;
      prevButton.addEventListener('click', () => previous?.());
      nextButton.addEventListener('click', () => next?.());
      dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', e => { if (e.target === dialog || e.target === stage) dialog.close(); });
      dialog.addEventListener('keydown', e => {
        if (e.target.closest('input,textarea,video,[contenteditable="true"]')) return;
        if (e.key === 'ArrowLeft' && !prevButton.disabled) { e.preventDefault(); previous?.(); }
        if (e.key === 'ArrowRight' && !nextButton.disabled) { e.preventDefault(); next?.(); }
      });
      dialog.addEventListener('close', () => {
        closed?.();
        if (!document.querySelector('.portfolio-viewer[open]')) document.documentElement.classList.remove('media-viewer-open');
        opener?.focus({preventScroll:true});
      });
      return {
        dialog, stage,
        setInfo({title, index = 0, count = 1}) {
          dialog.setAttribute('aria-label', title || 'Просмотр изображения');
          counter.textContent = (index + 1) + ' / ' + count; prevButton.disabled = count < 2; nextButton.disabled = count < 2;
        },
        show(trigger) {
          opener = trigger;
          document.querySelectorAll('.portfolio-viewer[open]').forEach(other => { if (other !== dialog) other.close(); });
          document.documentElement.classList.add('media-viewer-open');
          if (!dialog.open) dialog.showModal();
        }
      };
    }
  };

  // Personal photographs retain their original base and cutout layers.
  const photos = [...document.querySelectorAll('.about-photo')];
  if (!photos.length) return;
  let index = 0;
  const shell = PortfolioViewer.create({className:'photo-viewer', stageClass:'photo-stage', previous:() => show(index - 1), next:() => show(index + 1), closed:() => shell.stage.replaceChildren()});
  function fit() {
    const frame = shell.stage.firstElementChild; if (!frame) return;
    const ratio = Number(frame.dataset.ratio), height = Math.min(shell.stage.clientHeight, shell.stage.clientWidth / ratio);
    frame.style.width = height * ratio + 'px'; frame.style.height = height + 'px';
  }
  new ResizeObserver(fit).observe(shell.stage);
  function show(value) {
    index = (value + items.length) % items.length;
    const images = [...items[index].querySelectorAll('img')], first = images[0], frame = document.createElement('div');
    frame.className = 'portfolio-photo-frame' + (items[index].classList.contains('about-photo-flowers') ? ' flowers-photo-frame' : ''); frame.dataset.ratio = (first.naturalWidth || first.width) / (first.naturalHeight || first.height);
    for (const original of images) {
      const image = document.createElement('img'); image.src = original.currentSrc || original.src; image.alt = original.alt;
      if (original.getAttribute('aria-hidden') === 'true') image.setAttribute('aria-hidden','true');
      frame.append(image);
    }
    shell.stage.replaceChildren(frame); shell.setInfo({title:first.alt,index,count:items.length}); fit();
  }
  const items = photos.map((source, position) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = source.className;
    button.setAttribute('aria-label','Открыть фотографию: ' + source.querySelector('img').alt); button.setAttribute('aria-haspopup','dialog');
    button.append(...source.childNodes);
    source.replaceWith(button);
    button.addEventListener('click', () => { shell.show(button); show(position); });
    return button;
  });
})();
