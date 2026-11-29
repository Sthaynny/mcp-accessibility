# HTML / CSS: complementos

## Ordem de decisão ao construir um componente

1. Existe elemento HTML nativo? Use-o (`button`, `details/summary`, `dialog`, `select`, `input type="range"`).
2. Não existe? Procure o padrão no [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) (tabs, combobox, menu, tree, grid) e implemente **papel + estado + teclado** completos.
3. Teste com teclado (Tab, Shift+Tab, Enter, Espaço, setas, Esc) e com um leitor de tela (NVDA + Firefox/Chrome, VoiceOver + Safari).

## Classe utilitária para texto só para leitores de tela

```css
.sr-only {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0);
  white-space: nowrap; border: 0;
}
```

## Armadilhas comuns

- `display: none` e `visibility: hidden` escondem do leitor de tela; `opacity: 0` não esconde.
- `aria-hidden="true"` em algo que recebe foco cria um "foco fantasma". Use `inert` para esconder regiões inteiras.
- `role="button"` em `div` exige `tabindex="0"` e tratamento de Enter **e** Espaço.
- `title` não é um rótulo confiável: não aparece no toque e é lido de forma inconsistente.
- Ícones de fonte (`<i class="icon-x">`) precisam de `aria-hidden="true"` e o botão precisa de nome.
