import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { checkContrast } from '../lib/contrast.ts';
import { auditReport } from '../lib/format.ts';
import { auditHtml } from '../lib/html-audit.ts';
import { READ_ONLY, error, text } from './helpers.ts';

const MAX_HTML = 500_000;

export function registerCheckTools(server: McpServer): void {
  server.registerTool(
    'check_color_contrast',
    {
      title: 'Verificar contraste de cores',
      description:
        'Calcula a razão de contraste WCAG entre duas cores e diz se passa AA/AAA para texto normal, texto grande e componentes não textuais (1.4.3, 1.4.6, 1.4.11).',
      inputSchema: {
        foreground: z.string().describe('Cor do texto/ícone: #rrggbb, #rgb ou rgb(r,g,b)'),
        background: z.string().describe('Cor de fundo'),
        fontSizePx: z.number().positive().optional().describe('Tamanho da fonte em CSS px (opcional, para decidir texto grande)'),
        bold: z.boolean().default(false).describe('Texto em negrito (peso >= 700)'),
      },
      annotations: READ_ONLY,
    },
    async ({ foreground, background, fontSizePx, bold }) => {
      try {
        const r = checkContrast(foreground, background, { fontSizePx, bold });
        const mark = (p: boolean) => (p ? 'passa' : 'reprova');
        return text(
          [
            `# Contraste ${r.foreground} sobre ${r.background}: **${r.ratio}:1**`,
            '',
            r.verdict,
            '',
            '| Uso | Mínimo | Resultado |',
            '| --- | --- | --- |',
            `| Texto normal AA (1.4.3) | 4.5:1 | ${mark(r.results.textAA.pass)} |`,
            `| Texto grande AA (1.4.3) | 3:1 | ${mark(r.results.largeTextAA.pass)} |`,
            `| Texto normal AAA (1.4.6) | 7:1 | ${mark(r.results.textAAA.pass)} |`,
            `| Texto grande AAA (1.4.6) | 4.5:1 | ${mark(r.results.largeTextAAA.pass)} |`,
            `| Ícones, bordas, foco (1.4.11) | 3:1 | ${mark(r.results.nonTextAA.pass)} |`,
            '',
            'Texto grande = a partir de 24px, ou 18.66px em negrito. Cores com transparência foram tratadas como opacas.',
          ].join('\n'),
        );
      } catch (err) {
        return error((err as Error).message);
      }
    },
  );

  server.registerTool(
    'audit_html',
    {
      title: 'Auditar HTML (estático)',
      description:
        'Analisa um trecho ou documento HTML (inclui templates JSX/Vue/Angular simples) e aponta problemas comuns: alt ausente, campos sem label, botões sem nome, links vagos, títulos fora de ordem, tabindex positivo, div clicável, zoom bloqueado, mídia sem legenda etc. Heurístico: não substitui axe-core nem teste manual.',
      inputSchema: {
        html: z.string().min(1).describe('HTML a analisar'),
      },
      annotations: READ_ONLY,
    },
    async ({ html }) => {
      if (html.length > MAX_HTML) return error(`HTML muito grande (${html.length} caracteres). Limite: ${MAX_HTML}.`);
      return text(auditReport(auditHtml(html)));
    },
  );
}
