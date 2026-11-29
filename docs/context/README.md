# Contexto do projeto

O que não se deduz do código: por que o projeto existe, para quem é, o que já foi decidido e o que está em aberto. Agentes leem esta pasta antes de mudanças grandes e o comando `/tmd` a usa para montar o TMD.

| Arquivo | Conteúdo |
| --- | --- |
| [product.md](product.md) | Visão, público, problema, proposta de valor, fora do escopo |
| [roadmap.md](roadmap.md) | Próximos passos priorizados |
| [glossary.md](glossary.md) | Termos de acessibilidade e do projeto |
| [open-questions.md](open-questions.md) | Decisões pendentes |

## Como adicionar contexto

- Escreva fatos e decisões, não tarefas. Tarefas vão para issues ou para o `roadmap.md`.
- Cada decisão de produto entra em `product.md` com data (AAAA-MM-DD) e motivo.
- Decisão técnica vira ADR em `../adr/`.
- Pode criar arquivos novos aqui (ex.: `personas.md`, `competitors.md`, `legal-brasil.md`); adicione-os à tabela acima.
