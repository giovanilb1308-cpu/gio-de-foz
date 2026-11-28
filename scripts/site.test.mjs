import test from "node:test";
import { webcrypto, createHash } from "node:crypto";
globalThis.crypto ??= webcrypto;
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { targetBranch } from "./cloudflare-target.mjs";

const source = await readFile(new URL("../site/_worker.js", import.meta.url));
const { default: worker, validate } = await import("data:text/javascript;base64," + source.toString("base64"));
const vars = ["KIWIFY_CLIENT_ID","KIWIFY_CLIENT_SECRET","KIWIFY_ACCOUNT_ID",
  "KIWIFY_PRODUCTS_JSON","KIWIFY_WEBHOOK_TOKEN","DATA_PEPPER"];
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
test("o concierge oferece contato se a IA estiver indisponível", async () => {
  const req = new Request("https://gio.example/api/theo-public-chat",{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:"Quais serviços o Gio oferece?"})});
  const result = await worker.fetch(req,{});
  assert.equal(result.status,200);
  assert.equal((await result.json()).needsHuman,true);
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
  assert.equal(first.checkout,"https://pay.kiwify.com.br/JLvxrCd");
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
