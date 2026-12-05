import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { DATA_DIR, getExtraDataDirs } from '../config.ts';
import { normalize, scoreText, tokenize } from '../lib/text.ts';
import {
  type ConformanceLevel,
  type MobileRule,
  MobileFile,
  NbrFile,
  type NbrItem,
  type NbrType,
  type Severity,
  type Technology,
  TechnologyFile,
  type Tip,
  type WcagCriterion,
  WcagFile,
  severities,
} from './schemas.ts';

const LEVEL_ORDER: Record<ConformanceLevel, number> = { A: 1, AA: 2, AAA: 3 };
const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export type RepositoryOptions = {
  /** Pasta base de dados (padrão: `data/` do pacote). */
  dataDir?: string;
  /** Pastas extras com a mesma estrutura de `data/`. Padrão: env `A11Y_MCP_EXTRA_DATA`. */
  extraDirs?: string[];
  /** Se true, qualquer erro de validação lança exceção (usado em testes e no validate:data). */
  strict?: boolean;
};

export type CriteriaQuery = {
  query?: string;
  conformance?: ConformanceLevel;
  principle?: string;
  includeObsolete?: boolean;
  limit?: number;
};

export type TipQuery = {
  category?: string;
  minSeverity?: Severity;
  wcag?: string;
  /** Incluir dicas das tecnologias listadas em `extends` (ex.: html para react). */
  includeExtended?: boolean;
};

export type TipWithSource = Tip & { technology: string };

function readJson<T>(file: string, schema: z.ZodType<T>): T {
  const raw = JSON.parse(readFileSync(file, 'utf8')) as unknown;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(raiz)'}: ${i.message}`).join('\n');
    throw new Error(`Arquivo inválido: ${file}\n${details}`);
  }
  return parsed.data;
}

/**
 * Carrega e consulta a base de conhecimento (WCAG, regras mobile e dicas por tecnologia).
 * Todo o acesso a `data/` passa por aqui, para que tools, resources e prompts compartilhem o mesmo cache.
 */
export class DataRepository {
  readonly wcag: WcagFile;
  readonly mobileRules: MobileRule[];
  readonly mobileSources: MobileFile['sources'];
  readonly nbr: NbrFile;
  /** Avisos não fatais de carregamento (ex.: pasta extra inválida). */
  readonly warnings: string[] = [];

  #criteriaById = new Map<string, WcagCriterion>();
  #technologies = new Map<string, Technology>();

  constructor(options: RepositoryOptions = {}) {
    const dataDir = options.dataDir ?? DATA_DIR;
    const extraDirs = options.extraDirs ?? getExtraDataDirs();
    const strict = options.strict ?? false;

    this.wcag = readJson(join(dataDir, 'global', 'wcag.json'), WcagFile);
    for (const c of this.wcag.criteria) this.#criteriaById.set(c.id, c);

    const mobile = readJson(join(dataDir, 'global', 'mobile.json'), MobileFile);
    const mobileById = new Map(mobile.rules.map((r) => [r.id, r]));
    this.mobileSources = [...mobile.sources];

    this.nbr = readJson(join(dataDir, 'global', 'nbr17225.json'), NbrFile);

    this.#loadTechnologies(join(dataDir, 'technologies'), true);

    for (const dir of extraDirs) {
      try {
        if (!existsSync(dir)) throw new Error(`Pasta extra não encontrada: ${dir}`);
        const extraMobile = join(dir, 'global', 'mobile.json');
        if (existsSync(extraMobile)) {
          const extra = readJson(extraMobile, MobileFile);
          for (const r of extra.rules) mobileById.set(r.id, r);
          this.mobileSources.push(...extra.sources);
        }
        this.#loadTechnologies(join(dir, 'technologies'), strict);
      } catch (err) {
        if (strict) throw err;
        this.warnings.push((err as Error).message);
      }
    }

    this.mobileRules = [...mobileById.values()];
    this.#checkWcagReferences(strict);
  }

