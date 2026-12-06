(() => {
 'use strict';
 const checkout='https://gdf-guia-de-bolso-aeb.giovanilb1308.chatgpt.site/api/paypal/',wa='https://wa.me/5545999896000';
 const tr=s=>window.GDFLocale?.tr(s)||s;
 function safeStorage(op,k,v){try{return op==='set'?sessionStorage.setItem(k,v):sessionStorage.getItem(k)}catch{return null}}
 async function api(op,body){
   const opts={cache:'no-store',credentials:'omit'};
   if(body)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const r=await fetch(checkout+op,opts);const data=await r.json();
   if(!r.ok)throw Error(data.error||'unavailable');return data;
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
     else draw('Não foi possível confirmar o pagamento. Fale com a Jaguaretê com a referência do pedido.');
   }catch(e){again.hidden=false;draw(e.message==='domestic_brl'?'Pague em reais se a sua conta PayPal é brasileira.':'Não foi possível confirmar o pagamento. Fale com a Jaguaretê com a referência do pedido.')}
   finally{running=false}
 }
 again.onclick=confirm;confirm();
})();
