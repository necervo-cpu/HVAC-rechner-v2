export type CurrentType = 'dc' | 'ac1' | 'ac3';
export type CalculationMode = 'voltageDrop' | 'crossSection';
export type LoadInputType = 'current' | 'power';
export type ConductorMaterial = 'copper' | 'aluminum';

export const STANDARD_CROSS_SECTIONS = [
  0.5, 0.75, 1.0, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120,
] as const;

export type StandardCrossSection = (typeof STANDARD_CROSS_SECTIONS)[number];

/** Verlegearten nach DIN VDE 0298-4 (Cu, PVC 70 °C, 30 °C Umgebung, ohne Häufung). */
export type InstallationMethod = 'A2' | 'B2' | 'C' | 'E';

export const INSTALLATION_METHODS: readonly {
  id: InstallationMethod;
  label: string;
  description: string;
}[] = [
  { id: 'A2', label: 'A2', description: 'Mehradrige Leitung in gedämmter Wand' },
  { id: 'B2', label: 'B2', description: 'Leitung im Rohr / Kanal auf oder in der Wand' },
  { id: 'C', label: 'C', description: 'Direkt auf / in Wand (z. B. NYM unter Putz)' },
  { id: 'E', label: 'E', description: 'Frei in Luft / auf gelochter Kabelrinne' },
];

/** Querschnitte, für die Strombelastbarkeitswerte hinterlegt sind (mm²). */
export const AMPACITY_SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70] as const;

/** Iz in A je Verlegeart, Index passend zu AMPACITY_SECTIONS. `two` = 2 belastete Adern, `three` = 3. */
export const AMPACITY_TABLE: Record<
  InstallationMethod,
  { two: readonly number[]; three: readonly number[] }
> = {
  A2: {
    two: [14, 18.5, 25, 32, 43, 57, 75, 92, 110, 139],
    three: [13, 17.5, 23, 29, 39, 52, 68, 83, 99, 125],
  },
  B2: {
    two: [16.5, 23, 30, 38, 52, 69, 90, 111, 133, 168],
    three: [15, 20, 27, 34, 46, 62, 80, 99, 118, 149],
  },
  C: {
    two: [19.5, 27, 36, 46, 63, 85, 112, 138, 168, 213],
    three: [17.5, 24, 32, 41, 57, 76, 96, 119, 144, 184],
  },
  E: {
    two: [22, 30, 40, 51, 70, 94, 119, 148, 180, 232],
    three: [18.5, 25, 34, 43, 60, 80, 101, 126, 153, 196],
  },
};

/** Anzahl belasteter Adern: DC und 1~ = 2, 3~ = 3. */
export function loadedCores(currentType: CurrentType): 2 | 3 {
  return currentType === 'ac3' ? 3 : 2;
}

/** Zulässiger Dauerstrom Iz in A oder null, wenn der Querschnitt nicht in der Tabelle steht. */
export function getAmpacity(
  method: InstallationMethod,
  cores: 2 | 3,
  crossSection: number
): number | null {
  const idx = (AMPACITY_SECTIONS as readonly number[]).indexOf(crossSection);
  if (idx < 0) return null;
  return AMPACITY_TABLE[method][cores === 2 ? 'two' : 'three'][idx];
}

export type OverallStatus = 'ok' | 'warn' | 'critical';

/** Bewertung des Spannungsfalls: ≤ 3 % ok, ≤ 5 % Toleranz, sonst kritisch. */
export function voltageDropStatus(percent: number): OverallStatus {
  if (percent <= 3) return 'ok';
  if (percent <= 5) return 'warn';
  return 'critical';
}

export interface AmpacityAssessment {
  method: InstallationMethod;
  loadedCores: 2 | 3;
  /** Bewerteter Querschnitt in mm² */
  section: number;
  /** Iz des bewerteten Querschnitts, null wenn nicht in der Tabelle */
  iz: number | null;
  /** (I / Iz) · 100, null wenn Iz unbekannt */
  utilizationPercent: number | null;
  /** Kleinster Normquerschnitt für Δu ≤ Grenzwert */
  minSectionVoltageDrop: number | null;
  /** Kleinster Tabellenquerschnitt mit I ≤ Iz, null wenn über 70 mm² */
  minSectionAmpacity: number | null;
  /** max(Spannungsfall, Strombelastbarkeit), null wenn eine Seite keinen Wert liefert */
  recommendedSection: number | null;
  limitedBy: 'ampacity' | 'voltageDrop';
  limitedByText: string;
  /** Spannungsfall in % beim empfohlenen Querschnitt */
  recommendedDropPercent: number | null;
  ampacityStatus: OverallStatus | 'unknown';
  /** Schlechtester Wert aus Spannungsfall und Strombelastbarkeit */
  overallStatus: OverallStatus;
  /** Warntext bei Überlastung, sonst null */
  warning: string | null;
}

