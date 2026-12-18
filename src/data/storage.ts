import { MAX_GUESSES } from '../core/game.ts'
import type { DomaenenId, Lang } from '../core/types.ts'

/**
 * Ablage im Browser. Alles bleibt auf dem Geraet, es geht nichts an einen Server.
 * Es sind ein paar Kilobyte, deshalb reicht localStorage.
 */

const PREFIX = 'valheimmonster:'

/** 'system' folgt der Einstellung des Geraets, alles andere uebersteuert sie. */
export type Thema = 'system' | 'hell' | 'dunkel'

export interface Einstellungen {
  lang: Lang
  thema: Thema
  /** Versuche je Runde. Infinity heisst ohne Limit. */
  maxGuesses: number
  /** Zuletzt gespielter Modus. */
  domaene: DomaenenId
}

/**
 * JSON kennt kein Infinity — JSON.stringify macht daraus null, und beim Lesen
 * faellt der Wert stillschweigend auf den Standard zurueck. Deshalb steht "ohne
 * Limit" in der Ablage als 0.
 */
const OHNE_LIMIT = 0

export interface TagesErgebnis {
  tag: string
  gewonnen: boolean
  versuche: number
}

export interface Statistik {
  gespielt: number
  gewonnen: number
  serie: number
  besteSerie: number
  /** Wie oft wurde in n Versuchen gewonnen? */
  verteilung: Record<string, number>
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Privater Modus oder voller Speicher: das Spiel laeuft auch ohne Ablage.
  }
}

/*
 * Tagesergebnis und Bilanz sind je Modus getrennt. Der Kreaturen-Modus behaelt
 * die alten Schluessel ohne Zusatz, damit die Bilanz aus der Zeit vor der
 * Erweiterung erhalten bleibt.
 */
function schluessel(basis: string, dom: DomaenenId): string {
  return dom === 'kreaturen' ? basis : basis + ':' + dom
}

export function ladeEinstellungen(): Einstellungen {
  const gespeichert = read<Partial<Einstellungen>>('settings', {})
  const browserSprache =
    typeof navigator !== 'undefined' && navigator.language?.startsWith('en') ? 'en' : 'de'
  return {
    lang: gespeichert.lang ?? browserSprache,
    thema: gespeichert.thema ?? 'system',
    maxGuesses:
      gespeichert.maxGuesses === OHNE_LIMIT ? Infinity : (gespeichert.maxGuesses ?? MAX_GUESSES),
    domaene: gespeichert.domaene ?? 'kreaturen',
  }
}

export function speichereEinstellungen(e: Einstellungen): void {
  write('settings', {
    ...e,
    maxGuesses: Number.isFinite(e.maxGuesses) ? e.maxGuesses : OHNE_LIMIT,
  })
}

export function ladeTagesErgebnis(dom: DomaenenId, tag: string): TagesErgebnis | null {
  const alle = read<Record<string, TagesErgebnis>>(schluessel('daily', dom), {})
  return alle[tag] ?? null
}

export function speichereTagesErgebnis(dom: DomaenenId, e: TagesErgebnis): void {
  const key = schluessel('daily', dom)
  const alle = read<Record<string, TagesErgebnis>>(key, {})
  alle[e.tag] = e
  // Nur das letzte Jahr behalten, damit die Ablage nicht endlos waechst.
  const tage = Object.keys(alle).sort()
  for (const k of tage.slice(0, Math.max(0, tage.length - 400))) delete alle[k]
  write(key, alle)
}

export function ladeStatistik(dom: DomaenenId): Statistik {
  return read<Statistik>(schluessel('stats', dom), {
    gespielt: 0,
    gewonnen: 0,
    serie: 0,
    besteSerie: 0,
    verteilung: {},
  })
}

export function buchePartie(dom: DomaenenId, gewonnen: boolean, versuche: number): Statistik {
  const s = ladeStatistik(dom)
  s.gespielt++
  if (gewonnen) {
    s.gewonnen++
    s.serie++
    s.besteSerie = Math.max(s.besteSerie, s.serie)
    s.verteilung[String(versuche)] = (s.verteilung[String(versuche)] ?? 0) + 1
  } else {
    s.serie = 0
  }
  write(schluessel('stats', dom), s)
  return s
}
