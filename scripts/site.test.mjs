import test from "node:test";
import { webcrypto, createHash } from "node:crypto";
globalThis.crypto ??= webcrypto;
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { targetBranch } from "./cloudflare-target.mjs";

const source = await readFile(new URL("../_worker.js", import.meta.url));
const { default: worker, validate } = await import("data:text/javascript;base64," + source.toString("base64"));
const vars = ["KIWIFY_CLIENT_ID","KIWIFY_CLIENT_SECRET","KIWIFY_ACCOUNT_ID",
  "KIWIFY_PRODUCTS_JSON","KIWIFY_WEBHOOK_TOKEN","DATA_PEPPER"];

test('a medição encaminha apenas dimensões agregadas e o domínio validado', async t => {
  const origin='https://www.jaguaretedicasdefoz.com.br';
  const payload={v:2,place:'contratar',event:'checkout_submit',product:'app',lang:'pt',source:'instagram'};
  let received;
  t.mock.method(globalThis,'fetch',async (url,options) => {
    received={url,options}; return new Response(null,{status:204});
  });
  const result=await worker.fetch(new Request(origin+'/api/metricas',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:'private=not-forwarded'},body:JSON.stringify(payload)}),{});
  assert.equal(result.status,204);
  assert.equal(received.url,'https://giodefoz.com.br/descobrir/medir');
  assert.deepEqual(JSON.parse(received.options.body),payload);
  assert.deepEqual(Object.keys(received.options.headers).sort(),['Content-Type','Origin']);
  assert.equal(received.options.headers.Origin,origin);
});

test('medição rejeita origens externas, dados pessoais, eventos financeiros e dimensões livres',async t=>{
  t.mock.method(globalThis,'fetch',()=>{throw new Error('Não deve encaminhar');});
  const origin='https://www.jaguaretedicasdefoz.com.br';
  const base={v:2,place:'contratar',event:'page_view',product:'app',lang:'pt',source:'direto'};
  const send=(body,headerOrigin=origin,host=origin)=>worker.fetch(new Request(host+'/api/metricas',{method:'POST',headers:{Origin:headerOrigin,'Content-Type':'application/json'},body:JSON.stringify(body)}),{});
  assert.equal((await send(base,'https://outro.example')).status,403);
  assert.equal((await send(base,'https://preview.pages.dev','https://preview.pages.dev')).status,403);
  for(const patch of [{email:'person@example.invalid'},{order:'private-order'},{event:'paid'},{event:'activation'},{source:'campaign-person@example.invalid'},{product:'custom-value'}])assert.equal((await send({...base,...patch})).status,400);
});

test('testes e preferências de privacidade não geram eventos de produção',async t=>{
  let calls=0;t.mock.method(globalThis,'fetch',()=>{calls++;throw Error('unexpected');});
  const origin='https://www.jaguaretedicasdefoz.com.br';
  for(const [body,extra] of [[{test:true},{}],[{}, {DNT:'1'}],[{}, {'Sec-GPC':'1'}]]){
    const result=await worker.fetch(new Request(origin+'/api/metricas',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(body)}),{});
    assert.equal(result.status,204);
  }
  assert.equal(calls,0);
});

test('a oferta muda no instante final e um formulário promocional vencido volta à oferta',async t=>{
  const end=Date.parse('2026-12-10T22:20:00.000Z');
  const clock=t.mock.method(Date,'now',()=>end-1);
  // Keep the expired promotion tied to the HTML that existed at the time.
  // The current gift page must not be changed to satisfy a historical test.
  const html=await readFile(new URL('./fixtures/guide-offer-legacy.html.fixture',import.meta.url),'utf8');
  const env={ASSETS:{fetch:async()=>new Response(html,{headers:{'Content-Type':'text/html'}})}};
  const origin='https://www.jaguaretedicasdefoz.com.br';
  let response=await worker.fetch(new Request(origin+'/contratar/app'),env);
  let page=await response.text();
  assert.match(page,/R\$ 50 · US\$ 10/);
  assert.match(page,/data-gdf-promo-time/);
  clock.mock.mockImplementation(()=>end);
  response=await worker.fetch(new Request(origin+'/contratar/app'),env);page=await response.text();
  assert.match(page,/US\$ 99,00/);
  assert.doesNotMatch(page,/name="promoGDF"/);
  t.mock.method(globalThis,'fetch',async()=>Response.json({ready:true}));
  response=await worker.fetch(new Request(origin+'/pagar/app',{method:'POST',headers:{Origin:origin},body:new URLSearchParams({consent:'yes',promoGDF:'BRL'})}),{});
  assert.equal(response.status,303);assert.equal(response.headers.get('Location'),origin+'/contratar/app');
});

