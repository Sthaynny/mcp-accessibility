import { completable } from '@modelcontextprotocol/sdk/server/completable.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { DataRepository } from '../../data/repository.ts';

/**
 * Prompts são roteiros prontos que o usuário dispara no cliente (ex.: "/mcp__a11y__build-accessible-component"
 * no Claude Code). Eles orientam o modelo a consultar as tools certas antes de escrever código.
 */
export function registerPrompts(server: McpServer, repo: DataRepository): void {
   const techArg = () =>
      completable(z.string().describe('Tecnologia (id ou apelido), ex.: react, flutter, swiftui'), (value) =>
         repo
            .listTechnologies()
            .map((t) => t.id)
            .filter((id) => id.startsWith(value ?? '')),
      );

   server.registerPrompt(
      'build-accessible-component',
      {
         title: 'Construir componente acessível',
         description: 'Orienta a criação de um componente/tela já com acessibilidade, consultando o guia da tecnologia.',
         argsSchema: {
            technology: techArg(),
            component: z.string().describe('O que construir, ex.: "modal de confirmação", "formulário de cadastro"'),
            conformance: z.string().optional().describe('A, AA ou AAA (padrão AA)'),
         },
      },
      ({ technology, component, conformance }) => {
         const level = (conformance ?? 'AA').toUpperCase();
         return {
            messages: [
               {
                  role: 'user',
                  content: {
                     type: 'text',
                     text: [
                        `Construa: ${component}, em ${technology}, atendendo WCAG 2.2 nível ${level}.`,
                        '',
                        'Antes de escrever código:',
                        `1. Chame \`get_accessibility_checklist\` com technology="${technology}", conformance="${level}" e focus="${component}".`,
                        `2. Chame \`get_technology_guide\` com technology="${technology}" para ver exemplos "evite/prefira".`,
                        '3. Se for mobile, chame também `get_mobile_guidelines`.',
                        '4. Se for web, chame `get_nbr17225_requirements` com a seção ligada ao componente (ex.: section="formulários").',
                        '',
                        'Ao entregar:',
                        '- Use elementos/componentes nativos da plataforma antes de ARIA ou semântica customizada.',
                        '- Garanta nome acessível, papel, estado, ordem de foco e operação por teclado/leitor de tela.',
                        '- Verifique contraste das cores usadas com `check_color_contrast`.',
                        '- Liste no final quais critérios WCAG (e, na web, itens da ABNT NBR 17225) o código atende e o que precisa de teste manual.',
                     ].join('\n'),
                  },
               },
            ],
         };
      },
   );

   server.registerPrompt(
      'review-accessibility',
      {
         title: 'Revisar acessibilidade de código',
         description: 'Revisa um trecho de código apontando problemas de acessibilidade com referência WCAG e correção.',
         argsSchema: {
            technology: techArg(),
            code: z.string().describe('Código a revisar'),
         },
      },
      ({ technology, code }) => ({
         messages: [
            {
               role: 'user',
               content: {
                  type: 'text',
                  text: [
                     `Revise a acessibilidade do código ${technology} abaixo.`,
                     '',
                     `1. Consulte \`get_technology_guide\` (technology="${technology}") e, se for HTML/JSX/template web, rode \`audit_html\` no markup.`,
                     '2. Para cada problema, informe: severidade, critério WCAG (use `get_wcag_criterion` se tiver dúvida), trecho afetado e correção em código.',
                     '3. Em código web, cite também o item da ABNT NBR 17225 (`get_nbr17225_requirements` com wcag="...").',
                     '4. Ordene do mais grave para o menos grave e termine com o que precisa de teste manual.',
                     '',
                     '```',
                     code,
                     '```',
                  ].join('\n'),
               },
            },
         ],
      }),
   );
}
