(() => {
  'use strict';
  const names={pt:'Português',en:'English',es:'Español',gn:'Avañe’ẽ',de:'Deutsch',fr:'Français',it:'Italiano',zh:'简体中文',ja:'日本語',ko:'한국어'};
  const originals=new WeakMap(), attrs=new WeakMap(), packs=new Map();
  const clean=text=>text.replace(/\s+/g,' ').trim();
  let language='pt',words={},sequence=0;
  const title=document.title;
  function preferred(){
    try{return new URL(location.href).searchParams.get('lang')||localStorage.getItem('gio-language')||navigator.language.split('-')[0]}catch{return 'pt'}
  }
  function tr(value){
    if(typeof value!=='string'||language==='pt')return value;
    const key=clean(value);if(!key)return value;
    if(words[key])return words[key];
    const sym=key.match(/^(.+?)\s+([→↗×✓])$/);
    if(sym&&words[sym[1]])return words[sym[1]]+' '+sym[2];
    const match=key.match(/^(.+) \| Jaguaretê Dicas de Foz$/);if(match&&words[match[1]])return words[match[1]]+' | Jaguaretê Dicas de Foz';
    return value;
  }
  const excluded='script,style,option[data-native],#gdf-languages,[data-gdf-no-translate],textarea,code';
  function label(node){
    if(!node.parentElement||node.parentElement.closest(excluded))return;
    const seen=originals.get(node);
    const original=seen&&node.nodeValue===seen.rendered?seen.original:node.nodeValue;
    const rendered=tr(original);
    if(rendered!==node.nodeValue)node.nodeValue=rendered;
    originals.set(node,{original,rendered});
  }
  function labelAttrs(el){
    if(el.closest(excluded))return;
    const tracked=attrs.get(el)||{};
    for(const key of ['aria-label','placeholder','alt',...(el.matches('meta[name="description"]')?['content']:[])]){
      if(!el.hasAttribute(key))continue;
      const before=el.getAttribute(key),prev=tracked[key];
      const original=prev&&before===prev.rendered?prev.original:before;
      const rendered=tr(original);
      if(rendered!==before)el.setAttribute(key,rendered);
      tracked[key]={original,rendered};
    }attrs.set(el,tracked);
  }
  function walk(el){if(el.nodeType===3){label(el);return}if(el.nodeType!==1||el.closest(excluded))return;labelAttrs(el);
    const it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    let n;while(n=it.nextNode()){if(n.nodeType===3)label(n);else labelAttrs(n)}
  }
  const obs=new MutationObserver(records=>{obs.disconnect();for(const rec of records){if(rec.type==='characterData')label(rec.target);else if(rec.type==='attributes')labelAttrs(rec.target);else for(const node of rec.addedNodes)walk(node)}watch()});
  function watch(){obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','alt','aria-label']})}
  const nav=document.createElement('div');nav.id='gdf-languages';nav.dataset.gdfNoTranslate='true';
  const sel=document.createElement('select');sel.setAttribute('aria-label','Idioma / Language');
  for(const [code,name] of Object.entries(names)){const option=new Option(name,code);option.lang=code;option.dataset.native='';sel.add(option)}
  const mark=document.createElement('span');mark.textContent='文 / A';mark.setAttribute('aria-hidden','true');nav.append(mark,sel);document.body.prepend(nav);
  const style=document.createElement('style');style.textContent='#gdf-languages{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:5px max(16px,calc((100% - 1190px)/2));background:#10332f;color:#fff5dd;font:14px system-ui}#gdf-languages select{background:#fffaf0;color:#123e3a;border:0;border-radius:6px;padding:6px 10px;font:inherit;max-width:75vw}';document.head.append(style);
  async function choose(l,persist){
    const turn=++sequence; l=Object.hasOwn(names,l)?l:'pt';
    try{
      if(l!=='pt'&&!packs.has(l)){const r=await fetch('/locales/'+l+'.json');if(!r.ok)throw Error();packs.set(l,await r.json())}
      if(turn!==sequence)return; language=l;words=packs.get(l)||{};
    }catch{if(turn!==sequence)return;sel.value=language;return}
    sel.value=language;document.documentElement.lang=language==='zh'?'zh-Hans':language;
    if(persist){try{localStorage.setItem('gio-language',language);const u=new URL(location.href);u.searchParams.set('lang',language);history.replaceState(null,'',u)}catch{}}
    else try{localStorage.setItem('gio-language',language)}catch{}
    obs.disconnect();walk(document.body);const meta=document.querySelector('meta[name="description"]');if(meta)labelAttrs(meta);document.title=tr(title);watch();
    for(const span of document.querySelectorAll('.gdf-money > span')){
      if(!span.dataset.currency){const parts=span.textContent.match(/^(US\$|R\$)\s*([\d,.]+)$/);if(!parts)continue;span.dataset.currency=parts[1]==='US$'?'USD':'BRL';span.dataset.amount=parts[2].replace(/\./g,'').replace(',','.');}
      span.textContent=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:span.dataset.currency,currencyDisplay:'code'}).format(Number(span.dataset.amount));
    }
    for(const a of document.querySelectorAll('a[href^="/invite/"]')){const dst=new URL(a.href);dst.searchParams.set('lang',language);a.href=dst.pathname+dst.search}
    for (const link of document.querySelectorAll('a[data-community-link]')) {
      const destination = new URL(link.href);
      destination.searchParams.set('lang', language);
      link.href = destination.href;
    }
    for (const link of document.querySelectorAll('a[data-guide-link]')) {
      const destination = new URL(link.href);
      destination.searchParams.set('lang', language);
      link.href = destination.origin === location.origin
        ? destination.pathname + destination.search + destination.hash
        : destination.href;
    }
    for (const stamp of document.querySelectorAll('time[data-gdf-promo-time]')) {
      stamp.textContent = new Intl.DateTimeFormat(language, {dateStyle:'medium', timeStyle:'short', timeZone:'America/Sao_Paulo', hour12:false}).format(new Date(stamp.dateTime));
    }
    const sample = document.querySelector('[data-guide-sample]');
    if (sample) {
      const paths = {en:'/en/iguazu-falls-without-a-car/', es:'/es/cataratas-del-iguazu-sin-auto/'};
      sample.href = paths[language] || '/roteiros/foz-sem-carro/';
      sample.hreflang = paths[language] ? language : 'pt';
    }
    const roadGuide = document.querySelector('[data-gdf-road-guide]');
    if (roadGuide) {
      const guides = {
        pt: ['/roteiros/foz-sem-carro/', 'Cataratas sem carro em 3 dias'],
        en: ['/en/iguazu-falls-without-a-car/', 'Iguazu Falls without a car in 3 days'],
        es: ['/es/cataratas-del-iguazu-sin-auto/', 'Cataratas sin auto en 3 días']
      };
      const guideLanguage = guides[language] ? language : 'pt';
      const [path, label] = guides[guideLanguage];
      roadGuide.href = path;
      roadGuide.hreflang = guideLanguage;
      roadGuide.lang = guideLanguage;
      if (roadGuide.textContent !== label) roadGuide.textContent = label;
    }
    document.dispatchEvent(new CustomEvent('gdf-language',{detail:language}));
  }
  window.GDFLocale={tr,get language(){return language}};
  sel.addEventListener('change',()=>choose(sel.value,true));choose(preferred(),false);
})();
