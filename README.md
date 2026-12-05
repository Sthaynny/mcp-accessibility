# mcp-a11y-guide

Servidor [MCP (Model Context Protocol)](https://modelcontextprotocol.io) que dá a agentes de código (Claude Code, Claude Desktop, Cursor, VS Code Copilot, Windsurf...) conhecimento de **acessibilidade** para construir e revisar interfaces:

- **WCAG 2.2 completa**: os 86 critérios de sucesso com nível, princípio, resumo em PT-BR e link oficial.
- **ABNT NBR 17225:2025** (web): índice dos 96 requisitos e 50 recomendações, com os critérios WCAG de cada um.
- **Regras mobile** para iOS e Android: alvos de toque, VoiceOver/TalkBack, Dynamic Type, gestos, foco e movimento.
- **Guias por tecnologia** com exemplos "evite/prefira": HTML/CSS, React (Next.js), Angular, Vue (Nuxt), React Native (Expo), Flutter, Android (Jetpack Compose) e iOS (SwiftUI).
- **Verificações**: razão de contraste WCAG e auditoria estática de HTML.

Funciona offline: todo o conhecimento vem dentro do pacote e nenhuma chamada de rede é feita.

## Instalação

Requer Node.js 20 ou superior. Não precisa instalar globalmente, o cliente MCP executa via `npx`.

### Claude Code

```bash
claude mcp add a11y -- npx -y mcp-a11y-guide
```

### Claude Desktop, Cursor, Windsurf e outros (JSON)

```json
{
  "mcpServers": {
    "a11y": {
      "command": "npx",
      "args": ["-y", "mcp-a11y-guide"]
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "a11y": { "type": "stdio", "command": "npx", "args": ["-y", "mcp-a11y-guide"] }
  }
}
```

Mais clientes e opções em [docs/clients.md](docs/clients.md).

## O que o servidor oferece

### Tools

| Tool | Para quê |
| --- | --- |
| `list_technologies` | Lista as tecnologias com guia |
| `get_technology_guide` | Dicas, exemplos de código, ferramentas e complementos de uma tecnologia |
| `get_accessibility_checklist` | Checklist para construir ou revisar uma tela/componente (ex.: foco "formulário") |
| `get_mobile_guidelines` | Regras mobile por plataforma (iOS/Android) e categoria |
| `search_wcag` | Busca critérios WCAG por palavra-chave, nível e princípio |
| `get_wcag_criterion` | Detalhe de um critério (ex.: `1.4.3`) |
| `get_nbr17225_requirements` | Itens da ABNT NBR 17225 por seção, tipo, critério WCAG ou palavra-chave |
| `check_color_contrast` | Razão de contraste e aprovação AA/AAA |
| `audit_html` | Auditoria heurística de HTML: alt, labels, nomes de botão, links, títulos, foco etc. |

### Resources

`a11y://wcag`, `a11y://wcag/{id}`, `a11y://nbr17225`, `a11y://mobile`, `a11y://technologies/{id}`

### Prompts

`build-accessible-component` e `review-accessibility`: roteiros que fazem o modelo consultar as tools certas antes de escrever ou revisar código.

Referência completa: [docs/tools.md](docs/tools.md).

## Exemplos de uso no agente

> Crie um modal de confirmação em React seguindo WCAG AA.

> Revise a acessibilidade deste componente Flutter.

> O cinza #8a8a8a no branco passa contraste para texto de 14px?

## Adicionar o conhecimento do seu time

Aponte a variável `A11Y_MCP_EXTRA_DATA` para uma ou mais pastas com a mesma estrutura de `data/`. Tecnologias novas são adicionadas e as de mesmo `id` são sobrescritas:

```json
{
  "mcpServers": {
    "a11y": {
      "command": "npx",
      "args": ["-y", "mcp-a11y-guide"],
      "env": { "A11Y_MCP_EXTRA_DATA": "/caminho/para/guias-a11y-da-empresa" }
    }
  }
}
```

```
guias-a11y-da-empresa/
├── global/mobile.json            # opcional: regras mobile adicionais
└── technologies/
    └── design-system-x/
        ├── technology.json       # dicas estruturadas
        └── notes.md              # complementos em texto livre
```

Formato dos arquivos: [docs/data-model.md](docs/data-model.md).

## Desenvolvimento

```bash
npm install
npm run dev            # servidor em stdio com reload
npm run inspect        # abre o MCP Inspector apontando para o código local
npm run check          # typecheck + validação de dados + testes
npm run build          # gera dist/
```

Comece por [AGENTS.md](AGENTS.md) e [docs/](docs/README.md). O documento técnico completo é o [TMD](docs/TMD.md).

## Limitações

- O índice da NBR 17225 traz resumos redigidos para este projeto. Não reproduz o texto da norma (© ABNT), não é afiliado à ABNT e não substitui a consulta ao original.
- `audit_html` é estático: não executa JavaScript, não calcula CSS e não substitui axe-core, Lighthouse ou teste com leitor de tela.
- Os resumos em PT-BR orientam, mas não substituem o texto normativo da W3C, que vem linkado em cada critério.
- Conformidade só se comprova com teste manual e com tecnologia assistiva real.

## Licença

[MIT](LICENSE)
