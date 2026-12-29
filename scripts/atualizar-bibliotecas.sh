#!/usr/bin/env bash
# Abre PR com as versões novas, pelas regras do renovate.json. Funciona no GitHub, no GitLab, no Forgejo e no Gitea.
# Lê do ambiente: RENOVATE_PLATFORM (github, gitlab...), RENOVATE_REPOSITORIES (dono/repo), RENOVATE_TOKEN (com
# escrita) e, só em servidor próprio, RENOVATE_ENDPOINT.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2

for variavel in RENOVATE_PLATFORM RENOVATE_REPOSITORIES RENOVATE_TOKEN; do
  if [ -z "${!variavel:-}" ]; then
    echo "ERRO: falta $variavel no ambiente."
    exit 2
  fi
done
LOG_LEVEL="${LOG_LEVEL:-info}" docker compose -f compose.checagens.yml run --rm -T versoes renovate
