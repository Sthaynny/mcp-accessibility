import { type HTMLElement, parse } from 'node-html-parser';

/**
 * Auditoria estática e heurística de HTML. Não executa JavaScript nem calcula CSS:
 * pega problemas de marcação frequentes e rápidos de corrigir. Não substitui axe-core,
 * Lighthouse ou teste manual com leitor de tela; a resposta da tool deixa isso explícito.
 *
 * Para adicionar uma regra: crie uma função `Rule` e inclua em `RULES`. Veja docs/architecture.md.
 */

export type FindingSeverity = 'error' | 'warning';

export type Finding = {
  rule: string;
  severity: FindingSeverity;
  wcag: string[];
  message: string;
  element?: string;
  fix?: string;
};

type Ctx = { root: HTMLElement; isDocument: boolean; ids: Map<string, number> };
type Rule = (ctx: Ctx) => Finding[];

const MAX_SNIPPET = 160;

function snippet(el: HTMLElement): string {
  const html = el.outerHTML.replace(/\s+/g, ' ').trim();
  return html.length > MAX_SNIPPET ? `${html.slice(0, MAX_SNIPPET)}…` : html;
}

function attr(el: HTMLElement, name: string): string | undefined {
  const v = el.getAttribute(name);
  return v === undefined ? undefined : v.trim();
}

function textOf(el: HTMLElement): string {
  return el.textContent.replace(/\s+/g, ' ').trim();
}

function isHidden(el: HTMLElement): boolean {
  let cur: HTMLElement | null = el;
  while (cur) {
    if (attr(cur, 'aria-hidden') === 'true' || cur.hasAttribute('hidden')) return true;
    cur = cur.parentNode as HTMLElement | null;
  }
  return false;
}

/** Nome acessível simplificado: aria-labelledby, aria-label, texto, alt de imagens internas, title. */
function accessibleName(el: HTMLElement, ctx: Ctx): string {
  const labelledby = attr(el, 'aria-labelledby');
  if (labelledby) {
    const text = labelledby
      .split(/\s+/)
      .map((id) => ctx.root.querySelector(`[id="${id}"]`))
      .filter((x): x is HTMLElement => !!x)
      .map(textOf)
      .join(' ')
      .trim();
    if (text) return text;
  }
  const label = attr(el, 'aria-label');
  if (label) return label;
  const text = el
    .querySelectorAll('*')
    .filter((c) => attr(c, 'aria-hidden') === 'true')
    .reduce((acc, hidden) => acc.replace(textOf(hidden), ''), textOf(el))
    .trim();
  if (text) return text;
  const imgAlt = el
    .querySelectorAll('img[alt], [role="img"][aria-label]')
    .map((i) => attr(i, 'alt') || attr(i, 'aria-label') || '')
    .join(' ')
    .trim();
  if (imgAlt) return imgAlt;
  const svgTitle = el.querySelector('svg title');
  if (svgTitle && textOf(svgTitle)) return textOf(svgTitle);
  return attr(el, 'title') ?? '';
}

// ---------- Regras ----------

const documentRules: Rule = ({ root, isDocument }) => {
  if (!isDocument) return [];
  const out: Finding[] = [];
  const html = root.querySelector('html');
  if (html && !attr(html, 'lang')) {
    out.push({
      rule: 'html-lang',
      severity: 'error',
      wcag: ['3.1.1'],
      message: 'O elemento <html> não tem atributo lang.',
      fix: 'Adicione o idioma principal, ex.: <html lang="pt-BR">.',
    });
  }
  const title = root.querySelector('title');
  if (!title || !textOf(title)) {
    out.push({
      rule: 'document-title',
      severity: 'error',
      wcag: ['2.4.2'],
      message: 'Documento sem <title> descritivo.',
      fix: 'Adicione <title> descrevendo a página, ex.: "Carrinho – Loja X".',
    });
  }
  if (!root.querySelector('main, [role="main"]')) {
    out.push({
      rule: 'landmark-main',
      severity: 'warning',
      wcag: ['1.3.1', '2.4.1'],
      message: 'Nenhum landmark <main> encontrado.',
      fix: 'Envolva o conteúdo principal em <main>.',
    });
  }
  if (!root.querySelector('h1, [role="heading"][aria-level="1"]')) {
    out.push({
      rule: 'page-has-h1',
      severity: 'warning',
      wcag: ['1.3.1', '2.4.6'],
      message: 'Página sem <h1>.',
      fix: 'Inclua um <h1> que descreva o conteúdo principal.',
    });
  }
  return out;
};

