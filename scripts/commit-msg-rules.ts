/** Regras de mensagem de commit (Conventional Commits). Usadas pelo hook `commit-msg` e pelo CI. */
export const COMMIT_TYPES = [
  'feat', 'fix', 'docs', 'data', 'refactor', 'test', 'build', 'ci', 'chore', 'perf', 'style', 'revert',
] as const;

const HEADER = new RegExp(`^(${COMMIT_TYPES.join('|')})(\\([a-z0-9-]+\\))?!?: \\S.*$`);
const MAX_HEADER = 100;

/** Retorna o problema encontrado no título do commit, ou `undefined` se estiver válido. */
export function commitMessageError(message: string): string | undefined {
  const header = message.split('\n').find((line) => line.trim() && !line.startsWith('#'))?.trimEnd() ?? '';
  // Mensagens geradas pelo próprio git.
  if (/^(Merge |Revert "|fixup! |squash! )/.test(header)) return undefined;
  if (!HEADER.test(header)) return `"${header}" não segue "tipo(escopo): descrição". Tipos: ${COMMIT_TYPES.join(', ')}.`;
  if (header.length > MAX_HEADER) return `Título com ${header.length} caracteres (máximo ${MAX_HEADER}).`;
  return undefined;
}
