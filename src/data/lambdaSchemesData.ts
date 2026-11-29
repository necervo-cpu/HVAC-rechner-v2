export interface LambdaScheme {
  id: string;
  name: string;
  type: 'standard' | 'special';
  categoryText: string;
  waterType: 'Boiler' | 'Puffer + FWS' | 'FWS' | 'Hygiene' | 'ECO';
  bufferType: 'keiner' | 'Puffer' | 'Kombi' | 'ECO';
  fbh: boolean;
  radiator: boolean;
  mixed: boolean;
  hygieneWw: boolean;
  cooling: boolean;
  notes: string[];
  terminals: {
    sensors: string[];
    relays: string[];
    pwm: string[];
    inputs24v: string[];
  };
}

export interface CoparScheme {
  id: string;
  name: string;
  subtitle: string;
  categoryText: string;
  circuitsText: string;
  solarPvText: string;
  fbh: boolean;
  radiator: boolean;
  mixed: boolean;
  hygieneWw: boolean;
  cooling: boolean;
  notes: string[];
  terminals: {
    sensors: string[];
    relays: string[];
    pwm: string[];
    inputs24v: string[];
  };
}

export const LAMBDA_SCHEMES: readonly LambdaScheme[] = [
  {
    id: '111_000',
    name: '111_000 · Direktkreis mit Boiler',
    type: 'standard',
    categoryText: 'Direktkreis (nur FBH)',
    waterType: 'Boiler',
    bufferType: 'keiner',
    fbh: true,
    radiator: false,
    mixed: false,
    hygieneWw: false,
    cooling: true,
    notes: [
      'HINWEIS! Nicht für Heizkörper geeignet!',
      'Mindestdurchfluss durch Heizkreis muss jederzeit gewährleistet werden (Einsatz von Einzelraumregelungen und Stellmotoren nur eingeschränkt möglich).',
      'Wärmetauscherfläche im Boiler sollte ca. 0,4 m²/kW betragen.',
      'Mindestens 300 l Volumen für Brauchwasser vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42 (Außen)', 'X35 (Boiler oben)', 'X36 (Boiler unten)'],
      relays: ['X28 (USV)', 'X9 (Heizstab 400V)', 'X2 (Ladepumpe 230V)', 'X5 (Zirkulation)'],
      pwm: ['X57 (Ladepumpe Drehzahl)'],
      inputs24v: ['X51/X58 (Taupunktwächter)'],
    },
  },
  {
    id: '112_000',
    name: '112_000 · 2-Speicherlösung mit Boiler & Puffer',
    type: 'standard',
    categoryText: '2-Speicher (Boiler + Heizpuffer)',
    waterType: 'Boiler',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: false,
    cooling: true,
    notes: [
      'Wärmetauscherfläche im Boiler sollte ca. 0,4 m²/kW betragen.',
      'Mindestens 300 l Volumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: [
        'X42 (Außen)',
        'X35 (Boiler oben)',
        'X36 (Boiler unten)',
        'X31 (Puffer oben)',
        'X37 (HKR1 Vorlauf)',
        'X38 (HKR2 Vorlauf)',
        'X39 (HKR3 Vorlauf)',
      ],
      relays: [
        'X28 (USV)',
        'X9 (Heizstab 400V)',
        'X2 (Ladepumpe 230V)',
        'X7 (Pumpe HKR1)',
        'X8 (Pumpe HKR2)',
        'X5 (Pumpe HKR3/Zirkulation)',
        'X11 (Mischer HKR1)',
        'X12 (Mischer HKR2)',
        'X13 (Mischer HKR3)',
      ],
      pwm: ['X57 (Ladepumpe Drehzahl)'],
      inputs24v: ['X51/X58 (Taupunkt/EVU)'],
    },
  },
  {
    id: '114_000',
    name: '114_000 · 2-Speicherlösung Puffer / Boiler',
    type: 'standard',
    categoryText: 'Kombinierter 2-Speicher',
    waterType: 'Boiler',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: false,
    cooling: true,
    notes: [
      'Wärmetauscherfläche im Boiler sollte ca. 0,4 m²/kW betragen.',
      'Mindestens 300 l Volumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Um häufige Schaltungen und kurze Laufzeiten zu verhindern: Mindestabnahme der Heizkreise gewährleisten (20% der Heizkreise dauerhaft geöffnet).',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: [
        'X42 (Außen)',
        'X35 (Boiler oben)',
        'X36 (Boiler unten)',
        'X31 (Puffer oben)',
        'X37 (HKR1)',
      ],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe)', 'X7 (HKR1)', 'X11 (Mischer HKR1)'],
      pwm: ['X57 (Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunkt)'],
    },
  },
  {
    id: '121_000',
    name: '121_000 · Direktkreis mit Frischwassersystem (FWS)',
    type: 'standard',
    categoryText: 'Direktkreis mit FWS',
    waterType: 'Puffer + FWS',
    bufferType: 'keiner',
    fbh: true,
    radiator: false,
    mixed: false,
    hygieneWw: true,
    cooling: true,
    notes: [
      'HINWEIS! Nicht für Heizkörper geeignet!',
      'Mindestdurchfluss durch Heizkreis muss jederzeit gewährleistet werden (Einsatz von ERR nur eingeschränkt möglich).',
      'Maximale Zapfleistung des Frischwassersystems beachten.',
      'Mindestens 500 l Volumen für Brauchwasser vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: [
        'X42 (Außen)',
        'X35 (WW-Puffer oben)',
        'X36 (WW-Puffer unten)',
        'X32 (FWS Auslauf)',
      ],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe & FWS)', 'X5 (Zirkulation)'],
      pwm: ['X57 (WP-Ladepumpe)', 'X56 (FWS-Pumpe)'],
      inputs24v: ['X60 (Flow-Switch FWS)', 'X51/X58 (Taupunkt)'],
    },
  },
  {
    id: '122_000',
    name: '122_000 · 2-Speicherlösung mit FWS',
    type: 'standard',
    categoryText: '2-Speicher (FWS-Puffer + Heizpuffer)',
    waterType: 'Puffer + FWS',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'Maximale Zapfleistung des Frischwassersystems beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35 (WW-Puffer)', 'X31 (Heizpuffer)', 'X32 (FWS)', 'X37 (HKR1)'],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Dauerspannung)', 'X7 (HKR1)', 'X11 (Mischer)'],
      pwm: ['X57 (Ladepumpe)', 'X56 (FWS)'],
      inputs24v: ['X60 (Flow-Switch)', 'X51/X58 (Taupunkt)'],
    },
  },
  {
    id: '123_000',
    name: '123_000 · Kombispeicher mit FWS',
    type: 'standard',
    categoryText: 'Kombispeicher mit FWS',
    waterType: 'FWS',
    bufferType: 'Kombi',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: false,
    notes: [
      'HINWEIS: Keine aktive Kühlung im Kombispeicher möglich!',
      'Maximale Zapfleistung des Frischwassersystems beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
    ],
    terminals: {
      sensors: ['X42', 'X35 (Kombi oben)', 'X31 (Kombi Mitte)', 'X32 (FWS)', 'X37 (HKR1)'],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe)', 'X7 (HKR1)', 'X11 (Mischer)'],
      pwm: ['X57 (Ladepumpe)', 'X56 (FWS)'],
      inputs24v: ['X60 (Flow-Switch)'],
    },
  },
  {
    id: '131_000',
    name: '131_000 · Direktkreis mit Hygienespeicher',
    type: 'standard',
    categoryText: 'Direktkreis mit Hygiene-Wellrohr',
    waterType: 'Hygiene',
    bufferType: 'keiner',
    fbh: true,
    radiator: false,
    mixed: false,
    hygieneWw: true,
    cooling: true,
    notes: [
      'HINWEIS! Nicht für Heizkörper geeignet!',
      'Mindestdurchfluss durch Heizkreis muss jederzeit gewährleistet werden (Einsatz von ERR nur eingeschränkt möglich).',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Zapfleistung des Speichers bei geringen Speichertemperaturen (50 °C) beachten.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42 (Außen)', 'X35 (Hygiene oben)', 'X36 (Hygiene unten)'],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe)', 'X5 (Zirkulation)'],
      pwm: ['X57 (Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunkt)'],
    },
  },
  {
    id: '132_000',
    name: '132_000 · 2-Speicherlösung mit Hygienespeicher',
    type: 'standard',
    categoryText: '2-Speicher (Hygiene + Heizpuffer)',
    waterType: 'Hygiene',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'Zapfleistung des Speichers bei geringen Speichertemperaturen (50 °C) beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35 (Hygiene)', 'X31 (Heizpuffer)', 'X37 (HKR1)'],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe)', 'X7 (HKR1)', 'X11 (Mischer)'],
      pwm: ['X57 (Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunkt)'],
    },
  },
  {
    id: '133_000',
    name: '133_000 · Kombispeicher mit Hygiene-Wellrohr',
    type: 'standard',
    categoryText: 'Kombispeicher Hygiene',
    waterType: 'Hygiene',
    bufferType: 'Kombi',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: false,
    notes: [
      'HINWEIS: Keine aktive Kühlung im Kombispeicher möglich!',
      'Zapfleistung des Speichers bei geringen Speichertemperaturen (50 °C) beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
    ],
    terminals: {
      sensors: ['X42', 'X35 (Hygiene oben)', 'X31 (Kombi Mitte)', 'X37 (HKR1)'],
      relays: ['X28 (USV)', 'X9 (Heizstab)', 'X2 (Ladepumpe)', 'X7 (HKR1)', 'X11 (Mischer)'],
      pwm: ['X57 (Ladepumpe)'],
      inputs24v: ['X51/X58'],
    },
  },
  {
    id: '222_000',
    name: '222_000 · 2er Kaskade mit 2 Puffern & FWS',
    type: 'special',
    categoryText: 'Kaskade (2x WP, 2 Puffer, FWS)',
    waterType: 'Puffer + FWS',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'Maximale Zapfleistung des Frischwassersystems beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 2x 4,6 l/kW (9,2 l/kW) Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35', 'X31', 'X32', 'X37'],
      relays: ['X28 (USV)', 'X9', 'X2', 'X7', 'X11', 'X1, X12_2 (ARC Kaskadenbus)'],
      pwm: ['X57', 'X56'],
      inputs24v: ['X60', 'X51/X58'],
    },
  },
  {
    id: '312_000',
    name: '312_000 · 3er Kaskade mit Boiler & Puffer',
    type: 'special',
    categoryText: 'Kaskade (3x WP, Boiler, Puffer)',
    waterType: 'Boiler',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: false,
    cooling: true,
    notes: [
      'Wärmetauscherfläche im Boiler sollte ca. 0,4 m²/kW betragen.',
      'Mindestens 300 l Volumen für Brauchwasser vorsehen.',
      'Mindestens 3x 4,6 l/kW (13,8 l/kW) Nennleistung als Puffervolumen vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35', 'X36', 'X31', 'X37'],
      relays: ['X28', 'X9', 'X2', 'X7', 'X11', 'ARC Kaskadenbus'],
      pwm: ['X57'],
      inputs24v: ['X51/X58'],
    },
  },
  {
    id: '122_030',
    name: '122_030 · 2-Speicher mit FWS & Solar',
    type: 'special',
    categoryText: 'Solarunterstützung auf beide Speicher',
    waterType: 'Puffer + FWS',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'Solaranlage über Solar-USV X13 und Solarpumpe X5 auf beide Speicher eingebunden.',
      'Maximale Zapfleistung des Frischwassersystems beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Nennleistung als Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35', 'X31', 'X32', 'Fühler 1 Kollektor', 'Fühler 3 & 4 Speicher unten'],
      relays: ['X28 (WP-USV)', 'X13 (Solar-USV)', 'X5 (Solarpumpe)', 'X9', 'X2', 'X7', 'X11'],
      pwm: ['X57', 'X56'],
      inputs24v: ['X60', 'X51/X58'],
    },
  },
  {
    id: '132_300',
    name: '132_300 · 2-Speicher mit Hygiene & 2. WEZ',
    type: 'special',
    categoryText: 'Externer Wärmeerzeuger',
    waterType: 'Hygiene',
    bufferType: 'Puffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'Externer Wärmeerzeuger (Biomasse/Kessel) über Anforderung X9 und 2. USV X28 eingebunden.',
      'Zapfleistung des Speichers bei geringen Speichertemperaturen (50 °C) beachten.',
      'Mindestens 500 l Puffervolumen für Brauchwasser vorsehen.',
      'Mindestens 6,4 l/kW Puffervolumen für Heizung vorsehen.',
      'Im Gebäude keine automatischen Entlüfter und Sicherheitsventile verwenden (Sicherheitsventil befindet sich im Gerät).',
      'Taupunkt bei aktiver Kühlung beachten.',
    ],
    terminals: {
      sensors: ['X42', 'X35', 'X31', 'X37'],
      relays: ['X28 (WP-USV)', 'X28_2 (WEZ-USV)', 'X9 (WEZ Anforderung)', 'X2', 'X7', 'X11'],
      pwm: ['X57'],
      inputs24v: ['X51/X58'],
    },
  },
  {
    id: 'ECO_SPEICHER',
    name: 'ECO-Speicher · Kompakt-Zentrale vorverkabelt',
    type: 'special',
    categoryText: 'Vorverkabelte Zentrale (Boiler + Puffer)',
    waterType: 'ECO',
    bufferType: 'ECO',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: false,
    cooling: true,
    notes: [
      'HINWEIS! Der gesamte hydraulische Aufbau ist demontierbar, um Einbringung und Transport in den Heizraum zu erleichtern.',
      'Vorverkabelte Zentrale: Boiler oben (X35), Puffer unten (X31).',
      'Integrierter AHC 1 Regler, Ladepumpe (X2/X57), Heizstab (X9) und bis zu 2 gemischte HKR.',
      'Warmwasser-Zapfleistung bei niedrigen Speichertemperaturen (z. B. 50 °C) beachten.',
      'Bei aktiver Kühlung unbedingt den Taupunkt berücksichtigen.',
    ],
    terminals: {
      sensors: [
        'AHC1 X42 (Außen)',
        'AHC1 X35 (Boiler)',
        'AHC1 X31 (Puffer)',
        'AHC1 X37/X38 (HKR1/2)',
      ],
      relays: [
        'AHC1 X28 (USV)',
        'AHC1 X9 (Heizstab)',
        'AHC1 X2 (Ladepumpe)',
        'AHC1 X7/X8 (Pumpe HKR1/2)',
        'AHC1 X11/X12 (Mischer HKR1/2)',
      ],
      pwm: ['AHC1 X57 (Ladepumpe PWM)'],
      inputs24v: ['Taupunktwächter'],
    },
  },
];

