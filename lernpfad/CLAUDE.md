# Lernpfad – Regeln für Claude Code

Der Lernpfad ist die **Lern-Variante des Lernspiels**: gleicher Lernstoff, gleiche Spielmechanik (Welten, Level, Bosse, Arcade, Probeklausur), aber er **bringt den Stoff bei**. Zu jedem Wissenspunkt, der neu ist oder noch nicht sitzt, kommt erst eine **Lernkarte** (`titel` + `merke`, 1–2 Sätze) und direkt danach eine **schnelle Frage** dazu. Am Ende des Levels kommt jeder Punkt noch einmal in anderer Form ohne Karte.

Entstanden am 05.12.2026 als Kopie des Lernspiel-Codes (Stand 25.11.2026). Seit 06.12.2026 liegt er als Unterordner `lernpfad/` im Lernspiel-Repository, damit GitHub Pages ihn fürs Handy ausliefert. Die übrigen Regeln aus `../CLAUDE.md` (git pull vorher, danach committen und pushen, noreply-Adresse, `dokumente/` nie hochladen) gelten auch hier.

## Wo was liegt

- **App:** dieser Ordner (`lernspiel/lernpfad/`). Online: https://josefine2163-dotcom.github.io/lernspiel/lernpfad/
- **Lernstoff:** keine eigenen Daten. Die App liest `../daten/` (dieselben Dateien wie das Lernspiel). Neue Dokumente und Korrekturen immer nach `../CLAUDE.md` in `../daten/`. Weil die Lernkarte den `merke`-Text vor der Frage zeigt, muss jeder `merke` für sich allein verständlich und kurz sein (1–2 Sätze).
- **Am PC:** `Neu/lernpfad/Server-starten.bat` startet `Neu/lernpfad/server.ps1` (Port 8091). Er liefert `/lernpfad/…` aus diesem Ordner und `/daten/…` aus `../daten/`, also dieselben Pfade wie online. Startadresse http://localhost:8091/lernpfad/ (die Wurzel leitet dorthin weiter). launch-Konfiguration `lernpfad`.
- Die alte Lernpfad-Version mit Claude-API liegt nur lokal in `Neu/lernpfad/alte-version/` (nicht im Repository).

## Unterschiede zum Lernspiel-Code (beim Übernehmen von Lernspiel-Änderungen beachten)

- `spiel.js`: `infoAn()` ist standardmäßig **an** (`localStorage` `la-info`, nur `"aus"` schaltet ab). Neu `brauchtKarte(id)` = noch nie gefragt oder Kann ich < 67. `waehleForm` hat die Option `schnell` (keine Formen aus `LANGSAM`: definition, offen, fall, tabelle). `planLevel`: erste Runde `{ wissen, schnell }` in Skript-Reihenfolge, zweite `{ schwerer, schnell }`, höchstens 14 Fragen; Mischlevel tragen `mix: true` und haben nie Karten.
- `runde.js`: Karte, wenn `mitInfo` (Modus in `INFO_MODI`, kein Mischlevel, Schalter an), nicht nach einem Fehler, noch nicht in dieser Runde gezeigt und `brauchtKarte`. Die Frage danach ist eine Kurzform (`nurKurz`, `instanziere(…, { kurz: true })`), sonst irgendeine. Antworten zu einem Punkt mit Karte zählen `mitInfo` (keine höhere Stufe, morgen wieder fällig).
- „Hier weiter“ (`spiel.js`, `hierWeiter`): Station **nach** der zuletzt bearbeiteten (letzte Runde oder letzte Antwort mit `ziel`, auch abgebrochen), damit man Gelerntes vom anderen Gerät überspringen kann; abgebrochen oder Boss verloren → dieselbe Station; nach der letzten Station `null`; ohne Spielstand die erste Station ohne Stern. Kurz-Modus: kleine ↔ große Level werden aufeinander abgebildet. `naechsterSchritt` nimmt die zuletzt bearbeitete Vorlesung zuerst. Antworten speichern dafür `ziel` (Level-/Boss-ID).
- `katalog.js` und `sw.js`: Lernstoff unter `../daten/`.
- `app.js`: Wissenspunkt-Titel sind immer sichtbar (`gesehenText`), Texte sprechen von Lernkarten statt Infoblöcken, Marke „Lernpfad“. Entfernt am PC den alten Service Worker mit Scope `localhost:8091/`; online nie (dort gehört `/lernspiel/` dem Lernspiel).
- Eigener Spielstand: IndexedDB `lernpfad-spiel`, `localStorage`-Schlüssel `la-…`, Sicherungen mit `app: "lernpfad"`. Getrennt vom Lernspiel (online gleiche Herkunft, aber andere Namen) und getrennt zwischen Handy und Laptop; nie zusammenführen.
- Farben: Türkis statt Lila (Variablen oben in `style.css`), Lernkarten-Stil am Ende von `style.css`.

## Gemeldete Fragen

Am PC schreibt „⚑ Melden“ über den Server nach `lernpfad/meldungen/gemeldet.json` (in `.gitignore`, nie hochladen). Am Handy kopiert die Nutzerin die Meldungen als Text („Bearbeite die gemeldeten Fragen im Lernpfad …“). Auftrag „Bearbeite die gemeldeten Fragen im Lernpfad“: wie in `../CLAUDE.md` beschrieben, aber die Aufgabe in `../daten/…` ändern und die Antwort nach `lernpfad/meldungen/antworten.json` schreiben; dann committen und pushen.

## Prüfen

Nach Code-Änderungen: App starten (launch `lernpfad`), ⚙️ → Daten prüfen → „Alle Aufgaben testen“, und ein Level mit Lernkarten durchspielen. Neue App-Dateien in `APP_DATEIEN` in `sw.js` eintragen und den Cache-Namen hochzählen.
