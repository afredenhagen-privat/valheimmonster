import { KATEGORIEN, wertungVon, type Kategorie, type Vergleich, type Wertung } from '../core/compare.ts'
import type { GameState } from '../core/game.ts'
import type { Kreatur, Lang } from '../core/types.ts'
import type { LoadedData } from '../data/load.ts'
import { angriffName, biomName, faktionName, schadenName, t, typName } from '../i18n/strings.ts'

/**
 * Das Herzstueck: eine Zeile je Tipp, eine Kachel je Kategorie, der neueste
 * Tipp oben. Auf schmalen Fenstern scrollt das Raster waagerecht in seinem
 * eigenen Rahmen, die Namensspalte bleibt dabei stehen.
 */

interface Props {
  data: LoadedData
  state: GameState
  lang: Lang
}

const KATEGORIE_LABEL: Record<Kategorie, 'katBiom' | 'katFraktion' | 'katTyp' | 'katHealth' | 'katTempo' | 'katSchwaeche' | 'katAngriff'> = {
  biome: 'katBiom',
  faction: 'katFraktion',
  typ: 'katTyp',
  health: 'katHealth',
  speed: 'katTempo',
  weaknesses: 'katSchwaeche',
  attacks: 'katAngriff',
}

/** treffer/teil/daneben in die Waermeskala des Kabinetts uebersetzt. */
function kachelFarbe(w: Wertung): string {
  if (w === 'treffer') return 'border-weit bg-weit/25 text-knochen'
  if (w === 'teil') return 'border-mittel bg-mittel/25 text-knochen'
  return 'border-linie bg-kabinett text-flechte'
}

/** Zahlen ohne Nachkommastellen, wo keine sind: 600 statt 600.0, aber 0.5 bleibt. */
function zahl(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10)
}

function kachelInhalt(k: Kreatur, kat: Kategorie, lang: Lang): string[] {
  switch (kat) {
    case 'biome':
      return k.biome.map((b) => biomName(lang, b))
    case 'faction':
      return [faktionName(lang, k.faction)]
    case 'typ':
      return [typName(lang, k.typ)]
    case 'health':
      return [zahl(k.health)]
    case 'speed':
      return [zahl(k.speed)]
    case 'weaknesses':
      return k.weaknesses.length > 0 ? k.weaknesses.map((w) => schadenName(lang, w)) : [t(lang, 'keine')]
    case 'attacks':
      return k.attacks.length > 0 ? k.attacks.map((a) => angriffName(lang, a)) : [t(lang, 'keine')]
  }
}

/** Der Pfeil einer Zahlenkachel zeigt zur Loesung. */
function richtungsPfeil(v: Vergleich, kat: Kategorie): string {
  const wert = v[kat]
  if (typeof wert !== 'object' || wert.richtung === 'gleich') return ''
  return wert.richtung === 'hoch' ? '↑' : '↓'
}

export function GuessGrid({ data, state, lang }: Props) {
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
            {KATEGORIEN.map((kat) => (
              <th key={kat} className="px-1 py-2 text-center">
                <span className="etikett">{t(lang, KATEGORIE_LABEL[kat])}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {zeilen.map((v, zi) => {
            const k = data.kreaturen[v.kreatur]
            const neueste = zi === 0
            return (
              <tr key={v.kreatur} className="border-t border-linie/60">
                <td className="sticky left-0 z-10 max-w-[110px] bg-tinte px-3 py-2 align-middle">
                  <span
                    className={
                      'block font-tafel text-[13px] leading-tight ' +
                      (v.correct ? 'text-zinnober' : 'text-knochen')
                    }
                  >
                    {k.name[lang]}
                  </span>
                </td>
                {KATEGORIEN.map((kat, ki) => (
                  <td key={kat} className="p-1 align-middle">
                    <div
                      /*
                       * Nur die neueste Zeile deckt gestaffelt auf. Aeltere
                       * Zeilen stehen einfach da — sie jedes Mal neu tanzen zu
                       * lassen, waere Unruhe ohne Information.
                       */
                      style={neueste ? { animationDelay: ki * 90 + 'ms' } : undefined}
                      className={
                        'flex min-h-[52px] min-w-[74px] flex-col items-center justify-center gap-0.5 border px-1.5 py-1 text-center ' +
                        kachelFarbe(wertungVon(v, kat)) +
                        (neueste ? ' animate-aufdecken' : '')
                      }
                    >
                      {kachelInhalt(k, kat, lang).map((zeile, i) => (
                        <span key={i} className="text-[11px] leading-tight">
                          {zeile}
                          {i === 0 && richtungsPfeil(v, kat) && (
                            <span className="ml-0.5 font-etikett">{richtungsPfeil(v, kat)}</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
