import { KATEGORIEN, wertungVon, type Wertung } from './compare.ts'
import type { GameState } from './game.ts'
import type { Lang } from './types.ts'

/**
 * Ergebnis als Emoji-Block, wie man ihn von Wordle kennt: eine Zeile je Tipp,
 * ein Feld je Kategorie. Gruen getroffen, gelb teilweise, weiss daneben.
 */

const FELD: Record<Wertung, string> = {
  treffer: '🟩',
  teil: '🟨',
  daneben: '⬜',
}

export interface ShareOptions {
  lang: Lang
  /** Nummer des Tagesraetsels. Fehlt sie, wird sie weggelassen. */
  puzzle?: number
  url?: string
}

export function buildShareText(state: GameState, options: ShareOptions): string {
  const { puzzle, url } = options

  const kopf = puzzle !== undefined ? 'Valheimmonster #' + puzzle : 'Valheimmonster'
  // Ohne Limit steht das Unendlichzeichen im Nenner, "3/Infinity" waere sonst
  // im geteilten Text gestanden.
  const nenner = Number.isFinite(state.maxGuesses) ? String(state.maxGuesses) : '∞'
  const ergebnis = (state.status === 'gewonnen' ? String(state.guesses.length) : 'X') + '/' + nenner

  const zeilen = state.guesses.map((g) => KATEGORIEN.map((k) => FELD[wertungVon(g, k)]).join(''))
  const teile = [kopf + '  ' + ergebnis, ...zeilen]
  if (url) teile.push(url)
  return teile.join('\n')
}

/** Kopiert in die Zwischenablage, mit Rueckfallebene fuer aeltere Browser. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Faellt unten auf die alte Methode zurueck.
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}