const viewportRule: Rule = ({ root }) => {
  const meta = root.querySelector('meta[name="viewport"]');
  const content = meta ? (attr(meta, 'content') ?? '').toLowerCase().replace(/\s/g, '') : '';
  if (!meta) return [];
  const max = content.match(/maximum-scale=([\d.]+)/);
  if (content.includes('user-scalable=no') || content.includes('user-scalable=0') || (max && Number(max[1]) < 2)) {
    return [
      {
        rule: 'meta-viewport-zoom',
        severity: 'error',
        wcag: ['1.4.4'],
        message: 'O viewport impede ou limita o zoom.',
        element: snippet(meta),
        fix: 'Use <meta name="viewport" content="width=device-width, initial-scale=1"> sem user-scalable=no nem maximum-scale.',
      },
    ];
  }
  return [];
};

const imageRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  for (const img of root.querySelectorAll('img')) {
    if (isHidden(img) || attr(img, 'role') === 'presentation' || attr(img, 'role') === 'none') continue;
    const alt = img.getAttribute('alt');
    if (alt === undefined && !attr(img, 'aria-label') && !attr(img, 'aria-labelledby')) {
      out.push({
        rule: 'image-alt',
        severity: 'error',
        wcag: ['1.1.1'],
        message: 'Imagem sem atributo alt.',
        element: snippet(img),
        fix: 'Descreva a função ou informação (alt="..."), ou use alt="" se for decorativa.',
      });
    } else if (alt && /\.(png|jpe?g|gif|svg|webp|avif)$/i.test(alt.trim())) {
      out.push({
        rule: 'image-alt-filename',
        severity: 'error',
        wcag: ['1.1.1'],
        message: `O alt parece ser um nome de arquivo ("${alt.trim()}").`,
        element: snippet(img),
        fix: 'Troque por uma descrição do conteúdo da imagem.',
      });
    } else if (alt && /^(imagem|image|foto|photo|picture|img|ícone|icon)( de| of)?\b/i.test(alt.trim())) {
      out.push({
        rule: 'image-alt-redundant',
        severity: 'warning',
        wcag: ['1.1.1'],
        message: `O alt começa com "${alt.trim().split(/\s+/)[0]}"; o leitor de tela já anuncia que é imagem.`,
        element: snippet(img),
        fix: 'Remova o prefixo e descreva direto o conteúdo.',
      });
    }
  }
  for (const input of root.querySelectorAll('input[type="image"]')) {
    if (!attr(input, 'alt') && !attr(input, 'aria-label')) {
      out.push({
        rule: 'input-image-alt',
        severity: 'error',
        wcag: ['1.1.1', '4.1.2'],
        message: '<input type="image"> sem alt.',
        element: snippet(input),
        fix: 'Adicione alt com a ação do botão, ex.: alt="Buscar".',
      });
    }
  }
  return out;
};

const SKIP_INPUT_TYPES = new Set(['hidden', 'submit', 'reset', 'button', 'image']);

const formLabelRule: Rule = (ctx) => {
  const out: Finding[] = [];
  for (const field of ctx.root.querySelectorAll('input, select, textarea')) {
    const type = (attr(field, 'type') ?? 'text').toLowerCase();
    if (field.tagName === 'INPUT' && SKIP_INPUT_TYPES.has(type)) continue;
    if (isHidden(field)) continue;

    const id = attr(field, 'id');
    const hasLabelFor = id ? !!ctx.root.querySelector(`label[for="${id}"]`) : false;
    const wrapped = !!field.closest('label');
    const hasAria = !!attr(field, 'aria-label') || !!attr(field, 'aria-labelledby');
    const title = !!attr(field, 'title');

    if (!hasLabelFor && !wrapped && !hasAria) {
      const placeholderOnly = !!attr(field, 'placeholder');
      out.push({
        rule: 'form-label',
        severity: title ? 'warning' : 'error',
        wcag: ['1.3.1', '3.3.2', '4.1.2'],
        message: placeholderOnly
          ? 'Campo rotulado só por placeholder, que some ao digitar e não é rótulo confiável.'
          : 'Campo de formulário sem rótulo associado.',
        element: snippet(field),
        fix: id
          ? `Adicione <label for="${id}">Rótulo</label>.`
          : 'Dê um id ao campo e associe um <label for="...">, ou envolva o campo no <label>.',
      });
    }
  }
  return out;
};

