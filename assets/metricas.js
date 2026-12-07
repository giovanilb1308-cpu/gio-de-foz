(() => {
  'use strict';
  const allowedHosts = new Set(['www.jaguaretedicasdefoz.com.br','jaguaretedicasdefoz.com.br','giodefoz.com.br','www.giodefoz.com.br']);
  if (!allowedHosts.has(location.hostname) || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  const url = new URL(location.href);
  try {
    if (url.searchParams.get('gdf_test') === '1') sessionStorage.setItem('jaguarete-metric-test','1');
    if (sessionStorage.getItem('jaguarete-metric-test') === '1') return;
  } catch { if (url.searchParams.get('gdf_test') === '1') return; }
  const allowedSources = new Set(['direto','instagram','facebook','telegram','whatsapp','google','organico','indicacao','outro']);
  const aliases = {ig:'instagram',fb:'facebook',tg:'telegram',wa:'whatsapp',organic:'organico',direct:'direto'};
  const rawSource = (url.searchParams.get('utm_source') || url.searchParams.get('source') || '').toLowerCase();
  let source = aliases[rawSource] || (allowedSources.has(rawSource) ? rawSource : '');
  if (!source) try {
    const host = new URL(document.referrer).hostname;
    source = /(^|\.)instagram\.com$/.test(host) ? 'instagram' : /(^|\.)facebook\.com$/.test(host) ? 'facebook' : /(^|\.)t\.me$/.test(host) ? 'telegram' : /(^|\.)(whatsapp\.com|wa\.me)$/.test(host) ? 'whatsapp' : /(^|\.)google\.[a-z.]+$/.test(host) ? 'google' : '';
  } catch {}
  try {
    if (source) sessionStorage.setItem('jaguarete-metric-source',source);
    else source = sessionStorage.getItem('jaguarete-metric-source') || 'direto';
  } catch { source ||= 'direto'; }
  if (!allowedSources.has(source)) source = 'outro';
  const products = new Set(['app','roteiro','assessoria','grupos','momentos','documentos','consultoria','livro','catalogo','outro']);
  function productFor(path) {
    if (path.startsWith('/passeios')) return 'catalogo';
    const part = path.match(/^\/(?:contratar|pagar)\/([^/?]*)/)?.[1]?.replace(/\.html$/,'');
    if (part === '' || part === 'index') return 'consultoria';
    return products.has(part) ? part : 'outro';
  }
  const demo = url.pathname.startsWith('/guia/previa');
  const place = demo ? 'demo' : url.pathname.startsWith('/contratar') ? 'contratar' : 'vitrine';
  const currentProduct = demo ? 'app' : productFor(url.pathname);
  function record(event, product = currentProduct) {
    const lang = (window.GDFLocale?.language || document.documentElement.lang || 'pt').split('-')[0];
    fetch('/api/metricas', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
      body:JSON.stringify({v:2,place,event,product,lang,source})}).catch(() => {});
  }
  record('page_view');
  if (demo) record('demo_open','app');
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    let destination;
    try { destination = new URL(link.href, location.href); } catch { return; }
    if (destination.origin === location.origin && destination.pathname.startsWith('/contratar')) record('offer_click',productFor(destination.pathname));
    else if (destination.hostname === 'wa.me' || destination.hostname === 'api.whatsapp.com') record('whatsapp_click');
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const destination = new URL(form.action, location.href);
    if (destination.origin === location.origin && /^\/pagar\//.test(destination.pathname)) record('checkout_submit',productFor(destination.pathname));
  });
})();
