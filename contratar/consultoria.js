(() => {
  const section = document.querySelector('#consultation-online');
  const form = document.querySelector('#contract-form');
  const button = form.querySelector('button');
  const status = document.querySelector('#contract-status');
  let contract;
  let reference;
  let sending = false;
  let receiptUrl;
  function language() { return document.documentElement.lang.split('-')[0]; }
  function message(pt, en, es) { return window.GDFLocale?.tr(pt) || ({pt,en,es})[language()] || pt; }
  async function openContract() {
    const details = await fetch('/api/consultoria/contrato', {cache:'no-store'});
    if (!details.ok) return;
    const info = (await details.json()).contrato;
    if (!info || info.pdf !== '/contratar/contrato-vigente.pdf') return;
    const pdf = await fetch(info.pdf, {cache:'no-store'});
    if (!pdf.ok) return;
    const hash = await crypto.subtle.digest('SHA-256', await pdf.arrayBuffer());
    const hex = Array.from(new Uint8Array(hash), value => value.toString(16).padStart(2,'0')).join('');
    if (hex !== info.sha256) return;
    contract = info;
    document.querySelector('#contract-file').href = info.pdf;
    document.querySelector('#contract-version').textContent = info.versao;
    section.hidden = false;
  }
  openContract().catch(() => { section.hidden = true; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!contract || sending || form.hidden || !form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    status.textContent = message('Enviando seu aceite…','Submitting your acceptance…','Enviando tu aceptación…');
    try {
      reference ||= 'GDF-' + crypto.randomUUID();
      const data = Object.fromEntries(new FormData(form));
      const response = await fetch('/api/acceptance', {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data, aceite:form.elements.aceite.checked, versao:contract.versao,
          sha256:contract.sha256, referencia:reference, idioma:language()})});
      if (!response.ok) throw new Error('acceptance');
      const result = await response.json();
      if (result.recibo?.referencia !== reference || result.checkout !== '/contratar/') throw new Error('receipt');
      document.querySelector('#contract-reference').textContent = reference;
      const link = document.querySelector('#consultation-receipt');
      receiptUrl = URL.createObjectURL(new Blob([JSON.stringify(result.recibo,null,2)],{type:'application/json'}));
      link.href = receiptUrl;
      link.download = reference + '.json';
      document.querySelector('[data-product="consultoria"]').dataset.acceptance = reference;
      document.querySelector('#contract-next').hidden = false;
      form.hidden = true;
      status.textContent = message('Aceite registrado.','Acceptance recorded.','Aceptación registrada.');
    } catch {
      status.textContent = message('Não foi possível confirmar o aceite. Tente novamente ou fale com Gio.',
        'Your acceptance could not be confirmed. Try again or contact Gio.',
        'No se pudo confirmar la aceptación. Inténtalo de nuevo o habla con Gio.');
    } finally { sending = false; button.disabled = false; }
  });
  window.addEventListener('pagehide', event => { if (receiptUrl && !event.persisted) URL.revokeObjectURL(receiptUrl); });
})();
