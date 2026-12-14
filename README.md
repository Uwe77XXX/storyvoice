# StoryVoice 1.3.2 – Versionsanzeige und Aktualisierungsprüfung

## Neu
- In **Einstellungen** wird die installierte Versionsnummer **1.3.2** und das Build-Datum angezeigt.
- „Auf neue Version prüfen“ fragt die auf GitHub Pages veröffentlichte index.html ohne Browsercache ab.
- „App neu laden“ aktualisiert die Ansicht. Service-Worker-Cache wurde auf v1-3-2 angehoben.
- Bibliothek, Kapitel, MP3-Klänge und bisherige Stimmenfunktion bleiben aus Version 1.3.1 erhalten.

## Bekannte Einschränkung
**Piper ist noch nicht repariert.** Der ONNX-WASM-Import über Cloudflare kann weiterhin mit `no available backend found` scheitern. Eine zuverlässige Reparatur benötigt passende lokale Runtime-Binaries und eine neu gebündelte Piper-Bibliothek. Bis dahin Android/Browser als Sprachengine verwenden.

## GitHub-Upload
ZIP entpacken und alle sieben Dateien in das Hauptverzeichnis des bestehenden GitHub-Repositories hochladen. Bestehende Dateien ersetzen und committen. Anschließend die App neu öffnen und unter Einstellungen die Versionsnummer prüfen. Bibliothek vor Updates sichern.
