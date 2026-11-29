# Documentação

| Documento | Conteúdo | Para quem |
| --- | --- | --- |
| [TMD.md](TMD.md) | **Technical Master Document**: visão completa do projeto (escopo, arquitetura, dados, interface MCP, qualidade, release, riscos, roadmap) | Todos |
| [architecture.md](architecture.md) | Camadas, fluxo de uma chamada e pontos de extensão | Quem altera código |
| [data-model.md](data-model.md) | Formato de `wcag.json`, `mobile.json`, `technology.json` e `notes.md` | Quem adiciona conteúdo |
| [tools.md](tools.md) | Referência de tools, resources e prompts | Quem usa ou integra |
| [clients.md](clients.md) | Configuração em Claude Code, Claude Desktop, Cursor, VS Code e Windsurf | Quem usa |
| [contributing.md](contributing.md) | Como adicionar tecnologia, dica, regra mobile ou regra de auditoria | Quem contribui |
| [publishing.md](publishing.md) | Versionamento e publicação no npm | Mantenedores |
| [context/](context/README.md) | Contexto de produto: visão, público, glossário, roadmap, decisões em aberto | Agentes e mantenedores |
| [adr/](adr/README.md) | Registros de decisão de arquitetura | Mantenedores |

## Como o agente usa esta pasta

- `AGENTS.md` (raiz) aponta para cá. O agente lê `context/` antes de mudanças grandes.
- O comando `/tmd` (`.claude/commands/tmd.md`) regenera o `TMD.md` a partir do código, de `data/` e destes documentos. Use-o sempre que quiser o documento técnico atualizado.
- Ao mudar o comportamento, o agente atualiza o documento correspondente na mesma tarefa.
