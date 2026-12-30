(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const header = document.querySelector('.site-header');
  const menu = document.getElementById('siteMenu');
  const menuToggle = document.querySelector('.menu-toggle');

  function measureHeader() {
    document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
  }
  measureHeader();
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  else addEventListener('resize', measureHeader);

  menuToggle.hidden = false;
  function closeMenu() {
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  menuToggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.pathname !== location.pathname) { closeMenu(); return; }
    const target = document.getElementById(destination.hash.slice(1));
    if (!target) return;
    closeMenu();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  matchMedia('(max-width: 800px)').addEventListener('change', closeMenu);
  if (location.hash) requestAnimationFrame(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });

  const copyPix = document.getElementById('copyPix');
  if (copyPix) {
    copyPix.hidden = false;
    copyPix.addEventListener('click', async () => {
      const status = document.getElementById('copyStatus');
      try {
        await navigator.clipboard.writeText(document.getElementById('pix').textContent.trim());
        status.textContent = 'Chave Pix copiada!';
      } catch {
        status.textContent = 'Não foi possível copiar automaticamente. Selecione e copie a chave acima.';
      }
    });
  }
})();
