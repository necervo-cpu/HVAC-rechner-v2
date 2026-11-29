import type { PresetModule } from '../lib/calcPresets';

/** Einstellungs-Akkordeon der Module 62–91: Feldbeschreibungen (Zahlenfelder und Auswahlen). */

export interface ExtraNumberField {
  kind: 'number';
  key: string;
  label: string;
  unit: string;
}

export interface ExtraSelectField {
  kind: 'select';
  key: string;
  label: string;
  options: readonly { value: string; label: string }[];
}

export type ExtraField = ExtraNumberField | ExtraSelectField;

export interface ExtraModuleMeta {
  module: PresetModule;
  title: string;
  icon: string;
  color: string;
  fields: readonly ExtraField[];
}

const num = (key: string, label: string, unit: string): ExtraNumberField => ({
  kind: 'number',
  key,
  label,
  unit,
});

export const EXTRA_MODULE_META: readonly ExtraModuleMeta[] = [
  {
    module: 'upsRuntime',
    title: 'USV-Überbrückungszeit',
    icon: 'battery_alert',
    color: 'var(--cat-elektro)',
    fields: [
      num('defaultEfficiency', 'Wirkungsgrad η (Startwert)', '%'),
      num('defaultDod', 'Nutzbare Entladetiefe DoD (Startwert)', '%'),
    ],
  },
  {
    module: 'evCharging',
    title: 'Wallbox-Ladezeit & Reichweite',
    icon: 'ev_station',
    color: 'var(--cat-elektro)',
    fields: [
      num('defaultConsumption', 'Verbrauch (Startwert)', 'kWh/100 km'),
      num('defaultLoss', 'Ladeverlust (Startwert)', '%'),
    ],
  },
  {
    module: 'powerSupply24v',
    title: '24-V-Netzteil-Auslegung',
    icon: 'power',
    color: 'var(--cat-elektro)',
    fields: [num('defaultReservePercent', 'Reservezuschlag (Startwert)', '%')],
  },
  {
    module: 'lightingCalc',
    title: 'Beleuchtungsstärke & Leuchtenzahl',
    icon: 'lightbulb',
    color: 'var(--cat-elektro)',
    fields: [num('defaultFactor', 'Wartungs-/Raumwirkungsgrad (Startwert)', '–')],
  },
  {
    module: 'pvAutarky',
    title: 'PV-Autarkie-Überschlag',
    icon: 'wb_sunny',
    color: 'var(--cat-elektro)',
    fields: [
      num('defaultYield', 'Spezifischer Ertrag', 'kWh/kWp'),
      num('defaultPriceCt', 'Strompreis (Startwert)', 'ct/kWh'),
    ],
  },
  {
    module: 'sensorTolerance',
    title: 'Pt100 / Pt1000 Toleranzklasse',
    icon: 'straighten',
    color: 'var(--cat-msr)',
    fields: [
      {
        kind: 'select',
        key: 'defaultType',
        label: 'Fühlertyp beim Start',
        options: [
          { value: 'PT100', label: 'Pt100' },
          { value: 'PT1000', label: 'Pt1000' },
        ],
      },
      {
        kind: 'select',
        key: 'defaultClass',
        label: 'Klasse beim Start',
        options: [
          { value: 'AA', label: 'Klasse AA' },
          { value: 'A', label: 'Klasse A' },
          { value: 'B', label: 'Klasse B' },
        ],
      },
    ],
  },
  {
    module: 'heatMeterCheck',
    title: 'Wärmemengenzähler-Check',
    icon: 'fact_check',
    color: 'var(--cat-msr)',
    fields: [
      num('okPercent', 'Abweichung „in Ordnung“ bis', '%'),
      num('warnPercent', 'Abweichung „Warnung“ bis', '%'),
    ],
  },
  {
    module: 'ufhPipeLength',
    title: 'FBH-Rohrlänge & Heizkreise',
    icon: 'grid_4x4',
    color: 'var(--cat-hydraulik)',
    fields: [num('defaultMaxCircuitM', 'Max. Kreislänge (Startwert)', 'm')],
  },
  {
    module: 'pipeHeatLoss',
    title: 'Rohrdämmung & Wärmeverlust',
    icon: 'thermostat',
    color: 'var(--cat-hydraulik)',
    fields: [
      num('defaultHours', 'Betriebsstunden (Startwert)', 'h/a'),
      num('defaultPriceCt', 'Energiepreis (Startwert)', 'ct/kWh'),
    ],
  },
  {
    module: 'circulationLoss',
    title: 'Zirkulations-Wärmeverlust',
    icon: 'loop',
    color: 'var(--cat-hydraulik)',
    fields: [
      num('defaultHoursPerDay', 'Laufzeit (Startwert)', 'h/Tag'),
      num('defaultPriceCt', 'Energiepreis (Startwert)', 'ct/kWh'),
    ],
  },
  {
    module: 'wpBufferSizing',
    title: 'WP-Sperrzeit-Pufferspeicher',
    icon: 'hourglass_empty',
    color: 'var(--cat-hydraulik)',
    fields: [num('defaultDeltaT', 'Nutzbare Speicher-Spreizung (Startwert)', 'K')],
  },
  {
    module: 'n2PressureTemp',
    title: 'N₂-Druckprobe Temperatur',
    icon: 'science',
    color: 'var(--cat-klima)',
    fields: [num('toleranceBar', 'Toleranz „in Ordnung“', 'bar')],
  },
  {
    module: 'jazCalc',
    title: 'Wärmepumpen-JAZ',
    icon: 'eco',
    color: 'var(--cat-klima)',
    fields: [num('okMin', 'JAZ „in Ordnung“ ab', '–'), num('warnMin', 'JAZ „Warnung“ ab', '–')],
  },
  {
    module: 'compressionRatio',
    title: 'Verdichter-Druckverhältnis',
    icon: 'speed',
    color: 'var(--cat-klima)',
    fields: [
      num('okMax', 'Druckverhältnis „in Ordnung“ bis', '–'),
      num('warnMax', 'Druckverhältnis „Warnung“ bis', '–'),
    ],
  },
  {
    module: 'acNoiseNeighbor',
    title: 'TA-Lärm-Check Außengerät',
    icon: 'hearing',
    color: 'var(--cat-klima)',
    fields: [
      {
        kind: 'select',
        key: 'defaultArea',
        label: 'Gebiet beim Start',
        options: [
          { value: 'wr', label: 'Reines Wohngebiet' },
          { value: 'wa', label: 'Allgemeines Wohngebiet' },
          { value: 'mi', label: 'Mischgebiet' },
        ],
      },
    ],
  },
  {
    module: 'co2Ventilation',
    title: 'CO₂-Konzentration & Frischluft',
    icon: 'co2',
    color: 'var(--cat-lueftung)',
    fields: [
      num('outdoorPpm', 'Außenluft-CO₂ (Startwert)', 'ppm'),
      num('okBelowPpm', 'CO₂ „in Ordnung“ unter', 'ppm'),
      num('warnMaxPpm', 'CO₂ „Warnung“ bis', 'ppm'),
    ],
  },
  {
    module: 'filterEnergyCost',
    title: 'Filter-Energiekosten',
    icon: 'filter_alt',
    color: 'var(--cat-lueftung)',
    fields: [
      num('defaultEfficiency', 'Ventilator-Wirkungsgrad (Startwert)', '%'),
      num('defaultHours', 'Betriebsstunden (Startwert)', 'h/a'),
      num('defaultPriceCt', 'Strompreis (Startwert)', 'ct/kWh'),
    ],
  },
  {
    module: 'airDiffuser',
    title: 'Auslass-Geschwindigkeit',
    icon: 'air_purifier_gen',
    color: 'var(--cat-lueftung)',
    fields: [
      num('maxVelocityOk', 'Geschwindigkeit „zugfrei“ bis', 'm/s'),
      num('maxVelocityWarn', 'Geschwindigkeit „Warnung“ bis', 'm/s'),
    ],
  },
];
