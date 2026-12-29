#!/usr/bin/env bash
# Procura senha, token e chave em todos os commits. Sai com 1 se achar e com 2 se não conseguir conferir tudo.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2

# Clone raso não traz os commits antigos, e uma senha apagada depois passaria sem ser vista.
if [ "$(git -c safe.directory='*' -C .. rev-parse --is-shallow-repository)" != false ]; then
  echo "ERRO: preciso do histórico inteiro. Rode git fetch --unshallow (no GitHub, use fetch-depth: 0 no checkout)."
  exit 2
fi
# Sem useDefault, o arquivo de exceções desliga todas as regras do Gitleaks.
if ! grep -Eq '^useDefault = true[[:space:]]*$' ../.gitleaks.toml; then
  echo "ERRO: o .gitleaks.toml, na raiz, precisa de useDefault = true em [extend]."
  exit 2
fi

saida=$(docker compose --progress quiet -f compose.checagens.yml run --rm -T senhas 2>&1)
codigo=$?
printf '%s\n' "$saida"

if grep -q 'leaks found: [1-9]' <<<"$saida"; then
  echo "REPROVADO: há senha, token ou chave nos commits acima."
  echo "Se for de verdade, troque a senha no serviço: apagar do arquivo não basta, porque ela continua no histórico."
  echo "Se for exemplo, acrescente a exceção no .gitleaks.toml, na raiz, com o motivo."
  exit 1
fi

# O Gitleaks termina sem erro quando não consegue ler o git. Sem esta conferência, "não leu" viraria "não achou".
if [ "$codigo" -ne 0 ] || grep -q ' ERR ' <<<"$saida" || ! grep -Eq '(^|[^0-9])[1-9][0-9]* commits scanned' <<<"$saida"; then
  echo "ERRO: a busca de senha não rodou até o fim (veja acima)."
  exit 2
fi
echo "Nenhuma senha encontrada."
