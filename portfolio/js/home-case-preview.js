(() => {
 const images = {banner:'cover','homeScenario=3':'staff','homeScenario=1':'admin'};
 document.querySelectorAll('figure .preview-switch').forEach(group=>{
   const figure=group.closest('figure');
   const image=figure.querySelector('.home-prototype-screen img');
   if (!image) return;
   const buttons=group.querySelectorAll('button[data-variant]');
   buttons.forEach(button=>button.addEventListener('click',()=>{
     const key=button.dataset.variant;
     image.src='assets/img/home-case/'+(images[key]||key)+'.png';
     image.alt=button.dataset.title;
     image.closest('.home-prototype-link').setAttribute('aria-label','Увеличить: '+image.alt);
     buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   }));
 });
})();