test('a oferta gratuita atual é servida sem cobrança e conserva o destino do presente e a prévia', async t => {
  t.mock.method(Date,'now',()=>Date.parse('2026-12-17T12:00:00Z'));
  const origin='https://www.jaguaretedicasdefoz.com.br';
  for (const [route,filename] of [['/','index.html'],['/contratar/app','contratar/app.html']]) {
    const html=await readFile(new URL('../'+filename,import.meta.url),'utf8');
    const env={ASSETS:{fetch:async()=>new Response(html,{headers:{'Content-Type':'text/html'}})}};
    for (const country of ['BR','US']) {
      const request=new Request(origin+route);
      Object.defineProperty(request,'cf',{value:{country}});
      const response=await worker.fetch(request,env);
      assert.equal(response.status,200);
      const page=await response.text();
      assert.equal(page,html,'O Worker preserva a página atual; preços não são reescritos.');
      assert.match(page,/R\$ 0/);
      assert.match(page,/href="https:\/\/app\.jaguaretedicasdefoz\.com\.br\/"/);
      assert.match(page,/href="\/guia\/previa\/"/);
      assert.doesNotMatch(page,/<form\b[^>]*action="\/pagar\/app"/);
      assert.equal(response.headers.get('Set-Cookie'),null);
    }
  }
});

test('o convite continua privado e preserva a origem de instalação existente',async()=>{
  const path='/invite/p'+'a'.repeat(32)+'/'+'b'.repeat(64)+'/';
  const response=await worker.fetch(new Request('https://www.jaguaretedicasdefoz.com.br'+path+'?lang=es'),{});
  assert.equal(response.status,302);
  const target=new URL(response.headers.get('Location'));
  assert.equal(target.origin,'https://gdf-guia-de-bolso-aeb.giovanilb1308.chatgpt.site');
  assert.equal(target.pathname,path.replace('/invite/','/i/'));
  assert.equal(target.searchParams.get('lang'),'es');
  assert.match(response.headers.get('Cache-Control'),/private, no-store/);
  assert.equal(response.headers.get('Referrer-Policy'),'no-referrer');
});
const project = { name: "gio-de-foz", domains: ["giodefoz.com.br"], production_branch: "main",
  canonical_deployment: { id: "live-1" }, deployment_configs: { production: {
    ai_bindings: { AI: {} }, d1_databases: { DB: {} }, env_vars: Object.fromEntries(vars.map(x=>[x,{}])) } } };
const preview = { environment: "preview", latest_stage: {status:"success"},
  deployment_trigger:{metadata:{branch:"revisao-site",commit_hash:"abc"}} };

test("envia a primeira publicação somente à branch de prévia", () => {
  assert.equal(targetBranch(project, "preview"), "revisao-site");
  assert.throws(() => targetBranch({...project, production_branch: "revisao-site"}, "preview"));
  assert.throws(() => targetBranch({...project, domains: ["outro.example"]}, "preview"));
});
test("produção exige a mesma prévia, a produção comparada e os serviços configurados", () => {
  assert.equal(targetBranch(project,"production","live-1",preview,"abc"),"main");
  assert.throws(() => targetBranch(project,"production","anterior",preview,"abc"));
  assert.throws(() => targetBranch(project,"production","live-1",preview,"outro"));
  assert.throws(() => targetBranch({...project,deployment_configs:{}}, "production","live-1",preview,"abc"));
});
test("a consultoria por contato não gera registro de aceite para a minuta", async () => {
  const result = await worker.fetch(new Request("https://gio.example/api/acceptance",{method:"POST",headers:{Origin:"https://gio.example"}}),{});
  assert.equal(result.status,503);
  assert.match((await result.json()).error,/contrato atual/);
});
test("sem o serviço de pedidos, o pós-compra continua fechado", async () => {
  const result = await worker.fetch(new Request("https://gio.example/api/order/session"),{});
  assert.equal(result.status,503);
  assert.ok((await result.json()).error);
});
test("o concierge explica os serviços sem exigir atendimento pessoal", async () => {
  const req = new Request("https://gio.example/api/theo-public-chat",{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:"Quais serviços o Gio oferece?"})});
  const result = await worker.fetch(req,{});
  assert.equal(result.status,200);
  const response=await result.json();
  assert.equal(response.needsHuman,false);
  assert.match(response.answer,/R\$ 50/);
});
test("o guia de documentos não exige datas de viagem", () => {
  const contact = {nome:"Exemplo",whatsapp:"+55 45 90000-0000",email:"example@example.invalid",
    preferencias:"",confirmacao:true,privacidade:true};
  const data = validate(contact,"K4fYH3z");
  assert.equal(data.nome,"Exemplo");
  assert.equal(data.chegada,undefined);
});

