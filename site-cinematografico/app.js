(() => {
  'use strict';
  const cards = Array.from(document.querySelectorAll('.media-card'));
  const allVideos = cards.map(card => card.querySelector('video'));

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
