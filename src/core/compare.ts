import type { Domaene, Kategorie } from './domain.ts'
import type { Benannt } from './types.ts'

/**
 * Der Kern des Spiels: ein Tipp wird Kategorie fuer Kategorie mit der
 * gesuchten Loesung verglichen, wie man es von Wordle-Ablegern mit
 * Eigenschaften kennt.
 *
 * treffer: die Kategorie stimmt genau. teil: es gibt eine Ueberschneidung
 * (gemeinsames Biom, gemeinsame Zutat) oder der Zahlenwert liegt nahe dran.
 * daneben: nichts davon.
 */

export type Wertung = 'treffer' | 'teil' | 'daneben'

export interface FeldWertung {
  wertung: Wertung
  /** Nur bei Zahlen: wo liegt das Ziel relativ zum Tipp? "hoch" heisst: die Loesung hat mehr. */
  richtung?: 'hoch' | 'runter' | 'gleich'
  /**
   * Nur bei Mengen: je Element des Tipps, ob es auch in der Loesung steckt.
   * Damit laesst sich in der Kachel jede Zutat einzeln markieren — wer beim
   * Schwert "Holz" richtig hat, sieht das am Holz, nicht an der ganzen Kachel.
   */
  elemente?: boolean[]
}

export interface Vergleich {
  /** Index des geratenen Eintrags im Datenbestand. */
  eintrag: number
  correct: boolean
  /** Eine Wertung je Kategorie, in der Reihenfolge der Domaene. */
  felder: FeldWertung[]
}

/**
 * Mengenvergleich fuer Biome, Zutaten, Funktionen.
 *
 * Zwei leere Mengen gelten als Treffer: Wer bei einem Bauteil ohne Funktion
 * ein anderes ohne Funktion raet, hat diese Kategorie getroffen, nicht
 * verfehlt.
 */
export function vergleicheMengen(tipp: string[], ziel: string[]): FeldWertung {
  const zielMenge = new Set(ziel)
  const elemente = tipp.map((t) => zielMenge.has(t))
  if (tipp.length === 0 && ziel.length === 0) return { wertung: 'treffer', elemente }
  const gemeinsam = elemente.filter(Boolean).length
  if (gemeinsam === tipp.length && gemeinsam === ziel.length) return { wertung: 'treffer', elemente }
  return { wertung: gemeinsam > 0 ? 'teil' : 'daneben', elemente }
}

/**
 * Zahlenvergleich mit Naehe-Stufe: gleich ist ein Treffer, bis 25 Prozent
 * daneben (gemessen an der Loesung) gilt als nah dran. Die Richtung zeigt
 * immer zur Loesung, auch bei "teil".
 */
export function vergleicheZahl(tipp: number, ziel: number): FeldWertung {
  if (tipp === ziel) return { wertung: 'treffer', richtung: 'gleich' }
  const richtung = ziel > tipp ? 'hoch' : 'runter'
  const nah = Math.abs(tipp - ziel) <= Math.abs(ziel) * 0.25
  return { wertung: nah ? 'teil' : 'daneben', richtung }
}

export function vergleicheEinzel(tipp: string, ziel: string): FeldWertung {
  return { wertung: tipp === ziel ? 'treffer' : 'daneben' }
}

export function vergleicheKategorie<T extends Benannt>(k: Kategorie<T>, tipp: T, ziel: T): FeldWertung {
  switch (k.art) {
    case 'menge':
      return vergleicheMengen(k.wert(tipp) as string[], k.wert(ziel) as string[])
    case 'zahl':
      return vergleicheZahl(k.wert(tipp) as number, k.wert(ziel) as number)
    case 'einzel':
      return vergleicheEinzel(k.wert(tipp) as string, k.wert(ziel) as string)
  }
}

export function vergleiche<T extends Benannt>(dom: Domaene<T>, tippIndex: number, tipp: T, ziel: T): Vergleich {
  return {
    eintrag: tippIndex,
    correct: tipp.id === ziel.id,
    felder: dom.kategorien.map((k) => vergleicheKategorie(k, tipp, ziel)),
  }
}

/** Wie viele Kategorien hat dieser Tipp getroffen? */
export function trefferZahl(v: Vergleich): number {
  return v.felder.filter((f) => f.wertung === 'treffer').length
}
