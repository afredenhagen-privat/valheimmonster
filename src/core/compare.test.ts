import { describe, expect, it } from 'vitest'
import { trefferZahl, vergleiche, vergleicheMengen, vergleicheZahl } from './compare.ts'
import type { Kreatur } from './types.ts'

function kreatur(teil: Partial<Kreatur>): Kreatur {
  return {
    id: 'Test',
    name: { de: 'Test', en: 'Test' },
    biome: ['Meadows'],
    faction: 'ForestMonsters',
    typ: 'gegner',
    health: 100,
    speed: 5,
    weaknesses: [],
    attacks: ['nahkampf'],
    drops: [],
    ...teil,
  }
}

describe('vergleicheMengen', () => {
  it('gleiche Mengen treffen, Reihenfolge egal', () => {
    expect(vergleicheMengen(['a', 'b'], ['b', 'a'])).toBe('treffer')
  })
  it('Ueberschneidung ist teil', () => {
    expect(vergleicheMengen(['a', 'b'], ['b', 'c'])).toBe('teil')
  })
  it('Teilmenge ist teil, nicht treffer', () => {
    expect(vergleicheMengen(['a'], ['a', 'b'])).toBe('teil')
    expect(vergleicheMengen(['a', 'b'], ['a'])).toBe('teil')
  })
  it('nichts gemeinsam ist daneben', () => {
    expect(vergleicheMengen(['a'], ['b'])).toBe('daneben')
  })
  it('zwei leere Mengen treffen sich', () => {
    expect(vergleicheMengen([], [])).toBe('treffer')
  })
  it('leer gegen voll ist daneben', () => {
    expect(vergleicheMengen([], ['a'])).toBe('daneben')
  })
})

describe('vergleicheZahl', () => {
  it('gleich ist treffer', () => {
    expect(vergleicheZahl(600, 600)).toEqual({ wertung: 'treffer', richtung: 'gleich' })
  })
  it('Richtung zeigt zur Loesung', () => {
    expect(vergleicheZahl(100, 600).richtung).toBe('hoch')
    expect(vergleicheZahl(600, 100).richtung).toBe('runter')
  })
  it('bis 25 Prozent der Loesung gilt als nah', () => {
    expect(vergleicheZahl(80, 100).wertung).toBe('teil')
    expect(vergleicheZahl(125, 100).wertung).toBe('teil')
    expect(vergleicheZahl(74, 100).wertung).toBe('daneben')
  })
})

describe('vergleiche', () => {
  const troll = kreatur({
    id: 'Troll',
    biome: ['BlackForest'],
    faction: 'ForestMonsters',
    health: 600,
    speed: 6,
    weaknesses: ['pierce'],
    attacks: ['nahkampf', 'fernkampf'],
  })

  it('die Kreatur selbst trifft ueberall', () => {
    const v = vergleiche(0, troll, troll)
    expect(v.correct).toBe(true)
    expect(trefferZahl(v)).toBe(7)
  })

  it('eine fremde Kreatur wird je Kategorie bewertet', () => {
    const wolf = kreatur({
      id: 'Wolf',
      biome: ['Mountain'],
      faction: 'MountainMonsters',
      typ: 'zaehmbar',
      health: 80,
      speed: 8,
      weaknesses: [],
      attacks: ['nahkampf'],
    })
    const v = vergleiche(1, wolf, troll)
    expect(v.correct).toBe(false)
    expect(v.biome).toBe('daneben')
    expect(v.faction).toBe('daneben')
    expect(v.typ).toBe('daneben')
    expect(v.health).toEqual({ wertung: 'daneben', richtung: 'hoch' })
    expect(v.speed.richtung).toBe('runter')
    expect(v.weaknesses).toBe('daneben')
    expect(v.attacks).toBe('teil')
  })
})
