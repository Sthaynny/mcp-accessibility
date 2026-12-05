# AGENTS.md

Guia para agentes de código (Claude, Codex, Copilot, Cursor, Gemini...) trabalharem neste repositório. Este é o arquivo de referência; `CLAUDE.md` só aponta para cá.

## O que é

Servidor MCP distribuído no npm como `mcp-a11y-guide`. Ele entrega conhecimento de acessibilidade (WCAG 2.2, ABNT NBR 17225, regras mobile e guias por tecnologia) e verificações (contraste, auditoria de HTML) para agentes que constroem interfaces. Transporte stdio, 100% offline e somente leitura.

## Mapa do repositório

```
src/
  index.ts, server.ts # bin stdio (logs só em stderr!) e createServer()
  config.ts           # caminhos (DATA_DIR), versão, A11Y_MCP_EXTRA_DATA
  data/schemas.ts     # schemas zod dos arquivos de data/ (fonte da verdade do formato)
  data/repository.ts  # carrega, valida, faz cache e consulta os dados
  lib/                # lógica pura: contrast, html-audit, format (Markdown), text (busca)
  tools/              # uma função register* por domínio (wcag, mobile, technologies, checks)
  resources.ts, prompts/v1/  # a11y://... e prompts versionados
data/
  global/wcag.json    # WCAG 2.2 completa
  global/mobile.json  # regras mobile (iOS/Android)
  global/nbr17225.json  # índice da ABNT NBR 17225 (não copie o texto da norma: © ABNT)
  technologies/<id>/  # technology.json (dicas) + notes.md (complementos)
  technologies/_template/  # modelo; pastas com "_" são ignoradas
tests/                # node:test, rodando .ts direto
scripts/              # validadores, new-technology, clean
.githooks/            # pre-commit, commit-msg, pre-push
docs/                 # documentação; docs/TMD.md é o documento técnico mestre
docs/context/         # contexto de produto e decisões em aberto: leia antes de mudanças grandes
docs/adr/             # decisões de arquitetura registradas
```

## Fluxo de trabalho (do primeiro prompt ao commit)

Siga em ordem para qualquer pedido que altere o repositório.

1. **Entender**: leia este arquivo e, em mudança grande, `docs/context/` e `docs/adr/`. Confirme com o usuário só o que o repositório não responde.
2. **Planejar**: identifique arquivos, dados, testes e docs afetados (regras abaixo). Veja se há comando pronto em "Fluxos".
3. **Implementar**: mudança mínima, no padrão do código vizinho. Fatos de WCAG/NBR vêm de fonte lida, nunca de memória.
4. **Testar**: todo comportamento novo tem teste, com caso positivo e negativo.
5. **Documentar**: docs afetadas e `CHANGELOG.md`.
6. **Verificar**: `npm run check` e `npm run build`. Falhou? Corrija a causa e rode de novo.
7. **Commit** (só quando pedido): Conventional Commits (`feat`, `fix`, `docs`, `data`, `refactor`, `test`, `build`, `ci`, `chore`). Nunca use `--no-verify`.
8. **Publicar** (só com confirmação explícita): `/release`.

## Verificações automáticas (hooks em `.githooks/`, ativados pelo `npm install`)

| Onde | O que roda |
| --- | --- |
| Hook `pre-commit` | `npm run check` |
| Hook `commit-msg` | formato da mensagem (`scripts/check-commit-msg.ts`) |
| Hook `pre-push` | `npm run build` |
| CI (`ci.yml`) | check, build, pack, mensagens do PR, smoke test em Node 20 |
| Release (`release.yml`) | tag = versão, check, build, publish |
| GitHub Packages (`publish-github.yml`) | publish com escopo (tag ou manual) |

## Fluxos

| Comando | Roteiro (qualquer agente pode seguir o arquivo) |
| --- | --- |
| `/add-technology` | `.claude/commands/add-technology.md` |
| `/tmd` | `.claude/commands/tmd.md` |
| `/release` | `.claude/commands/release.md` |

Regra nova no `audit_html`: função `Rule` em `src/lib/html-audit.ts`, inclua em `RULES` e teste em `tests/html-audit.test.ts`.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor local em stdio com `--watch` |
| `npm run inspect` | MCP Inspector no código local |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run validate:data` | Valida `data/` em modo estrito |
| `npm run check:harness` | Consistência: versão, docs das tools, AGENTS.md, stdout |
| `npm test` | Testes (`node --test`) |
| `npm run check` | typecheck, dados, harness e testes; rode antes de concluir |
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

## Antes de dizer "pronto"

- `npm run check` passou.
- Docs afetadas foram atualizadas (README, `docs/tools.md`, `docs/data-model.md`, TMD).
- Nenhum segredo e nenhum dado pessoal foi adicionado a `data/`.
