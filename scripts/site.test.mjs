import test from "node:test";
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
  const result = await worker.fetch(new Request("https://gio.example/api/acceptance",{method:"POST"}),{});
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
