/**
 * F-Gas & CO₂-Äquivalent nach EU-VO 2024/573 (Anhang I, Anhang II Abschnitt 1 & Anhang VI).
 * Reine Rechenlogik, ohne React.
 */

export type RefrigerantGroup = 'hfkw' | 'hfo' | 'natural';
export type SafetyClass = 'A1' | 'A2L' | 'A3';
export type FGasStatus = 'ok' | 'warn' | 'critical';

export interface Refrigerant {
  id: string;
  name: string;
  gwp: number;
  group: RefrigerantGroup;
  safetyClass: SafetyClass;
  /** Massenanteil an ungesättigten HFKW (Anhang II Abschnitt 1, z. B. R1234yf) */
  hfoMassFraction?: number;
}

export const REFRIGERANTS = [
  { id: 'R32', name: 'R32', gwp: 675, group: 'hfkw', safetyClass: 'A2L' },
  { id: 'R410A', name: 'R410A', gwp: 2088, group: 'hfkw', safetyClass: 'A1' },
  { id: 'R454B', name: 'R454B', gwp: 465, group: 'hfkw', safetyClass: 'A2L', hfoMassFraction: 0.311 },
  { id: 'R454C', name: 'R454C', gwp: 146, group: 'hfkw', safetyClass: 'A2L', hfoMassFraction: 0.785 },
  { id: 'R452B', name: 'R452B', gwp: 697, group: 'hfkw', safetyClass: 'A2L', hfoMassFraction: 0.26 },
  { id: 'R134a', name: 'R134a', gwp: 1430, group: 'hfkw', safetyClass: 'A1' },
  { id: 'R407C', name: 'R407C', gwp: 1774, group: 'hfkw', safetyClass: 'A1' },
  { id: 'R404A', name: 'R404A', gwp: 3922, group: 'hfkw', safetyClass: 'A1' },
  { id: 'R449A', name: 'R449A', gwp: 1396, group: 'hfkw', safetyClass: 'A1', hfoMassFraction: 0.253 },
  { id: 'R513A', name: 'R513A', gwp: 629, group: 'hfkw', safetyClass: 'A1', hfoMassFraction: 0.56 },
  { id: 'R1234yf', name: 'R1234yf', gwp: 0.5, group: 'hfo', safetyClass: 'A2L', hfoMassFraction: 1 },
  { id: 'R290', name: 'R290', gwp: 0.02, group: 'natural', safetyClass: 'A3' },
  { id: 'R744', name: 'R744', gwp: 1, group: 'natural', safetyClass: 'A1' },
] as const satisfies readonly Refrigerant[];

export type RefrigerantId = (typeof REFRIGERANTS)[number]['id'];

export const REFRIGERANT_IDS: readonly RefrigerantId[] = REFRIGERANTS.map((r) => r.id);

export function getRefrigerant(id: string): Refrigerant | undefined {
  return REFRIGERANTS.find((r) => r.id === id);
}

export interface FGasInput {
  refrigerantId: string;
  chargeKg: number;
  isHermetic: boolean;
  hasLeakDetection: boolean;
  /** Art. 5 Abs. 3 EU-VO 2024/573: hermetische Einrichtung in Wohngebäuden (< 3 kg befreit) */
  isResidential?: boolean;
}

export interface FGasResult {
  refrigerant: Refrigerant;
  chargeKg: number;
  gwp: number;
  co2EquivalentTons: number;
  /** Enthaltenes Anhang-II-HFO in kg (falls Gemisch mit HFO-Anteil oder reines HFO) */
  hfoChargeKg?: number;
  /** Maßgebende Regel für die strengste Prüfpflicht */
  governingRule?: 'co2e' | 'hfoKg' | null;
  /** Prüfintervall in Monaten, `null` = keine Dichtheitsprüfpflicht */
  intervalMonths: number | null;
  status: FGasStatus;
  /** Ab dieser Füllmenge (kg) wird das Kältemittel prüfpflichtig, `null` bei natürlichen Kältemitteln */
  thresholdKg: number | null;
  logbookRequired: boolean;
  leakDetectionMandatory: boolean;
  warning: string | null;
}

/** CO₂e-Schwellen in t (Anhang I) bzw. Füllmengen-Schwellen in kg (Anhang II Abschnitt 1) */
const HFKW_TONS = { base: 5, hermetic: 10, tier2: 50, tier3: 500 } as const;
const HFO_KG = { base: 1, hermetic: 2, tier2: 10, tier3: 100 } as const;
const RESIDENTIAL_HERMETIC_EXEMPTION_KG = 3;

const STATUS_RANK: Record<FGasStatus, number> = { ok: 0, warn: 1, critical: 2 };

interface TierEvaluation {
  intervalMonths: number | null;
  status: FGasStatus;
  logbookRequired: boolean;
  leakDetectionMandatory: boolean;
}

