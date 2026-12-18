import { useCallback, useEffect, useMemo, useState } from 'react'
import { dailyIndex, dayKey, puzzleNumber } from './core/daily.ts'
import { benenner, type Domaene } from './core/domain.ts'
import { applyGuess, createGame, GUESS_OPTIONS, type GameState } from './core/game.ts'
import { aktualisiereRunde, merkeRunde, passendeRunde, type Modus, type Runden } from './core/runden.ts'
import { DOMAENEN_IDS, type Benannt, type DomaenenId, type Lang } from './core/types.ts'
import { loadGameData, type LoadedData } from './data/load.ts'
import {
  buchePartie,
  ladeEinstellungen,
  ladeTagesErgebnis,
  speichereEinstellungen,
  speichereTagesErgebnis,
  type Thema,
} from './data/storage.ts'
import { DOMAENEN } from './domains/index.ts'
import { domaenenName, t, type Key } from './i18n/strings.ts'
import { GuessGrid } from './ui/GuessGrid.tsx'
import { GuessInput } from './ui/GuessInput.tsx'
import { Konfetti } from './ui/Konfetti.tsx'
import { HubLink } from './ui/HubLink.tsx'
import { ResultCard } from './ui/ResultCard.tsx'

const UNTERTITEL: Record<DomaenenId, Key> = {
  kreaturen: 'untertitelKreaturen',
  items: 'untertitelItems',
  bauteile: 'untertitelBauteile',
}
const EINGABE: Record<DomaenenId, Key> = {
  kreaturen: 'eingabeKreaturen',
  items: 'eingabeItems',
  bauteile: 'eingabeBauteile',
}

