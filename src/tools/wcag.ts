import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { DataRepository } from '../data/repository.ts';
import { ConformanceLevel } from '../data/schemas.ts';
import { criterionDetail, criterionLine } from '../lib/format.ts';
import { READ_ONLY, error, text } from './helpers.ts';

export function registerWcagTools(server: McpServer, repo: DataRepository): void {
  server.registerTool(
    'get_wcag_criterion',
    {
      title: 'Detalhar critério WCAG',
      description:
        'Retorna um critério de sucesso da WCAG 2.2 pelo número (ex.: "1.4.3"): nível, princípio, diretriz, resumo em PT-BR e link Understanding.',
      inputSchema: { id: z.string().describe('Número do critério, ex.: "2.4.7"') },
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const c = repo.getCriterion(id);
      if (!c) {
        const similar = repo.searchCriteria({ query: id, limit: 5 });
        return error(
          `Critério "${id}" não encontrado na WCAG ${repo.wcag.version}.${similar.length ? `\nTalvez: ${similar.map((s) => s.id).join(', ')}` : ''}`,
        );
      }
      return text(criterionDetail(repo, c));
    },
  );

  server.registerTool(
    'search_wcag',
    {
      title: 'Buscar critérios WCAG',
      description:
        'Busca critérios da WCAG 2.2 por palavra-chave (PT ou EN, ex.: "contraste", "teclado", "drag"), nível de conformidade e princípio. Sem query, lista todos os critérios exigidos no nível.',
      inputSchema: {
        query: z.string().optional().describe('Palavras-chave. Ex.: "formulário erro", "touch target"'),
        conformance: ConformanceLevel.default('AA').describe('Nível alvo. AA inclui A + AA (padrão de mercado e da LBI/eMAG).'),
        principle: z
          .string()
          .optional()
          .describe('Filtra por princípio: 1-4, perceivable/operable/understandable/robust ou nome em PT'),
        limit: z.number().int().min(1).max(100).default(15),
      },
      annotations: READ_ONLY,
    },
    async ({ query, conformance, principle, limit }) => {
      const results = repo.searchCriteria({ query, conformance, principle, limit });
      if (!results.length) return text(`Nenhum critério encontrado para "${query ?? ''}" no nível ${conformance}.`);
      const total = repo.searchCriteria({ query, conformance, principle }).length;
      return text(
        [
          `# Critérios WCAG ${repo.wcag.version} (${conformance})${query ? ` para "${query}"` : ''}`,
          `Mostrando ${results.length} de ${total}.`,
          '',
          ...results.map((c) => criterionLine(repo, c)),
        ].join('\n'),
      );
    },
  );
}
