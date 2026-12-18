---
name: league-of-legends-spell-timer-changelog
description: >-
  Como ler e atualizar o diário do projeto league-of-legends-spell-timer (bigtech, software).
  Canônico em CHANGELOG/YYYY-MM.md deste repo. Use quando o usuário pedir para
  registrar o dia, atualizar o changelog, resumir o que foi feito entre datas,
  ou mencionar o diário / CHANGELOG deste projeto.
---

# Skill: CHANGELOG do league-of-legends-spell-timer

## Mensagem pronta (copie e cole no chat)

Cole o bloco abaixo **inteiro**. O projeto já vem preenchido (`Projeto: league-of-legends-spell-timer`).

### Primeiro pedido deste chat (copie e cole)

```text
Leia skills/CHANGELOG-SKILL.md deste repo (league-of-legends-spell-timer) por completo.
Projeto: league-of-legends-spell-timer.
Este é o primeiro pedido de registro deste chat: leia os `CHANGELOG/YYYY-MM.md` na janela obrigatória (desde o dia 15 do mês anterior até hoje) e aplique anti-duplicata.
No diário, escreva relatos com extremo detalhe (nunca resumo curto; a ata do dia é a junção de todos os relatos daquele dia). Escreva de forma discreta o histórico inteiro deste chat até agora (mesmo se o diário já tiver outras entradas): decisões, pesquisas, números, nomes, URLs, comparações, pendências, bloqueios, o que ficou de fora e por quê. Não resuma curto. Não omita fio da conversa. Não se preocupe com o tamanho do relato. Sem colar o diálogo literal. Sem rastros de ferramenta. Sem commit/push sem eu pedir.
```

### Dia a dia / pedido seguinte

```text
Leia skills/CHANGELOG-SKILL.md deste repo (league-of-legends-spell-timer) por completo.
Projeto: league-of-legends-spell-timer.
Atualize o(s) `CHANGELOG/YYYY-MM.md` na janela obrigatória (desde o dia 15 do mês anterior até hoje) e aplique anti-duplicata.
Varra este chat inteiro de novo e registre TUDO que ainda não estiver no diário (cada relato com extremo detalhe; sem teto de tamanho; proibido telegrama; a ata do dia = junção dos relatos). Não repita o que já está completo no arquivo. Sem colar o diálogo literal. Sem rastros de ferramenta.
Não commit/push sem eu pedir.
```

### Chat novo (só ler contexto)

```text
Chat novo neste projeto (league-of-legends-spell-timer): leia skills/CHANGELOG-SKILL.md e os `CHANGELOG/YYYY-MM.md` deste repo (janela desde o dia 15 do mês anterior). Use docs/ e a ficha do domínio se precisar. Não dependa de transcript antigo.
```

### Pedidos curtos (opcional)

- "O que consta no CHANGELOG de DD/MM a DD/MM?"
- "Registra no changelog o que avançamos neste chat." (primeiro pedido do chat = histórico inteiro do chat; pedidos seguintes = tudo do chat que ainda não estiver no diário)

---

Espelho do padrão ICEPi Relatórios. Este arquivo é o **guia do diário deste repo** (`league-of-legends-spell-timer`), adaptado da skill-modelo `__Confg-Projetos/skills/CHANGELOG-SKILL.md`. Cada **relato** é extremamente detalhado; a **ata do dia** é a **junção** de todos os relatos sob o mesmo `## YYYY-MM-DD`. Proibido registro curto que enfraqueça a ata.
Vale para **este** projeto: `thingsofdata/league-of-legends-spell-timer`, categoria **bigtech** (software): overlay de PC para tracking de summoner spells inimigas no League of Legends.
Ficha do domínio: `__Confg-Projetos/dominios/bigtech/league-of-legends-spell-timer/README.md`.

## Arquivos

| Arquivo | Função |
| --- | --- |
| `skills/CHANGELOG-SKILL.md` | Este guia (leia primeiro) |
| `CHANGELOG/YYYY-MM.md` | Diário canônico (um arquivo por ano-mês; edite estes) |
| `CHANGELOG/README.md` | Índice da pasta do diário |
| `CHANGELOG.md` | Stub legado (não gravar relatos aqui) |

Caminhos relativos à raiz deste repo.

