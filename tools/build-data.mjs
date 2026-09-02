/**
 * Baut public/data/kreaturen.json aus den extrahierten Valheim-Gamefiles.
 *
 * Quelle ist der Ordner mit den per UnityPy gedumpten Kreaturen-JSONs
 * (eine Datei je Prefab plus _namen.json aus der Localization des Spiels).
 * Der liegt nicht im Repo, weil er nur mit installiertem Spiel reproduzierbar
 * ist — das fertige kreaturen.json wird deshalb eingecheckt.
 *
 * Aufruf: npm run data   (Pfad per KREATUREN_DIR uebersteuerbar)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const wurzel = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const quelle = process.env.KREATUREN_DIR ?? path.join(wurzel, '..', '..', 'valheim-kreaturen')
const ziel = path.join(wurzel, 'public', 'data', 'kreaturen.json')

/*
 * Nicht jedes Character-Prefab ist eine ratbare Kreatur. Draussen bleiben
 * Varianten mit identischem Anzeigenamen (Draugr_Ranged heisst auch "Draugr"),
 * Jungtiere, Event- und Quest-Sonderformen sowie Technisches.
 */
const AUSSCHLUSS = new Set([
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

const namen = JSON.parse(fs.readFileSync(path.join(quelle, '_namen.json'), 'utf-8'))

const kreaturen = []
for (const datei of fs.readdirSync(quelle).sort()) {
  if (!datei.endsWith('.json') || datei.startsWith('_')) continue
  const j = JSON.parse(fs.readFileSync(path.join(quelle, datei), 'utf-8'))
  if (AUSSCHLUSS.has(j.prefab)) continue

  const char = j.components.Humanoid ?? j.components.Character
  if (!char) continue

  const biome = BIOM_KORREKTUR[j.prefab] ?? j.biome ?? []
  if (biome.length === 0) {
    console.warn('ohne Biom uebersprungen:', j.prefab)
    continue
  }

  const name = namen[char.m_name]
  if (!name) {
    console.warn('ohne Namen uebersprungen:', j.prefab, char.m_name)
    continue
  }

  const mt = j.mobtyp ?? {}
  const angriffe = [
    ...new Set(
      (j.attacks_resolved ?? [])
        .map((a) => ANGRIFFSGRUPPE[a.attack_typ])
        .filter(Boolean),
    ),
  ]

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

// Doppelte Anzeigenamen waeren im Spiel nicht zu unterscheiden — hart abbrechen.
for (const sprache of ['de', 'en']) {
  const gesehen = new Map()
  for (const k of kreaturen) {
    const n = k.name[sprache]
    if (gesehen.has(n)) throw new Error(`Doppelter Name (${sprache}): ${n} (${gesehen.get(n)} und ${k.id})`)
    gesehen.set(n, k.id)
  }
}

const daten = {
  meta: { builtAt: new Date().toISOString().slice(0, 10), anzahl: kreaturen.length },
  kreaturen,
}
fs.mkdirSync(path.dirname(ziel), { recursive: true })
fs.writeFileSync(ziel, JSON.stringify(daten, null, 1), 'utf-8')
console.log(kreaturen.length + ' Kreaturen -> ' + path.relative(wurzel, ziel))
