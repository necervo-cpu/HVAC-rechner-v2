export type SensorType =
  | 'PT100'
  | 'PT500'
  | 'PT1000'
  | 'NI1000_DIN'
  | 'LG_NI1000'
  | 'KTY81_110'
  | 'KTY81_210'
  | 'NTC_2K'
  | 'NTC_5K_3470'
  | 'NTC_10K_3435'
  | 'NTC_10K_3977'
  | 'NTC_12K'
  | 'NTC_20K'
  | 'NTC_50K'
  // Altbestand: gespeicherte Voreinstellungen bleiben gültig
  | 'NTC_5K_3977';

type SensorModel = 'pt' | 'nickel' | 'ktyTable' | 'lgNiTable' | 'ntc';

export interface SensorMeta {
  id: SensorType;
  name: string;
  category: 'PTC' | 'NTC';
  model: SensorModel;
  /** PTC: R0 bei 0 °C (KTY: R25 bei 25 °C), NTC: R25 bei 25 °C */
  r0_or_r25: number;
  /** NTC: B-Wert in K */
  beta?: number;
  /** Nickel: Koeffizienten R = R0 (1 + A·T + B·T² + C·T⁴ + D·T⁶) */
  coeffA?: number;
  coeffB?: number;
  coeffC?: number;
  coeffD?: number;
  minTempC: number;
  maxTempC: number;
  /** Technische Unterzeile (Nennwert und Norm, ohne Herstellernamen) */
  description: string;
  /** Nur Altbestand: in der Auswahl nicht anzeigen */
  hidden?: boolean;
}

const PT_NORM = 'DIN EN 60751';

function pt(id: SensorType, r0: number): SensorMeta {
  return {
    id,
    name: id,
    category: 'PTC',
    model: 'pt',
    r0_or_r25: r0,
    minTempC: -50,
    maxTempC: 300,
    description: `${r0} Ω @ 0 °C · ${PT_NORM}`,
  };
}

function ntc(id: SensorType, name: string, r25: number, beta: number, hidden = false): SensorMeta {
  const kohm = r25 / 1000;
  return {
    id,
    name,
    category: 'NTC',
    model: 'ntc',
    r0_or_r25: r25,
    beta,
    minTempC: -40,
    maxTempC: 125,
    description: `${String(kohm).replace('.', ',')} kΩ @ 25 °C · B = ${beta}`,
    hidden,
  };
}

export const SENSOR_DEFINITIONS: Record<SensorType, SensorMeta> = {
  PT100: pt('PT100', 100),
  PT500: pt('PT500', 500),
  PT1000: pt('PT1000', 1000),
  NI1000_DIN: {
    id: 'NI1000_DIN',
    name: 'Ni1000 DIN',
    category: 'PTC',
    model: 'nickel',
    r0_or_r25: 1000,
    coeffA: 5.485e-3,
    coeffB: 6.65e-6,
    coeffC: 2.805e-11,
    coeffD: -2.0e-17,
    minTempC: -40,
    maxTempC: 150,
    description: '1000 Ω @ 0 °C · DIN 43760 · TK 6180',
  },
  LG_NI1000: {
    id: 'LG_NI1000',
    name: 'LG-Ni1000',
    category: 'PTC',
    model: 'lgNiTable',
    r0_or_r25: 1000,
    minTempC: -50,
    maxTempC: 150,
    description: '1000 Ω @ 0 °C · TK 5000',
  },
  KTY81_110: {
    id: 'KTY81_110',
    name: 'KTY 81-110',
    category: 'PTC',
    model: 'ktyTable',
    r0_or_r25: 1000,
    minTempC: -40,
    maxTempC: 150,
    description: '1000 Ω @ 25 °C · Silizium-PTC',
  },
  KTY81_210: {
    id: 'KTY81_210',
    name: 'KTY 81-210',
    category: 'PTC',
    model: 'ktyTable',
    r0_or_r25: 2000,
    minTempC: -40,
    maxTempC: 150,
    description: '2000 Ω @ 25 °C · Silizium-PTC',
  },
  NTC_2K: ntc('NTC_2K', 'NTC 2k', 2000, 3528),
  NTC_5K_3470: ntc('NTC_5K_3470', 'NTC 5k', 5000, 3470),
  NTC_10K_3435: ntc('NTC_10K_3435', 'NTC 10k (B3435)', 10000, 3435),
  NTC_10K_3977: ntc('NTC_10K_3977', 'NTC 10k (B3977)', 10000, 3977),
  NTC_12K: ntc('NTC_12K', 'NTC 12k', 12000, 3740),
  NTC_20K: ntc('NTC_20K', 'NTC 20k', 20000, 3950),
  NTC_50K: ntc('NTC_50K', 'NTC 50k', 50000, 3950),
  NTC_5K_3977: ntc('NTC_5K_3977', 'NTC 5k (B3977)', 5000, 3977, true),
};

