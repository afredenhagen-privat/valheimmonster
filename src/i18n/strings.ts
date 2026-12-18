import type { DomaenenId, Lang } from '../core/types.ts'

/**
 * Oberflaechentexte. Klein genug, dass sich eine Bibliothek nicht lohnt.
 * Platzhalter werden als {name} geschrieben.
 */
const STRINGS = {
  de: {
    titel: 'Valheimmonster',
    untertitelKreaturen: 'Errate die Kreatur an ihren Eigenschaften',
    untertitelItems: 'Errate den Gegenstand an Herkunft, Rezept und Werten',
    untertitelBauteile: 'Errate das Bauteil an Material, Station und Zweck',

    domaeneKreaturen: 'Kreaturen',
    domaeneItems: 'Items',
    domaeneBauteile: 'Bauteile',

    modusTag: 'Tagesrätsel',
    modusEndlos: 'Endlos',
    modusTagBeschreibung: 'Jeden Tag ein Rätsel je Modus, für alle dasselbe.',
    modusEndlosBeschreibung: 'So viele Runden, wie du magst.',

    versucheFeld: 'Versuche',
    ohneLimit: '∞',
    versucheHinweis: 'Eine andere Zahl startet eine neue Runde. ∞ heißt ohne Limit.',

    eingabeKreaturen: 'Kreatur eingeben ...',
    eingabeItems: 'Gegenstand eingeben ...',
    eingabeBauteile: 'Bauteil eingeben ...',
    raten: 'Raten',
    versuche: 'Versuch {n} von {max}',
    versucheOffen: 'Versuch {n}',
    schonGeraten: 'Das hattest du schon.',
    nichtGefunden: 'Nichts mit diesem Namen im Spiel.',

    legende: 'Grün getroffen · gelb teilweise oder nah dran · Pfeil zeigt zur Lösung',

    gewonnen: 'Erraten!',
    verloren: 'Aufgebraucht',
    loesungWar: 'Gesucht war',
    inVersuchen: 'in {n} Versuchen',
    inEinemVersuch: 'im ersten Versuch',
    neueRunde: 'Neue Runde',
    teilen: 'Ergebnis teilen',
    kopiert: 'In die Zwischenablage kopiert.',
    schonGespielt: 'Dieses Tagesrätsel hast du schon gespielt.',

    statistik: 'Bilanz',
    statGespielt: 'gespielt',
    statGewonnen: 'gewonnen',
    statSerie: 'Serie',
    statBesteSerie: 'beste Serie',

    themaWechseln: 'Farbwelt wechseln',
    themaHell: 'Hell',
    themaDunkel: 'Dunkel',
    themaSystem: 'Auto',
    sprache: 'EN',

    datenstand: 'Werte aus den Valheim-Gamefiles, Stand {datum}.',
    laedt: 'Das Kabinett öffnet ...',
    ladefehler: 'Die Spieldaten wollten nicht laden.',
    erneutVersuchen: 'Erneut versuchen',

    // Kreaturen
    katBiom: 'Biom',
    katFraktion: 'Fraktion',
    katTyp: 'Typ',
    katHealth: 'HP',
    katTempo: 'Tempo',
    katSchwaeche: 'Schwäche',
    katAngriff: 'Angriff',
    drops: 'Lässt fallen',

    // Items
    katHerkunft: 'Herkunft',
    katStation: 'Station',
    katZutaten: 'Zutaten',
    katWeiter: 'Zutat für',
    katGewicht: 'Gewicht',
    katStapel: 'Stapel',
    katTeleport: 'Portal',
    rezept: 'Rezept',
    verwendetIn: 'Wird gebraucht für',
    dropsVon: 'Fällt von',
    undWeitere: 'und {n} weitere',

    // Bauteile
    katKategorie: 'Kategorie',
    katMaterial: 'Material',
    katBauart: 'Bauart',
    katHaltbarkeit: 'Haltbarkeit',
    katKomfort: 'Komfort',
    katFunktion: 'Funktion',

    keine: 'keine',
    ja: 'ja',
    nein: 'nein',
    hand: 'von Hand',
  },
  en: {
    titel: 'Valheimmonster',
    untertitelKreaturen: 'Guess the creature by its properties',
    untertitelItems: 'Guess the item by origin, recipe and stats',
    untertitelBauteile: 'Guess the build piece by material, station and purpose',

    domaeneKreaturen: 'Creatures',
    domaeneItems: 'Items',
    domaeneBauteile: 'Build pieces',

    modusTag: 'Daily',
    modusEndlos: 'Endless',
    modusTagBeschreibung: 'One puzzle per mode a day, the same for everyone.',
    modusEndlosBeschreibung: 'As many rounds as you like.',

    versucheFeld: 'Guesses',
    ohneLimit: '∞',
    versucheHinweis: 'Changing the number starts a new round. ∞ means no limit.',

    eingabeKreaturen: 'Enter a creature ...',
    eingabeItems: 'Enter an item ...',
    eingabeBauteile: 'Enter a build piece ...',
    raten: 'Guess',
    versuche: 'Guess {n} of {max}',
    versucheOffen: 'Guess {n}',
    schonGeraten: 'Already guessed.',
    nichtGefunden: 'Nothing with that name in the game.',

    legende: 'Green exact · yellow partial or close · arrow points to the answer',

    gewonnen: 'Got it!',
    verloren: 'Out of guesses',
    loesungWar: 'The answer was',
    inVersuchen: 'in {n} guesses',
    inEinemVersuch: 'on the first guess',
    neueRunde: 'New round',
    teilen: 'Share result',
    kopiert: 'Copied to clipboard.',
    schonGespielt: 'You already played today’s puzzle.',

    statistik: 'Record',
    statGespielt: 'played',
    statGewonnen: 'won',
    statSerie: 'streak',
    statBesteSerie: 'best streak',

    themaWechseln: 'Switch theme',
    themaHell: 'Light',
    themaDunkel: 'Dark',
    themaSystem: 'Auto',
    sprache: 'DE',

    datenstand: 'Values from the Valheim game files, as of {datum}.',
    laedt: 'Opening the cabinet ...',
    ladefehler: 'The game data would not load.',
    erneutVersuchen: 'Try again',

    katBiom: 'Biome',
    katFraktion: 'Faction',
    katTyp: 'Type',
    katHealth: 'HP',
    katTempo: 'Speed',
    katSchwaeche: 'Weakness',
    katAngriff: 'Attack',
    drops: 'Drops',

    katHerkunft: 'Origin',
    katStation: 'Station',
    katZutaten: 'Ingredients',
    katWeiter: 'Ingredient',
    katGewicht: 'Weight',
    katStapel: 'Stack',
    katTeleport: 'Portal',
    rezept: 'Recipe',
    verwendetIn: 'Needed for',
    dropsVon: 'Dropped by',
    undWeitere: 'and {n} more',

    katKategorie: 'Category',
    katMaterial: 'Materials',
    katBauart: 'Build type',
    katHaltbarkeit: 'Durability',
    katKomfort: 'Comfort',
    katFunktion: 'Function',

    keine: 'none',
    ja: 'yes',
    nein: 'no',
    hand: 'by hand',
  },
} as const