const STATUS_RANK: Record<OverallStatus, number> = { ok: 0, warn: 1, critical: 2 };

/** Strombelastbarkeit und Empfehlung (nur Kupfer, Tabelle ohne Häufung). */
export function assessAmpacity(args: {
  method: InstallationMethod;
  currentType: CurrentType;
  current: number;
  section: number;
  dropPercentAtSection: number;
  maxDropPercent: number;
  /** ΔU in V für einen gegebenen Querschnitt in mm² (inkl. Reaktanz X') */
  dropVoltsForSection: (sectionMm2: number) => number;
  voltage: number;
}): AmpacityAssessment {
  const cores = loadedCores(args.currentType);
  const iz = getAmpacity(args.method, cores, args.section);
  const utilization = iz === null ? null : (args.current / iz) * 100;

  const maxVoltageDrop = (args.voltage * args.maxDropPercent) / 100;
  const minSectionVoltageDrop =
    STANDARD_CROSS_SECTIONS.find((s) => args.dropVoltsForSection(s) <= maxVoltageDrop + 1e-9) ?? null;
  const minSectionAmpacity =
    AMPACITY_SECTIONS.find((a) => (getAmpacity(args.method, cores, a) ?? 0) >= args.current) ??
    null;

  const recommendedSection =
    minSectionVoltageDrop !== null && minSectionAmpacity !== null
      ? Math.max(minSectionVoltageDrop, minSectionAmpacity)
      : null;
  const limitedBy =
    minSectionAmpacity === null ||
    (minSectionVoltageDrop !== null && minSectionAmpacity >= minSectionVoltageDrop)
      ? 'ampacity'
      : 'voltageDrop';
  const recommendedDropPercent =
    recommendedSection === null
      ? null
      : (args.dropVoltsForSection(recommendedSection) / args.voltage) * 100;

  let ampacityStatus: AmpacityAssessment['ampacityStatus'] = 'unknown';
  if (utilization !== null) {
    ampacityStatus = utilization > 100 ? 'critical' : utilization >= 85 ? 'warn' : 'ok';
  }
  const dropStatus = voltageDropStatus(args.dropPercentAtSection);
  const overallStatus: OverallStatus =
    ampacityStatus !== 'unknown' && STATUS_RANK[ampacityStatus] > STATUS_RANK[dropStatus]
      ? ampacityStatus
      : dropStatus;

  return {
    method: args.method,
    loadedCores: cores,
    section: args.section,
    iz,
    utilizationPercent: utilization,
    minSectionVoltageDrop,
    minSectionAmpacity,
    recommendedSection,
    limitedBy,
    limitedByText:
      limitedBy === 'ampacity'
        ? 'Begrenzt durch Strombelastbarkeit'
        : 'Begrenzt durch Spannungsfall',
    recommendedDropPercent,
    ampacityStatus,
    overallStatus,
    warning:
      ampacityStatus === 'critical' ? 'Überlastung! Max. Iz überschritten (Leitung zu dünn)' : null,
  };
}

export const CONDUCTIVITY: Record<ConductorMaterial, number> = {
  copper: 56, // m / (Ω · mm²)
  aluminum: 35, // m / (Ω · mm²)
};

/** Typischer Blindwiderstandsbelag X' ≈ 0,08 mΩ/m für AC-Leitungen ab 16 mm² (DIN VDE 0100-520). */
export const AC_REACTANCE_OHM_PER_M = 0.00008;
export const REACTANCE_MIN_SECTION_MM2 = 16;

export function getReactanceOhmPerM(currentType: CurrentType, crossSectionMm2: number): number {
  return currentType !== 'dc' && crossSectionMm2 >= REACTANCE_MIN_SECTION_MM2
    ? AC_REACTANCE_OHM_PER_M
    : 0;
}

