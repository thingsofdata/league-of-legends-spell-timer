#!/usr/bin/env bash
# Lista as bibliotecas com falha conhecida e as bibliotecas e imagens com versão nova. Não muda nada.
# Sai com 1 se houver falha conhecida e com 2 se alguma das duas conferências falhar. Versão nova só avisa.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2
export MSYS_NO_PATHCONV=1 # sem isto, o Git Bash do Windows troca /repo por um caminho do Windows
checagem() { docker compose --progress quiet -f compose.checagens.yml run --rm -T "$@" 2>&1; }

# O OSV-Scanner não reconhece sozinho o requirements.lock, onde estão as bibliotecas trazidas por outras.
if ! arquivos=$(git -c safe.directory='*' -C .. ls-files '*requirements.lock'); then
  echo "ERRO: não consegui ler o git deste repo."
  exit 2
fi
travas=()
while IFS= read -r arquivo; do
  [ -z "$arquivo" ] || travas+=("--lockfile=requirements.txt:/repo/$arquivo")
done <<<"$arquivos"

echo "## Bibliotecas com falha conhecida"
saida=$(checagem falhas scan source --recursive ${travas[@]+"${travas[@]}"} /repo)
codigo=$?
printf '%s\n' "$saida"
# O Docker também sai com 1, então só o texto do OSV-Scanner diz se foi mesmo uma falha conhecida.
if [ "$codigo" -eq 0 ] && grep -q '^No issues found' <<<"$saida"; then
  resultado=0
elif [ "$codigo" -eq 1 ] && grep -q 'known vulnerabilit' <<<"$saida"; then
  resultado=1
elif [ "$codigo" -eq 128 ] && grep -q '^No package sources found' <<<"$saida"; then
  echo "Não há arquivo de bibliotecas neste repo. Falha dentro de imagem não é procurada aqui."
  resultado=0
else
  echo "ERRO: a busca de falha conhecida não terminou (código $codigo)."
  resultado=2
fi

echo
echo "## Bibliotecas e imagens com versão nova"
if ! checagem versoes; then
  echo "ERRO: a lista de versões não se completou. Para ver o motivo, rode de novo com LOG_LEVEL=info."
  resultado=2
fi
exit "$resultado"
