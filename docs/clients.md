# Configuração nos clientes MCP

Em todos os casos o servidor roda via `npx -y mcp-a11y-guide` (stdio). Para usar o código local durante o desenvolvimento, troque por `node /caminho/do/repo/src/index.ts`.

## Claude Code

```bash
# só neste projeto (grava .mcp.json, que pode ir para o git)
claude mcp add --scope project a11y -- npx -y mcp-a11y-guide

# para todos os seus projetos
claude mcp add --scope user a11y -- npx -y mcp-a11y-guide

# com guias internos
claude mcp add a11y -e A11Y_MCP_EXTRA_DATA=/caminho/guias -- npx -y mcp-a11y-guide
```

Prompts aparecem como `/mcp__a11y__build-accessible-component` e resources podem ser anexados com `@a11y:a11y://technologies/react`.

Este repositório já traz um `.mcp.json` apontando para `src/index.ts`, para testar o servidor local no próprio projeto.

## Claude Desktop

`claude_desktop_config.json` (Windows: `%APPDATA%\Claude\`, macOS: `~/Library/Application Support/Claude/`):

```json
{
  "mcpServers": {
    "a11y": { "command": "npx", "args": ["-y", "mcp-a11y-guide"] }
  }
}
```

No Windows, se o `npx` não for encontrado, use `"command": "cmd", "args": ["/c", "npx", "-y", "mcp-a11y-guide"]`.

## Cursor

`.cursor/mcp.json` (projeto) ou `~/.cursor/mcp.json` (global), no mesmo formato `mcpServers` acima.

## VS Code (GitHub Copilot)

`.vscode/mcp.json`:

```json
{
  "servers": {
    "a11y": { "type": "stdio", "command": "npx", "args": ["-y", "mcp-a11y-guide"] }
  }
}
```

## Windsurf

`~/.codeium/windsurf/mcp_config.json`, no formato `mcpServers`.

## Dica de uso

Adicione ao `AGENTS.md`/`CLAUDE.md` do seu app:

```md
Ao criar ou alterar componentes de UI, consulte o MCP `a11y` (get_accessibility_checklist e get_technology_guide)
e cite os critérios WCAG atendidos.
```
