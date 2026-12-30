#!/usr/bin/env bash
# Teste de dev: roda em todo PR para a dev e mostra se a mudança quebra algo que já funcionava.
set -euo pipefail
cd "$(dirname "$0")/.."

npm ci
npm run types
npm test
npm run build