export type Key = keyof (typeof STRINGS)['de']

export function t(lang: Lang, key: Key, params?: Record<string, string | number>): string {
  let s: string = STRINGS[lang][key] ?? STRINGS.de[key]
  if (params) {
    for (const [name, wert] of Object.entries(params)) {
      s = s.replace('{' + name + '}', String(wert))
    }
  }
  return s
}

/** Anzeigename eines Spielmodus. */
export function domaenenName(lang: Lang, id: DomaenenId): string {
  return t(lang, id === 'kreaturen' ? 'domaeneKreaturen' : id === 'items' ? 'domaeneItems' : 'domaeneBauteile')
}

/** Nachschlagen in einer festen Tabelle, mit dem Schluessel selbst als Rueckfall. */
function benenne(tabelle: Record<string, { de: string; en: string }>, lang: Lang, key: string): string {
  return tabelle[key]?.[lang] ?? key
}

/** Heightmap.Biome-Schluessel in Anzeigenamen. */
const BIOME = {
  Meadows: { de: 'Wiesen', en: 'Meadows' },
  BlackForest: { de: 'Schwarzwald', en: 'Black Forest' },
  Swamp: { de: 'Sumpf', en: 'Swamp' },
  Mountain: { de: 'Berge', en: 'Mountains' },
  Plains: { de: 'Ebenen', en: 'Plains' },
  Mistlands: { de: 'Nebellande', en: 'Mistlands' },
  AshLands: { de: 'Aschlande', en: 'Ashlands' },
  DeepNorth: { de: 'Tiefer Norden', en: 'Deep North' },
  Ocean: { de: 'Ozean', en: 'Ocean' },
}
export const biomName = (lang: Lang, key: string) => benenne(BIOME, lang, key)

