#!/usr/bin/env bash
# Abre PR para a dev com as versões novas, pelas regras do renovate.json deste clone. Funciona no GitHub, no GitLab,
# no Forgejo e no Gitea. Lê do ambiente:
#   RENOVATE_PLATFORM        github, gitlab, forgejo ou gitea
#   RENOVATE_REPOSITORIES    dono/repo
#   RENOVATE_TOKEN           token com escrita; as permissões e o link para criar estão no README
#   RENOVATE_ENDPOINT        endereço da API, só em servidor próprio
#   RENOVATE_GITHUB_COM_TOKEN  token de leitura do github.com, só fora do GitHub
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2

for variavel in RENOVATE_PLATFORM RENOVATE_REPOSITORIES RENOVATE_TOKEN; do
  if [ -z "${!variavel:-}" ]; then
    echo "ERRO: falta $variavel no ambiente."
    exit 2
  fi
done

registro=$(mktemp) || exit 2
trap 'rm -f "$registro"' EXIT
docker compose --progress quiet -f compose.checagens.yml run --rm -T atualizar 2>&1 | tee "$registro"
codigo=${PIPESTATUS[0]}
# Sem permissão para mudar workflows, o Renovate desiste do PR inteiro e termina com sucesso.
if grep -Eq 'Workflows update rejection|not been granted permissions to update Workflows' "$registro"; then
  echo "ERRO: o token não pode mudar os workflows, então o PR não foi aberto. Dê a ele escrita em Workflows."
  exit 1
fi
exit "$codigo"
