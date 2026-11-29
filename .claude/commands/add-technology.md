---
description: Adiciona uma nova tecnologia ao conhecimento do MCP (data/technologies/<id>)
argument-hint: <id> [nome] [web|mobile|desktop|cross-platform]
---

Adicione a tecnologia: $ARGUMENTS

1. Rode `npm run new:technology -- <id> "<Nome>" <plataforma>`.
2. Pesquise a documentação oficial de acessibilidade da tecnologia e preencha `technology.json`:
   - `aliases` com os nomes que as pessoas usam;
   - `extends: ["html"]` se a saída final for HTML;
   - 6 a 10 dicas **específicas da tecnologia** (não repita o que já está em `html` ou em `data/global/mobile.json`), cada uma com `wcag`, `severity`, `category` (use as categorias de `docs/data-model.md`) e exemplos `bad`/`good` corretos para a versão atual;
   - `references` oficiais e `tools` (lint, testes, inspetores).
3. Escreva `notes.md`: setup de lint e testes, equivalências e armadilhas.
4. `npm run validate:data && npm test`.
5. Atualize a lista de tecnologias no `README.md`, as `INSTRUCTIONS` em `src/server.ts`, a seção 2 do `docs/TMD.md` e o `CHANGELOG.md` ("Não lançado").
