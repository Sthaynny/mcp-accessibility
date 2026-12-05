# TMD: Technical Master Document

**Projeto:** mcp-a11y-guide · **Versão do documento:** 1.0.0 · **Atualizado em:** 2026-12-05

> Documento técnico mestre: reúne num só lugar o que o projeto é, como funciona e como evolui. Para regenerar a partir do estado atual do repositório, use o comando `/tmd` (`.claude/commands/tmd.md`). Os detalhes ficam nos documentos linkados em cada seção.

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Escopo](#2-escopo)
3. [Requisitos](#3-requisitos)
4. [Arquitetura](#4-arquitetura)
5. [Componentes](#5-componentes)
6. [Modelo de dados](#6-modelo-de-dados)
7. [Interface MCP](#7-interface-mcp)
8. [Configuração e extensibilidade](#8-configuração-e-extensibilidade)
9. [Qualidade e testes](#9-qualidade-e-testes)
10. [Build, release e distribuição](#10-build-release-e-distribuição)
11. [Segurança e privacidade](#11-segurança-e-privacidade)
12. [Riscos e limitações](#12-riscos-e-limitações)
13. [Decisões (ADRs)](#13-decisões-adrs)
14. [Roadmap](#14-roadmap)
15. [Glossário e referências](#15-glossário-e-referências)

---

## 1. Visão geral

Servidor MCP que dá a agentes de código conhecimento de acessibilidade para construir e revisar interfaces web e mobile. Ele expõe a WCAG 2.2 completa, o índice da ABNT NBR 17225, regras mobile (iOS/Android), guias por tecnologia com exemplos de código e duas verificações: contraste e auditoria estática de HTML.

- **Problema:** agentes repetem erros de acessibilidade porque o conhecimento está disperso, em inglês e sem exemplos por stack.
- **Solução:** uma base consultável durante a geração de código, com tools, resources e prompts.
- **Público:** devs que usam Claude Code, Cursor, Copilot etc.; times que querem plugar os próprios guias.
- Detalhes de produto: [context/product.md](context/product.md).

## 2. Escopo

**Dentro**

- WCAG 2.2: 86 critérios + 4.1.1 (obsoleto), resumos em PT-BR.
- ABNT NBR 17225:2025: índice de 96 requisitos e 50 recomendações em 16 seções.
- 20 regras mobile com orientações para iOS e Android.
- 8 tecnologias: `html`, `react`, `angular`, `vue`, `react-native`, `flutter`, `android-compose`, `ios-swiftui`.
- Checklist por tecnologia e foco, contraste WCAG e auditoria de HTML.
- Extensão por pastas de dados externas.

**Fora**

- Auditoria dinâmica (navegador, axe-core), certificação de conformidade, geração direta de código, acesso à rede.

## 3. Requisitos

### Funcionais

| ID | Requisito | Atendido por |
| --- | --- | --- |
| RF-01 | Consultar critério WCAG por número | `get_wcag_criterion`, `a11y://wcag/{id}` |
| RF-02 | Buscar critérios por palavra-chave, nível e princípio | `search_wcag` |
| RF-03 | Consultar regras mobile por plataforma e categoria | `get_mobile_guidelines`, `a11y://mobile` |
| RF-04 | Listar tecnologias e obter guia com exemplos | `list_technologies`, `get_technology_guide`, `a11y://technologies/{id}` |
| RF-05 | Gerar checklist para uma tela/componente | `get_accessibility_checklist` |
| RF-06 | Calcular contraste e conformidade | `check_color_contrast` |
| RF-07 | Apontar problemas comuns em HTML | `audit_html` |
| RF-08 | Roteiros de construção e revisão | prompts `build-accessible-component`, `review-accessibility` |
| RF-09 | Adicionar ou sobrescrever conhecimento sem forkar | `A11Y_MCP_EXTRA_DATA` |
| RF-10 | Consultar itens da ABNT NBR 17225 | `get_nbr17225_requirements`, `a11y://nbr17225` |

### Não funcionais

| ID | Requisito | Como |
| --- | --- | --- |
| RNF-01 | Funcionar offline | Dados embarcados; nenhuma chamada de rede |
| RNF-02 | Somente leitura | Tools com `readOnlyHint`; nenhum I/O de escrita |
| RNF-03 | Inicialização rápida | Dados (~100 KB) carregados uma vez, em memória |
| RNF-04 | Compatibilidade | Node ≥ 20 para o pacote; qualquer cliente MCP stdio |
| RNF-05 | Dados sempre válidos | Schemas zod, `validate:data` no CI, referências WCAG checadas |
| RNF-06 | Robustez com dados de terceiros | Pastas extras inválidas viram aviso, sem derrubar o servidor |

## 4. Arquitetura

```
Cliente MCP ──stdio──▶ index.ts ──▶ server.ts ──▶ tools / resources / prompts
                                                     │
                                                     ▼
                                     DataRepository (cache, busca, merge)
                                                     │  valida com schemas.ts (zod)
                                                     ▼
                                     data/ (+ A11Y_MCP_EXTRA_DATA)
                         lib/: contrast · html-audit · format · text (puro)
```

- **Stack:** TypeScript 7, `@modelcontextprotocol/sdk` 1.x, zod 4, node-html-parser.
- **Execução:** `.ts` direto no Node (type stripping) em dev; `tsc` → `dist/` para publicar.
- **Transporte:** stdio. `createServer()` é independente do transporte.
- Detalhes: [architecture.md](architecture.md).

## 5. Componentes

| Módulo | Responsabilidade |
| --- | --- |
| `src/index.ts` | Bin `mcp-a11y-guide`: stdio, logs em stderr, encerramento limpo |
| `src/server.ts` | Instancia `McpServer` com `instructions` e registra capacidades |
| `src/config.ts` | Caminhos (`DATA_DIR`), nome e versão do `package.json`, pastas extras |
| `src/data/schemas.ts` | Schemas zod e tipos de todos os arquivos de dados |
| `src/data/repository.ts` | Carga, validação, merge, índice, busca e filtros |
| `src/tools/*.ts` | `wcag`, `mobile`, `nbr`, `technologies`, `checks` |
| `src/resources.ts` | Resources `a11y://` com listagem e autocomplete |
| `src/prompts/v1/prompts.ts` | Prompts versionados |
| `src/lib/contrast.ts` | Luminância relativa e razão de contraste WCAG |
| `src/lib/html-audit.ts` | 16 grupos de regras estáticas |
| `src/lib/format.ts` | Toda a saída em Markdown |
| `scripts/` | `validate-data`, `check-harness`, `check-commit-msg`, `new-technology`, `clean` |
| `.githooks/` | `pre-commit`, `commit-msg`, `pre-push` |

## 6. Modelo de dados

```
data/global/wcag.json      princípios, diretrizes, critérios {id, slug, title, level, since, summary, tags, obsolete?}
data/global/nbr17225.json  {standard, conformance, sections[], items{id, title, type, wcag[], summary}}
data/global/mobile.json    regras {id, title, category, severity, wcag[], summary, guidance{general,ios,android}, testing?}
data/technologies/<id>/
  technology.json          {id, name, platform, language, aliases, extends, description, references, tools, tips[]}
  notes.md                 complementos livres
```

- Tip: `{id, title, category, severity, wcag[], summary, bad?, good?}`.
- Invariantes: `id` da tecnologia = nome da pasta; IDs de dica únicos; todo `wcag[]` existe; todo `extends` existe.
- Detalhes: [data-model.md](data-model.md).

## 7. Interface MCP

| Tipo | Nome | Entrada principal |
| --- | --- | --- |
| Tool | `list_technologies` | - |
| Tool | `get_technology_guide` | `technology`, `category?`, `minSeverity?`, `wcag?` |
| Tool | `get_accessibility_checklist` | `technology`, `conformance`, `focus?` |
| Tool | `get_mobile_guidelines` | `platform`, `category?`, `query?` |
| Tool | `search_wcag` | `query?`, `conformance`, `principle?`, `limit` |
| Tool | `get_wcag_criterion` | `id` |
| Tool | `get_nbr17225_requirements` | `section?`, `type?`, `wcag?`, `query?` |
| Tool | `check_color_contrast` | `foreground`, `background`, `fontSizePx?`, `bold` |
| Tool | `audit_html` | `html` |
| Resource | `a11y://wcag`, `a11y://wcag/{id}`, `a11y://nbr17225`, `a11y://mobile`, `a11y://technologies/{id}` | - |
| Prompt | `build-accessible-component`, `review-accessibility` | `technology`, `component` / `code` |

Erros de entrada (tecnologia ou critério inexistente, cor inválida) retornam `isError: true` com sugestões. Referência: [tools.md](tools.md).

## 8. Configuração e extensibilidade

| Variável | Efeito |
| --- | --- |
| `A11Y_MCP_EXTRA_DATA` | Pastas extras (separadas por `:` / `;`) com `technologies/` e `global/mobile.json`; mesclagem por `id` |

Pontos de extensão: nova tecnologia (`npm run new:technology`), nova regra de auditoria (`RULES`), nova tool (`src/tools`), nova versão de prompts (`src/prompts/v2`). Ver [contributing.md](contributing.md).

## 9. Qualidade e testes

| Camada | Arquivo | Cobre |
| --- | --- | --- |
| Dados | `tests/data.test.ts` | Contagem WCAG por nível (31/24/31), busca, aliases, `extends`, pastas extras |
| Contraste | `tests/contrast.test.ts` | Valores de referência (21:1, #767676 = 4.54:1), texto grande, cor inválida |
| Auditoria | `tests/html-audit.test.ts` | Casos positivos e negativos de cada regra |
| NBR 17225 | `tests/nbr17225.test.ts` | Contagens, ids únicos, seções |
| Commit | `tests/commit-msg.test.ts` | Formato aceito e rejeitado |
| Protocolo | `tests/server.test.ts` | Ponta a ponta via `InMemoryTransport`: tools, resources, prompts, erros |

`npm run check` = typecheck + `validate:data` + `check:harness` + testes. Também roda no hook `pre-commit`. Roda no CI (`.github/workflows/ci.yml`) em Node 20, 22 e 24. No Node 20 roda só um smoke test do servidor compilado, porque o type stripping exige 22.18+.

## 10. Build, release e distribuição

- `npm run build` → `dist/` (JS + `.d.ts` + sourcemaps). O shebang é preservado para o bin.
- Pacote: `dist/`, `data/` (sem `_template`), README, LICENSE, CHANGELOG (~70 KB).
- Release: comando `/release`; tag `v*` → `.github/workflows/release.yml` → `npm publish --provenance`.
- GitHub Packages: `publish-github.yml` publica `@sthaynny/mcp-a11y-guide` (tag `v*` ou manual).
- SemVer: remover/renomear tool ou quebrar formato de dados = major. Ver [publishing.md](publishing.md).

## 11. Segurança e privacidade

- Sem rede, sem telemetria, sem escrita em disco, sem execução de código do usuário: o `audit_html` só faz parse e não executa scripts.
- Leitura de disco restrita a `data/` e às pastas indicadas pelo próprio usuário.
- Entrada do `audit_html` limitada a 500 mil caracteres.
- Dependências de runtime: 3 (SDK MCP, zod, node-html-parser).

## 12. Riscos e limitações

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Resumos imprecisos da WCAG | Orientação errada | Link Understanding em todo critério; revisão em PR |
| Exemplos de código desatualizados | Código que não compila | `references` oficiais por tecnologia; revisão a cada major das libs |
| Índice da NBR 17225 desatualizado ou impreciso | Citação errada da norma | Link para o texto; aviso nas saídas; revisão a cada edição |
| Falsa sensação de conformidade | Produto inacessível "aprovado" | Avisos explícitos nas saídas; checklist com verificação manual |
| Falso positivo no `audit_html` | Ruído para o agente | `warning` para regras incertas; testes negativos |
| Mudanças no SDK MCP (v2) | Quebra de build | Versão fixada em `^1`; ADR para a migração |

## 13. Decisões (ADRs)

| # | Decisão |
| --- | --- |
| [0001](adr/0001-typescript-stdio-sdk-oficial.md) | TypeScript + SDK oficial + stdio |
| [0002](adr/0002-conhecimento-em-json-e-markdown.md) | Conhecimento em JSON/Markdown validado por zod |
| [0003](adr/0003-node-type-stripping.md) | `.ts` direto no Node; `tsc` só para publicar |
| [0004](adr/0004-auditoria-html-estatica.md) | Auditoria HTML estática, sem axe-core |
| [0005](adr/0005-indice-nbr-17225.md) | Índice da NBR 17225 sem copiar o texto |
| [0006](adr/0006-harness-de-agentes.md) | Harness em camadas portáveis |

## 14. Roadmap

Resumo de [context/roadmap.md](context/roadmap.md): publicar a v1.0.0; novas tecnologias (Svelte, MAUI, KMP, UIKit, Ionic); padrões APG como dados; contraste com transparência; regras de ARIA inválido; mapeamento eMAG; versão em inglês; transporte HTTP; MCP Registry.

Perguntas em aberto: [context/open-questions.md](context/open-questions.md).

## 15. Glossário e referências

- Glossário: [context/glossary.md](context/glossary.md)
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA APG: https://www.w3.org/WAI/ARIA/apg/
- Model Context Protocol: https://modelcontextprotocol.io
- MCP TypeScript SDK: https://github.com/modelcontextprotocol/typescript-sdk