function calcDropVoltsAtSection(args: {
  systemFactor: number;
  length: number;
  current: number;
  cosFactor: number;
  sinFactor: number;
  conductivity: number;
  currentType: CurrentType;
  crossSectionMm2: number;
}): number {
  const reactance = getReactanceOhmPerM(args.currentType, args.crossSectionMm2);
  return (
    args.systemFactor *
    args.length *
    args.current *
    (args.cosFactor / (args.conductivity * args.crossSectionMm2) + reactance * args.sinFactor)
  );
}

export interface BaseCalculationInput {
  currentType: CurrentType;
  voltage: number; // U in V
  length: number; // L in m
  material?: ConductorMaterial;
  loadType: LoadInputType;
  current?: number; // I in A
  power?: number; // P in W
  cosPhi?: number; // Wirkleistungsfaktor cos(φ)
  /** Optional: abweichende Leitfähigkeit von Kupfer in m/(Ω·mm²), Standard 56. Aluminium bleibt bei 35. */
  copperKappa?: number;
  /** Verlegeart für die Strombelastbarkeit (nur Kupfer, sonst ignoriert) */
  installationMethod?: InstallationMethod;
}

export interface VoltageDropCalculationInput extends BaseCalculationInput {
  mode: 'voltageDrop';
  crossSection: number; // A in mm²
  /** Grenzwert Spannungsfall für die Empfehlung, Standard 3 % */
  maxDropPercent?: number;
}

export interface CrossSectionCalculationInput extends BaseCalculationInput {
  mode: 'crossSection';
  maxDropPercent: number; // maximal zulässiger Spannungsfall in %
}

export type VoltageDropInput = VoltageDropCalculationInput | CrossSectionCalculationInput;

export interface VoltageDropCalculationResult {
  mode: 'voltageDrop';
  currentType: CurrentType;
  voltage: number;
  current: number;
  power: number;
  length: number;
  cosPhi: number;
  conductivity: number;
  material: ConductorMaterial;
  crossSection: number;
  voltageDrop: number; // ΔU in V
  voltageDropPercent: number; // Δu in %
  voltageAtLoad: number; // U_Ende in V
  /** Nur mit Verlegeart und Kupfer */
  ampacity?: AmpacityAssessment;
}

export interface CrossSectionCalculationResult {
  mode: 'crossSection';
  currentType: CurrentType;
  voltage: number;
  current: number;
  power: number;
  length: number;
  cosPhi: number;
  conductivity: number;
  material: ConductorMaterial;
  maxDropPercent: number;
  maxVoltageDrop: number; // ΔU_max in V
  exactMinCrossSection: number; // A_min in mm²
  standardCrossSection: number | null; // Nächster Normquerschnitt oder null falls > 120
  actualVoltageDrop: number | null; // ΔU mit Normquerschnitt in V
  actualVoltageDropPercent: number | null; // Δu mit Normquerschnitt in %
  voltageAtLoad: number | null;
  /** Nur mit Verlegeart und Kupfer; bewertet den empfohlenen Querschnitt */
  ampacity?: AmpacityAssessment;
}

export type CalculationResult = VoltageDropCalculationResult | CrossSectionCalculationResult;

/**
 * Ermittelt den nächsten Normquerschnitt (>= A_min) aus der Standard-Reihe.
 */
export function findNextStandardCrossSection(minCrossSection: number): number | null {
  if (!Number.isFinite(minCrossSection) || minCrossSection <= 0) {
    return null;
  }
  for (const standard of STANDARD_CROSS_SECTIONS) {
    if (standard >= minCrossSection) {
      return standard;
    }
  }
  return null;
}

/**
 * Berechnet den Strom I in Ampere aus der Leistung P in Watt.
 */
