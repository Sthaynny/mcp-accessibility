# Produto

> Preencha e ajuste: este é o ponto de partida. Os itens marcados com **[definir]** dependem de você.

## Problema

Agentes de código geram interfaces rapidamente, mas costumam repetir os mesmos problemas de acessibilidade: `div` clicável, botão de ícone sem nome, campo sem label, contraste insuficiente, foco perdido em modais, fonte que não escala no mobile. O conhecimento existe (WCAG, APG, guias Apple e Google), mas está espalhado, em inglês e sem exemplos por stack.

## Proposta

Um servidor MCP que o agente consulta **enquanto escreve código**, com:

- regras normativas resumidas (WCAG 2.2) e regras mobile;
- dicas práticas por tecnologia, com exemplos "evite/prefira";
- verificações rápidas (contraste, HTML).

## Público

- Devs que usam Claude Code, Cursor, Copilot e similares para construir UI web e mobile.
- Times que querem padronizar acessibilidade e plugar os próprios guias (`A11Y_MCP_EXTRA_DATA`).
- Comunidade brasileira: conteúdo em PT-BR. **[definir]** se haverá versão em inglês.

## Princípios

1. **Offline e somente leitura**: sem rede, sem telemetria, sem escrita em disco.
2. **Conteúdo é o produto**: qualidade e correção das dicas valem mais que o número de tools.
3. **Nativo primeiro**: sempre recomendar o componente nativo antes de ARIA ou semântica customizada.
4. **Honesto sobre limites**: ferramentas automáticas não garantem conformidade, e as respostas dizem isso.

## Fora do escopo (por enquanto)

- Rodar o navegador ou axe-core (auditoria dinâmica).
- Certificar conformidade.
- Gerar código diretamente (quem gera é o agente).

## Contexto legal no Brasil (para referência)

- Lei Brasileira de Inclusão (Lei 13.146/2015), art. 63: acessibilidade obrigatória em sites de empresas com sede ou representação no país e de órgãos públicos.
- eMAG (Modelo de Acessibilidade em Governo Eletrônico), baseado na WCAG.
- ABNT NBR 17225:2025: requisitos de acessibilidade para conteúdo e aplicações web.

## Decisões de produto

| Data | Decisão | Motivo |
| --- | --- | --- |
| 2026-12-05 | Índice da ABNT NBR 17225 na 1.0 | Norma brasileira para web; sem reproduzir o texto |
| 2026-11-28 | Nome do pacote `mcp-a11y-guide` | `mcp-accessibility` e `a11y-mcp` já existem no npm |
| 2026-11-28 | Conteúdo em PT-BR, títulos WCAG em inglês | Público inicial brasileiro; títulos oficiais facilitam a busca na W3C |
| 2026-11-28 | Nível padrão AA | Exigido pela maioria das leis e normas, incluindo a referência do eMAG |
| 2026-11-28 | Tecnologias iniciais: html, react, angular, vue, react-native, flutter, android-compose, ios-swiftui | Cobrem as stacks web e mobile mais usadas |
