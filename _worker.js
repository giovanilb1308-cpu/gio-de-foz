const KNOWLEDGE=[{"id":"identidade","categoria":"institucional","perguntas":["Quem é Gio de Foz?","Vocês são agência?"],"resposta_base":"Gio de Foz é uma pessoa: um concierge pessoal com experiência no turismo de Foz do Iguaçu. Theo é seu assistente pessoal. Não se apresentar como agência.","revisao":"2026-11-14","status":"aprovado"},{"id":"servicos","categoria":"comercial","perguntas":["Quais serviços o Gio oferece?"],"resposta_base":"Consultoria personalizada, roteiros, assessoria durante a viagem, apoio a grupos e excursões, momentos especiais e orientações sobre documentação de viagem. Escopo, condições e valores devem ser confirmados antes de contratar.","revisao":"2026-11-14","status":"validar_precos"},{"id":"cataratas","categoria":"passeios","perguntas":["Vale a pena conhecer as Cataratas?","O que fazer em Foz?"],"resposta_base":"As Cataratas do Iguaçu são uma das principais experiências da região. A escolha de passeios e a ordem das visitas devem considerar tempo disponível, perfil do grupo e condições do dia. Não inventar preços, horários ou disponibilidade.","revisao":"2026-11-14","status":"base"},{"id":"paraguai","categoria":"compras","perguntas":["Como são as compras no Paraguai?","Onde comprar em Ciudad del Este?"],"resposta_base":"Ciudad del Este é um destino procurado para compras. Orientar sobre planejamento, comparação de preços, procedência, documentação e regras alfandegárias; não afirmar cotas, tributos, preços ou horário de lojas sem fonte atualizada.","revisao":"2026-11-14","status":"base"},{"id":"clima","categoria":"tempo","perguntas":["Como está o clima em Foz?","Vai chover amanhã?"],"resposta_base":"Para clima atual e previsão, consultar serviço meteorológico em tempo real. Se indisponível, declarar que não foi possível verificar a previsão e oferecer orientação geral de preparação sem inventar temperaturas ou probabilidades.","revisao":"2026-11-14","status":"requer_integracao"}];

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
export function message(o,d){return ['Gio de Foz | Minha seleção','Serviço: '+SERVICES[o.service],'Pedido confirmado: '+o.ref,'Nome: '+d.nome,'WhatsApp: '+d.whatsapp,'E-mail: '+d.email,...(d.chegada?['Chegada: '+d.chegada,'Saída: '+d.saida,'Adultos: '+d.adultos,'Crianças: '+d.criancas,'Idades: '+(d.idades.join(', ')||'Não se aplica'),'Acessibilidade: '+(d.acessibilidade||'Não informado')]:[]),'Preferências e observações: '+(d.preferencias||'Não informado')].join('\n');}
async function body(req){if(Number(req.headers.get('Content-Length')||0)>20000)fail(413,'Dados excedem o limite.');const raw=await req.text();if(raw.length>20000)fail(413,'Dados excedem o limite.');try{return JSON.parse(raw)}catch{fail(400,'Dados inválidos.')}}
const contractPath = '/contratar/contrato-vigente.pdf';
const consultationCheckout = 'https://pay.kiwify.com.br/JLvxrCd';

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
      !['pt','en','es'].includes(idioma)) return json({error:'Confira seus dados e o aceite.'},400);

  const pdf = await env.ASSETS.fetch(new Request(new URL(contract.pdf, req.url)));
  if (!pdf.ok || hex(await crypto.subtle.digest('SHA-256', await pdf.arrayBuffer())) !== contract.sha256) {
    return json({error:'O documento não pôde ser confirmado. Fale com Gio.'},503);
  }
  const receipt = {referencia, nome:nome.trim(), email:email.trim().toLowerCase(), whatsapp:whatsapp.trim(),
    idioma, versao:contract.versao, sha256:contract.sha256, aceite:true, valor_brl:299, recebido_em:new Date().toISOString()};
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

