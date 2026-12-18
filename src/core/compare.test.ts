import { describe, expect, it } from 'vitest'
import { trefferZahl, vergleiche, vergleicheMengen, vergleicheZahl } from './compare.ts'
import { KREATUREN } from '../domains/kreaturen.ts'
import { ITEMS } from '../domains/items.ts'
import type { Item, Kreatur } from './types.ts'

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

function item(teil: Partial<Item>): Item {
  return {
    id: 'Test',
    name: { de: 'Test', en: 'Test' },
    typ: 'material',
    herkunft: ['gefunden'],
    stationen: [],
    zutaten: [],
    weiter: true,
    gewicht: 1,
    stapel: 50,
    teleport: true,
    rezepte: [],
    verwendetIn: [],
    drops: [],
    ...teil,
  }
}

describe('vergleicheMengen', () => {
  it('gleiche Mengen treffen, Reihenfolge egal', () => {
    expect(vergleicheMengen(['a', 'b'], ['b', 'a']).wertung).toBe('treffer')
  })
  it('Ueberschneidung ist teil', () => {
    expect(vergleicheMengen(['a', 'b'], ['b', 'c']).wertung).toBe('teil')
  })
  it('Teilmenge ist teil, nicht treffer', () => {
    expect(vergleicheMengen(['a'], ['a', 'b']).wertung).toBe('teil')
    expect(vergleicheMengen(['a', 'b'], ['a']).wertung).toBe('teil')
  })
  it('nichts gemeinsam ist daneben', () => {
    expect(vergleicheMengen(['a'], ['b']).wertung).toBe('daneben')
  })
  it('zwei leere Mengen treffen sich', () => {
    expect(vergleicheMengen([], []).wertung).toBe('treffer')
  })
  it('leer gegen voll ist daneben', () => {
    expect(vergleicheMengen([], ['a']).wertung).toBe('daneben')
  })
  it('markiert jedes Element des Tipps einzeln', () => {
    // Wer beim Schwert Holz richtig hat, sieht das am Holz.
    expect(vergleicheMengen(['Wood', 'Iron', 'Leather'], ['Wood', 'Bronze']).elemente).toEqual([true, false, false])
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

describe('vergleiche mit Kreaturen', () => {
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
    const v = vergleiche(KREATUREN, 0, troll, troll)
    expect(v.correct).toBe(true)
    expect(trefferZahl(v)).toBe(KREATUREN.kategorien.length)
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
    const v = vergleiche(KREATUREN, 1, wolf, troll)
    const feld = Object.fromEntries(KREATUREN.kategorien.map((k, i) => [k.key, v.felder[i]]))
    expect(v.correct).toBe(false)
    expect(feld.biome.wertung).toBe('daneben')
    expect(feld.faction.wertung).toBe('daneben')
    expect(feld.typ.wertung).toBe('daneben')
    expect(feld.health).toEqual({ wertung: 'daneben', richtung: 'hoch' })
    expect(feld.speed.richtung).toBe('runter')
    expect(feld.weaknesses.wertung).toBe('daneben')
    expect(feld.attacks.wertung).toBe('teil')
  })
})

describe('vergleiche mit Items', () => {
  const schwert = item({
    id: 'SwordIron',
    typ: 'einhand',
    herkunft: ['gecraftet'],
    stationen: ['forge'],
    zutaten: ['Iron', 'LeatherScraps', 'Wood'],
    weiter: false,
    gewicht: 0.8,
    stapel: 1,
  })
  const axt = item({
    id: 'AxeBronze',
    typ: 'einhand',
    herkunft: ['gecraftet'],
    stationen: ['forge'],
    zutaten: ['Bronze', 'LeatherScraps', 'Wood'],
    weiter: false,
    gewicht: 1.5,
    stapel: 1,
  })

  it('gemeinsame Zutaten sind teil, und die gemeinsamen sind markiert', () => {
    const v = vergleiche(ITEMS, 1, axt, schwert)
    const feld = Object.fromEntries(ITEMS.kategorien.map((k, i) => [k.key, v.felder[i]]))
    expect(feld.typ.wertung).toBe('treffer')
    expect(feld.stationen.wertung).toBe('treffer')
    expect(feld.zutaten.wertung).toBe('teil')
    // Reihenfolge wie axt.zutaten: Bronze nein, LeatherScraps ja, Wood ja.
    expect(feld.zutaten.elemente).toEqual([false, true, true])
    expect(feld.weiter.wertung).toBe('treffer')
    expect(feld.gewicht).toEqual({ wertung: 'daneben', richtung: 'runter' })
    expect(feld.stapel.wertung).toBe('treffer')
  })

  it('gefunden gegen gecraftet ist daneben, beides gegen eines ist teil', () => {
    const kohle = item({ id: 'Coal', herkunft: ['gecraftet', 'gefunden'] })
    const holz = item({ id: 'Wood', herkunft: ['gefunden'] })
    const v1 = vergleiche(ITEMS, 0, holz, schwert)
    const v2 = vergleiche(ITEMS, 0, kohle, holz)
    const iHerkunft = ITEMS.kategorien.findIndex((k) => k.key === 'herkunft')
    expect(v1.felder[iHerkunft].wertung).toBe('daneben')
    expect(v2.felder[iHerkunft].wertung).toBe('teil')
  })
})