/** Reihenfolge der Auswahl, gruppiert nach PTC und NTC */
export const SENSOR_GROUPS: Record<'PTC' | 'NTC', readonly SensorType[]> = {
  PTC: ['PT100', 'PT500', 'PT1000', 'NI1000_DIN', 'LG_NI1000', 'KTY81_110', 'KTY81_210'],
  NTC: ['NTC_2K', 'NTC_5K_3470', 'NTC_10K_3435', 'NTC_10K_3977', 'NTC_12K', 'NTC_20K', 'NTC_50K'],
};

// DIN EN 60751 Konstanten
const PT_A = 3.9083e-3;
const PT_B = -5.775e-7;
const PT_C = -4.183e-12;
const T0_K = 273.15;

// Stützpunkttabelle für KTY81-210 (-40 °C bis +150 °C, NXP-Datenblatt Rev. 5, typische Werte)
// KTY81-110 hat exakt die halben Widerstandswerte
export const KTY81_210_TABLE: readonly { tempC: number; ohm: number }[] = [
  { tempC: -40, ohm: 1135 },
  { tempC: -30, ohm: 1247 },
  { tempC: -20, ohm: 1367 },
  { tempC: -10, ohm: 1495 },
  { tempC: 0, ohm: 1630 },
  { tempC: 10, ohm: 1772 },
  { tempC: 20, ohm: 1922 },
  { tempC: 25, ohm: 2000 },
  { tempC: 30, ohm: 2080 },
  { tempC: 40, ohm: 2245 },
  { tempC: 50, ohm: 2417 },
  { tempC: 60, ohm: 2597 },
  { tempC: 70, ohm: 2785 },
  { tempC: 80, ohm: 2980 },
  { tempC: 90, ohm: 3182 },
  { tempC: 100, ohm: 3392 },
  { tempC: 110, ohm: 3607 },
  { tempC: 120, ohm: 3817 },
  { tempC: 130, ohm: 4008 },
  { tempC: 140, ohm: 4166 },
  { tempC: 150, ohm: 4280 },
];

// Stützpunkttabelle für LG-Ni1000 (TK 5000, -50 °C bis +150 °C)
export const LG_NI1000_TABLE: readonly { tempC: number; ohm: number }[] = [
  { tempC: -50, ohm: 790.88 },
  { tempC: -40, ohm: 830.83 },
  { tempC: -30, ohm: 871.69 },
  { tempC: -20, ohm: 913.48 },
  { tempC: -10, ohm: 956.24 },
  { tempC: 0, ohm: 1000.0 },
  { tempC: 10, ohm: 1044.79 },
  { tempC: 20, ohm: 1090.65 },
  { tempC: 25, ohm: 1114.0 },
  { tempC: 30, ohm: 1137.62 },
  { tempC: 40, ohm: 1185.71 },
  { tempC: 50, ohm: 1234.98 },
  { tempC: 60, ohm: 1285.45 },
  { tempC: 70, ohm: 1337.15 },
  { tempC: 80, ohm: 1390.12 },
  { tempC: 90, ohm: 1444.39 },
  { tempC: 100, ohm: 1500.0 },
  { tempC: 110, ohm: 1556.98 },
  { tempC: 120, ohm: 1615.37 },
  { tempC: 130, ohm: 1675.2 },
  { tempC: 140, ohm: 1736.5 },
  { tempC: 150, ohm: 1799.31 },
];

// KTY 81-110 hat exakt die halben Widerstandswerte des KTY 81-210
export const KTY81_110_TABLE: readonly { tempC: number; ohm: number }[] = KTY81_210_TABLE.map(
  (p) => ({ tempC: p.tempC, ohm: p.ohm / 2 })
);

