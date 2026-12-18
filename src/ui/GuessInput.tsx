import { useEffect, useMemo, useRef, useState } from 'react'
import { alreadyGuessed, type GameState } from '../core/game.ts'
import { sortiertNachName } from '../core/search.ts'
import type { Lang } from '../core/types.ts'
import type { LoadedData } from '../data/load.ts'
import { t, type Key } from '../i18n/strings.ts'

/**
 * Eingabefeld mit Autovervollständigung.
 *
 * Gesucht wird gleichzeitig im deutschen und englischen Namen, der Index ist
 * umlautunempfindlich. Bei leerer Eingabe stehen alle noch offenen Eintraege
 * in der Liste — Stöbern ist ein legitimer Spielzug.
 */

interface Props {
  data: LoadedData
  state: GameState
  lang: Lang
  /** Platzhalter des Feldes, je Spielmodus anders. */
  platzhalter: Key
  disabled?: boolean
  onGuess: (eintrag: number) => void
}

export function GuessInput({ data, state, lang, platzhalter, disabled, onGuess }: Props) {
  const [text, setText] = useState('')
  const [aktiv, setAktiv] = useState(0)
  const [meldung, setMeldung] = useState<string | null>(null)
  const [fokus, setFokus] = useState(false)
  // Wohin die Vorschlagsliste aufklappt und wie hoch sie werden darf.
  const [klappe, setKlappe] = useState({ nachOben: false, maxHoehe: 288 })
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const schliessTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const alphabetisch = useMemo(() => sortiertNachName(data.eintraege, lang), [data, lang])

  /*
   * Bereits geratene Eintraege stehen nicht mehr in der Liste: anklicken laesst
   * sich ohnehin keine von ihnen, und im Raster darunter stehen sie schon.
   */
  const vorschlaege = useMemo(() => {
    const offen = (k: number) => !alreadyGuessed(state, k)
    if (text.trim().length === 0) return alphabetisch.filter(offen)
    const reserve = 12 + state.guesses.length
    return data.search.search(text, reserve).filter(offen).slice(0, 12)
  }, [data, text, alphabetisch, state])

  useEffect(() => setAktiv(0), [text])

  /*
   * Sobald schon Tipps im Raster stehen, klappt die Liste nach oben auf: Nach
   * unten wuerde sie genau die Zeilen ueberdecken, mit denen gerade gearbeitet
   * wird. Sie faellt nur auf "nach unten" zurueck, wenn ueber dem Feld kaum
   * Platz ist (Feld am oberen Rand), und wird auf den vorhandenen Platz
   * begrenzt, damit sie nicht aus dem Fenster ragt.
   */
  useEffect(() => {
    const messen = () => {
      const box = inputRef.current?.getBoundingClientRect()
      if (!box) return
      const luft = 12
      const platzUnten = window.innerHeight - box.bottom - luft
      const platzOben = box.top - luft
      const nachOben =
        state.guesses.length > 0 ? platzOben > 160 : platzUnten < 260 && platzOben > platzUnten
      setKlappe({
        nachOben,
        maxHoehe: Math.max(120, Math.min(288, nachOben ? platzOben : platzUnten)),
      })
    }
    messen()
    window.addEventListener('resize', messen)
    window.addEventListener('scroll', messen, true)
    return () => {
      window.removeEventListener('resize', messen)
      window.removeEventListener('scroll', messen, true)
    }
  }, [fokus, state.guesses.length])

  useEffect(() => {
    if (!meldung) return
    const timer = setTimeout(() => setMeldung(null), 2200)
    return () => clearTimeout(timer)
  }, [meldung])

  // Die aktive Zeile in den sichtbaren Bereich holen.
  useEffect(() => {
    listRef.current?.children[aktiv]?.scrollIntoView({ block: 'nearest' })
  }, [aktiv])

  useEffect(
    () => () => {
      if (schliessTimer.current) clearTimeout(schliessTimer.current)
    },
    [],
  )

  /*
   * Beim Verlassen des Feldes schliesst die Liste verzoegert, damit ein Klick
   * auf einen Vorschlag noch ankommt. Der Timer wird abgebrochen, sobald das
   * Feld den Fokus zurueckbekommt — sonst schliesst ein alter Timer die Liste,
   * obwohl laengst wieder getippt wird.
   */
  function oeffnen(): void {
    if (schliessTimer.current) {
      clearTimeout(schliessTimer.current)
      schliessTimer.current = null
    }
    setFokus(true)
  }

  function spaeterSchliessen(): void {
    if (schliessTimer.current) clearTimeout(schliessTimer.current)
    schliessTimer.current = setTimeout(() => {
      schliessTimer.current = null
      setFokus(false)
    }, 150)
  }

  function absenden(eintrag: number | undefined): void {
    if (eintrag === undefined) {
      setMeldung(t(lang, 'nichtGefunden'))
      return
    }
    if (alreadyGuessed(state, eintrag)) {
      setMeldung(t(lang, 'schonGeraten'))
      return
    }
    onGuess(eintrag)
    setText('')
    inputRef.current?.focus()
  }

  function beiTaste(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setAktiv((i) => Math.min(i + 1, vorschlaege.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setAktiv((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      absenden(vorschlaege[aktiv] ?? data.search.exact(text) ?? undefined)
    } else if (e.key === 'Escape') {
      setText('')
    }
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value)
            oeffnen()
          }}
          onKeyDown={beiTaste}
          onFocus={oeffnen}
          onBlur={spaeterSchliessen}
          placeholder={t(lang, platzhalter)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={t(lang, platzhalter)}
          className="w-full border border-linie bg-kabinett px-4 py-3 font-tafel text-[15px] text-knochen placeholder-flechte/60 outline-none transition focus:border-nah disabled:opacity-50"
        />
        <button
          type="button"
          disabled={disabled || vorschlaege.length === 0}
          onClick={() => absenden(vorschlaege[aktiv])}
          className="shrink-0 border border-nah bg-nah/15 px-5 py-3 font-etikett text-[11px] uppercase tracking-etikett text-nah transition hover:bg-nah hover:text-tinte disabled:opacity-30 disabled:hover:bg-nah/15 disabled:hover:text-nah"
        >
          {t(lang, 'raten')}
        </button>
      </div>

      {meldung && <p className="mt-2 text-[13px] text-mittel">{meldung}</p>}

      {vorschlaege.length > 0 && !disabled && fokus && (
        <ul
          ref={listRef}
          // Verhindert, dass das Eingabefeld beim Klick auf einen Vorschlag
          // ueberhaupt den Fokus verliert.
          onMouseDown={(e) => e.preventDefault()}
          style={{ maxHeight: klappe.maxHoehe }}
          className={
            'absolute z-20 w-full overflow-y-auto border border-linie bg-kabinett shadow-2xl shadow-tinte ' +
            (klappe.nachOben ? 'bottom-full mb-1' : 'mt-1')
          }
        >
          {vorschlaege.map((eintrag, i) => {
            const k = data.eintraege[eintrag]
            const zweitname = k.name.de === k.name.en ? '' : k.name[lang === 'de' ? 'en' : 'de']
            return (
              <li key={eintrag}>
                <button
                  type="button"
                  onMouseEnter={() => setAktiv(i)}
                  onClick={() => absenden(eintrag)}
                  className={
                    'flex w-full items-baseline justify-between gap-3 border-l-2 px-4 py-2 text-left transition ' +
                    (i === aktiv ? 'border-l-nah bg-fach' : 'border-l-transparent')
                  }
                >
                  <span className="font-tafel text-[14px] text-knochen">{k.name[lang]}</span>
                  <span className="shrink-0 font-tafel text-[11px] italic text-flechte">{zweitname}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
