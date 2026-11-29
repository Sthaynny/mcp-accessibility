# ADR-0004: Auditoria de HTML estática e heurística

- **Status:** Aceito
- **Data:** 2026-11-28

## Contexto

Agentes geram trechos de HTML/JSX e se beneficiam de um retorno imediato. axe-core exige DOM real (navegador ou jsdom), o que pesa no pacote e no tempo de inicialização.

## Decisão

`audit_html` usa `node-html-parser` com regras próprias em `src/lib/html-audit.ts`, focadas em problemas detectáveis só pela marcação. A saída sempre avisa que não substitui axe-core nem teste manual.

## Consequências

- Rápido, leve e offline.
- Não avalia CSS computado, contraste real, JavaScript nem nome acessível completo (algoritmo accname simplificado).
- Integrar axe-core no futuro deve ser opcional (ver `docs/context/open-questions.md`).
