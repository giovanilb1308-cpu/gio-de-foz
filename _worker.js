// Cloudflare Pages advanced mode. This file runs ONLY on the server.
const enc=new TextEncoder(),API='https://public-api.kiwify.com';
const SERVICES={tIoMAyL:'Roteiro personalizado em PDF',JLvxrCd:'Consultoria turística online',mr2Gpe2:'Assessoria durante a viagem',yaxyUAz:'Grupos e excursões',Nf7KzqU:'Momentos especiais em hotéis',K4fYH3z:'Documentos para Argentina e Paraguai'};
const json=(v,s=200,h={})=>new Response(JSON.stringify(v),{status:s,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
export const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function digest(s){return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
export async function validSignature(raw,sig,key){if(!key||key.length<32||!/^([a-f0-9]{40})$/.test(sig||''))return false;const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-1'},false,['verify']);return crypto.subtle.verify('HMAC',k,Uint8Array.from(sig.match(/../g),x=>parseInt(x,16)),raw)}
let oauth;
async function sale(id,env){
 if(!/^[a-zA-Z0-9-]{6,80}$/.test(id))fail(400,'Pedido inválido.');
 if(!env.KIWIFY_CLIENT_ID||!env.KIWIFY_CLIENT_SECRET||!env.KIWIFY_ACCOUNT_ID)fail(503,'Verificação de pagamento ainda não configurada.');
 if(!oauth||oauth.account!==env.KIWIFY_ACCOUNT_ID||oauth.until<Date.now()){
 const r=await fetch(API+'/v1/oauth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.KIWIFY_CLIENT_ID,client_secret:env.KIWIFY_CLIENT_SECRET}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)fail(503,'Não foi possível consultar o pagamento. Tente novamente mais tarde.');const t=await r.json();if(!t.access_token)fail(503,'Autenticação do pagamento indisponível.');oauth={account:env.KIWIFY_ACCOUNT_ID,token:t.access_token,until:Date.now()+Math.max(0,Math.min(Number(t.expires_in)||3600,345600)-120)*1000};}
 const r=await fetch(API+'/v1/sales/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+oauth.token,'x-kiwify-account-id':env.KIWIFY_ACCOUNT_ID},signal:AbortSignal.timeout(10000)});
 if(r.status===401){oauth=null;fail(503,'Consulta temporariamente indisponível.');}if(!r.ok)fail(r.status===404?403:503,'Não foi possível validar este pedido.');return r.json();
}
function mapProduct(env,id){let map;try{map=JSON.parse(env.KIWIFY_PRODUCTS_JSON||'{}')}catch{fail(503,'Produtos ainda não configurados.')}const code=map[id];if(!SERVICES[code])fail(403,'Este produto não está habilitado para atendimento.');return code;}
async function emailHash(email,env){if(!env.DATA_PEPPER||env.DATA_PEPPER.length<32)fail(503,'Proteção dos dados ainda não configurada.');return digest(env.DATA_PEPPER+':'+String(email).trim().toLowerCase());}
async function verified(order,env){const current=await sale(order.id,env);if(current.status!=='paid'||current.refunded_at)fail(403,'Pagamento pendente, recusado, cancelado ou reembolsado. O formulário permanece bloqueado.');if(current.product?.id!==order.product_id||mapProduct(env,current.product.id)!==order.service||await emailHash(current.customer?.email||'',env)!==order.email_hash)fail(403,'Pedido não validado.');return order;}
async function session(req,env){const token=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-gdf=([a-f0-9]{64})(?:;|$)/)?.[1];if(!token)fail(401,'Confirme seu pedido para continuar.');const s=await env.DB.prepare('SELECT order_id FROM sessions WHERE hash=? AND expires>?').bind(await digest(token),Date.now()).first();if(!s)fail(401,'Sua sessão expirou. Confirme o pedido novamente.');const o=await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(s.order_id).first();if(!o||o.status!=='paid')fail(403,'Pedido indisponível para atendimento.');return verified(o,env);}
async function rate(req,env,max=10,bucket="auth"){const key=await digest(env.DATA_PEPPER+':'+bucket+':'+(req.headers.get('CF-Connecting-IP')||'unknown')+':'+Math.floor(Date.now()/600000));await env.DB.prepare('INSERT INTO limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').bind(key,Date.now()+600000).run();const x=await env.DB.prepare('SELECT count FROM limits WHERE key=?').bind(key).first();if(x.count>max)fail(429,'Muitas tentativas. Aguarde dez minutos.');}
export function validate(d,service){const out={};const text=(k,max,required=false)=>{if(typeof d[k]!=='string'||d[k].length>max||(required&&!d[k].trim()))fail(400,'Confira o campo '+k+'.');out[k]=d[k].trim()};text('nome',150,true);text('whatsapp',30,true);if(!/^\+?[\d ()-]{8,30}$/.test(out.whatsapp)||out.whatsapp.replace(/\D/g,'').length<10)fail(400,'Confira seu WhatsApp com DDD.');text('email',180,true);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email))fail(400,'Confira seu e-mail.');text('preferencias',1500);if(service!=='K4fYH3z'){text('acessibilidade',500);text('chegada',10,true);text('saida',10,true);for(const k of ['chegada','saida'])if(!/^\d{4}-\d{2}-\d{2}$/.test(out[k])||!Number.isFinite(Date.parse(out[k]+'T00:00:00Z'))||new Date(out[k]+'T00:00:00Z').toISOString().slice(0,10)!==out[k])fail(400,'Data inválida.');if(out.saida<out.chegada)fail(400,'A saída precisa ser igual ou posterior à chegada.');for(const [k,min,max] of [['adultos',1,500],['criancas',0,100]]){const n=Number(d[k]);if(d[k]===''||!Number.isInteger(n)||n<min||n>max)fail(400,'Confira a quantidade de '+k+'.');out[k]=n}const ages=String(d.idades||'').split(',').map(x=>x.trim()).filter(Boolean).map(Number);if(ages.length!==out.criancas||ages.some(x=>!Number.isInteger(x)||x<0||x>17))fail(400,'Informe uma idade de 0 a 17 por criança, separada por vírgula.');out.idades=ages;}
 if(d.confirmacao!==true||d.privacidade!==true)fail(400,'Confirme os dados e o aviso de privacidade.');return out;}
export function message(o,d){return ['Jaguaretê Dicas de Foz | Minha seleção','Serviço: '+SERVICES[o.service],'Pedido confirmado: '+o.ref,'Nome: '+d.nome,'WhatsApp: '+d.whatsapp,'E-mail: '+d.email,...(d.chegada?['Chegada: '+d.chegada,'Saída: '+d.saida,'Adultos: '+d.adultos,'Crianças: '+d.criancas,'Idades: '+(d.idades.join(', ')||'Não se aplica'),'Acessibilidade: '+(d.acessibilidade||'Não informado')]:[]),'Preferências e observações: '+(d.preferencias||'Não informado')].join('\n');}
async function body(req){if(Number(req.headers.get('Content-Length')||0)>20000)fail(413,'Dados excedem o limite.');const raw=await req.text();if(raw.length>20000)fail(413,'Dados excedem o limite.');try{return JSON.parse(raw)}catch{fail(400,'Dados inválidos.')}}
const contractPath = '/contratar/contrato-vigente.pdf';
const consultationCheckout = '/contratar/';

async function currentContract(req, env) {
  if (!env.DB || !env.DATA_PEPPER || env.DATA_PEPPER.length < 32 || !env.ASSETS) return null;
  const response = await env.ASSETS.fetch(new Request(new URL('/contratar/contrato.json', req.url)));
  if (!response.ok) return null;
  const contract = await response.json();
  if (contract.aprovado !== true || typeof contract.versao !== 'string' ||
      !contract.versao.trim() || contract.versao.length > 60 ||
      !/^[a-f0-9]{64}$/.test(contract.sha256 || '')) return null;
  return { versao: contract.versao, sha256: contract.sha256, pdf: contractPath };
}

async function consulta(req, env) {
  const isDetails = new URL(req.url).pathname === '/api/consultoria/contrato';
  if (req.method !== (isDetails ? 'GET' : 'POST')) return json({error:'Método inválido.'}, 405);
  if (!isDetails && req.headers.get('Origin') !== new URL(req.url).origin) return json({error:'Origem inválida.'},403);
  const contract = await currentContract(req, env);
  if (isDetails) return json({contrato: contract});
  if (!contract) return json({error:'Consulte o contrato atual com Gio antes de pagar.'}, 503);

  await rate(req, env, 10, 'consultoria');
  const fields = await body(req);
  if (!fields || fields.versao !== contract.versao || fields.sha256 !== contract.sha256) {
    return json({error:'O contrato foi atualizado. Reabra a página para consultar a versão vigente.'},409);
  }
  const {referencia, aceite, nome, email, whatsapp, idioma} = fields;
  if (aceite !== true || !/^GDF-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(referencia || '') ||
      typeof nome !== 'string' || !nome.trim() || nome.length > 150 ||
      typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180 ||
      typeof whatsapp !== 'string' || !/^\+?[\d ()-]{8,30}$/.test(whatsapp) || whatsapp.replace(/\D/g,'').length < 10 ||
      !['pt','en','es','gn','de','fr','it','zh','ja','ko'].includes(idioma)) return json({error:'Confira seus dados e o aceite.'},400);

  const pdf = await env.ASSETS.fetch(new Request(new URL(contract.pdf, req.url)));
  if (!pdf.ok || hex(await crypto.subtle.digest('SHA-256', await pdf.arrayBuffer())) !== contract.sha256) {
    return json({error:'O documento não pôde ser confirmado. Fale com Gio.'},503);
  }
  const receipt = {referencia, nome:nome.trim(), email:email.trim().toLowerCase(), whatsapp:whatsapp.trim(),
    idioma, versao:contract.versao, sha256:contract.sha256, aceite:true, valor_brl:299,valor_usd:53.94, recebido_em:new Date().toISOString()};
  await env.DB.prepare('INSERT OR IGNORE INTO acceptances(reference,data,received) VALUES(?,?,?)')
    .bind(referencia, JSON.stringify(receipt), Date.now()).run();
  const row = await env.DB.prepare('SELECT data FROM acceptances WHERE reference=?').bind(referencia).first();
  if (!row) return json({error:'Não foi possível confirmar o registro do aceite.'},503);
  const saved = JSON.parse(row.data);
  for (const field of ['nome','email','whatsapp','versao','sha256','aceite','idioma']) {
    if (saved[field] !== receipt[field]) return json({error:'Os dados desta referência já foram registrados.'},409);
  }
  return json({recibo:saved, checkout:consultationCheckout});
}

const destination = 'https://www.destino.foz.br/';
const park = 'https://cataratasdoiguacu.com.br/ajuda-e-cuidados/informacoes-gerais/';
const birds = 'https://www.parquedasaves.com.br/';
const itaipu = 'https://turismoitaipu.com.br/';
const landmark = 'https://marcodastresfronteiras.com.br/';
const argentina = 'https://www.argentina.gob.ar/parquesnacionales/nea/parque-nacional-iguazu';
const transit = 'https://www.destino.foz.br/gestao/ofertatur/transporte-publico.html';
const police = 'https://www.gov.br/pf/pt-br/assuntos/passaporte/suporte/duvidas_/inicio/mercosul';
const customs = 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/viagens-internacionais/guia-do-viajante/entrada-no-brasil/bens-do-viajante';
const city = 'https://www.ibge.gov.br/cidades-e-estados/pr/foz-do-iguacu';
const weather = 'https://portal.inmet.gov.br/';
const museum = 'https://www.destino.foz.br/gestao/atrativo/dreams-park-show-museu-de-cera/';
const topics = [
  ['tons de agua|(?:rios?|aguas?).{0,48}(?:cores|tons|colores)|water.{0,30}(?:color|colour)|colores.{0,30}rios','https://www.usgs.gov/water-science-school/science/water-color','USGS · Cor da água',
   'Na confluência, os rios podem chegar com concentrações diferentes de sedimentos em suspensão. A chuva em cada bacia pode modificar a quantidade de terra transportada e o contraste visível. Nenhum dos rios tem cor fixa.',
   'At a confluence, rivers may carry different concentrations of suspended sediment. Rainfall in each basin changes the amount of soil carried downstream, so the visible contrast varies; neither river has a fixed colour.',
   'Al confluir, los ríos pueden traer diferentes concentraciones de sedimentos en suspensión. La lluvia en cada cuenca cambia la cantidad de suelo arrastrado y el contraste visible; ninguno tiene un color fijo.'],
  ['cataratas|quedas|waterfalls?|falls|cataracts?|cascadas|saltos',park,'Cataratas do Iguaçu',
   'No lado brasileiro, o ônibus interno leva do Centro de Visitantes à trilha com vista panorâmica das quedas. Para ver as Cataratas por outro ângulo, reserve um dia separado para os circuitos argentinos.',
   'On the Brazilian side, the park bus takes you from the visitor centre to the panoramic falls trail. Give the Argentine circuits a separate day to see the falls from a different angle.',
   'Del lado brasileño, el autobús del parque une el centro de visitantes con el sendero panorámico. Dedica otro día a los circuitos argentinos para ver los saltos desde otra perspectiva.'],
  ['parque das aves|passar|aves|birds?|p[aá]jaros',birds,'Parque das Aves',
   'O Parque das Aves aproxima você da Mata Atlântica e do trabalho de conservação das aves. Fica perto da entrada brasileira das Cataratas: é uma boa dupla para o mesmo dia, deixando uma pausa entre as visitas.',
   'Parque das Aves introduces you to Atlantic Forest birds and conservation. It is near the Brazilian falls entrance, so you can pair the visits with a break in between.',
   'El Parque das Aves te acerca a las aves del Bosque Atlántico y su conservación. Está cerca de la entrada brasileña de las Cataratas; puedes combinar las visitas con una pausa.'],
  ['itaipu|usina|hidreletrica|hydropower|dam|represa',itaipu,'Turismo Itaipu',
   'Em Itaipu, o passeio panorâmico privilegia a vista externa da barragem. Se o que te interessa é a engenharia por dentro, procure o circuito especial e confira as condições para a idade do seu grupo.',
   'At Itaipu, the panoramic tour focuses on the outside of the dam. For engineering and interior spaces, look at the special circuit and check age requirements for your party.',
   'En Itaipú, el paseo panorámico se centra en el exterior de la represa. Para conocer la ingeniería por dentro, consulta el circuito especial y las condiciones de edad.'],
  ['marco|tres fronteiras|three borders|tres fronteras|encontro dos rios|rios parana|iguacu e parana',landmark,'Marco das Três Fronteiras',
   'Do Marco brasileiro, você vê onde o rio Iguaçu encontra o Paraná e avista Argentina e Paraguai. Chegar antes do entardecer permite acompanhar a mudança da luz. Consulte a programação para escolher o dia.',
   'From the Brazilian landmark you can see where the Iguaçu meets the Paraná, with Argentina and Paraguay in sight. Arriving before dusk gives you time to watch the light change.',
   'Desde el Marco brasileño se ve la confluencia del Iguazú y el Paraná, con Argentina y Paraguay enfrente. Llegar antes del atardecer permite disfrutar el cambio de luz.'],
  ['lado argentino|lado argentino|argentin[ea]|iguazu|garganta do diabo|garganta del diablo|devil.s throat',argentina,'Parque Nacional Iguazú',
   'O lado argentino tem circuitos de passarelas com perspectivas diferentes das quedas. Separe um dia para cruzar a fronteira e caminhar sem pressa. O parque informa quais circuitos estão abertos.',
   'The Argentine park has boardwalk circuits with different views of the falls. Allow a separate day for the crossing and the walks. Check the park for current circuit openings.',
   'El parque argentino ofrece circuitos de pasarelas con distintas vistas de los saltos. Reserva un día para el cruce y los senderos. El parque informa qué circuitos están habilitados.'],
  ['onibus|bus(es)?|transporte|aeroporto|airport|aeropuerto|colectivo|locomocao|deslocamento',transit,'Transporte público de Foz',
   'A linha 120 atende o eixo do aeroporto, Parque das Aves e entrada brasileira das Cataratas. Itaipu e Marco ficam em outros eixos. De onde você vai sair e para onde quer ir?',
   'Bus 120 serves the airport, Parque das Aves and the Brazilian falls entrance. Itaipu and the Three Borders Landmark are on different routes. Where are you starting and where do you want to go?',
   'La línea 120 pasa por el aeropuerto, Parque das Aves y la entrada brasileña de Cataratas. Itaipú y el Marco están en otros recorridos. ¿Desde dónde sales y adónde quieres ir?'],
  ['chuva|chovendo|rain(y|ing)?|lluvia|llueve',museum,'Museu de Cera · Turismo de Foz',
   'Com chuva, o Museu de Cera é uma opção coberta na Avenida das Cataratas. Eu guardaria a visita panorâmica para a melhor janela do dia e evitaria trocar ingressos antes de consultar as condições do atrativo.',
   'For a rainy day, the Wax Museum on Avenida das Cataratas is an indoor option. Save the panoramic views for a clearer spell and check ticket conditions before switching plans.',
   'Con lluvia, el Museo de Cera en la Avenida das Cataratas es una opción cubierta. Guarda los miradores para una mejor ventana y revisa las condiciones antes de cambiar las entradas.'],
  ['criancas?|filhos?|bebe|kids?|children|family|familia|ninos?|peques',birds,'Parque das Aves',
   'Com crianças, eu começaria pelo Parque das Aves, faria uma pausa para almoço e deixaria apenas mais uma visita curta no mesmo dia. Que idade elas têm? Isso muda bastante o ritmo ideal.',
   'With children, I would start at Parque das Aves, pause for lunch and plan just one more short stop. How old are they? That makes a real difference to the pace.',
   'Con niños empezaría por el Parque das Aves, haría una pausa para almorzar y dejaría solo otra visita corta. ¿Qué edades tienen? Eso cambia bastante el ritmo.'],
  ['cadeira de rodas|mobilidade|acessib|wheelchair|accessib|silla de ruedas|accesib',park,'Acessibilidade · Cataratas',
   'Para planejar com mobilidade reduzida, confira com o atrativo o acesso ao embarque, os desníveis e o trecho de passarela que deseja fazer. Qual atração você tem em mente e prefere um trajeto mais curto ou sem escadas?',
   'For reduced mobility, check boarding access, gradients and the specific boardwalk with the attraction. Which place are you considering, and do you need a short route or step-free access?',
   'Para movilidad reducida, comprueba el acceso al embarque, los desniveles y la pasarela concreta con el atractivo. ¿Qué lugar te interesa y necesitas un recorrido corto o sin escaleras?'],
  ['paragua[yi]|ciudad del este|compras|shopping across',customs,'Receita Federal · Guia do viajante',
   'Ciudad del Este fica do outro lado da Ponte da Amizade. Para planejar compras, compare a procedência, guarde os comprovantes e consulte a Receita antes de voltar ao Brasil. Vale separar esse passeio do dia das Cataratas.',
   'Ciudad del Este is across the Friendship Bridge. Check provenance, keep receipts and consult Brazilian customs before returning. Set aside a different day from the falls.',
   'Ciudad del Este está al otro lado del Puente de la Amistad. Compara la procedencia, guarda las facturas y consulta la aduana antes de regresar a Brasil. Conviene separarlo del día de Cataratas.'],
  ['comer|comida|gastronom|restaurante?s?|jantar|dinner|food|eat|cenar|cena',destination,'Turismo de Foz',
   'Para provar sabores da fronteira, eu procuraria peixe de rio, como surubim, ou uma refeição árabe em Foz. Para escolher melhor, você prefere almoço perto de um passeio ou um jantar que seja o programa da noite?',
   'For a taste of the border region, consider river fish such as surubim or an Arab meal in Foz. Would you prefer lunch near an attraction or a dinner that is the evening’s main event?',
   'Para probar sabores de frontera, buscaría pescado de río como el surubí o una comida árabe en Foz. ¿Prefieres almorzar cerca de una visita o hacer de la cena el plan de la noche?'],
  ['hosped|ficar|bairro|hote[il]|hotels?|lodging|stay|aloj|albergar',destination,'Turismo de Foz',
   'Para uma primeira estada, compare o Centro, prático para sair a pé para comer, com o eixo da Avenida das Cataratas, conveniente para quem prioriza o parque e o aeroporto. Você vai estar de carro?',
   'For a first stay, compare downtown for dining on foot with Avenida das Cataratas for access to the park and airport. Will you have a car?',
   'Para una primera estadía, compara el centro, práctico para salir a comer a pie, con la Avenida das Cataratas, conveniente para el parque y el aeropuerto. ¿Tendrás auto?'],
  ['historia|history|municipio|populacao|habitantes|population|poblacion|habitants|geografia',city,'IBGE · Foz do Iguaçu',
   'Foz do Iguaçu fica no oeste do Paraná, junto a Puerto Iguazú, na Argentina, e Ciudad del Este, no Paraguai. O perfil do IBGE reúne os dados do município com o ano de referência.',
   'Foz do Iguaçu is in western Paraná, beside Puerto Iguazú in Argentina and Ciudad del Este in Paraguay. The IBGE city profile lists municipal figures and their reference years.',
   'Foz do Iguaçu está en el oeste de Paraná, junto a Puerto Iguazú y Ciudad del Este. El perfil del IBGE presenta las cifras del municipio y su año de referencia.'],
  ['gratis|gratuit|free|barato|budget|econom|sin gastar',destination,'Turismo de Foz',
   'Para economizar, reserve uma manhã para caminhar pelo centro e conhecer o entorno da Catedral São João Batista. Combine atrativos da mesma região para reduzir o gasto com deslocamentos. Quer priorizar natureza ou cultura?',
   'For a low-cost morning, walk downtown around São João Batista Cathedral. Group nearby attractions to spend less on transport. Would you rather focus on nature or culture?',
   'Para gastar menos, dedica una mañana a caminar por el centro y el entorno de la Catedral São João Batista. Agrupa visitas cercanas para ahorrar en transporte. ¿Prefieres naturaleza o cultura?']
];
const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const topicRules = topics.map(([pattern,url,label,...tips])=>({match:new RegExp('\\b(?:'+pattern+')','i'),url,label,tips}));
const services = [
  ['grupos','grupo|excurs|group','Planejar meu grupo','Plan my group visit','Planear mi grupo',50],
  ['momentos','romant|surpresa|especial|aniversario|proposal|birthday|anniversary|sorpresa','Planejar um momento especial','Plan a special occasion','Planear una ocasión especial',50],
  ['documentos','document|passaport|passport|aduana|alfandega','Conhecer o guia de documentos','See the travel document guide','Ver la guía de documentos',50],
  ['assessoria','assessoria|durante a viagem|apoio durante|during my trip|durante el viaje','Ter apoio durante a viagem','Get support during my trip','Recibir apoyo durante el viaje',199],
  ['','consultoria|videochamada|consultation|videollamada','Conversar sobre a consultoria','Ask about a consultation','Consultar por la asesoría',299],
  ['roteiro','roteiro|itiner|planej|plan(ear|ejar|ning)?|[1-7] (dias?|days?)|pdf','Conhecer o roteiro personalizado','See the personalized itinerary','Ver el itinerario personalizado',50]
];
const languageIndex = {pt:0,en:1,es:2};
function languageFor(q,locale){
 if (/\b(hola|buenos|buenas|quiero|quisiera|cuanto|puedo|donde|tengo|llueve|viajar con ninos|que hacer)\b/.test(q)) return 'es';
 if (/\b(hello|hi|hey|what|which|where|how|can i|should|could|i have|i want|tell me|good morning)\b/.test(q)) return 'en';
 if (/\b(oi|ola|voce|quero|gostaria|quanto|tenho|qual|criancas|passeio|bom dia)\b/.test(q)) return 'pt';
 return locale?.split('-')[0] in languageIndex ? locale.split('-')[0] : 'pt';
}
function isGreeting(q){return /^(?:oi+|ola+|opa|bom dia|boa tarde|boa noite|tudo bem|oi tudo bem|hola|buen[oa]s(?: dias| tardes| noches)?|hi|hello|hey|good (?:morning|afternoon|evening))(?:[ ,!?.]*(?:jaguarete|theo|tudo bem|how are you|que tal))?[ !?.]*$/.test(q)}
function chooseService(q){return services.find(s=>new RegExp('\\b(?:'+s[1]+')').test(q))}
function offerFor(s,i){return s?{label:s[2+i]+' · '+({50:'US$ 9.02 / R$ 50',199:'US$ 35.90 / R$ 199',299:'US$ 53.94 / R$ 299'})[s[5]],url:s[0]?'/contratar/'+s[0]+'.html':'/contratar/'}:null}
function tourPlan(q,i){
 const n = /\b(?:1|um|un|one) (?:dia|day)/.test(q)?1:/\b(?:2|dois|dos|two) (?:dia|day)/.test(q)?2:3;
 const days = [
 ['Dia 1: Cataratas brasileiras pela manhã. Se tiver disposição, encaixe o Parque das Aves na mesma região depois do almoço.','Day 1: Brazilian falls in the morning. If you have the energy, visit nearby Parque das Aves after lunch.','Día 1: Cataratas brasileñas por la mañana. Si tienes energía, visita el cercano Parque das Aves después de almorzar.'],
 ['Dia 2: Itaipu pela manhã e Marco das Três Fronteiras ao entardecer, deixando tempo para atravessar a cidade.','Day 2: Itaipu in the morning and the Three Borders Landmark near sunset, allowing time to cross the city.','Día 2: Itaipú por la mañana y el Marco de las Tres Fronteras al atardecer, con margen para cruzar la ciudad.'],
 ['Dia 3: Reserve o dia para os circuitos argentinos, contando o tempo de fronteira.','Day 3: Leave the day for the Argentine circuits, including border time.','Día 3: Reserva el día para los circuitos argentinos, contando el cruce de frontera.']
 ];
 return days.slice(0,n).map(d=>d[i]).join('\n');
}
function directIntent(q,lang,history) {
 const i=languageIndex[lang], pick=(...items)=>items[i];
 const clean = {answer:'',needsHuman:false,mode:'guide',sources:[],offer:null};
 const reply=(answer,extra={})=>({...clean,answer,...extra});
 if(isGreeting(q)) return reply(pick('Oi! Eu sou Jaguaretê. Se fosse sua primeira manhã em Foz, você preferiria ver as Cataratas, conhecer Itaipu ou descobrir onde comer bem?','Hi! I’m Jaguaretê. For your first morning in Foz, would you rather see the falls, explore Itaipu or find somewhere good to eat?','¡Hola! Soy Jaguaretê. Para tu primera mañana en Foz, ¿preferirías conocer las Cataratas, visitar Itaipú o descubrir dónde comer rico?'));
 if(/^(obrigad[oa]|valeu|thanks|thank you|gracias)[!. ]*$/.test(q)) return reply(pick('De nada! Aproveite Foz. Se mudar algum plano, estou por aqui.','My pleasure! Enjoy Foz. If your plans change, I’m here.','¡Con gusto! Disfruta de Foz. Si cambian tus planes, aquí estoy.'));
 if(/\b(?:falar|conversar|hablar|talk|speak|contact|chamar)\b.{0,28}\b(?:gio|pessoa|humano|person|human|persona|anfitriao)\b|\b(?:quero|preciso de) (?:um )?atendente\b/.test(q)) return reply(pick('Claro. Você pode abrir o WhatsApp do Gio e enviar sua mensagem por lá.','Of course. Open Gio’s WhatsApp and send your message there.','Claro. Puedes abrir el WhatsApp de Gio y enviarle tu mensaje.'),{needsHuman:true,mode:'contact'});
 const last = [...history].reverse().find(h=>h.role==='user'&&!isGreeting(norm(h.content)));
 const follow = /^(?:e |and |y |quanto|que horas|how much|cuanto|e se|what about|com criancas|with kids|con ninos|quero sim|sim|yes|si\b)/.test(q);
 const focus = follow && last ? q+' '+norm(last.content) : q;
 const topicMatch=topicRules.filter(t=>t.match.test(q));
 if(!topicMatch.length&&focus!==q)topicMatch.push(...topicRules.filter(t=>t.match.test(focus)));
 const selected=topicMatch.slice(0,2), sources=selected.map(({url,label})=>({url,label}));
 const declines=/\b(nao (?:quero|pretendo) (?:comprar|pagar|contratar)|sem (?:comprar|pagar)|no quiero (comprar|pagar)|not buying|no paid|free advice)\b/.test(q);
 const svc=declines?null:chooseService(q), explicitPurchase=!declines&&/\b(contratar|comprar|pagar|checkout|book|buy|purchase|contratarlo|adquirir)\b/.test(q);
 const serviceQuestion=/\b(servicos?|services?|servicios?|o que o gio oferece)\b/.test(q);
 const fare=/\b(quanto|custa|preco|price|cost|precio|cuesta|tarifa|valor|ingressos?|tickets?|entradas?|horarios?|abre|fecha|abert[oa]|que horas|opening|schedule|abierto|cierra|disponibilidade|availability|hoy|lotado)\b/.test(q);
 const safety=/\b(emergencia|emergency|urgencia|socorro|assaltad[oa]|acidente|ferid[oa]|injured)\b/.test(q);
 if(safety)return {reply:reply(pick('Se houver perigo imediato no Brasil, procure o atendimento de emergência local. Para eu indicar o serviço adequado, você está no Brasil, na Argentina ou no Paraguai?','If you are in immediate danger, contact local emergency services. Are you in Brazil, Argentina or Paraguay so I can point you to the appropriate service?','Si hay peligro inmediato, busca el servicio de emergencias local. ¿Estás en Brasil, Argentina o Paraguay?')),direct:true};
 if(serviceQuestion) return reply(pick('O Gio monta roteiros em PDF (US$ 9.02 / R$ 50), faz consultoria online de até uma hora (US$ 53.94 / R$ 299) e oferece assessoria durante a viagem (US$ 35.90 / R$ 199). Também há planejamento de grupos, momentos especiais e orientação de documentos. Você quer decidir o que visitar ou ter apoio durante a estada?','Gio offers a custom PDF itinerary (US$ 9.02 / R$ 50), an online consultation of up to an hour (US$ 53.94 / R$ 299) and support during your trip (US$ 35.90 / R$ 199), plus help with groups, special occasions and travel documents. Which part would you like help planning?','Gio ofrece itinerarios en PDF (US$ 9.02 / R$ 50), consultoría en línea de hasta una hora (US$ 53.94 / R$ 299), asistencia durante el viaje (US$ 35.90 / R$ 199) y orientación para grupos, ocasiones especiales y documentos. ¿Qué parte del viaje te gustaría planear?'),{offer:{label:pick('Explorar os serviços','Explore services','Explorar los servicios'),url:'/#servicos'}});
 if(/\b(agora|hoje|amanha|tempo|previsao|weather|forecast|temperatura|pronostico|clima)\b/.test(q) && /\b(temperatura|graus|chove|chover|chuva|rain|weather|forecast|previsao|clima|lluvia|llover|frio|calor)\b/.test(q) && !/\b(fazer|passeio|visitar|to do|hacer|tour|activity)\b/.test(q)){
   return reply(pick('Para saber se vai chover na hora do passeio, consulte a previsão do INMET para Foz do Iguaçu. Se a janela estiver instável, deixe o Museu de Cera como plano coberto e as vistas panorâmicas para a abertura do tempo.','Check the INMET forecast for Foz do Iguaçu for rain near your visit. On an unsettled day, keep the Wax Museum as an indoor option and save panoramic views for a clearer spell.','Consulta el pronóstico del INMET para Foz do Iguaçu para ver si lloverá durante tu visita. Si está inestable, deja el Museo de Cera como opción cubierta.'),{sources:[{label:'INMET',url:weather}]});
 }
 if(/\b(cnh|rg|passaport|passport|document|menor de idade|aduana|alfandega|cota|customs)\b/.test(q)||/\b(documentos|documents)\b/.test(q)){
   const tax=/\b(aduana|alfandega|cota|customs)\b/.test(q);
   return reply(tax?pick('Na volta ao Brasil, a Receita Federal distingue bagagem pessoal de compras sujeitas a declaração. Consulte a regra aplicável ao seu tipo de travessia antes de comprar.','Before returning to Brazil, check the customs rules for your type of crossing and keep your receipts.','Antes de volver a Brasil, consulta las reglas aduaneras para tu tipo de cruce y guarda las facturas.'):pick('Para turismo no Mercosul, a Polícia Federal orienta brasileiros a levar passaporte ou identidade física válida com foto que permita a identificação. A CNH não substitui o documento de viagem. Para menores ou outras nacionalidades, confira as exigências específicas antes da saída.','For Brazilian tourists travelling within Mercosur, the Federal Police advises carrying a passport or valid physical ID with an identifiable photo. Other nationalities and minors have specific requirements.','Para turistas brasileños en el Mercosur, la Policía Federal indica pasaporte o documento de identidad físico válido con foto identificable. Para menores y otras nacionalidades hay requisitos específicos.'),{sources:[{url:tax?customs:police,label:tax?'Receita Federal':'Polícia Federal'}],offer:explicitPurchase?offerFor(services[2],i):null});
 }
 if(fare && selected.length && !(svc && /\b(roteiro em pdf|consultoria|assessoria|grupo do gio)\b/.test(q)))return reply(pick('Para conferir o valor, o horário e as vagas da sua data, abra a página oficial abaixo.','For the price, opening times and slots on your date, use the official page below.','Para consultar el precio, el horario y los cupos de tu fecha, abre la página oficial de abajo.')+' '+selected[0].tips[i],{sources});
 if((svc && (explicitPurchase||fare)) || (explicitPurchase&&!selected.length)){
   const service=svc||chooseService(norm(last?.content))||services[5];
   if(service[0]==='roteiro')return reply(pick('O roteiro em PDF custa US$ 9.02 / R$ 50. O Gio organiza os passeios no seu ritmo e na ordem que faz sentido para a sua estada. Você pode ver o que recebe e escolher se quer seguir.','The custom PDF itinerary is US$ 9.02 / R$ 50. Gio groups visits by area and fits them to your pace, so you know what to do each day.','El itinerario en PDF cuesta US$ 9.02 / R$ 50. Gio agrupa las visitas por zona y las adapta a tu ritmo para que sepas qué hacer cada día.'),{offer:offerFor(service,i)});
   return reply(pick('A página do Gio explica o que está incluído e o valor antes do pagamento.','Gio’s service page explains what is included and the price before payment.','La página de Gio explica lo que incluye el servicio y el precio antes de pagar.'),{offer:offerFor(service,i)});
 }
 const ranged=/\b[4-9] (?:dias?|days?)\b/.test(q);
 const plan=/\b(roteiro|itiner\w*|(?:[1-9]|um|dois|tres|two|three|dos) (?:dias?|days?)|primera vez|first visit|primeira vez)\b/.test(q);
 const relevantOffer=svc||((plan||/\b(personaliz|sob medida)\w*/.test(q))?services[5]:null);
 const offer=offerFor(relevantOffer,i);
 const previousSuggestion=[...history].reverse().find(h=>h.role==='assistant');
 const freshOffer=declines||previousSuggestion?.offer===offer?.url&&!explicitPurchase?null:offer;
 let answer=selected.map(t=>t.tips[i]).join('\n\n');
 if(plan)answer=tourPlan(q,i)+(ranged?'\n'+pick('Nos dias seguintes, alterne uma visita cultural com uma manhã livre ou compras em Ciudad del Este. Qual será a data da viagem?','For the remaining days, alternate a cultural visit with a free morning or shopping in Ciudad del Este. When are you travelling?','Para los demás días, alterna una visita cultural con una mañana libre o compras en Ciudad del Este. ¿Cuándo viajas?'):'');
 if(!answer)answer=pick('Quero acertar na indicação. Você tem o nome do lugar ou pode me contar o que gostaria de fazer em Foz? Posso cruzar isso com o tempo disponível e a região da sua estada.','Could you share the name of the place or what you would like to do in Foz? I can help fit it to the time you have and the area where you are staying.','¿Tienes el nombre del lugar o me cuentas qué te gustaría hacer en Foz? Puedo ayudarte a encajarlo con tu tiempo y la zona donde te alojas.');
 return {research:!plan&&!explicitPurchase&&!selected.length,reply:reply(answer,{sources:plan?[{label:'Cataratas do Iguaçu',url:park},...sources.filter(s=>s.url!==park)].slice(0,3):sources,offer:freshOffer}),direct:false,context:selected.map(t=>t.tips[i]).join(' ')};
}

async function lookupFoz(question,lang){
 const normalized=norm(question);
 if (/@|https?:|\b\d{6,}\b/.test(normalized))return null;
 const stop=new Set('a o as os os de da do das dos e em que quais qual como por porque sobre quem foi tem sua seu com para uma um me fale mais foz iguacu fox iguazu what which where when who why how is are of the a to in about tell me please que como quien donde cual los las una del por para'.split(' '));
 const terms=normalized.match(/[a-z]{3,}/g)?.filter(w=>!stop.has(w)).slice(0,7);
 if(!terms?.length)return null;
 const api=new URL('https://'+lang+'.wikipedia.org/w/api.php');
 api.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:terms.join(' ')+' Foz Iguaçu',gsrlimit:'4',prop:'extracts|info',exintro:'1',explaintext:'1',exsentences:'3',inprop:'url',format:'json',formatversion:'2',redirects:'1'}).toString();
 try{
  const r=await fetch(api,{headers:{'User-Agent':'GioDeFozConcierge/1.0 (https://giodefoz.com.br/; contato@giodefoz.com.br)'},cf:{cacheTtl:3600,cacheEverything:true},signal:AbortSignal.timeout(2200)});
  if(!r.ok)return null;
  const data=await r.json();const pages=(data.query?.pages||[]).sort((a,b)=>a.index-b.index);
  for(const page of pages){
   const extract=(page.extract||'').split(/(?<=[.!?])\s+/)[0].slice(0,550);
   const content=norm(page.title+' '+extract),hit=terms.filter(x=>content.includes(x)).length;
   if(!extract||hit<Math.min(2,terms.length)||!/(iguacu|iguazu|iguassu|itaipu|parana|ciudad del este|triple frontera)/.test(content))continue;
   const url=new URL(page.fullurl);if(url.hostname!==lang+'.wikipedia.org')continue;
   const prefix={pt:'Encontrei esta referência sobre ',en:'Here is a reference on ',es:'Encontré esta referencia sobre '}[lang];
   return {answer:prefix+page.title+':\n“'+extract+'”',sources:[{label:'Wikipedia · '+page.title,url:url.href},{label:'CC BY-SA 4.0',url:'https://creativecommons.org/licenses/by-sa/4.0/'}],mode:'research',needsHuman:false,offer:null};
  }
 }catch{}
 return null;
}

// Keep short bursts from consuming model capacity; the curated guide stays available.
const modelWindows=new Map();
function canGenerate(req){
 const windowId=Math.floor(Date.now()/600000);
 if(modelWindows.get('window')!==windowId){modelWindows.clear();modelWindows.set('window',windowId)}
 const ip='visitor:'+(req.headers.get('CF-Connecting-IP')||'unknown');
 const count=modelWindows.get(ip)||0;
 if(count>=12||modelWindows.size>=5000)return false;
 modelWindows.set(ip,count+1);
 return true;
}
const internationalTheo={"de": {"fallback": "Wähle ein Erlebnis aus oder frage Gio nach deiner Reise.", "app": "App de cuidado e segurança do viajante", "contact": "Jaguaretê kontaktieren"}, "en": {"fallback": "Choose an experience or ask Gio about your trip.", "app": "App de cuidado e segurança do viajante", "contact": "Contact Jaguaretê"}, "es": {"fallback": "Elige una experiencia o pregúntale a Gio sobre tu viaje.", "app": "App de cuidado e segurança do viajante", "contact": "Hablar con Jaguaretê"}, "fr": {"fallback": "Choisissez une expérience ou posez à Gio une question sur votre voyage.", "app": "App de cuidado e segurança do viajante", "contact": "Contacter Jaguaretê"}, "gn": {"fallback": "Eiporavo peteĩ tembiasarã térã eporandu Giópe nde viáhe rehe.", "app": "App de cuidado e segurança do viajante", "contact": "Añe'ẽ Jaguaretê ndive"}, "it": {"fallback": "Scegli un’esperienza o chiedi a Gio informazioni sul tuo viaggio.", "app": "App de cuidado e segurança do viajante", "contact": "Contatta Jaguaretê"}, "ja": {"fallback": "体験を選ぶか、旅行についてGioに相談してください。", "app": "App de cuidado e segurança do viajante", "contact": "Jaguaretêに連絡"}, "ko": {"fallback": "체험을 선택하거나 여행에 관해 Gio에게 문의하세요.", "app": "App de cuidado e segurança do viajante", "contact": "Jaguaretê에 문의"}, "zh": {"fallback": "请选择一项体验，或向Gio咨询你的行程。", "app": "App de cuidado e segurança do viajante", "contact": "联系 Jaguaretê"}};
async function answerVisitor(req,env){
 if(req.method!=='POST')return json({error:'Use POST.'},405);
 const origin=req.headers.get('Origin');
 if(origin && origin!==new URL(req.url).origin)return json({error:'Origem inválida.'},403);
 const raw=await body(req);
 const question=typeof raw?.question==='string'?raw.question.trim():'';
 if(!question||question.length>900)return json({error:'Use uma pergunta de até 900 caracteres.'},400);
 const history=(Array.isArray(raw.history)?raw.history:[]).slice(-6).filter(h=>h&&['user','assistant'].includes(h.role)&&typeof h.content==='string').map(h=>({role:h.role,content:h.content.slice(0,600),offer:typeof h.offer==='string'?h.offer.slice(0,90):null}));
 const requested=String(raw.locale||'pt').split('-')[0];
 const labels=internationalTheo[requested];
 if(!['pt','en','es'].includes(requested)&&labels){
   const fallback={answer:labels.fallback,offer:{url:'/contratar/app.html',label:labels.app+' · amostra gratuita de 30 minutos'},sources:[],needsHuman:false,mode:'local'};
   if(env.AI&&canGenerate(req)){
     try{
       const result=await env.AI.run(env.THEO_AI_MODEL||'@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages:[{role:'system',content:'You are Jaguaretê, concierge of Jaguaretê Dicas de Foz. Answer in this language: '+({gn:'Paraguayan Guarani',de:'German',fr:'French',it:'Italian',zh:'Simplified Chinese',ja:'Japanese',ko:'Korean'})[requested]+'. Answer the actual question about Foz in a few sentences. Verified Jaguaretê offers: the traveler care and safety app has a free, non-transferable 30-minute sample with a valid email, then it locks; online consultation 53.94 / 299; five-day support 35.90 / 199; PDF itinerary, group planning, occasions or document guide 9.02 / 50. For paid services, visitors confirm currency and total on the payment link before paying. Do not claim a payment, booking or real-time safety information. Do not invent external prices or links.'},...history.map(({role,content})=>({role,content})),{role:'user',content:question}],max_tokens:350,temperature:.45});
       if(result?.response?.trim())return json({...fallback,answer:result.response.trim().slice(0,3400),offer:null,mode:'workers-ai'});
     }catch{}
   }
   return json(fallback);
 }
 const q=norm(question),lang=languageFor(q,String(raw.locale||'pt')),intent=directIntent(q,lang,history);
 if(/\b(aeb|aplicativo|aplicacion|travel app|guia de bolso|app do viajante)\b/.test(q)){
   const answer=({pt:'O app de cuidado e segurança do viajante tem uma amostra gratuita e intransferível de 30 minutos, com e-mail válido. Inclui mapas, passeios, transportes e orientações de segurança para os três lados da fronteira.',en:'The traveler care and safety app has a free, non-transferable 30-minute sample with a valid email. It includes maps, experiences, transport and safety information for all three sides of the border.',es:'La app de cuidado y seguridad del viajero tiene una muestra gratuita e intransferible de 30 minutos, con correo válido. Incluye mapas, paseos, transporte e información de seguridad para los tres lados de la frontera.'})[lang];
   return json({answer,offer:{url:'/contratar/app.html',label:'Amostra gratuita do app · 30 minutos'},needsHuman:false,sources:[],mode:'local'});
 }

 if(!intent.reply)return json(intent);
 if(intent.direct)return json(intent.reply);
 const fallback=intent.reply;
 const style='You are Jaguaretê, the local travel concierge of Jaguaretê Dicas de Foz. Answer the actual question about Foz do Iguaçu, its geography, history, food, culture, neighbourhoods, practical travel and the two neighbouring countries. Answer in '+lang+'. Use conversation history for follow-ups. Give useful concrete suggestions first, with one optional question. If asked for N days, cover exactly N. If the visitor asks for free advice, give it freely. When useful, describe the benefit of the matching service in one sentence; the interface adds its verified link. Never repeat a sales pitch or claim scarcity, bookings, messages or guarantees. Do not invent current weather, schedules, legal rules, prices, stock, addresses or links. Do not output URLs; verified sources and offers appear separately. Explain causal questions directly. Distinguish an example from a permanent local condition. Do not assign fixed water colours, current quantities or precise dates unless supported by the provided notes. Be candid when a fact is uncertain. No private or institutional data. Answer in 2–6 short sentences or a brief day-by-day plan.';
 const reference=(intent.context||'')+' '+(fallback.offer?'Optional public service: '+fallback.offer.label:'');
 if(!canGenerate(req))return json(fallback);
 const messages=[{role:'system',content:style+' Verified local notes: '+reference},...history.map(({role,content})=>({role,content})),{role:'user',content:question}];
 if(env.AI && typeof env.AI.run==='function'){
   try{
     const out=await env.AI.run(env.THEO_AI_MODEL||'@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages,max_tokens:430,temperature:0.45});
     if(typeof out?.response==='string'&&out.response.trim())return json({...fallback,answer:out.response.trim().slice(0,3400),mode:'workers-ai'});
   }catch{}
 }
 try{
   const upstream=await fetch('https://gdf-connect.pages.dev/api/theo-public-chat',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://giodefoz.com.br'},body:JSON.stringify({question,history:history.map(({role,content})=>({role,content})),locale:lang}),signal:AbortSignal.timeout(13000)});
   if(upstream.ok){
     const data=await upstream.json();
     if(typeof data.answer==='string'&&data.answer.trim()&&['workers-ai','groq','gemini'].includes(data.mode))return json({...fallback,answer:data.answer.trim().slice(0,3400).replace(/(\b(?:sou(?: o| a)?|soy|I[’']m|I am|my name is|je suis|sono|ich bin|che ha[’']e)\s+)Theo\b/giu,'$1Jaguarete'),mode:data.mode});
   }
 }catch{}
 if(intent.research){const found=await lookupFoz(question,lang);if(found)return json(found)}
 return json(fallback);
}


const paypalOrigin='https://gdf-guia-de-bolso-aeb.giovanilb1308.chatgpt.site';
const bookHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

function bookError(status, error, extraHeaders = {}) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { ...bookHeaders, 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders },
  });
}

async function readBookPayload(req) {
  const limit = 16 * 1024;
  const length = req.headers.get('Content-Length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > limit)) return null;
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const payload = new Uint8Array(limit);
  let used = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return payload.subarray(0, used);
      if (value.byteLength > limit - used) {
        reader.cancel().catch(() => {});
        return null;
      }
      payload.set(value, used);
      used += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}

async function serveBook(req, url) {
  const isPage = /^\/livro\/[0-9a-f]{32}\.html$/.test(url.pathname);
  const isScript = url.pathname === '/livro/device.js';
  const isApi = /^\/livro\/api\/(status|challenge|open|checkout)$/.test(url.pathname);
  if (!isPage && !isScript && !isApi) return bookError(404, 'not_found');
  const methods = isApi ? ['POST'] : ['GET', 'HEAD'];
  if (!methods.includes(req.method)) return bookError(405, 'method', { Allow: methods.join(', ') });

  const target = new URL(url.pathname, paypalOrigin);
  const language = url.searchParams.get('lang');
  if (['pt', 'es', 'en', 'gn', 'de', 'fr', 'zh', 'it', 'ja', 'ko'].includes(language)) {
    target.searchParams.set('lang', language);
  }
  const headers = new Headers({ Accept: isApi ? 'application/json' : isPage ? 'text/html' : '*/*' });
  const options = { method: req.method, headers, redirect: 'manual', cache: 'no-store', signal: req.signal };
  if (isApi) {
    if (req.headers.get('Origin') !== url.origin) return bookError(403, 'origin');
    const contentType = (req.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json') return bookError(415, 'content_type');
    try {
      options.body = await readBookPayload(req);
    } catch {
      return bookError(400, 'invalid_body');
    }
    if (options.body === null) return bookError(413, 'payload_too_large');
    headers.set('Content-Type', 'application/json');
    headers.set('Origin', target.origin);
  }

  try {
    const upstream = await fetch(target.href, options);
    if (upstream.status >= 300 && upstream.status < 400) {
      upstream.body?.cancel().catch(() => {});
      return bookError(502, 'book_unavailable');
    }
    const responseHeaders = new Headers(bookHeaders);
    for (const name of ['Content-Type', 'Content-Security-Policy', 'Retry-After']) {
      if (upstream.headers.has(name)) responseHeaders.set(name, upstream.headers.get(name));
    }
    return new Response(req.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status, headers: responseHeaders,
    });
  } catch {
    return bookError(502, 'book_unavailable');
  }
}

const stripeOffers = new Map([
  ['app', { binding: 'STRIPE_APP_PUBLIC_PAYMENT_LINK', back: '/contratar/app.html' }],
]);

function paymentLink(env, offer) {
  const value = env[offer.binding];
  if (typeof value !== 'string' || !/^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]{8,128}$/.test(value)) return null;
  return value;
}

async function appDelivery(request, url) {
  const route = url.pathname;
  const read = route === '/api/stripe/instalar';
  const method = read ? 'GET' : 'POST';
  const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' };
  if (request.method !== method) return new Response(null, { status: 405, headers: { ...headers, Allow: method } });
  const target = new URL(route, paypalOrigin);
  const options = { method, headers: { Accept:'application/json' }, cache:'no-store', redirect:'error', signal:request.signal };
  if (read) {
    const id = url.searchParams.get('session_id') || '';
    if (!/^cs_live_[A-Za-z0-9]{8,220}$/.test(id)) return new Response(null,{status:400,headers});
    target.searchParams.set('session_id',id);
  } else {
    const signature = request.headers.get('Stripe-Signature');
    if (!signature) return new Response(null,{status:400,headers});
    options.headers['Stripe-Signature'] = signature;
    options.headers['Content-Type'] = 'application/json';
    options.body = request.body;
    options.duplex = 'half';
  }
  try {
    const upstream=await fetch(target,options);
    return new Response(upstream.body,{status:upstream.status,headers:{...headers, 'Content-Type':'application/json'}});
  } catch { return new Response(null,{status:503,headers}); }
}

async function appDeliveryReady() {
  try {
    const response=await fetch(new URL('/api/stripe/app-config',paypalOrigin), {
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(3000)
    });
    return response.ok && (await response.json()).ready===true;
  } catch { return false; }
}

const serviceOffers = new Map([
  ['roteiro', 'tIoMAyL'],
  ['assessoria', 'mr2Gpe2'],
  ['grupos', 'yaxyUAz'],
  ['momentos', 'Nf7KzqU'],
  ['documentos', 'K4fYH3z'],
  ['consultoria', 'JLvxrCd'],
]);

const guideCookie='__Host-gdf-guia';
function guideTicket(request) {
  return (request.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(guideCookie+'='))?.slice(guideCookie.length+1)||'';
}
async function guideDeliveryReady() {
  try {
    const res=await fetch(paypalOrigin+'/api/kiwify/config',{headers:{Accept:'application/json'},redirect:'manual'});
    return res.ok && (await res.json()).ready===true;
  } catch { return false; }
}
async function guidePayment(request,url) {
  const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'};
  const offer=new URL('/contratar/app',url.origin);
  const language=url.searchParams.get('lang');
  if(['pt','en','es','de','fr','gn','it','ja','ko','zh'].includes(language))offer.searchParams.set('lang',language);
  const go=(destination,extra={})=>new Response(null,{status:303,headers:{...headers,...extra,Location:destination}});
  const checkout=url.pathname==='/pagar/app';
  if(checkout && ['GET','HEAD'].includes(request.method))return go(offer.href);
  if(request.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:checkout?'GET, HEAD, POST':'POST'}});
  if(request.headers.get('Origin')!==url.origin)return json({error:'origin'},403);
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/x-www-form-urlencoded')return json({error:'type'},415);
  const raw=await readBookPayload(request);
  if(!raw)return json({error:'size'},413);
  const form=new URLSearchParams(new TextDecoder().decode(raw));
  let ticket=guideTicket(request);
  if(checkout){
    if(form.get('consent')!=='yes' || !await guideDeliveryReady())return go(offer.href);
    if(!/^[a-f0-9]{64}$/.test(ticket))ticket=hex(crypto.getRandomValues(new Uint8Array(32)));
    const live=guideOfferLive(),currency=form.get('promoGDF');
    if(live ? !['BRL','USD'].includes(currency) : currency!==null)return go(offer.href);
    const target=new URL(live?(currency==='BRL'?'https://pay.kiwify.com.br/an55njG':'https://pay.kiwify.com/URn9zlV'):'https://pay.kiwify.com/yfpNneu');
    if(live && currency==='BRL')target.searchParams.set('split','1');
    target.searchParams.set('sck',await digest(ticket));
    return go(target.href,{'Set-Cookie':guideCookie+'='+ticket+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000'});
  }
  const order=form.get('order'),email=form.get('email');
  if(!order && !email && !/^[a-f0-9]{64}$/.test(ticket))return json({state:'no_ticket'},400);
  try {
    const data=order||email?{order,email}:{ticket};
    const res=await fetch(paypalOrigin+'/api/kiwify/instalar',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(data),redirect:'manual'});
    return json(await res.json(),res.status,headers);
  } catch {return json({error:'unavailable'},503);}
}

function outsideBrazil(request) {
  const country = request.cf?.country;
  return typeof country === 'string' && /^[A-Z]{2}$/.test(country) && !['BR', 'XX', 'T1'].includes(country);
}

async function acceptedConsultation(request, env, reference) {
  if (!/^GDF-[a-f0-9-]{36}$/.test(reference || '') || !env.DB) return false;
  const contract = await currentContract(request, env);
  if (!contract) return false;
  const row = await env.DB.prepare('SELECT data FROM acceptances WHERE reference=?').bind(reference).first();
  const receipt = row && JSON.parse(row.data);
  return receipt?.aceite === true && receipt.sha256 === contract.sha256 &&
    receipt.versao === contract.versao && receipt.valor_usd === 53.94 && receipt.valor_brl === 299;
}

async function servicePayment(request, env, url) {
  const slug = url.pathname.match(/^\/pagar\/([a-z]+)\/?$/)?.[1];
  const code = serviceOffers.get(slug);
  const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' };
  if (!code) return new Response(null, { status: 404, headers });
  const offer = new URL(slug === 'consultoria' ? '/contratar/' : '/contratar/' + slug, url.origin);
  const language = url.searchParams.get('lang');
  if (language && ['pt','en','es','gn','de','fr','it','zh','ja','ko'].includes(language)) offer.searchParams.set('lang', language);
  const go = location => new Response(null, { status: 303, headers: { ...headers, Location: location } });
  if (request.method === 'GET' || request.method === 'HEAD') return go(offer.href);
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD, POST' } });
  if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403, headers });
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return new Response(null, { status: 415, headers });
  }
  const bytes = await readBookPayload(request);
  if (!bytes) return new Response(null, { status: 413, headers });
  const form = new URLSearchParams(new TextDecoder().decode(bytes));
  if (form.get('consent') !== 'yes') return go(offer.href);
  if (slug === 'consultoria' && !await acceptedConsultation(request, env, form.get('reference'))) return go(offer.href);
  return go('https://pay.kiwify.com.br/' + code);
}

