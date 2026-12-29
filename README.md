# League of Legends Spell Timer

Overlay de PC para tracking de summoner spells do time inimigo no League of Legends.

O problema que resolve: no chat muita gente marca `f 30`, `tp bot 1:20`, etc. No celular existem apps como companions de spell timer; no PC falta algo simples, separado do cliente, que fique por cima do jogo sem atrapalhar o clique.

## O que é

- Janela do **programa** (conta, tag, região, API Key) e janela de **overlay** (inimigos + timers) separadas.
- Overlay **sempre no topo**, com trava, opacidade e fonte proprias.
- Configuração separada: **Config do programa** e **Config do overlay**.
- Você marca quando um inimigo usou Flash, Teleport, Ignite, etc.; o app conta o cooldown.
- Posição **fixa na tela**: se você arrastar a janela do LoL, o spell timer **não** acompanha.
- Opção de **travar a janela**: com a trava ligada, nao da para arrastar sem querer.
- Ajuste de **opacidade** e **tamanho da fonte** na seção Configuração. Em ambas as janelas, a fonte redefine o tamanho automaticamente (sem redimensionar pelas bordas).
- Cliques no jogo nao devem "tirar" o overlay do lugar util (companion por cima, sem roubar o foco do LoL).

Referência de produto (mobile): [LOL Spell Timer - Spell Check](https://play.google.com/store/apps/details?id=com.mmgames.lolspell&hl=pt_BR).

## Fluxo de uso

1. Abrir o spell timer e informar **nome de jogo**, **tag**, **região** e **Riot API Key** (tudo na janela; salva sozinho na proxima abertura).
2. O app resolve a conta, detecta a partida ativa e preenche os 5 inimigos (campeão + spells).
3. Abrir **Config** (janela a parte) para opacidade e tamanho da fonte; posicionar o overlay e, se quiser, **travar**.
4. Ao ver/ouvir uma summoner spell inimiga, clicar no ícone correspondente.
5. Acompanhar os timers até o cooldown voltar. Clique de novo no ícone cancela o timer.

## Escopo do MVP

- Campos na janela: **nome de jogo**, **tag**, **região** e **Riot API Key** + busca da partida ativa.
  - Ex.: nome `TI C137`, tag `C137` (sem digitar `#` nem juntar tudo num campo só).
  - Região obrigatória para a API (ex.: Brasil / `br1`).
  - API Key do usuario (portal Riot); o app guarda no perfil local automaticamente (sem editar `.env`).
- Lista dos 5 inimigos já preenchida com campeão e summoner spells.
- Clique para iniciar cooldown; contagem regressiva visível.
- Cooldowns base das spells (Flash, Teleport, Ignite, Heal, Exhaust, Barrier, Cleanse, Ghost, Smite, etc.).
- Janela always-on-top, separada do LoL, posição fixa no desktop.
- Janela **Configuração** separada (botão Config): opacidade compacta + tamanho da fonte numérico.
- Ajuste manual de posição (arrastar). Tamanho acompanha a fonte (programa e overlay).
- Travar / destravar (bloqueia arrastar). Config de fonte/opacidade continua disponivel.

Candidatos a fases seguintes: auto-detecção via Live Client Data (cliente local, sem digitar o nick), haste de runas/itens, presets de layout, atalhos de teclado.

## Fora do produto

- Modificação do cliente do LoL / memória / injection.
- Automação de jogo ou leitura ilegal do cliente.
- Substituir o próprio julgamento em fight - só organiza o tracking.

## Stack

- Electron + TypeScript + Vite (`electron-vite`)
- Riot Games API (Account-V1 + Spectator-V5) no processo principal
- Ícones via Data Dragon (CDN)

## Fontes de dados

Fontes usadas pelo app e para conferir as regras de cooldown do jogo.

**Oficiais da Riot**

- [Data Dragon](https://ddragon.leagueoflegends.com/) (`ddragon.leagueoflegends.com`): arquivos públicos da Riot com os dados de cada patch (campeões, habilidades, itens, feitiços de invocador e ícones). O app lê a lista de versões, `champion`, `item.json` e `summoner.json` da versão mais recente.
- [Riot Developer Portal](https://developer.riotgames.com/docs/lol): documentação da Riot API e do Live Client Data (`https://127.0.0.1:2999`, aberto pelo próprio jogo durante a partida). Nessa conexão o app só aceita um certificado assinado pela Riot. O certificado raiz dela fica em `src/shared/riot-certificate.ts`.

**Comunitárias (confiáveis, mas não são da Riot)**

- [CommunityDragon](https://raw.communitydragon.org/) (`raw.communitydragon.org`): dados extraídos dos arquivos do jogo e do cliente, atualizados a cada patch. Útil para conferir valores que o Data Dragon não traz.
- [League of Legends Wiki](https://wiki.leagueoflegends.com/) (`wiki.leagueoflegends.com`): cooldowns, haste e histórico de mudanças por patch.
- [Meraki Analytics](https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions/Rakan.json) (`cdn.merakianalytics.com`): cooldowns de habilidades que o Data Dragon manda zerados (ex.: E do Rakan).

## Como rodar (desenvolvimento)

1. Node.js 22.22.2 ou mais novo da linha 22, 24.15 ou mais novo da linha 24, ou 26 em diante.
2. `npm install`
3. `npm run dev`
4. Na janela: nome, tag, região e a Riot API Key ([portal Riot](https://developer.riotgames.com/)).

Opcional em desenvolvimento: `.env` com `RIOT_API_KEY` ainda funciona como fallback se o campo da UI estiver vazio.

## Baixar (GitHub Releases)

Quem só quer usar o app (sem desenvolver):

1. Abra a página de [Releases](https://github.com/tiagoassun/league-of-legends-spell-timer/releases).
2. Baixe o zip `Spell-Timer-*-win-x64.zip` da versão desejada.
3. Extraia o zip numa pasta e abra `Spell Timer.exe` pelo Explorer. Não abra o `.exe` direto de dentro do zip, porque ele precisa dos outros arquivos da pasta.
4. Se o Windows pedir, em Propriedades marque **Desbloquear**.

A Riot API Key de desenvolvimento expira a cada 24 horas. Quando o app disser que a key é inválida, gere outra no [portal Riot](https://developer.riotgames.com/).

Aviso: o app ainda **não** tem certificado de assinatura de código. O Windows (SmartScreen / Controle de Aplicativo) pode avisar ou bloquear a abertura. Isso é esperado em builds locais/unsigned; não é vírus do repositório.

A publicação automática por tag está desligada (a reconfigurar). Para lançar uma versão, gere o zip no Windows (seção abaixo) e anexe no Release à mão.

Antes de criar a tag, escreva as notas da versão em `.github/release-notes/<tag>.md` (ex.: `.github/release-notes/v0.2.0.md`), em linguagem de quem usa o app. Use esse texto como descrição do Release.

## Release Windows (sem instalador)

Gera um zip com a pasta do app (não usa `.exe` portable - o Windows costuma bloquear esse formato sem certificado):

```bash
npm run dist
```

Saída em `release/`:

- `Spell-Timer-0.1.0-win-x64.zip` - artefato para distribuir (GitHub Releases)
- `win-unpacked/` - pasta já extraída para testar localmente (`Spell Timer.exe`)

Como usar localmente:

1. Extraia o zip (ou use `win-unpacked` direto).
2. Abra `Spell Timer.exe` pelo Explorer.
3. Se o Windows pedir, em Propriedades marque **Desbloquear**.

Para só gerar a pasta sem zip: `npm run dist:dir`.

### Armadilhas (não repetir)

**Não** defina `build.win.signAndEditExecutable: false` no `package.json`.

- Com o valor padrão (`true`), o electron-builder atualiza a integridade do `app.asar` no `.exe` e passa pelo `signtool` (mesmo sem certificado de código comprado). Esse é o empacotamento que abre normalmente no Windows deste projeto.
- Com `false`, o `.exe` sai diferente e o **Smart App Control** / segurança do Windows pode bloquear a abertura **sem mensagem clara**, ou passar a mostrar bloqueio onde antes abria. Já aconteceu aqui: a pasta `win-unpacked` deixou de abrir depois dessa flag e voltou a abrir ao removê-la.

**Não** use target `portable` (`.exe` único autoextrator) como artefato principal: no PC com Smart App Control ativo ele tende a falhar; o zip / `win-unpacked` é o caminho suportado.

O workflow de release foi removido: o que existe hoje só roda os testes em cada PR. O estudo sobre assinar o `.exe` com certificado continua em [docs/ASSINATURA-DE-CODIGO.md](docs/ASSINATURA-DE-CODIGO.md).

### Versões forçadas no `package.json`

O bloco `overrides` troca `tar`, `node-gyp`, `minimatch` e `semver` por versões sem falha conhecida. Só ferramentas de montagem usam esses pacotes; eles não vão dentro do app. O bloco existe porque o electron-builder 26 e o `@electron/rebuild` 4 ainda pedem versões antigas. O `node-gyp` 13 entra junto com o `tar` 8 porque o 12 não funciona com ele.

Para saber se ainda é preciso, depois de atualizar o electron-builder, apague o bloco, o `package-lock.json` e a `node_modules`, e rode `npm install` e `npm audit`. Se der zero, deixe sem o bloco; se não, desfaça. Apagar só o bloco não basta: o npm mantém no lock parte das versões forçadas, e o `npm audit` pode esconder falhas. Refazer o lock também atualiza outros pacotes, inclusive o Electron, que vai dentro do app: teste o zip de novo.

## Testes

| Comando | O que faz |
| --- | --- |
| `npm test` | Testes de regra: recarga, aceleração, itens, perfis e respostas da Riot. Leva segundos |
| `bash scripts/testes-dev.sh` | Tipos, testes de regra e build. É o que roda no PR para `dev` |
| `bash scripts/testes-hml.sh` | Tudo do anterior, mais o zip do Windows e o app aberto com uma partida simulada. É o que roda no PR para `hml`. Precisa de Linux, com `xvfb`, `openssl`, `unzip` e internet |

A partida simulada responde em `127.0.0.1:2999`, a porta que o jogo usa. Feche o LoL antes de rodar. Os valores esperados vêm do Data Dragon, do Meraki e da wiki do LoL. A bateria consulta o Data Dragon e o Meraki na hora, porque o app também consulta: se um deles estiver fora do ar, ela falha, e basta rodar de novo depois.

## Senhas e bibliotecas

```bash
scripts/senhas.sh                    # procura senha, token e chave em todos os commits
scripts/bibliotecas.sh               # lista biblioteca com falha conhecida e o que tem versão nova, sem mudar nada
scripts/atualizar-bibliotecas.sh     # abre PR para a dev com as versões novas (precisa de token com escrita)
```

Todo PR roda o `senhas.sh`, antes dos testes. Os três precisam de git, bash e Docker, e rodam igual no PC, no GitHub ou em outro servidor de git. As versões dos programas ficam em `scripts/compose.checagens.yml`. O que vira PR está no `renovate.json`; as exceções da busca de senha, no `.gitleaks.toml`. No GitHub, o workflow [`bibliotecas.yml`](.github/workflows/bibliotecas.yml) roda os dois últimos toda segunda, e só depois de chegar à branch padrão.

O `senhas.sh` pede o histórico inteiro e recusa clone raso. O `bibliotecas.sh` não procura falha dentro de imagem Docker nem no que o Dockerfile instala por conta própria.

O `atualizar-bibliotecas.sh` lê do ambiente as variáveis descritas no começo dele. No GitHub, o token fica no segredo `RENOVATE_TOKEN` e se cria por [este link, que já traz as permissões marcadas](https://github.com/settings/personal-access-tokens/new?name=renovate-piloto&description=PR+de+vers%C3%A3o+nova+pelo+Renovate&target_name=thingsofdata&expires_in=90&contents=write&pull_requests=write&workflows=write&statuses=write&issues=write&vulnerability_alerts=read&members=read): escrita em Contents, Pull requests, Workflows, Commit statuses e Issues, e leitura em Dependabot alerts e Members. Na página, falta escolher os repositórios em Repository access. O token vence em 90 dias, e aí o job `atualizar` passa a falhar: gere outro pelo mesmo link e troque o segredo.

## Estrutura

```text
src/
  main/          # janela Electron, IPC, sempre no topo
  preload/       # bridge segura para o renderer
  renderer/      # UI (index, overlay, settings) + public/flags
  shared/        # regiões, spells, cliente Riot, i18n, tipos
tests/
  unit/          # testes de regra
  package/       # conteúdo do zip do Windows
  system/        # o app aberto, com a partida simulada
  fixtures/      # dados de exemplo e de onde vieram
release/         # saída do electron-builder (gitignored)
```

## Status

MVP implementado (v0.1.0). Além das summoner spells, o overlay já marca habilidades e itens com cooldown e usa o Live Client Data do cliente local quando disponível, com ajuste por aceleração de habilidade.

## Licença

MIT - ver [LICENSE](LICENSE).
