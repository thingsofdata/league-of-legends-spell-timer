---
name: diario
description: Lê e atualiza o diário do projeto em _agents/changelog/AAAA-MM.md. Use quando pedirem para registrar o dia, atualizar o changelog ou resumir o que foi feito em um período, e ao fim de um trabalho com fato novo.
---

# Diário do projeto

O diário fica em `_agents/changelog/AAAA-MM.md`, um arquivo por mês. Ele permite que uma conversa nova entenda o que aconteceu, por que e o que ficou pendente, sem reabrir as antigas. Não substitui o `git log` nem os `docs/`.

Este arquivo é igual em todos os repos. Mudanças nele começam no `__Config-Projetos-BigTech`.

## Antes de escrever

1. Confira a data de hoje.
2. Leia as entradas desde o dia 15 do mês anterior. Em 10/07, por exemplo, leia desde 15/06, o que envolve dois arquivos.
3. Releia a conversa inteira. Registre tudo o que ainda não está no diário, e não só o que surgiu depois do último registro.
4. Compare cada fato com o que já está escrito:
   - já está completo: não repita, nem com outras palavras;
   - está incompleto: complete a linha que existe;
   - não está: acrescente.
5. Se não houver nada novo, não altere o arquivo e avise.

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

O dia mais recente fica no topo:

```markdown
# Diário - AAAA-MM

## AAAA-MM-DD

- `[tipo]` Relato detalhado.
```

Não apague nem resuma dias antigos. Se completar uma linha dias depois, marque `(detalhe acrescentado em AAAA-MM-DD)`. Se o merge der conflito no diário, mantenha os relatos dos dois lados sob a mesma data.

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

Leia as entradas do período, complete com `git log --since --until` se ajudar e responda por dia ou por tema.
