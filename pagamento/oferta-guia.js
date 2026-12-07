(async () => {
  const offer = document.querySelector('[data-guia]');
  if (!offer) return;
  const form = offer.querySelector('form');
  const status = offer.querySelector('[data-guia-status]');
  const unavailable = 'Não foi possível abrir a compra agora. Fale com a equipe para receber orientação.';
  status.textContent = 'Verificando a disponibilidade da compra…';
  try {
    const response = await fetch('/api/guia/disponibilidade', {cache: 'no-store'});
    if (response.ok && (await response.json()).ready === true) {
      form.hidden = false;
      status.hidden = true;
      return;
    }
  } catch {
    // The support link is always available when the checkout cannot be reached.
  }
  status.textContent = unavailable;
})();
