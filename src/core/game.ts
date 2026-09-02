import { vergleiche, type Vergleich } from './compare.ts'
import type { GameData } from './types.ts'

/**
 * Rundenzustand. Bewusst als reine Daten plus Funktionen, damit der Kern ohne
 * React testbar bleibt — wie im Rest der Spielereihe.
 */

/** Auswahl fuer die Versuchszahl. Infinity heisst ohne Limit. */
export const GUESS_OPTIONS = [6, 10, Infinity] as const
export const MAX_GUESSES = Infinity

export interface GameState {
  /** Index der gesuchten Kreatur. */
  target: number
  guesses: Vergleich[]
  maxGuesses: number
  status: 'laeuft' | 'gewonnen' | 'verloren'
}

export function createGame(target: number, maxGuesses: number = MAX_GUESSES): GameState {
  return { target, guesses: [], maxGuesses, status: 'laeuft' }
}

export function alreadyGuessed(state: GameState, kreatur: number): boolean {
  return state.guesses.some((g) => g.kreatur === kreatur)
}

export function applyGuess(state: GameState, data: GameData, kreatur: number): GameState {
  if (state.status !== 'laeuft' || alreadyGuessed(state, kreatur)) return state

  const v = vergleiche(kreatur, data.kreaturen[kreatur], data.kreaturen[state.target])
  const guesses = [...state.guesses, v]
  const status = v.correct
    ? 'gewonnen'
    : guesses.length >= state.maxGuesses
      ? 'verloren'
      : 'laeuft'
  return { ...state, guesses, status }
}
