import { useCallback, useEffect, useMemo, useState } from 'react'
import { dailyIndex, dayKey, puzzleNumber } from './core/daily.ts'
import { applyGuess, createGame, GUESS_OPTIONS, type GameState } from './core/game.ts'
import type { Lang } from './core/types.ts'
import { loadGameData, type LoadedData } from './data/load.ts'
import {
  buchePartie,
  ladeEinstellungen,
  ladeTagesErgebnis,
  speichereEinstellungen,
  speichereTagesErgebnis,
  type Thema,
} from './data/storage.ts'
import { t } from './i18n/strings.ts'
import { GuessGrid } from './ui/GuessGrid.tsx'
import { GuessInput } from './ui/GuessInput.tsx'
import { Konfetti } from './ui/Konfetti.tsx'
import { HubLink } from './ui/HubLink.tsx'
import { ResultCard } from './ui/ResultCard.tsx'

type Modus = 'tag' | 'endlos'

export function App() {
  const [data, setData] = useState<LoadedData | null>(null)
  const [fehler, setFehler] = useState(false)

  const anfang = useMemo(ladeEinstellungen, [])
  const [lang, setLang] = useState<Lang>(anfang.lang)
  const [thema, setThema] = useState<Thema>(anfang.thema)
  const [maxGuesses, setMaxGuesses] = useState<number>(anfang.maxGuesses)
  const [modus, setModus] = useState<Modus>('tag')
  const [state, setState] = useState<GameState | null>(null)
  /*
   * Zählt die Runden. Er dient als key des Konfettis: So läuft der Wurf je
   * Runde genau einmal, auch wenn zweimal dieselbe Kreatur gesucht war.
   */
  const [runde, setRunde] = useState(0)

  useEffect(() => {
    loadGameData().then(setData, () => setFehler(true))
  }, [])

  useEffect(() => {
    speichereEinstellungen({ lang, thema, maxGuesses })
  }, [lang, thema, maxGuesses])

  /*
   * Die Farbwahl haengt am Wurzelelement, damit sie ohne Ausnahme fuer alles
   * gilt. Ohne gesetztes data-theme entscheidet die Systemeinstellung, das
   * regelt index.css.
   */
  useEffect(() => {
    const wurzel = document.documentElement
    if (thema === 'system') wurzel.removeAttribute('data-theme')
    else wurzel.setAttribute('data-theme', thema)

    // Die Adressleiste auf dem Handy soll mitziehen.
    const marke = document.querySelector('meta[name="theme-color"]')
    if (marke) {
      const grund = getComputedStyle(document.body).backgroundColor
      marke.setAttribute('content', grund)
    }
  }, [thema])

  const starte = useCallback((d: LoadedData, m: Modus, versuche: number) => {
    const index =
      m === 'tag'
        ? dailyIndex(dayKey(), d.kreaturen.length)
        : Math.floor(Math.random() * d.kreaturen.length)
    setState(createGame(index, versuche))
    setRunde((n) => n + 1)
  }, [])

  /*
   * Eine andere Versuchszahl mitten in der Runde waere mehrdeutig: Wer schon
   * acht Mal geraten hat und auf sechs stellt, haette rueckwirkend verloren.
   * Es beginnt deshalb eine neue Runde, wie in der ganzen Reihe.
   */
  useEffect(() => {
    if (data) starte(data, modus, maxGuesses)
  }, [data, modus, maxGuesses, starte])

  // Tagesergebnis festhalten, damit es nach dem Neuladen erhalten bleibt.
  useEffect(() => {
    if (!state || modus !== 'tag' || state.status === 'laeuft') return
    speichereTagesErgebnis({
      tag: dayKey(),
      gewonnen: state.status === 'gewonnen',
      versuche: state.guesses.length,
    })
    buchePartie(state.status === 'gewonnen', state.guesses.length)
  }, [state, modus])

  if (fehler) {
    return (
      <Zentriert>
        <p className="font-tafel text-knochen">{t(lang, 'ladefehler')}</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mt-5 border border-nah bg-nah/15 px-4 py-2 font-etikett text-[11px] uppercase tracking-etikett text-nah transition hover:bg-nah hover:text-tinte"
        >
          {t(lang, 'erneutVersuchen')}
        </button>
      </Zentriert>
    )
  }

  if (!data || !state) {
    return (
      <Zentriert>
        <p className="animate-pulse font-tafel italic text-flechte">{t(lang, 'laedt')}</p>
      </Zentriert>
    )
  }

  const fertig = state.status !== 'laeuft'
  const schonGespielt = modus === 'tag' ? ladeTagesErgebnis(dayKey()) : null
  const ohneLimit = !Number.isFinite(state.maxGuesses)

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 p-4 lg:p-8">
      {state.status === 'gewonnen' && <Konfetti key={runde} />}

      <header className="border-b border-linie pb-4">
        <HubLink className="etikett mb-2 inline-block py-1 transition hover:text-knochen" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-tafel text-[28px] leading-none tracking-tight text-knochen">
              {t(lang, 'titel')}
            </h1>
            <p className="mt-1.5 max-w-[30ch] font-tafel text-[13px] italic leading-snug text-flechte">
              {t(lang, 'untertitel')}
            </p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={() => setThema(naechstesThema(thema))}
              title={t(lang, 'themaWechseln')}
              className="etikett border border-linie px-2 py-1 transition hover:border-flechte hover:text-knochen"
            >
              {t(lang, thema === 'hell' ? 'themaHell' : thema === 'dunkel' ? 'themaDunkel' : 'themaSystem')}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'de' ? 'en' : 'de')}
              className="etikett border border-linie px-2 py-1 transition hover:border-flechte hover:text-knochen"
            >
              {t(lang, 'sprache')}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
        <div>
          <Segmente
            werte={['tag', 'endlos'] as const}
            aktiv={modus}
            beschriften={(m) => t(lang, m === 'tag' ? 'modusTag' : 'modusEndlos')}
            waehlen={setModus}
          />
          <p className="mt-2 text-[12px] leading-snug text-flechte">
            {t(lang, modus === 'tag' ? 'modusTagBeschreibung' : 'modusEndlosBeschreibung')}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-3">
            <span className="etikett">{t(lang, 'versucheFeld')}</span>
            <Segmente
              werte={GUESS_OPTIONS}
              aktiv={maxGuesses}
              beschriften={(n) => (Number.isFinite(n) ? String(n) : t(lang, 'ohneLimit'))}
              waehlen={setMaxGuesses}
              schmal
            />
          </div>
          <p className="mt-2 text-[12px] leading-snug text-flechte">{t(lang, 'versucheHinweis')}</p>
        </div>
      </div>

      {schonGespielt && !fertig && (
        <p className="border-l-2 border-l-linie bg-kabinett/60 px-4 py-2.5 text-[13px] text-flechte">
          {t(lang, 'schonGespielt')}
        </p>
      )}

      {!fertig && (
        <div className="space-y-2">
          <GuessInput
            data={data}
            state={state}
            lang={lang}
            onGuess={(kreatur) => setState(applyGuess(state, data, kreatur))}
          />
          <div className="flex items-center justify-between gap-3">
            <span className="etikett">
              {ohneLimit
                ? t(lang, 'versucheOffen', { n: state.guesses.length + 1 })
                : t(lang, 'versuche', { n: state.guesses.length + 1, max: state.maxGuesses })}
            </span>
            <span className="text-right text-[11px] leading-snug text-flechte">{t(lang, 'legende')}</span>
          </div>
        </div>
      )}

      {fertig && (
        <ResultCard
          data={data}
          state={state}
          lang={lang}
          puzzle={modus === 'tag' ? puzzleNumber(dayKey()) : undefined}
          onNewRound={() => starte(data, 'endlos', maxGuesses)}
        />
      )}

      <GuessGrid data={data} state={state} lang={lang} />

      <footer className="mt-auto border-t border-linie pt-4 font-etikett text-[10px] leading-relaxed text-flechte/60">
        <p>{t(lang, 'datenstand', { datum: data.meta.builtAt })}</p>
      </footer>
    </div>
  )
}

