# StoryVoice 1.7.1 – Bildschirm beim Vorlesen wach halten

Alle Dateien in das Stammverzeichnis des bestehenden GitHub-Pages-Repositories hochladen und gleichnamige Dateien ersetzen. Vorher Bibliothek sichern.

## Neu
- Im Buchplayer ist „Bildschirm während der Wiedergabe wach halten“ standardmäßig eingeschaltet.
- Nutzt die Screen Wake Lock API über HTTPS. Die Anfrage wird beim Drücken von ▶ gestartet.
- Bei Pause oder Stopp wird die Displaysperre wieder freigegeben.
- Bei sichtbarer App wird nach einer Unterbrechung versucht, die Sperre erneut anzufordern.
- Wahl wird lokal gespeichert; Status wird angezeigt.
- Bestehende Funktionen aus 1.7.0 einschließlich Audio-Import bleiben erhalten.

## Grenzen
Dies deaktiviert **nicht** die Android-Sicherheitssperre oder den manuellen Ein-/Aus-Knopf. Es verhindert nur, solange die App sichtbar ist und Android es erlaubt, dass das Display automatisch ausgeht. Höherer Akkuverbrauch. Für den Test auf dem Poco Energiesparmodus möglichst deaktivieren.

## Test
1. GitHub Pages öffnen, ggf. PWA komplett schließen und erneut öffnen.
2. Version 1.7.1 in Einstellungen kontrollieren.
3. Buch öffnen, Option aktiviert lassen, ▶ Vorlesen starten.
4. Einige Minuten ohne Berührung warten; Display sollte anbleiben.
5. Pause drücken: Display darf wieder automatisch ausgehen.
