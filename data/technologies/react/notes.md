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

## ⚠️ Problema: Falsos positivos em testes de contraste com tokens de pacotes externos

Quando você testa contraste com cores de um **sistema de design externo** (em `node_modules`), o teste pode não conseguir validar corretamente o valor hexadecimal original. Resultado: **falsos positivos** (testes passam quando deveriam falhar).

**Por quê?** O valor hex pode estar em formato CSS variable, interpolado no build ou não estar presente no contexto do teste.

**Como evitar:**
1. Sempre teste **ambos os casos**: cores que devem passar AA E cores com contraste insuficiente.
2. Converta tokens para valores hex/rgb explícitos no seu teste.
3. Use o `check_color_contrast` do MCP para validar antes de usar em componentes.

**Exemplo:**
```typescript
// ❌ Falso positivo (pode passar mesmo com contraste ruim)
import { colors } from '@seu-ds/tokens';
test('botão tem contraste', () => {
  checkContrast(colors.text, colors.bg); // tokens podem não ser resolvidos
});

// ✅ Correto: valores explícitos + teste de falha
test('botão tem contraste suficiente', () => {
  expect(checkContrast('#000', '#fff').results.textAA.pass).toBe(true);
});

test('garante que detecção de falha funciona', () => {
  // teste com cores que devem falhar
  expect(checkContrast('#ccc', '#fff').results.textAA.pass).toBe(false);
});
```
