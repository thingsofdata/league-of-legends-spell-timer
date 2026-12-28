# Regras do league-of-legends-spell-timer

App de Windows que mostra, por cima do League of Legends, o tempo de recarga das habilidades do time inimigo. Usa Electron, TypeScript e Vite.

## Comandos

- Instalar: `npm ci`
- Conferir: `npm run build`. O projeto não tem testes automáticos.
- Rodar: `npm run dev`
- Gerar o zip do Windows: `npm run dist`, com saída em `release/`

## O que ler, e quando

| Arquivo | Leia quando |
| --- | --- |
| `README.md` | For mexer no uso, no zip do Windows ou no lançamento de versão |
| `docs/SPEC.md`, `docs/MVP.md` e `docs/FORA-DE-ESCOPO.md` | Precisar do que o produto faz, da primeira versão ou do que fica de fora |
| Outros arquivos de `docs/` | Precisar de fontes de dados, riscos, stack ou assinatura de código |
| `_agents/skills/diario/SKILL.md` | For ler ou escrever no diário |
| `_agents/changelog/AAAA-MM.md` | Precisar saber o que já foi feito |
| `_agents/mcps/README.md` | Precisar de um serviço externo |

Script, pasta e arquivo temporário vão em `_agents/sandbox/`, que não vai para o git. Tire de lá o que precisar ficar.

## Cuidados deste projeto

- Não defina `build.win.signAndEditExecutable: false` no `package.json` nem use o alvo `portable`. Nos dois casos o Windows bloqueou o app; o motivo está no `README.md`.
- O app não lê a memória do jogo, não altera o cliente e não automatiza jogada.
- Clique no jogo não pode tirar o foco do LoL nem mover o overlay.
- A Riot API Key é de quem usa e fica no perfil local. Não vai para o git.

## Diretrizes da empresa

Resumo do que vale para todos os projetos. Quem define e altera é a Infra, no repo `tiagoassun/__Config-BigTech`. Daqui ele é só leitura.

- **Permissão:** trabalhe em branch própria e leve para `dev` por PR, com liberdade. Para `hml` e `main`, peça antes o ok do Tiago, porque são homologação e produção.
- **Testes:** rode `npm run build` a cada mudança e teste a tela que mudou. O comportamento por cima do jogo só dá para conferir no Windows; diga quando faltar isso.
- **Pronto:** é o código em `hml`, testado e aprovado pelo Tiago. O app não tem URL: ele testa com o zip do Windows. Antes disso, diga em que ponto está.
- **Escopo:** faça o que foi pedido. Se notar outra coisa que valha a pena, liste no fim e não mexa.
- **Segredo:** não vai para o git.
- **Escrita:** português do Brasil correto, sem emoji, seta Unicode, aspas curvas nem travessão.

## Em caso de dúvida

Consulte a wiki da Infra antes de perguntar: `wiki/README.md` do `__Config-BigTech`. Valem para este projeto todos os temas dela e as regras gerais, que ficam em `_agents/regras/_geral/` do mesmo repo. Se a resposta não estiver lá, peça à Infra.

O que a diretriz não define, o projeto escolhe: linguagem, framework, bibliotecas e ferramentas. As skills, os MCPs e as regras só deste projeto ficam na `_agents` daqui.
