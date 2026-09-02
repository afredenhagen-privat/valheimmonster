import type { Lang } from '../core/types.ts'

/**
 * Oberflaechentexte. Klein genug, dass sich eine Bibliothek nicht lohnt.
 * Platzhalter werden als {name} geschrieben.
 */
const STRINGS = {
  de: {
    titel: 'Valheimmonster',
    untertitel: 'Errate die Kreatur an ihren Eigenschaften',

    modusTag: 'Tagesrätsel',
    modusEndlos: 'Endlos',
    modusTagBeschreibung: 'Jeden Tag eine Kreatur, für alle dieselbe.',
    modusEndlosBeschreibung: 'So viele Runden, wie du magst.',

    versucheFeld: 'Versuche',
    ohneLimit: '∞',
    versucheHinweis: 'Eine andere Zahl startet eine neue Runde. ∞ heißt ohne Limit.',

    eingabe: 'Kreatur eingeben ...',
    raten: 'Raten',
    versuche: 'Versuch {n} von {max}',
    versucheOffen: 'Versuch {n}',
    schonGeraten: 'Die hattest du schon.',
    nichtGefunden: 'Keine Kreatur mit diesem Namen im Spiel.',

    legende: 'Grün getroffen · gelb teilweise oder nah dran · Pfeil zeigt zur Lösung',

    gewonnen: 'Erraten!',
    verloren: 'Aufgebraucht',
    loesungWar: 'Gesucht war',
    inVersuchen: 'in {n} Versuchen',
    inEinemVersuch: 'im ersten Versuch',
    neueRunde: 'Neue Runde',
    teilen: 'Ergebnis teilen',
    kopiert: 'In die Zwischenablage kopiert.',
    drops: 'Lässt fallen',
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

    katBiom: 'Biom',
    katFraktion: 'Fraktion',
    katTyp: 'Typ',
    katHealth: 'HP',
    katTempo: 'Tempo',
    katSchwaeche: 'Schwäche',
    katAngriff: 'Angriff',

    keine: 'keine',

    typBoss: 'Boss',
    typZaehmbar: 'Zähmbar',
    typPassiv: 'Passiv',
    typGegner: 'Gegner',
  },
  en: {
    titel: 'Valheimmonster',
    untertitel: 'Guess the creature by its properties',

    modusTag: 'Daily',
    modusEndlos: 'Endless',
    modusTagBeschreibung: 'One creature a day, the same for everyone.',
    modusEndlosBeschreibung: 'As many rounds as you like.',

    versucheFeld: 'Guesses',
    ohneLimit: '∞',
    versucheHinweis: 'Changing the number starts a new round. ∞ means no limit.',

    eingabe: 'Enter a creature ...',
    raten: 'Guess',
    versuche: 'Guess {n} of {max}',
    versucheOffen: 'Guess {n}',
    schonGeraten: 'Already guessed.',
    nichtGefunden: 'No creature with that name in the game.',

    legende: 'Green exact · yellow partial or close · arrow points to the answer',

    gewonnen: 'Got it!',
    verloren: 'Out of guesses',
    loesungWar: 'The answer was',
    inVersuchen: 'in {n} guesses',
    inEinemVersuch: 'on the first guess',
    neueRunde: 'New round',
    teilen: 'Share result',
    kopiert: 'Copied to clipboard.',
    drops: 'Drops',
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

    keine: 'none',

    typBoss: 'Boss',
    typZaehmbar: 'Tameable',
    typPassiv: 'Passive',
    typGegner: 'Hostile',
  },
} as const

type Key = keyof (typeof STRINGS)['de']

export function t(lang: Lang, key: Key, params?: Record<string, string | number>): string {
  let s: string = STRINGS[lang][key] ?? STRINGS.de[key]
  if (params) {
    for (const [name, wert] of Object.entries(params)) {
      s = s.replace('{' + name + '}', String(wert))
    }
  }
  return s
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
} as const

export function biomName(lang: Lang, key: string): string {
  return BIOME[key as keyof typeof BIOME]?.[lang] ?? key
}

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
} as const

export function faktionName(lang: Lang, key: string): string {
  return FAKTIONEN[key as keyof typeof FAKTIONEN]?.[lang] ?? key
}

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
} as const

export function schadenName(lang: Lang, key: string): string {
  return SCHADEN[key as keyof typeof SCHADEN]?.[lang] ?? key
}

/** Angriffsgruppen aus dem Datenbestand. */
const ANGRIFFE = {
  nahkampf: { de: 'Nahkampf', en: 'Melee' },
  fernkampf: { de: 'Fernkampf', en: 'Ranged' },
  flaeche: { de: 'Fläche', en: 'Area' },
} as const

export function angriffName(lang: Lang, key: string): string {
  return ANGRIFFE[key as keyof typeof ANGRIFFE]?.[lang] ?? key
}

export function typName(lang: Lang, typ: 'boss' | 'zaehmbar' | 'passiv' | 'gegner'): string {
  return t(
    lang,
    typ === 'boss'
      ? 'typBoss'
      : typ === 'zaehmbar'
        ? 'typZaehmbar'
        : typ === 'passiv'
          ? 'typPassiv'
          : 'typGegner',
  )
}
