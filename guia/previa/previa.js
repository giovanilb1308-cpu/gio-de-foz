(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[data-city]')];
  const panel = document.getElementById('sample-content');
  const tip = document.getElementById('sample-tip');
  const check = document.getElementById('sample-check');
  const source = document.getElementById('sample-source');
  const names = ['Foz do Iguaçu','Puerto Iguazú','Ciudad del Este'];
  const sources = ['https://cataratasdoiguacu.com.br/guia-do-visitante/','https://www.destino.foz.br/transporte-publico-transito-em-foz-do-iguacu/'];
  let city = 0, content;
  function render() {
    if (!content) return;
    const language = window.GDFLocale?.language || document.documentElement.lang.split('-')[0];
    const words = content[language] || content.pt;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', String(i === city));
      tab.tabIndex = i === city ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'city-' + city);
    document.getElementById('sample-city').textContent = names[city];
    tip.textContent = words[city];
    check.textContent = city ? words[3] : '';
    check.hidden = !city;
    source.href = sources[city ? 1 : 0];
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => { city = i; render(); });
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight:(i+1)%3, ArrowLeft:(i+2)%3, Home:0, End:2}[event.key];
      if (next === undefined) return;
      event.preventDefault(); city = next; render(); tabs[next].focus();
    });
  });
  document.addEventListener('gdf-language', render);
  fetch('/guia/previa/conteudo.json').then(response => {
    if (!response.ok) throw new Error('unavailable');
    return response.json();
  }).then(data => {content = data; render();}).catch(() => {
    tabs.slice(1).forEach(tab => {tab.disabled = true;});
  });
})();
