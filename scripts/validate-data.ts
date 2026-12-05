/**
 * Valida toda a pasta data/ (e pastas extras de A11Y_MCP_EXTRA_DATA) em modo estrito.
 * Uso: npm run validate:data
 */
import { DataRepository } from '../src/data/repository.ts';

try {
  const repo = new DataRepository({ strict: true });
  const techs = repo.listTechnologies();

  const tipIds = new Map<string, string>();
  const duplicates: string[] = [];
  for (const t of techs) {
    for (const tip of t.tips) {
      const prev = tipIds.get(tip.id);
      if (prev) duplicates.push(`${tip.id} (em ${prev} e ${t.id})`);
      tipIds.set(tip.id, t.id);
    }
  }
  if (duplicates.length) throw new Error(`IDs de dica duplicados:\n  - ${duplicates.join('\n  - ')}`);

  console.log('Dados válidos.');
  console.log(`  WCAG ${repo.wcag.version}: ${repo.wcag.criteria.length} critérios`);
  console.log(`  Regras mobile: ${repo.mobileRules.length}`);
  const requirements = repo.getNbrItems({ type: 'requisito' }).length;
  console.log(`  ${repo.nbr.standard}: ${repo.nbr.items.length} itens (${requirements} requisitos)`);
  console.log(`  Tecnologias (${techs.length}):`);
  for (const t of techs) console.log(`    - ${t.id.padEnd(18)} ${String(t.tips.length).padStart(3)} dicas  ${t.notes ? 'notes.md' : ''}`);
} catch (err) {
  console.error('Falha na validação dos dados:\n');
  console.error((err as Error).message);
  process.exit(1);
}
