// Lê o relatório do Renovate e escreve a lista de versões novas em texto simples.
// Quem chama é o compose.checagens.yml, dentro do container. Sai com 2 se a consulta não se completou.
import { readFileSync } from "node:fs";

const relatorio = JSON.parse(readFileSync(process.argv[2], "utf8"));
const repo = relatorio.repositories?.local;
const graves = [...relatorio.problems, ...(repo?.problems ?? [])].filter((p) => p.level >= 50);
if (!repo?.packageFiles || graves.length > 0) {
  console.error("O Renovate não terminou a leitura.", graves.map((p) => p.msg).join("; "));
  process.exit(2);
}

// O Renovate lê o requirements.txt duas vezes, sozinho e com o lock: fica a leitura que achou versão nova.
// Ficam fora a biblioteca trazida por outra ("disabled"), que muda junto com ela, e o pacote do apt sem versão
// ("deb"), que já vem na mais nova quando a imagem é montada.
const itens = new Map();
for (const arquivo of Object.values(repo.packageFiles).flat())
  for (const dep of arquivo.deps) {
    const chave = `${arquivo.packageFile} ${dep.depName} ${dep.currentValue}`;
    if (dep.skipReason === "disabled" || (dep.skipReason && dep.datasource === "deb")) continue;
    if (itens.get(chave)?.updates?.length > 0) continue;
    itens.set(chave, { ...dep, nome: `${dep.depName} (${arquivo.packageFile})` });
  }

const secoes = { menor: [], principal: [], semResposta: [], semVersao: [] };
const consultas = {}; // por registro: quantas perguntas e quantas respostas
// Imagem sem endereço no nome vem do Docker Hub.
const registroDe = ({ datasource, depName }) =>
  datasource !== "docker" ? datasource : (/^[^/]*\.[^/]*(?=\/)/.exec(depName)?.[0] ?? "Docker Hub");
for (const dep of itens.values()) {
  const { nome } = dep;
  const aviso = dep.warnings?.[0]?.message;
  if (dep.skipReason === "github-token-required") secoes.semResposta.push(`${nome}: precisa de token de leitura do GitHub`);
  else if (dep.skipReason) secoes.semVersao.push(`${nome}: ${dep.currentValue ?? "sem versão"}`);
  else {
    const registro = (consultas[registroDe(dep)] ??= { perguntas: 0, respostas: 0 });
    registro.perguntas++;
    if (aviso) secoes.semResposta.push(`${nome}: ${aviso}`);
    else registro.respostas++;
  }
  for (const nova of dep.updates ?? []) {
    const atual = dep.currentVersion ?? dep.currentValue ?? "sem versão";
    const linha = `${nome}: ${atual} -> ${nova.newVersion ?? nova.newValue ?? "imagem refeita na mesma versão"}`;
    secoes[nova.updateType === "major" ? "principal" : "menor"].push(linha);
  }
}

const comNova = [...itens.values()].filter((dep) => dep.updates?.length > 0).length;
console.log(`Itens encontrados: ${itens.size}. Com versão nova: ${comNova}.`);
for (const [secao, titulo] of [
  ["menor", "Versão menor ou correção"],
  ["principal", "Versão principal, que pode exigir mudança no código"],
  ["semResposta", "Não deu para conferir"],
  ["semVersao", "Sem versão que dê para comparar, então confira à mão"],
]) {
  if (secoes[secao].length > 0) console.log(`\n${titulo}:\n${secoes[secao].sort().map((l) => `- ${l}`).join("\n")}`);
}

// Um item sem resposta fica na lista. Um registro inteiro sem resposta é consulta que falhou.
const mudos = Object.keys(consultas).filter((registro) => consultas[registro].respostas === 0);
if (mudos.length > 0) {
  console.log(`\nERRO: nenhuma resposta de ${mudos.join(", ")}.`);
  process.exit(2);
}
