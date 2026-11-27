import { createSSRApp, h, onMounted, shallowRef, Transition } from './vue.runtime.esm-browser.prod.js';
import { setupPage } from './viewer.js';

const outlet = document.querySelector('#portfolio');
if (outlet?.firstElementChild && 'fetch' in window) enhance(outlet);

function enhance(outlet) {
  function snapshot(main, url) {
    return { html: main.innerHTML, page: main.dataset.page, path: url.pathname + url.search };
  }

  const controls = document.querySelector('.project-controls');
  const bar = controls.querySelector('.info-bar');
  const summary = bar.querySelector('summary');
  const initial = outlet.firstElementChild;
  const view = shallowRef(snapshot(initial, new URL(location.href)));
  const positions = new Map();
  let request;
  let listeners;
  let destination;
  let pageScroll = () => scrollY;
  let activeKey = history.state?.portfolioKey || crypto.randomUUID();
  history.replaceState({ ...history.state, portfolioKey: activeKey }, '');
  history.scrollRestoration = 'manual';
  window.addEventListener('scroll', () => {
    if (!destination) positions.set(activeKey, pageScroll());
  }, { passive: true });

  function activate(main) {
    listeners = new AbortController();
    if (destination) {
      const next = destination.controls;
      const nextBar = next.querySelector('.info-bar');
      const nextSummary = nextBar.querySelector('summary');
      summary.firstElementChild.textContent = nextSummary.firstElementChild.textContent;
      summary.setAttribute('aria-label', nextSummary.getAttribute('aria-label'));
      bar.querySelector('.info-scroll').replaceChildren(...nextBar.querySelector('.info-scroll').childNodes);
      bar.querySelector('.info-scroll').scrollTop = 0;
      if (nextBar.open) bar.open = true;
      controls.querySelector('.back')?.remove();
      controls.querySelector('.counter')?.remove();
      if (next.querySelector('.back')) controls.prepend(next.querySelector('.back'));
      if (next.querySelector('.counter')) controls.append(next.querySelector('.counter'));
      main.focus({ preventScroll: true });
    }
    const savedScroll = destination ? destination.scroll : history.state?.scroll;
    const target = savedScroll == null ? document.getElementById(location.hash.slice(1)) : null;
    const photoAnchor = target?.querySelector(':scope > .frame-anchor[id^="frame-"]');
    const legacySection = target?.matches('.frame-anchor[id^="section-"]');
    const shortId = legacySection ? target.parentElement.id : photoAnchor?.id.slice('frame-'.length);
    if (shortId) history.replaceState(history.state, '', '#' + shortId);
    const page = setupPage(main, controls, listeners.signal, target);
    pageScroll = page.position;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else page.restore(savedScroll ?? 0);
    controls.classList.remove('changing');
    destination = null;
  }

  createSSRApp({
    setup() {
      onMounted(() => {
        activate(initial);
        if (initial.dataset.page === 'home' && !scrollY) {
          initial.classList.add('arriving');
          setTimeout(() => initial.classList.remove('arriving'), 750);
        }
      });
      return () => h(Transition, { name: 'page', mode: 'out-in', onBeforeLeave: () => controls.classList.add('changing'), onEnter: activate }, {
        default: () => h('main', {
          key: view.value.path,
          id: 'main',
          tabindex: -1,
          'data-page': view.value.page,
          innerHTML: view.value.html,
        }),
      });
    },
  }).mount(outlet);

  async function navigate(url, popped = false) {
    request?.abort();
    if (url.pathname + url.search === view.value.path && !destination) return;
    request = new AbortController();
    const signal = request.signal;
    try {
      const response = await fetch(url, { signal, headers: { Accept: 'text/html' } });
      if (!response.ok || response.redirected) throw new Error('Use browser navigation');
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const main = doc.querySelector('#portfolio > main');
      const nextControls = doc.querySelector('.project-controls');
      if (!main || !nextControls) throw new Error('Unknown page');
      if (signal.aborted) return;
      listeners?.abort();
      if (popped) {
        activeKey = history.state?.portfolioKey;
      } else {
        positions.set(activeKey, pageScroll());
        history.replaceState({ ...history.state, scroll: pageScroll() }, '');
        activeKey = crypto.randomUUID();
        history.pushState({ portfolioKey: activeKey, fromArchive: view.value.page === 'home' }, '', url);
      }
      destination = { controls: nextControls, scroll: popped ? positions.get(activeKey) ?? history.state?.scroll : undefined };
      document.title = doc.title;
      view.value = snapshot(main, url);
    } catch {
      if (!signal.aborted) location.assign(url);
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-route]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    if (link.hasAttribute('data-back') && history.state?.fromArchive) history.back();
    else navigate(url);
  });
  window.addEventListener('popstate', () => navigate(new URL(location.href), true));
}
