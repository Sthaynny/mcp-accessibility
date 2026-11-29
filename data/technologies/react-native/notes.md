# React Native: complementos

## Props ARIA x props legadas

Desde o RN 0.71 existem aliases no estilo web: `role`, `aria-label`, `aria-hidden`, `aria-checked`, `aria-expanded`, `aria-live` etc. Prefira esses aliases em código novo; as props `accessibility*` continuam funcionando.

## Teste

```tsx
import { render, screen, userEvent } from '@testing-library/react-native';

render(<Favorito />);
await userEvent.press(screen.getByRole('button', { name: 'Favoritar' }));
expect(screen.getByRole('button', { name: 'Favoritar' })).toBeSelected();
```

## Expo

- `expo-router` usa os títulos de `Stack.Screen` como título da tela anunciado.
- Teste em aparelho real: o simulador iOS não tem VoiceOver completo (use o Accessibility Inspector).

## Armadilhas

- `accessible` num contêiner com botões dentro "engole" os botões: eles deixam de ser focáveis individualmente.
- `accessibilityHint` é opcional e muitas pessoas desativam; não coloque informação essencial só nele.
- `TextInput` sem `accessibilityLabel` e com placeholder: o placeholder some ao digitar.
