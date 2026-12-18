/**
 * Baut die drei Spieldateien unter public/data aus den extrahierten
 * Valheim-Gamefiles:
 *
 *   kreaturen.json  aus ../../valheim-kreaturen (eine JSON je Character-Prefab)
 *   items.json      aus ../../valheim-items (ItemDrops, Rezepte, Umwandlungen)
 *   bauteile.json   aus ../../valheim-items (PieceTables mit Komponenten)
 *
 * Die Extraktionsordner liegen nicht im Repo, weil sie nur mit installiertem
 * Spiel reproduzierbar sind — die fertigen JSONs werden deshalb eingecheckt.
 *
 * Aufruf: npm run data   (Pfade per KREATUREN_DIR / ITEMS_DIR uebersteuerbar)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const wurzel = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const kreaturenDir = process.env.KREATUREN_DIR ?? path.join(wurzel, '..', '..', 'valheim-kreaturen')
const itemsDir = process.env.ITEMS_DIR ?? path.join(wurzel, '..', '..', 'valheim-items')
const zielDir = path.join(wurzel, 'public', 'data')

const heute = new Date().toISOString().slice(0, 10)
const lies = (dir, datei) => JSON.parse(fs.readFileSync(path.join(dir, datei), 'utf-8'))

/** Anzeigenamen muessen je Sprache eindeutig sein, sonst ist das Raten mehrdeutig. */
function pruefeNamen(eintraege, was) {
  const doppelt = []
  for (const sprache of ['de', 'en']) {
    const gesehen = new Map()
    for (const e of eintraege) {
      const n = e.name[sprache]
      if (gesehen.has(n)) doppelt.push(`${sprache}: ${n} (${gesehen.get(n)} und ${e.id})`)
      gesehen.set(n, e.id)
    }
  }
  if (doppelt.length > 0) throw new Error(`${was}: doppelte Namen\n  ` + doppelt.join('\n  '))
}

function schreibe(datei, eintraege, extra = {}) {
  const daten = { meta: { builtAt: heute, anzahl: eintraege.length }, eintraege, ...extra }
  fs.mkdirSync(zielDir, { recursive: true })
  fs.writeFileSync(path.join(zielDir, datei), JSON.stringify(daten, null, 1), 'utf-8')
  console.log(eintraege.length + ' Eintraege -> ' + path.relative(wurzel, path.join(zielDir, datei)))
}

// ---------------------------------------------------------------------------
// Kreaturen
// ---------------------------------------------------------------------------

/*
 * Nicht jedes Character-Prefab ist eine ratbare Kreatur. Draussen bleiben
 * Varianten mit identischem Anzeigenamen (Draugr_Ranged heisst auch "Draugr"),
 * Jungtiere, Event- und Quest-Sonderformen sowie Technisches.
 */
const KREATUR_AUSSCHLUSS = new Set([
  'Asksvin_hatchling', 'Boar_piggy', 'Lox_Calf', 'Wolf_cub', 'Chicken', 'Hen',
  'Draugr_Ranged', 'GoblinArcher', 'Skeleton_NoArcher', 'Skeleton_Friendly',
  'DvergerAshlands', 'DvergerMageFire', 'DvergerMageIce', 'DvergerMageSupport', 'DvergerTest',
  'Charred_Archer_Fader', 'Charred_Melee_Fader', 'Charred_Melee_Dyrnwyn', 'Charred_Twitcher_Summoned',
  'Fenring_Cultist_Hildir', 'Fenring_Cultist_Hildir_nochest',
  'GoblinBruteBros', 'GoblinBruteBros_nochest', 'GoblinBrute_Hildir',
  'GoblinShaman_Hildir', 'GoblinShaman_Hildir_nochest',
  'Skeleton_Hildir', 'Skeleton_Hildir_nochest',
  'Troll_Summoned', 'Morgen_NonSleeping', 'Leech_cave',
  'BogWitchKvastur', 'Goblin_Gem', 'Mistile', 'Hive', 'TheHive',
  'TentaRoot', 'TrainingDummy',
])

