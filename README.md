# StoryVoice 1.1.1

Installierbare GitHub-Pages-Web-App für Geschichten und Lerntexte. Update der Version 1.1.

## Neu
- Grafisch aufgewertete Normalansicht, bisheriger Schlafmodus bleibt.
- Zwei Hintergrundklang-Quellen: dynamisch synthetisierte Klänge oder eigene echte Naturaufnahme (MP3/OGG/WAV).
- Eigene Aufnahme wird in IndexedDB lokal gespeichert und geloopt; **keine lizenzpflichtigen oder fremden Naturaufnahmen im Paket**.
- Sehr leise, nichtlineare Lautstärkekurve, variierende synthetische Geräusche, Musik-Nachlauf und Ausblenden.
- Erweiterte Stimmdiagnose mit allen vom Browser gelieferten Stimmen und Option, auch nicht-deutsche Stimmen aufzulisten.

## Installation
Alle sieben Dateien im Hauptverzeichnis des bestehenden GitHub-Repositories ersetzen. GitHub Pages: main / (root). Nach dem Deployment die Seite aktualisieren, ggf. PWA einmal schließen und erneut öffnen.

## Wichtig
Die App nutzt weiterhin Android-/Browser-System-TTS. Zusätzliche Piper-Stimmen sind noch nicht integriert. Eine echte Naturaufnahme muss der Nutzer selbst hochladen; damit werden keine ungeprüften Audiodateien verteilt. Bereits gespeicherte Geschichten werden im vorhandenen LocalStorage-Format weiterverwendet. Vor Updates Bibliothek sichern. Wiedergabe bei gesperrtem Bildschirm ist browserabhängig.
