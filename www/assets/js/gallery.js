export function setupGallery(main, canvas, signal) {
  const dialog = main.querySelector('.gallery-view');
  const photos = Array.from(canvas.querySelectorAll('figure img'));
  if (!photos.length || !dialog?.showModal) return;

  const stage = dialog.querySelector('.gallery-image');
  const sourceLink = dialog.querySelector('.gallery-link');
  const steps = dialog.querySelectorAll('[data-step]');
  const status = dialog.querySelector('[role="status"]');
  let current = 0;
  let opener;

  photos.forEach((photo, index) => {
    let trigger = photo.closest('a');
    if (!trigger) {
      trigger = document.createElement('button');
      trigger.type = 'button';
      photo.replaceWith(trigger);
      trigger.append(photo);
    }
    trigger.dataset.galleryPhoto = index;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', 'View photo: ' + (photo.alt || (index + 1)));
  });

  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    const image = photo.cloneNode();
    image.removeAttribute('id');
    image.loading = 'eager';
    image.sizes = '100vw';
    stage.replaceChildren(image);
    const link = photo.closest('a[href]');
    sourceLink.hidden = !link;
    if (link) sourceLink.href = link.href;
    else sourceLink.removeAttribute('href');
    status.textContent = 'Photo ' + (current + 1) + ' of ' + photos.length;
  }

  // Loop copies carry the original photo index. Only the authored sequence is counted.
  main.addEventListener('click', event => {
    const trigger = event.target.closest('[data-gallery-photo]');
    if (!trigger || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = photos[Number(trigger.dataset.galleryPhoto)].closest('[data-gallery-photo]');
    show(Number(trigger.dataset.galleryPhoto));
    dialog.showModal();
    dialog.focus({ preventScroll: true });
  }, { signal });

  for (const step of steps) {
    step.hidden = photos.length < 2;
    step.addEventListener('click', () => show(current + Number(step.dataset.step)), { signal });
    step.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      step.style.setProperty('--arrow-x', event.clientX + 'px');
      step.style.setProperty('--arrow-y', event.clientY + 'px');
      step.classList.add('tracking');
    }, { signal });
    step.addEventListener('pointerleave', () => step.classList.remove('tracking'), { signal });
  }
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }, { signal });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close(), { signal });
  dialog.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    steps.forEach(step => step.classList.remove('tracking'));
  }, { signal });
  signal.addEventListener('abort', () => { if (dialog.open) dialog.close(); }, { once: true });
}