/** Character.Faction-Schluessel in Anzeigenamen. */
const FAKTIONEN = {
  Players: { de: 'Spieler', en: 'Players' },
  AnimalsVeg: { de: 'Tiere', en: 'Animals' },
  ForestMonsters: { de: 'Waldwesen', en: 'Forest monsters' },
  Undead: { de: 'Untote', en: 'Undead' },
  Demon: { de: 'Dämonen', en: 'Demons' },
  MountainMonsters: { de: 'Bergwesen', en: 'Mountain monsters' },
  SeaMonsters: { de: 'Seewesen', en: 'Sea monsters' },
  PlainsMonsters: { de: 'Ebenenwesen', en: 'Plains monsters' },
  Boss: { de: 'Boss', en: 'Boss' },
  MistlandsMonsters: { de: 'Nebelwesen', en: 'Mistlands monsters' },
  Dverger: { de: 'Dvergr', en: 'Dvergr' },
}
export const faktionName = (lang: Lang, key: string) => benenne(FAKTIONEN, lang, key)

/** Schadensarten, gegen die eine Kreatur schwach sein kann. */
const SCHADEN = {
  blunt: { de: 'Wucht', en: 'Blunt' },
  slash: { de: 'Hieb', en: 'Slash' },
  pierce: { de: 'Stich', en: 'Pierce' },
  chop: { de: 'Axt', en: 'Chop' },
  pickaxe: { de: 'Spitzhacke', en: 'Pickaxe' },
  fire: { de: 'Feuer', en: 'Fire' },
  frost: { de: 'Frost', en: 'Frost' },
  lightning: { de: 'Blitz', en: 'Lightning' },
  poison: { de: 'Gift', en: 'Poison' },
  spirit: { de: 'Geist', en: 'Spirit' },
}
export const schadenName = (lang: Lang, key: string) => benenne(SCHADEN, lang, key)

/** Angriffsgruppen aus dem Datenbestand. */
const ANGRIFFE = {
  nahkampf: { de: 'Nahkampf', en: 'Melee' },
  fernkampf: { de: 'Fernkampf', en: 'Ranged' },
  flaeche: { de: 'Fläche', en: 'Area' },
}
export const angriffName = (lang: Lang, key: string) => benenne(ANGRIFFE, lang, key)

const KREATUR_TYPEN = {
  boss: { de: 'Boss', en: 'Boss' },
  zaehmbar: { de: 'Zähmbar', en: 'Tameable' },
  passiv: { de: 'Passiv', en: 'Passive' },
  gegner: { de: 'Gegner', en: 'Hostile' },
}
export const typName = (lang: Lang, key: string) => benenne(KREATUR_TYPEN, lang, key)

