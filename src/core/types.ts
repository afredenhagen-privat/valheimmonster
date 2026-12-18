export type Lang = 'de' | 'en'

/** Die drei Spielmodi, je einer mit eigenem Datenbestand und eigenen Kategorien. */
export type DomaenenId = 'kreaturen' | 'items' | 'bauteile'
export const DOMAENEN_IDS: readonly DomaenenId[] = ['kreaturen', 'items', 'bauteile']

/** Alles, was geraten werden kann, hat eine eindeutige Id und einen Namen je Sprache. */
export interface Benannt {
  /** Prefab-Name aus den Gamefiles, eindeutig. */
  id: string
  name: { de: string; en: string }
}

/** Eine ratbare Kreatur, wie sie in public/data/kreaturen.json steht. */
export interface Kreatur extends Benannt {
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

/** Eine Rezeptzeile: welche Zutat in welcher Menge. */
export interface Zutat {
  item: string
  menge: number
}

export interface Rezept {
  /** Prefab der Station, "hand" fuer Rezepte ohne Station. */
  station: string
  level: number
  zutaten: Zutat[]
}

/** Ein ratbarer Gegenstand, wie er in public/data/items.json steht. */
export interface Item extends Benannt {
  /** Spieltyp, abgeleitet aus ItemDrop.ItemType (material, einhand, helm, ...). */
  typ: string
  /** gecraftet, gefunden, gekauft — auch mehrere. */
  herkunft: string[]
  /** Stationen, an denen es entsteht (Prefab-Namen), "hand" ohne Station. */
  stationen: string[]
  /** Alle Zutaten ueber alle Rezepte, als Item-Prefabs. */
  zutaten: string[]
  /** Wird es selbst irgendwo als Zutat gebraucht? */
  weiter: boolean
  gewicht: number
  /** Maximale Stapelgroesse. */
  stapel: number
  teleport: boolean
  /** Nur fuer die Aufloesung. */
  rezepte: Rezept[]
  verwendetIn: string[]
  /** Kreaturen-Prefabs, die es fallen lassen. */
  drops: string[]
}

/** Ein ratbares Bauteil, wie es in public/data/bauteile.json steht. */
export interface Bauteil extends Benannt {
  /** bau, steinbau, moebel, handwerk, sonstiges, gelaende, anbau. */
  kategorie: string
  /** Prefab der noetigen Station, "keine" ohne. */
  station: string
  /** Baumaterialien als Item-Prefabs. */
  materialien: string[]
  /** WearNTear.MaterialType: holz, stein, eisen, hartholz, marmor, aschstein, uralt, keine. */
  bauart: string
  /** Trefferpunkte des Bauteils; 0 ohne WearNTear. */
  haltbarkeit: number
  komfort: number
  /** Aus den Komponenten abgeleitet: feuer, lager, bett, tuer, station, ... */
  funktionen: string[]
  /** Nur fuer die Aufloesung. */
  rezept: Zutat[]
}

/** Namen fuer Ids, die in Kacheln und Aufloesung vorkommen, aber selbst nicht ratbar sind. */
export type NamenIndex = Record<string, { de: string; en: string }>

export interface GameData<T extends Benannt = Benannt> {
  meta: { builtAt: string; anzahl: number }
  eintraege: T[]
  namen?: NamenIndex
}