export default {async fetch(req,env){const url=new URL(req.url);try{
 const internal = ['/README.md', '/DEPLOY.md', '/.github', '/database', '/scripts'];
 if (internal.some(path => url.pathname === path || url.pathname.startsWith(path + '/'))) return new Response('Not found', {status:404});
 if(!url.pathname.startsWith('/api/')){if(/\/(?:setup|schema|wrangler)|\.sql$|^\/_worker/.test(url.pathname))return new Response('Not found',{status:404});const res=await env.ASSETS.fetch(req);const headers=new Headers(res.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Content-Type-Options','nosniff');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');if(url.pathname.startsWith('/minha-selecao'))headers.set('Cache-Control','no-store');return new Response(res.body,{status:res.status,headers});}
 // Public concierge route is separate from the paid post-purchase workflow.
 if(url.pathname==='/api/theo-public-chat'){
  if(req.method!=='POST')return json({error:'Método não permitido; envie uma mensagem pelo chat.'},405);
  const origin=req.headers.get('Origin');
  if(origin && origin!==url.origin)return json({error:'Origem não autorizada.'},403);
  const length=Number(req.headers.get('Content-Length')||0);
  if(length>10000)return json({error:'Mensagem muito grande.'},413);
  const raw=await req.text();if(raw.length>10000)return json({error:'Mensagem muito grande.'},413);
  let payload;try{payload=JSON.parse(raw)}catch{return json({error:'Mensagem inválida.'},400)}
  const question=String(payload.question||payload.message||'').trim();
  if(!question||question.length>900)return json({error:'Escreva uma mensagem de até 900 caracteres.'},400);
  const history=Array.isArray(payload.history)?payload.history.slice(-6).filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,500)})):[];
  // Use Cloudflare Workers AI only. No Gemini, OpenAI API or admin panel dependency.
  const approved=KNOWLEDGE.filter(x=>x.status==='aprovado');
  const terms=question.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(x=>x.length>3);
  const ranked=approved.map(x=>{const text=(x.categoria+' '+(x.perguntas||[]).join(' ')+' '+x.resposta_base).toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');return {x,score:terms.reduce((a,t)=>a+(text.includes(t)?1:0),0)}}).filter(y=>y.score>0).sort((a,b)=>b.score-a.score).slice(0,4).map(y=>y.x);
  const handoff='Para garantir uma orientação precisa e personalizada, prefiro que o Gio confirme esse detalhe com você. Devido à grande procura, o retorno pode levar um pouco mais de tempo, mas sua mensagem receberá a devida atenção.';
  if(!env.AI || typeof env.AI.run!=='function')return json({answer:handoff,needsHuman:true,reason:'AI_BINDING_MISSING'},200);
  const context=`Você é Theo, assistente pessoal do Gio de Foz, concierge de turismo em Foz do Iguaçu. Responda naturalmente, com elegância, cordialidade e objetividade. Não diga ser agência. Use "estada". NÃO invente preços, horários, disponibilidade, regras de fronteira ou promessas. Mantenha o atendimento restrito à marca Gio de Foz. Não solicite dados sensíveis. Só use os registros APROVADOS a seguir como fatos específicos da marca; registros não encontrados não são confiáveis. Se a pergunta exigir informação atual, confirmação comercial, reserva, valores, documentação ou se a base não cobrir a pergunta, responda com uma frase breve, gentil, sem inventar, e inclua exatamente [ENCAMINHAR_GIO] ao final. Nunca afirme que o WhatsApp foi contatado. Informações aprovadas: ${JSON.stringify(ranked).slice(0,5500)}. Se não houver registros pertinentes, encaminhe.`;
  let response;
  try {response=await env.AI.run(env.THEO_AI_MODEL||'@cf/meta/llama-3.1-8b-instruct',{messages:[{role:'system',content:context},...history.map(m=>({role:m.role,content:m.content})),{role:'user',content:question}],max_tokens:400,temperature:0.25});}
  catch(e){return json({answer:handoff,needsHuman:true,reason:'AI_UNAVAILABLE'},200)}
  const output=typeof response?.response==='string'?response.response:'';
  const needsHuman=output.includes('[ENCAMINHAR_GIO]')||!output.trim()||ranked.length===0;
  const cleaned=output.replace(/\[ENCAMINHAR_GIO\]/g,'').trim();
  return json({answer:(cleaned||handoff).slice(0,3500),needsHuman},200);
 }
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
