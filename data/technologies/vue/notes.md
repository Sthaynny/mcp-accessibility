# Vue: complementos

## Lint

```bash
npm i -D eslint-plugin-vuejs-accessibility
```

```js
// eslint.config.js
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility';
export default [...pluginVueA11y.configs['flat/recommended']];
```

## Nuxt

- `app.head.htmlAttrs.lang` em `nuxt.config.ts` para definir o idioma.
- `<NuxtRouteAnnouncer />` no `app.vue` anuncia a troca de página.
- O módulo `@nuxt/a11y` roda axe em desenvolvimento.

## Armadilhas

- `v-show` mantém o elemento no DOM com `display: none`, o que esconde também do leitor de tela (esperado). `v-if` remove: cuidado com o foco que estava dentro dele.
- `@click` em `div` sem `role`, `tabindex` e `@keydown.enter/.space` não funciona no teclado.
