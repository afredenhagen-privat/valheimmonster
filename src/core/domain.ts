import type { Benannt, DomaenenId, Lang, NamenIndex } from './types.ts'

/**
 * Eine Domaene beschreibt, was in einem Spielmodus geraten wird und nach
 * welchen Kategorien ein Tipp mit der Loesung verglichen wird. Der Vergleich
 * selbst (compare.ts) kennt nur die drei Arten einzel, menge und zahl — alles
 * Fachliche steckt hier bzw. in src/domains.
 */

export type KategorieArt = 'einzel' | 'menge' | 'zahl'

/** Namensaufloesung fuer Ids in Kacheln: Zutaten, Stationen, Kreaturen. */
export type Benenner = (id: string) => string

export interface Kategorie<T extends Benannt> {
  key: string
  art: KategorieArt
  /** Der Vergleichswert: string bei einzel, string[] bei menge, number bei zahl. */
  wert: (e: T) => string | string[] | number
  /**
   * Anzeigetexte fuer die Kachel. Bei Mengen einer je Element, in derselben
   * Reihenfolge wie wert() — so laesst sich jedes Element einzeln markieren.
   */
  anzeige: (e: T, lang: Lang, name: Benenner) => string[]
  label: (lang: Lang) => string
}

export interface Detail {
  label: string
  text: string
}

export interface Domaene<T extends Benannt = Benannt> {
  id: DomaenenId
  /** Datendatei unter public/data. */
  datei: string
  /** Salz fuer das Tagesraetsel, damit die drei Modi nicht denselben Index ziehen. */
  salz: string
  kategorien: readonly Kategorie<T>[]
  /** Zusatzzeilen fuer die Aufloesung: Rezept, Drops, Verwendung. */
  details: (e: T, lang: Lang, name: Benenner) => Detail[]
}

/** Baut aus dem Namensindex einer Datendatei den Benenner fuer die Kacheln. */
export function benenner(lang: Lang, ...indizes: (NamenIndex | undefined)[]): Benenner {
  return (id) => {
    for (const index of indizes) {
      const n = index?.[id]
      if (n) return n[lang]
    }
    return id
  }
}
