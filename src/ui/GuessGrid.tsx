import type { FeldWertung, Wertung } from '../core/compare.ts'
import type { Benenner, Domaene } from '../core/domain.ts'
import type { GameState } from '../core/game.ts'
import type { Benannt, Lang } from '../core/types.ts'
import type { LoadedData } from '../data/load.ts'

/**
 * Das Herzstueck: eine Zeile je Tipp, eine Kachel je Kategorie, der neueste
 * Tipp oben. Auf schmalen Fenstern scrollt das Raster waagerecht in seinem
 * eigenen Rahmen, die Namensspalte bleibt dabei stehen.
 *
 * Mengen-Kacheln (Zutaten, Materialien, Biome) markieren jedes Element fuer
 * sich: Was auch in der Loesung steckt, leuchtet, der Rest bleibt gedaempft.
 */

interface Props {
  dom: Domaene<Benannt>
  data: LoadedData
  state: GameState
  lang: Lang
  name: Benenner
}

/** treffer/teil/daneben in die Waermeskala des Kabinetts uebersetzt. */
function kachelFarbe(w: Wertung): string {
  if (w === 'treffer') return 'border-weit bg-weit/25 text-knochen'
  if (w === 'teil') return 'border-mittel bg-mittel/25 text-knochen'
  return 'border-linie bg-kabinett text-flechte'
}

/** Der Pfeil einer Zahlenkachel zeigt zur Loesung. */
function richtungsPfeil(f: FeldWertung): string {
  if (!f.richtung || f.richtung === 'gleich') return ''
  return f.richtung === 'hoch' ? '↑' : '↓'
}

export function GuessGrid({ dom, data, state, lang, name }: Props) {
  if (state.guesses.length === 0) return null

  // Der neueste Tipp steht oben: Er ist der, mit dem gerade gearbeitet wird.
  const zeilen = [...state.guesses].reverse()

  return (
    <div className="overflow-x-auto border border-linie bg-kabinett/40">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-tinte px-3 py-2 text-left">
              <span className="etikett">{state.guesses.length}×</span>
            </th>
            {dom.kategorien.map((kat) => (
              <th key={kat.key} className="px-1 py-2 text-center">
                <span className="etikett">{kat.label(lang)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {zeilen.map((v, zi) => {
            const e = data.eintraege[v.eintrag]
            const neueste = zi === 0
            return (
              <tr key={v.eintrag} className="border-t border-linie/60">
                <td className="sticky left-0 z-10 max-w-[110px] bg-tinte px-3 py-2 align-middle">
                  <span
                    className={
                      'block font-tafel text-[13px] leading-tight ' +
                      (v.correct ? 'text-zinnober' : 'text-knochen')
                    }
                  >
                    {e.name[lang]}
                  </span>
                </td>
                {dom.kategorien.map((kat, ki) => {
                  const f = v.felder[ki]
                  const texte = kat.anzeige(e, lang, name)
                  const pfeil = richtungsPfeil(f)
                  /*
                   * Bei einer Menge mit Teiltreffer tragen die Elemente die
                   * Markierung — die Kachel selbst bleibt dann neutral, sonst
                   * wuerde die gelbe Flaeche das Wesentliche ueberdecken.
                   */
                  const einzeln = kat.art === 'menge' && f.wertung === 'teil' && f.elemente
                  return (
                    <td key={kat.key} className="p-1 align-middle">
                      <div
                        /*
                         * Nur die neueste Zeile deckt gestaffelt auf. Aeltere
                         * Zeilen stehen einfach da — sie jedes Mal neu tanzen zu
                         * lassen, waere Unruhe ohne Information.
                         */
                        style={neueste ? { animationDelay: ki * 90 + 'ms' } : undefined}
                        className={
                          'flex min-h-[52px] min-w-[74px] max-w-[150px] flex-col items-center justify-center gap-0.5 border px-1.5 py-1 text-center ' +
                          (einzeln ? 'border-mittel bg-kabinett text-flechte' : kachelFarbe(f.wertung)) +
                          (neueste ? ' animate-aufdecken' : '')
                        }
                      >
                        {texte.map((zeile, i) => {
                          const markiert = einzeln ? f.elemente?.[i] === true : false
                          return (
                            <span
                              key={i}
                              className={
                                'text-[11px] leading-tight ' +
                                (markiert
                                  ? 'border-b border-weit text-knochen'
                                  : einzeln
                                    ? 'text-flechte/70'
                                    : '')
                              }
                            >
                              {zeile}
                              {i === 0 && pfeil && <span className="ml-0.5 font-etikett">{pfeil}</span>}
                            </span>
                          )
                        })}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
