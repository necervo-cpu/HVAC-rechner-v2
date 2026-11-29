export type ThermalMode = 'power' | 'flow' | 'deltaT';
export type MediumId = 'water' | 'eg_25' | 'eg_35' | 'pg_30' | 'pg_40';
export type FlowUnit = 'lph' | 'lpm' | 'm3h';

export interface MediumProperties {
  id: MediumId;
  label: string;
  /** Dichte ρ in kg/l */
  density: number;
  /** Spezifische Wärmekapazität c in kJ/(kg·K) */
  heatCapacity: number;
}

export const MEDIA: Record<MediumId, MediumProperties> = {
  water: { id: 'water', label: 'Heizungswasser', density: 1.0, heatCapacity: 4.186 },
  eg_25: { id: 'eg_25', label: 'Ethylenglykol 25 %', density: 1.035, heatCapacity: 3.75 },
  eg_35: { id: 'eg_35', label: 'Ethylenglykol 35 %', density: 1.05, heatCapacity: 3.55 },
  pg_30: { id: 'pg_30', label: 'Propylenglykol 30 %', density: 1.03, heatCapacity: 3.85 },
  pg_40: { id: 'pg_40', label: 'Propylenglykol 40 %', density: 1.038, heatCapacity: 3.7 },
};

export const MEDIUM_IDS = Object.keys(MEDIA) as MediumId[];

/** Umrechnungsfaktor: 1 Einheit = x l/h */
const FLOW_UNIT_TO_LPH: Record<FlowUnit, number> = {
  lph: 1,
  lpm: 60,
  m3h: 1000,
};

export function flowToLph(value: number, unit: FlowUnit): number {
  return value * FLOW_UNIT_TO_LPH[unit];
}

export function flowFromLph(lph: number, unit: FlowUnit): number {
  return lph / FLOW_UNIT_TO_LPH[unit];
}

export interface ThermalPowerInput {
  mode: ThermalMode;
  medium: MediumId;
  /** Heizleistung Q in kW (mode 'flow' und 'deltaT') */
  powerKw?: number;
  /** Volumenstrom in l/h (mode 'power' und 'deltaT') */
  flowLph?: number;
  /** Spreizung ΔT in K (mode 'power' und 'flow') */
  deltaTK?: number;
}

export interface ThermalPowerResult {
  mode: ThermalMode;
  medium: MediumId;
  powerKw: number;
  deltaTK: number;
  flowLph: number;
  flowLpm: number;
  flowM3h: number;
  /** Massenstrom in kg/h */
  massFlowKgH: number;
  /** Spezifischer Faktor ρ·c in kWh/(m³·K) */
  specificFactorKwhM3K: number;
}

function requirePositive(value: number | undefined, message: string): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) {
    throw new Error(message);
  }
  return value;
}

/**
 * Q [kW] = V̇ [l/h] · ρ [kg/l] · c [kJ/(kg·K)] · ΔT [K] / 3600
 */
export function calculateThermalPower(input: ThermalPowerInput): ThermalPowerResult {
  const props = MEDIA[input.medium];
  if (!props) {
    throw new Error(`Unbekanntes Medium: ${String(input.medium)}`);
  }

  // kW pro (l/h · K)
  const kPerLphK = (props.density * props.heatCapacity) / 3600;

  let powerKw: number;
  let flowLph: number;
  let deltaTK: number;

  switch (input.mode) {
    case 'power': {
      flowLph = requirePositive(input.flowLph, 'Volumenstrom muss größer als 0 sein.');
      deltaTK = requirePositive(input.deltaTK, 'Spreizung ΔT muss größer als 0 sein.');
      powerKw = flowLph * kPerLphK * deltaTK;
      break;
    }
    case 'flow': {
      powerKw = requirePositive(input.powerKw, 'Leistung muss größer als 0 sein.');
      deltaTK = requirePositive(input.deltaTK, 'Spreizung ΔT muss größer als 0 sein.');
      flowLph = powerKw / (kPerLphK * deltaTK);
      break;
    }
    case 'deltaT': {
      powerKw = requirePositive(input.powerKw, 'Leistung muss größer als 0 sein.');
      flowLph = requirePositive(input.flowLph, 'Volumenstrom muss größer als 0 sein.');
      deltaTK = powerKw / (kPerLphK * flowLph);
      break;
    }
    default:
      throw new Error(`Unbekannter Berechnungsmodus: ${String(input.mode)}`);
  }

  return {
    mode: input.mode,
    medium: input.medium,
    powerKw,
    deltaTK,
    flowLph,
    flowLpm: flowFromLph(flowLph, 'lpm'),
    flowM3h: flowFromLph(flowLph, 'm3h'),
    massFlowKgH: flowLph * props.density,
    specificFactorKwhM3K: (props.density * props.heatCapacity) / 3.6,
  };
}
