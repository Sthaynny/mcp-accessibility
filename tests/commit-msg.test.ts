import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { commitMessageError } from '../scripts/commit-msg-rules.ts';

describe('mensagem de commit', () => {
  it('aceita Conventional Commits e mensagens do git', () => {
    for (const ok of ['feat: nova tool', 'fix(audit): alt vazio', 'data!: novo formato', 'Merge branch main']) {
      assert.equal(commitMessageError(ok), undefined, ok);
    }
  });

  it('rejeita fora do padrão ou longo demais', () => {
    for (const bad of ['ajustes', 'feature: x', 'feat:sem espaço', '', `docs: ${'x'.repeat(120)}`]) {
      assert.ok(commitMessageError(bad), bad);
    }
  });
});
