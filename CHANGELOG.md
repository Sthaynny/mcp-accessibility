# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado

- Publicação no GitHub Packages como `@sthaynny/mcp-a11y-guide`.

## [1.0.0] - 2026-12-05

Primeira versão para publicação no npm.

### Adicionado

- ABNT NBR 17225:2025: índice de 96 requisitos e 50 recomendações, tool `get_nbr17225_requirements` e resource `a11y://nbr17225`.
- Itens da NBR em `get_wcag_criterion` e nos prompts de construção e revisão.
- Harness de agentes: fluxo no `AGENTS.md`, git hooks, `check:harness`, validação de commits e comando `/release`.

### Alterado

- Metadados do pacote (autor, repositório) preenchidos.
- Release confere a tag com a versão e não republica versão existente.

## [0.1.0] - 2026-11-28

### Adicionado

- Servidor MCP stdio `mcp-a11y-guide`.
- Base WCAG 2.2 (86 critérios + 4.1.1 obsoleto) com resumos em PT-BR.
- 20 regras de acessibilidade mobile (iOS/Android).
- Guias para html, react, angular, vue, react-native, flutter, android-compose e ios-swiftui.
- Tools: `list_technologies`, `get_technology_guide`, `get_accessibility_checklist`, `get_mobile_guidelines`, `search_wcag`, `get_wcag_criterion`, `check_color_contrast`, `audit_html`.
- Resources `a11y://` e prompts `build-accessible-component` e `review-accessibility`.
- Pastas extras de dados via `A11Y_MCP_EXTRA_DATA`.
