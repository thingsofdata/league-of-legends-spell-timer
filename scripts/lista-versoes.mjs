// Lê o relatório do Renovate e escreve a lista de versões novas em texto simples.
// Quem chama é o compose.checagens.yml, dentro do container.
import { readFileSync } from "node:fs";

const relatorio = JSON.parse(readFileSync(process.argv[2], "utf8"));
const repo = relatorio.repositories?.local;
const graves = [...relatorio.problems, ...(repo?.problems ?? [])].filter((p) => p.level >= 50);
if (!repo?.packageFiles || graves.length > 0) {
  console.error("O Renovate não terminou a leitura.", graves.map((p) => p.msg).join("; "));
  process.exit(2);
}

const itens = Object.values(repo.packageFiles)
  .flat()
  .flatMap((arquivo) => arquivo.deps.map((d) => ({ ...d, arquivo: arquivo.packageFile })));
const novas = itens.flatMap((dep) =>
  (dep.updates ?? []).map((u) => ({
    nome: dep.depName,
    atual: dep.currentVersion ?? dep.currentValue ?? "sem versão",
    nova: u.newVersion ?? u.newValue ?? "imagem refeita na mesma versão",
    principal: u.updateType === "major",
    arquivo: dep.arquivo,
  })),
);

const comNova = itens.filter((d) => d.updates?.length > 0).length;
console.log(`Itens conferidos: ${itens.length}. Com versão nova: ${comNova}.`);
for (const [titulo, principal] of [
  ["Versão menor ou correção", false],
  ["Versão principal, que pode exigir mudança no código", true],
]) {
  const linhas = novas
    .filter((n) => n.principal === principal)
    .map((n) => `- ${n.nome}: ${n.atual} -> ${n.nova} (${n.arquivo})`);
  if (linhas.length > 0) console.log(`\n${titulo}:\n${[...new Set(linhas)].sort().join("\n")}`);
}

const semResposta = itens.filter((d) => d.skipReason === "github-token-required" || d.warnings?.length > 0);
if (semResposta.length > 0) {
  const linhas = semResposta.map(
    (d) => `- ${d.depName} (${d.arquivo}): ${d.warnings?.[0]?.message ?? "precisa de token de leitura do GitHub"}`,
  );
  console.log(`\nNão deu para conferir:\n${[...new Set(linhas)].sort().join("\n")}`);
}
// Nenhuma resposta é defeito da consulta, e não repo em dia. As máquinas do GitHub não são consultadas: a lista
// delas vem dentro do Renovate.
const consultados = itens.filter((d) => !d.skipReason && d.datasource !== "github-runners");
if (consultados.length > 0 && consultados.every((d) => d.warnings?.length > 0)) process.exit(2);
