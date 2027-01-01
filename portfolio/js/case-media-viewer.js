(() => {
  const main = document.querySelector('.install-case');
  if (!main || !window.PortfolioViewer) return;
  let entries = [], index = 0, openerVideo;
  const shell = PortfolioViewer.create({
    className:'case-media-viewer', stageClass:'media-stage',
    previous:() => show(index - 1), next:() => show(index + 1),
    closed:() => {
      clearStage();
      if (openerVideo && !openerVideo.closest('[hidden]') && !matchMedia('(prefers-reduced-motion: reduce)').matches) openerVideo.play().catch(() => {});
      openerVideo = null;
    }
  });
  const stage = shell.stage;
  const clean = node => node?.textContent.trim().replace(/[\t ]+/g,' ') || '';
  function captionFor(link, image, flow) {
    const figure = link.closest('figure');
    const caption = figure?.querySelector('.carousel-board-title, figcaption:not(.solution-notes)');
    return {
      title:flow ? clean(flow.querySelector('h2, h3')) : clean(caption) || image.alt || 'Скриншот интерфейса'
    };
  }
  function fitVideo() {
    const player = stage.querySelector('video.branding-recording-trim');
    if (!shell.dialog.open || !player?.videoWidth) return;
    const width = Math.min(stage.clientWidth,stage.clientHeight * 1728 / 870);
    player.style.width = width + 'px'; player.style.height = width * 870 / 1728 + 'px';
    player.style.objectFit = 'cover'; player.style.objectPosition = 'center top';
  }
  const videoLayout = new ResizeObserver(fitVideo);
  // Keep the embedded view at its selected step and scroll position while enlarged.
  let previewOrigin;
  function movePreview(screen, destination) {
    if (destination.moveBefore) destination.moveBefore(screen, null);
    else {
      const frame = screen.querySelector('iframe');
      if (frame && screen.dataset.currentUrl) frame.src = screen.dataset.currentUrl;
      destination.append(screen);
    }
  }
  function clearStage() {
    if (previewOrigin) {
      movePreview(stage.firstElementChild, previewOrigin);
      previewOrigin = null;
    }
    videoLayout.disconnect(); stage.querySelector('video')?.pause(); stage.replaceChildren();
  }
  function show(value) {
    index = (value + entries.length) % entries.length;
    const entry = entries[index];
    clearStage();
    stage.classList.toggle('has-flow',!!entry.flow);
    shell.dialog.classList.toggle('shows-flow',!!entry.flow);
    shell.dialog.classList.toggle('shows-board',!!entry.board);
    shell.dialog.classList.toggle('has-video',!!entry.video);
    if (entry.preview) {
      const frame = entry.preview.querySelector('img');
      frame.loading = 'eager';
      previewOrigin = entry.preview.parentElement;
      const selected = previewOrigin.closest('figure')?.querySelector('.preview-switch [aria-pressed="true"]');
      entry.info.title = clean(selected) || clean(previewOrigin.closest('figure')?.querySelector('figcaption')) || frame.alt;
      movePreview(entry.preview, stage);
    } else if (entry.video) {
      const player = entry.video.cloneNode(true);
      player.removeAttribute('id'); player.controls = true; player.autoplay = true; player.loop = true; player.preload = 'auto';
      stage.append(player); player.play().catch(() => {});
      videoLayout.observe(stage); player.addEventListener('loadedmetadata',fitVideo); requestAnimationFrame(fitVideo);
    } else {
      stage.style.setProperty('--columns',Math.min(entry.screens.length,4));
      stage.style.setProperty('--rows',Math.ceil(entry.screens.length / 4));
      for (const screen of entry.screens) {
        const annotated = screen.querySelector('[data-annotated-screen]');
        if (annotated) {
          stage.append(annotated.cloneNode(true));
          continue;
        }
        const source = screen.querySelector('img'), image = document.createElement('img');
        image.src = screen.href || source.currentSrc || source.src; image.alt = source.alt || 'Скриншот интерфейса'; stage.append(image);
      }
    }
    shell.setInfo({...entry.info,index,count:entries.length});
  }
  function open(trigger, group, at, video = null) {
    entries = group; openerVideo = video;
    main.querySelectorAll('video').forEach(player => player.pause());
    shell.show(trigger); show(at);
  }
  main.querySelectorAll('.ab-screen-gallery img').forEach(image => {
    if (image.closest('a')) return;
    const link = document.createElement('a'); link.href = image.src; link.className = 'screen-original';
    link.setAttribute('aria-label','Увеличить: ' + image.alt); image.before(link); link.append(image);
  });
  const byFlow = new Map();
  main.querySelectorAll('.screen-original').forEach(link => {
    if (link.closest('.ab-intro-gallery')) return;
    const preview = link.querySelector('.home-prototype-screen');
    const image = link.querySelector('img') || preview;
    if (!image) return;
    const flow = link.closest('.ab-flow-phones')?.closest('.ab-booking-step');
    let entry = flow && byFlow.get(flow);
    if (!entry) {
      entry = {flow, preview, screens:flow ? [...flow.querySelectorAll('.ab-flow-phones a.screen-original')] : [link],
        board:!!link.closest('.ab-jtbd-board,.ab-hypotheses-board') || /jtbd-nine-stories|abordio-hypothesis-cards/.test(link.href),
        info:captionFor(link,image,flow)};
      if (flow) byFlow.set(flow,entry);
    }
    link.setAttribute('aria-haspopup','dialog'); link.classList.add('media-zoom-target');
    link.addEventListener('click',event => {
      if (!entry.preview && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault(); open(link,[entry],0);
    });
  });
  main.querySelectorAll('.install-video-comparison').forEach(root => {
    const clips = [...root.querySelectorAll('.install-video-panel')].filter(panel => panel.querySelector('video')).map((panel,at) => ({
      panel, video:panel.querySelector('video'), info:{title:clean(panel.querySelector('.install-video-label')) || panel.dataset.label || (at ? 'Стало' : 'Было')}
    }));
    clips.forEach((entry,at) => {
      const panel = entry.panel;
      panel.classList.add('media-zoom-target'); panel.tabIndex = 0; panel.setAttribute('role','button');
      panel.setAttribute('aria-label','Увеличить видео'); panel.setAttribute('aria-haspopup','dialog');
      const launch = () => open(panel,clips,at,entry.video);
      panel.addEventListener('click',launch);
      panel.addEventListener('keydown',event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); launch(); } });
    });
  });
})();