const AUTOCOMPLETE_HINTS: Record<string, string> = {
  email: 'email',
  tel: 'tel',
};

const autocompleteRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  for (const field of root.querySelectorAll('input')) {
    const type = (attr(field, 'type') ?? '').toLowerCase();
    const name = `${attr(field, 'name') ?? ''} ${attr(field, 'id') ?? ''}`.toLowerCase();
    if (attr(field, 'autocomplete')) continue;
    const hint =
      AUTOCOMPLETE_HINTS[type] ??
      (/\b(e-?mail)\b/.test(name)
        ? 'email'
        : /\b(nome|name)\b/.test(name)
          ? 'name'
          : /\b(cep|zip|postal)\b/.test(name)
            ? 'postal-code'
            : /\b(phone|telefone|celular)\b/.test(name)
              ? 'tel'
              : undefined);
    if (hint) {
      out.push({
        rule: 'autocomplete',
        severity: 'warning',
        wcag: ['1.3.5'],
        message: `Campo de dado pessoal sem autocomplete (sugestão: "${hint}").`,
        element: snippet(field),
        fix: `Adicione autocomplete="${hint}".`,
      });
    }
  }
  return out;
};

const buttonNameRule: Rule = (ctx) => {
  const out: Finding[] = [];
  for (const btn of ctx.root.querySelectorAll('button, [role="button"]')) {
    if (isHidden(btn)) continue;
    if (!accessibleName(btn, ctx)) {
      out.push({
        rule: 'button-name',
        severity: 'error',
        wcag: ['4.1.2', '1.1.1'],
        message: 'Botão sem nome acessível (provavelmente só ícone).',
        element: snippet(btn),
        fix: 'Adicione aria-label com a ação (ex.: aria-label="Fechar") e aria-hidden="true" no ícone.',
      });
    }
  }
  return out;
};

const VAGUE_LINKS = /^(clique aqui|clique|aqui|saiba mais|leia mais|veja mais|mais|click here|here|read more|learn more|more|link)\.?$/i;

const linkRule: Rule = (ctx) => {
  const out: Finding[] = [];
  for (const a of ctx.root.querySelectorAll('a')) {
    if (isHidden(a)) continue;
    const href = attr(a, 'href');
    const name = accessibleName(a, ctx);
    if (href === undefined || href === '#' || href.toLowerCase().startsWith('javascript:')) {
      if (a.hasAttribute('onclick') || href !== undefined) {
        out.push({
          rule: 'link-as-button',
          severity: 'warning',
          wcag: ['4.1.2', '2.1.1'],
          message: 'Link sem destino real usado como ação.',
          element: snippet(a),
          fix: 'Use <button type="button"> para ações; <a href> só para navegação.',
        });
      }
      continue;
    }
    if (!name) {
      out.push({
        rule: 'link-name',
        severity: 'error',
        wcag: ['2.4.4', '4.1.2'],
        message: 'Link sem texto acessível.',
        element: snippet(a),
        fix: 'Adicione texto visível ou aria-label que descreva o destino.',
      });
    } else if (VAGUE_LINKS.test(name)) {
      out.push({
        rule: 'link-purpose',
        severity: 'warning',
        wcag: ['2.4.4'],
        message: `Texto de link vago: "${name}".`,
        element: snippet(a),
        fix: 'Descreva o destino, ex.: "Leia mais sobre o plano Premium".',
      });
    }
    if (attr(a, 'target') === '_blank' && !/nova (aba|janela)|new (tab|window)/i.test(name)) {
      out.push({
        rule: 'link-new-window',
        severity: 'warning',
        wcag: ['3.2.5'],
        message: 'Link abre em nova aba sem avisar.',
        element: snippet(a),
        fix: 'Informe no texto ou com texto oculto: "(abre em nova aba)".',
      });
    }
  }
  return out;
};

const headingOrderRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  let previous = 0;
  for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const level = Number(h.tagName[1]);
    if (!textOf(h) && !attr(h, 'aria-label')) {
      out.push({
        rule: 'heading-empty',
        severity: 'error',
        wcag: ['1.3.1', '2.4.6'],
        message: 'Título vazio.',
        element: snippet(h),
        fix: 'Remova o título ou adicione texto.',
      });
    }
    if (previous && level > previous + 1) {
      out.push({
        rule: 'heading-order',
        severity: 'warning',
        wcag: ['1.3.1'],
        message: `Hierarquia pula de h${previous} para h${level}.`,
        element: snippet(h),
        fix: `Use h${previous + 1} ou ajuste o estilo via CSS sem mudar o nível semântico.`,
      });
    }
    previous = level;
  }
  return out;
};

const tabindexRule: Rule = ({ root }) =>
  root
    .querySelectorAll('[tabindex]')
    .filter((el) => Number(attr(el, 'tabindex')) > 0)
    .map((el) => ({
      rule: 'tabindex-positive',
      severity: 'warning' as const,
      wcag: ['2.4.3'],
      message: `tabindex="${attr(el, 'tabindex')}" altera a ordem natural de foco.`,
      element: snippet(el),
      fix: 'Use tabindex="0" (ou nenhum) e ajuste a ordem no DOM.',
    }));

const INTERACTIVE = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY', 'DETAILS', 'OPTION']);

/** onclick (HTML), onClick (JSX), @click / v-on:click (Vue), (click) (Angular). */
const CLICK_ATTR = /(^|\s)(onclick|@click|v-on:click|\(click\))\s*=/i;

const clickableDivRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  for (const el of root.querySelectorAll('*')) {
    if (INTERACTIVE.has(el.tagName) || !CLICK_ATTR.test(el.rawAttrs)) continue;
    const role = attr(el, 'role');
    const tabindex = attr(el, 'tabindex');
    if (!role || tabindex === undefined) {
      out.push({
        rule: 'click-without-keyboard',
        severity: 'error',
        wcag: ['2.1.1', '4.1.2'],
        message: `<${el.tagName.toLowerCase()}> com clique, mas sem role e/ou tabindex: inacessível por teclado.`,
        element: snippet(el),
        fix: 'Troque por <button type="button">. Se não puder, adicione role="button", tabindex="0" e trate Enter e Espaço.',
      });
    }
  }
  return out;
};

function isFocusable(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled')) return false;
  const tabindex = attr(el, 'tabindex');
  if (tabindex !== undefined) return Number(tabindex) >= 0;
  if (el.tagName === 'A') return el.hasAttribute('href');
  if (el.tagName === 'INPUT') return (attr(el, 'type') ?? '').toLowerCase() !== 'hidden';
  return ['BUTTON', 'SELECT', 'TEXTAREA', 'SUMMARY', 'IFRAME'].includes(el.tagName);
}

const ariaHiddenFocusableRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  for (const el of root.querySelectorAll('[aria-hidden="true"]')) {
    if ([el, ...el.querySelectorAll('*')].some(isFocusable)) {
      out.push({
        rule: 'aria-hidden-focus',
        severity: 'error',
        wcag: ['4.1.2'],
        message: 'Elemento com aria-hidden="true" contém algo focável, o que cria um "foco fantasma".',
        element: snippet(el),
        fix: 'Use o atributo inert na região, ou remova o aria-hidden.',
      });
    }
  }
  return out;
};

const mediaRule: Rule = ({ root }) => {
  const out: Finding[] = [];
  for (const m of root.querySelectorAll('video, audio')) {
    if (m.hasAttribute('autoplay') && !m.hasAttribute('muted')) {
      out.push({
        rule: 'media-autoplay',
        severity: 'error',
        wcag: ['1.4.2'],
        message: 'Mídia com autoplay e som.',
        element: snippet(m),
        fix: 'Remova autoplay ou adicione muted e controles visíveis.',
      });
    }
    if (m.tagName === 'VIDEO' && !m.querySelector('track[kind="captions"], track[kind="subtitles"]')) {
      out.push({
        rule: 'video-captions',
        severity: 'warning',
        wcag: ['1.2.2'],
        message: 'Vídeo sem <track kind="captions">. Ignore se não houver áudio ou se as legendas estiverem embutidas.',
        element: snippet(m),
        fix: 'Adicione <track kind="captions" src="legenda.vtt" srclang="pt-BR" label="Português">.',
      });
    }
  }
  return out;
};

