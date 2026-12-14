# StoryVoice 1.3.3 – Piper-Laufzeitdiagnose (experimentell)

Basis: Version 1.3.2. Bibliothek, Kapitel, Android-Sprachausgabe, MP3-Hintergrundklänge und UI bleiben erhalten.

## Installation
Alle sieben Dateien im GitHub-Repository ersetzen und committen. Unter Einstellungen die installierte Version 1.3.3 prüfen. Vorher Bibliothek exportieren.

## Piper-Test
1. Unter Einstellungen „Laufzeit prüfen“ antippen.
2. Die App testet den Abruf des **nicht-threaded** WebAssembly-Moduls `ort-wasm-simd.mjs` über mehrere CDN-Anbieter und zeigt die Ergebnisse.
3. Anschließend „Piper testen“ versuchen. Bei Fehlern zur Android-Stimme wechseln.

## Wichtige technische Einschränkung
**Dies ist ein Diagnoseupdate, keine nachgewiesene Reparatur.** ONNX Runtime wird in diesem ZIP nicht lokal mitgeliefert: Der Build-Container hat keinen Internet-/Paketdownloadzugriff. Das Testen einer alternativen CDN-Quelle ersetzt nicht die interne ONNX-Initialisierung der Piper-Bibliothek. Daher kann die bekannte Fehlermeldung weiterhin auftreten. Für einen echten lokalen ONNX-Build müssen die passenden JavaScript- und WASM-Artefakte zusammen mit einer kompatiblen Piper-Integration gebündelt und auf Android getestet werden. Die App verwendet weiterhin die externe `@mintplex-labs/piper-tts-web`-Bibliothek.
