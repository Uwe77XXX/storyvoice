# StoryVoice 1.3.1 – Piper-Diagnose und CDN-Fallback

Basierend auf 1.3.0. Beinhaltet alle sieben GitHub-Dateien.

## Änderungen
- Alternative Bezugsquelle für das Piper-JavaScript, falls der erste Anbieter nicht erreichbar ist.
- Klarere Diagnose bei ONNX-WebAssembly-Fehlern.
- Neuer Cache-Stand für die installierte PWA.
- Alle übrigen StoryVoice-Funktionen bleiben unverändert.

## Wichtige Einschränkung
Dies ist **noch keine vollständige Offline-Bündelung der ONNX-Runtime**. Der gemeldete Fehler `ort-wasm-simd-threaded.mjs` kann weiterhin auftreten, auch wenn die alternative JavaScript-Quelle geladen wird. Für eine belastbare Reparatur müssen die zur verwendeten Piper-Bibliothek passenden ONNX-Runtime-Dateien mitgeliefert und deren Pfade im Bundler konfiguriert werden.

## Installation
Alle Dateien im GitHub-Repository ersetzen und GitHub Pages neu laden. Falls die PWA die alte Version anzeigt, in Chrome neu öffnen. Vorher Bibliothek sichern.
