import { useState } from 'react'
import type { Benenner, Domaene } from '../core/domain.ts'
import type { GameState } from '../core/game.ts'
import { buildShareText, copyToClipboard } from '../core/share.ts'
import type { Benannt, Lang } from '../core/types.ts'
import type { LoadedData } from '../data/load.ts'
import { ladeStatistik } from '../data/storage.ts'
import { domaenenName, t } from '../i18n/strings.ts'

/**
 * Die Aufloesung nach der Runde: der gesuchte Eintrag mit seinen Werten, das
 * Teilen-Feld und die Bilanz. Bewusst als Karteikarte im Kabinett-Stil.
 */

interface Props {
  dom: Domaene<Benannt>
  data: LoadedData
  state: GameState
  lang: Lang
  name: Benenner
  /** Nummer des Tagesraetsels; fehlt sie, war es eine Endlos-Runde. */
  puzzle?: number
  onNewRound: () => void
}

export function ResultCard({ dom, data, state, lang, name, puzzle, onNewRound }: Props) {
  const [kopiert, setKopiert] = useState(false)
  const ziel = data.eintraege[state.target]
  const gewonnen = state.status === 'gewonnen'
  const stat = ladeStatistik(dom.id)

  async function teilen(): Promise<void> {
    const text = buildShareText(state, {
      lang,
      // Der Kreaturen-Modus teilt wie bisher ohne Zusatz.
      modus: dom.id === 'kreaturen' ? undefined : domaenenName(lang, dom.id),
      puzzle,
      url: teilURL(),
    })
    if (await copyToClipboard(text)) {
      setKopiert(true)
      setTimeout(() => setKopiert(false), 2200)
    }
  }

  const werte = dom.kategorien.map((k) => [k.label(lang), k.anzeige(ziel, lang, name).join(', ')] as const)
  const details = dom.details(ziel, lang, name)

  return (
    <div className="animate-aufblenden border border-linie bg-kabinett/60 p-4">
      <p className="etikett">{gewonnen ? t(lang, 'gewonnen') : t(lang, 'verloren')}</p>
      <p className="mt-1 font-tafel text-[13px] italic text-flechte">
        {t(lang, 'loesungWar')}
        {gewonnen &&
          ' — ' +
            (state.guesses.length === 1
              ? t(lang, 'inEinemVersuch')
              : t(lang, 'inVersuchen', { n: state.guesses.length }))}
      </p>
      <h2 className={'mt-1 font-tafel text-[26px] leading-tight ' + (gewonnen ? 'text-zinnober' : 'text-knochen')}>
        {ziel.name[lang]}
      </h2>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-linie pt-3">
        {werte.map(([feld, wert]) => (
          <div key={feld}>
            <dt className="etikett">{feld}</dt>
            <dd className="text-[13px] text-knochen">{wert}</dd>
          </div>
        ))}
        {details.map((d, i) => (
          <div key={i} className="col-span-2">
            <dt className="etikett">{d.label}</dt>
            <dd className="text-[13px] text-knochen">{d.text}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={teilen}
          className="border border-nah bg-nah/15 px-4 py-2 font-etikett text-[11px] uppercase tracking-etikett text-nah transition hover:bg-nah hover:text-tinte"
        >
          {kopiert ? t(lang, 'kopiert') : t(lang, 'teilen')}
        </button>
        <button
          type="button"
          onClick={onNewRound}
          className="border border-linie px-4 py-2 font-etikett text-[11px] uppercase tracking-etikett text-flechte transition hover:border-flechte hover:text-knochen"
        >
          {t(lang, 'neueRunde')}
        </button>
      </div>

      {stat.gespielt > 0 && (
        <div className="mt-4 border-t border-linie pt-3">
          <p className="etikett">
            {t(lang, 'statistik')} · {domaenenName(lang, dom.id)}
          </p>
          <p className="mt-1 text-[12px] text-flechte">
            {stat.gespielt} {t(lang, 'statGespielt')} · {stat.gewonnen} {t(lang, 'statGewonnen')} ·{' '}
            {t(lang, 'statSerie')} {stat.serie} · {t(lang, 'statBesteSerie')} {stat.besteSerie}
          </p>
        </div>
      )}
    </div>
  )
}

/** Die eigene Adresse, ohne Pfadanhang — im Dev-Betrieb schlicht der Origin. */
function teilURL(): string {
  return location.origin + import.meta.env.BASE_URL
}
