(() => {
  const url=new URL(location.href);
  const session=url.searchParams.get('session_id')||url.hash.slice(1);
  const stripe=/^cs_live_[A-Za-z0-9]{8,220}$/.test(session);
  const status=document.getElementById('state'),retry=document.getElementById('retry');
  const install=document.getElementById('install'),recover=document.getElementById('recover');
  const form=document.getElementById('recover-form');
  // Provedores podem incluir referências ou dados de compra na URL de retorno.
  const language=url.searchParams.get('lang');
  const safeLanguage=/^(pt|es|en|gn|de|fr|it|zh|ja|ko)$/.test(language||'')?'?lang='+language:'';
  history.replaceState(null,'',url.pathname+safeLanguage+(stripe?'#'+session:''));
  let attempts=0,timer;
  async function check(details) {
    if(retry.disabled)return;
    clearTimeout(timer);retry.disabled=true;
    try{
      const response=stripe?await fetch('/api/stripe/instalar?session_id='+encodeURIComponent(session),{cache:'no-store'}):
        await fetch('/api/guia/instalar',{method:'POST',body:details||new URLSearchParams(),cache:'no-store',referrerPolicy:'same-origin'});
      const result=await response.json();
      if(response.ok && result.state==='paid' && /^\/invite\/p[a-f0-9]{32}\/[a-f0-9]{64}\/$/.test(result.path)){
        install.href=result.path+'?lang='+encodeURIComponent(document.documentElement.lang.split('-')[0]);
        install.hidden=false;retry.hidden=true;recover.hidden=true;status.textContent='Pagamento confirmado';
      }else if(response.status===202){
        status.textContent='Aguardando a confirmação do pagamento.';
        recover.hidden=stripe;
        if(++attempts<40)timer=setTimeout(()=>check(details),3000);
      }else{
        status.textContent=result.state==='no_ticket'?'Verificar pagamento':'Não foi possível confirmar o pedido.';
        recover.hidden=stripe;
        if(!stripe)recover.open=true;
      }
    }catch{status.textContent='Não foi possível confirmar o pedido.';recover.hidden=stripe;}
    finally{retry.disabled=false;}
  }
  retry.addEventListener('click',()=>{attempts=0;check()});
  form.addEventListener('submit',event=>{event.preventDefault();attempts=0;check(new URLSearchParams(new FormData(form)));});
  check();
})();
