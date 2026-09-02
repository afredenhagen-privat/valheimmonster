import { buildSearch, type SuchIndex } from '../core/search.ts'
import type { GameData } from '../core/types.ts'

export interface LoadedData extends GameData {
  search: SuchIndex
}

/** Laedt die eine Datendatei. Sie steckt im Precache, offline geht also auch. */
export async function loadGameData(): Promise<LoadedData> {
  const antwort = await fetch(import.meta.env.BASE_URL + 'data/kreaturen.json')
  if (!antwort.ok) throw new Error('kreaturen.json: ' + antwort.status)
  const daten = (await antwort.json()) as GameData
  return { ...daten, search: buildSearch(daten.kreaturen) }
}
