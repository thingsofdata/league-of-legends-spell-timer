# STACK SUGERIDA - League of Legends Spell Timer

**Já adotada no repo** (não reinventar sem RFC):

| Camada | Tecnologia |
| --- | --- |
| Desktop | Electron + TypeScript + Vite (`electron-vite`) |
| Processo principal | Riot API (Account-V1 + Spectator-V5) |
| Assets | Data Dragon CDN |
| Release | `npm run dist` -> zip Windows / `win-unpacked` |
| CI | GitHub Actions em cada PR (`.github/workflows/testes.yml`), que chama `scripts/testes-dev.sh` ou `scripts/testes-hml.sh` |

## Evolução sugerida (sem quebrar MVP)

- Live Client Data no main process (pós-MVP)
- Testes de unidade nos timers/cooldowns
