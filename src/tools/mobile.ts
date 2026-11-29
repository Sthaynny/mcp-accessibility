import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { DataRepository } from '../data/repository.ts';
import { mobileRuleBlock } from '../lib/format.ts';
import { READ_ONLY, text } from './helpers.ts';

export function registerMobileTools(server: McpServer, repo: DataRepository): void {
  const categories = [...new Set(repo.mobileRules.map((r) => r.category))].sort();

  server.registerTool(
    'get_mobile_guidelines',
    {
      title: 'Regras de acessibilidade mobile',
      description: `Regras de acessibilidade para apps mobile (iOS e Android): alvos de toque, leitores de tela, escala de fonte, gestos, foco, movimento. Categorias: ${categories.join(', ')}.`,
      inputSchema: {
        platform: z.enum(['ios', 'android', 'all']).default('all'),
        category: z.string().optional().describe(`Uma das categorias: ${categories.join(', ')}`),
        query: z.string().optional().describe('Filtro por palavra-chave, ex.: "fonte", "modal"'),
      },
      annotations: READ_ONLY,
    },
    async ({ platform, category, query }) => {
      const rules = repo.getMobileRules({ platform, category, query });
      if (!rules.length) return text(`Nenhuma regra encontrada. Categorias disponíveis: ${categories.join(', ')}.`);
      return text(
        [
          `# Regras de acessibilidade mobile (${platform})`,
          '',
          ...rules.map((r) => mobileRuleBlock(r, platform)),
          '',
          '## Fontes',
          ...repo.mobileSources.map((s) => `- [${s.title}](${s.url})`),
        ].join('\n\n'),
      );
    },
  );
}
