import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { DataRepository } from '../data/repository.ts';
import { NbrType } from '../data/schemas.ts';
import { nbrReport } from '../lib/format.ts';
import { READ_ONLY, error, text } from './helpers.ts';

export function registerNbrTools(server: McpServer, repo: DataRepository): void {
  server.registerTool(
    'get_nbr17225_requirements',
    {
      title: 'Consultar a ABNT NBR 17225 (web)',
      description:
        'Requisitos e recomendações da ABNT NBR 17225:2025 (acessibilidade em conteúdo e aplicações web), com os critérios WCAG 2.2 de cada item. Filtre por seção, tipo, critério WCAG ou palavra-chave; sem filtros, lista as seções.',
      inputSchema: {
        section: z.string().optional().describe('Número ou nome da seção, ex.: "5.9" ou "formulários"'),
        type: NbrType.optional().describe('requisito (conformidade regular) ou recomendacao'),
        wcag: z.string().optional().describe('Critério WCAG, ex.: "2.4.7"'),
        query: z.string().optional().describe('Palavras-chave ou número do item, ex.: "foco" ou "5.1.1"'),
      },
      annotations: READ_ONLY,
    },
    async ({ section, type, wcag, query }) => {
      const sectionList = repo.nbr.sections.map((s) => `- ${s.id} ${s.name}`).join('\n');
      if (section && !repo.findNbrSection(section)) {
        return error(`Seção "${section}" não encontrada. Seções:\n${sectionList}`);
      }
      if (!section && !type && !wcag && !query) {
        return text(
          `# ${repo.nbr.standard}: seções\n\n${sectionList}\n\nInforme section, type, wcag ou query para ver os itens.`,
        );
      }
      const items = repo.getNbrItems({ section, type, wcag, query });
      return items.length ? text(nbrReport(repo, items)) : text('Nenhum item da NBR 17225 para esse filtro.');
    },
  );
}