/** Schmale Segmentleiste im Etikettensatz, wie in der ganzen Reihe. */
function Segmente<T extends string | number>({
  werte,
  aktiv,
  beschriften,
  waehlen,
  schmal,
}: {
  werte: readonly T[]
  aktiv: T
  beschriften: (wert: T) => string
  waehlen: (wert: T) => void
  schmal?: boolean
}) {
  return (
    <div className="flex border border-linie">
      {werte.map((w, i) => (
        <button
          key={String(w)}
          type="button"
          onClick={() => waehlen(w)}
          aria-pressed={w === aktiv}
          className={
            'font-etikett uppercase tracking-etikett transition ' +
            (schmal ? 'px-2.5 py-1 text-[10px]' : 'flex-1 px-3 py-2 text-[11px]') +
            (i > 0 ? ' border-l border-l-linie' : '') +
            (w === aktiv ? ' bg-nah/15 text-nah' : ' text-flechte hover:bg-fach hover:text-knochen')
          }
        >
          {beschriften(w)}
        </button>
      ))}
    </div>
  )
}

/** System, hell, dunkel und wieder von vorn. */
function naechstesThema(jetzt: Thema): Thema {
  return jetzt === 'system' ? 'hell' : jetzt === 'hell' ? 'dunkel' : 'system'
}

function Zentriert({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">{children}</div>
  )
}