export function calculateCurrentFromPower(
  power: number,
  voltage: number,
  currentType: CurrentType,
  cosPhi: number
): number {
  if (!Number.isFinite(voltage) || voltage <= 0) {
    throw new Error('Spannung muss größer als 0 sein.');
  }
  if (!Number.isFinite(power) || power <= 0) {
    throw new Error('Leistung muss größer als 0 sein.');
  }

  if (currentType === 'dc') {
    return power / voltage;
  }

  if (!Number.isFinite(cosPhi) || cosPhi <= 0 || cosPhi > 1) {
    throw new Error('cos(φ) muss zwischen 0 und 1 liegen.');
  }

  if (currentType === 'ac1') {
    return power / (voltage * cosPhi);
  }

  // 3-phasiger Drehstrom: P = √3 · U · I · cos(φ)
  return power / (Math.sqrt(3) * voltage * cosPhi);
}

/**
 * Berechnet die Schein-/Wirkleistung P in Watt aus dem Strom I in Ampere.
 */
export function calculatePowerFromCurrent(
  current: number,
  voltage: number,
  currentType: CurrentType,
  cosPhi: number
): number {
  if (currentType === 'dc') {
    return voltage * current;
  }
  if (currentType === 'ac1') {
    return voltage * current * cosPhi;
  }
  return Math.sqrt(3) * voltage * current * cosPhi;
}

/**
 * Hauptrechenfunktion für Leitungsquerschnitt & Spannungsabfall.
 */
