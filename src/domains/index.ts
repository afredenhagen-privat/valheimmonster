import type { Domaene } from '../core/domain.ts'
import type { Benannt, DomaenenId } from '../core/types.ts'
import { BAUTEILE } from './bauteile.ts'
import { ITEMS } from './items.ts'
import { KREATUREN } from './kreaturen.ts'

/**
 * Die drei Spielmodi. Der Rest der App arbeitet nur noch mit Domaene<Benannt>:
 * Kategorien, Vergleich und Anzeige kommen aus der Definition, nicht aus dem
 * Typ des Eintrags.
 */
export const DOMAENEN: Record<DomaenenId, Domaene<Benannt>> = {
  kreaturen: KREATUREN as unknown as Domaene<Benannt>,
  items: ITEMS as unknown as Domaene<Benannt>,
  bauteile: BAUTEILE as unknown as Domaene<Benannt>,
}