Mapa de repos e domínios: `__Confg-Projetos/README.md`.

O diário do que já aconteceu **naquele projeto** fica em `CHANGELOG/YYYY-MM.md`. Chat novo lê essa pasta (e o `docs/` / ficha do domínio se precisar); não depende de transcript antigo.

## O que é o diário (`CHANGELOG/YYYY-MM.md`)

Diário de trabalho do projeto em nível de relato detalhado: o que mudou, por que importa, o que travou e o que ficou pendente. Cada bullet é um **relato**; a **ata do dia** é a **junção** de todos os relatos sob o mesmo `## YYYY-MM-DD` (vários pedidos / chats; a qualquer hora). Serve para:

- Onboarding de chats novos sem reabrir histórico gigante
- Consultar períodos ("o que foi feito de DD/MM a DD/MM?")
- Ligar causa e consequência entre dias

**Não substitui** `git log`, nem a intenção em `docs/`, nem o material do projeto. Complementa.

Exemplos de fato útil neste repo: decisão de escopo ou arquitetura; código, config ou script alterado; infra; deploy; teste ou smoke; bloqueio; docs ou intenção atualizada.

---

## Janela de leitura obrigatória (antes de qualquer edição)

**Sempre leia o histórico recente do CHANGELOG canônico antes de escrever ou atualizar.**

### Regra da data corte

A partir da **data de hoje** (data da atualização), leia **todas** as seções desde o **dia 15 do mês anterior**, inclusive.

| Hoje (atualização) | Ler CHANGELOG desde |
| --- | --- |
| 25/06/2026 | **15/05/2026** |
| 10/07/2026 | **15/06/2026** |
| 20/01/2027 | **15/12/2026** |

### Fórmula

```text
data_corte = YYYY-MM-15 do mês anterior ao mês de hoje
(se hoje for janeiro, data_corte = 15/dezembro do ano anterior)
```

Ler do `data_corte` até hoje **não é opcional**.

### Arquivos por ano-mês

O diário canônico é a pasta `CHANGELOG/` na raiz do repo, com um `YYYY-MM.md` por mês (ex.: `2026-11.md`).

- **Ler:** abra todos os `YYYY-MM.md` cujo mês intersecta data_corte..hoje; dentro de cada um, considere só as seções `## YYYY-MM-DD` nessa janela.
- **Escrever:** grave no `YYYY-MM.md` do mês da data do relato. Se o arquivo não existir, crie-o com o cabeçalho padrão (ponteiro desta skill).
- O `CHANGELOG.md` na raiz é **stub legado**; não coloque relatos nele.
- Vários relatos no mesmo dia (mesmo chat ou chats diferentes; a qualquer hora) ficam sob o mesmo `## YYYY-MM-DD` e **juntos** formam a ata daquele dia.

### Regra anti-duplicata (obrigatória)

Durante a leitura da janela, **compare cada fato** que você pretende registrar com o que **já existe** no CHANGELOG.

| Situação | O que fazer |
| --- | --- |
| Fato **já registrado** e a linha já está **completa** | **Não gravar de novo.** |
| Fato registrado, mas **faltam detalhes** | **Enriquecer** a linha existente. |
| Fato **parcialmente** registrado | Completar a linha ou uma única linha nova só com o que faltava. |
| Fato **ainda não** registrado | Adicionar linha nova normalmente. |

Mesmo fato = mesma ação concreta. Reformular com outras palavras **conta como duplicata**.

Se o chat inteiro já estiver coberto no arquivo, **não edite** e informe: "Nada novo a registrar; entradas já cobrem este chat."

---

## Bootstrap (primeiro pedido do chat = histórico; pedidos seguintes = lacunas)

Regra única do chat: primeiro pedido = histórico inteiro; pedidos seguintes = lacunas.

