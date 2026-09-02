import type { Kreatur } from './types.ts'

/**
 * Der Kern des Spiels: ein Tipp wird Kategorie fuer Kategorie mit der gesuchten
 * Kreatur verglichen, wie man es von Wordle-Ablegern mit Eigenschaften kennt.
 *
 * treffer: die Kategorie stimmt genau. teil: es gibt eine Ueberschneidung
 * (gemeinsames Biom, gemeinsame Schwaeche) oder der Zahlenwert liegt nahe dran.
 * daneben: nichts davon.
 */

export type Wertung = 'treffer' | 'teil' | 'daneben'

export interface ZahlWertung {
  wertung: Wertung
  /** Wo liegt das Ziel relativ zum Tipp? "hoch" heisst: die Loesung hat mehr. */
  richtung: 'hoch' | 'runter' | 'gleich'
}

export interface Vergleich {
  /** Index der geratenen Kreatur im Datenbestand. */
  kreatur: number
  correct: boolean
  biome: Wertung
  faction: Wertung
  typ: Wertung
  health: ZahlWertung
  speed: ZahlWertung
  weaknesses: Wertung
  attacks: Wertung
}

/** Die Kategorien einer Rate-Zeile, in Anzeige-Reihenfolge. */
export const KATEGORIEN = ['biome', 'faction', 'typ', 'health', 'speed', 'weaknesses', 'attacks'] as const
export type Kategorie = (typeof KATEGORIEN)[number]

/**
 * Mengenvergleich fuer Biome, Schwaechen und Angriffsarten.
 *
 * Zwei leere Mengen gelten als Treffer: Wer bei einer Kreatur ohne Schwaeche
 * eine andere ohne Schwaeche raet, hat diese Kategorie getroffen, nicht
 * verfehlt.
 */
export function vergleicheMengen(tipp: string[], ziel: string[]): Wertung {
  if (tipp.length === 0 && ziel.length === 0) return 'treffer'
  const zielMenge = new Set(ziel)
  const gemeinsam = tipp.filter((t) => zielMenge.has(t)).length
  if (gemeinsam === tipp.length && gemeinsam === ziel.length) return 'treffer'
  return gemeinsam > 0 ? 'teil' : 'daneben'
}

/**
 * Zahlenvergleich mit Naehe-Stufe: gleich ist ein Treffer, bis 25 Prozent
 * daneben (gemessen an der Loesung) gilt als nah dran. Die Richtung zeigt
 * immer zur Loesung, auch bei "teil".
 */
export function vergleicheZahl(tipp: number, ziel: number): ZahlWertung {
  if (tipp === ziel) return { wertung: 'treffer', richtung: 'gleich' }
  const richtung = ziel > tipp ? 'hoch' : 'runter'
  const nah = Math.abs(tipp - ziel) <= Math.abs(ziel) * 0.25
  return { wertung: nah ? 'teil' : 'daneben', richtung }
}

export function vergleiche(tippIndex: number, tipp: Kreatur, ziel: Kreatur): Vergleich {
  return {
    kreatur: tippIndex,
    correct: tipp.id === ziel.id,
    biome: vergleicheMengen(tipp.biome, ziel.biome),
    faction: tipp.faction === ziel.faction ? 'treffer' : 'daneben',
    typ: tipp.typ === ziel.typ ? 'treffer' : 'daneben',
    health: vergleicheZahl(tipp.health, ziel.health),
    speed: vergleicheZahl(tipp.speed, ziel.speed),
    weaknesses: vergleicheMengen(tipp.weaknesses, ziel.weaknesses),
    attacks: vergleicheMengen(tipp.attacks, ziel.attacks),
  }
}

/** Wie viele der sieben Kategorien hat dieser Tipp getroffen? */
export function trefferZahl(v: Vergleich): number {
  return KATEGORIEN.filter((k) => wertungVon(v, k) === 'treffer').length
}

/** Die reine Wertung einer Kategorie, egal ob Menge oder Zahl. */
export function wertungVon(v: Vergleich, k: Kategorie): Wertung {
  const wert = v[k]
  return typeof wert === 'object' ? wert.wertung : wert
}
