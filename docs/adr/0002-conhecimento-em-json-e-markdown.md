# ADR-0002: Conhecimento em JSON e Markdown versionados, validados por zod

- **Status:** Aceito
- **Data:** 2026-11-28

## Contexto

O valor do projeto está no conteúdo, que precisa ser fácil de revisar em PR, estender por times (dados próprios) e consultar com filtros (tecnologia, categoria, severidade, WCAG).

## Decisão

- `data/global/wcag.json` e `data/global/mobile.json` como bases globais.
- `data/technologies/<id>/technology.json` (estruturado) + `notes.md` (livre).
- Schemas zod em `src/data/schemas.ts` como fonte única do formato; `npm run validate:data` no CI.
- Exemplos de código como array de linhas no JSON.
- Pastas extras via `A11Y_MCP_EXTRA_DATA`, mescladas por `id`.

## Consequências

- Sem banco, sem build de conteúdo e sem rede: o pacote é autocontido.
- Busca simples por tokens (sem embeddings). Suficiente para o volume atual, mas pode precisar de índice se o conteúdo crescer muito.

## Alternativas consideradas

- YAML/front-matter: mais legível, mas adiciona dependência e ambiguidade de tipos.
- Só Markdown: difícil filtrar por severidade, categoria e WCAG.
- Buscar a WCAG online: viola o princípio offline e depende da disponibilidade da W3C.
