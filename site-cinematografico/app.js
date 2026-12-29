(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;

  const hero = document.querySelector('.hero-video');
  const pauseHero = $('cinemaPause');
  const motionToggle = $('cinemaMotion');
  const player = $('stagePlayer');
  const cards = Array.from(document.querySelectorAll('.media-card'));
  const chapters = Array.from(document.querySelectorAll('.chapter-button'));
  const scenes = cards.map(card => ({
    src: card.querySelector('video').getAttribute('src'),
    poster: card.querySelector('video').getAttribute('poster'),
    title: card.querySelector('h3').textContent,
    description: card.dataset.description,
    meta: card.querySelector('.eyebrow').firstChild.textContent,
  }));
  const allVideos = [hero, player, ...cards.map(card => card.querySelector('video'))];
  let active = 0;
  let heroWanted = !reduced;
  let heroVisible = false;
  let heroIndex = 0;
  const opening = ['palco-vermelho.mp4', 'solo-2025.mp4', 'solo-palco.mp4', 'cena-contemporanea.mp4', 'elenco.mp4'];

  function updateHeroButton() {
    pauseHero.textContent = hero.paused ? '▶ Reproduzir abertura' : 'Ⅱ Pausar abertura';
  }
  function syncHero() {
    if (heroWanted && heroVisible && !document.hidden && !reduced) {
      hero.play().catch(updateHeroButton);
    } else hero.pause();
  }
  document.querySelector('.cinema-controls').hidden = false;
  pauseHero.addEventListener('click', () => {
    heroWanted = hero.paused;
    if (heroWanted) hero.play().catch(updateHeroButton);
    else hero.pause();
  });
  hero.addEventListener('play', updateHeroButton);
  hero.addEventListener('pause', updateHeroButton);
  hero.addEventListener('error', () => {
    heroWanted = false;
    hero.hidden = true;
    pauseHero.hidden = true;
  });
  hero.addEventListener('ended', () => {
    if (!heroWanted || reduced || !heroVisible || document.hidden) return;
    heroIndex = (heroIndex + 1) % opening.length;
    hero.src = `/site-cinematografico/media/${opening[heroIndex]}`;
    hero.poster = `/site-cinematografico/media/poster-${opening[heroIndex].replace('.mp4', '.jpg')}`;
    syncHero();
  });
  function setMotion(value) {
    reduced = value;
    document.documentElement.classList.toggle('motion-off', reduced);
    motionToggle.setAttribute('aria-pressed', String(reduced));
    motionToggle.textContent = reduced ? 'Efeitos reduzidos' : 'Reduzir efeitos';
    heroWanted = !reduced;
    if (reduced) allVideos.forEach(video => video.pause());
    syncHero();
  }
  motionToggle.addEventListener('click', () => setMotion(!reduced));
  motionQuery.addEventListener('change', event => setMotion(event.matches));
  setMotion(reduced);
  updateHeroButton();

  const feedback = $('filmFeedback');
  let playerFailed = false;
  function showFeedback(message) {
    feedback.textContent = message;
    feedback.hidden = !message;
  }
  function failed() {
    playerFailed = true;
    showFeedback('Não foi possível carregar esta cena. Verifique sua conexão ou tente a galeria.');
    $('filmRecovery').hidden = false;
  }
  function clearFeedback() {
    playerFailed = false;
    showFeedback('');
    $('filmRecovery').hidden = true;
  }
  player.addEventListener('error', failed);
  player.addEventListener('waiting', () => { if (!playerFailed) showFeedback('Carregando cena…'); });
  player.addEventListener('loadstart', () => { if (!playerFailed) showFeedback('Carregando cena…'); });
  player.addEventListener('canplay', clearFeedback);
  player.addEventListener('playing', clearFeedback);
  $('retryFilm').addEventListener('click', () => {
    clearFeedback();
    player.load();
    player.play().catch(() => { if (!player.error) showFeedback('Use o botão de reprodução do vídeo para continuar.'); });
  });
  function selectScene(index) {
    if (index === active || index < 0 || index >= scenes.length) return;
    const resume = !player.paused;
    player.pause();
    active = index;
    const scene = scenes[index];
    $('sceneTitle').textContent = scene.title;
    $('sceneDescription').textContent = scene.description;
    $('sceneMeta').textContent = scene.meta;
    $('sceneCounter').textContent = `Cena ${index + 1} de ${scenes.length}`;
    $('previousScene').disabled = index === 0;
    $('nextScene').disabled = index === scenes.length - 1;
    $('galleryFallback').href = `#apresentacao-${index + 1}`;
    chapters.forEach((chapter, i) => {
      if (i === index) chapter.setAttribute('aria-current', 'true');
      else chapter.removeAttribute('aria-current');
    });
    clearFeedback();
    player.src = scene.src;
    player.poster = scene.poster;
    player.load();
    if (resume) player.play().catch(() => {});
  }
  chapters.forEach((chapter, i) => chapter.addEventListener('click', () => selectScene(i)));
  $('previousScene').addEventListener('click', () => selectScene(active - 1));
  $('nextScene').addEventListener('click', () => selectScene(active + 1));
  document.querySelector('.scene-navigation').hidden = false;
  document.querySelector('.chapters').hidden = false;

  cards.forEach(card => {
    const video = card.querySelector('video');
    const recovery = card.querySelector('.media-feedback');
    video.addEventListener('error', () => { recovery.hidden = false; });
    video.addEventListener('canplay', () => { recovery.hidden = true; });
    card.querySelector('.retry-video').addEventListener('click', () => {
      recovery.hidden = true;
      video.load();
      video.play().catch(() => { if (video.error) recovery.hidden = false; });
    });
    video.addEventListener('loadedmetadata', () => {
      if (!Number.isFinite(video.duration)) return;
      const seconds = Math.round(video.duration);
      card.querySelector('.duration').textContent = ` · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    });
  });
  allVideos.forEach(video => video.addEventListener('play', () => {
    allVideos.forEach(other => { if (other !== video) other.pause(); });
  }));

  if ('IntersectionObserver' in window) {
    const playbackObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target;
      if (video === hero) {
        heroVisible = entry.isIntersecting;
        syncHero();
      } else if (!entry.isIntersecting) video.pause();
    }), { threshold: .15 });
    allVideos.forEach(video => playbackObserver.observe(video));
    const loadObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.preload = 'metadata';
      loadObserver.unobserve(entry.target);
    }), { rootMargin: '300px' });
    cards.forEach(card => loadObserver.observe(card.querySelector('video')));
  } else {
    heroVisible = true;
    syncHero();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) allVideos.forEach(video => video.pause());
    else syncHero();
  });

})();
