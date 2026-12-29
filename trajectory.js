(() => {
  'use strict';
  const navigation = document.querySelector('.trajectory-nav');
  const years = Array.from(document.querySelectorAll('.trajectory-year'));
  if (!navigation || !years.length) return;
  const links = Array.from(navigation.querySelectorAll('a'));
  const defaultYear = years.find(year => year.hasAttribute('data-default-year')) || years[0];
  function measureNavigation() {
    document.getElementById('trajetoria').style.setProperty('--trajectory-nav-offset', `${Math.ceil(navigation.getBoundingClientRect().height) + 16}px`);
  }
  measureNavigation();
  if ('ResizeObserver' in window) new ResizeObserver(measureNavigation).observe(navigation);
  else addEventListener('resize', measureNavigation);

  function selectYear(selected) {
    years.forEach(year => { year.hidden = year !== selected; if (year.hidden) year.querySelectorAll("video").forEach(video => video.pause()); });
    links.forEach(link => {
      if (link.hash === `#${selected.id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      if (link.hasAttribute('aria-current')) navigation.scrollLeft += link.getBoundingClientRect().left - navigation.getBoundingClientRect().left - (navigation.clientWidth - link.clientWidth) / 2;
    });
  }
  function yearFor(target) {
    return years.find(year => year === target || year.contains(target));
  }
  function syncLocation(scroll) {
    const target = document.getElementById(location.hash.slice(1));
    const selected = target && yearFor(target);
    if (selected) {
      selectYear(selected);
      if (scroll) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else if (!location.hash || location.hash === '#trajetoria') {
      selectYear(defaultYear);
    }
  }

  // Native anchors remain useful without JavaScript: all year sections are visible.
  selectYear(defaultYear);
  syncLocation(false);
  // Restore fragment targets after the browser finishes its own reload/history layout.
  addEventListener('pageshow', () => requestAnimationFrame(() => syncLocation(true)));
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const selected = years.find(year => link.hash === `#${year.id}`);
    if (!selected) return;
    event.preventDefault();
    selectYear(selected);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    selected.focus({ preventScroll: true });
    selected.scrollIntoView({ behavior: 'auto', block: 'start' });
  });
  document.querySelectorAll('video').forEach(video => video.addEventListener('play', () => document.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); })));
  document.addEventListener('visibilitychange', () => { if (document.hidden) document.querySelectorAll('video').forEach(video => video.pause()); });
  addEventListener('popstate', () => syncLocation(true));
  addEventListener('hashchange', () => syncLocation(true));
})();
