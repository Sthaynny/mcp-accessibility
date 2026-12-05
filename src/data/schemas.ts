import { z } from 'zod';

/**
 * Schemas dos arquivos em `data/`. São a fonte única de verdade do formato:
 * validam os dados ao carregar, geram os tipos TypeScript e rodam no `npm run validate:data`.
 * Ao mudar algo aqui, atualize `docs/data-model.md`.
 */

export const conformanceLevels = ['A', 'AA', 'AAA'] as const;
export const ConformanceLevel = z.enum(conformanceLevels);
export type ConformanceLevel = z.infer<typeof ConformanceLevel>;

export const severities = ['critical', 'high', 'medium', 'low'] as const;
export const Severity = z.enum(severities);
export type Severity = z.infer<typeof Severity>;

export const platforms = ['web', 'mobile', 'desktop', 'cross-platform'] as const;
export const Platform = z.enum(platforms);
export type Platform = z.infer<typeof Platform>;

const wcagId = z.string().regex(/^\d\.\d{1,2}\.\d{1,2}$/, 'ID WCAG no formato 1.4.3');
const link = z.object({ title: z.string().min(1), url: z.url() });
/** Código como string única ou lista de linhas (mais legível em JSON). */
const code = z.union([z.string(), z.array(z.string())]);

// ---------- WCAG ----------

export const WcagCriterion = z.object({
  id: wcagId,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  level: ConformanceLevel,
  since: z.enum(['2.0', '2.1', '2.2']),
  summary: z.string().min(1),
  tags: z.array(z.string()).default([]),
  obsolete: z.boolean().optional(),
});
export type WcagCriterion = z.infer<typeof WcagCriterion>;

export const WcagFile = z.object({
  version: z.string(),
  source: z.url(),
  understandingBaseUrl: z.url(),
  notes: z.string().optional(),
  principles: z.array(
    z.object({
      id: z.string(),
      key: z.string(),
      name: z.string(),
      namePt: z.string(),
      summary: z.string(),
    }),
  ),
  guidelines: z.array(z.object({ id: z.string(), name: z.string(), namePt: z.string() })),
  criteria: z.array(WcagCriterion),
});
export type WcagFile = z.infer<typeof WcagFile>;

// ---------- Mobile ----------

export const MobileRule = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.string().min(1),
  severity: Severity,
  wcag: z.array(wcagId),
  summary: z.string().min(1),
  guidance: z.object({
    general: z.string().optional(),
    ios: z.string().optional(),
    android: z.string().optional(),
  }),
  testing: z.string().optional(),
});
export type MobileRule = z.infer<typeof MobileRule>;

export const MobileFile = z.object({
  version: z.string(),
  notes: z.string().optional(),
  sources: z.array(link),
  rules: z.array(MobileRule),
});
export type MobileFile = z.infer<typeof MobileFile>;

// ---------- ABNT NBR 17225 ----------

export const nbrTypes = ['requisito', 'recomendacao'] as const;
export const NbrType = z.enum(nbrTypes);
export type NbrType = z.infer<typeof NbrType>;

export const NbrItem = z.object({
  id: z.string().regex(/^5\.\d{1,2}\.\d{1,2}$/, 'Item da NBR no formato 5.1.1'),
  title: z.string().min(1),
  type: NbrType,
  wcag: z.array(wcagId).min(1),
  summary: z.string().min(1),
});
export type NbrItem = z.infer<typeof NbrItem>;

export const NbrFile = z.object({
  standard: z.string(),
  title: z.string(),
  edition: z.string(),
  published: z.string(),
  source: z.url(),
  notes: z.string(),
  conformance: z.object({ regular: z.string(), plena: z.string() }),
  sections: z.array(z.object({ id: z.string(), name: z.string() })),
  items: z.array(NbrItem),
});
export type NbrFile = z.infer<typeof NbrFile>;

// ---------- Tecnologias ----------

export const Tip = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.string().min(1),
  severity: Severity,
  wcag: z.array(wcagId).default([]),
  summary: z.string().min(1),
  bad: code.optional(),
  good: code.optional(),
});
export type Tip = z.infer<typeof Tip>;

export const TechnologyFile = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  platform: Platform,
  language: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  /** Outras tecnologias cujas dicas também se aplicam (ex.: react estende html). */
  extends: z.array(z.string()).default([]),
  description: z.string().min(1),
  references: z.array(link).default([]),
  tools: z.array(z.object({ name: z.string(), purpose: z.string(), url: z.url().optional() })).default([]),
  tips: z.array(Tip).min(1),
});
export type TechnologyFile = z.infer<typeof TechnologyFile>;

/** Tecnologia já carregada, com o conteúdo de `notes.md` e a origem. */
export type Technology = TechnologyFile & { notes?: string; sourceDir: string };