const domain = "https://gio.example";
const pdf = "%PDF-fixture";
const hash = createHash("sha256").update(pdf).digest("hex");
const detailsRoute = "/api/consultoria/contrato";
const acceptance = {
  referencia: "GDF-8bfcbbdd-1f74-4a47-acbf-6452e3dd32c8",
  versao: "Teste 1", sha256: hash, aceite: true, idioma: "pt",
  nome: "Teste", email: "Exemplo@example.invalid", whatsapp: "+55 00 90000-0000"
};
function contractFixture({ approved = true, document = pdf } = {}) {
  const receipts = new Map();
  const env = {
    DATA_PEPPER: "x".repeat(32),
    ASSETS: { async fetch(request) {
      const path = new URL(request.url).pathname;
      if (path.endsWith("contrato.json")) return Response.json({ aprovado: approved, versao: acceptance.versao, sha256: hash });
      if (path.endsWith("contrato-vigente.pdf")) return new Response(document);
      throw new Error("Asset inesperado");
    } },
    DB: { prepare(query) { return { bind(key, data) { return {
      async run() {
        if (query.startsWith("INSERT OR IGNORE INTO acceptances")) {
          if (!receipts.has(key)) receipts.set(key, data);
        } else assert.ok(query.startsWith("INSERT INTO limits"));
      },
      async first() {
        if (query.startsWith("SELECT count FROM limits")) return { count: 1 };
        assert.ok(query.startsWith("SELECT data FROM acceptances"));
        if (receipts.has(key)) return {data: receipts.get(key)};
      }
    }; } }; } }
  };
  return {env, receipts};
}
function postAcceptance(env, change = {}) {
  const request = new Request(domain + "/api/acceptance", {
    method: "POST", headers: {Origin: domain, "Content-Type": "application/json"},
    body: JSON.stringify({...acceptance, ...change})
  });
  return worker.fetch(request, env);
}
test("uma minuta não aparece como contrato vigente", async () => {
  const {env, receipts} = contractFixture({approved:false});
  const details = await worker.fetch(new Request(domain + detailsRoute), env);
  assert.deepEqual(await details.json(), {contrato:null});
  assert.equal((await postAcceptance(env)).status,503);
  assert.equal(receipts.size,0);
});
test("contrato final com aceite libera o checkout e devolve o mesmo recibo na repetição", async () => {
  const {env, receipts} = contractFixture();
  const details = await worker.fetch(new Request(domain + detailsRoute),env);
  assert.equal((await details.json()).contrato.sha256,hash);
  const response = await postAcceptance(env);
  assert.equal(response.status,200);
  const first = await response.json();
  assert.equal(first.checkout,"/contratar/");
  assert.equal(first.recibo.email,"exemplo@example.invalid");
  assert.equal(first.recibo.sha256,hash);
  assert.equal(first.recibo.referencia,acceptance.referencia);
  assert.ok(first.recibo.recebido_em);
  assert.deepEqual(await (await postAcceptance(env)).json(),first);
  assert.equal((await postAcceptance(env,{nome:"Outro"})).status,409);
  assert.equal(receipts.size,1);
});
test("versão antiga, documento divergente e ausência de aceite impedem pagamento", async () => {
  for (const [options, change, status] of [
    [{},{versao:"Teste 0"},409], [{},{aceite:false},400], [{document:"outro PDF"},{},503]
  ]) {
    const {env, receipts} = contractFixture(options);
    const response = await postAcceptance(env,change);
    assert.equal(response.status,status);
    assert.equal((await response.json()).checkout,undefined);
    assert.equal(receipts.size,0);
  }
});