export function App() {
  const anfang = useMemo(ladeEinstellungen, [])
  const [lang, setLang] = useState<Lang>(anfang.lang)
  const [thema, setThema] = useState<Thema>(anfang.thema)
  const [maxGuesses, setMaxGuesses] = useState<number>(anfang.maxGuesses)
  const [domaeneId, setDomaeneId] = useState<DomaenenId>(anfang.domaene)
  const [modus, setModus] = useState<Modus>('tag')

  const dom: Domaene<Benannt> = DOMAENEN[domaeneId]
  /*
   * Die geladenen Daten tragen die Id ihres Modus mit sich. So ist eindeutig,
   * ob sie zum gerade gewaehlten Modus gehoeren oder noch zum vorherigen.
   */
  const [geladen, setGeladen] = useState<{ id: DomaenenId; data: LoadedData } | null>(null)
  const [fehler, setFehler] = useState(false)
  /*
   * Jeder Spielmodus behaelt seine eigene Runde (core/runden.ts): Wer kurz
   * zu den Bauteilen wechselt, findet beim Zurueckkommen seine Item-Tipps
   * wieder. Die Runde traegt die Id ihres Modus, so haelt das Raster nie
   * Tipps aus dem einen Modus gegen die Daten des anderen.
   */
  const [runden, setRunden] = useState<Runden>({})
  const state = passendeRunde(runden, dom.id, modus, maxGuesses, dayKey())
  /*
   * Zählt die Runden. Er dient als key des Konfettis: So läuft der Wurf je
   * Runde genau einmal, auch wenn zweimal dasselbe gesucht war.
   */
  const [rundenZaehler, setRundenZaehler] = useState(0)

  /*
   * Beim Moduswechsel kommt die passende Datendatei. Die alte Runde bleibt
   * stehen, bis die neue Datei da ist — sonst flackert die Seite leer.
   */
  useEffect(() => {
    let aktuell = true
    setFehler(false)
    loadGameData(dom).then(
      (d) => {
        if (aktuell) setGeladen({ id: dom.id, data: d })
      },
      () => {
        if (aktuell) setFehler(true)
      },
    )
    return () => {
      aktuell = false
    }
  }, [dom])

  useEffect(() => {
    speichereEinstellungen({ lang, thema, maxGuesses, domaene: domaeneId })
  }, [lang, thema, maxGuesses, domaeneId])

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

  const starte = useCallback((d: Domaene<Benannt>, daten: LoadedData, m: Modus, versuche: number) => {
    const index =
      m === 'tag'
        ? dailyIndex(dayKey(), daten.eintraege.length, d.salz)
        : Math.floor(Math.random() * daten.eintraege.length)
    setRunden((r) => merkeRunde(r, m, createGame(d.id, index, versuche), dayKey()))
    setRundenZaehler((n) => n + 1)
  }, [])

  /*
   * Eine andere Versuchszahl mitten in der Runde waere mehrdeutig: Wer schon
   * acht Mal geraten hat und auf sechs stellt, haette rueckwirkend verloren.
   * Es beginnt deshalb eine neue Runde, wie in der ganzen Reihe. Dasselbe
   * gilt fuer Tagesraetsel/Endlos. Der Wechsel zwischen Kreaturen, Items und
   * Bauteilen dagegen holt die gemerkte Runde des Modus zurueck.
   */
  const data = geladen?.id === dom.id ? geladen.data : null
  const hatRunde = state !== null
  useEffect(() => {
    if (data && !hatRunde) starte(dom, data, modus, maxGuesses)
  }, [dom, data, modus, maxGuesses, starte, hatRunde])

  /*
   * Ein Tipp. Endet damit das Tagesraetsel, wird das Ergebnis genau hier
   * festgehalten und gebucht — nicht in einem Effekt, der beim Zurueckwechseln
   * zu einer fertigen Runde ein zweites Mal liefe.
   */
  const rate = (vorher: GameState, eintrag: number) => {
    if (!data) return
    const nachher = applyGuess(vorher, dom, data, eintrag)
    setRunden((r) => aktualisiereRunde(r, nachher))
    if (modus !== 'tag' || vorher.status !== 'laeuft' || nachher.status === 'laeuft') return
    speichereTagesErgebnis(dom.id, {
      tag: dayKey(),
      gewonnen: nachher.status === 'gewonnen',
      versuche: nachher.guesses.length,
    })
    buchePartie(dom.id, nachher.status === 'gewonnen', nachher.guesses.length)
  }

  const name = useMemo(() => benenner(lang, data?.namen), [lang, data])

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

  // Daten oder Runde fehlen noch, oder die Daten gehoeren noch zum alten Modus.
  if (!data || !state) {
    return (
      <Zentriert>
        <p className="animate-pulse font-tafel italic text-flechte">{t(lang, 'laedt')}</p>
      </Zentriert>
    )
  }

  const fertig = state.status !== 'laeuft'
  const schonGespielt = modus === 'tag' ? ladeTagesErgebnis(dom.id, dayKey()) : null
  const ohneLimit = !Number.isFinite(state.maxGuesses)

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-5 p-4 lg:p-8">
      {state.status === 'gewonnen' && <Konfetti key={rundenZaehler} />}

      <header className="border-b border-linie pb-4">
        <HubLink className="etikett mb-2 inline-block py-1 transition hover:text-knochen" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-tafel text-[28px] leading-none tracking-tight text-knochen">
              {t(lang, 'titel')}
            </h1>
            <p className="mt-1.5 max-w-[34ch] font-tafel text-[13px] italic leading-snug text-flechte">
              {t(lang, UNTERTITEL[dom.id])}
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

        {/* Die drei Spielmodi: was geraten wird. */}
        <div className="mt-4">
          <Segmente
            werte={DOMAENEN_IDS}
            aktiv={domaeneId}
            beschriften={(id) => domaenenName(lang, id)}
            waehlen={setDomaeneId}
          />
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
            platzhalter={EINGABE[dom.id]}
            onGuess={(eintrag) => rate(state, eintrag)}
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
          dom={dom}
          data={data}
          state={state}
          lang={lang}
          name={name}
          puzzle={modus === 'tag' ? puzzleNumber(dayKey()) : undefined}
          onNewRound={() => {
            setModus('endlos')
            starte(dom, data, 'endlos', maxGuesses)
          }}
        />
      )}

      <GuessGrid dom={dom} data={data} state={state} lang={lang} name={name} />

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