const iframeRule: Rule = ({ root }) =>
  root
    .querySelectorAll('iframe')
    .filter((f) => !isHidden(f) && !attr(f, 'title') && !attr(f, 'aria-label'))
    .map((f) => ({
      rule: 'frame-title',
      severity: 'error' as const,
      wcag: ['4.1.2'],
      message: '<iframe> sem title.',
      element: snippet(f),
      fix: 'Adicione title descrevendo o conteúdo, ex.: title="Mapa da loja".',
    }));

const duplicateIdRule: Rule = ({ ids, root }) => {
  const out: Finding[] = [];
  for (const [id, count] of ids) {
    if (count < 2) continue;
    const referenced = !!root.querySelector(
      `[for="${id}"], [aria-labelledby~="${id}"], [aria-describedby~="${id}"], [aria-controls~="${id}"]`,
    );
    out.push({
      rule: 'duplicate-id',
      severity: referenced ? 'error' : 'warning',
      wcag: referenced ? ['1.3.1', '4.1.2'] : ['4.1.1'],
      message: `id "${id}" aparece ${count} vezes${referenced ? ' e é referenciado por label/ARIA' : ''}.`,
      fix: 'Torne o id único (em componentes, gere com useId() ou equivalente).',
    });
  }
  return out;
};

const tableRule: Rule = ({ root }) =>
  root
    .querySelectorAll('table')
    .filter((t) => attr(t, 'role') !== 'presentation' && attr(t, 'role') !== 'none')
    .filter((t) => t.querySelectorAll('tr').length > 1 && !t.querySelector('th'))
    .map((t) => ({
      rule: 'table-headers',
      severity: 'warning' as const,
      wcag: ['1.3.1'],
      message: 'Tabela de dados sem <th>.',
      element: snippet(t),
      fix: 'Use <th scope="col"> nos cabeçalhos (ou role="presentation" se for só layout).',
    }));

const outlineRule: Rule = ({ root }) => {
  const css = root
    .querySelectorAll('style')
    .map((s) => s.textContent)
    .join('\n');
  const inline = root.querySelectorAll('[style]').map((e) => attr(e, 'style') ?? '');
  const removesOutline = /outline\s*:\s*(none|0)\b/i;
  if (!removesOutline.test(css) && !inline.some((s) => removesOutline.test(s))) return [];
  if (/:focus-visible[^{]*\{[^}]*(outline|box-shadow|border)/i.test(css)) return [];
  return [
    {
      rule: 'focus-outline-removed',
      severity: 'warning',
      wcag: ['2.4.7'],
      message: 'O CSS remove o outline e nenhum estilo :focus-visible substituto foi encontrado.',
      fix: 'Adicione, ex.: :focus-visible { outline: 3px solid #1a5fb4; outline-offset: 2px; }',
    },
  ];
};

export const RULES: Rule[] = [
  documentRules,
  viewportRule,
  imageRule,
  formLabelRule,
  autocompleteRule,
  buttonNameRule,
  linkRule,
  headingOrderRule,
  tabindexRule,
  clickableDivRule,
  ariaHiddenFocusableRule,
  mediaRule,
  iframeRule,
  duplicateIdRule,
  tableRule,
  outlineRule,
];

export type AuditResult = {
  findings: Finding[];
  summary: { errors: number; warnings: number; isDocument: boolean };
};

export function auditHtml(html: string): AuditResult {
  const root = parse(html, { comment: false, lowerCaseTagName: false });
  const isDocument = /<html[\s>]/i.test(html) || /<!doctype/i.test(html);
  const ids = new Map<string, number>();
  for (const el of root.querySelectorAll('[id]')) {
    const id = attr(el, 'id');
    if (id) ids.set(id, (ids.get(id) ?? 0) + 1);
  }
  const ctx: Ctx = { root, isDocument, ids };
  const findings = RULES.flatMap((rule) => rule(ctx)).sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1,
  );
  return {
    findings,
    summary: {
      errors: findings.filter((f) => f.severity === 'error').length,
      warnings: findings.filter((f) => f.severity === 'warning').length,
      isDocument,
    },
  };
}
