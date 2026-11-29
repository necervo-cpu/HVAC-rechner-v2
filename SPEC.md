# Projekt-Spezifikation: HVAC-R Baustellen-Rechner (PWA)

## 1. Ziel & Einsatzbereich
Mobile-only Webapp (PWA) für technische Berechnungen im HVAC-R- und MSR-Service direkt auf der Baustelle.
Fokus: Maximale Bedienbarkeit mit einer Hand am Smartphone, sofortige Ergebnisse, 100 % Offline-Fähigkeit.

## 2. Tech-Stack & Hosting
- **Framework:** Vite + React + TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Google Material Symbols Rounded
- **PWA / Offline:** `vite-plugin-pwa` (Auto-Update, vollständiges Offline-Caching aller Assets)
- **Tests:** Vitest (verpflichtend für jede Rechenlogik)
- **Hosting:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)
- **Routing:** State-basiert oder HashRouter (kein BrowserRouter, um 404-Fehler auf GitHub Pages zu vermeiden)
- **Vite Base-Pfad:** Dynamisch oder passend zum Repository-Namen konfigurieren (`base: './'` oder `/<repo-name>/`)

## 3. Architektur-Regeln (strikt einhalten)
- **Trennung von Logik und UI:**
  - `/src/calc/` enthält ausschließlich reine TypeScript-Rechenfunktionen (keine React-Imports, keine UI-Logik).
  - Zu jeder Datei in `/src/calc/` gehört eine Testdatei (`*.test.ts`) mit realistischen Praxis-Testfällen.
  - `/src/modules/` enthält die UI-Komponenten der einzelnen Rechner.
  - `/src/components/` enthält wiederverwendbare Basis-Komponenten (z. B. Eingabefeld mit Einheit, Ergebnis-Karte, Segment-Umschalter).
- **Einheiten & Validierung:**
  - Keine stillen Rechenfehler: Ungültige Eingaben (z. B. 0 oder negativ, wo physikalisch unmöglich) sauber abfangen und direkt am Feld anzeigen.
  - Komma (`,`) und Punkt (`.`) als Dezimaltrennzeichen akzeptieren.

## 4. Design & Mobile-UX (Baustellen-Standard)
- **Mobile-Only Layout:** Optimiert für Smartphones (auf Desktop zentriert als `max-w-md mx-auto` darstellen).
- **Ästhetik:** Minimalistisch, angelehnt an Apple HIG. Flache UI-Karten ohne schwere Schlagschatten, klare Linien, hohe Lesbarkeit bei Sonnenlicht.
- **Farbschema:** Dual-Theme (Dark- und Light-Mode mit System-Erkennung und manuellem Umschalter), neutrale Monochrom-Basis mit gezielten Akzenten.
- **Verbindliche 60-30-10-Farbverteilung (Dark Mode & Light Mode):**
  - **60 % Hauptfarbe (Canvas):** Der Seitenhintergrund bleibt vollkommen ruhig und neutral (Dark Mode: tiefes Anthrazit/Schwarz; Light Mode: sauberes Hellgrau/Off-White). Keine bunten oder unruhigen Verläufe als Hauptfläche.
  - **30 % Zweitfarbe (Struktur):** Karten, `ResultCard`, Eingabefelder, Header, Kategorie-Listen, Favoriten-Box, Hinweis-Boxen und Einstellungs-Sheet bleiben in abgestuften Neutraltönen (Smoked Liquid Glass) mit feinen 1px-Hairline-Rahmen (`--border-separator`). Keine großflächige Einfärbung von Modul- oder Hinweiskarten in Kategorie-Farben.
  - **10 % Akzentfarbe (Fokus):** Die jeweilige Kategorie-Farbe (`elektro`, `msr`, `hydraulik`, `pumpen`, `klima`, `lueftung`) bzw. das neutrale Monochrom auf der Startseite wird gezielt und sparsam eingesetzt – ausschließlich für:
    - aktive Segmente (`SegmentedControl`), aktive Schnellwahl-Chips (`QuickChips`) und Fokus-Rahmen (`focus-within`)
    - `RangeSlider`-Füllungen und aktive Favoriten-Sterne
    - Kategorie-Icon-Badges sowie Hauptkurven und Arbeitspunkte in SVG-Charts (`LineChart`, `CompareBar`)
  - **Reduktion von Überdosierungen:** Ganze Karten, große Flächen oder Fließtexte dürfen niemals in der Kategorie-Farbe eingefärbt werden; sie verbleiben immer auf der neutralen 30-%-Strukturfarbe, damit die 10-%-Akzente klar hervorstechen.
  - **Ausnahme (Statusfarben):** Semantische Ampelfarben (Grün / Gelb / Rot) in `ResultCard` und `GaugeBar` bleiben ausschließlich für fachliche Bewertungen und Warnungen erhalten und sind unabhängig von der Kategorie-Farbe.