/*
 * Biome, die nicht aus den SpawnListen kommen: Bosse (Altaere), Dungeon- und
 * Höhlenkreaturen. Bei Kreaturen, die die SpawnListen wegen Raid-Eintraegen
 * quer durch alle Biome fuehren (Draugr, Goblin, Skeleton, Seeker, Charred),
 * steht hier das Biom, in dem sie zuhause sind.
 */
const BIOM_KORREKTUR = {
  Bat: ['Mountain'],
  BlobFrost: ['Mountain'],
  BlobTar: ['Plains'],
  Bonemass: ['Swamp'],
  Charred_Archer: ['AshLands'],
  Charred_Mage: ['AshLands'],
  Charred_Melee: ['AshLands'],
  Dragon: ['Mountain'],
  Draugr: ['Swamp'],
  DvergerMage: ['Mistlands'],
  Eikthyr: ['Meadows'],
  Fader: ['AshLands'],
  Fenring_Cultist: ['Mountain'],
  Ghost: ['BlackForest'],
  Goblin: ['Plains'],
  GoblinKing: ['Plains'],
  GoblinShaman: ['Plains'],
  Morgen: ['AshLands'],
  Seeker: ['Mistlands'],
  SeekerQueen: ['Mistlands'],
  Skeleton: ['BlackForest', 'Swamp'],
  Skeleton_Poison: ['Swamp'],
  Ulv: ['Mountain'],
  gd_king: ['BlackForest'],
}

/** Horizontal/Vertical treffen im Nahkampf, Projectile fliegt, Area schlaegt rundum. */
const ANGRIFFSGRUPPE = {
  Horizontal: 'nahkampf',
  Vertical: 'nahkampf',
  Projectile: 'fernkampf',
  TriggerProjectile: 'fernkampf',
  Area: 'flaeche',
}

