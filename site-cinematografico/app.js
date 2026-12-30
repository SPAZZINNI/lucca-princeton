(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const player = $('stagePlayer');
  const cards = Array.from(document.querySelectorAll('.media-card'));
  const chapters = Array.from(document.querySelectorAll('.chapter-button'));
  const scenes = cards.map(card => ({
    id: card.id,
    src: card.querySelector('video').getAttribute('src'),
    poster: card.querySelector('video').getAttribute('poster'),
    title: card.querySelector('h3').textContent,
    description: card.dataset.description,
    meta: card.querySelector('.eyebrow').firstChild.textContent,
  }));
  const allVideos = [player, ...cards.map(card => card.querySelector('video'))];
  let active = 0;

  const feedback = $('filmFeedback');
  let playerFailed = false;
  function showFeedback(message) {
    feedback.textContent = message;
    feedback.hidden = !message;
  }
  function failed() {
    playerFailed = true;
    showFeedback('Não foi possível carregar este registro. Verifique sua conexão ou tente a galeria.');
    $('filmRecovery').hidden = false;
  }
  function clearFeedback() {
    playerFailed = false;
    showFeedback('');
    $('filmRecovery').hidden = true;
  }
  player.addEventListener('error', failed);
  player.addEventListener('waiting', () => { if (!playerFailed) showFeedback('Carregando vídeo…'); });
  player.addEventListener('loadstart', () => { if (!playerFailed) showFeedback('Carregando vídeo…'); });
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
    $('sceneCounter').textContent = `Registro ${index + 1} de ${scenes.length}`;
    $('previousScene').disabled = index === 0;
    $('nextScene').disabled = index === scenes.length - 1;
    $('galleryFallback').href = `#${scene.id}`;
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
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) entry.target.pause();
    }), { threshold: .1 });
    allVideos.forEach(video => observer.observe(video));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) allVideos.forEach(video => video.pause());
  });
})();
