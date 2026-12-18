import { describe, expect, it } from 'vitest'
import { buildSearch, normalisiere } from './search.ts'
import type { Kreatur } from './types.ts'

function kreatur(de: string, en: string): Kreatur {
  return {
    id: en,
    name: { de, en },
    biome: ['Meadows'],
    faction: 'ForestMonsters',
    typ: 'gegner',
    health: 100,
    speed: 5,
    weaknesses: [],
    attacks: [],
    drops: [],
  }
}

const index = buildSearch([
  kreatur('Grauzwerg', 'Greydwarf'),
  kreatur('Grauzwerg-Schamane', 'Greydwarf shaman'),
  kreatur('Troll', 'Troll'),
  kreatur('Nixe', 'Neck'),
  kreatur('Bergtroll', 'Rock troll'),
])

describe('normalisiere', () => {
  it('macht Umlaute und Grossschreibung unerheblich', () => {
    expect(normalisiere('Zähmbar')).toBe('zaehmbar')
    expect(normalisiere('GREYDWARF')).toBe('greydwarf')
  })
})

describe('buildSearch', () => {
  it('findet ueber den deutschen wie den englischen Namen', () => {
    expect(index.search('grauz', 10)).toEqual([0, 1])
    expect(index.search('greyd', 10)).toEqual([0, 1])
  })

  it('der ganze Name steht vor Wortanfaengen', () => {
    // "Troll" ist genau ein Name; "Bergtroll" enthaelt ihn nur.
    expect(index.search('Troll', 10)[0]).toBe(2)
  })

  it('Wortanfaenge stehen vor Treffern in der Mitte', () => {
    expect(index.search('schamane', 10)).toEqual([1])
    // "Troll" faengt mit troll an, "Bergtroll" enthaelt es nur.
    expect(index.search('troll', 10)).toEqual([2, 4])
  })

  it('leere Eingabe liefert nichts', () => {
    expect(index.search('   ', 10)).toEqual([])
  })

  it('exact trifft nur den ganzen Namen', () => {
    expect(index.exact('troll')).toBe(2)
    expect(index.exact('trol')).toBeUndefined()
    expect(index.exact('Nixe')).toBe(3)
  })
})
