import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DataRepository } from '../src/data/repository.ts';

const repo = new DataRepository({ strict: true, extraDirs: [] });

describe('ABNT NBR 17225', () => {
  it('tem 96 requisitos e 50 recomendações em 16 seções', () => {
    assert.equal(repo.nbr.sections.length, 16);
    assert.equal(repo.getNbrItems({ type: 'requisito' }).length, 96);
    assert.equal(repo.getNbrItems({ type: 'recomendacao' }).length, 50);
  });

  it('tem ids únicos e todo item pertence a uma seção', () => {
    const ids = repo.nbr.items.map((i) => i.id);
    assert.equal(new Set(ids).size, ids.length);
    const sections = new Set(repo.nbr.sections.map((s) => s.id));
    assert.ok(ids.every((id) => sections.has(id.split('.').slice(0, 2).join('.'))));
  });
});
