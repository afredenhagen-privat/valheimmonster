import { vergleiche, type Vergleich } from './compare.ts'
import type { Domaene } from './domain.ts'
import type { Benannt, DomaenenId, GameData } from './types.ts'

/**
 * Rundenzustand. Bewusst als reine Daten plus Funktionen, damit der Kern ohne
 * React testbar bleibt — wie im Rest der Spielereihe.
 */

/** Auswahl fuer die Versuchszahl. Infinity heisst ohne Limit. */
export const GUESS_OPTIONS = [6, 10, Infinity] as const
export const MAX_GUESSES = Infinity

export interface GameState {
  /** Modus, zu dem die Runde gehoert — die Indizes gelten nur in seinem Datenbestand. */
  domaene: DomaenenId
  /** Index des gesuchten Eintrags. */
  target: number
  guesses: Vergleich[]
  maxGuesses: number
  status: 'laeuft' | 'gewonnen' | 'verloren'
}

export function createGame(domaene: DomaenenId, target: number, maxGuesses: number = MAX_GUESSES): GameState {
  return { domaene, target, guesses: [], maxGuesses, status: 'laeuft' }
}

export function alreadyGuessed(state: GameState, eintrag: number): boolean {
  return state.guesses.some((g) => g.eintrag === eintrag)
}

export function applyGuess<T extends Benannt>(
  state: GameState,
  dom: Domaene<T>,
  data: GameData<T>,
  eintrag: number,
): GameState {
  if (state.status !== 'laeuft' || alreadyGuessed(state, eintrag)) return state

  const v = vergleiche(dom, eintrag, data.eintraege[eintrag], data.eintraege[state.target])
  const guesses = [...state.guesses, v]
  const status = v.correct
    ? 'gewonnen'
    : guesses.length >= state.maxGuesses
      ? 'verloren'
      : 'laeuft'
  return { ...state, guesses, status }
}
