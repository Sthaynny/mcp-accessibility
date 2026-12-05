# Publicação no npm

## Antes da primeira publicação

1. **Nome do pacote.** `mcp-accessibility` e `a11y-mcp` já existem no npm. Este projeto usa `mcp-a11y-guide` (livre em 28/11/2026). Alternativa: escopo próprio, `@seu-usuario/mcp-accessibility`. Confira com `npm view <nome>`: E404 significa livre.
2. Crie a conta no npmjs.com, ative 2FA e faça `npm login`.

## Publicação manual

Com a versão já ajustada e commitada (comando `/release`):

```bash
npm run check
npm pack --dry-run            # confira os arquivos: dist/, data/, README, LICENSE, CHANGELOG
npm publish                   # prepublishOnly roda check + build de novo
git tag v1.0.0                # use a versão do package.json
git push origin main --tags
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
2. `git tag vX.Y.Z && git push origin vX.Y.Z` (a tag precisa bater com o `package.json`).
3. O workflow roda `npm run check`, `npm run build` e `npm publish --provenance`. Se a versão já estiver no npm, ele não publica de novo.

## GitHub Packages

`.github/workflows/publish-github.yml` publica `@sthaynny/mcp-a11y-guide` quando uma tag `v*` é enviada ou manualmente:

```bash
gh workflow run publish-github.yml
```

Usa o `GITHUB_TOKEN` do próprio Actions. O escopo é aplicado só durante o workflow: no npm o nome continua `mcp-a11y-guide`.

Para instalar, o GitHub Packages exige autenticação, mesmo em pacote público. No `~/.npmrc`, com um token pessoal (classic) com `read:packages`:

```
@sthaynny:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=SEU_TOKEN
```

## Versionamento (SemVer)

| Mudança | Versão |
| --- | --- |
| Remover/renomear tool, parâmetro ou resource; mudar formato de `data/` de forma incompatível | **major** |
| Nova tool, tecnologia, regra ou parâmetro opcional | **minor** |
| Correção de conteúdo, texto, bug | **patch** |

Atualize o `CHANGELOG.md` junto com a versão; o `check:harness` falha se divergirem.

## Registro oficial de MCPs (opcional)

Depois de publicado no npm, dá para listar o servidor no [MCP Registry](https://github.com/modelcontextprotocol/registry) com o `mcp-publisher` e um `server.json`. Isso exige o campo `mcpName` no `package.json`. Veja a documentação do registry para o formato atual.