function visitor(question, history=[], locale='pt'){
  return new Request('https://gio.example/api/theo-public-chat',{method:'POST',
    headers:{Origin:'https://gio.example','Content-Type':'application/json'},body:JSON.stringify({question,history,locale})});
}
test('saúda sem vender ou transferir e oferece contato quando ele é solicitado',async()=>{
  for(const [q,lang,first] of [['Oi','pt','Oi'],['Oi Jaguaretê','pt','Oi'],['Oi Theo','pt','Oi'],['Hello','en','Hi'],['Hola','es','¡Hola']]){
    const response=await (await worker.fetch(visitor(q,[],lang),{})).json();
    assert.ok(response.answer.startsWith(first));assert.match(response.answer,/Jaguaretê/);assert.doesNotMatch(response.answer,/\bTheo\b/);assert.equal(response.needsHuman,false);assert.equal(response.offer,null);
  }
  const human=await (await worker.fetch(visitor('Quero falar com o Gio'),{})).json();
  assert.equal(human.needsHuman,true);
});
test('considera o histórico para preços e usa apenas a oferta correspondente',async()=>{
  const history=[{role:'user',content:'Quero conhecer Itaipu'}];
  const res=await (await worker.fetch(visitor('E quanto custa?',history),{})).json();
  assert.ok(res.sources.some(s=>s.url.includes('turismoitaipu')));assert.equal(res.offer,null);
  const buy=await (await worker.fetch(visitor('Quero contratar o roteiro em PDF'),{})).json();
  assert.equal(buy.offer.url,'/contratar/roteiro.html');assert.match(buy.offer.label,/R\$ 50/);
});
test('responde perguntas abertas com modelo e conserva links fora do texto',async()=>{
  let messages;
  const env={AI:{async run(model,input){messages=input.messages;return {response:'A usina aproveita o desnível para gerar eletricidade.'}}}};
  const result=await (await worker.fetch(visitor('Como funciona a geração em Itaipu?'),env)).json();
  assert.equal(result.mode,'workers-ai');assert.match(messages[0].content,/You are Jaguaretê/);assert.ok(messages.at(-1).content.includes('Itaipu'));assert.equal(result.needsHuman,false);
});

test("a vitrine encaminha apenas as ofertas internacionais configuradas", async t => {
  t.mock.method(globalThis, "fetch", async target => Response.json({ ready:String(target).endsWith("/api/stripe/app-config") }));
  const origin = 'https://giodefoz.com.br';
  const hosted = 'https://buy.stripe.com/ExampleFixture1234';
  const env = { STRIPE_APP_PUBLIC_PAYMENT_LINK: hosted };
  function edgeRequest(path, country, options) {
    const request = new Request(origin + path, options);
    Object.defineProperty(request, 'cf', { value: { country } });
    return request;
  }
  async function submit(country, sku = 'app', consent = 'yes', from = origin) {
    return worker.fetch(edgeRequest('/api/stripe/checkout/' + sku, country, {
      method: 'POST', headers: { Origin: from }, body: new URLSearchParams({ consent })
    }), env);
  }
  const offers = await worker.fetch(edgeRequest('/api/stripe/ofertas', 'AR'), env);
  assert.deepEqual(await offers.json(), { international: true, available: { app: true, livro: false } });
  const us = await submit('US');
  assert.equal(us.status, 303);
  assert.equal(us.headers.get('Location'), hosted);
  for (const country of ['BR', 'XX', 'T1', undefined]) {
    const response = await submit(country);
    assert.equal(new URL(response.headers.get('Location')).origin, origin);
  }
  assert.equal((await submit('AR', 'livro')).status, 404);
  assert.equal((await submit('US', 'app', 'no')).status, 400);
  assert.equal((await submit('US', 'app', 'yes', 'https://other.example')).status, 403);
  assert.equal((await submit('US', 'appgdf')).status, 404);
  env.STRIPE_APP_PUBLIC_PAYMENT_LINK = 'https://buy.stripe.com.other.example/ExampleFixture1234';
  assert.equal(new URL((await submit('AR')).headers.get('Location')).origin, origin);
});

