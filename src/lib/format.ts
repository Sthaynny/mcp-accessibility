import type { DataRepository, TipWithSource } from '../data/repository.ts';
import type { MobileRule, NbrItem, Technology, WcagCriterion } from '../data/schemas.ts';
import type { AuditResult } from './html-audit.ts';
import { codeToString } from './text.ts';

/**
 * Formatação em Markdown das respostas. Tudo que o agente lê passa por aqui,
 * então mantenha as saídas curtas, previsíveis e com referência WCAG sempre que possível.
 */

const SEVERITY_LABEL = { critical: 'crítica', high: 'alta', medium: 'média', low: 'baixa' } as const;

export function criterionLine(repo: DataRepository, c: WcagCriterion): string {
  return `- **${c.id} ${c.title}** (${c.level}${c.obsolete ? ', obsoleto' : ''}): ${c.summary} [Understanding](${repo.criterionUrl(c)})`;
}

function nbrSection(repo: DataRepository, wcag: string): string[] {
  const items = repo.getNbrItems({ wcag });
  return items.length ? ['', `## Na ${repo.nbr.standard}`, '', ...items.map(nbrItemLine)] : [];
}

export function criterionDetail(repo: DataRepository, c: WcagCriterion): string {
  const principle = repo.principleOf(c);
  const guideline = repo.guidelineOf(c);
  return [
    `# ${c.id} ${c.title}`,
    '',
    `- **Nível:** ${c.level}${c.obsolete ? ' (obsoleto na WCAG 2.2)' : ''}`,
    `- **Princípio:** ${principle ? `${principle.id}. ${principle.name} (${principle.namePt})` : '-'}`,
    `- **Diretriz:** ${guideline ? `${guideline.id} ${guideline.name} (${guideline.namePt})` : '-'}`,
    `- **Introduzido na:** WCAG ${c.since}`,
    `- **Understanding:** ${repo.criterionUrl(c)}`,
    '',
    c.summary,
    '',
    c.tags.length ? `Palavras-chave: ${c.tags.join(', ')}` : '',
    ...nbrSection(repo, c.id),
  ]
    .join('\n')
    .trim();
}

export function nbrItemLine(item: NbrItem): string {
  const type = item.type === 'requisito' ? 'Requisito' : 'Recomendação';
  return `- **NBR ${item.id} ${item.title}** (${type}; WCAG ${item.wcag.join(', ')}): ${item.summary}`;
}

export function nbrReport(repo: DataRepository, items: NbrItem[]): string {
  const { standard, conformance, sections, source } = repo.nbr;
  const body = sections.flatMap((s) => {
    const own = items.filter((i) => i.id.startsWith(`${s.id}.`));
    return own.length ? ['', `## ${s.id} ${s.name}`, '', ...own.map(nbrItemLine)] : [];
  });
  return [
    `# ${standard}: ${items.length} item(ns)`,
    '',
    `- **Conformidade regular:** ${conformance.regular}`,
    `- **Conformidade plena:** ${conformance.plena}`,
    ...body,
    '',
    `> Resumos redigidos para este projeto; para fins formais, consulte o [texto da norma](${source}).`,
  ].join('\n');
}

function codeBlock(code: string | string[] | undefined, lang: string): string | undefined {
  const text = codeToString(code);
  return text ? `\`\`\`${lang}\n${text}\n\`\`\`` : undefined;
}

export function tipBlock(tip: TipWithSource, lang: string, includeCode = true): string {
  const parts = [
    `### ${tip.title}`,
    `\`${tip.id}\` · severidade ${SEVERITY_LABEL[tip.severity]} · categoria ${tip.category}${tip.wcag.length ? ` · WCAG ${tip.wcag.join(', ')}` : ''}${tip.technology ? ` · origem: ${tip.technology}` : ''}`,
    '',
    tip.summary,
  ];
  if (includeCode) {
    const bad = codeBlock(tip.bad, lang);
    const good = codeBlock(tip.good, lang);
    if (bad) parts.push('', '**Evite:**', bad);
    if (good) parts.push('', '**Prefira:**', good);
  }
  return parts.join('\n');
}

export function technologyGuide(
  repo: DataRepository,
  tech: Technology,
  tips: TipWithSource[],
  opts: { includeNotes: boolean; includeCode: boolean },
): string {
  const lang = tech.language;
  const parts = [
    `# Guia de acessibilidade: ${tech.name}`,
    '',
    tech.description,
    '',
    `Plataforma: ${tech.platform}${tech.extends.length ? ` · Inclui as dicas de: ${tech.extends.join(', ')}` : ''}`,
  ];
  if (tech.platform === 'mobile') {
    parts.push('', '> Tecnologia mobile: combine com a tool `get_mobile_guidelines` para regras gerais (alvos de toque, escala de fonte, gestos).');
  }
  parts.push('', `## Dicas (${tips.length})`, '');
  parts.push(tips.length ? tips.map((t) => tipBlock(t, t.technology === tech.id ? lang : 'html', opts.includeCode)).join('\n\n') : '_Nenhuma dica para esse filtro._');

  if (tech.tools.length) {
    parts.push('', '## Ferramentas', '', ...tech.tools.map((t) => `- **${t.name}**: ${t.purpose}${t.url ? ` (${t.url})` : ''}`));
  }
  if (tech.references.length) {
    parts.push('', '## Referências', '', ...tech.references.map((r) => `- [${r.title}](${r.url})`));
  }
  if (opts.includeNotes && tech.notes) {
    parts.push('', '## Complementos', '', tech.notes.replace(/^# .*\n+/, ''));
  }
  return parts.join('\n');
}

export function mobileRuleBlock(rule: MobileRule, platform: 'ios' | 'android' | 'all' = 'all'): string {
  const lines = [
    `### ${rule.title}`,
    `\`${rule.id}\` · severidade ${SEVERITY_LABEL[rule.severity]} · categoria ${rule.category}${rule.wcag.length ? ` · WCAG ${rule.wcag.join(', ')}` : ''}`,
    '',
    rule.summary,
  ];
  if (rule.guidance.general) lines.push('', `- **Geral:** ${rule.guidance.general}`);
  if (rule.guidance.ios && platform !== 'android') lines.push(`- **iOS:** ${rule.guidance.ios}`);
  if (rule.guidance.android && platform !== 'ios') lines.push(`- **Android:** ${rule.guidance.android}`);
  if (rule.testing) lines.push(`- **Como testar:** ${rule.testing}`);
  return lines.join('\n');
}

export function auditReport(result: AuditResult): string {
  const { findings, summary } = result;
  const head = [
    '# Auditoria estática de HTML',
    '',
    `**${summary.errors} erro(s)** e **${summary.warnings} aviso(s)**${summary.isDocument ? '' : ' (fragmento: checagens de documento como lang e title foram puladas)'}.`,
    '',
    '> Análise heurística da marcação. Não avalia CSS computado, JavaScript, contraste real nem a experiência com leitor de tela. Complemente com axe-core/Lighthouse e teste manual.',
  ];
  if (!findings.length) return [...head, '', 'Nenhum problema encontrado pelas regras estáticas.'].join('\n');
  const body = findings.map((f, i) =>
    [
      `### ${i + 1}. [${f.severity === 'error' ? 'ERRO' : 'AVISO'}] ${f.message}`,
      `Regra \`${f.rule}\` · WCAG ${f.wcag.join(', ')}`,
      f.element ? `\n\`\`\`html\n${f.element}\n\`\`\`` : '',
      f.fix ? `**Correção:** ${f.fix}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return [...head, '', ...body].join('\n');
}
