import { describe, expect, it } from 'vitest'
import { KREATUREN } from '../domains/kreaturen.ts'
import { applyGuess, createGame } from './game.ts'
import { buildShareText } from './share.ts'
import type { GameData, Kreatur } from './types.ts'

function kreatur(id: string, teil: Partial<Kreatur> = {}): Kreatur {
  return {
    id,
    name: { de: id, en: id },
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

const daten: GameData<Kreatur> = {
  meta: { builtAt: '2026-09-02', anzahl: 2 },
  eintraege: [kreatur('A'), kreatur('B', { biome: ['Swamp'], health: 400 })],
}

describe('buildShareText', () => {
  it('gewonnene Runde mit Nummer und einer Emoji-Zeile je Tipp', () => {
    let s = createGame('kreaturen', 0, 6)
    s = applyGuess(s, KREATUREN, daten, 1)
    s = applyGuess(s, KREATUREN, daten, 0)
    const text = buildShareText(s, { lang: 'de', puzzle: 12 })
    const zeilen = text.split('\n')
    expect(zeilen[0]).toBe('Valheimmonster #12  2/6')
    expect(zeilen).toHaveLength(3)
    expect([...zeilen[1]]).toHaveLength(7) // sieben Kategorien, je ein Emoji
    expect(zeilen[2]).toBe('🟩🟩🟩🟩🟩🟩🟩')
  })

  it('andere Modi nennen sich im Kopf', () => {
    let s = createGame('kreaturen', 0, 6)
    s = applyGuess(s, KREATUREN, daten, 0)
    expect(buildShareText(s, { lang: 'de', modus: 'Items', puzzle: 3 })).toContain('Valheimmonster · Items #3')
  })

  it('ohne Limit steht das Unendlichzeichen im Nenner', () => {
    let s = createGame('kreaturen', 0, Infinity)
    s = applyGuess(s, KREATUREN, daten, 0)
    expect(buildShareText(s, { lang: 'de' })).toContain('1/∞')
  })

  it('verlorene Runde als X, angehaengte URL in der letzten Zeile', () => {
    let s = createGame('kreaturen', 0, 1)
    s = applyGuess(s, KREATUREN, daten, 1)
    const text = buildShareText(s, { lang: 'de', url: 'https://example.test/' })
    expect(text).toContain('X/1')
    expect(text.split('\n').at(-1)).toBe('https://example.test/')
  })
})
