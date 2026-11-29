# iOS (SwiftUI): complementos

## Equivalências UIKit

| SwiftUI | UIKit |
| --- | --- |
| `.accessibilityLabel` | `accessibilityLabel` |
| `.accessibilityAddTraits(.isHeader)` | `accessibilityTraits.insert(.header)` |
| `.accessibilityElement(children: .combine)` | `isAccessibilityElement = true` no contêiner + label combinado |
| `.accessibilityHidden(true)` | `isAccessibilityElement = false` / `accessibilityElementsHidden` |
| `AccessibilityNotification.Announcement` | `UIAccessibility.post(notification: .announcement, argument:)` |
| `.accessibilityAction(named:)` | `accessibilityCustomActions` |

## Rotor customizado

`.accessibilityRotor("Erros") { ForEach(erros) { AccessibilityRotorEntry($0.mensagem, id: $0.id) } }` deixa a pessoa pular direto entre itens relevantes (erros de formulário, links, títulos).

## Armadilhas

- `.onTapGesture` sem `.isButton` faz o VoiceOver não anunciar que dá para tocar.
- `.font(.system(size: 14))` não escala: use `.font(.system(size: 14, relativeTo: .body))` ou estilos de texto.
- Textos com `lineLimit(1)` cortam em tamanhos grandes: permita mais linhas em `isAccessibilitySize`.
