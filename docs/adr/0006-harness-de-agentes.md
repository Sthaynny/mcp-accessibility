# ADR-0006: Harness de agentes em camadas portáveis

- **Status:** Aceito
- **Data:** 2026-12-05

## Contexto

Agentes diferentes trabalham no repositório e as regras só escritas não eram verificadas.

## Decisão

`AGENTS.md` é a fonte única (o `CLAUDE.md` só o importa). As regras que importam são verificadas por scripts em `scripts/`, chamados por git hooks versionados (`.githooks/`) e pelo CI. Sem dependências novas.

## Consequências

Commit fora do padrão ou com inconsistência é bloqueado localmente. O `pre-commit` roda a suíte inteira (poucos segundos). Os hooks exigem Node 22.18+, já obrigatório para desenvolver.

## Alternativas consideradas

- Husky e commitlint: dependências extras para o que dois scripts resolvem.
- Hooks nativos de uma ferramenta: não valem para as demais.
