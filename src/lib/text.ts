/** Minúsculas e sem acentos, para busca tolerante ("contraste" == "Contraste", "navegação" == "navegacao"). */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

const STOPWORDS = new Set(['a', 'o', 'e', 'de', 'do', 'da', 'em', 'para', 'com', 'um', 'uma', 'the', 'of', 'and', 'to', 'in', 'for']);

export function tokenize(query: string): string[] {
  return normalize(query)
    .split(/[^a-z0-9.:-]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/** Quantos tokens aparecem no texto (busca por substring normalizada). */
export function scoreText(text: string, tokens: string[]): number {
  const hay = normalize(text);
  return tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
}

/** Converte `string | string[]` (formato dos exemplos de código nos dados) em texto. */
export function codeToString(code: string | string[] | undefined): string | undefined {
  if (code === undefined) return undefined;
  return Array.isArray(code) ? code.join('\n') : code;
}
