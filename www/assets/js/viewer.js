import { setupGallery } from './gallery.js';

export function setupPage(main, dock, signal, target) {
  const bar = dock.querySelector('.info-bar');
  const counter = dock.querySelector('.counter');
  const controls = [bar, counter].filter(Boolean);
  document.addEventListener('click', event => {
    for (const control of controls) {
      if (!control.contains(event.target)) control.open = false;
    }
  }, { signal });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const control of controls) {
      if (control.open) {
        control.open = false;
        control.querySelector('summary').focus();
      }
    }
  }, { signal });
  const plainScroll = {
    position: () => scrollY,
    restore: top => window.scrollTo({ top, behavior: 'instant' }),
  };
  const canvas = main.querySelector('.project-canvas');
  if (canvas) setupGallery(main, canvas, signal);
  if (!counter) return plainScroll;

  const rows = Array.from(canvas.children);
  const loop = createLoop(canvas, signal);
  const links = Array.from(counter.querySelectorAll('nav a'));
  const count = counter.querySelector('[data-count]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = target?.closest('.layout');

  function sync() {
    // Short text rows snap at the top; media rows center in the viewport.
    const group = loop.visibleGroup();
    const visibleRows = Array.from(group.children);
    const anchored = visibleRows.find(row => Math.abs(row.getBoundingClientRect().top) < 2);
    const current = anchored ?? visibleRows.findLast(row => row.getBoundingClientRect().top <= innerHeight / 2);
    const n = selected ? rows.indexOf(selected) : Math.max(0, visibleRows.indexOf(current));
    count.textContent = (n + 1) + ' / ' + rows.length;
    links.forEach((link, i) => {
      if (i === n) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function followScroll() {
    selected = null;
    sync();
  }
  sync();
  window.addEventListener('scroll', sync, { passive: true, signal });
  window.addEventListener('resize', sync, { signal });
  window.addEventListener('pointerdown', event => {
    if (!counter.contains(event.target)) followScroll();
  }, { passive: true, signal });
  window.addEventListener('wheel', followScroll, { passive: true, signal });
  document.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) followScroll();
  }, { signal });

  const numbers = counter.querySelector('nav');
  counter.addEventListener('toggle', () => {
    if (!counter.open) return;
    const active = numbers.querySelector('[aria-current]').getBoundingClientRect();
    const bounds = numbers.getBoundingClientRect();
    if (active.top < bounds.top) numbers.scrollTop += active.top - bounds.top;
    else if (active.bottom > bounds.bottom) numbers.scrollTop += active.bottom - bounds.bottom;
  }, { signal });
  numbers.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    counter.open = false;
    counter.querySelector('summary').focus({ preventScroll: true });
    selected = rows[links.indexOf(link)];
    history.replaceState(history.state, '', link.hash);
    selected.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
    sync();
  }, { signal });
  return loop;
}

// A real sequence on either side lets the browser carry momentum across each seam.
// After scrolling settles, return to the identical point in the editable sequence.
function createLoop(canvas, signal) {
  function copy() {
    const group = canvas.cloneNode(true);
    group.classList.remove('project-canvas');
    group.setAttribute('aria-hidden', 'true');
    group.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    group.querySelectorAll('a[href], button, [tabindex]').forEach(element => element.tabIndex = -1);
    return group;
  }
  const before = copy();
  const after = copy();
  canvas.before(before);
  canvas.after(after);
  function visibleGroup() {
    if (after.getBoundingClientRect().top <= 1) return after;
    if (canvas.getBoundingClientRect().top <= 1) return canvas;
    return before;
  }
  function position() {
    return -visibleGroup().getBoundingClientRect().top;
  }
  function restore(offset) {
    window.scrollTo({ top: scrollY + canvas.getBoundingClientRect().top + offset, behavior: 'instant' });
  }
  let timer;
  let touching = false;
  function settle() {
    clearTimeout(timer);
    if (!touching && visibleGroup() !== canvas) restore(position());
  }
  function schedule() {
    // Long uninterrupted gestures can travel through an entire neighboring sequence.
    if (scrollY < 1 || scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      restore(position());
    }
    clearTimeout(timer);
    timer = setTimeout(settle, 200);
  }
  window.addEventListener('scrollend', settle, { signal });
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('touchstart', () => { touching = true; }, { passive: true, signal });
  function finishTouch(event) {
    touching = event.touches.length > 0;
    if (!touching) schedule();
  }
  window.addEventListener('touchend', finishTouch, { passive: true, signal });
  window.addEventListener('touchcancel', finishTouch, { passive: true, signal });
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  return { visibleGroup, position, restore };
}
