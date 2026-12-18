import type { Domaene } from '../core/domain.ts'
import { buildSearch, type SuchIndex } from '../core/search.ts'
import type { Benannt, DomaenenId, GameData } from '../core/types.ts'

export interface LoadedData extends GameData<Benannt> {
  search: SuchIndex
}

const cache = new Map<DomaenenId, Promise<LoadedData>>()

/**
 * Laedt die Datendatei eines Spielmodus, einmal je Sitzung. Alle drei stecken
 * im Precache, offline geht also auch.
 */
export function loadGameData(dom: Domaene<Benannt>): Promise<LoadedData> {
  let p = cache.get(dom.id)
  if (!p) {
    p = fetch(import.meta.env.BASE_URL + 'data/' + dom.datei).then(async (antwort) => {
      if (!antwort.ok) throw new Error(dom.datei + ': ' + antwort.status)
      const daten = (await antwort.json()) as GameData<Benannt>
      return { ...daten, search: buildSearch(daten.eintraege) }
    })
    // Ein Fehlschlag bleibt nicht im Cache, "Erneut versuchen" laedt neu.
    p.catch(() => cache.delete(dom.id))
    cache.set(dom.id, p)
  }
  return p
}
