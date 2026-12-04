# Como contribuir

Pré-requisito: Node.js ≥ 22.18 para desenvolver (o código `.ts` roda direto). O pacote publicado roda em Node ≥ 20.

```bash
npm install
npm run check   # typecheck + validate:data + testes
```

## Adicionar uma tecnologia

1. `npm run new:technology -- svelte "Svelte" web`
2. Edite `data/technologies/svelte/technology.json`:
   - `aliases` com os nomes que as pessoas vão digitar (`sveltekit`).
   - `extends: ["html"]` para frameworks web.
   - De 5 a 10 dicas, priorizando o que é **específico da tecnologia**. O que vale para qualquer web já está em `html`.
   - Cada dica com `wcag`, `severity` e, de preferência, `bad` e `good`.
3. Escreva `notes.md` com setup de lint e testes, armadilhas e equivalências.
4. `npm run validate:data` e `npm test`.
5. Se for uma tecnologia principal, adicione-a à lista do teste `carrega as tecnologias padrão` e às `INSTRUCTIONS` em `src/server.ts`.
6. Atualize o README (lista de tecnologias) e o `CHANGELOG.md`.

## Adicionar uma dica

Inclua no array `tips` do `technology.json`. IDs são únicos no projeto inteiro (o validador confere). Exemplos de código precisam ser corretos e compilar na versão atual da tecnologia.

## Adicionar uma regra mobile

Inclua em `data/global/mobile.json` com `guidance.ios` e/ou `guidance.android`. Use uma das categorias existentes sempre que der.

## Adicionar uma regra ao `audit_html`

1. Em `src/lib/html-audit.ts`, crie `const minhaRegra: Rule = (ctx) => [...]`.
2. Inclua em `RULES`.
3. Em `tests/html-audit.test.ts`, teste um caso que dispara e um que não dispara.
4. Atualize a tabela em `docs/tools.md`.

Critério para entrar: a regra precisa ser detectável só pela marcação, com baixa taxa de falso positivo. Na dúvida, emita `warning`.

## Adicionar uma tool

1. Crie a função em `src/tools/<dominio>.ts` com `annotations: READ_ONLY` e input em zod.
2. Formate a saída em `src/lib/format.ts`.
3. Registre em `src/server.ts` (se for domínio novo).
4. Atualize `tests/server.test.ts` (lista de tools), `docs/tools.md` e o README.
5. Abra um ADR se a tool mudar o escopo do projeto (ex.: acesso à rede).

## Testar validação de contraste

### ⚠️ Problema: Falsos positivos com tokens de pacotes externos

Quando você testa contraste em React/Vue/Angular com cores de um **sistema de design externo** (em `node_modules`), o teste pode não conseguir validar corretamente o valor hexadecimal original. Isso causa **falsos positivos**: testes passam quando deveriam falhar.

**Por quê?** O valor hex pode estar transformado (CSS variables, transformações em build) ou não estar presente no contexto do teste.

**Como evitar:**
1. Sempre teste **ambos os casos**: cores que passam E cores que falham em contraste.
2. Use o `checkContrast()` do MCP para validar cores antes de usar em testes.
3. Converta valores CSS variables ou tokens para valores hex/rgb explícitos nos testes.

**Exemplo correto:**
```typescript
// ❌ Pode dar falso positivo
import { colors } from '@seu-ds/tokens'; // de node_modules
test('botão tem contraste', () => {
  checkContrast(colors.text, colors.bg); // pode não funcionar
});

// ✅ Correto: valores explícitos + caso de falha
test('botão tem contraste', () => {
  checkContrast('#000', '#fff').results.textAA.pass === true;
});

test('garante que falha é detectada', () => {
  checkContrast('#ccc', '#fff').results.textAA.pass === false; // deve falhar!
});
```

## Padrões

- Conteúdo em PT-BR claro e direto; termos técnicos e títulos WCAG em inglês.
- Sem dados pessoais ou segredos em `data/`.
- Commits no formato [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `docs:`, `data:`).