async function servicePage(request, env) {
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 200 || !response.headers.get('Content-Type')?.includes('text/html')) return response;
  const headers = new Headers(response.headers);
  for (const name of ['ETag','Last-Modified','Content-Length','Content-Encoding']) headers.delete(name);
  headers.set('Cache-Control', 'private, no-store');
  headers.set('Referrer-Policy', 'same-origin');
  headers.set('X-Content-Type-Options','nosniff');
  return new Response(request.method === 'HEAD' ? null : response.body, { headers });
}

async function stripeStorefront(request, env, url) {
  if (['/api/stripe/app-webhook','/api/stripe/instalar'].includes(url.pathname)) return appDelivery(request,url);
  const international = outsideBrazil(request);
  const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' };
  if (url.pathname === '/api/stripe/ofertas' && request.method === 'GET') {
    const available = Object.fromEntries([...stripeOffers].map(([name, offer]) =>
      [name, international && Boolean(paymentLink(env, offer))]));
    if (available.app) available.app = await appDeliveryReady();
    available.livro = false;
    if (international) {
      try {
        const response = await fetch('https://painel.giodefoz.com.br/api/stripe/livraria', {
          headers: { Accept: 'application/json' }, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(3000)
        });
        available.livro = response.ok && (await response.json()).ready === true;
      } catch { /* The book contact link remains available. */ }
    }
    return Response.json({ international, available }, { headers });
  }
  const offer = stripeOffers.get(url.pathname.match(/^\/api\/stripe\/checkout\/([a-z]+)$/)?.[1]);
  if (!offer) return new Response(null, { status: 404, headers });
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } });
  if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403, headers });
  const contentType = request.headers.get('Content-Type')?.split(';')[0];
  if (contentType !== 'application/x-www-form-urlencoded') return new Response(null, { status: 415, headers });
  const payload = await readBookPayload(request);
  if (!payload) return new Response(null, { status: 413, headers });
  const form = new URLSearchParams(new TextDecoder().decode(payload));
  if (form.get('consent') !== 'yes') return new Response(null, { status: 400, headers });
  const back = new URL(offer.back, url.origin);
  back.searchParams.set('pagamento', 'indisponivel');
  const link = international && paymentLink(env, offer);
  const destination = link && await appDeliveryReady() ? link : back.href;
  return new Response(null, { status: 303, headers: { ...headers, Location: destination } });
}

