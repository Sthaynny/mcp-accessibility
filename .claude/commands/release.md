---
description: Prepara e publica uma nova versão no npm
argument-hint: <patch|minor|major>
---

Prepare a release: $ARGUMENTS

1. `git status` limpo e `main` atualizada.
2. Escolha a versão pela tabela SemVer de `docs/publishing.md`.
3. `npm version <nova> --no-git-tag-version`.
4. No `CHANGELOG.md`, mova "Não lançado" para `## [<nova>] - AAAA-MM-DD`. Atualize o cabeçalho do `docs/TMD.md`.
5. `npm run check && npm run build && npm pack --dry-run`.
6. Commit `chore: release v<nova>`.
7. **Peça confirmação ao usuário** antes de publicar, criar tag ou fazer push: publicação no npm não se desfaz.
8. Siga `docs/publishing.md` e confirme com `npm view mcp-a11y-guide version`.