function evaluateTier(
  measure: number,
  limits: { base: number; hermetic: number; tier2: number; tier3: number },
  isHermetic: boolean,
  hasLeakDetection: boolean
): TierEvaluation {
  const baseLimit = isHermetic ? limits.hermetic : limits.base;
  if (measure < baseLimit) {
    return {
      intervalMonths: null,
      status: 'ok',
      logbookRequired: false,
      leakDetectionMandatory: false,
    };
  }
  if (measure < limits.tier2) {
    return {
      intervalMonths: hasLeakDetection ? 24 : 12,
      status: 'warn',
      logbookRequired: true,
      leakDetectionMandatory: false,
    };
  }
  if (measure < limits.tier3) {
    return {
      intervalMonths: hasLeakDetection ? 12 : 6,
      status: 'warn',
      logbookRequired: true,
      leakDetectionMandatory: false,
    };
  }
  return {
    intervalMonths: hasLeakDetection ? 6 : 3,
    status: hasLeakDetection ? 'warn' : 'critical',
    logbookRequired: true,
    leakDetectionMandatory: true,
  };
}

const LEAK_DETECTION_WARNING =
  'Leckage-Erkennungssystem ist gesetzlich vorgeschrieben und fehlt. Nachrüsten, bis dahin alle 3 Monate prüfen.';

export function calculateFGas(input: FGasInput): FGasResult {
  const refrigerant = getRefrigerant(input.refrigerantId);
  if (!refrigerant) {
    throw new Error('Unbekanntes Kältemittel.');
  }
  if (!Number.isFinite(input.chargeKg) || input.chargeKg <= 0) {
    throw new Error('Füllmenge muss größer als 0 kg sein.');
  }

  const { chargeKg, isHermetic, hasLeakDetection, isResidential = false } = input;
  const co2EquivalentTons = (chargeKg * refrigerant.gwp) / 1000;
  const hfoFraction = refrigerant.hfoMassFraction;
  const hfoChargeKg = hfoFraction !== undefined ? chargeKg * hfoFraction : undefined;

  const base = {
    refrigerant,
    chargeKg,
    gwp: refrigerant.gwp,
    co2EquivalentTons,
    ...(hfoChargeKg !== undefined ? { hfoChargeKg } : {}),
  };

  if (refrigerant.group === 'natural') {
    return {
      ...base,
      governingRule: null,
      thresholdKg: null,
      intervalMonths: null,
      status: 'ok',
      logbookRequired: false,
      leakDetectionMandatory: false,
      warning: null,
    };
  }

  let rawThresholdKg: number;
  let evaluation: TierEvaluation;
  let governingRule: 'co2e' | 'hfoKg';

  if (refrigerant.group === 'hfo') {
    rawThresholdKg = isHermetic ? HFO_KG.hermetic : HFO_KG.base;
    evaluation = evaluateTier(chargeKg, HFO_KG, isHermetic, hasLeakDetection);
    governingRule = 'hfoKg';
  } else {
    const hfkwBase = isHermetic ? HFKW_TONS.hermetic : HFKW_TONS.base;
    const hfkwThresholdKg = (hfkwBase * 1000) / refrigerant.gwp;
    const hfkwEval = evaluateTier(co2EquivalentTons, HFKW_TONS, isHermetic, hasLeakDetection);

    if (hfoFraction !== undefined && hfoFraction > 0) {
      const hfoBase = isHermetic ? HFO_KG.hermetic : HFO_KG.base;
      const hfoThresholdKg = hfoBase / hfoFraction;
      const hfoEval = evaluateTier(chargeKg * hfoFraction, HFO_KG, isHermetic, hasLeakDetection);

      rawThresholdKg = Math.min(hfkwThresholdKg, hfoThresholdKg);
      governingRule = hfoThresholdKg <= hfkwThresholdKg ? 'hfoKg' : 'co2e';

      const minInterval =
        hfkwEval.intervalMonths === null
          ? hfoEval.intervalMonths
          : hfoEval.intervalMonths === null
            ? hfkwEval.intervalMonths
            : Math.min(hfkwEval.intervalMonths, hfoEval.intervalMonths);

      const worseStatus =
        STATUS_RANK[hfoEval.status] > STATUS_RANK[hfkwEval.status]
          ? hfoEval.status
          : hfkwEval.status;

      evaluation = {
        intervalMonths: minInterval,
        status: worseStatus,
        logbookRequired: hfkwEval.logbookRequired || hfoEval.logbookRequired,
        leakDetectionMandatory: hfkwEval.leakDetectionMandatory || hfoEval.leakDetectionMandatory,
      };
    } else {
      rawThresholdKg = hfkwThresholdKg;
      evaluation = hfkwEval;
      governingRule = 'co2e';
    }
  }

  // Art. 5 Abs. 3 EU-VO 2024/573: Hermetische Anlagen in Wohngebäuden mit < 3 kg Füllmenge befreit
  if (isHermetic && isResidential) {
    const residentialThreshold = Math.max(rawThresholdKg, RESIDENTIAL_HERMETIC_EXEMPTION_KG);
    if (chargeKg < RESIDENTIAL_HERMETIC_EXEMPTION_KG) {
      return {
        ...base,
        governingRule,
        thresholdKg: residentialThreshold,
        intervalMonths: null,
        status: 'ok',
        logbookRequired: false,
        leakDetectionMandatory: false,
        warning: null,
      };
    }
    return {
      ...base,
      governingRule,
      thresholdKg: residentialThreshold,
      ...evaluation,
      warning: evaluation.leakDetectionMandatory && !hasLeakDetection ? LEAK_DETECTION_WARNING : null,
    };
  }

  return {
    ...base,
    governingRule,
    thresholdKg: rawThresholdKg,
    ...evaluation,
    warning: evaluation.leakDetectionMandatory && !hasLeakDetection ? LEAK_DETECTION_WARNING : null,
  };
}
