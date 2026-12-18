import type { Domaene } from '../core/domain.ts'
import type { Kreatur } from '../core/types.ts'
import { angriffName, biomName, faktionName, schadenName, t, typName } from '../i18n/strings.ts'
import { zahl } from './format.ts'

/**
 * Der urspruengliche Modus: Kreaturen nach Biom, Fraktion, Typ, HP, Tempo,
 * Schwaechen und Angriffsart.
 */
export const KREATUREN: Domaene<Kreatur> = {
  id: 'kreaturen',
  datei: 'kreaturen.json',
  // Leer, damit das Tagesraetsel des ersten Modus dasselbe bleibt wie vor der Erweiterung.
  salz: '',
  kategorien: [
    {
      key: 'biome',
      art: 'menge',
      wert: (k) => k.biome,
      anzeige: (k, lang) => k.biome.map((b) => biomName(lang, b)),
      label: (lang) => t(lang, 'katBiom'),
    },
    {
      key: 'faction',
      art: 'einzel',
      wert: (k) => k.faction,
      anzeige: (k, lang) => [faktionName(lang, k.faction)],
      label: (lang) => t(lang, 'katFraktion'),
    },
    {
      key: 'typ',
      art: 'einzel',
      wert: (k) => k.typ,
      anzeige: (k, lang) => [typName(lang, k.typ)],
      label: (lang) => t(lang, 'katTyp'),
    },
    {
      key: 'health',
      art: 'zahl',
      wert: (k) => k.health,
      anzeige: (k, lang) => [zahl(k.health, lang)],
      label: (lang) => t(lang, 'katHealth'),
    },
    {
      key: 'speed',
      art: 'zahl',
      wert: (k) => k.speed,
      anzeige: (k, lang) => [zahl(k.speed, lang)],
      label: (lang) => t(lang, 'katTempo'),
    },
    {
      key: 'weaknesses',
      art: 'menge',
      wert: (k) => k.weaknesses,
      anzeige: (k, lang) =>
        k.weaknesses.length > 0 ? k.weaknesses.map((w) => schadenName(lang, w)) : [t(lang, 'keine')],
      label: (lang) => t(lang, 'katSchwaeche'),
    },
    {
      key: 'attacks',
      art: 'menge',
      wert: (k) => k.attacks,
      anzeige: (k, lang) => (k.attacks.length > 0 ? k.attacks.map((a) => angriffName(lang, a)) : [t(lang, 'keine')]),
      label: (lang) => t(lang, 'katAngriff'),
    },
  ],
  details: (k, lang, name) =>
    k.drops.length > 0 ? [{ label: t(lang, 'drops'), text: k.drops.map(name).join(', ') }] : [],
}
