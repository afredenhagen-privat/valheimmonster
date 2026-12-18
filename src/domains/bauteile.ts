import type { Domaene } from '../core/domain.ts'
import type { Bauteil } from '../core/types.ts'
import { bauartName, bauteilKategorieName, funktionName, t } from '../i18n/strings.ts'
import { zahl } from './format.ts'

/**
 * Bauteile: Kategorie aus dem Baumenue, noetige Station, Materialien (jedes
 * einzeln markiert), Bauart nach WearNTear, Haltbarkeit, Komfort und die aus
 * den Komponenten abgeleitete Funktion.
 */
export const BAUTEILE: Domaene<Bauteil> = {
  id: 'bauteile',
  datei: 'bauteile.json',
  salz: 'bauteile',
  kategorien: [
    {
      key: 'kategorie',
      art: 'einzel',
      wert: (b) => b.kategorie,
      anzeige: (b, lang) => [bauteilKategorieName(lang, b.kategorie)],
      label: (lang) => t(lang, 'katKategorie'),
    },
    {
      key: 'station',
      art: 'einzel',
      wert: (b) => b.station,
      anzeige: (b, lang, name) => [b.station === 'keine' ? t(lang, 'keine') : name(b.station)],
      label: (lang) => t(lang, 'katStation'),
    },
    {
      key: 'materialien',
      art: 'menge',
      wert: (b) => b.materialien,
      anzeige: (b, lang, name) => (b.materialien.length > 0 ? b.materialien.map(name) : [t(lang, 'keine')]),
      label: (lang) => t(lang, 'katMaterial'),
    },
    {
      key: 'bauart',
      art: 'einzel',
      wert: (b) => b.bauart,
      anzeige: (b, lang) => [b.bauart === 'keine' ? t(lang, 'keine') : bauartName(lang, b.bauart)],
      label: (lang) => t(lang, 'katBauart'),
    },
    {
      key: 'haltbarkeit',
      art: 'zahl',
      wert: (b) => b.haltbarkeit,
      anzeige: (b, lang) => [zahl(b.haltbarkeit, lang)],
      label: (lang) => t(lang, 'katHaltbarkeit'),
    },
    {
      key: 'komfort',
      art: 'zahl',
      wert: (b) => b.komfort,
      anzeige: (b, lang) => [zahl(b.komfort, lang)],
      label: (lang) => t(lang, 'katKomfort'),
    },
    {
      key: 'funktionen',
      art: 'menge',
      wert: (b) => b.funktionen,
      anzeige: (b, lang) =>
        b.funktionen.length > 0 ? b.funktionen.map((f) => funktionName(lang, f)) : [t(lang, 'keine')],
      label: (lang) => t(lang, 'katFunktion'),
    },
  ],
  details: (b, lang, name) =>
    b.rezept.length > 0
      ? [{ label: t(lang, 'rezept'), text: b.rezept.map((z) => z.menge + '× ' + name(z.item)).join(', ') }]
      : [],
}