const metricOrigins = new Set(['https://www.jaguaretedicasdefoz.com.br','https://jaguaretedicasdefoz.com.br','https://giodefoz.com.br','https://www.giodefoz.com.br']);
const metricEvents = new Set(['page_view','offer_click','demo_open','checkout_submit','whatsapp_click']);
const metricProducts = new Set(['app','roteiro','assessoria','grupos','momentos','documentos','consultoria','livro','catalogo','outro']);
const metricSources = new Set(['direto','instagram','facebook','telegram','whatsapp','google','organico','indicacao','outro']);
async function storefrontMetric(request,url) {
  const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
  const done=status=>new Response(null,{status,headers});
  if(request.method!=='POST')return done(405);
  if(!metricOrigins.has(url.origin)||request.headers.get('Origin')!==url.origin)return done(403);
  if(request.headers.get('DNT')==='1'||request.headers.get('Sec-GPC')==='1')return done(204);
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return done(415);
  if(Number(request.headers.get('Content-Length'))>1024)return done(413);
  let data;
  try {
    const raw=await readBookPayload(request);
    if(!raw||raw.byteLength>1024)return done(413);
    data=JSON.parse(new TextDecoder().decode(raw));
  } catch {return done(400);}
  if(!data||Array.isArray(data)||typeof data!=='object')return done(400);
  const fields=new Set(['v','place','event','product','lang','source','test']);
  if(Object.keys(data).some(key=>!fields.has(key)))return done(400);
  if(data.test===true)return done(204);
  if(data.v!==2||!['vitrine','contratar','demo'].includes(data.place)||!metricEvents.has(data.event)||!metricProducts.has(data.product)||!metricSources.has(data.source)||!['pt','es','en','gn','de','fr','it','zh','ja','ko'].includes(data.lang))return done(400);
  const payload={v:2,place:data.place,event:data.event,product:data.product,lang:data.lang,source:data.source};
  try {
    const response=await fetch('https://giodefoz.com.br/descobrir/medir',{method:'POST',headers:{'Content-Type':'application/json','Origin':url.origin},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(2500)});
    return done(response.ok?204:502);
  } catch {return done(502);}
}