/**
 * Lineare Interpolation zwischen Tabellenstützpunkten (Temperatur -> Widerstand)
 */
function interpolateTableForward(
  table: readonly { tempC: number; ohm: number }[],
  tempC: number
): number {
  if (tempC <= table[0].tempC) return table[0].ohm;
  if (tempC >= table[table.length - 1].tempC) return table[table.length - 1].ohm;

  for (let i = 0; i < table.length - 1; i++) {
    const p1 = table[i];
    const p2 = table[i + 1];
    if (tempC >= p1.tempC && tempC <= p2.tempC) {
      const frac = (tempC - p1.tempC) / (p2.tempC - p1.tempC);
      return p1.ohm + frac * (p2.ohm - p1.ohm);
    }
  }
  return table[table.length - 1].ohm;
}

/**
 * Inverse lineare Interpolation zwischen Tabellenstützpunkten (Widerstand -> Temperatur)
 */
function interpolateTableInverse(
  table: readonly { tempC: number; ohm: number }[],
  ohm: number
): number {
  if (ohm <= table[0].ohm) return table[0].tempC;
  if (ohm >= table[table.length - 1].ohm) return table[table.length - 1].tempC;

  for (let i = 0; i < table.length - 1; i++) {
    const p1 = table[i];
    const p2 = table[i + 1];
    if (ohm >= p1.ohm && ohm <= p2.ohm) {
      const frac = (ohm - p1.ohm) / (p2.ohm - p1.ohm);
      return p1.tempC + frac * (p2.tempC - p1.tempC);
    }
  }
  return table[table.length - 1].tempC;
}

function ktyTable(sensor: SensorType) {
  return sensor === 'KTY81_110' ? KTY81_110_TABLE : KTY81_210_TABLE;
}

function ptResistance(r0: number, t: number): number {
  return t >= 0
    ? r0 * (1 + PT_A * t + PT_B * t * t)
    : r0 * (1 + PT_A * t + PT_B * t * t + PT_C * (t - 100) * Math.pow(t, 3));
}

function nickelResistance(meta: SensorMeta, t: number): number {
  const a = meta.coeffA ?? 0;
  const b = meta.coeffB ?? 0;
  const c = meta.coeffC ?? 0;
  const d = meta.coeffD ?? 0;
  const t2 = t * t;
  const t4 = t2 * t2;
  return meta.r0_or_r25 * (1 + a * t + b * t2 + c * t4 + d * t4 * t2);
}

/**
 * Berechnet den Widerstand in Ohm aus der Temperatur in °C.
 */
export function tempToResistance(sensor: SensorType, tempC: number): number {
  if (!Number.isFinite(tempC)) {
    throw new Error('Temperatur muss eine gültige Zahl sein.');
  }

  const meta = SENSOR_DEFINITIONS[sensor];
  if (!meta) {
    throw new Error(`Unbekannter Fühlertyp: ${sensor}`);
  }

  if (tempC < meta.minTempC || tempC > meta.maxTempC) {
    throw new Error(
      `Temperatur ${tempC} °C liegt außerhalb des Messbereichs (${meta.minTempC} bis ${meta.maxTempC} °C).`
    );
  }

  switch (meta.model) {
    case 'pt':
      return ptResistance(meta.r0_or_r25, tempC);
    case 'nickel':
      return nickelResistance(meta, tempC);
    case 'ktyTable':
      return interpolateTableForward(ktyTable(sensor), tempC);
    case 'lgNiTable':
      return interpolateTableForward(LG_NI1000_TABLE, tempC);
    case 'ntc':
      return meta.r0_or_r25 * Math.exp(meta.beta! * (1 / (tempC + T0_K) - 1 / (25 + T0_K)));
  }
}

/**
 * Berechnet die Temperatur in °C aus dem Widerstand in Ohm.
 */
