#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SERVER_NAME, SERVER_VERSION } from './config.ts';
import { getRepository } from './data/repository.ts';
import { createServer } from './server.ts';

// Em stdio, stdout é o canal do protocolo: logs vão SEMPRE para stderr.
const log = (...args: unknown[]) => console.error(`[${SERVER_NAME}]`, ...args);

async function main(): Promise<void> {
  const repo = getRepository();
  for (const w of repo.warnings) log('aviso:', w);

  const server = createServer(repo);
  await server.connect(new StdioServerTransport());
  log(`v${SERVER_VERSION} pronto (stdio) · ${repo.listTechnologies().length} tecnologias · ${repo.wcag.criteria.length} critérios WCAG`);

  const shutdown = async () => {
    await server.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err: unknown) => {
  log('erro fatal:', err);
  process.exit(1);
});
