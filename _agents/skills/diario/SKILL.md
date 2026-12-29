---
name: diario
description: Lê e atualiza o diário do projeto, um arquivo por relato em _agents/changelog/AAAA-MM/. Use quando pedirem para registrar o dia, atualizar o changelog ou resumir o que foi feito em um período, e ao fim de um trabalho com fato novo.
---

# Diário do projeto

Cada relato é um arquivo em `_agents/changelog/AAAA-MM/`, a pasta do mês. O diário permite que uma conversa nova entenda o que aconteceu, por que e o que ficou pendente, sem reabrir as antigas. Não substitui o `git log` nem os `docs/`.

Até dezembro de 2026 o diário era um arquivo por mês, `_agents/changelog/AAAA-MM.md`. Esses ficam como estão: leia quando precisar, sem dividir nem acrescentar nada.

Este arquivo é igual nos repos do `bigtech`. Mudanças nele começam no `__Config-BigTech`.

## Como ler

Liste a pasta do mês e escolha pelo nome do arquivo. Abra só o que tem relação com a tarefa. Para achar o que ficou pendente, rode `grep -rnE "\[pendencia\]|Encerra:" _agents/changelog`. Pendência já resolvida também aparece, porque relato antigo não muda: antes de tratar uma como aberta, veja se um relato mais novo a encerra.

## Antes de escrever

1. Confira a data de hoje.
2. Releia a conversa inteira. Registre tudo o que ainda não está no diário, e não só o que surgiu depois do último registro.
3. Se esta conversa já tem um relato de hoje sobre o mesmo assunto, complete aquele arquivo. Senão, crie outro.
4. Procure o assunto na pasta do mês. O que outra conversa já registrou não se repete: cite o nome do arquivo dela.
5. Se não houver nada novo, não crie arquivo e avise.

## O que registrar

Decisão, entrega, pesquisa, mudança de código ou de configuração, teste (com o resultado, inclusive falha), deploy, bloqueio, pendência e o que ficou de fora. Registre o fato, não a conversa: sem transcrição e sem passo a passo das ferramentas usadas. Segredo não entra.

## Como escrever

O Tiago quer relatos detalhados, sem limite de tamanho. Escreva para quem não viu a conversa e precisa continuar o trabalho. Em cada relato, inclua o que existir:

- quem pediu ou decidiu, e por quê;
- o que mudou e onde: arquivo, branch, PR, ambiente, URL;
- como foi feito, com nomes e números exatos;
- o resultado, o que ficou de fora e o que ficou pendente;
- a ligação com um registro anterior, quando um for consequência do outro.

Use prosa, no passado: "Corrigiu", "Decidiu", "Publicou". Um assunto longo pode ocupar vários itens.

## Formato

O nome do arquivo é a data e o assunto em poucas palavras, sem acento: `AAAA-MM-DD_assunto_curto.md`. É por ele que as outras conversas decidem se abrem, então diga o assunto de verdade: `2027-01-08_limite_de_upload_do_pdf.md`, e não `2027-01-08_ajustes.md`.

```markdown
# AAAA-MM-DD - Assunto em uma linha

- `[tipo]` Relato detalhado.
```

Não apague nem resuma relato antigo, e não mexa no de outra conversa. Para corrigir ou completar um deles, escreva um relato novo do tipo `atualizacao`, com o nome do arquivo antigo. Quando uma pendência se resolver, encerre-a assim: ``- `[atualizacao]` Encerra: 2027-01-08_limite_de_upload_do_pdf.md, a pendência do limite na API. Resolvida no PR 90.``

| Tipo | Uso |
| --- | --- |
| `decisao` | Escolha de escopo, desenho ou tom, e o que ficou de fora |
| `texto` | Capítulo, trecho ou revisão de texto |
| `pesquisa` | Fonte, estudo ou referência |
| `codigo` | Código, script ou configuração |
| `correcao` | Erro corrigido, com a causa |
| `banco` | Tabela, migração ou dados |
| `infra` | Servidor, rede, URL ou acesso |
| `teste` | O que foi testado e o resultado |
| `deploy` | Subida para DEV, HML ou PRD |
| `docs` | Documentação, ficha ou regra |
| `auditoria` | Revisão feita e o que ela achou |
| `bloqueio` | O que impede de seguir |
| `pendencia` | O que falta fazer, e de quem depende |
| `atualizacao` | Complemento de um registro antigo |

Se nenhum tipo servir, use o mais próximo.

Leve o diário no mesmo PR do trabalho que ele descreve.

## Resumo de um período

Leia os relatos do período, complete com `git log --since --until` se ajudar e responda por dia ou por tema.
