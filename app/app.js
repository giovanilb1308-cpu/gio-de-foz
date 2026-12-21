(() => {
  'use strict';
  // Relógio da amostra: o servidor informa o tempo restante em /app/status.
  // Ao zerar, recarrega — o gate no servidor trava e mostra a tela de fim.
  const clock = document.getElementById('clock');
  let until = 0, timer = 0;
  function tick() {
    const ms = until - Date.now();
    if (ms <= 0) { clearInterval(timer); location.reload(); return; }
    const s = Math.ceil(ms / 1000);
    clock.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  async function status() {
    try {
      const r = await fetch('/app/status', { cache: 'no-store', credentials: 'same-origin' });
      const d = await r.json();
      if (d.state === 'active' && d.remaining > 0) {
        until = Date.now() + d.remaining;
        clearInterval(timer); timer = setInterval(tick, 500); tick();
      } else if (d.state === 'full') {
        clock.textContent = '';
      } else {
        location.reload();
      }
    } catch { /* mantém a tela; o servidor decide no próximo carregamento */ }
  }
  status();
  setInterval(status, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) status(); });
})();
