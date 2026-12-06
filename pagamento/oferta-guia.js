(async () => {
  const offer = document.querySelector('[data-guia]');
  if (!offer) return;
  const form = offer.querySelector('form');
  const status = offer.querySelector('[data-guia-status]');
  const unavailable = 'O pagamento online está em configuração. Fale com a equipe antes de pagar.';
  status.textContent = 'Conferindo a disponibilidade do pagamento…';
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
