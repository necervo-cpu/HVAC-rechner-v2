export interface ChangelogEntry {
  version: string;
  date: string;
  highlights: string[];
}

/**
 * Chronologisches Änderungsprotokoll der HVAC-R Baustellen-Rechner PWA.
 * Neueste Version immer ganz oben.
 *
 * Pflege-Regel (laut SPEC.md):
 * Bei jedem Versions-Bump in package.json wird oben in src/data/changelog.ts
 * automatisch ein kurzer, praxisnaher Eintrag ergänzt.
 */
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '1.29.2',
    date: '29.11.2026',
    highlights: [
      'Mobile-Kopfzeile beim Scrollen jetzt voll deckend ohne Weichzeichner: kein Durchschimmern des Inhalts mehr, Text und Kante bleiben scharf.',
    ],
  },
  {
    version: '1.29.1',
    date: '28.11.2026',
    highlights: [
      'UI-Feinschliff: Drehrichtung des Update-Icons korrigiert, Mobile-Topbar beim Scrollen deckender gestaltet (inkl. Titel-Einblendung erst ab Scroll), lange Status-Hinweise in der ResultCard mehrzeilig umgebrochen und SVG-Diagramm-Abstände ohne Label-Überlappungen optimiert.',
    ],
  },
  {
    version: '1.29.0',
    date: '28.11.2026',
    highlights: [
      'Heizkurven-Modul erweitert: Neuer umschaltbarer Modus „Lambda (3-Punkt)“ mit Warmpunkt (+22 °C), Mittelpunkt (0 °C), Kaltpunkt (−22 °C), Vorlauf-Offset, Heizgrenze (Sommerbetrieb), Praxis-Presets, interaktivem Diagramm inkl. Stützpunkt-Labels und kompakter Praxis-Tipp-Card.',
      'Diagramm-Karten: Umlaufender Sicherheitsrand (12–16 px) für saubere Darstellung ohne abgeschnittene Marker an Kartenrändern.',
    ],
  },
  {
    version: '1.28.0',
    date: '27.11.2026',
    highlights: [
      'Fachformeln & Normen aktualisiert: Heizkurve (inkl. 20–75 °C Deckelung), § 14a EnWG (BNetzA-Formel), F-Gase-VO (EU 2024/573), Druckprobe (DIN EN 806-4 A/B & 1264-4), Sensorkennlinien (KTY81, DIN-Ni1000, LG-Ni1000, IEC-60751-Grenzen), Reaktanz ab 16 mm² sowie zentrale Magnus-Eisformel unter 0 °C.',
      'PWA & Performance: Sicheres Update ohne Zwangs-Reload offline, Schemen als WebP im Runtime-Cache und Material-Symbols-Subset senken den initialen Download von ~16 MB auf ~2,3 MB; PNG-Icons (180/192/512) für iOS ergänzt.',
      'Bedienbarkeit, A11y & Druck: Saubere Baustellen-Druckansicht (@media print), reparierte SegmentedControl-Pills mit Pfeiltasten-Navigation, 1-spaltige Mobile-Inputs auf 390 px, WCAG-AA-Kontraste sowie Escape-/Focus-Trap in Dialogen.',
    ],
  },
  {
    version: '1.27.3',
    date: '25.11.2026',
    highlights: [
      'Startseiten-Symbole für Kategorien, Favoriten und Suchtreffer ohne farbigen Hintergrund direkt in der jeweiligen Kategoriefarbe dargestellt – einheitlich zum Stil im Einstellungsmenü.',
    ],
  },
  {
    version: '1.27.2',
    date: '25.11.2026',
    highlights: [
      'Rechner „NTC / PTC Fühler“ wieder zurück in der Kategorie MSR einsortiert – damit wieder regulär ohne BETA-Freischaltung in Navigation, Filter und Suche verfügbar.',
    ],
  },
  {
    version: '1.27.1',
    date: '25.11.2026',
    highlights: [
      'Schema-Vollbildansicht (Lightbox) als echtes Vollbild-Portal mit Theme-Tokens, kontrastneutral gerahmter CAD-Fläche und frei bedienbaren Zoom-/Schließen-Buttons.',
      'Zurück-Button in der Kopfzeile kürzt lange Kategorienamen wie „Pumpentechnik“ sauber ab, ohne Nachbar-Buttons zu überlappen.',
      'Teilen-Bestätigung (Toast) bleibt nun auch über geöffneten Vollbild-Sheets (z. B. Einstellungen) sichtbar.',
      'Lange Auswahltexte in Dropdowns laufen auf schmalen Displays sauber vor dem Auswahl-Icon aus.',
    ],
  },
  {
    version: '1.27.0',
    date: '24.11.2026',
    highlights: [
      'Design an die Service-Apps angeglichen: Smoked Liquid Glass mit weichem Verlauf an der Kopfleiste, OLED-Dark- & Light-Mode-Tokens sowie konsistente Icon-Farben.',
      'Eingabefelder, Auswahlfelder und Chip-Leisten im Vollbreiten-Layout mit mindestens 44 px Tippfläche und ohne horizontales Scrollen.',
      'Service Worker unterstützt jetzt SKIP_WAITING für das zentrale 1-Klick-Update über die Service-Apps-Startseite.',
    ],
  },
  {
    version: '1.26.3',
    date: '23.11.2026',
    highlights: [
      'Fehlercodes besser lesbar: Die Quelle zeigt Stand und PDF-Seite in einer eigenen Zeile, die Zeile mit dem Komma am Anfang ist weg.',
      'Code-Kästchen sind gleich breit, Titel stehen bündig. Bei Mitsubishi steht die Zusatznummer unter dem Code.',
      'Aufgeklappt zeigt jeder Code Code, Einstufung und Gerät als Liste, Ursache und Maßnahme stehen getrennt beschriftet.',
    ],
  },
  {
    version: '1.26.2',
    date: '23.11.2026',
    highlights: [
      'Temperaturfühler besser lesbar: Der Name steht über die volle Breite, Klemme, Kürzel und Kennlinie stehen als Chips darunter.',
      'Aufgeklappt zeigt jeder Fühler seine Angaben als Liste, das Messwert-Feld ist größer und die passende Tabellenzeile wird markiert.',
      'Modelle eines Reglers stehen jeweils in einer eigenen Zeile, Hinweise und Quellen ruhiger und größer.',
    ],
  },
  {
    version: '1.26.1',
    date: '23.11.2026',
    highlights: [
      'Temperaturfühler und Fehlercodes sind noch in Arbeit und nur nach PIN-Freischaltung sichtbar. Ohne PIN fehlen sie auf der Startseite, in der Suche, bei „Zuletzt benutzt“ und in den Favoriten.',
    ],
  },
  {
    version: '1.26.0',
    date: '23.11.2026',
    highlights: [
      'Unfertige Rechner und Kategorien lassen sich als BETA markieren. Sie sind dann für alle unsichtbar, auch in Suche, Zuletzt benutzt und Favoriten.',
      'Freischalten über die Einstellungen: dreimal auf die Versionsnummer tippen und die PIN eingeben. Die Freigabe gilt 24 Stunden auf diesem Gerät, „BETA sperren“ nimmt sie früher zurück.',
      'Nach fünf falschen PIN-Eingaben wartet die Eingabe 60 Sekunden.',
    ],
  },
  {
    version: '1.25.0',
    date: '23.11.2026',
    highlights: [
      'Neue Fehlercodes für Klimageräte: Mitsubishi Electric (Außengeräte PUZ-ZM und PUZ-M) mit 47 Codes samt Zusatznummer, Blinkcodes und Maßnahmen, dazu Verweise auf die Innengerät-Codes.',
      'Daikin (Wandgerät FTK-B/FTX-B) mit 50 Codes: Bedeutung, Erkennung und mögliche Ursachen. Codes nach Handbuch für den US-Markt, europäische Baureihen können abweichen.',
      'Neue Geräteart Klima im Filter der Gesamtsuche. Mitsubishi findet „F5“, „F5 5201“ und „5201“ als denselben Code.',
      'Quellen-Links in den Fehlercodes haben jetzt 44 px Tippfläche.',
    ],
  },
  {
    version: '1.24.0',
    date: '23.11.2026',
    highlights: [
      'Temperaturfühler: Jedes Herstellermodul (Fröling, Brötje, Lambda, Bosch) hat jetzt ein Suchfeld. Es sucht nach Fühlername, Kürzel und Klemme und zeigt „n von m Fühlern“.',
      'Fühlersuche (Gesamt): Der Hersteller wird über ein Dropdown gewählt. Die Suche findet auch „x 37“ und „X-37“ wie „x37“ sowie Kennlinien wie „pt1000“ und „ntc 10 k“.',
      'Bedienung: Prüfwert-Knöpfe und Quellen-Links mit 44 px Tippfläche, Schrift mindestens 12 px, Messwertfeld rechtsbündig mit markiertem Inhalt, Einheiten kleiner, keine Trennpunkt-Zeilen, einheitlich „Nicht belegt“.',
      'Der Zurück-Knopf in der Kopfzeile bricht „Temperaturfühler“ nicht mehr auf zwei Zeilen um.',
    ],
  },
  {
    version: '1.23.0',
    date: '22.11.2026',
    highlights: [
      'Fehlercodes nach Geräteart filtern: Gas/Öl, Wärmepumpe oder Biomasse. Die Auswahl gibt es in der Gesamtsuche und bei jedem Hersteller mit mehreren Gerätearten.',
      'Viessmann Wärmepumpen: 103 Meldungen der Regelung Vitotronic 200 WO1C (Vitocal 100-S bis 333-G) und 468 Meldungen der One Base (Vitocal 150-A bis 252-A).',
      'Viessmann Heizkreisregelung Vitotronic 200-H HK1B/HK3B mit 48 Störungscodes.',
      'Vaillant aroTHERM plus mit 41 Fehlercodes sowie die Systemregler multiMATIC VRC 700/6 und sensoCOMFORT VRC 720/3. Klartext-Meldungen ohne Nummer findet die Suche per Stichwort.',
    ],
  },
  {
    version: '1.22.0',
    date: '22.11.2026',
    highlights: [
      'Neue Fehlercodes von Vaillant: 172 Codes für ecoTEC plus und ecoTEC exclusive (F-, N-, L-, I- und S-Codes) mit Ursache und Maßnahme. F28, F.28 und F.028 finden denselben Code.',
      'Neue Fehlercodes von Viessmann: 155 Störungscodes für Vitodens 300-W B3HA und Vitodens 200-W WB2B mit Verhalten der Anlage und Maßnahme.',
      'Neues Modul Buderus: EMS plus und Logatherm WLW176i mit Störungs- und Zusatzcode, gleiche Tabelle wie Bosch.',
      'Gesamtsuche: Filter nach Geräteart (Heizung, Wärmepumpe), Bosch und Buderus erscheinen gemeinsam ohne doppelte Treffer.',
    ],
  },
  {
    version: '1.21.1',
    date: '22.11.2026',
    highlights: [
      'Startseite: Die Kategorien Temperaturfühler und Fehlercodes zeigen keine Rechner-Anzahl mehr, weil sie Nachschlagelisten sind.',
      'Fehlercodes als BETA gekennzeichnet.',
    ],
  },
  {
    version: '1.21.0',
    date: '22.11.2026',
    highlights: [
      'Neue Kategorie Fehlercodes: 1.866 Stör- und Fehlercodes von Fröling (Lambdatronic 3200), Brötje (WGB, BLW Eco, ISR-Plus), Lambda (EU08L–EU35L) und Bosch (EMS plus, Compress 5800i/6800i).',
      'Suche nach Code in jeder Schreibweise (6A 227, 6a/227, E.04.10, E0410) oder nach Stichwort wie „Flamme“ oder „Durchfluss“.',
      'Lambda-Codes werden über den Modul-Offset zerlegt, z. B. 1021 = Wärmepumpe 1, Druckwächter ausgelöst.',
      'Jeder Eintrag mit Einstufung, Prüfschritten und Maßnahmen sowie Quelle mit PDF-Seite aus der Herstellerunterlage.',
    ],
  },
  {
    version: '1.20.1',
    date: '22.11.2026',
    highlights: [
      'UI-Feinschliff Temperaturfühler: Vollständige mehrzeilige Darstellung aller Fühlernamen ohne Textabschneidung auf Smartphones.',
      'Kürzel-Deduplizierung: Automatische Bereinigung redundanter Kürzelanzeigen in den Zeilenköpfen.',
      'Verbesserte vertikale Ausrichtung: Klemmen-Pills, Titel und Typ-Badges richten sich harmonisch zueinander aus.',
    ],
  },
  {
    version: '1.20.0',
    date: '22.11.2026',
    highlights: [
      'Modernisierung der Temperaturfühler: Ergonomisches 2-Spalten-Grid auf Tablets (768 px – 1024 px) für alle Hersteller-Listen (Fröling, Brötje, Lambda, Bosch).',
      'Erweiterte Fühlersuche: Herstellerübergreifende Fühlersuche („Fühlersuche Gesamt“) als eigenständiges Modul in der Kategorie Temperaturfühler aktiviert.',
      'Integration des NTC / PTC Fühlerrechners: Direkt in der Hauptkategorie Temperaturfühler mit 2-Spalten-Layout (Ergebnis-Karte und Kennlinien-Diagramm links sticky mitlaufend).',
      'Verbesserte Multimeter-Prüfung: Neue Schnellwahl-Prüfpunkte und prägnante calc-row für lineare Temperatur-Interpolation ohne verschachtelte Kachelboxen.',
    ],
  },
  {
    version: '1.19.1',
    date: '22.11.2026',
    highlights: [
      'Code-Hygiene & Modularisierung: Schemen-Daten und -Typen (Lambda & Copar) in eigene Datei src/data/lambdaSchemesData.ts ausgelagert.',
      'Verschlankung der Modul-Komponente LambdaSchemesCalculator um über 50 %.',
      'Bereinigung temporärer Entwurfsdateien und Bestätigung aller 126 Testdateien.',
    ],
  },
  {
    version: '1.19.0',
    date: '22.11.2026',
    highlights: [
      'Design-Umbau auf ui-ux-pro-max / Apple HIG Dual-Theme Standard: Elegantes OLED-Schwarz (#0A0A0B) im Dark Mode und sauberes Apple Hellgrau (#F5F5F7) im Light Mode.',
      'Touch-optimierte Stepper: 48px große Minus-/Plus-Buttons an allen relevanten Eingabefeldern und Micro-Interactions (touch-spring, Hero-Pulse bei Wertänderungen).',
      'Tablet-Optimierung (768 px – 1024 px): Ergonomische 2-Spalten-Aufteilung für Rechner (sticky Ergebnis links, Eingaben rechts) und 2-Spalten-Raster für Kategorien und Listen.',
      '100 % Funktionsparität und vollständige Barrierefreiheit über alle 57 Fachmodule.',
    ],
  },
  {
    version: '1.18.1',
    date: '22.11.2026',
    highlights: [
      'Kategorie „Temperaturfühler“ direkt nach Herstellern aufgeteilt: Fröling, Brötje, Lambda und Bosch erscheinen als eigenständige Module.',
      'Fokussierte Herstelleransicht: Überflüssiges Suchfeld und herstellerfremde Filter-Pills in den Hersteller-Modulen entfernt.',
      'Optimierte Navigation: Automatischer Scroll-Reset beim Wechsel zwischen Modulen und Kategorien.',
    ],
  },
  {
    version: '1.18.0',
    date: '22.11.2026',
    highlights: [
      'Neue Kategorie „Temperaturfühler“ (BETA) auf der Startseite mit Fühlersuche nach Hersteller und Regler.',
      'Umfassende Fühler-Datenbank: 89 Fühler von 4 Herstellern (Fröling, Brötje, Lambda, Bosch) und 13 Reglern mit 16 Kennlinien, Klemmenbelegung und Quellenangaben.',
      'Schnellsuche mit UND-Verknüpfung, Normalisierung („broetje“ = „brötje“) und Priorisierung von Klemmen und Kürzeln (z. B. X37, TW1, ATF QAC 34).',
      'Integrierte lineare Widerstands-Interpolation zur schnellen Vor-Ort-Ermittlung der gemessenen Temperatur aus Herstellertabellen.',
    ],
  },
  {
    version: '1.17.4',
    date: '22.11.2026',
    highlights: [
      'Neues zentriertes iOS-Update-Overlay: Dreh-Icon, Versionstitel, zweispaltige Fortschrittszeile mit Prozentanzeige und Option zum Fortsetzen im Hintergrund.',
      'Überarbeitetes PWA-Update-Banner auf der Startseite: Getönte Karte mit direkter Versionsanzeige und Schnell-Aktualisierung.',
    ],
  },
  {
    version: '1.17.3',
    date: '21.11.2026',
    highlights: [
      'Detailkarten-Layout (ResultCard) für Mobilgeräte optimiert: Spezifikations- und Kennwertzeilen brechen mobil sauber um (flex-col mit Label oben und Wert in voller Breite).',
      'Kein Zusammendrücken oder Überlappen von Labels mehr bei langen Werten (Heizkreise, Solar/PV-Optionen, Kältemittelhinweise).',
      'Auf größeren Bildschirmen (ab sm:) weiterhin saubere zweispaltige Darstellung mit geschützten Labels (shrink-0) und weich umbrechenden Werten.',
    ],
  },
  {
    version: '1.17.2',
    date: '21.11.2026',
    highlights: [
      'Schema-Bereich komplett auf hochauflösende zugeschnittene Original-CAD-Schemen umgestellt (2 Rubriken: Lambda Prinzipschema & Lambda & Copar).',
      'Alle 19 Schemen (14x Lambda EU10–20L & 5x Copar-Wärmepumpenspeicher) hochauflösend ohne Schriftfeld-Ballast extrahiert und offline gecacht.',
      'In-App-Vollbild-Lightbox mit Pinch-to-Zoom, Doppel-Tipp-Zoom, Zoom-Buttons und Safe-Area-Header auf weißem Hintergrund integriert (kein separater Tab mehr).',
      'Copar-Fachhinweise integriert: R290-Sicherheitsregel (keine automatischen Entlüfter im Gebäude) sowie Fühlerbelegung X35/X36/X31 und Mastermodul.',
      'Mobile-Layout-Fix für ResultCard: Titel und Teilen-Button in oberer Zeile, Warn- und Status-Badge sauber darunter in eigener Zeile.',
    ],
  },
  {
    version: '1.17.1',
    date: '21.11.2026',
    highlights: [
      'iOS-Safe-Area im Schema-Header korrigiert (Header kollidiert nicht mehr mit iPhone Statusleiste/Dynamic Island).',
      'ResultCard-Header auf Mobilgeräten optimiert: Titel & Teilen-Button in oberer Zeile, Warn- und Status-Badges sauber in eigener Zeile darunter.',
      'Hairline-Schemen bereinigt: Überströmventil-Label und RL-Sammler kollisionsfrei, Klemmen-Badges mit deckendem Fill, ADG klar außerhalb des Hydraulikmodul-Rahmens platziert.',
      'Vollständige Abdeckung aller 14 Lambda EU10–20L Prinzipschemen (9 Standardschemen & 5 Sonderschemen/Kaskaden) inklusive Direktsprung und Schnellwechsel.',
    ],
  },
  {
    version: '1.17.0',
    date: '21.11.2026',
    highlights: [
      'Erweiterung der Prinzipschemen-Bibliothek um Lambda Wärmepumpen (EU10–20L, Stand 2026/2).',
      'Vollständiger Katalog aller 14 Lambda-Hydraulikschemen mit Eignungsmatrix für FBH, Heizkörper und Kühlung.',
      'Interaktives 2D-R&I Hairline-Fließbild für Schema 112_000 mit AHC-Klemmenbelegung und automatischer Hinweisführung.',
    ],
  },
  {
    version: '1.16.13',
    date: '21.11.2026',
    highlights: [
      'App-Link und Rechenergebnisse direkt teilen oder kopieren.',
      'Neuer Teilen-Button im Startseiten-Header und in den Einstellungen für schnellen Weiterversand.',
      'Klartext-Kopieren aller Rechenwerte inklusive Detailzeilen und Bewertung in der ResultCard.',
    ],
  },
  {
    version: '1.16.12',
    date: '21.11.2026',
    highlights: [
      'Neues Änderungsprotokoll direkt in den Einstellungen (Was ist neu & Versionshistorie).',
      'Zentrierte iOS-Update-Karte mit animiertem Ladebalken beim Aktualisieren und Cache-Reset.',
      'Schnelleres Feedback und sichere Mindestverweildauer vor dem automatischen Neuladen.',
    ],
  },
  {
    version: '1.16.10',
    date: '21.11.2026',
    highlights: [
      'Umfassendes Pre-Release-Audit über alle 99 Fachmodule und Rechenkerne (100 % fehlerfrei).',
      'Strikte 60-30-10-Farbverteilung im Dark- und Light-Mode für blendfreie Ablesbarkeit im Sonnenlicht.',
      'Optimierte Kennlinien und Diagramme (volle X-Achsen-Abdeckung, kein Überlappen bei 375 px).',
    ],
  },
  {
    version: '1.16.0',
    date: '20.11.2026',
    highlights: [
      'Neue Fachkategorie Pumpentechnik mit 9 Spezialrechnern (NPSH, Kennlinien, Glykol-Korrektur, Zirkulation).',
      'Zuletzt verwendet & Schnell-Reset direkt am Rechnerkopf für zügiges Arbeiten auf der Baustelle.',
      'Neuer Umwälzpumpen-Typenschlüssel-Decoder für gängige Hersteller.',
    ],
  },
  {
    version: '1.15.0',
    date: '18.11.2026',
    highlights: [
      'Strombelastbarkeit nach DIN VDE 0298-4 mit Verlegearten und Häufungsfaktoren integriert.',
      '14 PTC/NTC-Fühlertypen mit Temperatur-Widerstands-Kennlinie direkt als Schnell-Dropdown wählbar.',
      'Verbesserter Offline-Speicher mit Deep-Merge gegen Datenverlust bei Browser-Updates.',
    ],
  },
  {
    version: '1.14.0',
    date: '15.11.2026',
    highlights: [
      'Intelligente PWA-Update-Erkennung mit Direkthinweis und 1-Klick-Aktualisierung.',
      'Vollständige Favoriten-Verwaltung auf der Startseite mit Schnellzugriff.',
      'Erweiterter barometrischer Höhenkorrektur- und Siedepunktrechner für Kältetechniker.',
    ],
  },
];
