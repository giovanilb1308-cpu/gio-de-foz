(async()=>{
  const offer=document.querySelector('[data-guia]');
  try {
    const response=await fetch('/api/guia/disponibilidade',{cache:'no-store'});
    if(response.ok && (await response.json()).ready===true){
      offer.querySelector('form').hidden=false;
      offer.querySelector('[data-guia-status]').hidden=true;
    }
  } catch { /* O contato comercial já está visível. */ }
})();
