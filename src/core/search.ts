import type { Benannt, Lang } from './types.ts'

/**
 * Namenssuche fuer das Eingabefeld. Gesucht wird gleichzeitig im deutschen und
 * englischen Namen, umlautunempfindlich: "graudwerg" findet den Grauzwerg,
 * "greydwarf" auch.
 */

export function normalisiere(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
}

export interface SuchIndex {
  /** Treffer zur Eingabe: ganzer Name, dann Wortanfaenge, dann der Rest. */
  search(text: string, limit: number): number[]
  /** Exakter Name (beide Sprachen), oder undefined. */
  exact(text: string): number | undefined
}

export function buildSearch(liste: Benannt[]): SuchIndex {
  const eintraege = liste.map((k, i) => ({
    index: i,
    de: normalisiere(k.name.de),
    en: normalisiere(k.name.en),
  }))

  return {
    search(text, limit) {
      const q = normalisiere(text)
      if (q.length === 0) return []
      // Der ganze Name zuerst: "Holz" meint das Holz, nicht den Holzpfeil.
      const genau: number[] = []
      const anfang: number[] = []
      const mitte: number[] = []
      for (const e of eintraege) {
        if (e.de === q || e.en === q) genau.push(e.index)
        else if (e.de.startsWith(q) || e.en.startsWith(q)) anfang.push(e.index)
        else if (e.de.includes(q) || e.en.includes(q)) mitte.push(e.index)
      }
      return [...genau, ...anfang, ...mitte].slice(0, limit)
    },
    exact(text) {
      const q = normalisiere(text)
      return eintraege.find((e) => e.de === q || e.en === q)?.index
    },
  }
}

/** Sortierung fuer Vorschlagslisten: nach Anzeigename der gewaehlten Sprache. */
export function sortiertNachName(liste: Benannt[], lang: Lang): number[] {
  return liste
    .map((_, i) => i)
    .sort((a, b) => liste[a].name[lang].localeCompare(liste[b].name[lang], lang))
}
