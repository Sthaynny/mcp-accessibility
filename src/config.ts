import { readFileSync } from 'node:fs';
import { delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Raiz do pacote. Este arquivo fica em `src/config.ts` (dev) e em `dist/config.js`
 * (publicado): nos dois casos a raiz está um nível acima.
 */
export const PACKAGE_ROOT = fileURLToPath(new URL('../', import.meta.url));

/** Pasta de dados embarcada no pacote npm. */
export const DATA_DIR = fileURLToPath(new URL('../data/', import.meta.url));

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  name: string;
  version: string;
};

export const SERVER_NAME = pkg.name;
export const SERVER_VERSION = pkg.version;

/**
 * Pastas extras de dados definidas pelo usuário (ex.: guias internos da empresa).
 * Formato: caminhos separados pelo delimitador do SO (`:` no Unix, `;` no Windows).
 * Cada pasta segue a mesma estrutura de `data/` (ex.: `<pasta>/technologies/<id>/technology.json`).
 */
export function getExtraDataDirs(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.A11Y_MCP_EXTRA_DATA?.trim();
  if (!raw) return [];
  return raw
    .split(delimiter)
    .map((p) => p.trim())
    .filter(Boolean);
}
