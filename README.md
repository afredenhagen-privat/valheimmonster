# Valheimmonster

Kreaturen-Ratespiel im Stil der Wordle-Ableger mit Eigenschaftsvergleich: Jeder
Tipp zeigt Kategorie für Kategorie, wie nah er an der gesuchten Valheim-Kreatur
liegt — Biom, Fraktion, Typ, Trefferpunkte, Tempo, Schwächen und Angriffsart.
Teil der privaten Monster-Spielereihe (Artenmonster, Städtemonster, ...), gleiche
Architektur, gleiche Farbwelt (Nachtkabinett), Tagesrätsel ohne Server, PWA.

## Spielregeln

Grün heißt getroffen, gelb teilweise (gemeinsames Biom, gemeinsame Schwäche,
Zahlenwert bis 25 % daneben), grau daneben. Der Pfeil an HP und Tempo zeigt zur
Lösung. Das Tagesrätsel ist für alle gleich und braucht keinen Server: Das Datum
ist der Zufallsseed.

## Daten

Die Werte kommen direkt aus den Valheim-Gamefiles: Die Kreaturen-Prefabs stecken
als Unity-Asset-Bundles unter `valheim_Data/StreamingAssets/SoftRef/Bundles/`,
per UnityPy gedumpt (HP, Resistenzen, Geschwindigkeiten, Drops, Angriffe), die
Enum-Bedeutungen (Faction, Biome, AttackType, DamageModifier) per dnfile aus
`assembly_valheim.dll`, die Namen aus der Localization-CSV in `resources.assets`.

`tools/build-data.mjs` kuratiert daraus `public/data/kreaturen.json` (Varianten
mit gleichem Anzeigenamen raus, Biome für Boss- und Dungeon-Kreaturen ergänzt).
Der Extraktions-Rohbestand liegt außerhalb des Repos (`../../valheim-kreaturen`),
weil er nur mit installiertem Spiel reproduzierbar ist — das fertige JSON ist
deshalb eingecheckt und wird von den Tests geprüft.

## Entwicklung

```
npm install
npm run dev        # Entwicklungsserver
npm test           # Kern- und Datentests
npm run build      # Typprüfung + Produktions-Build
npm run data       # kreaturen.json neu erzeugen (braucht den Extraktionsordner)
npm run icons      # PWA-Icons aus public/favicon.svg
```

Deploy: GitHub Pages über `.github/workflows/deploy.yml`, Basis-URL
`/valheimmonster/`.
