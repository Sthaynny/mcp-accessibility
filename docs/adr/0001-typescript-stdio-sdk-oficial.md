# ADR-0001: TypeScript, SDK oficial do MCP e transporte stdio

- **Status:** Aceito
- **Data:** 2026-11-28

## Contexto

O objetivo é publicar no npm e rodar via `npx` em qualquer cliente MCP (Claude Code, Desktop, Cursor, VS Code).

## Decisão

- TypeScript com `@modelcontextprotocol/sdk` (API `McpServer.registerTool/registerResource/registerPrompt`).
- Transporte **stdio**: é o que todos os clientes suportam para servidores locais via `npx`.
- `createServer()` fica separado do transporte, para testes in-memory e um futuro entrypoint HTTP.

## Consequências

- Logs só em stderr: stdout é o canal do protocolo.
- Uso remoto (HTTP) exige um novo entrypoint, mas não exige refatoração.

## Alternativas consideradas

- Python (FastMCP): o ecossistema npm e o `npx` são o caminho mais simples para o público JS/TS.
- Frameworks de terceiros (FastMCP-TS, mcp-framework): adicionam dependência sem ganho relevante para um servidor somente leitura.
