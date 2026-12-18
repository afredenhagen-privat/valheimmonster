import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { DOMAENEN } from '../domains/index.ts'
import type { Bauteil, Benannt, GameData, Item, Kreatur } from './types.ts'

/**
 * Prueft die erzeugten Datenstaende unter public/data. Ein kaputter Datenstand
 * kommt damit gar nicht erst online — der Deploy-Workflow laesst die Tests
 * vor dem Build laufen.
 */
function lade<T extends Benannt>(datei: string): GameData<T> {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'data', datei), 'utf-8')) as GameData<T>
}

const kreaturen = lade<Kreatur>('kreaturen.json')
const items = lade<Item>('items.json')
const bauteile = lade<Bauteil>('bauteile.json')

const BIOME = new Set([
  'Meadows', 'BlackForest', 'Swamp', 'Mountain', 'Plains',
  'Mistlands', 'AshLands', 'DeepNorth', 'Ocean',
])
const ANGRIFFE = new Set(['nahkampf', 'fernkampf', 'flaeche'])

/** Was jeder Datenstand erfuellen muss: Namen da, eindeutig, Zaehler stimmt, Kategorien liefern Werte. */
function gemeinsameRegeln<T extends Benannt>(daten: GameData<T>, id: keyof typeof DOMAENEN, mindestens: number) {
  it('hat einen brauchbar grossen Pool', () => {
    expect(daten.eintraege.length).toBeGreaterThanOrEqual(mindestens)
    expect(daten.meta.anzahl).toBe(daten.eintraege.length)
  })

  it('Anzeigenamen sind je Sprache eindeutig', () => {
    for (const sprache of ['de', 'en'] as const) {
      const namen = daten.eintraege.map((e) => e.name[sprache])
      expect(new Set(namen).size).toBe(namen.length)
      for (const n of namen) expect(n).toBeTruthy()
    }
  })

  it('jede Kategorie liefert fuer jeden Eintrag Wert und Anzeige', () => {
    const dom = DOMAENEN[id]
    const name = (x: string) => daten.namen?.[x]?.de ?? x
    for (const e of daten.eintraege) {
      for (const k of dom.kategorien) {
        const wert = k.wert(e)
        if (k.art === 'zahl') expect(typeof wert, e.id + ' ' + k.key).toBe('number')
        if (k.art === 'menge') expect(Array.isArray(wert), e.id + ' ' + k.key).toBe(true)
        if (k.art === 'einzel') expect(typeof wert, e.id + ' ' + k.key).toBe('string')
        const anzeige = k.anzeige(e, 'de', name)
        expect(anzeige.length, e.id + ' ' + k.key).toBeGreaterThan(0)
        // Bei Mengen muss die Anzeige zu den Elementen passen, sonst stimmt die Markierung nicht.
        if (k.art === 'menge' && (wert as string[]).length > 0) {
          expect(anzeige.length, e.id + ' ' + k.key).toBe((wert as string[]).length)
        }
      }
    }
  })
}

describe('kreaturen.json', () => {
  gemeinsameRegeln(kreaturen, 'kreaturen', 50)

  it('jede Kreatur ist vollstaendig', () => {
    for (const k of kreaturen.eintraege) {
      expect(k.biome.length, k.id).toBeGreaterThan(0)
      for (const b of k.biome) expect(BIOME.has(b), k.id + ': ' + b).toBe(true)
      for (const a of k.attacks) expect(ANGRIFFE.has(a), k.id + ': ' + a).toBe(true)
      expect(k.faction, k.id).toBeTruthy()
      expect(['boss', 'zaehmbar', 'passiv', 'gegner']).toContain(k.typ)
      expect(k.health, k.id).toBeGreaterThan(0)
      expect(k.speed, k.id).toBeGreaterThanOrEqual(0)
    }
  })

  it('fachliche Stichproben aus den Gamefiles', () => {
    const troll = kreaturen.eintraege.find((k) => k.id === 'Troll')!
    expect(troll.health).toBe(600)
    expect(troll.biome).toEqual(['BlackForest'])
    expect(troll.weaknesses).toContain('pierce')

    const wolf = kreaturen.eintraege.find((k) => k.id === 'Wolf')!
    expect(wolf.typ).toBe('zaehmbar')
    expect(wolf.biome).toEqual(['Mountain'])

    const bonemass = kreaturen.eintraege.find((k) => k.id === 'Bonemass')!
    expect(bonemass.typ).toBe('boss')
    expect(bonemass.health).toBe(5000)

    // Passiv heisst: kein einziger Angriff in den Gamefiles.
    const hirsch = kreaturen.eintraege.find((k) => k.id === 'Deer')!
    expect(hirsch.typ).toBe('passiv')
    expect(hirsch.attacks).toEqual([])
  })

  it('Drops haben Namen fuer die Aufloesung', () => {
    for (const k of kreaturen.eintraege) {
      for (const d of k.drops) expect(kreaturen.namen?.[d], k.id + ': ' + d).toBeTruthy()
    }
  })
})

