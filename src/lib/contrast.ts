/**
 * Cálculo de contraste conforme WCAG 2.x (relative luminance + contrast ratio).
 * https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum#dfn-contrast-ratio
 */

export type Rgb = { r: number; g: number; b: number };

const NAMED: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  gray: '#808080',
  grey: '#808080',
  yellow: '#ffff00',
  orange: '#ffa500',
  purple: '#800080',
};

/** Aceita #rgb, #rrggbb, #rrggbbaa (alfa ignorado), rgb()/rgba() e alguns nomes de cor. */
export function parseColor(input: string): Rgb {
  const value = input.trim().toLowerCase();
  const named = NAMED[value];
  if (named) return parseColor(named);

  const hex = value.match(/^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let h = hex[1]!;
    if (h.length === 3) h = [...h].map((ch) => ch + ch).join('');
    return {
      r: Number.parseInt(h.slice(0, 2), 16),
      g: Number.parseInt(h.slice(2, 4), 16),
      b: Number.parseInt(h.slice(4, 6), 16),
    };
  }

  const rgb = value.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/);
  if (rgb) {
    const [r, g, b] = [rgb[1], rgb[2], rgb[3]].map((n) => Number(n));
    if ([r, g, b].every((n) => n !== undefined && n >= 0 && n <= 255)) return { r: r!, g: g!, b: b! };
  }

  throw new Error(`Cor inválida: "${input}". Use #rrggbb, #rgb ou rgb(r, g, b).`);
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Texto grande pela WCAG: >= 24px (18pt), ou >= 18.66px (14pt) em negrito. */
export function isLargeText(fontSizePx: number, bold: boolean): boolean {
  return fontSizePx >= 24 || (bold && fontSizePx >= 18.66);
}

export type ContrastReport = {
  foreground: string;
  background: string;
  ratio: number;
  largeText: boolean | null;
  results: {
    textAA: { required: number; pass: boolean };
    textAAA: { required: number; pass: boolean };
    largeTextAA: { required: number; pass: boolean };
    largeTextAAA: { required: number; pass: boolean };
    nonTextAA: { required: number; pass: boolean };
  };
  verdict: string;
};

export function checkContrast(
  foreground: string,
  background: string,
  opts: { fontSizePx?: number; bold?: boolean } = {},
): ContrastReport {
  const ratio = contrastRatio(parseColor(foreground), parseColor(background));
  // A WCAG não permite arredondar para cima: 4.499:1 reprova o mínimo de 4.5:1.
  const r = Math.floor(ratio * 100) / 100;
  const large = opts.fontSizePx !== undefined ? isLargeText(opts.fontSizePx, opts.bold ?? false) : null;

  const results = {
    textAA: { required: 4.5, pass: r >= 4.5 },
    textAAA: { required: 7, pass: r >= 7 },
    largeTextAA: { required: 3, pass: r >= 3 },
    largeTextAAA: { required: 4.5, pass: r >= 4.5 },
    nonTextAA: { required: 3, pass: r >= 3 },
  };

  let verdict: string;
  if (large === null) {
    verdict = results.textAA.pass
      ? 'Passa AA para qualquer texto.'
      : results.largeTextAA.pass
        ? 'Passa AA só para texto grande (>= 24px, ou >= 18.66px em negrito) e componentes não textuais.'
        : 'Reprova AA para texto e para componentes não textuais.';
  } else {
    const need = large ? results.largeTextAA : results.textAA;
    verdict = need.pass
      ? `Passa AA para este texto (${large ? 'grande' : 'normal'}).`
      : `Reprova AA para este texto (${large ? 'grande' : 'normal'}): mínimo ${need.required}:1.`;
  }

  return { foreground, background, ratio: Math.round(ratio * 100) / 100, largeText: large, results, verdict };
}
