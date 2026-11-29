# Flutter: complementos

## Depuração

- `MaterialApp(showSemanticsDebugger: true)` mostra o que o leitor de tela "vê".
- Flutter Web: a árvore de semântica só é gerada quando um leitor de tela é detectado ou quando se chama `SemanticsBinding.instance.ensureSemantics()`.

## Formulários

- `TextField(decoration: InputDecoration(labelText: 'E-mail', errorText: erro))` já associa rótulo e erro.
- Use `autofillHints: [AutofillHints.email]` e envolva o formulário em `AutofillGroup`.
- `keyboardType: TextInputType.emailAddress` para o teclado certo.

## Ordem de leitura

`Semantics(sortKey: OrdinalSortKey(1))` dentro de um `FocusTraversalGroup` / `Semantics(explicitChildNodes: true)` permite ajustar a ordem quando o layout visual (ex.: `Stack`) não coincide com a ordem lógica.

## Armadilhas

- `Opacity(opacity: 0)` continua na árvore de semântica; use `Visibility` ou `ExcludeSemantics`.
- `InkWell` sem filho com texto fica sem nome: adicione `Semantics(label: ...)`.
