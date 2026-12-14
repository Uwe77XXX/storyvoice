# StoryVoice 1.3.0 – Piper-Testversion

GitHub-Pages-PWA auf Basis der funktionierenden Version 1.1.2. Bibliothek, Naturaufnahmen, Kapitel und Layout bleiben erhalten.

## Installation
Alle sieben Dateien im Repository-Hauptverzeichnis ersetzen. In GitHub Pages nach dem Commit die App neu laden, ggf. PWA komplett schließen und erneut öffnen. Die vorhandene Bibliothek bleibt im lokalen Browser-Speicher; vorsichtshalber vorher über „Bibliothek sichern“ exportieren.

## Test der neuen Stimmen
1. Internetverbindung herstellen, Einstellungen öffnen.
2. „Deutsche Stimmen suchen“ antippen.
3. Modell auswählen, zunächst eine kleine Low-Stimme (z. B. Thorsten low, sofern angeboten).
4. „Stimme herunterladen“ und dann „Piper testen“ antippen.
5. Falls die Hörprobe funktioniert, Sprachengine „Piper KI-Stimme“ auswählen und eine Geschichte starten.
6. Bei Fehlern zu „Android / Browser“ zurückschalten.

## Technischer Hinweis
Die experimentelle Bibliothek wird beim ersten Aufruf dynamisch von https://esm.sh/@mintplex-labs/piper-tts-web?bundle geladen. Piper-Sprachmodelle werden über die Bibliothek bezogen und im Browser gespeichert. Ein vollständig offline funktionierender **Erststart** ist deshalb nicht möglich. Die Piper-Funktion ist auf dem Zielgerät noch nicht getestet; die Verfügbarkeit des CDN-Moduls, die Modellliste, CORS, WebAssembly-Kompatibilität und Arbeitsspeicherbedarf müssen praktisch geprüft werden. Keine Sprachdaten werden für die Berechnung an einen eigenen StoryVoice-Server gesendet.

Quellen: https://github.com/Mintplex-Labs/piper-tts-web und https://github.com/rhasspy/piper-voices. Bitte jeweilige Modelllizenzen beachten.
