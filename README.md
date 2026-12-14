# StoryVoice 1.0 – GitHub-PWA

Kostenlose Vorlese-App für Geschichten und Lerntexte. Kein Backend, kein API-Schlüssel, keine Konten.

## GitHub Pages veröffentlichen
1. ZIP entpacken und **alle Dateien aus dem Ordner `storyvoice`** ins Stammverzeichnis eines neuen öffentlichen GitHub-Repositories hochladen.
2. GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.
3. Nach Veröffentlichung die angezeigte HTTPS-Adresse öffnen. In Chrome über das Browsermenü **Zum Startbildschirm hinzufügen** bzw. **App installieren** wählen.
4. Die erste Seite muss über HTTPS geladen werden, damit die PWA offline zwischengespeichert werden kann.

## Bedienung
- Bibliothek → Neues Hörbuch → Titel vergeben, Text aus ChatGPT einfügen → **Kapitel erkennen** → **Hörbuch speichern**.
- Kapitelüberschriften wie `Kapitel 1: Der Anfang`, `Lektion 2: ...`, `Abschnitt 3: ...` oder `1. Titel` werden erkannt.
- Kapitel können bearbeitet, hinzugefügt, gelöscht und verschoben werden.
- Vorlesen → Kapitel wählen → Vorlesen. Fortschritt wird lokal gespeichert. Stimmen hängen vom Browser/Android-TTS ab.
- Einstellungen → Stimme, Tempo, Tonhöhe, Einschlaf-/Lernmodus, Hintergrundklang und Nachlauf.
- Bibliothek sichern exportiert JSON; Sicherung laden importiert JSON. Daten sind nur im lokalen Browser gespeichert.

## Grenzen dieser Version
- **Wichtig:** Android-Chrome kann `speechSynthesis` beim Sperren des Bildschirms unterbrechen. Eine PWA kann das nicht zuverlässig verhindern; dafür später native Android-App mit Foreground Service und Android TTS.
- **Keine Piper-Stimmen enthalten.** Diese sind Modelle, die eine zusätzliche Browser-WASM-Engine oder serverseitige Umwandlung benötigen. Vor Integration Lizenz, Größe, Ladezeit und Geräteperformance prüfen. Die Stimmprofile verändern hier lediglich Tempo und Tonhöhe; sie erzeugen keine echten Kinderstimmen.
- **Keine automatische KI-Erklärung:** Lerninhalte und kindgerechte Erklärungen zunächst in ChatGPT erstellen und importieren. Ein KI-API-Schlüssel gehört niemals ungeschützt in GitHub-Frontend-Code.
- Der Hintergrundklang wird lokal synthetisiert, ist **keine Musikdatei**. Die Klangfläche besteht aus drei sanften Tönen. Lautstärke kann über längere Zeit unangenehm sein; bitte testen.
- Kapitel-Fortsetzung speichert den letzten abgeschlossenen Sprechabschnitt (nicht millisekundengenau). Browser kann Stimmen während der Wiedergabe abbrechen.
- Sleep-Timer stoppt Sprache; der eingestellte Musik-Nachlauf kann danach weiterlaufen.
- Hintergrundklang startet erst nach einem Nutzerklick (Browser-Audio-Regel).
- Keine Synchronisierung zwischen Geräten; vor Browserdaten-Löschung JSON sichern.

## Für den späteren Stimmen-Test
Kandidaten: Android-System-TTS und freie deutsche Piper-Stimmen wie Thorsten, Kerstin, Ramona und MLS. Hörproben und jeweilige Modelllizenzen vor dem Einbau prüfen. Offizielle Projektquellen: https://github.com/rhasspy/piper und https://github.com/OHF-Voice/piper1-gpl . Für jedes Modell separat die Lizenz prüfen.

## StoryVoice-Importbeispiel
```text
Kapitel 1: Ein neuer Anfang

Die Nacht war ruhig. Die Sterne leuchteten.

Kapitel 2: Die Reise

Am Morgen begann die Reise.
```

## Weiterentwicklung
1. Deutsche Stimmen mit Hörproben vergleichen, Kinder-/Jugendstimmen nur bei tatsächlicher Verfügbarkeit anbieten.
2. Piper lokal per WebAssembly oder Audio-Vorberechnung integrieren; Modelle nicht ungeprüft in GitHub verteilen.
3. Lernfragen, Wiederholungsmodus und KI-Erklärungen über gesicherten Server oder ChatGPT-Import.
4. Native Android-App für zuverlässige Wiedergabe bei ausgeschaltetem Display.
