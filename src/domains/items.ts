import type { Benenner, Detail, Domaene } from '../core/domain.ts'
import type { Item, Lang, Rezept } from '../core/types.ts'
import { herkunftName, itemTypName, t } from '../i18n/strings.ts'
import { zahl } from './format.ts'

/**
 * Gegenstaende: Was ist es, woher kommt es, an welcher Station entsteht es,
 * woraus — und laesst es sich weiterverarbeiten? Dazu Gewicht, Stapelgroesse
 * und ob es durch ein Portal passt.
 *
 * Die Zutaten-Kachel markiert jede Zutat einzeln: Wer beim Eisenschwert Holz
 * richtig hat, sieht das am Holz.
 */

/** Station als Anzeigetext: "hand" heisst ohne Station. */
function stationName(id: string, lang: Lang, name: Benenner): string {
  return id === 'hand' ? t(lang, 'hand') : name(id)
}

/** "2× Holz, 20× Eisen" — die Zutaten eines Rezepts fuer die Aufloesung. */
function rezeptText(r: Rezept, lang: Lang, name: Benenner): string {
  const zutaten = r.zutaten.map((z) => z.menge + '× ' + name(z.item)).join(', ')
  return stationName(r.station, lang, name) + ': ' + zutaten
}

/** Lange Listen in der Aufloesung kappen, das Kabinett ist kein Lexikon. */
function gekuerzt(ids: string[], lang: Lang, name: Benenner, max = 12): string {
  const namen = ids.map(name)
  if (namen.length <= max) return namen.join(', ')
  return namen.slice(0, max).join(', ') + ' ' + t(lang, 'undWeitere', { n: namen.length - max })
}

export const ITEMS: Domaene<Item> = {
  id: 'items',
  datei: 'items.json',
  salz: 'items',
  kategorien: [
    {
      key: 'typ',
      art: 'einzel',
      wert: (i) => i.typ,
      anzeige: (i, lang) => [itemTypName(lang, i.typ)],
      label: (lang) => t(lang, 'katTyp'),
    },
    {
      key: 'herkunft',
      art: 'menge',
      wert: (i) => i.herkunft,
      anzeige: (i, lang) => i.herkunft.map((h) => herkunftName(lang, h)),
      label: (lang) => t(lang, 'katHerkunft'),
    },
    {
      key: 'stationen',
      art: 'menge',
      wert: (i) => i.stationen,
      anzeige: (i, lang, name) =>
        i.stationen.length > 0 ? i.stationen.map((s) => stationName(s, lang, name)) : [t(lang, 'keine')],
      label: (lang) => t(lang, 'katStation'),
    },
    {
      key: 'zutaten',
      art: 'menge',
      wert: (i) => i.zutaten,
      anzeige: (i, lang, name) => (i.zutaten.length > 0 ? i.zutaten.map(name) : [t(lang, 'keine')]),
      label: (lang) => t(lang, 'katZutaten'),
    },
    {
      key: 'weiter',
      art: 'einzel',
      wert: (i) => (i.weiter ? 'ja' : 'nein'),
      anzeige: (i, lang) => [t(lang, i.weiter ? 'ja' : 'nein')],
      label: (lang) => t(lang, 'katWeiter'),
    },
    {
      key: 'gewicht',
      art: 'zahl',
      wert: (i) => i.gewicht,
      anzeige: (i, lang) => [zahl(i.gewicht, lang)],
      label: (lang) => t(lang, 'katGewicht'),
    },
    {
      key: 'stapel',
      art: 'zahl',
      wert: (i) => i.stapel,
      anzeige: (i, lang) => [zahl(i.stapel, lang)],
      label: (lang) => t(lang, 'katStapel'),
    },
    {
      key: 'teleport',
      art: 'einzel',
      wert: (i) => (i.teleport ? 'ja' : 'nein'),
      anzeige: (i, lang) => [t(lang, i.teleport ? 'ja' : 'nein')],
      label: (lang) => t(lang, 'katTeleport'),
    },
  ],
  details: (i, lang, name) => {
    const zeilen: Detail[] = []
    for (const r of i.rezepte) zeilen.push({ label: t(lang, 'rezept'), text: rezeptText(r, lang, name) })
    if (i.drops.length > 0) zeilen.push({ label: t(lang, 'dropsVon'), text: gekuerzt(i.drops, lang, name) })
    if (i.verwendetIn.length > 0) {
      zeilen.push({ label: t(lang, 'verwendetIn'), text: gekuerzt(i.verwendetIn, lang, name) })
    }
    return zeilen
  },
}
