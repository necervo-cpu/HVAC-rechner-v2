# Projekt-Design-Guideline (`DESIGN.md`)

> **Design-Stand:** 2026-11-24 (`ui-ux-pro-max`: `Flat Design` + `Inventory & Stock Management` + `Dark Mode OLED` + `Inter System` + Smoked Liquid Glass Bars)
> **Design-System:** `ui-ux-pro-max` — angeglichen an den Service-Apps-Standard (`tokens.css`, `glas.css`, `forms.css`)
> **Darstellungsmodi:** Light Mode (`#F8FAFC`) & OLED Dark Mode (`#000000`) via `prefers-color-scheme` + manuellem `ag-theme` Toggle (`#themeToggleBtn`)

---

## 1. Farben & Token-System (`src/styles/tokens.css`)

- **Light Mode (`#F8FAFC`):** Canvas `--color-background: #F8FAFC`, Karten `--color-card: #FFFFFF`, Eingaben `--color-surface-input: #FFFFFF` mit `1,5 px` `--color-border-control: #64748B`, Primärfarbe `--color-primary: #334155`, Akzent `--color-accent: #059669`, Trennlinien `--color-separator: #E6E8EA`.
- **OLED Dark Mode (`#000000`):** Canvas `--color-background: #000000`, Karten `--color-card: #121212`, Eingaben `--color-surface-input: #181818` mit `1,5 px` `--color-border-control: #737373`, Primärfarbe `--color-primary: #E0E0E0`, Akzent `--color-accent: #10B981`, Trennlinien `--color-separator: #262626`.
- **Kategorie-Akzente (`[data-category]`):** In geöffneten Rechnern bleibt der jeweilige Gewerk-Akzent (Elektro, MSR, Hydraulik, Pumpentechnik, Klima, Lüftung, Schemen, Temperaturfühler, Fehlercodes) mit WCAG-AA-Kontrast erhalten und steuert auch den Fokus-Ring.
- **Statusfarben:** Ausschließlich getönte Flächen (`--status-*-bg`) mit `1 px`-Rand (`--status-*-border`) und kontraststarkem Text (`--status-*-fg`).

---

## 2. Smoked Liquid Glass & Header (`src/styles/glas.css`)

- **Fixierter Header (`.app-header`) & untere Leiste (`.bar`):** `isolation: isolate` mit `::before` Auslauf (`22 px`, `mask-image` + `backdrop-filter: blur(20px) saturate(180%)`), keine harte Trennlinie.
- **Dynamischer Abstand:** `--kopf-hoehe` per `ResizeObserver` gemessen; Inhalt und `scroll-padding-top` beginnen bei `calc(var(--kopf-hoehe) + 22px)`.
- **Header-Buttons:** `.icon-btn` als runde `48 × 48 px` Glas-Kreise, `.back-btn` als `48 px` Glas-Pill.
- **Toast (`.toast-pill`):** Smoked-Glass-Banner in voller Breite (max. `560 px`).

---

## 3. Eingabefelder, Typografie & Baustellen-Bedienung (`src/styles/forms.css`)

- **Schriften:** `Inter` (`--font-sans`) und `JetBrains Mono` (`--font-mono`, `tabular-nums`), Icons ausschließlich Google Material Symbols Rounded (`material-symbols`).
- **Eingabefelder:** Vertikales Vollbreiten-Layout (Label oben, Feld `100 %` Breite darunter, `min-height: 48px`, `16 px` Mindestschrift, `inputMode="text"` bei negativen Werten, sonst `decimal`, Stepper `−`/`+` mindestens `44 × 48 px`).
- **Tab-Strips (`.tab-strip` / `.tab-pill`):** Horizontal scrollend ohne negative Ränder (`width: 100%`), kein horizontales Scrollen der Seite auf `375 × 812` und `768 × 1024`.
- **Touch & Zoom:** Jedes interaktive Element `≥ 44 × 44 px`, Zoom bleibt erlaubt (kein `user-scalable=no`, kein `maximum-scale=1`, kein Pinch-Blocker).
