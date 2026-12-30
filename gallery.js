(() => {
  'use strict';
  if (!('HTMLDialogElement' in window)) return;
  const links = Array.from(document.querySelectorAll('.archive-photos a'));
  if (!links.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-dialog'; dialog.setAttribute('aria-label', 'Galeria de fotografias');
  dialog.innerHTML = '<div class="photo-dialog-controls"><button type="button" data-photo-prev aria-label="Fotografia anterior">←</button><span data-photo-position></span><button type="button" data-photo-next aria-label="Próxima fotografia">→</button><button type="button" class="photo-dialog-close">Fechar</button></div><img alt=""><p></p>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  let index = 0, origin = null;
  const display = next => {
    index = (next + links.length) % links.length;
    const selected = links[index], description = selected.querySelector('img').alt;
    image.src = selected.href; image.alt = description;
    dialog.querySelector('p').textContent = description;
    dialog.querySelector('[data-photo-position]').textContent = `${index + 1} de ${links.length}`;
  };
  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); origin = link; display(i); dialog.showModal();
  }));
  dialog.querySelector('[data-photo-prev]').addEventListener('click', () => display(index - 1));
  dialog.querySelector('[data-photo-next]').addEventListener('click', () => display(index + 1));
  dialog.querySelector('.photo-dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); display(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); display(index - 1); }
  });
  dialog.addEventListener('close', () => origin?.focus({ preventScroll: true }));
})();
