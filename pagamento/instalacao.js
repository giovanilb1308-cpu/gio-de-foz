(() => {
  const url = new URL(location.href);
  const session = url.searchParams.get('session_id') || url.hash.slice(1);
  const status = document.getElementById('state');
  const retry = document.getElementById('retry');
  const install = document.getElementById('install');
  let attempts = 0;
  let timer;
  const failure = 'Não foi possível confirmar o pagamento. Fale com a GDF com a referência do pedido.';
  if (!/^cs_live_[A-Za-z0-9]{8,220}$/.test(session || '')) {
    retry.hidden = true;
    status.textContent = failure;
    return;
  }
  url.searchParams.delete('session_id');
  url.hash = session;
  history.replaceState(null, '', url);
  async function check() {
    if (retry.disabled) return;
    clearTimeout(timer);
    retry.disabled = true;
    try {
      const response = await fetch('/api/stripe/instalar?session_id='+encodeURIComponent(session),{cache:'no-store'});
      const result = await response.json();
      if (response.status === 202) {
        status.textContent = 'Verificar pagamento';
        if (++attempts < 6) timer = setTimeout(check, 2500);
      } else if (response.ok && result.state === 'paid' && /^\/invite\/p[a-f0-9]{32}\/[a-f0-9]{64}\/$/.test(result.path)) {
        install.href = result.path + '?lang=' + encodeURIComponent(document.documentElement.lang.split('-')[0]);
        install.hidden = false;
        retry.hidden = true;
        status.textContent = 'Pagamento confirmado';
      } else { status.textContent = failure; }
    } catch { status.textContent = failure; }
    finally { retry.disabled = false; }
  }
  retry.addEventListener('click',check);
  check();
})();