export function calculateVoltageDrop(input: VoltageDropInput): CalculationResult {
  const { currentType, voltage, length, mode } = input;
  const material = input.material ?? 'copper';
  const copperKappa = input.copperKappa ?? CONDUCTIVITY.copper;
  if (!Number.isFinite(copperKappa) || copperKappa <= 0) {
    throw new Error('Leitfähigkeit κ muss eine positive Zahl sein.');
  }
  const conductivity = material === 'copper' ? copperKappa : CONDUCTIVITY[material];

  if (!Number.isFinite(voltage) || voltage <= 0) {
    throw new Error('Spannung muss eine positive Zahl sein.');
  }
  if (!Number.isFinite(length) || length <= 0) {
    throw new Error('Leitungslänge muss eine positive Zahl sein.');
  }

  const effectiveCosPhi = currentType === 'dc' ? 1.0 : (input.cosPhi ?? 1.0);

  if (
    currentType !== 'dc' &&
    (!Number.isFinite(effectiveCosPhi) || effectiveCosPhi <= 0 || effectiveCosPhi > 1)
  ) {
    throw new Error('cos(φ) muss größer als 0 und maximal 1.0 sein.');
  }

  let current: number;
  let power: number;

  if (input.loadType === 'current') {
    const rawCurrent = input.current;
    if (rawCurrent === undefined || !Number.isFinite(rawCurrent) || rawCurrent <= 0) {
      throw new Error('Strom muss eine positive Zahl sein.');
    }
    current = rawCurrent;
    power = calculatePowerFromCurrent(current, voltage, currentType, effectiveCosPhi);
  } else {
    const rawPower = input.power;
    if (rawPower === undefined || !Number.isFinite(rawPower) || rawPower <= 0) {
      throw new Error('Leistung muss eine positive Zahl sein.');
    }
    power = rawPower;
    current = calculateCurrentFromPower(power, voltage, currentType, effectiveCosPhi);
  }

  // Faktor nach Stromart:
  // DC:  ΔU = (2 · L · I) / (κ · A)
  // 1~:  ΔU = 2 · L · I · (cosφ / (κ · A) + X' · sinφ)
  // 3~:  ΔU = √3 · L · I · (cosφ / (κ · A) + X' · sinφ)
  const systemFactor = currentType === 'ac3' ? Math.sqrt(3) : 2.0;
  const cosFactor = currentType === 'dc' ? 1 : effectiveCosPhi;
  const sinFactor =
    currentType === 'dc' ? 0 : Math.sqrt(Math.max(0, 1 - effectiveCosPhi * effectiveCosPhi));
  const dropAt = (sectionMm2: number) =>
    calcDropVoltsAtSection({
      systemFactor,
      length,
      current,
      cosFactor,
      sinFactor,
      conductivity,
      currentType,
      crossSectionMm2: sectionMm2,
    });

  if (mode === 'voltageDrop') {
    const crossSection = input.crossSection;
    if (!Number.isFinite(crossSection) || crossSection <= 0) {
      throw new Error('Leitungsquerschnitt muss eine positive Zahl sein.');
    }

    const voltageDrop = dropAt(crossSection);
    const voltageDropPercent = (voltageDrop / voltage) * 100;
    const voltageAtLoad = voltage - voltageDrop;

    let ampacity: AmpacityAssessment | undefined;
    if (input.installationMethod && material === 'copper') {
      const limit = input.maxDropPercent ?? 3;
      if (!Number.isFinite(limit) || limit <= 0 || limit >= 100) {
        throw new Error('Maximaler Spannungsfall muss zwischen 0 % und 100 % liegen.');
      }
      ampacity = assessAmpacity({
        method: input.installationMethod,
        currentType,
        current,
        section: crossSection,
        dropPercentAtSection: voltageDropPercent,
        maxDropPercent: limit,
        dropVoltsForSection: dropAt,
        voltage,
      });
    }

    return {
      ...(ampacity ? { ampacity } : {}),
      mode: 'voltageDrop',
      currentType,
      voltage,
      current,
      power,
      length,
      cosPhi: effectiveCosPhi,
      conductivity,
      material,
      crossSection,
      voltageDrop,
      voltageDropPercent,
      voltageAtLoad,
    };
  }

  if (mode === 'crossSection') {
    const maxDropPercent = input.maxDropPercent;
    if (!Number.isFinite(maxDropPercent) || maxDropPercent <= 0 || maxDropPercent >= 100) {
      throw new Error('Maximaler Spannungsfall muss zwischen 0 % und 100 % liegen.');
    }

    const maxVoltageDrop = (voltage * maxDropPercent) / 100;

    // A_min zunächst rein ohmsch, ab 16 mm² unter Berücksichtigung von X'
    const ohmicMin = (systemFactor * length * current * cosFactor) / (conductivity * maxVoltageDrop);
    const standardCrossSection =
      STANDARD_CROSS_SECTIONS.find((s) => dropAt(s) <= maxVoltageDrop + 1e-9) ?? null;

    let exactMinCrossSection = ohmicMin;
    if (
      currentType !== 'dc' &&
      sinFactor > 0 &&
      (ohmicMin >= REACTANCE_MIN_SECTION_MM2 ||
        standardCrossSection === null ||
        standardCrossSection > REACTANCE_MIN_SECTION_MM2)
    ) {
      const reactiveDrop = systemFactor * length * current * AC_REACTANCE_OHM_PER_M * sinFactor;
      const remainingDrop = maxVoltageDrop - reactiveDrop;
      exactMinCrossSection =
        remainingDrop > 0
          ? (systemFactor * length * current * cosFactor) / (conductivity * remainingDrop)
          : Infinity;
    }

    let actualVoltageDrop: number | null = null;
    let actualVoltageDropPercent: number | null = null;
    let voltageAtLoad: number | null = null;

    if (standardCrossSection !== null) {
      actualVoltageDrop = dropAt(standardCrossSection);
      actualVoltageDropPercent = (actualVoltageDrop / voltage) * 100;
      voltageAtLoad = voltage - actualVoltageDrop;
    }

    let ampacity: AmpacityAssessment | undefined;
    if (input.installationMethod && material === 'copper') {
      const probe = assessAmpacity({
        method: input.installationMethod,
        currentType,
        current,
        section: standardCrossSection ?? 120,
        dropPercentAtSection: actualVoltageDropPercent ?? 100,
        maxDropPercent,
        dropVoltsForSection: dropAt,
        voltage,
      });
      const evalSection = probe.recommendedSection ?? standardCrossSection;
      ampacity =
        evalSection === null
          ? probe
          : assessAmpacity({
              method: input.installationMethod,
              currentType,
              current,
              section: evalSection,
              dropPercentAtSection: (dropAt(evalSection) / voltage) * 100,
              maxDropPercent,
              dropVoltsForSection: dropAt,
              voltage,
            });
    }

    return {
      ...(ampacity ? { ampacity } : {}),
      mode: 'crossSection',
      currentType,
      voltage,
      current,
      power,
      length,
      cosPhi: effectiveCosPhi,
      conductivity,
      material,
      maxDropPercent,
      maxVoltageDrop,
      exactMinCrossSection,
      standardCrossSection,
      actualVoltageDrop,
      actualVoltageDropPercent,
      voltageAtLoad,
    };
  }

  throw new Error(`Unbekannter Berechnungsmodus: ${mode}`);
}
