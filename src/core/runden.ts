import type { GameState } from './game.ts'
import type { DomaenenId } from './types.ts'

/**
 * Jeder Spielmodus behaelt seine Runde. Wer vom Items-Raetsel kurz zu den
 * Bauteilen wechselt, findet beim Zurueckkommen seine Tipps wieder.
 *
 * Eine gemerkte Runde passt nur, wenn Tagesraetsel/Endlos und Versuchszahl
 * gleich sind und ein Tagesraetsel noch vom selben Tag stammt. Sonst beginnt
 * eine neue Runde, wie bisher bei jeder geaenderten Einstellung.
 */

export type Modus = 'tag' | 'endlos'

interface Runde {
  modus: Modus
  /** Tag, an dem die Runde begann. Zaehlt nur beim Tagesraetsel. */
  tag: string
  state: GameState
}

export type Runden = Partial<Record<DomaenenId, Runde>>

export function merkeRunde(runden: Runden, modus: Modus, state: GameState, tag: string): Runden {
  return { ...runden, [state.domaene]: { modus, tag, state } }
}

/** Neuer Stand einer gemerkten Runde, Modus und Starttag bleiben. */
export function aktualisiereRunde(runden: Runden, state: GameState): Runden {
  const r = runden[state.domaene]
  if (!r) return runden
  return { ...runden, [state.domaene]: { ...r, state } }
}

export function passendeRunde(
  runden: Runden,
  domaene: DomaenenId,
  modus: Modus,
  maxGuesses: number,
  heute: string,
): GameState | null {
  const r = runden[domaene]
  if (!r || r.modus !== modus || r.state.maxGuesses !== maxGuesses) return null
  if (modus === 'tag' && r.tag !== heute) return null
  return r.state
}
