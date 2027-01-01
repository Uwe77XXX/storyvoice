# StoryVoice 1.7.0 – Offline-Audioplayer (Zwischenversion)

Alle Dateien aus diesem ZIP ins Stammverzeichnis des bestehenden GitHub-Pages-Repositories hochladen, bestehende Dateien ersetzen. Bibliothek vorab über die vorhandene Exportfunktion sichern.

## Neu
- Pro Kapitel eigene MP3/M4A/OGG/WAV/WebM-Datei importieren.
- Audiodateien werden lokal im IndexedDB des Geräts gespeichert.
- Audio-Wiedergabe über HTMLAudioElement statt speechSynthesis, mit Media Session für Sperrbildschirm-Bedienelemente (soweit Browser/Android unterstützt).
- Kapitelwechsel, Pause, 15-Sekunden-Sprünge, gespeicherte Hörposition und automatischer Übergang zum nächsten Kapitel, falls dessen Audio vorhanden ist.
- Bestehender Vorlesemodus und Wissensbibliothek bleiben erhalten.

## Wichtig
Diese Zwischenversion erzeugt **keine Audiodateien aus Text**. Das ist mit der Browser-Systemstimme technisch nicht möglich. Für automatische Konvertierung ist ein gesonderter TTS-Dienst oder eine lokale Engine notwendig. GitHub Pages stellt keine serverseitige Sprachsynthese bereit. Es wurde bewusst kein unsicherer API-Schlüssel im Browser eingebaut.

## Test
1. GitHub Pages neu laden; in Einstellungen Version 1.7.0 prüfen.
2. Buch öffnen, Kapitel auswählen, Audiodatei importieren.
3. Wiedergabeart „Offline-Audio“ wählen und ▶ drücken.
4. Bildschirm sperren und Wiedergabe testen.
5. Alte Browserstimme im anderen Modus gegenprüfen.

Achtung: Audioblobs sind gerätegebunden und nicht im Bibliothek-JSON-Backup enthalten. Große Audiodateien benötigen ausreichend freien Gerätespeicher. Android kann auch HTML-Audio bei aggressiver Akkuoptimierung beenden; es gibt keine Garantie für alle Geräte.
