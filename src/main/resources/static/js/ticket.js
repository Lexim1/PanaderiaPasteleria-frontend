document
  .querySelector('#imprimir')
  ?.addEventListener('click', () => window.print());
(() => {
  const selector = document.querySelector('#formato-comprobante');
  if (!selector) return;
  const pdf = document.querySelector('.descargar-pdf'),
    url = new URL(pdf.href);
  selector.addEventListener('change', () => {
    document.body.dataset.formato = selector.value;
    url.searchParams.set('formato', selector.value);
    pdf.href = url.href;
  });
})();
