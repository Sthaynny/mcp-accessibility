import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { DataRepository } from '../src/data/repository.ts';

const repo = new DataRepository({ strict: true, extraDirs: [] });

describe('dados WCAG', () => {
  it('tem os 86 critérios da WCAG 2.2 + 4.1.1 obsoleto', () => {
    assert.equal(repo.wcag.criteria.length, 87);
    assert.equal(repo.wcag.criteria.filter((c) => !c.obsolete).length, 86);
    assert.equal(repo.getCriterion('4.1.1')?.obsolete, true);
  });

  it('não tem ids duplicados', () => {
    const ids = repo.wcag.criteria.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('contagem por nível bate com a WCAG 2.2 (A=31, AA=24, AAA=31)', () => {
    const count = (lvl: string) => repo.wcag.criteria.filter((c) => !c.obsolete && c.level === lvl).length;
    assert.equal(count('A'), 31);
    assert.equal(count('AA'), 24);
    assert.equal(count('AAA'), 31);
  });

  it('AA inclui A e AA', () => {
    assert.equal(repo.criteriaFor('AA').length, 55);
  });

  it('busca tolera acentos e idioma', () => {
    assert.equal(repo.searchCriteria({ query: 'contraste' })[0]?.id.startsWith('1.4.'), true);
    assert.ok(repo.searchCriteria({ query: 'navegacao' }).length > 0);
    assert.ok(repo.searchCriteria({ query: 'drag' }).some((c) => c.id === '2.5.7'));
    assert.deepEqual(
      repo.searchCriteria({ query: '2.4.7' }).map((c) => c.id),
      ['2.4.7'],
    );
  });

  it('filtra por princípio', () => {
    const robust = repo.searchCriteria({ principle: 'robust' });
    assert.ok(robust.every((c) => c.id.startsWith('4.')));
    assert.ok(repo.searchCriteria({ principle: 'Operável' }).every((c) => c.id.startsWith('2.')));
  });
});

describe('tecnologias', () => {
  it('carrega as tecnologias padrão e ignora _template', () => {
    const ids = repo.listTechnologies().map((t) => t.id);
    for (const id of ['html', 'react', 'angular', 'vue', 'react-native', 'flutter', 'android-compose', 'ios-swiftui']) {
      assert.ok(ids.includes(id), `faltando ${id}`);
    }
    assert.ok(!ids.includes('_template'));
  });

  it('resolve por alias e nome', () => {
    assert.equal(repo.resolveTechnology('nextjs')?.id, 'react');
    assert.equal(repo.resolveTechnology('SwiftUI')?.id, 'ios-swiftui');
    assert.equal(repo.resolveTechnology('compose')?.id, 'android-compose');
    assert.equal(repo.resolveTechnology('cobol'), undefined);
  });

  it('inclui dicas herdadas de extends', () => {
    const react = repo.resolveTechnology('react')!;
    const tips = repo.getTips(react);
    assert.ok(tips.some((t) => t.technology === 'html'));
    assert.ok(repo.getTips(react, { includeExtended: false }).every((t) => t.technology === 'react'));
  });

  it('ordena por severidade e filtra minSeverity', () => {
    const tips = repo.getTips(repo.resolveTechnology('html')!, { minSeverity: 'high' });
    assert.ok(tips.every((t) => t.severity === 'critical' || t.severity === 'high'));
    assert.equal(tips[0]?.severity, 'critical');
  });
});

describe('pastas extras (A11Y_MCP_EXTRA_DATA)', () => {
  it('adiciona tecnologia própria e sobrescreve por id', () => {
    const dir = mkdtempSync(join(tmpdir(), 'a11y-extra-'));
    const techDir = join(dir, 'technologies', 'svelte');
    mkdirSync(techDir, { recursive: true });
    writeFileSync(
      join(techDir, 'technology.json'),
      JSON.stringify({
        id: 'svelte',
        name: 'Svelte',
        platform: 'web',
        language: 'svelte',
        extends: ['html'],
        description: 'Guia interno',
        tips: [{ id: 'svelte-a', title: 'Dica', category: 'semantics', severity: 'high', wcag: ['4.1.2'], summary: 'x' }],
      }),
    );
    writeFileSync(join(techDir, 'notes.md'), '# Svelte\n\nNotas internas');

    const custom = new DataRepository({ strict: true, extraDirs: [dir] });
    const svelte = custom.resolveTechnology('svelte');
    assert.equal(svelte?.notes?.includes('Notas internas'), true);
    assert.ok(custom.getTips(svelte!).some((t) => t.technology === 'html'));
  });

  it('em modo não estrito, dados inválidos viram aviso', () => {
    const dir = mkdtempSync(join(tmpdir(), 'a11y-bad-'));
    mkdirSync(join(dir, 'technologies', 'quebrada'), { recursive: true });
    writeFileSync(join(dir, 'technologies', 'quebrada', 'technology.json'), '{"id":"quebrada"}');
    const lenient = new DataRepository({ extraDirs: [dir] });
    assert.ok(lenient.warnings.some((w) => w.includes('quebrada')));
    assert.equal(lenient.resolveTechnology('quebrada'), undefined);
  });
});
