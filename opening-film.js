(() => {
  const video = document.getElementById('openingFilm');
  if (!video) return;
  const controls = document.querySelector('.opening-film-controls');
  const toggle = document.getElementById('openingFilmToggle');
  const seek = document.getElementById('openingFilmSeek');
  const time = document.getElementById('openingFilmTime');
  const format = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  controls.hidden = false;
  video.controls = false;
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => { video.controls = true; });
    else video.pause();
  });
  video.addEventListener('play', () => { toggle.textContent = 'Pausar filme'; });
  video.addEventListener('pause', () => { toggle.textContent = 'Reproduzir filme'; });
  const update = () => {
    seek.value = video.duration ? video.currentTime / video.duration * 100 : 0;
    time.textContent = `${format(video.currentTime)} / ${format(Number.isFinite(video.duration) ? video.duration : 0)}`;
  };
  video.addEventListener('timeupdate', update);
  video.addEventListener('loadedmetadata', update);
  seek.addEventListener('input', () => { if (Number.isFinite(video.duration)) video.currentTime = seek.value / 100 * video.duration; });
  document.getElementById('openingFilmFullscreen').addEventListener('click', () => {
    const frame = video.closest('figure');
    if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  });
})();
