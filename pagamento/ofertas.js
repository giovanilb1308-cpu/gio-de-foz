(async () => {
  const offers = document.querySelectorAll('[data-stripe-offer]');
  if (!offers.length || new URLSearchParams(location.search).get('pagamento') === 'indisponivel') return;
  try {
    const response = await fetch('/api/stripe/ofertas', { cache: 'no-store' });
    if (!response.ok) return;
    const { international, available } = await response.json();
    for (const offer of offers) {
      const form = offer.querySelector('form');
      const status = offer.querySelector('[data-stripe-status]');
      if (international && available?.[offer.dataset.stripeOffer] === true) {
        if (offer.dataset.stripeOffer === 'livro') {
          let attempt;
          try { attempt = sessionStorage.getItem('gdf-book-purchase'); } catch {}
          if (!/^[a-f0-9]{32}$/.test(attempt || '')) {
            attempt = crypto.randomUUID().replaceAll('-', '');
            try { sessionStorage.setItem('gdf-book-purchase', attempt); } catch {}
          }
          form.elements.attempt.value = attempt;
          form.addEventListener('submit', () => { form.elements.lang.value = document.documentElement.lang.split('-')[0]; });
        }
        form.hidden = false;
        status.hidden = true;
      } else if (international === false) {
        status.textContent = 'Pagamento online disponível apenas para compras fora do Brasil.';
      }
    }
  } catch {
    // The page already shows the contact option when payment is unavailable.
  }
})();
