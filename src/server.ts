import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { SERVER_NAME, SERVER_VERSION } from './config.ts';
import { type DataRepository, getRepository } from './data/repository.ts';
import { registerPrompts } from './prompts/v1/prompts.ts';
import { registerResources } from './resources.ts';
import { registerCheckTools } from './tools/checks.ts';
import { registerMobileTools } from './tools/mobile.ts';
import { registerNbrTools } from './tools/nbr.ts';
import { registerTechnologyTools } from './tools/technologies.ts';
import { registerWcagTools } from './tools/wcag.ts';

const INSTRUCTIONS = `Servidor de conhecimento de acessibilidade (WCAG 2.2, mobile e guias por tecnologia).
Use antes de criar ou revisar interfaces:
- get_accessibility_checklist / get_technology_guide para a stack em uso (react, angular, vue, html, react-native, flutter, android-compose, ios-swiftui).
- get_mobile_guidelines em apps mobile.
- search_wcag / get_wcag_criterion para citar critérios.
- get_nbr17225_requirements em interfaces web que precisam atender à norma brasileira (ABNT NBR 17225).
- check_color_contrast para cores e audit_html para revisar marcação.
Prefira sempre componentes nativos da plataforma e cite os critérios WCAG nas explicações.`;

/** Cria o servidor MCP com todas as capacidades registradas. Não conecta transporte. */
export function createServer(repo: DataRepository = getRepository()): McpServer {
   const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION }, { instructions: INSTRUCTIONS });

   registerWcagTools(server, repo);
   registerMobileTools(server, repo);
   registerNbrTools(server, repo);
   registerTechnologyTools(server, repo);
   registerCheckTools(server);
   registerResources(server, repo);
   registerPrompts(server, repo);

   return server;
}
