/**
 * Uso: node scripts/check-commit-msg.ts <arquivo-da-mensagem>   (hook commit-msg)
 *      node scripts/check-commit-msg.ts --range <base>..<head>  (CI)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { commitMessageError } from './commit-msg-rules.ts';

const [first, range] = process.argv.slice(2);
if (!first || (first === '--range' && !range)) {
  console.error('Uso: check-commit-msg.ts <arquivo> | --range <base>..<head>');
  process.exit(1);
}

const messages =
  first === '--range'
    ? execFileSync('git', ['log', '--no-merges', '--format=%s', range!], { encoding: 'utf8' }).split('\n').filter(Boolean)
    : [readFileSync(first, 'utf8')];

const errors = messages.map(commitMessageError).filter(Boolean);
if (errors.length) {
  console.error(`Mensagem de commit inválida:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