describe('items.json', () => {
  gemeinsameRegeln(items, 'items', 400)

  it('jedes Item ist vollstaendig und verweist nur auf benannte Ids', () => {
    for (const i of items.eintraege) {
      expect(i.typ, i.id).toBeTruthy()
      expect(i.herkunft.length, i.id).toBeGreaterThan(0)
      for (const h of i.herkunft) expect(['gecraftet', 'gefunden', 'gekauft']).toContain(h)
      expect(i.gewicht, i.id).toBeGreaterThanOrEqual(0)
      expect(i.stapel, i.id).toBeGreaterThan(0)
      for (const s of i.stationen) if (s !== 'hand') expect(items.namen?.[s], i.id + ': ' + s).toBeTruthy()
      for (const z of i.zutaten) expect(items.namen?.[z], i.id + ': ' + z).toBeTruthy()
      for (const v of i.verwendetIn) expect(items.namen?.[v], i.id + ': ' + v).toBeTruthy()
      for (const d of i.drops) expect(items.namen?.[d], i.id + ': ' + d).toBeTruthy()
      // Gecraftet heisst: es gibt mindestens ein Rezept, und die Zutaten stammen daraus.
      if (i.herkunft.includes('gecraftet')) expect(i.rezepte.length, i.id).toBeGreaterThan(0)
      else expect(i.zutaten, i.id).toEqual([])
      expect(i.weiter).toBe(i.verwendetIn.length > 0)
    }
  })

  it('fachliche Stichproben aus den Gamefiles', () => {
    const schwert = items.eintraege.find((i) => i.id === 'SwordIron')!
    expect(schwert.typ).toBe('einhand')
    expect(schwert.herkunft).toEqual(['gecraftet'])
    expect(schwert.stationen).toEqual(['forge'])
    expect(schwert.zutaten).toEqual(['Iron', 'LeatherScraps', 'Wood'])
    expect(schwert.stapel).toBe(1)

    // Kohle kommt aus dem Meiler und faellt vom Surtling: beides.
    const kohle = items.eintraege.find((i) => i.id === 'Coal')!
    expect(kohle.herkunft).toEqual(['gecraftet', 'gefunden'])
    expect(kohle.stationen).toEqual(['charcoal_kiln'])
    expect(kohle.drops).toContain('Surtling')
    expect(kohle.weiter).toBe(true)

    // Holz wird nur gefunden, aber ueberall gebraucht.
    const holz = items.eintraege.find((i) => i.id === 'Wood')!
    expect(holz.herkunft).toEqual(['gefunden'])
    expect(holz.zutaten).toEqual([])
    expect(holz.verwendetIn).toContain('SwordIron')

    // Eisen entsteht in der Schmelze aus Schrott — eine Umwandlung, kein Rezept-Asset.
    const eisen = items.eintraege.find((i) => i.id === 'Iron')!
    expect(eisen.stationen).toContain('smelter')
    expect(eisen.zutaten).toContain('IronScrap')

    // Trophaeen und Frisuren sind nicht im Pool, Trollfell ist teleportierbar, Eisen nicht.
    expect(items.eintraege.find((i) => i.id === 'TrophyTroll')).toBeUndefined()
    expect(items.eintraege.find((i) => i.id === 'Hair1')).toBeUndefined()
    expect(eisen.teleport).toBe(false)
  })
})

describe('bauteile.json', () => {
  gemeinsameRegeln(bauteile, 'bauteile', 250)

  it('jedes Bauteil ist vollstaendig und verweist nur auf benannte Ids', () => {
    for (const b of bauteile.eintraege) {
      expect(['bau', 'steinbau', 'moebel', 'handwerk', 'sonstiges', 'gelaende', 'anbau']).toContain(b.kategorie)
      expect(['holz', 'stein', 'eisen', 'hartholz', 'marmor', 'aschstein', 'uralt', 'keine']).toContain(b.bauart)
      if (b.station !== 'keine') expect(bauteile.namen?.[b.station], b.id + ': ' + b.station).toBeTruthy()
      for (const m of b.materialien) expect(bauteile.namen?.[m], b.id + ': ' + m).toBeTruthy()
      expect(b.haltbarkeit, b.id).toBeGreaterThanOrEqual(0)
      expect(b.komfort, b.id).toBeGreaterThanOrEqual(0)
      // Die Materialien sind genau die Zutaten des Rezepts.
      expect(b.materialien).toEqual([...new Set(b.rezept.map((z) => z.item))].sort())
    }
  })

  it('fachliche Stichproben aus den Gamefiles', () => {
    const truhe = bauteile.eintraege.find((b) => b.id === 'piece_chest_wood')!
    expect(truhe.kategorie).toBe('moebel')
    expect(truhe.station).toBe('piece_workbench')
    expect(truhe.materialien).toEqual(['Wood'])
    expect(truhe.funktionen).toEqual(['lager'])
    expect(truhe.bauart).toBe('holz')

    const schmelze = bauteile.eintraege.find((b) => b.id === 'smelter')!
    expect(schmelze.kategorie).toBe('handwerk')
    expect(schmelze.bauart).toBe('stein')
    expect(schmelze.haltbarkeit).toBe(2000)
    expect(schmelze.funktionen).toContain('verarbeitung')

    const werkbank = bauteile.eintraege.find((b) => b.id === 'piece_workbench')!
    expect(werkbank.station).toBe('keine')
    expect(werkbank.funktionen).toEqual(['station'])

    // Hacke und Kultivator haben eigene Kategorien.
    expect(bauteile.eintraege.find((b) => b.id === 'raise_v2')!.kategorie).toBe('gelaende')
    expect(bauteile.eintraege.find((b) => b.id === 'sapling_carrot')!.kategorie).toBe('anbau')
    // Reparieren ist kein Bauteil.
    expect(bauteile.eintraege.find((b) => b.id === 'piece_repair')).toBeUndefined()
  })
})