  #loadTechnologies(root: string, strict: boolean): void {
    if (!existsSync(root)) return;
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
      const dir = join(root, entry.name);
      const file = join(dir, 'technology.json');
      try {
        if (!existsSync(file)) throw new Error(`Faltando technology.json em ${dir}`);
        const data = readJson(file, TechnologyFile);
        if (data.id !== entry.name) {
          throw new Error(`O id "${data.id}" deve ser igual ao nome da pasta "${entry.name}" (${file})`);
        }
        const notesFile = join(dir, 'notes.md');
        const notes = existsSync(notesFile) ? readFileSync(notesFile, 'utf8').trim() : undefined;
        // Pastas extras sobrescrevem tecnologias de mesmo id.
        this.#technologies.set(data.id, { ...data, notes, sourceDir: dir });
      } catch (err) {
        if (strict) throw err;
        this.warnings.push((err as Error).message);
      }
    }
  }

  #checkWcagReferences(strict: boolean): void {
    const problems: string[] = [];
    const check = (owner: string, ids: string[]) => {
      for (const id of ids) if (!this.#criteriaById.has(id)) problems.push(`${owner} referencia critério WCAG inexistente: ${id}`);
    };
    for (const r of this.mobileRules) check(`mobile:${r.id}`, r.wcag);
    for (const i of this.nbr.items) check(`nbr17225:${i.id}`, i.wcag);
    for (const t of this.#technologies.values()) {
      for (const tip of t.tips) check(`${t.id}:${tip.id}`, tip.wcag);
      for (const ext of t.extends) {
        if (!this.#technologies.has(ext)) problems.push(`${t.id} estende tecnologia inexistente: ${ext}`);
      }
    }
    if (problems.length && strict) throw new Error(problems.join('\n'));
    this.warnings.push(...problems);
  }

  // ---------- WCAG ----------

  criterionUrl(c: WcagCriterion): string {
    return `${this.wcag.understandingBaseUrl}${c.slug}`;
  }

  getCriterion(id: string): WcagCriterion | undefined {
    return this.#criteriaById.get(id.trim());
  }

  guidelineOf(c: WcagCriterion) {
    const gid = c.id.split('.').slice(0, 2).join('.');
    return this.wcag.guidelines.find((g) => g.id === gid);
  }

  principleOf(c: WcagCriterion) {
    return this.wcag.principles.find((p) => p.id === c.id.split('.')[0]);
  }

  /** Critérios exigidos para um nível de conformidade (AA inclui A e AA). */
  criteriaFor(conformance: ConformanceLevel, includeObsolete = false): WcagCriterion[] {
    return this.wcag.criteria.filter(
      (c) => LEVEL_ORDER[c.level] <= LEVEL_ORDER[conformance] && (includeObsolete || !c.obsolete),
    );
  }

  searchCriteria(q: CriteriaQuery = {}): WcagCriterion[] {
    const conformance = q.conformance ?? 'AAA';
    let list = this.criteriaFor(conformance, q.includeObsolete);

    if (q.principle) {
      const p = normalize(q.principle);
      const principle = this.wcag.principles.find(
        (x) => x.id === p || normalize(x.key) === p || normalize(x.name) === p || normalize(x.namePt) === p,
      );
      list = principle ? list.filter((c) => c.id.startsWith(`${principle.id}.`)) : [];
    }

    if (q.query?.trim()) {
      const exact = this.getCriterion(q.query);
      if (exact && list.includes(exact)) return [exact];
      const tokens = tokenize(q.query);
      list = list
        .map((c) => ({
          c,
          score:
            scoreText(c.title, tokens) * 5 + scoreText(c.tags.join(' '), tokens) * 4 + scoreText(c.summary, tokens) * 2,
        }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.c);
    }

    return q.limit ? list.slice(0, q.limit) : list;
  }

  // ---------- ABNT NBR 17225 ----------

  /** Aceita o id (`5.9`) ou parte do nome da seção (`formulários`). */
  findNbrSection(name: string) {
    const n = normalize(name);
    return this.nbr.sections.find((s) => s.id === n) ?? this.nbr.sections.find((s) => normalize(s.name).includes(n));
  }

  getNbrItems(filter: { section?: string; type?: NbrType; wcag?: string; query?: string } = {}): NbrItem[] {
    let items = this.nbr.items;
    if (filter.section) {
      const section = this.findNbrSection(filter.section);
      items = section ? items.filter((i) => i.id.startsWith(`${section.id}.`)) : [];
    }
    if (filter.type) items = items.filter((i) => i.type === filter.type);
    if (filter.wcag) {
      const wcag = filter.wcag.trim();
      items = items.filter((i) => i.wcag.includes(wcag));
    }
    if (filter.query?.trim()) {
      const exact = items.find((i) => i.id === filter.query!.trim());
      if (exact) return [exact];
      const tokens = tokenize(filter.query);
      items = items.filter((i) => scoreText(`${i.title} ${i.summary}`, tokens) > 0);
    }
    return items;
  }

  // ---------- Mobile ----------

  getMobileRules(filter: { platform?: 'ios' | 'android' | 'all'; category?: string; query?: string } = {}): MobileRule[] {
    let rules = this.mobileRules;
    if (filter.category) {
      const cat = normalize(filter.category);
      rules = rules.filter((r) => normalize(r.category) === cat);
    }
    if (filter.platform && filter.platform !== 'all') {
      const p = filter.platform;
      rules = rules.filter((r) => r.guidance[p] || r.guidance.general);
    }
    if (filter.query?.trim()) {
      const tokens = tokenize(filter.query);
      rules = rules.filter(
        (r) => scoreText(`${r.title} ${r.summary} ${r.category} ${Object.values(r.guidance).join(' ')}`, tokens) > 0,
      );
    }
    return rules;
  }

  // ---------- Tecnologias ----------

  listTechnologies(): Technology[] {
    return [...this.#technologies.values()].sort((a, b) => a.id.localeCompare(b.id));
  }

  /** Encontra uma tecnologia por id, alias ou nome (sem diferenciar maiúsculas e acentos). */
  resolveTechnology(name: string): Technology | undefined {
    const n = normalize(name).replace(/\s+/g, '-');
    if (this.#technologies.has(n)) return this.#technologies.get(n);
    for (const t of this.#technologies.values()) {
      if (t.aliases.some((a) => normalize(a) === n) || normalize(t.name) === normalize(name)) return t;
    }
    return undefined;
  }

  getTips(tech: Technology, q: TipQuery = {}): TipWithSource[] {
    const techs = [tech];
    if (q.includeExtended ?? true) {
      for (const ext of tech.extends) {
        const t = this.#technologies.get(ext);
        if (t) techs.push(t);
      }
    }
    const minRank = q.minSeverity ? SEVERITY_ORDER[q.minSeverity] : severities.length;
    const cat = q.category ? normalize(q.category) : undefined;

    return techs
      .flatMap((t) => t.tips.map((tip) => ({ ...tip, technology: t.id })))
      .filter((tip) => (cat ? normalize(tip.category) === cat : true))
      .filter((tip) => SEVERITY_ORDER[tip.severity] <= minRank)
      .filter((tip) => (q.wcag ? tip.wcag.includes(q.wcag) : true))
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  }

  categoriesOf(tech: Technology): string[] {
    return [...new Set(this.getTips(tech).map((t) => t.category))].sort();
  }
}

let shared: DataRepository | undefined;

/** Instância compartilhada (carregada uma vez por processo). */
export function getRepository(): DataRepository {
  shared ??= new DataRepository();
  return shared;
}
