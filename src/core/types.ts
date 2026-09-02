export type Lang = 'de' | 'en'

/** Eine ratbare Kreatur, wie sie in public/data/kreaturen.json steht. */
export interface Kreatur {
  /** Prefab-Name aus den Gamefiles, eindeutig. */
  id: string
  name: { de: string; en: string }
  /** Heightmap.Biome-Schluessel wie "BlackForest". */
  biome: string[]
  /** Character.Faction-Schluessel wie "ForestMonsters". */
  faction: string
  typ: 'boss' | 'zaehmbar' | 'passiv' | 'gegner'
  health: number
  /** Laufgeschwindigkeit (m_runSpeed). */
  speed: number
  /** Schadensarten, gegen die die Kreatur schwach ist. */
  weaknesses: string[]
  /** Angriffsgruppen: nahkampf, fernkampf, flaeche. */
  attacks: string[]
  /** Item-Prefabs, die sie fallen laesst. Nur fuer die Aufloesung. */
  drops: string[]
}

export interface GameData {
  meta: { builtAt: string; anzahl: number }
  kreaturen: Kreatur[]
}