| Situação | O que fazer |
| --- | --- |
| **Primeiro pedido** do usuário **neste chat** para registrar o diário (mensagem pronta ou equivalente) | Gravar o **histórico inteiro** do chat até agora: forma **discreta** e **bem detalhada** de **tudo** falado/feito (decisões, pesquisas, números, nomes, URLs, comparações, pendências, bloqueios, o que ficou de fora e por quê). Cada relato com extremo detalhe (a ata do dia nasce da junção dos relatos). **Não** resumo curto. **Não** omitir fio. **Não** se preocupar com tamanho (sem teto). Vale **mesmo se** os `YYYY-MM.md` já tiverem entradas de outros dias ou chats. Anti-duplicata só evita repetir o que **já está completo** no arquivo. |
| Log vazio / só cabeçalho / nenhuma seção `## YYYY-MM-DD` na janela | Mesma obrigação: histórico deste chat; a janela de leitura achará pouco ou nada. |
| Pedidos **seguintes** no **mesmo** chat (bloco "Dia a dia" ou equivalente) | Varra o chat **inteiro** de novo. Registre **tudo** que ainda **não** estiver no diário. Não basta o que "surgiu depois do último pedido". Anti-duplicata contra o arquivo. Sem teto de tamanho para o que faltava. |

Formato no primeiro pedido e no preenchimento de lacunas: vários bullets `[tipo]` (longos se o fio pedir). **Proibido** enxugar por "ficar longo".

Continua **proibido** colar o chat como transcript literal ou listar mensagem a mensagem com falas. O relato cobre **todo o conteúdo** do chat (no primeiro pedido) ou **todas as lacunas** (nos pedidos seguintes), reescrito em prosa de diário, sem rastros de ferramenta.

No cabeçalho fixo de cada `CHANGELOG/YYYY-MM.md`, o ponteiro **Antes de editar** deve ser `skills/CHANGELOG-SKILL.md` (deste repo). Se ainda apontar para a skill do `__Confg-Projetos` (`/d/Docs Locais/Git/__Confg-Projetos/skills/CHANGELOG-SKILL.md`), para `IA/CHANGELOG-SKILL.md` ou outro caminho velho, **corrija** na mesma edição do primeiro pedido ou do dia a dia.

## Quando atualizar

Atualize o(s) `CHANGELOG/YYYY-MM.md` do repo quando o usuário pedir (mensagem pronta ou equivalente), ao **final** de um chat com trabalho relevante, ou quando houver fato útil para o próximo chat. Neste repo, isso inclui:

- Decisão de escopo, tom, estrutura ou processo
- Entrega concreta (texto, código, artefato, registro)
- Bloqueio identificado
- Documentação ou intenção atualizada
- **Primeiro pedido do chat**: histórico inteiro do chat, sem limite de tamanho, conforme Bootstrap
- **Pedidos seguintes no mesmo chat**: tudo do chat que ainda não estiver no diário

Como este repo é software, também: alteração de código/config, deploy/smoke, teste documentado, avanço relevante de etapa do ciclo de vida (`__Confg-Projetos/dominios/tech/ciclo-de-vida-software/`).

**Não registre:** bate-papo sem conteúdo de projeto, transcript literal colado, rastros de ferramenta, ou fato já registrado sem informação nova. No primeiro pedido do chat, "sem conteúdo" é raro: se conversaram o projeto, grava o histórico com detalhe.

---

## Como obter a data

1. Use `Today's date` do contexto do sistema, se existir.
2. Se não existir, pergunte ao usuário ou use data inferida de commits (indique `(data inferida)`).
3. Formato sempre **ISO: `YYYY-MM-DD`** nas seções.

---

## Formato obrigatório

Entradas **mais recentes no topo** (logo abaixo do cabeçalho fixo).

```markdown
## YYYY-MM-DD

- `[tipo]` Relato detalhado: o que foi feito, por que, como, com quem, onde, o que mudou, ligação com o que veio antes, resultado e pendência. Texto longo e específico; nunca telegrama.
```

### Tipos permitidos (use exatamente estes)

| Tag | Uso |
| --- | --- |
| `decisao` | Escolha de desenho, escopo, tom, o que não fazer |
| `texto` | Prosa, capítulo, trecho, revisão literária, registro discursivo |
| `pesquisa` | Levantamento, fonte, estudo, referência |
| `codigo` | Commit, script, app, config alterados |
| `infra` | Host, Tunnel, runner, rede, secrets no host |
| `teste` | Execução / smoke / verificação (ok ou falhou + motivo) |
| `deploy` | Subida DEV/HML/PRD ou equivalente |
| `docs` | Documentação, intenção, ficha, mapa |
| `bloqueio` | Impedimento externo ou dependência |
| `atualizacao` | Complemento posterior a registro antigo |

