/**
 * Text helpers. Everything here is pure and has no device or network access.
 */

/** Lower-case, unify quotes and spaces, and fold look-alike Unicode forms (NFKC). */
export function normalize(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    .toLowerCase();
}

/**
 * Returns a short piece of the original text around a match, so the person
 * can see which words caused a warning.
 */
export function snippet(text: string, index: number, length: number, pad = 24): string {
  let start = Math.max(0, index - pad);
  let end = Math.min(text.length, index + length + pad);
  // Widen to whole words so the quote never starts or ends mid-word.
  while (start > 0 && /\S/.test(text[start - 1]) && index - start < pad + 15) start--;
  while (end < text.length && /\S/.test(text[end]) && end - (index + length) < pad + 15) end++;
  let out = text.slice(start, end).replace(/\s+/g, ' ').trim();
  if (start > 0) out = '…' + out;
  if (end < text.length) out = out + '…';
  return out;
}

const LATIN = /[a-z]/i;
const CYRILLIC = /[\u0400-\u04FF]/;
const GREEK = /[\u0370-\u03FF]/;

/**
 * Finds words that mix Latin letters with Cyrillic or Greek ones, like "Pаypal"
 * written with a Cyrillic "а". Real words almost never do this; scammers do it
 * to slip past filters and to fake a brand name.
 */
export function mixedScriptWords(text: string): string[] {
  const words = text.split(/[\s.,;:!?()\[\]{}"'<>/\\|]+/);
  const found: string[] = [];
  for (const w of words) {
    if (w.length < 3) continue;
    if (LATIN.test(w) && (CYRILLIC.test(w) || GREEK.test(w))) found.push(w);
  }
  return found;
}
