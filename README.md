# StoryVoice 1.1.2 – GitHub Pages

Korrekturupdate auf Basis von 1.1.1. Alle sieben Dateien in das bestehende Repository hochladen und ersetzen.

## Änderungen
- Eigene Naturaufnahme wird unabhängig von der Auswahl „Geräusch“ abgespielt.
- Audio-Test mit eigener Status-/Fehleranzeige.
- Lautstärke 0–100 %, angepasste Kennlinie für leise und lautere Wiedergabe.
- Mobilansicht der Dateiauswahl überarbeitet.
- Service-Worker-Cache aktualisiert.

## Test
1. Klangquelle „Echte Naturaufnahme“ wählen, Audiodatei importieren, „Klang testen“ drücken.
2. Für künstliche Klänge „Dynamisch erzeugte Klänge“ wählen und unter „Geräusch“ etwas anderes als „Aus“ auswählen.
3. Auf die Statusmeldung unter dem Lautstärkeregler achten.

Hinweis: Sehr große Dateien (z. B. 167 MB) können je nach Gerät und Browserspeicher problematisch sein. Die App speichert die Datei in IndexedDB und spielt sie über eine Blob-URL ab. Eine vollständige Android-Laufzeitprüfung ist noch erforderlich.

Vor einem Update: Bibliothek sichern.
