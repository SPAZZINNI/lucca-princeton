(() => {
  'use strict';
  const hero = document.querySelector('.hero-video');
  if (!hero) return;
  hero.muted = true;
  const button = document.getElementById('cinemaPause');
  const motion = document.getElementById('cinemaMotion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const sources = ['palco-vermelho.mp4', 'solo-2025.mp4', 'solo-palco.mp4', 'elenco.mp4'];
  let reduced = preference.matches, wanted = !reduced, visible = false, index = 0;
  const update = () => { button.textContent = hero.paused ? 'Reproduzir abertura' : 'Pausar abertura'; };
  const sync = () => {
    if (wanted && visible && !reduced && !document.hidden) hero.play().catch(update);
    else hero.pause();
  };
  document.querySelector('.cinema-controls').hidden = false;
  button.addEventListener('click', () => {
    wanted = hero.paused;
    if (wanted) hero.play().catch(update); else hero.pause();
  });
  hero.addEventListener('play', update); hero.addEventListener('pause', update);
  hero.addEventListener('ended', () => {
    if (!wanted || reduced || !visible || document.hidden) return;
    index = (index + 1) % sources.length;
    hero.src = `/site-cinematografico/media/${sources[index]}`;
    sync();
  });
  hero.addEventListener('error', () => { hero.hidden = true; button.hidden = true; });
  const setMotion = value => {
    reduced = value; wanted = !value;
    motion.setAttribute('aria-pressed', String(value));
    motion.textContent = value ? 'Movimento reduzido' : 'Reduzir movimento';
    sync();
  };
  motion.addEventListener('click', () => setMotion(!reduced));
  preference.addEventListener('change', event => setMotion(event.matches));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting; sync();
    }, { threshold: .15 }).observe(hero);
  } else { visible = true; sync(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hero.pause(); else sync(); });
  setMotion(reduced); update();
})();