test("o retorno consulta a entrega pelo identificador da sessão e mantém o acesso privado", async t => {
  const paths=[];
  t.mock.method(globalThis, 'fetch', async (input,options) => {
    const target=new URL(input);
    paths.push(target);
    assert.equal(options.redirect,'error');
    return Response.json({state:'pending'},{status:202});
  });
  const base='https://giodefoz.com.br';
  const good=await worker.fetch(new Request(base+'/api/stripe/instalar?session_id=cs_live_ExampleFixture123'),{});
  assert.equal(good.status,202);
  assert.equal(good.headers.get('Cache-Control'),'private, no-store');
  assert.equal(paths[0].pathname,'/api/stripe/instalar');
  assert.equal((await worker.fetch(new Request(base+'/api/stripe/instalar?session_id=no'),{})).status,400);
  assert.equal((await worker.fetch(new Request(base+'/api/stripe/app-webhook',{method:'POST',body:'{}'}),{})).status,400);
  const personal=await worker.fetch(new Request(base+'/invite/p'+'e'.repeat(32)+'/'+'a'.repeat(64)+'/'),{});
  assert.equal(personal.status,302);
});

test('checkout de cada serviço usa a mesma oferta no Brasil e no exterior', async () => {
  const origin = 'https://giodefoz.com.br';
  const destinations = { roteiro:'tIoMAyL', assessoria:'mr2Gpe2', grupos:'yaxyUAz', momentos:'Nf7KzqU', documentos:'K4fYH3z' };
  function pay(slug, country, fields = { consent:'yes' }, sender = origin) {
    const req = new Request(origin + '/pagar/' + slug, {
      method:'POST', headers:{ Origin:sender }, body:new URLSearchParams(fields)
    });
    Object.defineProperty(req, 'cf', { value:{ country } });
    return worker.fetch(req, {});
  }
  for (const [slug, code] of Object.entries(destinations)) {
    const shared = await worker.fetch(new Request(origin + '/pagar/' + slug + '?lang=es'), {});
    assert.equal(shared.headers.get('Location'), origin + '/contratar/' + slug + '?lang=es');
    for (const country of ['BR','AR',undefined]) {
      const result = await pay(slug, country);
      assert.equal(result.status, 303);
      assert.equal(result.headers.get('Location'), 'https://pay.kiwify.com.br/' + code);
    }
  }
  assert.equal((await pay('roteiro','US',{})).headers.get('Location'), origin+'/contratar/roteiro');
  for (const country of ['BR','UY']) {
    assert.equal((await pay('consultoria',country)).headers.get('Location'), origin+'/contratar/');
  }
  assert.equal((await pay('outro','US')).status,404);
  assert.equal((await pay('roteiro','US',{consent:'yes'},'https://outro.example')).status,403);
});

test('as cinco ofertas mostram o formulário no Brasil e no exterior', async () => {
  for (const slug of ['roteiro','assessoria','grupos','momentos','documentos']) {
    const html=await readFile(new URL('../contratar/'+slug+'.html', import.meta.url), 'utf8');
    const env={ASSETS:{fetch:async()=>new Response(html,{headers:{'Content-Type':'text/html'}})}};
    for (const country of ['BR','US']) {
      const req=new Request('https://giodefoz.com.br/contratar/'+slug);
      Object.defineProperty(req,'cf',{value:{country}});
      const response=await worker.fetch(req,env);
      assert.equal(response.status,200);
      assert.match(response.headers.get('Cache-Control'),/no-store/);
      assert.equal(response.headers.get('Referrer-Policy'),'same-origin');
      const page=await response.text();
      assert.ok(page.includes('action="/pagar/'+slug+'" data-service-checkout>'));
      assert.doesNotMatch(page,/apenas para compras fora do Brasil/);
      assert.match(page,/name="consent" value="yes" required/);
    }
  }
});