export function resistanceToTemp(sensor: SensorType, resistanceOhm: number): number {
  if (!Number.isFinite(resistanceOhm) || resistanceOhm <= 0) {
    throw new Error('Widerstand muss eine positive Zahl größer 0 Ω sein.');
  }

  const meta = SENSOR_DEFINITIONS[sensor];
  if (!meta) {
    throw new Error(`Unbekannter Fühlertyp: ${sensor}`);
  }

  // Minimal- und Maximalwiderstand im Messbereich ermitteln
  const minR = tempToResistance(sensor, meta.minTempC);
  const maxR = tempToResistance(sensor, meta.maxTempC);
  const allowedLower = Math.min(minR, maxR);
  const allowedUpper = Math.max(minR, maxR);

  // Separate relative Toleranzen am jeweiligen Rand (0,1 %)
  const lowerTol = allowedLower * 0.001;
  const upperTol = allowedUpper * 0.001;
  if (resistanceOhm < allowedLower - lowerTol || resistanceOhm > allowedUpper + upperTol) {
    throw new Error(
      `Widerstand ${resistanceOhm.toFixed(1)} Ω liegt außerhalb des Bereichs für ${meta.name} (${allowedLower.toFixed(1)} bis ${allowedUpper.toFixed(1)} Ω).`
    );
  }

  switch (meta.model) {
    case 'pt': {
      const r0 = meta.r0_or_r25;
      if (resistanceOhm >= r0) {
        // Exakte quadratische Lösung für T >= 0 °C
        const c = 1 - resistanceOhm / r0;
        const discriminant = PT_A * PT_A - 4 * PT_B * c;
        if (discriminant < 0) {
          throw new Error('Ungültiger Widerstandswert für PT-Fühler.');
        }
        return (-PT_A + Math.sqrt(discriminant)) / (2 * PT_B);
      }
      // Für T < 0 °C: Newton-Raphson Iteration
      let t = (resistanceOhm / r0 - 1) / PT_A;
      for (let iter = 0; iter < 20; iter++) {
        const diff = ptResistance(r0, t) - resistanceOhm;
        if (Math.abs(diff) < 1e-7) break;
        const dRdt =
          r0 * (PT_A + 2 * PT_B * t + PT_C * (4 * Math.pow(t, 3) - 300 * Math.pow(t, 2)));
        t = t - diff / dRdt;
      }
      return t;
    }
    case 'nickel': {
      const a = meta.coeffA!;
      const b = meta.coeffB!;
      const cTerm = meta.coeffC ?? 0;
      const dTerm = meta.coeffD ?? 0;
      const cQuad = 1 - resistanceOhm / meta.r0_or_r25;
      let t = (-a + Math.sqrt(a * a - 4 * b * cQuad)) / (2 * b);
      if (cTerm !== 0 || dTerm !== 0) {
        for (let iter = 0; iter < 20; iter++) {
          const diff = nickelResistance(meta, t) - resistanceOhm;
          if (Math.abs(diff) < 1e-7) break;
          const dRdt =
            meta.r0_or_r25 * (a + 2 * b * t + 4 * cTerm * t ** 3 + 6 * dTerm * t ** 5);
          t -= diff / dRdt;
        }
      }
      return t;
    }
    case 'ktyTable':
      return interpolateTableInverse(ktyTable(sensor), resistanceOhm);
    case 'lgNiTable':
      return interpolateTableInverse(LG_NI1000_TABLE, resistanceOhm);
    case 'ntc': {
      const invTK = 1 / (25 + T0_K) + Math.log(resistanceOhm / meta.r0_or_r25) / meta.beta!;
      return 1 / invTK - T0_K;
    }
  }
}

export interface SurroundingTableEntry {
  offsetK: number;
  tempC: number;
  resistanceOhm: number;
  resistanceKOhm: number;
  isValid: boolean;
}

/**
 * Erzeugt eine kompakte Vergleichstabelle rund um eine Temperatur (-10 K, -5 K, Istwert, +5 K, +10 K).
 */
export function getSensorSurroundingTable(
  sensor: SensorType,
  centerTempC: number
): SurroundingTableEntry[] {
  const meta = SENSOR_DEFINITIONS[sensor];
  const offsets = [-10, -5, 0, 5, 10];

  return offsets.map((offsetK) => {
    const tempC = centerTempC + offsetK;
    const isValid = tempC >= meta.minTempC && tempC <= meta.maxTempC;
    if (!isValid) {
      return {
        offsetK,
        tempC,
        resistanceOhm: 0,
        resistanceKOhm: 0,
        isValid: false,
      };
    }

    const ohm = tempToResistance(sensor, tempC);
    return {
      offsetK,
      tempC,
      resistanceOhm: ohm,
      resistanceKOhm: ohm / 1000,
      isValid: true,
    };
  });
}