- **Eingaben:** Große Touch-Targets (mind. 48px Höhe), `inputMode="decimal"` für Zahlenfelder, feste Einheiten-Badges direkt im Eingabefeld.
- **Ergebnisse:** Klar hervorgehobene Ergebnis-Karte oben oder direkt unter den Eingaben, kein unnötiges Scrollen.

## 5. Geplante MVP-Module (werden nacheinander umgesetzt)
1. **Leitungsquerschnitt & Spannungsabfall** (DC, 1-phasig AC, 3-phasig Drehstrom)
2. **NTC / PTC Fühler-Umrechnung** (Temperatur ↔ Widerstand für gängige MSR-Fühler)

## 6. Visualisierung (SVG-Charts)
Bei jedem neuen Modul ist zu prüfen, ob eine Kennlinie, eine Ampel-Skala oder ein Vergleich fachlichen Mehrwert bietet. Wenn ja, wird sie direkt eingebaut, immer innerhalb oder direkt unter der `ResultCard`:
- **Kennlinie** (`LineChart`): wenn der Wert von einer Eingangsgröße abhängt (z. B. Heizkurve, Sensorkennlinie, P/T-Kurve). Hauptkurve in `var(--accent)`, optional zweite Kurve gestrichelt, aktiver Arbeitspunkt als Marker.
- **Ampel-Skala** (`GaugeBar`): wenn das Ergebnis gegen Grenzwerte bewertet wird (grün, gelb, rot). Die Zonen müssen mit den Grenzwerten der Bewertung in `/src/calc/` übereinstimmen und übernehmen aktive Presets (z. B. Lüftungsgeschwindigkeit, Rohrdimensionierung, Überhitzung).
- **Vergleich** (`CompareBar`): wenn zwei Größen gegenübergestellt werden (z. B. Zuluft gegen Abluft, Alt gegen Neu).

Regeln für alle drei Komponenten in `/src/components/charts/`:
- Reines React + SVG bzw. CSS, **keine externen Chart-Bibliotheken**.
- Farben nur über Design-Tokens (`var(--accent)`, `var(--system-green)` usw.), Beschriftungen in Sekundärtext.
- Der Marker bzw. Balken reagiert ohne Übergang (`transition-none`), damit er beim Schieben eines Reglers 1:1 mitläuft.
- Zahlen mit `tabular-nums`, Werte rechts ohne Umbruch (`whitespace-nowrap`).
- Jede Grafik hat einen `aria-label` (bzw. `role="meter"`), die Information steht zusätzlich als Text in der `ResultCard`.

## 7. Versionierung & Änderungsprotokoll (Changelog)
- Bei jedem Versions-Bump in package.json wird oben in `src/data/changelog.ts` automatisch ein kurzer, praxisnaher Eintrag ergänzt.
- Format: `version`, `date` (TT.MM.JJJJ) und `highlights` (2–4 prägnante Stichpunkte in verständlicher Praxis-Sprache, keine internen Entwickler-Commits).
- Die Anzeige erfolgt über ein natives Vollbild-Sheet (`ChangelogSheet`), das in den Einstellungen unter „App-Informationen“ über den Menüpunkt „Änderungsprotokoll“ / „Was ist neu“ erreichbar ist.