test('o Guia liga o pagamento à instalação no mesmo navegador, no Brasil e no exterior',async t=>{
  const origin='https://giodefoz.com.br';
  let ready=false,received;
  const clock = t.mock.method(Date, 'now', () => Date.parse('2026-12-11T00:00:00Z'));
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(new URL(url).pathname==='/api/kiwify/config')return Response.json({ready});
    assert.equal(new URL(url).pathname,'/api/kiwify/instalar');
    received=JSON.parse(options.body);
    return Response.json({state:'pending'},{status:202});
  });
  function submit(path,fields={},cookie='',country='BR'){
    const r=new Request(origin+path,{method:'POST',headers:{Origin:origin,Cookie:cookie},body:new URLSearchParams(fields)});
    Object.defineProperty(r,'cf',{value:{country}});return worker.fetch(r,{});
  }
  assert.equal((await worker.fetch(new Request(origin+'/pagar/app?lang=es'),{})).headers.get('Location'),origin+'/contratar/app?lang=es');
  assert.equal(new URL((await submit('/pagar/app',{consent:'yes'})).headers.get('Location')).origin,origin);
  ready=true;
  assert.equal(new URL((await submit('/pagar/app')).headers.get('Location')).origin,origin);
  for(const country of ['BR','US']){
    const rsp=await submit('/pagar/app',{consent:'yes'},'',country);
    const cookie=rsp.headers.get('Set-Cookie');
    const ticket=cookie.match(/__Host-gdf-guia=([a-f0-9]{64});/)[1];
    const target=new URL(rsp.headers.get('Location'));
    assert.equal(target.origin+target.pathname,'https://pay.kiwify.com/yfpNneu');
    assert.equal(target.searchParams.get('sck'),createHash('sha256').update(ticket).digest('hex'));
    assert.match(cookie,/HttpOnly; Secure; SameSite=Lax/);
    assert.equal((await submit('/api/guia/instalar',{},cookie.split(';')[0])).status,202);
    assert.deepEqual(received,{ticket});
  }
  assert.equal((await submit('/api/guia/instalar')).status,400);

  clock.mock.mockImplementation(() => Date.parse('2026-12-04T12:00:00Z'));
  assert.equal(new URL((await submit('/pagar/app',{consent:'yes'})).headers.get('Location')).origin,origin);
  for (const [country,currency,link,split] of [
    ['BR','BRL','https://pay.kiwify.com.br/an55njG','1'],
    ['US','USD','https://pay.kiwify.com/URn9zlV',null]
  ]) {
    const headers = (await submit('/pagar/app',{consent:'yes',promoGDF:currency},'',country)).headers;
    const target = new URL(headers.get('Location'));
    assert.equal(target.origin+target.pathname,link);
    assert.equal(target.searchParams.get('split'),split);
    const ticket = headers.get('Set-Cookie').match(/__Host-gdf-guia=([a-f0-9]{64});/)[1];
    assert.equal(target.searchParams.get('sck'),createHash('sha256').update(ticket).digest('hex'));
  }
});

test('a prévia cria um cookie próprio e só encaminha a escolha, o idioma e o identificador do teste', async () => {
 const site='https://www.jaguaretedicasdefoz.com.br';
 let delivered;
 const env={GUIA_TRIAL:{async fetch(url,o){
   assert.equal(url,'https://guia.internal/');
   delivered=JSON.parse(o.body);return Response.json({state:'ready'});
 }}};
 const page=(action,cookie='',origin=site)=>worker.fetch(new Request(site+'/api/guia/teste?lang=es',{
   method:'POST',headers:{Origin:origin,'X-Guia-Action':action,Cookie:cookie}
 }),env);
 const ready=await page('status');
 assert.equal((await ready.json()).state,'ready');
 assert.match(ready.headers.get('Set-Cookie'),/^__Host-guia-teste=[a-f0-9]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax;/);
 assert.equal((await page('start')).status,409);
 assert.equal((await page('start','','https://fixture.invalid')).status,403);
 assert.equal((await page('other')).status,400);
 const id=ready.headers.get('Set-Cookie').split(';')[0];
 const r=await page('start',id+'; __Host-gdf-guia=fixture');
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.deepEqual(delivered,{action:'start',lang:'es',device:id.split('=')[1]});
});

test('o nome do guia na foto, na prévia e na oferta acompanha o idioma', async () => {
  const key = 'Guia do Viajante Jaguaretê';
  const titles = new Set([key]);
  for (const lang of ['en','es','gn','de','it','fr','zh','ja','ko']) {
    const pack = JSON.parse(await readFile(new URL('../locales/' + lang + '.json', import.meta.url), 'utf8'));
    assert.ok(pack[key]?.includes('Jaguaretê'), lang);
    assert.ok(!Object.values(pack).some(value => value.includes(key)), lang);
    titles.add(pack[key]);
  }
  assert.equal(titles.size, 10);
});
