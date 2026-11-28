(() => {
 'use strict';
 const checkout='https://gdf-guia-de-bolso-aeb.giovanilb1308.chatgpt.site/api/paypal/',wa='https://wa.me/5545999896000';
 const products={app:[99,548.76],roteiro:[9.02,50],assessoria:[35.90,199],consultoria:[53.94,299],grupos:[9.02,50],momentos:[9.02,50],documentos:[9.02,50]};
 const tr=s=>window.GDFLocale?.tr(s)||s;
 function safeStorage(op,k,v){try{return op==='set'?sessionStorage.setItem(k,v):sessionStorage.getItem(k)}catch{return null}}
 async function api(op,body){
   const opts={cache:'no-store',credentials:'omit'};
   if(body)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const r=await fetch(checkout+op,opts);const data=await r.json();
   if(!r.ok)throw Error(data.error||'unavailable');return data;
 }
 const blocked='O pagamento online está em configuração. Fale com a GDF antes de pagar.';
 for(const f of document.querySelectorAll('.gdf-checkout')){
   const p=f.dataset.product,select=f.elements.region,btn=f.querySelector('button'),status=f.querySelector('[data-status]'),amount=f.querySelector('[data-total]');
   let ready=false,sending=false;
   function redraw(){
     const region=select.value,br=region==='br';
     amount.parentNode.hidden=!region;
     if(region)amount.textContent=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:br?'BRL':'USD',currencyDisplay:'code'}).format(products[p][br?1:0]);
     btn.disabled=sending||!ready;
   }
   function unavailable(){status.replaceChildren(document.createTextNode(tr(blocked)+' '));const a=document.createElement('a');a.href=wa;a.textContent=tr('Falar com a GDF');status.append(a)}
   api('config').then(d=>{ready=d.ready===true;if(!ready)unavailable();redraw()}).catch(()=>{unavailable();redraw()});
   select.onchange=redraw;document.addEventListener('gdf-language',()=>{redraw();if(!ready&&status.textContent)unavailable()});
   let last;
   f.onsubmit=async e=>{
     e.preventDefault();if(!ready||sending||!f.reportValidity())return;
     const tag='gdf:paypal:'+p+':'+select.value;
     let attempt=safeStorage('get',tag)||last;
     if(!attempt||!/^[a-f0-9]{32}$/.test(attempt))attempt=crypto.randomUUID().replaceAll('-','');
     safeStorage('set',tag,attempt);last=attempt;sending=true;redraw();status.textContent=tr('Aguardando o PayPal');
     try{
       const result=await api('create',{product:p,region:select.value,lang:document.documentElement.lang.split('-')[0],consent:f.elements.consent.checked,attempt,acceptance:f.dataset.acceptance});
       const target=new URL(result.approval);
       if(target.origin!=='https://www.paypal.com'||target.pathname!=='/checkoutnow')throw Error('invalid');
       location.assign(target.href);
     }catch(err){if(['closed','different_order'].includes(err.message)){last=null;safeStorage('set',tag,'')}status.textContent=tr(err.message==='merchant_unconnected'?blocked:'Não foi possível confirmar o pagamento. Fale com a GDF com a referência do pedido.');sending=false;redraw()}
   };
 }
 const result=document.querySelector('#payment-result');if(!result)return;
 const query=new URLSearchParams(location.search),id=query.get('r'),token=query.get('token');
 const note=document.getElementById('payment-note'),next=document.getElementById('next-step'),again=document.getElementById('recheck');
 let state='',running=false;
 function draw(s){state=s;note.textContent=tr(s)}
 document.addEventListener('gdf-language',()=>{if(state)draw(state)});
 if(query.has('cancel')){draw('Pagamento cancelado. Você pode voltar e tentar novamente.');return}
 if(!/^[a-f0-9]{32}$/.test(id||'')||!/^([A-Z0-9]{10,32})$/.test(token||'')){draw('Voltar à compra');return}
 async function confirm(){
   if(running)return;running=true;again.hidden=true;draw('Aguardando o PayPal');
   try{
     const data=await api('confirm',{attempt:id,token});
     if(data.status==='paid'){
       for(const region of ['br','international'])safeStorage('set','gdf:paypal:'+data.product+':'+region,'');
       draw('Pagamento confirmado');const ref=document.getElementById('purchase-ref');ref.hidden=false;ref.querySelector('strong').textContent=data.ref;
       const app=data.product==='app',lang=document.documentElement.lang.split('-')[0];
       next.href=(app?'/invite/':'/minha-selecao/')+'?lang='+lang;next.textContent=tr(app?'Abrir o aplicativo':'Continuar para o atendimento');next.hidden=false;
       document.getElementById('app-instructions').hidden=!app;
     }else if(data.status==='pending'){again.hidden=false;draw('Aguardando confirmação do PayPal. Você pode consultar novamente.')}
     else draw('Não foi possível confirmar o pagamento. Fale com a GDF com a referência do pedido.');
   }catch(e){again.hidden=false;draw(e.message==='domestic_brl'?'Pague em reais se a sua conta PayPal é brasileira.':'Não foi possível confirmar o pagamento. Fale com a GDF com a referência do pedido.')}
   finally{running=false}
 }
 again.onclick=confirm;confirm();
})();