export const COPAR_SCHEMES: readonly CoparScheme[] = [
  {
    id: 'copar-1hk',
    name: 'copar-1hk · 1 Heizkreis (Flächenheizung oder Heizkörper)',
    subtitle: 'Copar-Wärmepumpenspeicher mit 1 Heizkreis (FBH oder HK) & Trinkwasser-Wellrohr',
    categoryText: '1 Heizkreis (FBH oder HK)',
    circuitsText: '1 Heizkreis (FBH 35/28 °C oder HK 45/40 °C)',
    solarPvText: 'Keine (Reiner Wärmepumpenbetrieb)',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'WICHTIG R290: Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!',
      'Fühlerbelegung: X35 (WW oben), X36 (WW unten/Zirkulation), X31 (Puffer).',
      'Unterer Fühler: „Fühler Mastermodul“, also keinen physischen Fühler unten verbauen, nur in der Regelung einstellen.',
      'Beispielhydraulik: Die Hydraulik ist jeweils mit dem Wärmepumpenhersteller abzustimmen, die jeweiligen Sicherheitsbestimmungen sind zu beachten.',
      'Verbrühungsschutz am TWW-Ausgang thermostatisch vorsehen.',
    ],
    terminals: {
      sensors: [
        'X35 (WW oben)',
        'X36 (WW unten / Zirkulation)',
        'X31 (Pufferspeicher)',
        'Unterer Fühler: „Fühler Mastermodul“ (nur in Regelung einstellen)',
      ],
      relays: ['X28 (USV)', 'X7 (Heizungspumpe HKR1)', 'X11 (Mischer HKR1, falls gemischt)'],
      pwm: ['X57 (WP-Ladepumpe Drehzahl)'],
      inputs24v: ['X51/X58 (Taupunktwächter / Freigabe)'],
    },
  },
  {
    id: 'copar-2hk',
    name: 'copar-2hk · 2 Heizkreise (FBH + HK)',
    subtitle: 'Copar-Wärmepumpenspeicher mit EG (FBH gemischt) & OG (HK ungemischt)',
    categoryText: '2 Heizkreise getrennt (FBH + HK)',
    circuitsText: '2 Kreise: EG (FBH gemischt 35/28 °C) + OG (HK 45/40 °C)',
    solarPvText: 'Keine',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'WICHTIG R290: Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!',
      'Fühlerbelegung: X35 (WW oben), X36 (WW unten/Zirkulation), X31 (Puffer).',
      'Unterer Fühler: „Fühler Mastermodul“, also keinen physischen Fühler unten verbauen, nur in der Regelung einstellen.',
      'EG mit Flächenheizung (35/28 °C) über Mischer; OG mit Heizkörpern (45/40 °C).',
      'Beispielhydraulik: Die Hydraulik ist jeweils mit dem Wärmepumpenhersteller abzustimmen.',
    ],
    terminals: {
      sensors: [
        'X35 (WW oben)',
        'X36 (WW unten / Zirkulation)',
        'X31 (Pufferspeicher)',
        'Unterer Fühler: Mastermodul (Regelung)',
      ],
      relays: ['X28 (USV)', 'X7 (Pumpe HK1 FBH)', 'X8 (Pumpe HK2 HK)', 'X11 (Mischer HK1)'],
      pwm: ['X57 (WP-Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunktwächter)'],
    },
  },
  {
    id: 'copar-2hk-tubra',
    name: 'copar-2hk-tubra · 2 Heizkreise + PV-Heizstab „Tubra“',
    subtitle: 'Copar-Wärmepumpenspeicher mit 2 Heizkreisen & PV-Elektroheizeinsatz Tubra',
    categoryText: '2 Heizkreise + PV-Heizeinsatz',
    circuitsText: '2 Kreise: EG (FBH 35/28 °C) + OG (HK 45/40 °C)',
    solarPvText: 'PV-Heizstab „Tubra“ (Überschussnutzung)',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'WICHTIG R290: Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!',
      'Fühlerbelegung: X35 (WW oben), X36 (WW unten/Zirkulation), X31 (Puffer).',
      'Unterer Fühler: „Fühler Mastermodul“, also keinen physischen Fühler unten verbauen, nur in der Regelung einstellen.',
      'Elektroheizeinsatz „Tubra“ zur stufenlosen Nutzung von Photovoltaik-Überschussstrom im oberen Speicherbereich.',
      'Beispielhydraulik: Vor Ausführung mit dem Wärmepumpenhersteller abstimmen.',
    ],
    terminals: {
      sensors: [
        'X35 (WW oben)',
        'X36 (WW unten / Zirkulation)',
        'X31 (Pufferspeicher)',
        'Unterer Fühler: Mastermodul',
      ],
      relays: [
        'X28 (USV)',
        'X7 (Pumpe FBH)',
        'X8 (Pumpe HK)',
        'X11 (Mischer FBH)',
        'Tubra Freigabe / PV-Signal',
      ],
      pwm: ['X57 (WP-Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunktwächter)'],
    },
  },
  {
    id: 'copar-solar-ww',
    name: 'copar-solar-ww · 2 Heizkreise + Solarthermie (Warmwasser)',
    subtitle: 'Copar-Wärmepumpenspeicher mit 2 HK & solarer Warmwasserbereitung (Platten-WT)',
    categoryText: '2 Heizkreise + Solar (WW)',
    circuitsText: '2 Kreise: EG (FBH 35/28 °C) + OG (HK 45/40 °C)',
    solarPvText: 'Solarthermie auf Trinkwarmwasser (Platten-WT)',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'WICHTIG R290: Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!',
      'Fühlerbelegung: X35 (WW oben), X36 (WW unten/Zirkulation), X31 (Puffer).',
      'Unterer Fühler: „Fühler Mastermodul“, also keinen physischen Fühler unten verbauen, nur in der Regelung einstellen.',
      'Solarthermie wird über externen Plattenwärmetauscher in die obere Trinkwasserzone des Copar-Speichers übertragen.',
      'Beispielhydraulik: Vor Installation mit dem Hersteller abstimmen.',
    ],
    terminals: {
      sensors: [
        'X35 (WW oben)',
        'X36 (WW unten / Zirkulation)',
        'X31 (Pufferspeicher)',
        'Unterer Fühler: Mastermodul',
        'Kollektorfühler T',
      ],
      relays: [
        'X28 (USV)',
        'X7 (Pumpe FBH)',
        'X8 (Pumpe HK)',
        'X11 (Mischer FBH)',
        'Solar-Ladepumpe / Solarkreispumpe',
      ],
      pwm: ['X57 (WP-Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunktwächter)'],
    },
  },
  {
    id: 'copar-solar-ww-hz',
    name: 'copar-solar-ww-hz · 2 Heizkreise + Solarthermie (WW & Heizung)',
    subtitle:
      'Copar-Wärmepumpenspeicher mit 2 HK & solarer WW- + Heizungsunterstützung (Umschaltventil)',
    categoryText: '2 Heizkreise + Solar (WW & HZ)',
    circuitsText: '2 Kreise: EG (FBH 35/28 °C) + OG (HK 45/40 °C)',
    solarPvText: 'Solarthermie für Warmwasser & Heizungspuffer',
    fbh: true,
    radiator: true,
    mixed: true,
    hygieneWw: true,
    cooling: true,
    notes: [
      'WICHTIG R290: Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!',
      'Fühlerbelegung: X35 (WW oben), X36 (WW unten/Zirkulation), X31 (Puffer).',
      'Unterer Fühler: „Fühler Mastermodul“, also keinen physischen Fühler unten verbauen, nur in der Regelung einstellen.',
      'Solarthermie mit Umschaltventil zur wahlweisen Beladung des oberen Warmwasserbereichs oder des unteren Heizungspuffers.',
      'Beispielhydraulik: Die Ausführung ist mit dem Wärmepumpenhersteller abzustimmen.',
    ],
    terminals: {
      sensors: [
        'X35 (WW oben)',
        'X36 (WW unten / Zirkulation)',
        'X31 (Pufferspeicher)',
        'Unterer Fühler: Mastermodul',
        'Kollektorfühler T',
      ],
      relays: [
        'X28 (USV)',
        'X7 (Pumpe FBH)',
        'X8 (Pumpe HK)',
        'X11 (Mischer FBH)',
        'Umschaltventil Solar (WW / Puffer)',
        'Solar-Ladepumpen',
      ],
      pwm: ['X57 (WP-Ladepumpe)'],
      inputs24v: ['X51/X58 (Taupunktwächter)'],
    },
  },
];

export const POWER_CHIPS = [
  { value: 10, label: 'EU10L (10 kW)' },
  { value: 13, label: 'EU13L (13 kW)' },
  { value: 15, label: 'EU15L (15 kW)' },
  { value: 20, label: 'EU20L (20 kW)' },
];

export const SOURCE_LAMBDA =
  'Quelle: LAMBDA Wärmepumpen GmbH – Prinzipschemen EU10–20L (Stand 2026/2), Verwendung mit freundlicher Genehmigung. Prinzipschema – Abweichungen in der Praxis möglich.';

export const SOURCE_COPAR =
  'Quelle: Arvendo GmbH / Copar® – Hydraulikschemen (Stand 02/2026). Beispielhydraulik – mit dem Wärmepumpenhersteller abzustimmen, Abweichungen in der Praxis möglich.';

export function getSchemeImageUrl(category: 'lambda' | 'copar', id: string): string {
  const base = import.meta.env.BASE_URL ?? './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}schemen/${category}/${id}.webp`;
}
