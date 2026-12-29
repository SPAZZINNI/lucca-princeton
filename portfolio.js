(() => {
  'use strict';
  const video = document.getElementById('portfolioVideo');
  const feedback = document.getElementById('portfolioVideoFeedback');
  video.addEventListener('error', () => { feedback.hidden = false; });
  video.addEventListener('canplay', () => { feedback.hidden = true; });
  document.getElementById('retryPortfolioVideo').addEventListener('click', () => {
    feedback.hidden = true;
    video.load();
    video.play().catch(() => { if (video.error) feedback.hidden = false; });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) video.pause();
    })).observe(video);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });

  const url = `${location.origin}/`;
  const message = 'Lucca Ferreira Cardoso conquistou uma bolsa integral para o curso de verão de 2027 da Princeton Ballet School. Conheça sua trajetória e saiba como apoiar a viagem: ' + url;
  const status = document.getElementById('shareStatus');
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch { return false; }
  };
  document.getElementById('copyLink').addEventListener('click', async () => {
    status.textContent = await copy(url) ? 'Link copiado!' : 'Não foi possível copiar. Copie o endereço desta página.';
  });
  document.getElementById('copyText').addEventListener('click', async () => {
    status.textContent = await copy(message) ? 'Mensagem copiada!' : 'Não foi possível copiar. Use a opção de compartilhar do navegador.';
  });
  document.getElementById('whatsapp').addEventListener('click', () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });
  const native = document.getElementById('native');
  if (navigator.share) {
    native.hidden = false;
    native.addEventListener('click', async () => {
      try { await navigator.share({ title: document.title, text: message, url }); }
      catch (error) { if (error.name !== 'AbortError') status.textContent = 'Não foi possível compartilhar. Use Copiar link.'; }
    });
  }
  document.querySelector('.share-list').hidden = false;
})();
