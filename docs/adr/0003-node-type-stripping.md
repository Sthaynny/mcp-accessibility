# ADR-0003: Rodar TypeScript direto no Node e compilar só para publicar

- **Status:** Aceito
- **Data:** 2026-11-28

## Contexto

Queremos dev, testes e scripts sem `tsx`/`ts-node`/bundler, mas o pacote publicado precisa rodar em Node ≥ 20.

## Decisão

- Desenvolvimento com type stripping nativo (Node ≥ 22.18): `node src/index.ts`, `node --test`.
- `tsc` (TypeScript 7) com `rewriteRelativeImportExtensions` gera `dist/` para o npm.
- `erasableSyntaxOnly` e `verbatimModuleSyntax` garantem compatibilidade com o type stripping.

## Consequências

- Zero dependências de runtime para TS em dev; testes com `node:test`.
- Proibido usar `enum`, `namespace` e parameter properties.
- Contribuidores precisam de Node ≥ 22.18.
