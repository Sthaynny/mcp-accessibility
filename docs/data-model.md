# Modelo de dados

Tudo em `data/` é validado por `src/data/schemas.ts` (zod). Rode `npm run validate:data` após qualquer edição.

```
data/
├── global/
│   ├── wcag.json        # WCAG 2.2: princípios, diretrizes e 87 critérios (86 + 4.1.1 obsoleto)
│   └── mobile.json      # regras de acessibilidade mobile (iOS/Android)
└── technologies/
    ├── _template/       # modelo (ignorado pelo servidor e pelo pacote npm)
    └── <id>/
        ├── technology.json   # obrigatório: metadados + dicas estruturadas
        └── notes.md          # opcional: complementos em Markdown livre
```

## `data/global/nbr17225.json`

Índice da ABNT NBR 17225:2025: `standard`, `title`, `edition`, `published`, `source`, `notes`, `conformance {regular, plena}`, `sections [{id, name}]` e `items [{id, title, type, wcag[], summary}]`, com `type` = `requisito` ou `recomendacao`. Todo `wcag[]` precisa existir em `wcag.json`. Os resumos são redação própria: não copie o texto da norma (© ABNT). Pastas extras não sobrescrevem este arquivo.

## `global/wcag.json`

```jsonc
{
  "version": "2.2",
  "source": "https://www.w3.org/TR/WCAG22/",
  "understandingBaseUrl": "https://www.w3.org/WAI/WCAG22/Understanding/",
  "principles": [{ "id": "1", "key": "perceivable", "name": "Perceivable", "namePt": "Perceptível", "summary": "..." }],
  "guidelines": [{ "id": "1.1", "name": "Text Alternatives", "namePt": "Alternativas em texto" }],
  "criteria": [
    {
      "id": "1.4.3",                 // número oficial
      "slug": "contrast-minimum",    // usado para montar a URL Understanding
      "title": "Contrast (Minimum)", // título oficial em inglês
      "level": "AA",                 // A | AA | AAA
      "since": "2.0",                // 2.0 | 2.1 | 2.2
      "summary": "...",              // resumo em PT-BR para orientar agentes
      "tags": ["contraste", "contrast"], // termos de busca (PT e EN)
      "obsolete": false              // opcional; true só no 4.1.1
    }
  ]
}
```

Princípio e diretriz são derivados do `id`. A URL é `understandingBaseUrl + slug`.

## `global/mobile.json`

```jsonc
{
  "version": "1.0.0",
  "sources": [{ "title": "...", "url": "https://..." }],
  "rules": [
    {
      "id": "mob-touch-target",       // kebab-case, prefixo mob-
      "title": "Alvos de toque com tamanho mínimo",
      "category": "touch",            // ver categorias abaixo
      "severity": "high",             // critical | high | medium | low
      "wcag": ["2.5.8"],              // critérios existentes (pode ser vazio)
      "summary": "...",
      "guidance": { "general": "...", "ios": "...", "android": "..." }, // todos opcionais
      "testing": "..."                // opcional
    }
  ]
}
```

## `technologies/<id>/technology.json`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | kebab-case | sim | **Igual ao nome da pasta** |
| `name` | string | sim | Nome exibido |
| `platform` | `web` \| `mobile` \| `desktop` \| `cross-platform` | sim | `mobile` faz o checklist incluir as regras mobile |
| `language` | string | sim | Linguagem dos blocos de código (`tsx`, `dart`, `kotlin`, `swift`...) |
| `aliases` | string[] | não | Nomes alternativos aceitos pelas tools (`nextjs` → `react`) |
| `extends` | string[] | não | Tecnologias cujas dicas também se aplicam (`react` estende `html`) |
| `description` | string | sim | Escopo do guia |
| `references` | `{title, url}[]` | não | Documentação oficial |
| `tools` | `{name, purpose, url?}[]` | não | Linters, libs de teste, inspetores |
| `tips` | Tip[] | sim (≥ 1) | Dicas estruturadas |

### Tip

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | kebab-case | Único em todo o projeto; use o prefixo da tecnologia (`react-useid-labels`) |
| `title` | string | Imperativo e curto ("Associe label e campo com useId") |
| `category` | string | Ver categorias |
| `severity` | `critical` \| `high` \| `medium` \| `low` | Impacto de ignorar a dica |
| `wcag` | string[] | Critérios relacionados (devem existir em `wcag.json`) |
| `summary` | string | O que fazer e por quê, em até 3 frases |
| `bad` / `good` | string ou string[] | Exemplos de código; array = uma linha por item (legível em JSON) |

### Severidade

- **critical**: bloqueia o uso por algum grupo (sem nome acessível, inoperável por teclado).
- **high**: dificulta muito ou falha um critério A/AA comum.
- **medium**: piora a experiência ou falha em casos específicos.
- **low**: refinamento ou boa prática.

### Categorias recomendadas

`semantics`, `aria`, `keyboard`, `focus`, `forms`, `images`, `color`, `motion`, `navigation`, `dynamic-content`, `media`, `text-scaling`, `touch`, `gestures`, `screen-reader`, `layout`, `timing`, `testing`, `hybrid`.

Categorias novas são aceitas, mas prefira as existentes para os filtros funcionarem entre tecnologias.

## `technologies/<id>/notes.md`

Markdown livre, devolvido na seção "Complementos" do `get_technology_guide`. O primeiro `# Título` é removido na saída. Use para setup de lint e testes, tabelas de equivalência, armadilhas e convenções do time.

## Pastas extras (`A11Y_MCP_EXTRA_DATA`)

Mesma estrutura de `data/`, com `global/wcag.json` ignorado (a WCAG vem sempre do pacote). Vários caminhos são separados por `:` no Unix e `;` no Windows.