// Cortesia: e-mail válido + 30 minutos de uso, intransferível, depois trava.
// O relógio e o vínculo (convite + e-mail + navegador) ficam no worker da prévia.
function invitePage(title,body,status=200,extraHeaders={}){
  const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+' | Jaguaretê Dicas de Foz</title><link rel="icon" href="/assets/jaguarete-avatar.webp"><link rel="stylesheet" href="/style.css"></head><body class="offer-page"><main class="offer-wrap"><a class="offer-back" href="/">Jaguaretê Dicas de Foz</a><div class="offer-copy"><p class="kicker">Cortesia · amostra gratuita e intransferível</p><h1>'+title+'</h1>'+body+'</div></main></body></html>';
  return new Response(html,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive',...extraHeaders}});
}
const inviteWhats='<p><a class="btn dark" href="https://wa.me/5545999896000?text=Quero%20continuar%20com%20o%20app%20de%20cuidado%20e%20seguran%C3%A7a%20do%20viajante">Falar com a Jaguaretê no WhatsApp</a></p>';
async function inviteGate(req,env,url){
  const root=url.pathname==='/invite'||url.pathname==='/invite/';
  if(root)return new Response(null,{status:302,headers:{Location:'/contratar/app','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'}});
  const gift=/^\/invite\/(00|0[1-9]|10|[cp][0-9a-f]{32})\/([0-9a-f]{64})\/?$/.exec(url.pathname);
  if(!gift)return invitePage('Convite inválido','<p>Este link de cortesia não é válido. Confira o link que você recebeu ou fale com a Jaguaretê.</p>'+inviteWhats,404);
  if(!['GET','HEAD','POST'].includes(req.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD, POST'}});
  if(!env.GUIA_TRIAL)return invitePage('Cortesia temporariamente indisponível','<p>Tente de novo em alguns minutos ou fale com a Jaguaretê.</p>'+inviteWhats,503);
  const inviteHash=await digest('guia-cortesia-v1:'+gift[1]+'/'+gift[2]);
  let device=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-guia-teste=([a-f0-9]{64})(?:;|$)/)?.[1];
  const setCookie=device?null:'__Host-guia-teste='+hex(crypto.getRandomValues(new Uint8Array(32)))+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000';
  if(!device)device=setCookie.match(/=([a-f0-9]{64});/)[1];
  const cookieHeaders=setCookie?{'Set-Cookie':setCookie}:{};
  const target=new URL('https://app.jaguaretedicasdefoz.com.br/');
  const language=url.searchParams.get('lang');
  if(['pt','es','en','gn','de','fr','zh','it','ja','ko'].includes(language))target.searchParams.set('lang',language);
  // Convite "p" = acesso de quem já comprou (integral, sem trava de 30 min).
  // Demais convites = cortesia/amostra de 30 minutos vinculada a e-mail + aparelho.
  const paid=gift[1].startsWith('p');
  const go=()=>{const headers=new Headers({Location:target.href,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'});
    if(setCookie)headers.append('Set-Cookie',setCookie);
    headers.append('Set-Cookie',appCookie(url,paid?'full':'cortesia',device,inviteHash));
    return new Response(null,{status:302,headers});};
  const form=(msg='')=>invitePage('App de cuidado e segurança do viajante',
    '<p class="offer-description">Você ganhou uma cortesia da Jaguaretê: <strong>30 minutos</strong> de uso do app que cuida de você e da sua segurança na Tríplice Fronteira.</p>'
    +'<p>A cortesia é <strong>intransferível</strong> e fica vinculada ao seu e-mail e a este aparelho. O tempo continua correndo se você sair; ao fim dos 30 minutos, o acesso trava.</p>'
    +'<p>Não enviamos e-mail de confirmação: informe um e-mail válido e o acesso abre na hora, neste aparelho.</p>'
    +(msg?'<p role="alert"><strong>'+msg+'</strong></p>':'')
    +'<form method="post"><label for="email" style="display:block;font-weight:600;margin:.8em 0 .3em">Seu e-mail válido</label>'
    +'<input id="email" name="email" type="email" required autocomplete="email" inputmode="email" placeholder="voce@exemplo.com" style="font:inherit;padding:.7em;width:100%;max-width:26em;box-sizing:border-box;border:1px solid #999;border-radius:.5em">'
    +'<p><button class="btn dark" type="submit">Começar meus 30 minutos</button></p></form>',200,cookieHeaders);
  const spent=()=>invitePage('Sua cortesia terminou',
    '<p>Os 30 minutos acabaram e o acesso travou. Para continuar com a Jaguaretê cuidando da sua viagem e da sua segurança, fale com a gente pelo WhatsApp.</p>'+inviteWhats,200,cookieHeaders);
  const used=()=>invitePage('Cortesia já vinculada',
    '<p>Esta cortesia já foi vinculada a outro e-mail ou aparelho e é intransferível. Se foi você, abra o link no mesmo aparelho e com o mesmo e-mail; senão, fale com a Jaguaretê.</p>'+inviteWhats,200,cookieHeaders);
  async function trial(action,email){
    const res=await env.GUIA_TRIAL.fetch('https://guia.internal/',{method:'POST',body:JSON.stringify({device,action,lang:'pt',email:email||'',invite:inviteHash})});
    if(!res.ok)return {state:'unavailable'};
    return await res.json();
  }
  if(req.method==='POST'){
    // Webviews de apps (ex.: abrir o link dentro de outro aplicativo) nem sempre
    // mandam Origin no POST do formulário. Rejeitar por ausência de Origin
    // derrubava convite válido com "Convite inválido". Só bloqueia origem
    // presente e estranha (CSRF de outro site), aceitando apex e www.
    const origin=req.headers.get('Origin');
    const referer=req.headers.get('Referer')||'';
    const ownOrigins=['https://jaguaretedicasdefoz.com.br','https://www.jaguaretedicasdefoz.com.br',url.origin];
    const originOk=!origin||origin==='null'||ownOrigins.includes(origin)||ownOrigins.some(o=>referer.startsWith(o+'/'));
    if(!originOk)return invitePage('Convite inválido','<p>Confira o link que você recebeu.</p>'+inviteWhats,403,cookieHeaders);
    const formData=await req.formData().catch(()=>null);
    const email=String(formData?.get('email')||'').trim().toLowerCase();
    if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email)||email.length>254)return form('Informe um e-mail válido para começar.');
    const data=await trial('invite',email);
    if(data.state==='active')return go();
    if(data.state==='spent')return spent();
    if(data.state==='email_used')return used();
    if(data.state==='email_invalid')return form('Esse e-mail não parece válido. Confira e tente de novo.');
    return invitePage('Cortesia temporariamente indisponível','<p>Tente de novo em alguns minutos ou fale com a Jaguaretê.</p>'+inviteWhats,503,cookieHeaders);
  }
  if(paid)return go();
  const data=await trial('invite_check');
  if(data.state==='active')return go();
  if(data.state==='spent')return spent();
  if(data.state==='email_used')return used();
  return form();
}


// App migrado para a nossa infra: app.jaguaretedicasdefoz.com.br só abre com
// sessão válida emitida pelo gate (amostra/cortesia de 30 min ou acesso integral
// de quem já comprou). Endereço direto sem sessão cai na página da amostra.
function appCookie(url,type,device,inviteHash){
  const domain=url.hostname.endsWith('jaguaretedicasdefoz.com.br')?'; Domain=.jaguaretedicasdefoz.com.br':'';
  return 'gdf-app=v1.'+type+'.'+device+'.'+inviteHash+'; Path=/'+domain+'; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000';
}
async function appSession(req,env){
  const raw=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)gdf-app=v1\.(amostra|cortesia|full)\.([a-f0-9]{64})\.([a-f0-9]{64}|-)(?:;|$)/);
  if(!raw)return {state:'none'};
  const [,type,device,inviteHash]=raw;
  if(type==='full')return {state:'full'};
  if(!env.GUIA_TRIAL)return {state:'unavailable'};
  const action=type==='cortesia'?'invite_check':'status';
  const res=await env.GUIA_TRIAL.fetch('https://guia.internal/',{method:'POST',body:JSON.stringify({device,action,lang:'pt',email:'',invite:inviteHash==='-'?'':inviteHash})});
  if(!res.ok)return {state:'unavailable'};
  const data=await res.json();
  if(data.state==='active')return {state:'active',remaining:data.remaining};
  return {state:data.state==='spent'?'spent':'none'};
}
async function appGate(req,env,url){
  const session=await appSession(req,env);
  if(url.pathname==='/app/status'){
    if(session.state==='full')return json({state:'full'});
    if(session.state==='active')return json({state:'active',remaining:session.remaining});
    return json({state:session.state},session.state==='unavailable'?503:403);
  }
  if(session.state==='spent'){
    return invitePage('Sua amostra terminou','<p>Os 30 minutos acabaram e o acesso travou. Para continuar com a Jaguaretê cuidando da sua viagem e da sua segurança, fale com a gente pelo WhatsApp.</p>'+inviteWhats);
  }
  if(session.state!=='active'&&session.state!=='full'){
    return new Response(null,{status:302,headers:{Location:'https://www.jaguaretedicasdefoz.com.br/contratar/app','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'}});
  }
  const path=url.pathname==='/'?'/app/index.html':url.pathname;
  if(!path.startsWith('/app/')&&path!=='/assets/jaguarete-avatar.webp'&&path!=='/assets/jaguarete-cataratas-capa.webp'){
    return new Response(null,{status:302,headers:{Location:'https://app.jaguaretedicasdefoz.com.br/','Cache-Control':'private, no-store'}});
  }
  const assetUrl=new URL(path,url.origin);
  const res=await env.ASSETS.fetch(new Request(assetUrl,{method:req.method,headers:req.headers}));
  const headers=new Headers(res.headers);
  headers.set('Cache-Control','private, no-store');
  headers.set('Referrer-Policy','no-referrer');
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
  return new Response(req.method==='HEAD'?null:res.body,{status:res.status,headers});
}

