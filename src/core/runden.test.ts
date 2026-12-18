import { describe, expect, it } from 'vitest'
import { createGame } from './game.ts'
import { aktualisiereRunde, merkeRunde, passendeRunde, type Runden } from './runden.ts'

const HEUTE = '2026-12-18'

describe('passendeRunde', () => {
  it('ohne gemerkte Runde gibt es nichts', () => {
    expect(passendeRunde({}, 'items', 'tag', 6, HEUTE)).toBeNull()
  })

  it('nach dem Wechsel zurueck kommt die alte Runde mit ihren Tipps wieder', () => {
    const items = { ...createGame('items', 7, 6), guesses: [] }
    let runden: Runden = {}
    runden = merkeRunde(runden, 'tag', items, HEUTE)
    runden = merkeRunde(runden, 'tag', createGame('bauteile', 3, 6), HEUTE)
    expect(passendeRunde(runden, 'items', 'tag', 6, HEUTE)).toBe(items)
  })

  it('andere Versuchszahl heisst neue Runde', () => {
    const runden = merkeRunde({}, 'tag', createGame('items', 7, 6), HEUTE)
    expect(passendeRunde(runden, 'items', 'tag', 10, HEUTE)).toBeNull()
  })

  it('ohne Limit passt zu ohne Limit', () => {
    const runden = merkeRunde({}, 'endlos', createGame('items', 7, Infinity), HEUTE)
    expect(passendeRunde(runden, 'items', 'endlos', Infinity, HEUTE)).not.toBeNull()
  })

  it('Tagesraetsel und Endlos teilen sich keine Runde', () => {
    const runden = merkeRunde({}, 'endlos', createGame('items', 7, 6), HEUTE)
    expect(passendeRunde(runden, 'items', 'tag', 6, HEUTE)).toBeNull()
  })

  it('das Tagesraetsel von gestern gilt heute nicht mehr', () => {
    const runden = merkeRunde({}, 'tag', createGame('items', 7, 6), '2026-12-17')
    expect(passendeRunde(runden, 'items', 'tag', 6, HEUTE)).toBeNull()
  })

  it('eine Endlos-Runde ueberdauert den Tageswechsel', () => {
    const runden = merkeRunde({}, 'endlos', createGame('items', 7, 6), '2026-12-17')
    expect(passendeRunde(runden, 'items', 'endlos', 6, HEUTE)).not.toBeNull()
  })
})

describe('aktualisiereRunde', () => {
  it('ein neuer Tipp behaelt Modus und Starttag der Runde', () => {
    const start = createGame('items', 7, 6)
    const runden = merkeRunde({}, 'tag', start, '2026-12-17')
    const weiter = { ...start, status: 'verloren' as const }
    const neu = aktualisiereRunde(runden, weiter)
    expect(passendeRunde(neu, 'items', 'tag', 6, '2026-12-17')).toBe(weiter)
  })

  it('ohne gemerkte Runde aendert sich nichts', () => {
    const runden: Runden = {}
    expect(aktualisiereRunde(runden, createGame('items', 7, 6))).toBe(runden)
  })
})
