/**
 * Valida a consistência do harness e da release: o que o AGENTS.md promete precisa existir.
 * Uso: npm run check:harness
 */
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const problems: string[] = [];
const expect = (ok: boolean, message: string) => {
  if (!ok) problems.push(message);
};

const pkg = JSON.parse(read('package.json')) as { version: string; scripts: Record<string, string> };
const agents = read('AGENTS.md');

expect(read('CLAUDE.md').trim() === '@AGENTS.md', 'CLAUDE.md deve conter só "@AGENTS.md" (regras ficam no AGENTS.md).');

for (const [, script] of agents.matchAll(/npm run ([a-z0-9:-]+)/g)) {
  expect(script! in pkg.scripts, `AGENTS.md cita "npm run ${script}", que não existe no package.json.`);
}
for (const file of readdirSync(new URL('.claude/commands/', root))) {
  const command = `/${file.replace(/\.md$/, '')}`;
  expect(agents.includes(`\`${command}\``), `Comando ${command} não está listado no AGENTS.md.`);
}
for (const hook of readdirSync(new URL('.githooks/', root))) {
  expect(agents.includes(`\`${hook}\``), `Hook ${hook} não está descrito no AGENTS.md.`);
}

// Versão: package.json é a fonte; os demais precisam acompanhar.
const lock = JSON.parse(read('package-lock.json')) as { version: string };
const changelog = read('CHANGELOG.md').match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
const tmd = read('docs/TMD.md').match(/Versão do documento:\*\* (\d+\.\d+\.\d+)/)?.[1];
for (const [file, version] of [['package-lock.json', lock.version], ['CHANGELOG.md', changelog], ['docs/TMD.md', tmd]]) {
  expect(version === pkg.version, `${file} está na versão ${version ?? '?'}; package.json está na ${pkg.version}.`);
}

const sources = readdirSync(new URL('src/', root), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.ts'))
  .map((file) => ({ file: `src/${file.replaceAll('\\', '/')}`, code: read(`src/${file.replaceAll('\\', '/')}`) }));

for (const { file, code } of sources) {
  expect(!/console\.(log|info|debug)\(|process\.stdout/.test(code), `${file} escreve em stdout (quebra o stdio).`);
}

// Toda tool, resource e prompt registrado precisa estar documentado.
const readme = read('README.md');
const toolsDoc = read('docs/tools.md');
const serverTest = read('tests/server.test.ts');
const tools = sources.flatMap(({ code }) => [...code.matchAll(/registerTool\(\s*'([^']+)'/g)].map((m) => m[1]!));
const prompts = sources.flatMap(({ code }) => [...code.matchAll(/registerPrompt\(\s*'([^']+)'/g)].map((m) => m[1]!));
expect(tools.length > 0, 'Nenhuma tool encontrada em src/ (o padrão de busca mudou?).');
for (const name of [...tools, ...prompts]) {
  for (const [file, content] of [['README.md', readme], ['docs/tools.md', toolsDoc], ['tests/server.test.ts', serverTest]]) {
    expect(content!.includes(name), `"${name}" não aparece em ${file}.`);
  }
}

if (problems.length) {
  console.error(`Harness inconsistente:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`Harness consistente: versão ${pkg.version}, ${tools.length} tools, ${prompts.length} prompts.`);
