(()=>{'use strict';if(document.getElementById('gdf-theo-launch'))return;
const style = document.createElement('style');
style.textContent = `
#gdf-theo-launch{position:fixed;inset:auto max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) auto;z-index:10010;display:flex;align-items:center;gap:8px;min-height:54px;padding:4px 14px 4px 4px;border:1px solid #ddb36d;border-radius:30px;background:#241a14;color:#fff4de;box-shadow:0 6px 24px #082d4952;cursor:pointer;font:700 .94rem system-ui}
#gdf-theo-launch img,#gdf-theo-head img{width:43px;height:43px;border-radius:50%;object-fit:cover;border:1px solid #ddb36d}
#gdf-theo-panel{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(84px,calc(env(safe-area-inset-bottom) + 66px));z-index:10011;width:min(390px,calc(100vw - 32px));height:min(560px,calc(100dvh - 100px));display:flex;flex-direction:column;overflow:hidden;border-radius:18px;border:1px solid #ddb36d;background:white;box-shadow:0 14px 50px #071b3259;color:#17354c;font:15px system-ui}
#gdf-theo-panel [hidden],#gdf-theo-panel[hidden]{display:none!important}
#gdf-theo-head{position:static;display:flex;align-items:center;gap:12px;padding:12px;background:#241a14;color:#fff;flex:none}
#gdf-theo-head strong{display:block;font-size:17px}
#gdf-theo-head small{color:#f1d299}
#gdf-theo-close{margin-left:auto;flex:none;min-width:44px;min-height:44px;border:0;border-radius:8px;background:none;color:white;font-size:26px;cursor:pointer}
#gdf-theo-messages{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px;background:#f7f0e3}
#gdf-theo-messages p{max-width:94%;margin:0 0 9px;padding:10px 12px;border:1px solid #e4d1b4;border-radius:12px;background:white;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
#gdf-theo-messages p.me{margin-left:auto;background:#efe1cb}
#gdf-theo-form{display:flex;gap:8px;padding:10px;border-top:1px solid #ddd}
#gdf-theo-input{flex:1;min-width:0;min-height:44px;border:1px solid #927358;border-radius:10px;padding:10px;font:16px system-ui}
#gdf-theo-send{padding:0 12px;border:0;border-radius:10px;background:#241a14;color:white;cursor:pointer}
#gdf-theo-send:disabled{opacity:.55;cursor:wait}
#gdf-theo-wa{display:block;text-align:center;padding:12px;color:#075e43;background:#e6f5eb;font-weight:700}
#gdf-theo-panel :focus-visible,#gdf-theo-launch:focus-visible{outline:3px solid #a65a16;outline-offset:2px}
#gdf-theo-close:focus-visible{outline-color:#ffd58c}
#gdf-theo-messages .theo-links{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}
#gdf-theo-messages .theo-links a,#gdf-theo-messages .theo-links button{display:inline-flex;align-items:center;min-height:44px;border:1px solid #cfb997;border-radius:8px;color:#764718;background:white;padding:6px 9px;font:inherit;font-size:.88em;text-decoration:underline;cursor:pointer}
#gdf-theo-messages .theo-links .theo-offer{background:#241a14;color:#fff;border-color:#241a14;text-decoration:none;font-weight:650}
@media(max-width:600px){#gdf-theo-panel{inset:auto 8px max(8px,env(safe-area-inset-bottom)) 8px;width:auto;height:min(620px,calc(100dvh - 16px))}}
`;
document.head.append(style);
const avatar='/assets/jaguarete-avatar.webp', wa='https://wa.me/5545999896000?text='+encodeURIComponent('Olá, Gio! Vim pelo chat Jaguaretê do site e gostaria de atendimento personalizado.');
const launch=document.createElement('button');launch.id='gdf-theo-launch';launch.setAttribute('aria-label','Conversar com Jaguaretê, concierge Jaguaretê Dicas de Foz');launch.type='button';launch.dataset.gdfNoTranslate='true';launch.innerHTML=`<img src="${avatar}" width="43" height="43" alt=""><span>Jaguaretê</span>`;
const panel=document.createElement('section');panel.id='gdf-theo-panel';panel.hidden=true;panel.dataset.gdfNoTranslate='true';panel.setAttribute('aria-label','Chat com Jaguaretê');panel.innerHTML=`<header id="gdf-theo-head"><img src="${avatar}" width="43" height="43" alt=""><span><strong>Jaguaretê | Jaguaretê Dicas de Foz</strong><small>Assistente pessoal do Jaguaretê Dicas de Foz</small></span><button id="gdf-theo-close" type="button" aria-label="Fechar conversa">×</button></header><div id="gdf-theo-messages" role="log" aria-live="polite"></div><a id="gdf-theo-wa" href="${wa}" target="_blank" rel="noopener noreferrer" hidden>Falar com Gio pelo WhatsApp ↗</a><form id="gdf-theo-form"><input id="gdf-theo-input" maxlength="800" placeholder="Pergunte sobre Foz..." aria-label="Sua mensagem" required><button id="gdf-theo-send" type="submit">Enviar</button></form>`;
document.body.append(launch,panel);const messages=panel.querySelector('#gdf-theo-messages'),input=panel.querySelector('#gdf-theo-input');
function say(s,me=false){const p=document.createElement('p');p.textContent=s;if(me)p.className='me';messages.append(p);messages.scrollTop=messages.scrollHeight;return p}
const history = [];
const form = panel.querySelector('form'), send = panel.querySelector('#gdf-theo-send');
const handoff = panel.querySelector('#gdf-theo-wa'), close = panel.querySelector('#gdf-theo-close');
const locales = {
  pt:['Oi! Sou Jaguaretê. Posso ajudar a escolher passeios, combinar os dois lados das Cataratas ou encontrar um programa para hoje. O que você tem em mente?','Pergunte sobre Foz…','Enviar','Pensando na sua pergunta…','A conexão falhou. Tente enviar novamente.','Roteiro de 2 dias','O que fazer com chuva?','Como ir às Cataratas?','Falar com Gio pelo WhatsApp ↗'],
  en:['Hi, I’m Jaguaretê. I can help you choose things to do in Foz, combine both sides of the falls or plan today. What do you have in mind?','Ask about Foz…','Send','Thinking about your question…','The connection failed. Please try sending again.','A 2-day itinerary','What can I do on a rainy day?','How do I get to the falls?','Contact Gio on WhatsApp ↗'],
  es:['¡Hola! Soy Jaguaretê. Puedo ayudarte a elegir paseos en Foz, combinar ambos lados de las Cataratas o armar un plan para hoy. ¿Qué tienes en mente?','Pregunta sobre Foz…','Enviar','Pensando en tu pregunta…','Falló la conexión. Intenta enviarlo otra vez.','Itinerario de 2 días','¿Qué hacer si llueve?','¿Cómo llego a las Cataratas?','Hablar con Gio por WhatsApp ↗']
};
const language = () => (document.documentElement.lang || 'pt').slice(0,2);
const previousName = 'Theo'; // Translation dictionaries retain their existing lookup keys.
const asJaguarete = s => s.replaceAll(previousName,'Jaguaretê');
const words = () => locales[language()] || locales.pt.map((v,i)=>{
  if(i!==0)return window.GDFLocale?.tr(v)||v;
  const key=v.replace('Sou Jaguaretê','Sou o '+previousName);
  const translated=window.GDFLocale?.tr(key);
  return translated&&translated!==key?asJaguarete(translated):v;
});
const welcome = say(words()[0]);
const prompts = document.createElement('div'); prompts.className='theo-links';messages.append(prompts);
let displayedLanguage;
function translate(){
  if(displayedLanguage===language())return;
  displayedLanguage=language();
  const w=words(),t=s=>window.GDFLocale?.tr(s)||s;
  panel.setAttribute('aria-label',asJaguarete(t('Chat com '+previousName)));close.setAttribute('aria-label',t('Fechar conversa'));launch.setAttribute('aria-label',asJaguarete(t('Conversar com '+previousName+', concierge Jaguaretê Dicas de Foz')));
  panel.querySelector('small').textContent=t('Assistente pessoal do Jaguaretê Dicas de Foz');input.setAttribute('aria-label',t('Sua mensagem'));
  welcome.textContent=w[0]; input.placeholder=w[1];send.textContent=w[2];handoff.textContent=w[8];
  prompts.replaceChildren();
  for(const question of w.slice(5,8)){
    const button=document.createElement('button');button.type='button';button.textContent=question;
    button.onclick=()=>{
      input.value=question;
      const focusTarget=matchMedia('(min-width:601px)').matches?input:close;
      focusTarget.focus({preventScroll:true});
      form.requestSubmit();
    };
    prompts.append(button);
  }
}
translate();
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls',panel.id);
function toggle(open){
 panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));
 if(open){if(matchMedia('(min-width:601px)').matches)input.focus();else close.focus({preventScroll:true});}
 else launch.focus({preventScroll:true});
}
launch.onclick=()=>toggle(panel.hidden);close.onclick=()=>toggle(false);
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
 }catch{pending.textContent=words()[4];if(!input.value)input.value=question;handoff.hidden=false;prompts.hidden=false}
 finally{send.disabled=false;messages.scrollTop=messages.scrollHeight}
};
})();
