# Pokédex

Ein interaktiver Pokédex für die Developer Academy. Du kannst Pokémon nach Namen suchen, nach Typ filtern und ihre Basiswerte, Fähigkeiten, Attacken und Entwicklungen ansehen. Die Oberfläche ist auf Englisch und verwendet HTML, CSS und JavaScript. Die Pokémon-Daten kommen aus der [PokéAPI](https://pokeapi.co/).

## Lokal starten

Öffne den Projektordner im Terminal und starte mit installiertem Python 3 einen lokalen Webserver.

```bash
python -m http.server 8000
```

Öffne anschließend [localhost auf Port 8000](http://localhost:8000). Die Anwendung startet über `index.html`. Für den Abruf aktueller Pokémon-Daten und Bilder ist eine Internetverbindung erforderlich.

## Bedienung

| Aktion               | So funktioniert sie                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pokémon entdecken    | Beim Start erscheinen 30 Karten mit Name, Nummer, Bild und Typen. Die Kartenfarbe richtet sich nach dem ersten Typ.                                                                   |
| Weitere Karten laden | **Load More** lädt bis zu 30 weitere Karten der aktuellen Ansicht. Währenddessen zeigt die Seite eine Ladeanzeige und sperrt den Button.                                              |
| Nach Namen suchen    | Gib mindestens drei Zeichen ein und drücke **Search** oder **Enter**. Auch Namensbestandteile wie `char` werden gefunden. Bei einer leeren Trefferliste erscheint **No match found.** |
| Nach Typ filtern     | Wähle im Feld **Type** einen Typ aus. Die Auswahl lässt sich mit der Namenssuche kombinieren.                                                                                         |
| Details öffnen       | Wähle eine Karte aus, um Bild, Größe, Gewicht und Basiswerte wie HP, Attack und Defense im Dialog zu sehen.                                                                           |
| Im Dialog navigieren | Wechsle mit den Dialogpfeilen oder mit **←** und **→** durch die geladenen Karten. Mit **Esc**, dem Schließen-Button oder einem Klick auf den Hintergrund schließt du den Dialog.     |

## Extras

- **Entwicklungen** sind im Detaildialog anklickbar und öffnen den zugehörigen Eintrag.
- **Fähigkeiten und Attacken** zeigen zusätzliche Beschreibungen beim Überfahren mit der Maus oder beim Fokussieren per Tastatur, sofern die PokéAPI Texte liefert.
- **Artbeschreibung und japanischer Name** ergänzen die Basiswerte, sofern die Angaben verfügbar sind.
- **Direktlinks** öffnen einen Pokémon-Eintrag, etwa mit `#/pokemon/bulbasaur` am Ende der Seitenadresse.

## Daten und Darstellung

Die Anwendung lädt die Daten eines Kartenblocks vollständig, bevor sie die Karten einfügt. Beim ersten Suchvorgang ohne Typfilter lädt sie den Namensindex. Den Steckbrief und die Entwicklungskette ruft sie erst beim Öffnen der Detailansicht ab.

API-Antworten werden während der Sitzung im Speicher wiederverwendet. Über `localStorage` kann der Browser die gespeicherten API-Daten bis zu 24 Stunden auch nach einem Neuladen der Seite nutzen.

Das Kartenraster ist bis 320 px ausgelegt und der Inhalt auf 1440 px begrenzt. Die Karten sind als Buttons in einer ungeordneten Liste umgesetzt. Buttons und Dialog haben zugängliche Beschriftungen. Solange der Dialog offen ist, bleibt der Hintergrund gesperrt.

## Projektstruktur

| Datei          | Aufgabe                                                   |
| -------------- | --------------------------------------------------------- |
| `index.html`   | Grundstruktur mit Suchformular, Kartenliste und Dialog    |
| `style.css`    | Layout, Typfarben, Hover-Effekte und responsive Ansichten |
| `api.js`       | PokéAPI-Abfragen, Aufbereitung der Daten und Cache        |
| `script.js`    | Laden, Suche, Filter sowie Öffnen und Steuern des Dialogs |
| `templates.js` | HTML-Vorlagen für Karten, Detailansicht und Rückmeldungen |
| `assets/`      | Logo und Pokéball-Grafik für Favicon und Ladeanzeige      |
