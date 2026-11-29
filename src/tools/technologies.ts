import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { DataRepository } from '../data/repository.ts';
import { ConformanceLevel, Severity } from '../data/schemas.ts';
import { criterionLine, technologyGuide } from '../lib/format.ts';
import { READ_ONLY, error, text } from './helpers.ts';

export function registerTechnologyTools(server: McpServer, repo: DataRepository): void {
  const ids = () => repo.listTechnologies().map((t) => t.id);

  const unknownTech = (name: string) =>
    error(`Tecnologia "${name}" não encontrada. Disponíveis: ${ids().join(', ')}. Use list_technologies para detalhes.`);

  server.registerTool(
    'list_technologies',
    {
      title: 'Listar tecnologias',
      description:
        'Lista as tecnologias com guias de acessibilidade (ex.: html, react, angular, vue, react-native, flutter, android-compose, ios-swiftui), com plataforma, apelidos e quantidade de dicas.',
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => {
      const rows = repo.listTechnologies().map(
        (t) =>
          `| \`${t.id}\` | ${t.name} | ${t.platform} | ${t.tips.length} | ${t.aliases.join(', ') || '-'} | ${t.extends.join(', ') || '-'} |`,
      );
      return text(
        [
          '# Tecnologias disponíveis',
          '',
          '| id | nome | plataforma | dicas | apelidos | estende |',
          '| --- | --- | --- | --- | --- | --- |',
          ...rows,
          '',
          'Use `get_technology_guide` com o id ou um apelido.',
        ].join('\n'),
      );
    },
  );

  server.registerTool(
    'get_technology_guide',
    {
      title: 'Guia de acessibilidade por tecnologia',
      description:
        'Retorna dicas práticas de acessibilidade para uma tecnologia, com exemplos de código "evite/prefira", critérios WCAG relacionados, ferramentas e complementos. Use ANTES de escrever ou revisar componentes de UI.',
      inputSchema: {
        technology: z.string().describe('id ou apelido: react, nextjs, angular, vue, flutter, rn, compose, swiftui, html...'),
        category: z.string().optional().describe('Filtra por categoria (ex.: forms, focus, semantics, images, motion)'),
        minSeverity: Severity.optional().describe('Só dicas com essa severidade ou maior'),
        wcag: z.string().optional().describe('Só dicas ligadas a esse critério, ex.: "4.1.2"'),
        includeExtended: z.boolean().default(true).describe('Incluir dicas da tecnologia base (ex.: html para react)'),
        includeCode: z.boolean().default(true).describe('Incluir exemplos de código'),
        includeNotes: z.boolean().default(true).describe('Incluir o notes.md da tecnologia'),
      },
      annotations: READ_ONLY,
    },
    async ({ technology, category, minSeverity, wcag, includeExtended, includeCode, includeNotes }) => {
      const tech = repo.resolveTechnology(technology);
      if (!tech) return unknownTech(technology);
      const tips = repo.getTips(tech, { category, minSeverity, wcag, includeExtended });
      const md = technologyGuide(repo, tech, tips, { includeCode, includeNotes: includeNotes && !category && !wcag });
      if (category && !tips.length) {
        return text(`${md}\n\nCategorias disponíveis para ${tech.id}: ${repo.categoriesOf(tech).join(', ')}.`);
      }
      return text(md);
    },
  );

  server.registerTool(
    'get_accessibility_checklist',
    {
      title: 'Checklist de acessibilidade',
      description:
        'Gera um checklist para construir ou revisar uma tela/componente numa tecnologia: dicas críticas e altas da tecnologia, regras mobile (se aplicável) e os critérios WCAG do nível escolhido relacionados.',
      inputSchema: {
        technology: z.string().describe('id ou apelido da tecnologia'),
        conformance: ConformanceLevel.default('AA'),
        focus: z.string().optional().describe('Opcional: palavra-chave do que está sendo construído, ex.: "formulário", "modal", "lista"'),
      },
      annotations: READ_ONLY,
    },
    async ({ technology, conformance, focus }) => {
      const tech = repo.resolveTechnology(technology);
      if (!tech) return unknownTech(technology);

      let tips = repo.getTips(tech, { minSeverity: 'high' });
      let criteria = repo.criteriaFor(conformance);
      let mobile = tech.platform === 'mobile' ? repo.getMobileRules().filter((r) => r.severity !== 'low') : [];

      if (focus?.trim()) {
        const relevant = new Set(repo.searchCriteria({ query: focus, conformance }).map((c) => c.id));
        const focusTips = repo.getTips(tech).filter((t) => t.wcag.some((id) => relevant.has(id)));
        tips = focusTips.length ? focusTips : tips;
        criteria = criteria.filter((c) => relevant.has(c.id));
        if (mobile.length) {
          const focusMobile = repo.getMobileRules({ query: focus });
          mobile = focusMobile.length ? focusMobile : mobile.filter((r) => r.wcag.some((id) => relevant.has(id)));
        }
      } else {
        const referenced = new Set([...tips.flatMap((t) => t.wcag), ...mobile.flatMap((r) => r.wcag)]);
        criteria = criteria.filter((c) => referenced.has(c.id));
      }

      const parts = [
        `# Checklist de acessibilidade: ${tech.name} (WCAG ${conformance})${focus ? ` · foco: ${focus}` : ''}`,
        '',
        '## Implementação',
        ...tips.map((t) => `- [ ] **${t.title}** (WCAG ${t.wcag.join(', ') || '-'}): ${t.summary}`),
      ];
      if (mobile.length) {
        parts.push('', '## Regras mobile', ...mobile.map((r) => `- [ ] **${r.title}** (WCAG ${r.wcag.join(', ') || '-'}): ${r.summary}`));
      }
      if (criteria.length) {
        parts.push('', `## Critérios WCAG relacionados (${criteria.length})`, ...criteria.map((c) => criterionLine(repo, c)));
      }
      parts.push(
        '',
        '## Verificação manual',
        '- [ ] Navegar o fluxo inteiro só com teclado (ou teclado externo/Switch no mobile)',
        `- [ ] Testar com leitor de tela (${tech.platform === 'mobile' ? 'VoiceOver e TalkBack' : 'NVDA ou VoiceOver'})`,
        `- [ ] Testar com ${tech.platform === 'mobile' ? 'fonte do sistema no máximo' : 'zoom de 200% e largura de 320px'}`,
        '- [ ] Rodar a ferramenta automática da stack (veja `get_technology_guide`)',
        '',
        `Detalhes: \`get_technology_guide\` com technology="${tech.id}"${tech.platform === 'mobile' ? ' e `get_mobile_guidelines`' : ''}.`,
      );
      return text(parts.join('\n'));
    },
  );
}
