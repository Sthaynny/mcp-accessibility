# React: complementos

## Configuração recomendada

```bash
npm i -D eslint-plugin-jsx-a11y @testing-library/react @testing-library/user-event vitest-axe
```

```js
// eslint.config.js
import jsxA11y from 'eslint-plugin-jsx-a11y';
export default [jsxA11y.flatConfigs.recommended];
```

## Next.js

- Defina `lang` no `<html>` em `app/layout.tsx`.
- Use `export const metadata = { title: '...' }` ou `generateMetadata` por rota.
- `next/image` exige `alt`. Use `alt=""` para imagens decorativas.
- O App Router anuncia mudanças de rota, mas o foco não é movido automaticamente. Avalie mover o foco para o `<h1>`.

## Bibliotecas de componentes

Antes de construir combobox, menu, tabs, datepicker ou drag and drop do zero, avalie uma biblioteca que já implementa o padrão do APG (React Aria Components, Radix, Ariakit, Headless UI). Esses componentes são os mais difíceis de acertar.

## Armadilhas

- `autoFocus` em páginas inteiras desorienta quem usa leitor de tela. Use só em modais ou quando o fluxo exigir.
- Conteúdo renderizado condicionalmente que muda a posição do foco (ex.: remover o botão que estava focado) faz o foco cair no `<body>`. Mova o foco para um lugar lógico.
- `dangerouslySetInnerHTML` com HTML de CMS precisa da mesma revisão de semântica (headings, alt).
