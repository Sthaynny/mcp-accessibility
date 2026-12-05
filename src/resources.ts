import { type McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { DataRepository } from './data/repository.ts';
import { criterionDetail, technologyGuide } from './lib/format.ts';

/**
 * Resources expõem os dados brutos para clientes que preferem anexar contexto
 * (ex.: "@a11y://technologies/react" no Claude Code) em vez de chamar tools.
 */
export function registerResources(server: McpServer, repo: DataRepository): void {
  server.registerResource(
    'wcag-criteria',
    'a11y://wcag',
    {
      title: `WCAG ${repo.wcag.version}: todos os critérios`,
      description: 'Lista completa de critérios de sucesso (JSON) com nível e resumo em PT-BR.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(repo.wcag, null, 2) }],
    }),
  );

  server.registerResource(
    'wcag-criterion',
    new ResourceTemplate('a11y://wcag/{id}', {
      list: async () => ({
        resources: repo.wcag.criteria.map((c) => ({
          uri: `a11y://wcag/${c.id}`,
          name: `${c.id} ${c.title}`,
          mimeType: 'text/markdown',
        })),
      }),
    }),
    { title: 'Critério WCAG', description: 'Um critério de sucesso em Markdown.', mimeType: 'text/markdown' },
    async (uri, { id }) => {
      const c = repo.getCriterion(String(id));
      const body = c ? criterionDetail(repo, c) : `Critério ${String(id)} não encontrado.`;
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: body }] };
    },
  );

  server.registerResource(
    'nbr17225',
    'a11y://nbr17225',
    {
      title: `${repo.nbr.standard}: índice de requisitos`,
      description: 'Itens da norma brasileira para web (JSON), com tipo e critérios WCAG.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(repo.nbr, null, 2) }],
    }),
  );

  server.registerResource(
    'mobile-guidelines',
    'a11y://mobile',
    {
      title: 'Regras de acessibilidade mobile',
      description: 'Regras para iOS e Android (JSON).',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify({ sources: repo.mobileSources, rules: repo.mobileRules }, null, 2),
        },
      ],
    }),
  );

  server.registerResource(
    'technology-guide',
    new ResourceTemplate('a11y://technologies/{id}', {
      list: async () => ({
        resources: repo.listTechnologies().map((t) => ({
          uri: `a11y://technologies/${t.id}`,
          name: `Guia: ${t.name}`,
          mimeType: 'text/markdown',
        })),
      }),
      complete: { id: (value) => repo.listTechnologies().map((t) => t.id).filter((id) => id.startsWith(value)) },
    }),
    {
      title: 'Guia de acessibilidade por tecnologia',
      description: 'Dicas, exemplos e complementos de uma tecnologia em Markdown.',
      mimeType: 'text/markdown',
    },
    async (uri, { id }) => {
      const tech = repo.resolveTechnology(String(id));
      const body = tech
        ? technologyGuide(repo, tech, repo.getTips(tech), { includeCode: true, includeNotes: true })
        : `Tecnologia ${String(id)} não encontrada.`;
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: body }] };
    },
  );
}