/** Spieltypen der Items, aus ItemDrop.ItemType zusammengefasst. */
const ITEM_TYPEN = {
  material: { de: 'Material', en: 'Material' },
  verbrauch: { de: 'Verbrauchsgut', en: 'Consumable' },
  einhand: { de: 'Einhandwaffe', en: 'One-handed' },
  zweihand: { de: 'Zweihandwaffe', en: 'Two-handed' },
  bogen: { de: 'Bogen/Armbrust', en: 'Bow/Crossbow' },
  schild: { de: 'Schild', en: 'Shield' },
  helm: { de: 'Helm', en: 'Helmet' },
  brust: { de: 'Brustpanzer', en: 'Chest' },
  beine: { de: 'Beinschutz', en: 'Legs' },
  umhang: { de: 'Umhang', en: 'Cape' },
  munition: { de: 'Munition', en: 'Ammo' },
  fackel: { de: 'Fackel', en: 'Torch' },
  werkzeug: { de: 'Werkzeug', en: 'Tool' },
  nutz: { de: 'Nutzgegenstand', en: 'Utility' },
  schmuck: { de: 'Schmuck', en: 'Trinket' },
  sonstiges: { de: 'Sonstiges', en: 'Misc' },
}
export const itemTypName = (lang: Lang, key: string) => benenne(ITEM_TYPEN, lang, key)

const HERKUNFT = {
  gecraftet: { de: 'Gecraftet', en: 'Crafted' },
  gefunden: { de: 'Gefunden', en: 'Found' },
  gekauft: { de: 'Gekauft', en: 'Bought' },
}
export const herkunftName = (lang: Lang, key: string) => benenne(HERKUNFT, lang, key)

/** Kategorien der Bauteile: die des Hammers plus Hacke und Kultivator. */
const BAUTEIL_KATEGORIEN = {
  bau: { de: 'Bauen', en: 'Building' },
  steinbau: { de: 'Steinbau', en: 'Stonework' },
  moebel: { de: 'Möbel', en: 'Furniture' },
  handwerk: { de: 'Handwerk', en: 'Crafting' },
  sonstiges: { de: 'Sonstiges', en: 'Misc' },
  gelaende: { de: 'Gelände', en: 'Terrain' },
  anbau: { de: 'Anbau', en: 'Farming' },
}
export const bauteilKategorieName = (lang: Lang, key: string) => benenne(BAUTEIL_KATEGORIEN, lang, key)

/** WearNTear.MaterialType. */
const BAUARTEN = {
  holz: { de: 'Holz', en: 'Wood' },
  stein: { de: 'Stein', en: 'Stone' },
  eisen: { de: 'Eisen', en: 'Iron' },
  hartholz: { de: 'Hartholz', en: 'Hardwood' },
  marmor: { de: 'Marmor', en: 'Marble' },
  aschstein: { de: 'Aschstein', en: 'Ashstone' },
  uralt: { de: 'Uralt', en: 'Ancient' },
}
export const bauartName = (lang: Lang, key: string) => benenne(BAUARTEN, lang, key)

/** Aus den Komponenten abgeleitete Funktionen eines Bauteils. */
const FUNKTIONEN = {
  feuer: { de: 'Feuer', en: 'Fire' },
  lager: { de: 'Lager', en: 'Storage' },
  bett: { de: 'Bett', en: 'Bed' },
  tuer: { de: 'Tür', en: 'Door' },
  station: { de: 'Station', en: 'Station' },
  erweiterung: { de: 'Erweiterung', en: 'Extension' },
  pflanze: { de: 'Pflanze', en: 'Plant' },
  sitz: { de: 'Sitz', en: 'Seat' },
  verarbeitung: { de: 'Verarbeitung', en: 'Processing' },
  portal: { de: 'Portal', en: 'Portal' },
  schild: { de: 'Schild', en: 'Sign' },
  karte: { de: 'Karte', en: 'Map' },
  fahrzeug: { de: 'Fahrzeug', en: 'Vehicle' },
  verteidigung: { de: 'Verteidigung', en: 'Defense' },
  gelaende: { de: 'Gelände', en: 'Terrain' },
  ablage: { de: 'Ablage', en: 'Display' },
}
export const funktionName = (lang: Lang, key: string) => benenne(FUNKTIONEN, lang, key)
