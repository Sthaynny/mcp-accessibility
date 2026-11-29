# Publicação no npm

## Antes da primeira publicação

1. **Nome do pacote.** `mcp-accessibility` e `a11y-mcp` já existem no npm. Este projeto usa `mcp-a11y-guide` (livre em 28/11/2026). Alternativa: escopo próprio, `@seu-usuario/mcp-accessibility`. Confira com `npm view <nome>`: E404 significa livre.
2. Preencha `author`, `repository`, `bugs` e `homepage` no `package.json` (estão com `<seu-usuario>`).
3. Ajuste o titular do copyright no `LICENSE`.
4. Crie a conta e faça login: `npm login`. Ative 2FA.

## Publicação manual

```bash
npm run check                 # typecheck, dados e testes
npm version patch             # ou minor / major: atualiza package.json e cria tag git
npm pack --dry-run            # confira os arquivos: dist/, data/, README, LICENSE, CHANGELOG
npm publish                   # prepublishOnly roda check + build de novo
git push --follow-tags
```

Teste o pacote antes de publicar:

```bash
npm pack                                  # gera mcp-a11y-guide-x.y.z.tgz
npx -y ./mcp-a11y-guide-x.y.z.tgz         # deve logar "pronto (stdio)" no stderr
npx @modelcontextprotocol/inspector npx -y ./mcp-a11y-guide-x.y.z.tgz
```

## Publicação automática (GitHub Actions)

`.github/workflows/release.yml` publica quando uma tag `v*` é enviada:

1. No npmjs.com, configure **Trusted Publishing** para o repositório (workflow `release.yml`). Sem token. Alternativa: um secret `NPM_TOKEN` (Automation token).
2. `npm version minor && git push --follow-tags`.
3. O workflow roda `npm run check`, `npm run build` e `npm publish --provenance`.

## Versionamento (SemVer)

| Mudança | Versão |
| --- | --- |
| Remover/renomear tool, parâmetro ou resource; mudar formato de `data/` de forma incompatível | **major** |
| Nova tool, tecnologia, regra ou parâmetro opcional | **minor** |
| Correção de conteúdo, texto, bug | **patch** |

Atualize o `CHANGELOG.md` antes do `npm version`.

## Registro oficial de MCPs (opcional)

Depois de publicado no npm, dá para listar o servidor no [MCP Registry](https://github.com/modelcontextprotocol/registry) com o `mcp-publisher` e um `server.json`. Isso exige o campo `mcpName` no `package.json`. Veja a documentação do registry para o formato atual.
