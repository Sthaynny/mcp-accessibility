/**
 * Cria data/technologies/<id>/ a partir de data/technologies/_template.
 * Uso: npm run new:technology -- svelte "Svelte" web
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [id, name = id, platform = 'web'] = process.argv.slice(2);

if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error('Uso: npm run new:technology -- <id-em-kebab-case> ["Nome legível"] [web|mobile|desktop|cross-platform]');
  process.exit(1);
}

const root = fileURLToPath(new URL('../data/technologies/', import.meta.url));
const target = `${root}${id}`;
if (existsSync(target)) {
  console.error(`Já existe: ${target}`);
  process.exit(1);
}

cpSync(`${root}_template`, target, { recursive: true });

const file = `${target}/technology.json`;
const json = JSON.parse(readFileSync(file, 'utf8'));
json.id = id;
json.name = name;
json.platform = platform;
json.extends = platform === 'web' ? ['html'] : [];
json.aliases = [];
json.tips[0].id = `${id}-exemplo`;
writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);

const notes = `${target}/notes.md`;
writeFileSync(notes, readFileSync(notes, 'utf8').replace("Nome da tecnologia", name ?? id));

console.log(`Criado ${target}`);
console.log('Próximos passos: edite technology.json e notes.md, depois rode "npm run validate:data".');
