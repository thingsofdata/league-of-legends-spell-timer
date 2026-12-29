#!/usr/bin/env bash
# Bateria de hml: tudo do teste de dev, mais o zip do Windows montado do zero e o app usado de
# ponta a ponta com uma partida simulada. Roda em Linux, com xvfb, openssl, unzip e internet.
set -euo pipefail
cd "$(dirname "$0")/.."

bash scripts/testes-dev.sh

pasta="$(mktemp -d)"
trap 'rm -rf "$pasta"' EXIT

# O mesmo comando que gera o zip para baixar, só que fora da pasta release/.
npm run dist -- "-c.directories.output=$pasta/release"
versao="$(node -p "require('./package.json').version")"
unzip -q "$pasta/release/Spell-Timer-$versao-win-x64.zip" -d "$pasta/zip"
UNZIPPED_APP="$pasta/zip" npx vitest run --project package

# O .exe só abre no Windows. Aqui o app.asar que saiu do zip roda no Electron de Linux da mesma
# versão, com outro nome de executável, para o app se comportar como empacotado.
node -e "require('electron')"
cp -r node_modules/electron/dist "$pasta/linux"
mv "$pasta/linux/electron" "$pasta/linux/spell-timer"
cp "$pasta/zip/resources/app.asar" "$pasta/zip/resources/icon.ico" "$pasta/linux/resources/"
SPELL_TIMER_BIN="$pasta/linux/spell-timer" xvfb-run -a npm run test:system
