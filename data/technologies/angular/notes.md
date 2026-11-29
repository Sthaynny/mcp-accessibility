# Angular: complementos

## Lint de templates

```bash
ng add @angular-eslint/schematics
```

No `eslint.config.js`, inclua `...angular.configs.templateAccessibility` para os arquivos `*.html`.

## CDK a11y em uma linha cada

- `FocusTrap` / `cdkTrapFocus`: prende o foco num contêiner.
- `LiveAnnouncer`: anuncia mensagens sem mover o foco.
- `FocusMonitor`: diferencia foco por teclado, mouse e toque (útil para estilizar `:focus-visible`).
- `ListKeyManager` / `ActiveDescendantKeyManager`: navegação por setas em listas, menus e listboxes.
- `cdkAriaLive`: diretiva para live region declarativa.

## Armadilhas

- Componentes com `ViewEncapsulation` não afetam a árvore de acessibilidade, mas o elemento host sim: evite `display: contents` em hosts que carregam ARIA.
- `*ngIf`/`@if` removendo o elemento focado joga o foco no `<body>`.
