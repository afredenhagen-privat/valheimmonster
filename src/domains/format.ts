import type { Lang } from '../core/types.ts'

/**
 * Zahlen ohne Nachkommastellen, wo keine sind: 600 statt 600.0, aber 0,5
 * bleibt. Auf Deutsch mit Komma, auf Englisch mit Punkt.
 */
export function zahl(n: number, lang: Lang): string {
  const text = Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10)
  return lang === 'de' ? text.replace('.', ',') : text
}