function baueKreaturen() {
  const namen = lies(kreaturenDir, '_namen.json')
  const kreaturen = []
  for (const datei of fs.readdirSync(kreaturenDir).sort()) {
    if (!datei.endsWith('.json') || datei.startsWith('_')) continue
    const j = lies(kreaturenDir, datei)
    if (KREATUR_AUSSCHLUSS.has(j.prefab)) continue

    const char = j.components.Humanoid ?? j.components.Character
    if (!char) continue

    const biome = BIOM_KORREKTUR[j.prefab] ?? j.biome ?? []
    if (biome.length === 0) {
      console.warn('Kreatur ohne Biom uebersprungen:', j.prefab)
      continue
    }
    const name = namen[char.m_name]
    if (!name) {
      console.warn('Kreatur ohne Namen uebersprungen:', j.prefab, char.m_name)
      continue
    }

    const mt = j.mobtyp ?? {}
    const angriffe = [...new Set((j.attacks_resolved ?? []).map((a) => ANGRIFFSGRUPPE[a.attack_typ]).filter(Boolean))]

    kreaturen.push({
      id: j.prefab,
      name,
      biome: [...biome].sort(),
      faction: mt.faction,
      // Wer keinen einzigen Angriff mitbringt (Hirsch, Hase), ist passiv:
      // das Spiel kennt keine Flucht-Flagge, aber Wehrlosigkeit steht in den Daten.
      typ: mt.boss ? 'boss' : mt.zaehmbar ? 'zaehmbar' : angriffe.length === 0 ? 'passiv' : 'gegner',
      health: char.m_health,
      speed: (j.bewegung ?? {}).runSpeed ?? 0,
      weaknesses: j.schwaechen ?? [],
      attacks: angriffe.sort(),
      drops: (j.drops_resolved ?? []).map((d) => d.item).filter(Boolean),
    })
  }
  pruefeNamen(kreaturen, 'Kreaturen')
  return kreaturen
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

/** ItemDrop.ItemData.ItemType (aus assembly_valheim.dll) auf die Spieltypen. */
const ITEM_TYP = {
  1: 'material',
  2: 'verbrauch',
  3: 'einhand',
  4: 'bogen',
  5: 'schild',
  6: 'helm',
  7: 'brust',
  9: 'munition',
  11: 'beine',
  13: 'trophaee',
  14: 'zweihand',
  15: 'fackel',
  16: 'sonstiges',
  17: 'umhang',
  18: 'nutz',
  19: 'werkzeug',
  21: 'fisch',
  22: 'zweihand',
  23: 'munition',
  24: 'schmuck',
}

/*
 * Was nicht in den Pool gehoert: Frisuren, Trophaeen (57 Stueck mit identischen
 * Werten), Feuerwerk und die Festmahl-Platzhalter, alte Vorgaengerfassungen
 * (Flametal vor dem Ashlands-Update), Cheat- und Testgegenstaende sowie
 * Zwischenstufen, die es nur als Rezept-Ergebnis gibt.
 */
const ITEM_AUSSCHLUSS_TYPEN = new Set(['trophaee', 'fisch'])
const ITEM_AUSSCHLUSS = new Set([
  'Flametal', 'FlametalOre', 'SwordIronFire', 'Tankard_dvergr', 'CapeTest', 'PlayerUnarmed',
  'SledgeCheat', 'SwordCheat', 'TorchMist', 'Feaster', 'FishAnglerRaw', 'MushroomBlue',
  'FishRaw', 'Catapult_ammo', 'chest_hildir1', 'chest_hildir2', 'chest_hildir3',
  'HildirKey_forestcrypt', 'HildirKey_mountaincave', 'HildirKey_plainsfortress',
  'SwordDyrnwyn_broken', 'BombSiege', 'StoneRock',
])
const ITEM_AUSSCHLUSS_MUSTER = [/^FeastPlaceholder/, /^Feast.*_Material$/, /^FireworksRocket/, /^Hair/, /^Beard/]

/*
 * Die deutsche Lokalisierung nennt manche Paare gleich (Harz fuer Resin und
 * Sap, Irrlicht fuer Wisp und Demister). Das Spiel braucht eindeutige Namen.
 */
const NAME_KORREKTUR = {
  Sap: { de: 'Baumsaft' },
  Demister: { de: 'Irrlichtlaterne' },
}

/** Was Haldor und die Sumpfhexe verkaufen — in den Gamefiles steht das nur im Haendler-Prefab. */
const HAENDLER = new Set([
  'BeltStrength', 'HelmetYule', 'HelmetDverger', 'YmirRemains', 'FishingRod', 'FishingBait',
  'Thunderstone', 'ChickenEgg', 'BarrelRings', 'HelmetHat1', 'ArmorDress1',
])

/** Pflueckbares und Fundgut, das weder Drop noch Rezept ist. */
const GEFUNDEN = new Set([
  'Amber', 'AmberPearl', 'Ruby', 'Coins', 'SilverNecklace', 'DragonEgg', 'AsksvinEgg',
  'Wood', 'Stone', 'Flint', 'Resin', 'Feathers', 'Raspberry', 'Blueberries', 'Cloudberry',
  'Mushroom', 'MushroomYellow', 'MushroomMagecap', 'MushroomJotunPuffs', 'MushroomSmokePuff',
  'Thistle', 'Dandelion', 'Honey', 'Turnip', 'Carrot', 'Onion', 'Barley', 'Flax', 'Vineberry',
  'BeechSeeds', 'FirCone', 'PineCone', 'Acorn', 'CarrotSeeds', 'TurnipSeeds', 'OnionSeeds',
  'FineWood', 'RoundLog', 'ElderBark', 'Blackwood', 'YggdrasilWood', 'Crystal', 'Obsidian',
  'Silver', 'CopperOre', 'TinOre', 'IronScrap', 'BlackMetalScrap', 'FlametalOreNew', 'Grausten',
  'BlackMarble', 'Tar', 'Guck', 'AncientSeed', 'DragonTear', 'CryptKey', 'DvergrKey',
  'Sap', 'Eitr', 'SoftTissue', 'CelestialFeather', 'FishingBaitCave', 'VineGreenSeeds', 'VineberrySeeds',
  'Bell', 'BellFragment', 'DvergrKeyFragment', 'BoneFragments', 'SurtlingCore', 'BlackCore',
  'DyrnwynBladeFragment', 'DyrnwynHiltFragment', 'DyrnwynTipFragment', 'Ironpit', 'Chain',
  'MushroomBzerker', 'MushroomFly', 'Fiddleheadfern', 'AskHide', 'Pukeberries',
])

function baueItems(kreaturen) {
  const rohItems = lies(itemsDir, 'items.json')
  const rezepte = lies(itemsDir, 'rezepte.json')
  const umwandlungen = lies(itemsDir, 'umwandlungen.json')
  const bauteileRoh = lies(itemsDir, 'bauteile.json').bauteile
  const lok = lies(itemsDir, 'lokalisierung.json')

  const roh = new Map(rohItems.map((i) => [i.prefab, i]))
  const bauteilName = new Map(bauteileRoh.map((b) => [b.prefab, lok[b.piece.m_name]]))

  /** Anzeigename eines Items — undefined, wenn die Lokalisierung ihn nicht kennt. */
  const itemName = (id) => {
    const i = roh.get(id)
    return i ? lok[i.shared.m_name] : undefined
  }

  // Rezepte je Ergebnis-Item, nur die eingeschalteten.
  const rezepteJeItem = new Map()
  for (const r of rezepte) {
    if (!r.enabled || !r.item) continue
    const liste = rezepteJeItem.get(r.item) ?? []
    liste.push({
      station: r.craftingStation ?? 'hand',
      level: r.minStationLevel,
      zutaten: r.resources.filter((x) => x.item).map((x) => ({ item: x.item, menge: x.amount })),
    })
    rezepteJeItem.set(r.item, liste)
  }
  // Umwandlungen (Schmelze, Kochstation, Fermenter) zaehlen ebenfalls als Rezept.
  for (const u of umwandlungen) {
    if (!u.from || !u.to) continue
    const liste = rezepteJeItem.get(u.to) ?? []
    liste.push({ station: u.station, level: 1, zutaten: [{ item: u.from, menge: 1 }] })
    rezepteJeItem.set(u.to, liste)
  }

  // Wo wird ein Item verbaut? Items, Bauteile und Umwandlungen.
  const verwendetIn = new Map()
  const merke = (zutat, ziel) => {
    const s = verwendetIn.get(zutat) ?? new Set()
    s.add(ziel)
    verwendetIn.set(zutat, s)
  }
  for (const [ziel, liste] of rezepteJeItem) for (const r of liste) for (const z of r.zutaten) merke(z.item, ziel)
  for (const b of bauteileRoh) {
    if (BAUTEIL_AUSSCHLUSS.has(b.prefab) || b.tabelle === '_FeasterPieceTable') continue
    for (const x of b.piece.m_resources) if (x.item) merke(x.item, b.prefab)
  }

  // Wer laesst es fallen? Nur Kreaturen, die selbst im Spiel sind.
  const dropsVon = new Map()
  for (const k of kreaturen) {
    for (const d of new Set(k.drops)) {
      const s = dropsVon.get(d) ?? []
      s.push(k.id)
      dropsVon.set(d, s)
    }
  }

  // Der Pool: alles, was irgendwo vorkommt — als Ergebnis, Zutat, Drop, Fund oder Ware.
  const kandidaten = new Set([
    ...rezepteJeItem.keys(),
    ...verwendetIn.keys(),
    ...dropsVon.keys(),
    ...GEFUNDEN,
    ...HAENDLER,
  ])

  const items = []
  const referenziert = new Set()
  const namenKreaturen = new Map()
  for (const id of [...kandidaten].sort()) {
    const i = roh.get(id)
    if (!i) continue
    const name = { ...itemName(id), ...NAME_KORREKTUR[id] }
    if (!name.en) continue
    const typ = ITEM_TYP[i.shared.m_itemType]
    if (!typ || ITEM_AUSSCHLUSS_TYPEN.has(typ)) continue
    if (ITEM_AUSSCHLUSS.has(id) || ITEM_AUSSCHLUSS_MUSTER.some((m) => m.test(id))) continue
    if (i.shared.m_questItem) continue

    const rez = rezepteJeItem.get(id) ?? []
    const herkunft = []
    if (rez.length > 0) herkunft.push('gecraftet')
    if (dropsVon.has(id) || GEFUNDEN.has(id) || (rez.length === 0 && !HAENDLER.has(id))) herkunft.push('gefunden')
    if (HAENDLER.has(id)) herkunft.push('gekauft')

    const stationen = [...new Set(rez.map((r) => r.station))].sort()
    const zutaten = [...new Set(rez.flatMap((r) => r.zutaten.map((z) => z.item)))].sort()
    const verwendung = [...(verwendetIn.get(id) ?? [])].sort()

    for (const x of [...stationen, ...zutaten, ...verwendung]) referenziert.add(x)
    for (const k of dropsVon.get(id) ?? []) namenKreaturen.set(k, kreaturen.find((x) => x.id === k).name)

    items.push({
      id,
      name,
      typ,
      herkunft,
      stationen,
      zutaten,
      weiter: verwendung.length > 0,
      gewicht: Math.round(i.shared.m_weight * 10) / 10,
      stapel: i.shared.m_maxStackSize,
      teleport: Boolean(i.shared.m_teleportable),
      rezepte: rez,
      verwendetIn: verwendung,
      drops: dropsVon.get(id) ?? [],
    })
  }

  // Namen fuer alles, was in Kacheln oder Aufloesung nur als Id vorkommt.
  const namen = Object.fromEntries(namenKreaturen)
  for (const id of referenziert) {
    const n = itemName(id) ?? bauteilName.get(id)
    if (n) namen[id] = n
    else if (id !== 'hand') console.warn('Item: kein Name fuer', id)
  }
  // Zutaten ohne Namen (Hildir-Truhen, technische Prefabs) fallen aus den Mengen raus.
  for (const it of items) {
    it.zutaten = it.zutaten.filter((z) => namen[z])
    it.verwendetIn = it.verwendetIn.filter((z) => namen[z])
    for (const r of it.rezepte) r.zutaten = r.zutaten.filter((z) => namen[z.item])
    it.weiter = it.verwendetIn.length > 0
  }
  pruefeNamen(items, 'Items')
  return { items, namen, itemName }
}

// ---------------------------------------------------------------------------
// Bauteile
// ---------------------------------------------------------------------------

/** Piece.PieceCategory des Hammers; Hacke und Kultivator haben eigene Kategorien. */
const BAUTEIL_KATEGORIE = {
  0: 'sonstiges',
  1: 'handwerk',
  2: 'bau',
  3: 'steinbau',
  4: 'moebel',
}

/** WearNTear.MaterialType aus assembly_valheim.dll. */
const BAUART = ['holz', 'stein', 'eisen', 'hartholz', 'marmor', 'aschstein', 'uralt']

/** Aus den Komponenten eines Bauteils wird seine Funktion abgeleitet. */
const FUNKTION = {
  Fireplace: 'feuer',
  Container: 'lager',
  Bed: 'bett',
  Door: 'tuer',
  CraftingStation: 'station',
  StationExtension: 'erweiterung',
  Plant: 'pflanze',
  Chair: 'sitz',
  Smelter: 'verarbeitung',
  CookingStation: 'verarbeitung',
  Fermenter: 'verarbeitung',
  Beehive: 'verarbeitung',
  SapCollector: 'verarbeitung',
  Incinerator: 'verarbeitung',
  TeleportWorld: 'portal',
  Sign: 'schild',
  MapTable: 'karte',
  Ship: 'fahrzeug',
  Vagon: 'fahrzeug',
  Catapult: 'verteidigung',
  Turret: 'verteidigung',
  Trap: 'verteidigung',
  ShieldGenerator: 'verteidigung',
  PrivateArea: 'verteidigung',
  TerrainOp: 'gelaende',
  ItemStand: 'ablage',
  ArmorStand: 'ablage',
}

/*
 * Draussen bleiben: das Reparatur-Werkzeug, gespiegelte Zwillinge mit gleichem
 * Namen (Grausten-Dachecken, waagerechter Objektstaender), die Stein-Ablage
 * von Hacke und Hammer sowie alles, was das Spiel selbst abgeschaltet hat
 * (Julschmuck).
 */
const BAUTEIL_AUSSCHLUSS = new Set([
  'piece_repair', 'itemstandh', 'piece_grausten_roof_45_corner2', 'piece_grausten_roof_45_arch_corner2',
  'Placeable_Stone', 'Placeable_HardRock',
])

function baueBauteile(itemNamen) {
  const rohItems = lies(itemsDir, 'items.json')
  const { bauteile: rohBauteile } = lies(itemsDir, 'bauteile.json')
  const lok = lies(itemsDir, 'lokalisierung.json')
  const roh = new Map(rohItems.map((i) => [i.prefab, i]))
  const bauteilName = new Map(rohBauteile.map((b) => [b.prefab, lok[b.piece.m_name]]))

  const bauteile = []
  const referenziert = new Set()
  for (const b of rohBauteile) {
    if (b.tabelle === '_FeasterPieceTable') continue
    if (BAUTEIL_AUSSCHLUSS.has(b.prefab) || !b.piece.m_enabled) continue
    const name = lok[b.piece.m_name]
    if (!name || !name.en) continue

    let kategorie
    if (b.tabelle === '_HoePieceTable') kategorie = 'gelaende'
    else if (b.tabelle === '_CultivatorPieceTable') kategorie = b.extras.Plant ? 'anbau' : 'gelaende'
    else kategorie = BAUTEIL_KATEGORIE[b.piece.m_category]
    if (!kategorie) continue

    const wnt = b.extras.WearNTear
    const rezept = b.piece.m_resources.filter((x) => x.item).map((x) => ({ item: x.item, menge: x.amount }))
    const materialien = [...new Set(rezept.map((r) => r.item))].sort()
    const station = b.piece.m_craftingStation ?? 'keine'
    const funktionen = [...new Set(Object.keys(b.extras).map((k) => FUNKTION[k]).filter(Boolean))].sort()

    for (const x of [...materialien, station]) referenziert.add(x)

    bauteile.push({
      id: b.prefab,
      name,
      kategorie,
      station,
      materialien,
      bauart: wnt ? BAUART[wnt.m_materialType] : 'keine',
      haltbarkeit: wnt ? Math.round(wnt.m_health) : 0,
      komfort: b.piece.m_comfort,
      funktionen,
      rezept,
    })
  }

  const namen = {}
  for (const id of referenziert) {
    const i = roh.get(id)
    const n = (i && lok[i.shared.m_name]) ?? itemNamen[id] ?? bauteilName.get(id)
    if (n) namen[id] = n
    else if (id !== 'keine') console.warn('Bauteil: kein Name fuer', id)
  }
  pruefeNamen(bauteile, 'Bauteile')
  return { bauteile, namen }
}

// ---------------------------------------------------------------------------

const kreaturen = baueKreaturen()
const { items, namen: itemNamen, itemName } = baueItems(kreaturen)

// Die Drops der Kreaturen brauchen Namen fuer die Aufloesung; was keinen hat
// (Technisches wie Spawner-Prefabs), faellt aus der Liste.
const kreaturNamen = {}
for (const k of kreaturen) {
  k.drops = [...new Set(k.drops)].filter((d) => itemName(d))
  for (const d of k.drops) kreaturNamen[d] = itemName(d)
}
schreibe('kreaturen.json', kreaturen, { namen: kreaturNamen })
schreibe('items.json', items, { namen: itemNamen })

const { bauteile, namen: bauteilNamen } = baueBauteile(itemNamen)
schreibe('bauteile.json', bauteile, { namen: bauteilNamen })
