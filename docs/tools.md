# Referência: tools, resources e prompts

Todas as tools são **somente leitura** (`readOnlyHint: true`, `openWorldHint: false`) e respondem em Markdown.

## Tools

### `list_technologies`

Sem parâmetros. Tabela com id, nome, plataforma, número de dicas, apelidos e `extends`.

### `get_technology_guide`

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `technology` | string | obrigatório | id ou apelido (`react`, `nextjs`, `rn`, `compose`, `swiftui`...) |
| `category` | string | - | Filtra por categoria (`forms`, `focus`...) |
| `minSeverity` | `critical\|high\|medium\|low` | - | Só dicas com essa severidade ou maior |
| `wcag` | string | - | Só dicas ligadas ao critério (`4.1.2`) |
| `includeExtended` | boolean | `true` | Inclui dicas das tecnologias em `extends` |
| `includeCode` | boolean | `true` | Inclui exemplos "evite/prefira" |
| `includeNotes` | boolean | `true` | Inclui `notes.md` (omitido quando há filtro `category` ou `wcag`) |

Erro (`isError`) se a tecnologia não existir, com a lista de disponíveis.

### `get_accessibility_checklist`

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `technology` | string | obrigatório | id ou apelido |
| `conformance` | `A\|AA\|AAA` | `AA` | Nível alvo |
| `focus` | string | - | O que está sendo construído (`formulário`, `modal`, `lista`): restringe a dicas e critérios relacionados |

Saída: dicas críticas e altas, regras mobile (se `platform: mobile`), critérios WCAG relacionados e passos de verificação manual.

### `get_mobile_guidelines`

| Parâmetro | Tipo | Padrão |
| --- | --- | --- |
| `platform` | `ios\|android\|all` | `all` |
| `category` | string | - |
| `query` | string | - |

### `search_wcag`

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `query` | string | - | Palavras-chave em PT ou EN, ou um número exato (`2.4.7`) |
| `conformance` | `A\|AA\|AAA` | `AA` | Inclui os níveis até ele |
| `principle` | string | - | `1`–`4`, `perceivable`..., ou nome em PT (`Operável`) |
| `limit` | 1–100 | `15` | |

A busca ignora acentos e maiúsculas e pontua título (×5), tags (×4) e resumo (×2).

### `get_wcag_criterion`

`{ id: "1.4.3" }`. Erro com sugestões se não existir.

### `get_nbr17225_requirements`

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `section` | string | Número ou nome da seção (`5.9`, `formulários`) |
| `type` | `requisito\|recomendacao` | Requisitos formam a conformidade regular |
| `wcag` | string | Itens ligados ao critério (`2.4.7`) |
| `query` | string | Palavras-chave ou número do item (`5.1.1`) |

Sem parâmetros, lista as seções. Seção inexistente retorna erro com a lista. `get_wcag_criterion` também mostra os itens da NBR ligados ao critério, e o resource `a11y://nbr17225` entrega o índice em JSON.

### `check_color_contrast`

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `foreground` | string | `#rgb`, `#rrggbb`, `#rrggbbaa` (alfa ignorado), `rgb()` ou nome básico |
| `background` | string | idem |
| `fontSizePx` | number | Opcional: decide se é texto grande |
| `bold` | boolean | Padrão `false` |

Sem arredondamento para cima: 4.49:1 reprova AA.

### `audit_html`

`{ html: string }` (até 500 mil caracteres). Regras atuais:

| Regra | WCAG | Severidade |
| --- | --- | --- |
| `html-lang`, `document-title` | 3.1.1, 2.4.2 | erro (só em documento completo) |
| `landmark-main`, `page-has-h1` | 1.3.1, 2.4.1 | aviso (só em documento completo) |
| `meta-viewport-zoom` | 1.4.4 | erro |
| `image-alt`, `image-alt-filename`, `input-image-alt` | 1.1.1 | erro |
| `image-alt-redundant` | 1.1.1 | aviso |
| `form-label` | 1.3.1, 3.3.2, 4.1.2 | erro (aviso se só houver `title`) |
| `autocomplete` | 1.3.5 | aviso |
| `button-name` | 4.1.2 | erro |
| `link-name` | 2.4.4, 4.1.2 | erro |
| `link-purpose`, `link-new-window`, `link-as-button` | 2.4.4, 3.2.5, 4.1.2 | aviso |
| `heading-empty` | 1.3.1 | erro |
| `heading-order` | 1.3.1 | aviso |
| `tabindex-positive` | 2.4.3 | aviso |
| `click-without-keyboard` (`onclick`, `@click`, `(click)`) | 2.1.1, 4.1.2 | erro |
| `aria-hidden-focus` | 4.1.2 | erro |
| `media-autoplay` | 1.4.2 | erro |
| `video-captions` | 1.2.2 | aviso |
| `frame-title` | 4.1.2 | erro |
| `duplicate-id` | 1.3.1/4.1.2 (se referenciado) | erro/aviso |
| `table-headers` | 1.3.1 | aviso |
| `focus-outline-removed` | 2.4.7 | aviso |

## Resources

| URI | Tipo | Conteúdo |
| --- | --- | --- |
| `a11y://wcag` | JSON | `wcag.json` completo |
| `a11y://wcag/{id}` | Markdown | Um critério (listável) |
| `a11y://mobile` | JSON | Regras mobile e fontes |
| `a11y://technologies/{id}` | Markdown | Guia completo de uma tecnologia (listável, com autocomplete) |

## Prompts (`src/prompts/v1`)

| Nome | Argumentos | O que faz |
| --- | --- | --- |
| `build-accessible-component` | `technology`, `component`, `conformance?` | Faz o modelo consultar checklist, guia e regras mobile antes de gerar o componente e listar os critérios atendidos |
| `review-accessibility` | `technology`, `code` | Revisão ordenada por severidade, com WCAG e correção |

## Instruções do servidor

O servidor envia `instructions` no `initialize`, orientando o modelo a usar as tools antes de criar ou revisar UI. O texto está em `src/server.ts`.
