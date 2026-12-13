(() => {
'use strict';
const copy={
 "pt": [
  "Guia do Viajante",
  "De Foz, qual é o seu próximo destino?",
  "Explore três trajetos e compare o custo do ônibus com o de um carro para o seu grupo.",
  "Começar meus 5 minutos",
  "5 minutos por navegador e mais 10 por WhatsApp confirmado. O relógio continua ao sair. Sem cobrança automática.",
  "Comprar guia",
  "Já comprei. Acessar o guia",
  "Seus 5 minutos terminaram",
  "Quer testar por mais 10 minutos?",
  "Quero mais 10 minutos",
  "Envie a mensagem pronta para a Jaguaretê e volte a esta tela. Os 10 minutos só começam após a confirmação.",
  "Enviar pelo WhatsApp",
  "Já enviei. Liberar 10 minutos",
  "A mensagem ainda não chegou. Confira o envio e tente novamente.",
  "Seu teste terminou",
  "Para continuar, compre o guia completo ou recupere sua compra.",
  "Este WhatsApp já usou os 10 minutos.",
  "Tentar novamente",
  "Confira a conexão e permita os cookies do site.",
  "O teste usa um cookie por até um ano. Ao enviar, você compartilha seu número com a Jaguaretê. O teste registra um código protegido para limitar o benefício a uma vez por número.",
  "Teste no navegador"
 ],
 "es": [
  "Guía del Viajero",
  "Desde Foz, ¿cuál es tu próximo destino?",
  "Explorá tres recorridos y compará el costo del colectivo con el de un auto para tu grupo.",
  "Empezar mis 5 minutos",
  "5 minutos por navegador y 10 más por WhatsApp confirmado. El reloj sigue al salir. Sin cobro automático.",
  "Comprar guía",
  "Ya compré. Abrir la guía",
  "Se acabaron tus 5 minutos",
  "¿Querés probar 10 minutos más?",
  "Preparar confirmación",
  "Enviá el mensaje a Jaguaretê y volvé acá. Los 10 minutos empiezan después de confirmar.",
  "Enviar por WhatsApp",
  "Ya envié. Activar 10 minutos",
  "Todavía no recibimos el mensaje. Revisá el envío y volvé a intentar.",
  "Tu prueba terminó",
  "Comprá la guía completa o recuperá tu compra para seguir.",
  "Este WhatsApp ya usó los 10 minutos.",
  "Volver a intentar",
  "Revisá la conexión y permití las cookies del sitio.",
  "Se usa una cookie por un año como máximo. Al enviar, compartís tu número con Jaguaretê. La prueba guarda un código protegido para limitar el beneficio a una vez por número.",
  "Prueba en el navegador"
 ],
 "en": [
  "Traveler’s Guide",
  "Where will you go from Foz?",
  "Explore three routes and compare bus fares with the cost of a car for your group.",
  "Start my 5 minutes",
  "5 minutes per browser and 10 more per confirmed WhatsApp number. Time keeps running when you leave. No automatic charge.",
  "Buy guide",
  "Already paid? Open the guide",
  "Your 5 minutes are up",
  "Want 10 more minutes?",
  "Prepare confirmation",
  "Send the message to Jaguaretê and return here. Your 10 minutes start only after confirmation.",
  "Send via WhatsApp",
  "Message sent. Start 10 minutes",
  "No message received yet. Check that you sent it and try again.",
  "Your trial is over",
  "Buy the full guide or restore your purchase to continue.",
  "This WhatsApp number has used its 10 minutes.",
  "Try again",
  "Check your connection and allow site cookies.",
  "The trial uses a cookie for up to one year. Sending shares your number with Jaguaretê. The trial records a protected code to limit use to once per number.",
  "Browser trial"
 ],
 "fr": [
  "Guide de voyage",
  "Après Foz, où allez-vous ?",
  "Découvrez trois trajets et comparez le prix du bus à celui d’une voiture pour votre groupe.",
  "Commencer mes 5 minutes",
  "5 minutes par navigateur et 10 de plus par numéro WhatsApp confirmé. Le temps continue si vous partez. Aucun débit automatique.",
  "Acheter le guide",
  "Déjà acheté ? Ouvrir le guide",
  "Vos 5 minutes sont écoulées",
  "Vous voulez 10 minutes de plus ?",
  "Préparer la confirmation",
  "Envoyez le message à Jaguaretê puis revenez ici. Les 10 minutes commencent après confirmation.",
  "Envoyer via WhatsApp",
  "Message envoyé. Activer 10 minutes",
  "Message pas encore reçu. Vérifiez l’envoi et réessayez.",
  "Votre essai est terminé",
  "Achetez le guide complet ou restaurez votre achat.",
  "Ce numéro WhatsApp a déjà utilisé ses 10 minutes.",
  "Réessayer",
  "Vérifiez la connexion et autorisez les cookies du site.",
  "Un cookie est utilisé pendant un an au maximum. L’envoi partage votre numéro avec Jaguaretê. L’essai conserve un code protégé pour limiter l’offre à une fois par numéro.",
  "Essai sur navigateur"
 ],
 "it": [
  "Guida del viaggiatore",
  "Da Foz, dove vuoi andare?",
  "Esplora tre percorsi e confronta il costo di autobus e auto per il tuo gruppo.",
  "Inizia i miei 5 minuti",
  "5 minuti per browser e altri 10 per numero WhatsApp confermato. Il tempo scorre anche se esci. Nessun addebito automatico.",
  "Acquista la guida",
  "Già acquistata? Apri la guida",
  "I tuoi 5 minuti sono finiti",
  "Vuoi altri 10 minuti?",
  "Prepara conferma",
  "Invia il messaggio a Jaguaretê e torna qui. I 10 minuti iniziano dopo la conferma.",
  "Invia con WhatsApp",
  "Messaggio inviato. Attiva 10 minuti",
  "Messaggio non ancora ricevuto. Controlla l’invio e riprova.",
  "La prova è finita",
  "Acquista la guida completa o ripristina l’acquisto.",
  "Questo numero WhatsApp ha già usato i 10 minuti.",
  "Riprova",
  "Verifica la connessione e consenti i cookie del sito.",
  "Usiamo un cookie per un massimo di un anno. L’invio comunica il tuo numero a Jaguaretê. La prova registra un codice protetto per limitare il vantaggio a una volta per numero.",
  "Prova nel browser"
 ],
 "de": [
  "Reiseführer",
  "Wohin geht es von Foz aus?",
  "Entdecke drei Strecken und vergleiche Bus- und Autokosten für deine Gruppe.",
  "Meine 5 Minuten starten",
  "5 Minuten pro Browser und 10 weitere pro bestätigter WhatsApp-Nummer. Die Zeit läuft beim Verlassen weiter. Keine automatische Abbuchung.",
  "Reiseführer kaufen",
  "Schon gekauft? Zugang öffnen",
  "Deine 5 Minuten sind um",
  "Noch 10 Minuten testen?",
  "Bestätigung vorbereiten",
  "Sende die Nachricht an Jaguaretê und kehre hierher zurück. Die 10 Minuten starten erst nach der Bestätigung.",
  "Per WhatsApp senden",
  "Gesendet. 10 Minuten starten",
  "Nachricht noch nicht erhalten. Prüfe den Versand und versuche es erneut.",
  "Deine Testzeit ist vorbei",
  "Kaufe den Reiseführer oder stelle deinen Kauf wieder her.",
  "Diese WhatsApp-Nummer hat die 10 Minuten bereits genutzt.",
  "Erneut versuchen",
  "Prüfe die Verbindung und erlaube Cookies.",
  "Ein Cookie wird bis zu ein Jahr genutzt. Mit dem Senden teilst du Jaguaretê deine Nummer mit. Ein geschützter Code begrenzt den Test auf eine Nutzung pro Nummer.",
  "Browsertest"
 ],
 "zh": [
  "旅行指南",
  "从福斯出发，下一站去哪儿？",
  "探索三条路线，为同行旅客比较公交和包车费用。",
  "开始试用 5 分钟",
  "每个浏览器可试用 5 分钟，每个已确认的 WhatsApp 号码可再试用 10 分钟。离开页面后仍计时。不会自动扣费。",
  "购买指南",
  "已购买？打开指南",
  "5 分钟已结束",
  "想再试用 10 分钟吗？",
  "准备确认",
  "向 Jaguaretê 发送预填消息，然后返回此页。确认后才开始 10 分钟计时。",
  "通过 WhatsApp 发送",
  "已发送，开始 10 分钟试用",
  "尚未收到消息，请确认发送后重试。",
  "试用已结束",
  "购买完整指南或恢复购买即可继续。",
  "该 WhatsApp 号码已使用过 10 分钟试用。",
  "重试",
  "请检查网络并允许本站使用 Cookie。",
  "试用 Cookie 最长保存一年。发送消息会与 Jaguaretê 分享您的号码。试用系统记录受保护的代码，确保每个号码只能使用一次。",
  "浏览器试用"
 ],
 "ja": [
  "旅行ガイド",
  "フォスから次はどこへ？",
  "3 つのルートを見て、グループのバス代と車の料金を比べてみましょう。",
  "5 分間の体験を開始",
  "ブラウザごとに 5 分、確認済みの WhatsApp 番号ごとにさらに 10 分。ページを離れても時間は進みます。自動課金はありません。",
  "ガイドを購入",
  "購入済みの方はこちら",
  "5 分経過しました",
  "あと 10 分試しますか？",
  "確認の準備",
  "Jaguaretê にメッセージを送り、ここに戻ってください。確認後に 10 分が始まります。",
  "WhatsApp で送信",
  "送信済み。10 分間を開始",
  "まだ届いていません。送信を確認して再度お試しください。",
  "体験が終了しました",
  "ガイドの購入または購入の復元で続けられます。",
  "この WhatsApp 番号はすでに 10 分の体験を利用しました。",
  "再試行",
  "接続を確認し Cookie を許可してください。",
  "Cookie は最長 1 年間使用します。送信すると番号が Jaguaretê に共有されます。体験を各番号 1 回に制限するため、保護されたコードを保存します。",
  "ブラウザ体験"
 ],
 "ko": [
  "여행 가이드",
  "포스에서 다음 목적지는 어디인가요?",
  "세 가지 경로를 살펴보고 일행의 버스 요금과 차량 비용을 비교하세요.",
  "5분 체험 시작",
  "브라우저당 5분, 확인된 WhatsApp 번호당 추가 10분입니다. 페이지를 떠나도 시간이 흐릅니다. 자동 결제는 없습니다.",
  "가이드 구매",
  "이미 구매하셨나요? 가이드 열기",
  "5분이 지났습니다",
  "10분 더 체험할까요?",
  "확인 준비",
  "Jaguaretê에 메시지를 보내고 여기로 돌아오세요. 확인 후에만 10분이 시작됩니다.",
  "WhatsApp으로 보내기",
  "전송 완료. 10분 시작",
  "메시지를 아직 받지 못했습니다. 전송을 확인하고 다시 시도하세요.",
  "체험이 종료되었습니다",
  "전체 가이드를 구매하거나 구매를 복원하세요.",
  "이 WhatsApp 번호는 이미 10분을 사용했습니다.",
  "다시 시도",
  "연결을 확인하고 사이트 쿠키를 허용하세요.",
  "최대 1년 동안 쿠키를 사용합니다. 메시지를 보내면 Jaguaretê에 번호가 공유됩니다. 번호당 한 번만 사용하도록 보호된 코드를 저장합니다.",
  "브라우저 체험"
 ],
 "gn": [
  "Ñande raperegua",
  "Foz guive, moõpa rehoséta?",
  "Emaña mbohapy tapére ha embojoja mba’yru guasu ha mba’yrumýi repy nde aty peguarã.",
  "Añepyrũ che 5 aravo’i",
  "5 aravo’i peteĩteĩ kundahárape ha 10 aravo’i WhatsApp oñemoañetévare. Aravo osegi resẽramo jepe. Ndojekobrái ijehegui.",
  "Ajogua pe guía",
  "Ajoguáma. Aike",
  "Opáma umi 5 aravo’i",
  "Reipotápa 10 aravo’i avei?",
  "Ambosako’i ñemoañete",
  "Emondo pe marandu Jaguaretême ha ejevy ko’ápe. Oñemoañete rire oñepyrũ umi 10 aravo’i.",
  "Amondo WhatsApp rupive",
  "Amondóma. Añepyrũ 10 aravo’i",
  "Noguahẽi gueteri marandu. Ehecha remondópa ha eha’ã jey.",
  "Opáma nde aravo",
  "Ejogua pe guía térã eike jey rejoguámava reheve.",
  "Ko WhatsApp oiporúma 10 aravo’i.",
  "Aha’ã jey",
  "Ehecha ne ñanduti ha eheja cookies.",
  "Peteĩ cookie ojeporu peteĩ ary peve. Remondóramo, Jaguaretê ohecha nde número. Oñongatu peteĩ kódigo oñeñangarekóva ijeporu hag̃ua peteĩ jeýnte peteĩteĩ númerore.",
  "Kundahára"
 ]
};
const $=id=>document.getElementById(id);
const put=(id,s)=>{$(id).textContent=s};
const canonical='www.jaguaretedicasdefoz.com.br';
if(location.hostname!==canonical && !['localhost','127.0.0.1'].includes(location.hostname)){
 location.replace('https://'+canonical+'/guia/previa/'+location.search);return;
}
const cities=['Foz do Iguaçu','Ciudad del Este','Puerto Iguazú'];
let lang,words,current=null,until=0,wall=0,refresh=0,serial=0,busy=false,mode='ready',timer=0;
const choose=()=>{lang=window.GDFLocale?.language||'pt';words=copy[lang]||copy.pt;put('buy',words[5]);put('badge',words[0]);put('recover',words[6])};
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
 if(ms<=0){clearGuide();call('status');return}
 const secs=Math.ceil(ms/1000);
 put('clock',String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0'));
 if(performance.now()>refresh&&!busy)call('status');
}
function active(data,elapsed){
 const left=data.remaining-elapsed;
 if(left<=0){clearGuide();setTimeout(()=>call('status'),100);return}
 current=data.guide;until=performance.now()+left;wall=Date.now()+left;refresh=performance.now()+30000;
 const {l}=current;if(mode!=='active' && mode!=='away')window.scrollTo(0,0);mode='active';
 $('intro').hidden=true;$('guide').hidden=false;
 put('mode',data.phase===10?'WhatsApp · 10 min':words[20]+' · 5 min');
 for(const [id,k] of Object.entries({how:'how',originLabel:'origin',destLabel:'dest',currencyLabel:'currency',paxLabel:'pax',unitLabel:'unit',carLabel:'carquote',hint:'pricehelp',costTitle:'pricecompare'}))put(id,l[k]);
 route();calculate();clearInterval(timer);timer=setInterval(tick,250);tick();
}
function render(s,checked=false){
 clearGuide();mode=s.state;$('intro').hidden=false;const c=words;
 const pending=mode==='pending',offer=mode==='offer',done=['spent','duplicate'].includes(mode),ready=mode==='ready';
 put('headline',ready?c[1]:done?c[14]:offer||pending?c[7]:c[0]);
 put('summary',ready?c[2]:done?c[15]:offer?c[8]:pending?c[10]:c[18]);
 put('action',ready?c[3]:done?c[5]+' · US$ 99':offer?c[9]:pending?c[12]:c[17]);
 put('terms',ready||offer?c[4]:pending?c[19]:'');
 put('privacy',offer||ready?c[19]:'');
 put('notice',mode==='duplicate'?c[16]:pending&&checked?c[13]:'');
 $('send').hidden=!pending;put('send',c[11]);$('send').removeAttribute('href');
 if(pending)$('send').href='https://wa.me/5545999896000?text='+encodeURIComponent(s.message);
 $('action').before($('send'));$('send').style.marginBottom=pending?'0.8rem':'';
 if(done||offer||pending)window.scrollTo(0,0);
}
async function call(action){
 const token=++serial,start=performance.now();
 $('action').disabled=true;busy=true;
 try{
  const response=await fetch('/api/guia/teste?lang='+lang,{method:'POST',headers:{'X-Guia-Action':action},cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(9000)});
  const data=await response.json();
  if(token!==serial)return;
  if(!response.ok)throw Error();
  if(data.state==='active')active(data,performance.now()-start);
  else render(data,action==='confirm');
 }catch{if(token===serial)render({state:'unavailable'})}
 finally{if(token===serial){busy=false;$('action').disabled=false}}
}
$('action').addEventListener('click',()=>{
 if(busy)return;
 if(mode==='spent'||mode==='duplicate'){document.querySelector('a.buy').click();return}
 call(({ready:'start',offer:'request',pending:'confirm'})[mode]||'status');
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
