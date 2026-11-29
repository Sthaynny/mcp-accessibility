# Android (Compose): complementos

## Equivalências com Views XML

| Compose | Views |
| --- | --- |
| `contentDescription` | `android:contentDescription` |
| `semantics { heading() }` | `ViewCompat.setAccessibilityHeading(view, true)` |
| `semantics(mergeDescendants = true)` | `android:focusable="true"` + `android:screenReaderFocusable="true"` no pai |
| `liveRegion = LiveRegionMode.Polite` | `android:accessibilityLiveRegion="polite"` |
| `customActions` | `ViewCompat.addAccessibilityAction` |
| `paneTitle` | `android:accessibilityPaneTitle` |

## Ordem de travessia

`Modifier.semantics { isTraversalGroup = true }` + `traversalIndex = 1f` ajustam a ordem quando o layout visual (ex.: `Box` com sobreposição) não reflete a ordem lógica.

## Armadilhas

- `Modifier.clickable` sem `onClickLabel` faz o TalkBack dizer só "toque duas vezes para ativar". Dê um rótulo de ação.
- `Modifier.pointerInput { detectTapGestures }` não é acessível: prefira `clickable`.
- Strings de `contentDescription` devem vir de `stringResource` para tradução.
