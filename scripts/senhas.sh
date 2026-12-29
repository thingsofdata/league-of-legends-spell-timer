#!/usr/bin/env bash
# Procura senha, token e chave em todos os commits deste clone. Sai com erro se achar.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 2

saida=$(docker compose -f compose.checagens.yml run --rm -T senhas 2>&1)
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
  echo "ERRO: a busca de senha não rodou até o fim (veja acima). Precisa do Docker ligado e de um clone do git."
  exit 2
fi
echo "Nenhuma senha encontrada."
