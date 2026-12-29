#!/usr/bin/env bash
# Lista as bibliotecas com falha conhecida e as que têm versão nova. Não muda nada.
# Sai com erro se houver falha conhecida (1) ou se a conferência não terminar (2). Versão nova só avisa.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2
export MSYS_NO_PATHCONV=1 # sem isto, o Git Bash do Windows troca /repo por um caminho do Windows
unset RENOVATE_PLATFORM RENOVATE_ENDPOINT RENOVATE_REPOSITORIES RENOVATE_TOKEN # são só do atualizar-bibliotecas.sh
checagem() { docker compose -f compose.checagens.yml run --rm -T "$@"; }

echo "## Bibliotecas com falha conhecida"
# O OSV-Scanner não reconhece sozinho o requirements.lock, onde estão as bibliotecas trazidas por outras.
travas=()
while IFS= read -r arquivo; do
  travas+=("--lockfile=requirements.txt:/repo/$arquivo")
done < <(git -C .. ls-files '*requirements.lock')
checagem falhas scan source --recursive ${travas[@]+"${travas[@]}"} /repo 2>/dev/null
falhas=$?
case $falhas in
  0 | 1) ;;
  128)
    echo "Este repo não tem arquivo de bibliotecas, só imagens. A idade delas está na lista abaixo."
    falhas=0
    ;;
  *)
    echo "ERRO: a busca de falhas não terminou (código $falhas). Precisa do Docker ligado e de internet."
    falhas=2
    ;;
esac

echo
echo "## Bibliotecas e imagens com versão nova"
checagem versoes || {
  echo "ERRO: a lista de versões não terminou."
  falhas=2
}
exit "$falhas"
