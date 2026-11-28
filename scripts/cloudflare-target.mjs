import { appendFile } from "node:fs/promises";

const projectName = "gio-de-foz";
const previewBranch = "revisao-site";

export function targetBranch(project, target, expectedLive, preview, commit) {
  if (project.name !== projectName || !project.domains?.includes("giodefoz.com.br")) {
    throw new Error("O projeto selecionado não atende o domínio giodefoz.com.br.");
  }
  const production = project.production_branch;
  if (!production || production === previewBranch) {
    throw new Error("O nome da branch de prévia precisa ser diferente da branch de produção.");
  }
  if (target === "preview") return previewBranch;
  if (target !== "production") throw new Error("Destino inválido.");
  if (!expectedLive || project.canonical_deployment?.id !== expectedLive) {
    throw new Error("A produção mudou desde a comparação. Confira a versão atual antes de publicar.");
  }
  const metadata = preview?.deployment_trigger?.metadata;
  if (preview?.environment !== "preview" || preview?.latest_stage?.status !== "success" ||
      metadata?.branch !== previewBranch || metadata?.commit_hash !== commit) {
    throw new Error("A prévia informada deve estar publicada com sucesso para este mesmo commit.");
  }
  const config = project.deployment_configs?.production;
  const required = ["KIWIFY_CLIENT_ID", "KIWIFY_CLIENT_SECRET", "KIWIFY_ACCOUNT_ID",
    "KIWIFY_PRODUCTS_JSON", "KIWIFY_WEBHOOK_TOKEN", "DATA_PEPPER"];
  const missing = required.filter(key => !Object.hasOwn(config?.env_vars ?? {}, key));
  if (!config?.d1_databases?.DB) missing.push("DB");
  if (!config?.ai_bindings?.AI) missing.push("AI");
  if (missing.length) throw new Error("Verifique a configuração de produção: " + missing.join(", "));
  if (!/^[a-zA-Z0-9._/-]+$/.test(production)) throw new Error("Nome de branch de produção inválido.");
  return production;
}

if (process.argv[1] && import.meta.url === new URL("file:" + process.argv[1]).href) {
  try {
    const env = process.env;
    if (!/^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID ?? "") || !env.CLOUDFLARE_API_TOKEN) {
      throw new Error("Configure CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN nos segredos do repositório.");
    }
    const api = "https://api.cloudflare.com/client/v4/accounts/" +
      env.CLOUDFLARE_ACCOUNT_ID + "/pages/projects/" + projectName;
    async function read(path = "") {
      const response = await fetch(api + path, {
        headers: { Authorization: "Bearer " + env.CLOUDFLARE_API_TOKEN },
        redirect: "error", signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) throw new Error("A Cloudflare respondeu HTTP " + response.status + ".");
      const body = await response.json();
      if (!body.success || !body.result) throw new Error("A Cloudflare não confirmou a consulta.");
      return body.result;
    }
    const project = await read();
    let preview;
    if (env.DEPLOY_TARGET === "production") {
      if (!/^[a-zA-Z0-9-]+$/.test(env.PREVIEW_ID ?? "")) throw new Error("Informe o ID da prévia testada.");
      preview = await read("/deployments/" + env.PREVIEW_ID);
    }
    const branch = targetBranch(project, env.DEPLOY_TARGET, env.EXPECTED_LIVE_ID, preview, env.GITHUB_SHA);
    await appendFile(env.GITHUB_OUTPUT, "branch=" + branch + "\n");
    const current = project.canonical_deployment;
    await appendFile(env.GITHUB_STEP_SUMMARY,
      "Projeto: `gio-de-foz` · domínio: `giodefoz.com.br`\n\n" +
      "Implantação em produção antes desta execução: `" + (current?.id ?? "ausente") + "`\n" +
      (current?.url ? "\nVersão para comparar: " + current.url + "\n" : ""));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
