# AGENTS.md

Guia para agentes de código (Claude, Codex, Copilot, Cursor, Gemini...) trabalharem neste repositório. Este é o arquivo de referência; `CLAUDE.md` só aponta para cá.

## O que é

Servidor MCP publicado no npm como `mcp-a11y-guide`. Ele entrega conhecimento de acessibilidade (WCAG 2.2, regras mobile e guias por tecnologia) e verificações (contraste, auditoria de HTML) para agentes que constroem interfaces. Transporte stdio, 100% offline e somente leitura.

## Mapa do repositório

```
src/
  index.ts            # bin: conecta o servidor ao stdio (logs só em stderr!)
  server.ts           # createServer(): registra tools, resources e prompts
  config.ts           # caminhos (DATA_DIR), versão, A11Y_MCP_EXTRA_DATA
  data/schemas.ts     # schemas zod dos arquivos de data/ (fonte da verdade do formato)
  data/repository.ts  # carrega, valida, faz cache e consulta os dados
  lib/                # lógica pura: contrast, html-audit, format (Markdown), text (busca)
  tools/              # uma função register* por domínio (wcag, mobile, technologies, checks)
  resources.ts        # a11y://...
  prompts/v1/         # prompts versionados: build-accessible-component, review-accessibility
data/
  global/wcag.json    # WCAG 2.2 completa
  global/mobile.json  # regras mobile (iOS/Android)
  technologies/<id>/  # technology.json (dicas) + notes.md (complementos)
  technologies/_template/  # modelo; pastas com "_" são ignoradas
tests/                # node:test, rodando .ts direto
scripts/              # validate-data, new-technology, clean
docs/                 # documentação; docs/TMD.md é o documento técnico mestre
docs/context/         # contexto de produto e decisões em aberto: leia antes de mudanças grandes
docs/adr/             # decisões de arquitetura registradas
```

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor local em stdio com `--watch` |
| `npm run inspect` | MCP Inspector no código local |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run validate:data` | Valida `data/` em modo estrito |
| `npm test` | Testes (`node --test`) |
| `npm run check` | Os três acima; rode antes de concluir qualquer tarefa |
| `npm run build` | Compila para `dist/` |
| `npm run new:technology -- <id> "<Nome>" <web\|mobile>` | Cria pasta de tecnologia a partir do template |

## Regras do projeto

1. **TypeScript executado direto pelo Node** (type stripping). Só sintaxe apagável: nada de `enum`, `namespace` ou parameter properties no construtor. Imports relativos terminam em `.ts`; o build reescreve para `.js`.
2. **Nunca escreva em stdout** no servidor (`console.log` quebra o protocolo stdio). Use `console.error`.
3. **Tools são somente leitura** e marcadas com `READ_ONLY`. Respostas em Markdown, curtas, com critério WCAG citado. Formatação centralizada em `src/lib/format.ts`.
4. **Formato de dados muda em um lugar só**: `src/data/schemas.ts`. Ao alterar, atualize `docs/data-model.md`, o `_template` e os testes.
5. **Conteúdo em PT-BR**; títulos oficiais WCAG em inglês. IDs em kebab-case, com prefixo da tecnologia nas dicas (`react-...`).
6. Toda dica e regra referencia critérios WCAG existentes. O `validate:data` falha se não referenciar.
7. Mudou tool, resource ou prompt? Atualize `docs/tools.md`, a tabela do `README.md` e `tests/server.test.ts`.
8. Mudança de arquitetura ou de dependência? Registre um ADR em `docs/adr/` e reflita no `docs/TMD.md`.
9. Registre mudanças visíveis no `CHANGELOG.md` (seção "Não lançado").

## Tarefas comuns

- **Adicionar tecnologia**: veja `docs/contributing.md#adicionar-uma-tecnologia` ou o comando `/add-technology`.
- **Adicionar regra ao `audit_html`**: nova função `Rule` em `src/lib/html-audit.ts`, inclua em `RULES` e crie um teste em `tests/html-audit.test.ts` (caso positivo e negativo).
- **Gerar ou atualizar o TMD**: comando `/tmd` (`.claude/commands/tmd.md`). Ele lê código, dados e docs e reescreve `docs/TMD.md`.
- **Publicar**: `docs/publishing.md`.

## Antes de dizer "pronto"

- `npm run check` passou.
- Docs afetadas foram atualizadas (README, `docs/tools.md`, `docs/data-model.md`, TMD).
- Nenhum segredo e nenhum dado pessoal foi adicionado a `data/`.
