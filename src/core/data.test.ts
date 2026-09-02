import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { GameData } from './types.ts'

/**
 * Prueft den erzeugten Datenstand unter public/data. Ein kaputter Datenstand
 * kommt damit gar nicht erst online — der Deploy-Workflow laesst die Tests
 * vor dem Build laufen.
 */
const daten = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'public', 'data', 'kreaturen.json'), 'utf-8'),
) as GameData

const BIOME = new Set([
  'Meadows', 'BlackForest', 'Swamp', 'Mountain', 'Plains',
  'Mistlands', 'AshLands', 'DeepNorth', 'Ocean',
])
const ANGRIFFE = new Set(['nahkampf', 'fernkampf', 'flaeche'])

describe('kreaturen.json', () => {
  it('hat einen brauchbar grossen Pool', () => {
    expect(daten.kreaturen.length).toBeGreaterThanOrEqual(50)
    expect(daten.meta.anzahl).toBe(daten.kreaturen.length)
  })

  it('jede Kreatur ist vollstaendig', () => {
    for (const k of daten.kreaturen) {
      expect(k.id, k.id).toBeTruthy()
      expect(k.name.de, k.id).toBeTruthy()
      expect(k.name.en, k.id).toBeTruthy()
      expect(k.biome.length, k.id).toBeGreaterThan(0)
      for (const b of k.biome) expect(BIOME.has(b), k.id + ': ' + b).toBe(true)
      for (const a of k.attacks) expect(ANGRIFFE.has(a), k.id + ': ' + a).toBe(true)
      expect(k.faction, k.id).toBeTruthy()
      expect(['boss', 'zaehmbar', 'passiv', 'gegner']).toContain(k.typ)
      expect(k.health, k.id).toBeGreaterThan(0)
      expect(k.speed, k.id).toBeGreaterThanOrEqual(0)
    }
  })

  it('Anzeigenamen sind je Sprache eindeutig', () => {
    for (const sprache of ['de', 'en'] as const) {
      const namen = daten.kreaturen.map((k) => k.name[sprache])
      expect(new Set(namen).size).toBe(namen.length)
    }
  })

  it('fachliche Stichproben aus den Gamefiles', () => {
    const troll = daten.kreaturen.find((k) => k.id === 'Troll')!
    expect(troll.health).toBe(600)
    expect(troll.biome).toEqual(['BlackForest'])
    expect(troll.weaknesses).toContain('pierce')

    const wolf = daten.kreaturen.find((k) => k.id === 'Wolf')!
    expect(wolf.typ).toBe('zaehmbar')
    expect(wolf.biome).toEqual(['Mountain'])

    const bonemass = daten.kreaturen.find((k) => k.id === 'Bonemass')!
    expect(bonemass.typ).toBe('boss')
    expect(bonemass.health).toBe(5000)

    // Passiv heisst: kein einziger Angriff in den Gamefiles.
    const hirsch = daten.kreaturen.find((k) => k.id === 'Deer')!
    expect(hirsch.typ).toBe('passiv')
    expect(hirsch.attacks).toEqual([])
  })
})