// Isolated free preview. Never forward a paid session, order, or supplied phone number.
async function previewAccess(req,env,url){
  const site='https://www.jaguaretedicasdefoz.com.br';
  if(url.origin!==site || req.headers.get('Origin')!==site)return json({state:'invalid'},403);
  if(req.method!=='POST')return json({state:'invalid'},405);
  const action=req.headers.get('X-Guia-Action'),lang=url.searchParams.get('lang');
  if(!['status','start'].includes(action)||!/^(pt|es|en|gn|de|it|fr|zh|ja|ko)$/.test(lang||''))return json({state:'invalid'},400);
  if(!env.GUIA_TRIAL)return json({state:'unavailable'},503);
  const id=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-guia-teste=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!id){
    if(action!=='status')return json({state:'cookies'},409);
    const browser=hex(crypto.getRandomValues(new Uint8Array(32)));
    return json({state:'ready'},200,{'Set-Cookie':'__Host-guia-teste='+browser+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000'});
  }
  let email='';
  if(action==='start'){
    try{ const data=await req.json(); email=typeof data?.email==='string'?data.email.trim().toLowerCase():''; }catch{ email=''; }
    if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email)||email.length>254)return json({state:'email_invalid'},400);
  }
  const res=await env.GUIA_TRIAL.fetch('https://guia.internal/',{method:'POST',body:JSON.stringify({device:id,action,lang,email})});
  if(!res.ok)return json({state:'unavailable'},503);
  const data=await res.json();
  const extra=data.state==='active'?{'Set-Cookie':appCookie(url,'amostra',id,'-')}:{};
  return json(data,200,extra);
}

