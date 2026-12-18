# Valheimmonster

Ratespiel im Stil der Wordle-Ableger mit Eigenschaftsvergleich, in drei
Spielmodi: Jeder Tipp zeigt Kategorie für Kategorie, wie nah er an der
gesuchten Valheim-Kreatur, am gesuchten Gegenstand oder Bauteil liegt.
Teil der privaten Monster-Spielereihe (Artenmonster, Städtemonster, ...),
gleiche Architektur, gleiche Farbwelt (Nachtkabinett), Tagesrätsel ohne
Server, PWA.

## Spielregeln

Grün heißt getroffen, gelb teilweise (gemeinsames Biom, gemeinsame Zutat,
Zahlenwert bis 25 % daneben), grau daneben. Der Pfeil an Zahlen zeigt zur
Lösung. In Mengen-Kacheln (Zutaten, Materialien, Biome) ist jedes Element
einzeln markiert: Wer beim Eisenschwert Holz richtig hat, sieht das am Holz.
Das Tagesrätsel ist für alle gleich und braucht keinen Server: Das Datum ist
der Zufallsseed, je Modus mit eigenem Salz.

| Modus | Kategorien |
| --- | --- |
| Kreaturen | Biom, Fraktion, Typ, HP, Tempo, Schwäche, Angriff |
| Items | Typ, Herkunft (gecraftet/gefunden/gekauft), Station, Zutaten, Zutat für anderes, Gewicht, Stapel, Portal |
| Bauteile | Kategorie, Station, Material, Bauart, Haltbarkeit, Komfort, Funktion |

## Daten

Die Werte kommen direkt aus den Valheim-Gamefiles: Kreaturen-, Item- und
Bauteil-Prefabs stecken als Unity-Asset-Bundles unter
`valheim_Data/StreamingAssets/SoftRef/Bundles/`, per UnityPy gedumpt
(Character, ItemDrop, Piece, WearNTear, Smelter, CookingStation, Fermenter,
die Recipe-Assets und die vier PieceTables), die Enum-Bedeutungen (ItemType,
PieceCategory, MaterialType, Faction, Biome) per dnfile aus
`assembly_valheim.dll`, die Namen aus der Localization-CSV in
`resources.assets`.

`tools/build-data.mjs` kuratiert daraus die drei Dateien unter `public/data`:

- `kreaturen.json`: Varianten mit gleichem Anzeigenamen raus, Biome für
  Boss- und Dungeon-Kreaturen ergänzt.
- `items.json`: alles, was als Rezept-Ergebnis, Zutat, Drop, Fund oder Ware
  vorkommt; ohne Trophäen, Frisuren, Fische und Testgegenstände. Herkunft
  aus Rezepten, Umwandlungen, Kreaturen-Drops und einer Fundgut-Liste.
- `bauteile.json`: Hammer, Hacke und Kultivator; ohne Reparieren, gespiegelte
  Zwillinge und abgeschalteten Julschmuck.

Der Extraktions-Rohbestand liegt außerhalb des Repos (`../../valheim-kreaturen`
und `../../valheim-items`, letzterer mit dem Skript `extract_items_pieces.py`),
weil er nur mit installiertem Spiel reproduzierbar ist — die fertigen JSONs
sind deshalb eingecheckt und werden von den Tests geprüft.

## Entwicklung

```
npm install
npm run dev        # Entwicklungsserver
npm test           # Kern- und Datentests
npm run build      # Typprüfung + Produktions-Build
npm run data       # die drei JSONs neu erzeugen (braucht die Extraktionsordner)
npm run icons      # PWA-Icons aus public/favicon.svg
```

Deploy: GitHub Pages über `.github/workflows/deploy.yml`, Basis-URL
`/valheimmonster/`.