Use a tag que descrever o fato. Neste repo (software), `codigo` / `infra` / `deploy` / `teste` / `decisao` / `docs` são as mais comuns; `texto` e `pesquisa` entram quando couber. Não invente tags fora desta lista.

### Regras de redação

- **Relato detalhado (sempre):** cada bullet/relato é **extremamente detalhado**. Um relato **não** é a ata do dia. A **ata do dia** é a **junção** de todos os relatos sob o mesmo `## YYYY-MM-DD` (vários pedidos no dia, inclusive no meio do dia; vários chats). Quem ler o conjunto do dia precisa entender de verdade o que foi feito, por que, como, com quem, o que mudou, o resultado e a pendência. **Proibido** resumo curto, telegrama ou linha vaga que enfraqueça a ata do dia.
- **Sem teto de tamanho** e **sem** meta de "1 a 3 frases". Use quantas frases e quantos bullets forem necessários. Vários bullets no mesmo tema se o fio for longo.
- **Primeiro pedido do chat:** histórico inteiro do chat nesse nível de relato.
- **Pedidos seguintes:** todas as lacunas do chat, no mesmo nível de detalhe (não enxugar porque "já registrou um pouco").
- Em cada fato, inclua quando existir: **quem**, **onde** (arquivo, módulo, branch, PR, ambiente, URL), **o que**, **por que**, **como**, **resultado**, **pendência**, números, nomes, URLs e comparações.
- **Conecte** com entradas anteriores da janela.
- **Verbo no passado** ou particípio: "Escreveu", "Mergeou", "Corrigiu", "Registrou".
- **Sem** markdown pesado dentro da linha (pode ser um parágrafo longo no bullet).
- **Idioma:** português (BR), com acento e crase corretos (`__Confg-Projetos/skills/LINGUA-PT-BR.md`).
- Charset: hífen `-`, setas `->`, aspas retas; sem emoji nem tipografia curva.
- **Não apague** seções inteiras de dias antigos.
- **Pode reescrever** linha existente para enriquecer; se a edição for dias depois, marque `(detalhe acrescentado em YYYY-MM-DD)`.
- **Discrição:** prosa de diário com cara de pessoa; nunca rastros de ferramenta de apoio à escrita/automação.

---

## Procedimento (checklist)

1. Ler **este arquivo** (`CHANGELOG-SKILL.md`) por completo.
2. O repo é `league-of-legends-spell-timer`: abrir a pasta `CHANGELOG/` na raiz (criar se ainda não existir).
3. Obter **data de hoje**; calcular **data_corte** (dia 15 do mês anterior).
4. Abrir todos os `YYYY-MM.md` que intersectam data_corte..hoje; ler só as seções nessa janela. Gravar no `YYYY-MM.md` do dia do relato (criar o arquivo do mês se não existir).
5. Se for o **primeiro pedido** de registro **neste chat**: histórico inteiro do chat até agora, em relatos extremamente detalhados, sem teto de tamanho (vale mesmo com entradas antigas no arquivo; anti-duplicata só contra o que já está completo).
6. Se for pedido **seguinte** no mesmo chat: varra o chat inteiro e grave **tudo** que ainda não estiver no diário, no mesmo nível de detalhe (proibido resumo curto).
7. **Preservar** o cabeçalho fixo de cada `YYYY-MM.md` (`<!-- CHANGELOG:HEADER:START -->` até `END`), mas **corrigir** o ponteiro da skill se ainda apontar para caminho velho (`/d/Docs Locais/Git/__Confg-Projetos/skills/CHANGELOG-SKILL.md`, `IA/CHANGELOG-SKILL.md` ou outro). O caminho certo é `skills/CHANGELOG-SKILL.md` deste repo.
8. Redigir com discrição (nunca transcript literal; nunca rastro de ferramenta).
9. Se nenhuma alteração for necessária (tudo já coberto no arquivo e cabeçalho ok), **não salvar** e avisar.
10. Não commitar nem pushar a menos que o usuário peça (lote / verbo+alvo).

---

## Resumo por intervalo

Quando pedirem "de DD/MM/YYYY a DD/MM/YYYY":

1. Ler as seções `## YYYY-MM-DD` no intervalo.
2. Complementar com `git log --since --until` no repo, se útil.
3. Entregar resumo por dia ou por tema.