const pagesGDFOriginal = {async fetch(req,env){const url=new URL(req.url);try{
 if(url.hostname==='app.jaguaretedicasdefoz.com.br')return await appGate(req,env,url);
 if(url.pathname==='/api/guia/teste')return await previewAccess(req,env,url);
 if(url.pathname==='/api/metricas')return await storefrontMetric(req,url);
 if(url.pathname==='/pagar/app' || url.pathname==='/api/guia/instalar')return await guidePayment(req,url);
 if(url.pathname==='/api/guia/disponibilidade' && req.method==='GET')return json({ready:await guideDeliveryReady()});
 if (url.pathname.startsWith('/pagar/')) return servicePayment(req, env, url);
 const servicePath = url.pathname.match(/^\/contratar\/(?:([a-z]+?)(?:\.html)?)?\/?$/);
 if (servicePath && ['GET', 'HEAD'].includes(req.method) &&
     (!servicePath[1] || servicePath[1] === 'index' || servicePath[1] === 'app' || serviceOffers.has(servicePath[1]))) {
   return servicePage(req, env);
 }
 if(url.pathname.startsWith('/api/stripe/'))return await stripeStorefront(req,env,url);
 if(url.pathname==='/livro'||url.pathname.startsWith('/livro/'))return serveBook(req,url);

 if(url.pathname==='/gestao/paypal')return Response.redirect(paypalOrigin+'/gestao/paypal',302);
 if(url.pathname.startsWith('/api/paypal/')){
   const op=url.pathname.slice(12);
   if(!['config','create','confirm','webhook'].includes(op))return json({error:'missing'},404);
   if(req.method!==(op==='config'?'GET':'POST'))return json({error:'method'},405);
   if(['create','confirm'].includes(op)&&req.headers.get('Origin')!==url.origin)return json({error:'origin'},403);
   return new Response(null,{status:307,headers:{Location:paypalOrigin+'/api/paypal/'+op,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
 }
 if(url.pathname==='/api/consultoria/conferir'&&req.method==='POST'){
   const b = await body(req);
   return json({ valid: await acceptedConsultation(req, env, b.reference) });
 }
 if(url.pathname==='/invite'||url.pathname.startsWith('/invite/')){
   return await inviteGate(req,env,url);
 }

 const internal = ['/README.md', '/DEPLOY.md', '/.github', '/database', '/scripts'];
 if (internal.some(path => url.pathname === path || url.pathname.startsWith(path + '/'))) return new Response('Not found', {status:404});
 if(!url.pathname.startsWith('/api/')){if(/\/(?:setup|schema|wrangler)|\.sql$|^\/_worker/.test(url.pathname))return new Response('Not found',{status:404});const res=await env.ASSETS.fetch(req);const headers=new Headers(res.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Content-Type-Options','nosniff');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');if(url.pathname.startsWith('/minha-selecao'))headers.set('Cache-Control','no-store');return new Response(res.body,{status:res.status,headers});}
 if(url.pathname==='/api/theo/status' && req.method==='GET'){
  return json({guide:true,model:typeof env.AI?.run==='function'});
 }
 if(url.pathname==='/api/theo-public-chat')return await answerVisitor(req,env);
 if(url.pathname==='/api/acceptance'||url.pathname==='/api/consultoria/contrato')return await consulta(req,env);
 if(!env.DB)fail(503,'Atendimento pós-compra ainda em configuração. Fale com Gio pelo contato comercial.');
 if(['/api/kiwify/webhook','/api/kiwify/test-webhook'].includes(url.pathname)&&req.method==='POST'){
 const raw=await req.arrayBuffer();if(raw.byteLength>100000)fail(413,'Payload excessivo.');if(!await validSignature(raw,url.searchParams.get('signature'),env.KIWIFY_WEBHOOK_TOKEN))fail(401,'Assinatura inválida.');if(url.pathname==='/api/kiwify/test-webhook'){if(env.ALLOW_WEBHOOK_TEST!=='true')fail(404,'Indisponível.');return json({signature_verified:true,stored:false,payment_unlocked:false});}let e;try{e=JSON.parse(new TextDecoder().decode(raw))}catch{fail(400,'JSON inválido.');}
 const states={order_approved:'paid',order_rejected:'refused',order_refunded:'refunded',chargeback:'chargedback',pix_created:'waiting_payment',billet_created:'waiting_payment',order_canceled:'canceled'};const status=states[e.webhook_event_type];if(!status)return json({ignored:true});if(e.order_status!==status||!e.order_id||!e.Product?.product_id||!e.Customer?.email)fail(400,'Evento incompleto.');const service=mapProduct(env,e.Product.product_id),eh=await emailHash(e.Customer.email,env),id=e.order_id+':'+e.webhook_event_type;
 // Terminal revocations are sticky. Replayed approvals can never restore access.
 await env.DB.batch([env.DB.prepare(`INSERT INTO orders(id,ref,email_hash,product_id,service,status,updated) SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM events WHERE id=?) ON CONFLICT(id) DO UPDATE SET status=CASE WHEN orders.status IN ('refunded','chargedback','canceled') THEN orders.status WHEN excluded.status='waiting_payment' AND orders.status='paid' THEN orders.status ELSE excluded.status END,updated=excluded.updated`).bind(e.order_id,e.order_ref||e.order_id,eh,e.Product.product_id,service,status,Date.now(),id),env.DB.prepare('INSERT OR IGNORE INTO events(id,received) VALUES(?,?)').bind(id,Date.now())]);return json({received:true});}
 if(!['POST','GET'].includes(req.method))fail(405,'Método inválido.');if(req.method==='POST'&&req.headers.get('Origin')!==url.origin)fail(403,'Origem inválida.');

 if(url.pathname==='/api/order/verify'&&req.method==='POST'){await rate(req,env);const d=await body(req);if(typeof d.pedido!=='string'||d.pedido.length>80||typeof d.email!=='string'||d.email.length>180)fail(400,'Confira pedido e e-mail.');const orders=await env.DB.prepare('SELECT * FROM orders WHERE (id=? OR ref=?) AND email_hash=?').bind(d.pedido.trim(),d.pedido.trim(),await emailHash(d.email,env)).all();if(orders.results.length!==1)fail(403,'Pedido não localizado ou ainda não confirmado. Confira a referência e o e-mail da compra.');const o=orders.results[0];if(o.status!=='paid')fail(403,'Pagamento ainda não aprovado ou acesso revogado.');await verified(o,env);const token=hex(crypto.getRandomValues(new Uint8Array(32)));await env.DB.prepare('INSERT INTO sessions(hash,order_id,expires) VALUES(?,?,?)').bind(await digest(token),o.id,Date.now()+1800000).run();return json({service:o.service,name:SERVICES[o.service],ref:o.ref},200,{'Set-Cookie':'__Host-gdf='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=1800'});}
 if(url.pathname==='/api/order/session'&&req.method==='GET'){await rate(req,env,30,'session');const o=await session(req,env);return json({service:o.service,name:SERVICES[o.service],ref:o.ref});}
 if(url.pathname==='/api/selection'&&req.method==='POST'){await rate(req,env,30,'session');const o=await session(req,env),d=validate(await body(req),o.service);await env.DB.prepare('INSERT OR IGNORE INTO submissions(order_id,data,created) VALUES(?,?,?)').bind(o.id,JSON.stringify(d),Date.now()).run();const saved=await env.DB.prepare('SELECT data FROM submissions WHERE order_id=?').bind(o.id).first();return json({url:'https://wa.me/5545999896000?text='+encodeURIComponent(message(o,JSON.parse(saved.data))),notice:'Dados registrados. Abra o WhatsApp, confira a mensagem e toque em Enviar. O site não confirma o envio.'});}
 fail(404,'Página não encontrada.');
 }catch(e){return json({error:e.status?e.message:'Serviço temporariamente indisponível. Nenhum pagamento foi realizado aqui.'},e.status||503)}}};

function guideOfferLive(now=Date.now()){return now>=Date.parse("2026-12-03T22:20:00.000Z")&&now<Date.parse("2026-12-10T22:20:00.000Z")}

function guideHTML(html,br){
 const amount="R$ 50 · US$ 10";
 let out=html.replace('<span>US$ 99,00</span>','<b>'+amount+'</b>').replace('O preço é US$ 99. Confira o total na sua moeda antes de pagar.', '<span>Promoção até</span> <time data-gdf-promo-time data-gdf-no-translate datetime="2026-12-10T22:20:00.000Z">10/12/2026, 19h20</time> <span>(horário de Brasília)</span>. <span>Valores à vista. O total pode mudar com parcelamento ou conversão para outra moeda. Confira o país e o total antes de pagar.</span>');
 const selector='<label data-gdf-no-translate style="display:block;margin-bottom:1em"><select aria-label="BRL / USD" style="font:inherit;padding:.6em" name="promoGDF"><option value="BRL"'+(br?' selected':'')+'>Brasil · R$ 50 (BRL)</option><option value="USD"'+(!br?' selected':'')+'>International · US$ 10 (USD)</option></select></label>';
 return out.replace('<form action="/pagar/app" method="post" hidden>','<form action="/pagar/app" method="post" hidden>'+selector);
}
export default {async fetch(req,env,ctx){
 const path=new URL(req.url).pathname,r=await pagesGDFOriginal.fetch(req,env,ctx);
 if(!guideOfferLive()||req.method!=='GET'||r.status!==200||!['/','/index.html','/contratar/app','/contratar/app/','/contratar/app.html'].includes(path)||!r.headers.get('Content-Type')?.includes('text/html'))return r;
 const h=new Headers(r.headers);for(const k of ['content-length','etag','last-modified','content-encoding'])h.delete(k);h.set('Cache-Control','private, no-store');
 return new Response(guideHTML(await r.text(),req.cf?.country==='BR'),{headers:h});
}};
