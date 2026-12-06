(()=>{'use strict';const $=id=>document.getElementById(id);let service='',busy=false,ppTicket='';try{ppTicket=sessionStorage.getItem('gdf-paypal-service')||''}catch{}
async function paypalForm(op,data){
 const resp=await fetch('https://gdf-guia-de-bolso-aeb.giovanilb1308.chatgpt.site/api/paypal/'+op,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const value=await resp.json();if(!resp.ok){
   if(resp.status===403&&op==='service-session'){ppTicket='';try{sessionStorage.removeItem('gdf-paypal-service')}catch{}}
   throw Error('Não foi possível confirmar o pagamento. Fale com a Jaguaretê com a referência do pedido.');
 }
 if(op==='verify'){ppTicket=value.ticket;try{sessionStorage.setItem('gdf-paypal-service',ppTicket)}catch{}}return value;
}
async function api(path,method='GET',data){
 if(path==='/api/order/verify'&&typeof data?.pedido==='string'){
   if(/^PP-/i.test(data.pedido.trim()))return paypalForm('verify',{...data,pedido:data.pedido.trim().toUpperCase()});
   ppTicket='';try{sessionStorage.removeItem('gdf-paypal-service')}catch{}
 }
 if(ppTicket&&path==='/api/order/session')return paypalForm('service-session',{ticket:ppTicket});
 if(ppTicket&&path==='/api/selection')return paypalForm('service-save',{ticket:ppTicket,data});
 const r=await fetch(path,{method,credentials:'same-origin',headers:method==='POST'?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store'});let d;try{d=await r.json()}catch{throw Error('Atendimento em configuração. Fale com Gio pelo contato comercial.')}if(!r.ok)throw Error(d.error||'Não foi possível confirmar o pedido.');return d}function lock(){service='';$('details').hidden=true;$('gate').hidden=false;$('result').hidden=true}function unlock(d){$('selection').hidden=false;$('result').hidden=true;service=d.service;$('gate').hidden=true;$('details').hidden=false;$('order').textContent='Pagamento confirmado · Pedido '+d.ref;$('service').value=d.name;$('trip').hidden=service==='K4fYH3z';$('trip').disabled=service==='K4fYH3z';$('status').textContent='';}
$('verify').onsubmit=async e=>{e.preventDefault();if(busy||!e.target.reportValidity())return;busy=true;const b=e.target.querySelector('button');b.disabled=true;$('status').textContent='Consultando seu pedido…';try{const values=Object.fromEntries(new FormData(e.target));unlock(await api('/api/order/verify','POST',values));$('selection').elements.email.value=values.email;}catch(err){lock();$('status').textContent=err.message}finally{b.disabled=false;busy=false}};
const form=$('selection');form.elements.criancas.oninput=()=>{$('ages').hidden=Number(form.elements.criancas.value)===0;form.elements.idades.required=!$('ages').hidden};form.onsubmit=async e=>{e.preventDefault();if(busy||!form.reportValidity())return;const d=Object.fromEntries(new FormData(form));d.confirmacao=form.elements.confirmacao.checked;d.privacidade=form.elements.privacidade.checked;if(service!=='K4fYH3z'&&d.saida<d.chegada){$('status').textContent='Confira as datas de chegada e saída.';return}busy=true;const b=form.querySelector('button');b.disabled=true;$('status').textContent='Conferindo pagamento e preparando mensagem…';try{const r=await api('/api/selection','POST',d);$('whatsapp').href=r.url;$('message').textContent=new URL(r.url).searchParams.get('text');$('result').hidden=false;$('status').textContent=r.notice;form.hidden=true;$('result').scrollIntoView({behavior:'smooth'})}catch(err){$('status').textContent=err.message;if(/Pagamento|Pedido|sessão/.test(err.message))lock()}finally{busy=false;b.disabled=false}};
// Only attraction names are kept locally; contact and accessibility data are not persisted in the browser.
try{const items=JSON.parse(localStorage.getItem('gdf-selection-names')||'[]');if(Array.isArray(items)&&items.length){const names=items.filter(x=>typeof x==='string').slice(0,120);form.elements.preferencias.value='Experiências selecionadas:\n'+names.map(x=>'• '+x).join('\n');if(form.elements.preferencias.value.length>1500)form.elements.preferencias.value=form.elements.preferencias.value.slice(0,1500)}}catch{}
api('/api/order/session').then(unlock).catch(()=>{});
})();
