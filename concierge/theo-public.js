(()=>{'use strict';if(document.getElementById('gdf-theo-launch'))return;
const css=`#gdf-theo-launch{position:fixed;right:18px;bottom:20px;z-index:10010;border:3px solid #d9b76c;border-radius:50%;width:94px;height:94px;padding:0;cursor:pointer;background:#102d4c;box-shadow:0 9px 30px #082d4980;animation:gdfBounce 4s ease-in-out infinite}#gdf-theo-launch img{width:100%;height:100%;border-radius:50%;object-fit:cover}#gdf-theo-tease{position:fixed;right:120px;bottom:46px;z-index:10009;border-radius:18px 18px 3px 18px;background:#102d4c;color:#fff;padding:12px 16px;max-width:220px;font:600 14px system-ui;box-shadow:0 8px 22px #0003}#gdf-theo-panel{position:fixed;right:18px;bottom:126px;z-index:10011;width:min(390px,calc(100vw - 24px));height:min(580px,calc(100dvh - 160px));display:none;flex-direction:column;overflow:hidden;border-radius:20px;border:1px solid #d6b770;background:#fff;box-shadow:0 14px 50px #071b3280;font:15px system-ui;color:#17354c}#gdf-theo-panel.open{display:flex}#gdf-theo-head{background:#102d4c;color:white;padding:15px;display:flex;align-items:center;gap:12px}#gdf-theo-head img{width:52px;height:52px;object-fit:cover;border-radius:50%;border:2px solid #d6b770}#gdf-theo-head strong{display:block;font-size:17px}#gdf-theo-head small{color:#e9d8a5}#gdf-theo-close{margin-left:auto;background:none;border:0;color:white;font-size:26px;cursor:pointer}#gdf-theo-messages{flex:1;overflow:auto;padding:15px;background:#f8f8f5}#gdf-theo-messages p{max-width:91%;background:white;border:1px solid #e5e6e1;padding:10px 12px;border-radius:14px;line-height:1.5;white-space:pre-wrap}#gdf-theo-messages p.me{background:#e1f1eb;margin-left:auto}#gdf-theo-form{display:flex;gap:6px;padding:12px;border-top:1px solid #ddd}#gdf-theo-input{flex:1;min-width:0;border:1px solid #cbd2d4;border-radius:12px;padding:11px;font:inherit}#gdf-theo-send{border:0;border-radius:12px;background:#102d4c;color:white;padding:0 14px;cursor:pointer}#gdf-theo-wa{display:block;text-align:center;padding:11px;color:#075e43;background:#e6f5eb;font-weight:700;text-decoration:none}#gdf-theo-wa:hover{text-decoration:underline}@keyframes gdfBounce{0%,90%,100%{transform:translateY(0)}94%{transform:translateY(-7px)}}@media(max-width:600px){#gdf-theo-launch{width:76px;height:76px;bottom:15px;right:12px}#gdf-theo-tease{right:100px;bottom:30px;font-size:12px}#gdf-theo-panel{right:8px;bottom:104px;height:min(560px,calc(100dvh - 118px))}}@media(prefers-reduced-motion:reduce){#gdf-theo-launch{animation:none}}`;
const style=document.createElement('style');style.textContent=css+`
#gdf-theo-panel [hidden],#gdf-theo-panel[hidden],#gdf-theo-tease[hidden]{display:none!important}
#gdf-theo-panel.open{max-height:calc(100dvh - 34px)}
#gdf-theo-messages{min-height:0;overscroll-behavior:contain}
#gdf-theo-form{padding-bottom:max(10px,env(safe-area-inset-bottom))}
#gdf-theo-input{font-size:16px}
#gdf-theo-messages .theo-links{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}
#gdf-theo-messages .theo-links a,#gdf-theo-messages .theo-links button{border:1px solid #b2c9bd;border-radius:8px;color:#18533f;background:white;padding:6px 9px;font:inherit;font-size:.88em;text-decoration:underline;cursor:pointer}
#gdf-theo-messages .theo-links .theo-offer{background:#163e37;color:#fff;border-color:#163e37;text-decoration:none;font-weight:650}
@media(max-width:600px){#gdf-theo-panel.open{left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:auto;height:min(640px,calc(100dvh - 16px));max-height:calc(100dvh - 16px)}}
`;document.head.append(style);
const avatar='/assets/theo-avatar.webp', wa='https://wa.me/5545999896000?text='+encodeURIComponent('Olá, Gio! Vim pelo Theo do site e gostaria de atendimento personalizado.');
const launch=document.createElement('button');launch.id='gdf-theo-launch';launch.setAttribute('aria-label','Conversar com Theo, concierge Gio de Foz');launch.innerHTML=`<img src="${avatar}" alt="Theo, concierge">`;
const tease=document.createElement('div');tease.id='gdf-theo-tease';tease.textContent='Descubra Foz com o olhar de quem vive aqui. ✨';
const panel=document.createElement('section');panel.id='gdf-theo-panel';panel.dataset.gdfNoTranslate='true';panel.setAttribute('aria-label','Chat com Theo');panel.innerHTML=`<header id="gdf-theo-head"><img src="${avatar}" alt=""><span><strong>Theo | Gio de Foz</strong><small>Assistente pessoal do Gio de Foz</small></span><button id="gdf-theo-close" aria-label="Fechar conversa">×</button></header><div id="gdf-theo-messages" role="log" aria-live="polite"></div><a id="gdf-theo-wa" href="${wa}" target="_blank" rel="noopener noreferrer" hidden>Falar com Gio pelo WhatsApp ↗</a><form id="gdf-theo-form"><input id="gdf-theo-input" maxlength="800" placeholder="Pergunte sobre Foz..." aria-label="Sua mensagem" required><button id="gdf-theo-send" type="submit">Enviar</button></form>`;
document.body.append(launch,tease,panel);const messages=panel.querySelector('#gdf-theo-messages'),input=panel.querySelector('#gdf-theo-input');
function say(s,me=false){const p=document.createElement('p');p.textContent=s;if(me)p.className='me';messages.append(p);messages.scrollTop=messages.scrollHeight;return p}
const history = [];
const form = panel.querySelector('form'), send = panel.querySelector('#gdf-theo-send');
const handoff = panel.querySelector('#gdf-theo-wa'), close = panel.querySelector('#gdf-theo-close');
const locales = {
  pt:['Oi! Sou o Theo. Posso ajudar a escolher passeios, combinar os dois lados das Cataratas ou encontrar um programa para hoje. O que você tem em mente?','Pergunte sobre Foz…','Enviar','Pensando na sua pergunta…','A conexão falhou. Tente enviar novamente.','Roteiro de 2 dias','O que fazer com chuva?','Como ir às Cataratas?','Falar com Gio pelo WhatsApp ↗'],
  en:['Hi, I’m Theo. I can help you choose things to do in Foz, combine both sides of the falls or plan today. What do you have in mind?','Ask about Foz…','Send','Thinking about your question…','The connection failed. Please try sending again.','A 2-day itinerary','What can I do on a rainy day?','How do I get to the falls?','Contact Gio on WhatsApp ↗'],
  es:['¡Hola! Soy Theo. Puedo ayudarte a elegir paseos en Foz, combinar ambos lados de las Cataratas o armar un plan para hoy. ¿Qué tienes en mente?','Pregunta sobre Foz…','Enviar','Pensando en tu pregunta…','Falló la conexión. Intenta enviarlo otra vez.','Itinerario de 2 días','¿Qué hacer si llueve?','¿Cómo llego a las Cataratas?','Hablar con Gio por WhatsApp ↗']
};
const language = () => (document.documentElement.lang || 'pt').slice(0,2);
const words = () => locales[language()] || locales.pt.map(v=>window.GDFLocale?.tr(v)||v);
const welcome = say(words()[0]);
const prompts = document.createElement('div'); prompts.className='theo-links';messages.append(prompts);
let displayedLanguage;
function translate(){
  if(displayedLanguage===language())return;
  displayedLanguage=language();
  const w=words(),t=s=>window.GDFLocale?.tr(s)||s;
  panel.setAttribute('aria-label',t('Chat com Theo'));close.setAttribute('aria-label',t('Fechar conversa'));launch.setAttribute('aria-label',t('Conversar com Theo, concierge Gio de Foz'));
  panel.querySelector('small').textContent=t('Assistente pessoal do Gio de Foz');input.setAttribute('aria-label',t('Sua mensagem'));
  welcome.textContent=w[0]; input.placeholder=w[1];send.textContent=w[2];handoff.textContent=w[8];
  prompts.replaceChildren();
  for(const question of w.slice(5,8)){
    const button=document.createElement('button');button.type='button';button.textContent=question;
    button.onclick=()=>{input.value=question;form.requestSubmit()};prompts.append(button);
  }
}
translate();
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls',panel.id);
function toggle(open){
 panel.classList.toggle('open',open);tease.hidden=open;launch.setAttribute('aria-expanded',String(open));
 if(open){if(matchMedia('(min-width:601px)').matches)input.focus();else close.focus({preventScroll:true});}
 else launch.focus({preventScroll:true});
}
launch.onclick=()=>toggle(!panel.classList.contains('open'));close.onclick=()=>toggle(false);
panel.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const offers=new Set(['/#servicos','/contratar/app.html','/contratar/','/contratar/roteiro.html','/contratar/assessoria.html','/contratar/grupos.html','/contratar/documentos.html','/contratar/momentos.html']);
function addLinks(data){
 const row=document.createElement('div');row.className='theo-links';
 for(const source of (Array.isArray(data.sources)?data.sources:[]).slice(0,3)){
   try{const u=new URL(source.url);if(u.protocol!=='https:')continue;
     const a=document.createElement('a');a.href=u.href;a.textContent=source.label;a.target='_blank';a.rel='noopener noreferrer';row.append(a);
   }catch{}
 }
 if(data.offer&&offers.has(data.offer.url)){
   const a=document.createElement('a');a.href=data.offer.url;a.className='theo-offer';a.textContent=data.offer.label;row.append(a);
 }
 if(row.childElementCount)messages.append(row);
}
form.onsubmit=async event=>{
 event.preventDefault();const question=input.value.trim();
 if(!question||send.disabled)return;
 send.disabled=true;handoff.hidden=true;prompts.hidden=true;input.value='';
 say(question,true);const pending=say(words()[3]);
 try{
   const response=await fetch('/api/theo-public-chat',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({question,history:history.slice(-6),locale:language()}),signal:AbortSignal.timeout(26000)});
   if(!response.ok)throw new Error('chat');
   const data=await response.json();if(typeof data.answer!=='string'||!data.answer.trim())throw new Error('empty');
   pending.textContent=data.answer;addLinks(data);
   if(data.needsHuman){handoff.href=wa;handoff.hidden=false}
   history.push({role:'user',content:question},{role:'assistant',content:data.answer,offer:data.offer?.url});
   if(history.length>12)history.splice(0,history.length-12);
 }catch{pending.textContent=words()[4];if(!input.value)input.value=question}
 finally{send.disabled=false;messages.scrollTop=messages.scrollHeight}
};
})();
