(() => {
'use strict';
const copy={
 "pt": {
  "title": "Amostra gratuita e intransferível",
  "headline": "De Foz, qual é o seu próximo destino?",
  "about": "Explore três trajetos e compare o custo do ônibus com o de um carro para o seu grupo.",
  "start": "Começar meus 30 minutos",
  "terms": "Amostra intransferível: um teste por e-mail e navegador, com e-mail válido e sem cobrança automática. O tempo continua correndo se você sair; ao fim dos 30 minutos, trava.",
  "email": "Informe um e-mail válido para começar.",
  "emailUsed": "Este e-mail já usou a amostra. Ela é intransferível: fale com a Jaguaretê pelo WhatsApp para continuar.",
  "buy": "Falar com a Jaguaretê no WhatsApp",
  "recover": "Já comprei. Acessar o guia",
  "finished": "Sua amostra terminou",
  "end": "Os 30 minutos acabaram e a amostra travou. Para continuar com a Jaguaretê cuidando da sua viagem e da sua segurança, fale com a gente pelo WhatsApp.",
  "retry": "Tentar novamente",
  "error": "Confira a conexão e permita os cookies do site.",
  "cookie": "Um cookie deste navegador registra o uso do teste por até um ano."
 },
 "es": {
  "title": "Guía del Viajero",
  "headline": "Desde Foz, ¿cuál es tu próximo destino?",
  "about": "Explorá tres recorridos y compará el costo del colectivo con el de un auto para tu grupo.",
  "start": "Empezar mis 30 minutos",
  "terms": "Una prueba por navegador. Sin registro ni cobro automático. El tiempo sigue corriendo si salís.",
  "buy": "Hablar con Jaguaretê por WhatsApp",
  "recover": "Ya compré. Abrir la guía",
  "finished": "Tu prueba terminó",
  "end": "Recibí la guía completa gratis o recuperá el acceso de una compra anterior.",
  "retry": "Volver a intentar",
  "error": "Revisá la conexión y permití las cookies del sitio.",
  "cookie": "Una cookie recuerda el uso de la prueba en este navegador hasta por un año."
 },
 "en": {
  "title": "Traveler’s Guide",
  "headline": "Where will you go from Foz?",
  "about": "Explore three routes and compare bus fares with the cost of a car for your group.",
  "start": "Start my 5 minutes",
  "terms": "One trial per browser. No sign-up or automatic charge. Time keeps running if you leave.",
  "buy": "Chat with Jaguaretê on WhatsApp",
  "recover": "Already paid? Open the guide",
  "finished": "Your trial is over",
  "end": "Get the full guide for free or restore access to an earlier purchase.",
  "retry": "Try again",
  "error": "Check your connection and allow site cookies.",
  "cookie": "A cookie on this browser remembers your trial for up to one year."
 },
 "fr": {
  "title": "Guide de voyage",
  "headline": "Après Foz, où allez-vous ?",
  "about": "Découvrez trois trajets et comparez le prix du bus à celui d’une voiture pour votre groupe.",
  "start": "Commencer mes 5 minutes",
  "terms": "Un essai par navigateur, sans inscription ni débit automatique. Le temps continue si vous partez.",
  "buy": "Parler à Jaguaretê sur WhatsApp",
  "recover": "Déjà acheté ? Ouvrir le guide",
  "finished": "Votre essai est terminé",
  "end": "Recevez le guide complet gratuitement ou retrouvez l’accès à un achat précédent.",
  "retry": "Réessayer",
  "error": "Vérifiez la connexion et autorisez les cookies du site.",
  "cookie": "Un cookie mémorise cet essai dans ce navigateur pendant un an au maximum."
 },
 "it": {
  "title": "Guida del viaggiatore",
  "headline": "Da Foz, dove vuoi andare?",
  "about": "Esplora tre percorsi e confronta il costo di autobus e auto per il tuo gruppo.",
  "start": "Inizia i miei 5 minuti",
  "terms": "Una prova per browser. Senza registrazione o addebito automatico. Il tempo scorre anche se esci.",
  "buy": "Parla con Jaguaretê su WhatsApp",
  "recover": "Già acquistata? Apri la guida",
  "finished": "La prova è finita",
  "end": "Ricevi la guida completa gratis oppure recupera l’accesso a un acquisto precedente.",
  "retry": "Riprova",
  "error": "Verifica la connessione e consenti i cookie del sito.",
  "cookie": "Un cookie ricorda la prova in questo browser per un massimo di un anno."
 },
 "de": {
  "title": "Reiseführer",
  "headline": "Wohin geht es von Foz aus?",
  "about": "Entdecke drei Strecken und vergleiche Bus- und Autokosten für deine Gruppe.",
  "start": "Meine 5 Minuten starten",
  "terms": "Ein Test pro Browser. Ohne Registrierung oder automatische Abbuchung. Die Zeit läuft beim Verlassen weiter.",
  "buy": "Mit Jaguaretê auf WhatsApp sprechen",
  "recover": "Schon gekauft? Zugang öffnen",
  "finished": "Deine Testzeit ist vorbei",
  "end": "Erhalte den vollständigen Reiseführer kostenlos oder stelle den Zugang zu einem früheren Kauf wieder her.",
  "retry": "Erneut versuchen",
  "error": "Prüfe die Verbindung und erlaube Cookies.",
  "cookie": "Ein Cookie merkt sich die Nutzung in diesem Browser bis zu einem Jahr."
 },
 "zh": {
  "title": "旅行指南",
  "headline": "从福斯出发，下一站去哪儿？",
  "about": "探索三条路线，为同行旅客比较公交和包车费用。",
  "start": "开始试用 30 分钟",
  "terms": "每个浏览器限试用一次，无需注册，不会自动扣费。离开后仍会计时。",
  "buy": "通过 WhatsApp 联系 Jaguaretê",
  "recover": "已购买？打开指南",
  "finished": "试用已结束",
  "end": "免费领取完整指南，或恢复此前购买的访问权限。",
  "retry": "重试",
  "error": "请检查网络并允许本站使用 Cookie。",
  "cookie": "此浏览器通过 Cookie 记录试用状态，最长保存一年。"
 },
 "ja": {
  "title": "旅行ガイド",
  "headline": "フォスから次はどこへ？",
  "about": "3 つのルートを見て、グループのバス代と車の料金を比べてみましょう。",
  "start": "30 分間の体験を開始",
  "terms": "ブラウザごとに 1 回。登録不要で自動課金はありません。ページを離れても時間は進みます。",
  "buy": "WhatsApp で Jaguaretê に相談",
  "recover": "購入済みの方はこちら",
  "finished": "体験が終了しました",
  "end": "完全版ガイドを無料で受け取るか、以前購入したガイドへのアクセスを復元してください。",
  "retry": "再試行",
  "error": "接続を確認し Cookie を許可してください。",
  "cookie": "このブラウザでは Cookie により利用状況を最長 1 年間記録します。"
 },
 "ko": {
  "title": "여행 가이드",
  "headline": "포스에서 다음 목적지는 어디인가요?",
  "about": "세 가지 경로를 살펴보고 일행의 버스 요금과 차량 비용을 비교하세요.",
  "start": "30분 체험 시작",
  "terms": "브라우저당 한 번만 체험할 수 있습니다. 가입과 자동 결제가 없으며 페이지를 나가도 시간은 계속 흐릅니다.",
  "buy": "WhatsApp으로 Jaguaretê와 상담",
  "recover": "이미 구매하셨나요? 가이드 열기",
  "finished": "체험이 종료되었습니다",
  "end": "전체 가이드를 무료로 받거나 이전 구매에 대한 이용 권한을 복원하세요.",
  "retry": "다시 시도",
  "error": "연결을 확인하고 사이트 쿠키를 허용하세요.",
  "cookie": "이 브라우저의 쿠키로 최대 1년간 체험 여부를 기록합니다."
 },
 "gn": {
  "title": "Ñande raperegua",
  "headline": "Foz guive, moõpa rehoséta?",
  "about": "Emaña mbohapy tapére ha embojoja mba’yru guasu ha mba’yrumýi repy nde aty peguarã.",
  "start": "Añepyrũ che 30 aravo’i",
  "terms": "Peteĩ jeýnte káda kundahárape. Natekotevẽi reñemboheraguapy ha ndojekobrái ijehegui. Aravo osegi resẽramo jepe.",
  "buy": "Eñe’ẽ Jaguaretê ndive WhatsApp-pe",
  "recover": "Ajoguáma. Aike",
  "finished": "Opáma nde aravo",
  "end": "Ehupyty pe guía oĩmbáva reiete térã eike jey rejoguámava reheve.",
  "retry": "Aha’ã jey",
  "error": "Ehecha ne ñanduti ha eheja cookies.",
  "cookie": "Peteĩ cookie imandu’a ko jeporúre peteĩ ary peve."
 }
};
const $=id=>document.getElementById(id);
const put=(id,s)=>{$(id).textContent=s};
const canonical='www.jaguaretedicasdefoz.com.br';
if(location.hostname!==canonical && !['localhost','127.0.0.1'].includes(location.hostname)){
 location.replace('https://'+canonical+'/guia/previa/'+location.search);return;
}
const cities=['Foz do Iguaçu','Ciudad del Este','Puerto Iguazú'];
let lang,words,current=null,until=0,wall=0,refresh=0,serial=0,busy=false,mode='ready',timer=0;
const guideName=()=>words.title;
const choose=()=>{
 lang=window.GDFLocale?.language||'pt';
 words=copy[lang]||copy.pt;
 put('buy',words.buy);put('badge',guideName());put('recover',words.recover);
};
function selectCities(){
 for(const name of ['origin','dest'])cities.forEach((s,i)=>$(name).add(new Option(s,String(i))));
}
function node(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
function link(name,url){
 const a=node('a',name);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a;
}
function route(){
 if(!current)return;
 const {l,places,border,check}=current;
 const from=Number($('origin').value),to=Number($('dest').value),p=places[to],panel=$('route');
 panel.replaceChildren(node('h3',p.name),node('p',p.description));
 if(from!==to){
   const key=[from,to].sort().join('');
   panel.append(node('strong',cities[from]+' / '+cities[to]),node('p',from===0?p.tip:l.crossbus),node('p',check),link(l.beforeCross,border[key]));
 }else if(to===0){panel.append(node('p',p.tip))}
 panel.append(node('h3',p.point),node('p',p.leg),node('p',l.return),
   link(l.maps,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.point+', '+cities[to])),
   link(l.source,p.info));
}
function calculate(){
 put('total','');if(!current)return;
 const price=k=>{const s=$(k).value.trim();return /^\d{1,8}([.,]\d{1,2})?$/.test(s)?Math.round(Number(s.replace(',','.'))*100):NaN};
 const people=Number($('pax').value),ticket=price('unit'),car=price('car');
 if(!Number.isInteger(people)||people<1||people>99||!Number.isFinite(ticket+car))return;
 const {l}=current,bus=ticket*people;
 const fmt=new Intl.NumberFormat(lang,{style:'currency',currency:$('currency').value,minimumFractionDigits:2,maximumFractionDigits:2});
 put('total',l.sumfare+' · '+fmt.format(bus/100)+'\n'+l.carquote+' · '+fmt.format(car/100)+'\n'+l.lower+' · '+(bus===car?l.same:bus<car?l.sumfare:l.carquote));
}
function clearGuide(){
 clearInterval(timer);current=null;until=0;wall=0;
 $('guide').hidden=true;$('route').replaceChildren();put('total','');put('clock','');
 for(const id of ['how','hint','costTitle','originLabel','destLabel','currencyLabel','paxLabel','unitLabel','carLabel'])put(id,'');
}
function tick(){
 const ms=Math.min(until-performance.now(),wall-Date.now());
 if(ms<=0){render({state:'spent'});call('status');return}
 const secs=Math.ceil(ms/1000);
 put('clock',String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0'));
 if(performance.now()>refresh&&!busy)call('status');
}
function active(data,elapsed){
 const left=data.remaining-elapsed;
 if(left<=0){render({state:'spent'});return}
 current=data.guide;until=performance.now()+left;wall=Date.now()+left;refresh=performance.now()+30000;
 const {l}=current;if(mode!=='active' && mode!=='away')window.scrollTo(0,0);mode='active';
 $('intro').hidden=true;$('guide').hidden=false;
 put('mode',guideName());
 for(const [id,k] of Object.entries({how:'how',originLabel:'origin',destLabel:'dest',currencyLabel:'currency',paxLabel:'pax',unitLabel:'unit',carLabel:'carquote',hint:'pricehelp',costTitle:'pricecompare'}))put(id,l[k]);
 route();calculate();clearInterval(timer);timer=setInterval(tick,250);tick();
}
function render(s){
 clearGuide();mode=s.state;$('intro').hidden=false;const c=words;
 const done=mode==='spent',ready=mode==='ready';
 put('headline',ready?c.headline:done?c.finished:c.title);
 put('summary',ready?c.about:done?c.end:c.error);
 put('action',ready?c.start:done?c.buy:c.retry);
 put('terms',ready?c.terms:'');
 const ew=$('emailWrap'); if(ew)ew.hidden=!ready;
 put('privacy',ready?c.cookie:'');
 if(done)window.scrollTo(0,0);
}
async function call(action){
 const token=++serial,start=performance.now();
 $('action').disabled=true;busy=true;
 try{
  const email=($('email')?.value||'').trim();
  const response=await fetch('/api/guia/teste?lang='+lang,{method:'POST',headers:{'X-Guia-Action':action,'Content-Type':'application/json'},body:JSON.stringify(action==='start'?{email}:{}),cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(9000)});
  const data=await response.json();
  if(token!==serial)return;
  if(data.state==='email_invalid'||data.state==='email_required'){render({state:'ready'});put('terms',words.email||words.terms);$('email')?.focus();return}
  if(data.state==='email_used'){render({state:'ready'});put('terms',words.emailUsed||words.terms);return}
  if(!response.ok)throw Error();
  if(data.state==='active')active(data,performance.now()-start);
  else render(data);
 }catch{if(token===serial)render({state:'unavailable'})}
 finally{if(token===serial){busy=false;$('action').disabled=false}}
}
$('action').addEventListener('click',()=>{
 if(busy)return;
 if(mode==='spent'){document.querySelector('a.buy').click();return}
 if(mode==='ready'){const input=$('email');if(!input||!input.checkValidity()){put('terms',words.email||words.terms);input?.focus();input?.reportValidity();return}}
 call(mode==='ready'?'start':'status');
});
for(const k of ['origin','dest'])$(k).addEventListener('change',()=>{route();$('unit').value=$('car').value='';calculate()});
for(const k of ['currency','pax','unit','car'])$(k).addEventListener('input',calculate);
document.addEventListener('gdf-language',()=>{choose();call('status')});
function suspend(){if(current||busy){serial++;busy=false;clearGuide();$('intro').hidden=true;mode='away'}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(!busy)call('status')});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',e=>{if(e.persisted)call('status')});
window.addEventListener('offline',()=>{serial++;busy=false;render({state:'unavailable'});$('action').disabled=false});
window.addEventListener('online',()=>call('status'));
selectCities();choose();call('status');
})();
