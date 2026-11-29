---
description: Gera ou atualiza o TMD (Technical Master Document) em docs/TMD.md a partir do estado atual do repositório
---

Atualize `docs/TMD.md` para refletir o estado **atual** do repositório. $ARGUMENTS

## Fontes (leia todas antes de escrever)

1. `package.json`: nome, versão, dependências, scripts, engines.
2. `src/`: tools registradas (`registerTool`), resources (`registerResource`), prompts (`src/prompts/*`), `INSTRUCTIONS` em `src/server.ts`, regras em `RULES` de `src/lib/html-audit.ts`.
3. `src/data/schemas.ts`: formato dos dados.
4. `npm run validate:data`: contagens reais de critérios, regras mobile, tecnologias e dicas. Use esses números, nunca estime.
5. `npm test`: quantos testes passam. Se algo falhar, registre no TMD em "Riscos" e avise.
6. `docs/context/*`, `docs/adr/*`, `CHANGELOG.md`.

## Regras

- Mantenha a estrutura de 15 seções do TMD atual. Pode acrescentar subseções, mas não remova seções.
- Atualize o cabeçalho: versão do documento = versão do `package.json`; "Atualizado em" = data de hoje (AAAA-MM-DD).
- Tabelas de tools, resources, prompts, componentes e ADRs devem bater 1:1 com o código.
- Requisitos (RF/RNF): mantenha os IDs existentes e acrescente novos no fim.
- Fatos apenas. O que não der para confirmar no repositório vai para `docs/context/open-questions.md`, não para o TMD.
- PT-BR, direto, sem floreio.

## Ao terminar

Mostre um resumo do que mudou no TMD (seções alteradas e números atualizados).
