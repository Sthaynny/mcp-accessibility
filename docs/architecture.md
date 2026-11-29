# Arquitetura

## Visão geral

```
Cliente MCP (Claude Code, Cursor, VS Code...)
        │  JSON-RPC sobre stdio
        ▼
src/index.ts ── StdioServerTransport
        │
src/server.ts ── createServer(repo)
        ├── tools/wcag.ts          search_wcag, get_wcag_criterion
        ├── tools/mobile.ts        get_mobile_guidelines
        ├── tools/technologies.ts  list_technologies, get_technology_guide, get_accessibility_checklist
        ├── tools/checks.ts        check_color_contrast, audit_html
        ├── resources.ts           a11y://wcag, a11y://mobile, a11y://technologies/{id}
        └── prompts/v1/prompts.ts  build-accessible-component, review-accessibility
                │
                ▼
        data/repository.ts (DataRepository) ── valida com data/schemas.ts (zod)
                │
                ▼
        data/ (JSON + Markdown) [+ pastas de A11Y_MCP_EXTRA_DATA]

        lib/ (puro, sem MCP): contrast.ts, html-audit.ts, format.ts, text.ts
```

## Camadas

| Camada | Responsabilidade | Depende de |
| --- | --- | --- |
| `index.ts` | Processo: transporte stdio, logs em stderr, sinais | server, repository |
| `server.ts` | Montar o `McpServer` e registrar tudo | tools, resources, prompts |
| `tools/`, `resources.ts`, `prompts/` | Adaptar entrada/saída MCP (schemas zod de input, Markdown de saída) | repository, lib |
| `data/repository.ts` | Ler, validar, mesclar pastas extras, indexar e consultar | schemas, lib/text |
| `data/schemas.ts` | Formato dos dados (fonte da verdade) e tipos TS | zod |
| `lib/` | Lógica pura e testável | node-html-parser |

Regra: `lib/` não importa nada de MCP; `tools/` não lê arquivos diretamente.

## Fluxo de uma chamada

1. O cliente envia `tools/call` com `get_technology_guide { technology: "nextjs" }`.
2. O SDK valida os argumentos com o schema zod declarado na tool.
3. A tool chama `repo.resolveTechnology("nextjs")`, que encontra `react` pelo alias.
4. `repo.getTips(react)` junta as dicas de `react` e de `html` (via `extends`) e ordena por severidade.
5. `format.technologyGuide()` monta o Markdown, que volta como `content[0].text`.

## Carregamento de dados

- Os dados são carregados uma vez por processo (`getRepository()`), na inicialização.
- `data/` do pacote é validado sempre. Erro nesses arquivos interrompe o servidor, porque é bug de release.
- Pastas de `A11Y_MCP_EXTRA_DATA` são validadas em modo tolerante: o que estiver inválido vira aviso no stderr e é ignorado, sem derrubar o servidor do usuário.
- Ordem de mesclagem: base → extras na ordem da variável. Tecnologia ou regra mobile com mesmo `id` é sobrescrita.
- Pastas iniciadas por `_` ou `.` são ignoradas (`_template`).

## Resolução de caminhos

`config.ts` resolve `../data/` relativo ao próprio arquivo. Funciona em dev (`src/config.ts`) e publicado (`dist/config.js`) porque os dois ficam um nível abaixo da raiz. Por isso `data/` vai no campo `files` do `package.json`.

## Execução TypeScript

O código roda direto com `node arquivo.ts` (type stripping nativo do Node ≥ 22.18). Para publicar, `tsc -p tsconfig.build.json` gera `dist/` e reescreve imports `.ts` → `.js` (`rewriteRelativeImportExtensions`). Consequências:

- Só sintaxe apagável (`erasableSyntaxOnly`): sem `enum`, `namespace` e parameter properties.
- `import type` obrigatório para tipos (`verbatimModuleSyntax`).
- O pacote publicado roda em Node ≥ 20 (JS puro).

## Pontos de extensão

| Quero... | Onde |
| --- | --- |
| Nova tecnologia | `data/technologies/<id>/` ([contributing.md](contributing.md)) |
| Nova tool | Função em `src/tools/<dominio>.ts`, registrada em `server.ts` |
| Nova regra de auditoria | Função `Rule` em `src/lib/html-audit.ts` + `RULES` |
| Novo campo nos dados | `src/data/schemas.ts` → `docs/data-model.md` → `_template` |
| Nova versão de prompts | `src/prompts/v2/` e troca do import em `server.ts` |
| Transporte HTTP (futuro) | Novo entrypoint usando `StreamableHTTPServerTransport` com o mesmo `createServer()` |
