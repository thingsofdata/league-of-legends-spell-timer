# Regras do league-of-legends-spell-timer

App de Windows que mostra, por cima do League of Legends, o tempo de recarga das habilidades do time inimigo. Usa Electron, TypeScript e Vite.

## Comandos

- Instalar: `npm ci`
- Durante o trabalho: `npm test`, com os testes de regra, e `npm run types`
- Teste de dev, antes do PR para `dev`: `bash scripts/testes-dev.sh`
- Bateria de hml, no PR para `hml`: `bash scripts/testes-hml.sh`. Só em Linux, porque usa o `xvfb`. Para rodar só o app com a partida simulada: `npm run build && xvfb-run -a npm run test:system`
- Rodar: `npm run dev`
- Gerar o zip do Windows: `npm run dist`, com saída em `release/`

## O que ler, e quando

| Arquivo | Leia quando |
| --- | --- |
| `README.md` | For mexer no uso, no zip do Windows ou no lançamento de versão |
| `tests/` e `tests/fixtures/README.md` | For escrever teste ou precisar de um dado de exemplo |
| `docs/SPEC.md`, `docs/MVP.md` e `docs/FORA-DE-ESCOPO.md` | Precisar do que o produto faz, da primeira versão ou do que fica de fora |
| Outros arquivos de `docs/` | Precisar de fontes de dados, riscos, stack ou assinatura de código |
| `_agents/skills/diario/SKILL.md` | For ler ou escrever no diário |
| `_agents/changelog/` | Precisar saber o que já foi feito. Escolha o relato pelo nome |
| `_agents/mcps/README.md` | Precisar de um serviço externo |

Script, pasta e arquivo temporário vão em `_agents/sandbox/`, que não vai para o git. Tire de lá o que precisar ficar.

## Cuidados deste projeto

- Não defina `build.win.signAndEditExecutable: false` no `package.json` nem use o alvo `portable`. Nos dois casos o Windows bloqueou o app; o motivo está no `README.md`.
- O app não lê a memória do jogo, não altera o cliente e não automatiza jogada.
- Clique no jogo não pode tirar o foco do LoL nem mover o overlay.
- A Riot API Key é de quem usa e fica no perfil local. Não vai para o git.

## Diretrizes da empresa

Resumo do que vale para todos os projetos. Quem define e altera é a Infra, no repo `tiagoassun/__Config-BigTech`. Daqui ele é só leitura.

- **Permissão:** cada implementação nova tem a própria branch e vai para `dev` por PR, com liberdade. Para `hml`, não espere o ok do Tiago: junte quando a bateria e a revisão passarem. Se já houver versão na `hml` esperando o teste dele, não junte outra sem falar com ele. Para `main`, só depois que ele testar em HML e der o aceite: confira se a `hml` ainda está no commit que ele testou, abra e junte o PR de `hml` para `main`, sem repetir a bateria.
- **Testes:** a mudança de regra traz o teste dela, com o valor esperado tirado de fonte de fora, como o Data Dragon ou a wiki do LoL, e não do que o código devolve. A bateria monta o zip do Windows, confere o que vai dentro e usa o app com uma partida simulada. Ela roda em Linux e não vê o `.exe` abrindo no Windows, o aviso do SmartScreen, o overlay por cima do jogo, o clique que passa para o jogo nem uma partida de verdade, com o certificado da Riot. Diga isso ao pedir o teste do Tiago.
- **CI e deploy:** todo PR roda `.github/workflows/testes.yml`, que procura senha nos commits (`scripts/senhas.sh`) e chama um dos dois comandos acima pela branch de destino: o de dev para `dev`, a bateria para `hml` ou `main`. O PR de `hml` para `main` só confere se o conteúdo é o mesmo da `hml`. Se falhar, corrija antes do merge; PR sem esse resultado conta como não testado. Mude os testes nos scripts, e não no workflow. O deploy automático está desligado: não crie.
- **Revisão:** todo PR, de código ou de documento, menos o de `hml` para `main`, passa antes por um segundo Claude. Abra um subagente que não participou da conversa e diga a ele o repo, a branch, a base e o objetivo, sem a sua conclusão. Ele só lê e procura defeito. Confira cada achado, corrija os defeitos, deixe de fora o que for gosto, rode os testes de novo e devolva ao mesmo revisor, até ele não achar mais defeito. Se na terceira volta ainda sobrar algum, pare e conte ao Tiago. Escreva no PR o que foi achado, o que foi corrigido e o que ficou.
- **Pronto:** é o código em `hml`, do jeito que vai para produção, testado e aprovado pelo Tiago. O app não tem URL: ele testa com o zip do Windows, em uma release de homologação. Ao avisar, diga onde baixar, a versão, o commit da `hml` e o que testar. Antes disso, diga em que ponto está.
- **Escopo:** faça o que foi pedido. Se notar outra coisa que valha a pena, liste no fim e não mexa.
- **Segredo:** não vai para o git.
- **Escrita:** português do Brasil correto, sem emoji, seta Unicode, aspas curvas nem travessão.

## Em caso de dúvida

Consulte a wiki da Infra antes de perguntar: `wiki/README.md` do `__Config-BigTech`. Na nuvem, abra com a ferramenta `add_repo`, pedindo leitura de `tiagoassun/__Config-BigTech`; no PC, use o clone. Valem para este projeto todos os temas dela e as regras gerais, que ficam em `_agents/regras/_geral/` do mesmo repo. Se a resposta não estiver lá, peça à Infra.

O que a diretriz não define, o projeto escolhe: linguagem, framework, bibliotecas e ferramentas. As skills, os MCPs e as regras só deste projeto ficam na `_agents` daqui.
