import type { InstallationMethod } from '../calc/voltageDrop';
import { SENSOR_DEFINITIONS, type SensorType } from '../calc/sensors';
import { MEDIUM_IDS, type FlowUnit, type MediumId } from '../calc/thermalPower';
import { REFRIGERANT_IDS, type RefrigerantId } from '../calc/fgas';
import { SIGNAL_TYPES, type SignalType } from '../calc/analogSignal';
import { OHM_PAIRS, type OhmPair } from '../calc/ohmsLaw';
import type { LoadLevel } from '../calc/coolingLoad';
import { PIPE_MATERIALS, type PipeMaterial } from '../calc/pipeSizing';
import type { RtdType, ToleranceClass } from '../calc/sensorTolerance';
import type { NoiseAreaId } from '../calc/acNoiseNeighbor';

/** Reine Logik der Berechnungs-Voreinstellungen (ohne React, testbar). */

export const PRESETS_STORAGE_KEY = 'hvac-calc-presets-v1';

export interface CalcPresets {
  voltageDrop: {
    maxDropPercent: number;
    copperKappa: number;
    defaultVoltage: number;
    defaultInstallationMethod: InstallationMethod;
  };
  sensors: {
    defaultSensor: SensorType;
  };
  thermalPower: {
    defaultFlowUnit: FlowUnit;
    defaultDeltaT: number;
    defaultMedium: MediumId;
  };
  mag: {
    prePressureOffsetBar: number;
    minPrePressureBar: number;
    fillPressureOffsetBar: number;
    defaultSafetyValveBar: number;
  };
  ventilation: {
    maxVelocityOk: number;
    maxVelocityWarn: number;
    defaultTargetVelocity: number;
  };
  fgas: {
    defaultRefrigerant: RefrigerantId;
    defaultHermetic: boolean;
    defaultLeakDetection: boolean;
  };
  powerCurrent: {
    /** 230 = 1~, 400 = 3~ */
    defaultVoltage: number;
    defaultCosPhi: number;
  };
  analogSignal: {
    defaultSignalType: SignalType;
  };
  superheatSubcooling: {
    shMinOk: number;
    shMaxOk: number;
    scMinOk: number;
    scMaxOk: number;
  };
  pipeSizing: {
    defaultPipeMaterial: PipeMaterial;
    maxVelocityOk: number;
    maxVelocityWarn: number;
  };
  airChange: {
    defaultCeilingHeight: number;
    defaultAirChangeRate: number;
  };
  ohmsLaw: { defaultPair: OhmPair };
  energyCost: { defaultPriceCt: number; defaultDaysPerYear: number };
  heatingCurve: { defaultRoomTemp: number; defaultSlope: number; defaultOffset: number };
  dewPoint: { safetyMarginK: number };
  kvValue: { defaultDpUnit: 'mbar' | 'bar'; defaultDpMbar: number };
  mixingTemp: { defaultColdTemp: number; defaultHotTemp: number };
  coolingLoad: { defaultHeight: number; defaultLoadLevel: LoadLevel };
  refrigerantCharge: { defaultFreeLengthM: number; defaultAddPerMeterG: number };
  heatRecovery: { minEfficiencyOk: number; minEfficiencyWarn: number };
  batteryCharge: { defaultEfficiency: number; defaultMinSoc: number };
  shortCircuit: { defaultVoltageU0: number; useSafetyFactor: boolean };
  reactivePower: { defaultTargetCosPhi: number };
  pidStep: { defaultXp: number };
  hydraulicBalance: { defaultDeltaT: number; defaultDpMbar: number };
  pvString: { defaultMinTemp: number; defaultTempCoeff: number; defaultMaxInverterV: number };
  upsRuntime: { defaultEfficiency: number; defaultDod: number };
  evCharging: { defaultConsumption: number; defaultLoss: number };
  powerSupply24v: { defaultReservePercent: number };
  lightingCalc: { defaultFactor: number };
  pvAutarky: { defaultYield: number; defaultPriceCt: number };
  sensorTolerance: { defaultType: RtdType; defaultClass: ToleranceClass };
  heatMeterCheck: { okPercent: number; warnPercent: number };
  ufhPipeLength: { defaultMaxCircuitM: number };
  pipeHeatLoss: { defaultHours: number; defaultPriceCt: number };
  circulationLoss: { defaultHoursPerDay: number; defaultPriceCt: number };
  wpBufferSizing: { defaultDeltaT: number };
  n2PressureTemp: { toleranceBar: number };
  jazCalc: { okMin: number; warnMin: number };
  compressionRatio: { okMax: number; warnMax: number };
  acNoiseNeighbor: { defaultArea: NoiseAreaId };
  co2Ventilation: { outdoorPpm: number; okBelowPpm: number; warnMaxPpm: number };
  filterEnergyCost: { defaultEfficiency: number; defaultHours: number; defaultPriceCt: number };
  airDiffuser: { maxVelocityOk: number; maxVelocityWarn: number };
}

export type PresetModule = keyof CalcPresets;

export const PRESET_MODULES: readonly PresetModule[] = [
  'voltageDrop',
  'sensors',
  'thermalPower',
  'mag',
  'ventilation',
  'fgas',
  'powerCurrent',
  'analogSignal',
  'superheatSubcooling',
  'pipeSizing',
  'airChange',
  'ohmsLaw',
  'energyCost',
  'heatingCurve',
  'dewPoint',
  'kvValue',
  'mixingTemp',
  'coolingLoad',
  'refrigerantCharge',
  'heatRecovery',
  'batteryCharge',
  'shortCircuit',
  'reactivePower',
  'pidStep',
  'hydraulicBalance',
  'pvString',
  'upsRuntime',
  'evCharging',
  'powerSupply24v',
  'lightingCalc',
  'pvAutarky',
  'sensorTolerance',
  'heatMeterCheck',
  'ufhPipeLength',
  'pipeHeatLoss',
  'circulationLoss',
  'wpBufferSizing',
  'n2PressureTemp',
  'jazCalc',
  'compressionRatio',
  'acNoiseNeighbor',
  'co2Ventilation',
  'filterEnergyCost',
  'airDiffuser',
];

export const DEFAULT_PRESETS: CalcPresets = {
  voltageDrop: {
    maxDropPercent: 3.0,
    copperKappa: 56,
    defaultVoltage: 230,
    defaultInstallationMethod: 'C',
  },
  sensors: { defaultSensor: 'PT1000' },
  thermalPower: { defaultFlowUnit: 'lph', defaultDeltaT: 5, defaultMedium: 'water' },
  mag: {
    prePressureOffsetBar: 0.3,
    minPrePressureBar: 1.0,
    fillPressureOffsetBar: 0.3,
    defaultSafetyValveBar: 3.0,
  },
  ventilation: { maxVelocityOk: 3.0, maxVelocityWarn: 5.0, defaultTargetVelocity: 3.0 },
  fgas: { defaultRefrigerant: 'R32', defaultHermetic: false, defaultLeakDetection: false },
  powerCurrent: { defaultVoltage: 400, defaultCosPhi: 0.95 },
  analogSignal: { defaultSignalType: '0-10V' },
  superheatSubcooling: { shMinOk: 5, shMaxOk: 8, scMinOk: 4, scMaxOk: 8 },
  pipeSizing: { defaultPipeMaterial: 'profipress', maxVelocityOk: 1.0, maxVelocityWarn: 1.5 },
  airChange: { defaultCeilingHeight: 2.5, defaultAirChangeRate: 0.5 },
  ohmsLaw: { defaultPair: 'UR' },
  energyCost: { defaultPriceCt: 35, defaultDaysPerYear: 365 },
  heatingCurve: { defaultRoomTemp: 20, defaultSlope: 0.4, defaultOffset: 0 },
  dewPoint: { safetyMarginK: 2.0 },
  kvValue: { defaultDpUnit: 'mbar', defaultDpMbar: 100 },
  mixingTemp: { defaultColdTemp: 10, defaultHotTemp: 60 },
  coolingLoad: { defaultHeight: 2.5, defaultLoadLevel: 'medium' },
  refrigerantCharge: { defaultFreeLengthM: 7.5, defaultAddPerMeterG: 20 },
  heatRecovery: { minEfficiencyOk: 75, minEfficiencyWarn: 60 },
  batteryCharge: { defaultEfficiency: 95, defaultMinSoc: 10 },
  shortCircuit: { defaultVoltageU0: 230, useSafetyFactor: true },
  reactivePower: { defaultTargetCosPhi: 0.95 },
  pidStep: { defaultXp: 4.0 },
  hydraulicBalance: { defaultDeltaT: 10, defaultDpMbar: 100 },
  pvString: { defaultMinTemp: -15, defaultTempCoeff: -0.28, defaultMaxInverterV: 1000 },
  upsRuntime: { defaultEfficiency: 85, defaultDod: 80 },
  evCharging: { defaultConsumption: 18, defaultLoss: 10 },
  powerSupply24v: { defaultReservePercent: 25 },
  lightingCalc: { defaultFactor: 0.65 },
  pvAutarky: { defaultYield: 950, defaultPriceCt: 35 },
  sensorTolerance: { defaultType: 'PT1000', defaultClass: 'B' },
  heatMeterCheck: { okPercent: 5, warnPercent: 10 },
  ufhPipeLength: { defaultMaxCircuitM: 100 },
  pipeHeatLoss: { defaultHours: 4000, defaultPriceCt: 12 },
  circulationLoss: { defaultHoursPerDay: 12, defaultPriceCt: 12 },
  wpBufferSizing: { defaultDeltaT: 10 },
  n2PressureTemp: { toleranceBar: 0.2 },
  jazCalc: { okMin: 4, warnMin: 3 },
  compressionRatio: { okMax: 6, warnMax: 9 },
  acNoiseNeighbor: { defaultArea: 'wa' },
  co2Ventilation: { outdoorPpm: 420, okBelowPpm: 1000, warnMaxPpm: 1400 },
  filterEnergyCost: { defaultEfficiency: 60, defaultHours: 4000, defaultPriceCt: 30 },
  airDiffuser: { maxVelocityOk: 2.5, maxVelocityWarn: 4 },
};

/** Felder, die einen Wahrheitswert speichern (Schlüssel `modul.feld`). */
const BOOLEAN_KEYS: ReadonlySet<string> = new Set([
  'shortCircuit.useSafetyFactor',
  'fgas.defaultHermetic',
  'fgas.defaultLeakDetection',
]);

/** Erlaubte Werte je Aufzählungs-Feld (Schlüssel `modul.feld`). */
const ENUM_VALUES: Record<string, readonly string[]> = {
  'voltageDrop.defaultInstallationMethod': ['A2', 'B2', 'C', 'E'],
  'ohmsLaw.defaultPair': OHM_PAIRS,
  'kvValue.defaultDpUnit': ['mbar', 'bar'],
  'coolingLoad.defaultLoadLevel': ['low', 'medium', 'high'],
  'sensorTolerance.defaultType': ['PT100', 'PT1000'],
  'sensorTolerance.defaultClass': ['AA', 'A', 'B'],
  'acNoiseNeighbor.defaultArea': ['wr', 'wa', 'mi'],
};

/** Erlaubter Bereich je Zahlenwert (inklusive Grenzen). */
export const NUMERIC_RANGES = {
  'voltageDrop.maxDropPercent': [0.1, 10],
  'voltageDrop.copperKappa': [30, 70],
  'voltageDrop.defaultVoltage': [1, 1000],
  'thermalPower.defaultDeltaT': [1, 50],
  'mag.prePressureOffsetBar': [0, 2],
  'mag.minPrePressureBar': [0.1, 5],
  'mag.fillPressureOffsetBar': [0, 2],
  'mag.defaultSafetyValveBar': [0.5, 10],
  'ventilation.maxVelocityOk': [0.5, 10],
  'ventilation.maxVelocityWarn': [0.5, 15],
  'ventilation.defaultTargetVelocity': [0.5, 15],
  'powerCurrent.defaultCosPhi': [0.1, 1],
  'superheatSubcooling.shMinOk': [0, 15],
  'superheatSubcooling.shMaxOk': [1, 25],
  'superheatSubcooling.scMinOk': [0, 15],
  'superheatSubcooling.scMaxOk': [1, 25],
  'pipeSizing.maxVelocityOk': [0.4, 3],
  'pipeSizing.maxVelocityWarn': [0.4, 5],
  'airChange.defaultCeilingHeight': [2, 10],
  'airChange.defaultAirChangeRate': [0.1, 20],
  'energyCost.defaultPriceCt': [1, 200],
  'energyCost.defaultDaysPerYear': [1, 366],
  'heatingCurve.defaultRoomTemp': [10, 30],
  'heatingCurve.defaultSlope': [0.2, 2.5],
  'heatingCurve.defaultOffset': [-10, 10],
  'dewPoint.safetyMarginK': [0.5, 10],
  'kvValue.defaultDpMbar': [1, 1000],
  'mixingTemp.defaultColdTemp': [0, 40],
  'mixingTemp.defaultHotTemp': [30, 95],
  'coolingLoad.defaultHeight': [2, 10],
  'refrigerantCharge.defaultFreeLengthM': [0, 50],
  'refrigerantCharge.defaultAddPerMeterG': [1, 200],
  'heatRecovery.minEfficiencyOk': [50, 100],
  'heatRecovery.minEfficiencyWarn': [30, 99],
  'batteryCharge.defaultEfficiency': [50, 100],
  'batteryCharge.defaultMinSoc': [0, 50],
  'shortCircuit.defaultVoltageU0': [100, 500],
  'reactivePower.defaultTargetCosPhi': [0.8, 1],
  'pidStep.defaultXp': [0.1, 100],
  'hydraulicBalance.defaultDeltaT': [1, 50],
  'hydraulicBalance.defaultDpMbar': [1, 1000],
  'pvString.defaultMinTemp': [-40, 10],
  'pvString.defaultTempCoeff': [-0.6, -0.05],
  'pvString.defaultMaxInverterV': [300, 1500],
  'upsRuntime.defaultEfficiency': [50, 100],
  'upsRuntime.defaultDod': [10, 100],
  'evCharging.defaultConsumption': [8, 40],
  'evCharging.defaultLoss': [0, 40],
  'powerSupply24v.defaultReservePercent': [0, 100],
  'lightingCalc.defaultFactor': [0.3, 1],
  'pvAutarky.defaultYield': [500, 1400],
  'pvAutarky.defaultPriceCt': [1, 200],
  'heatMeterCheck.okPercent': [0.5, 20],
  'heatMeterCheck.warnPercent': [1, 50],
  'ufhPipeLength.defaultMaxCircuitM': [50, 150],
  'pipeHeatLoss.defaultHours': [100, 8760],
  'pipeHeatLoss.defaultPriceCt': [1, 100],
  'circulationLoss.defaultHoursPerDay': [1, 24],
  'circulationLoss.defaultPriceCt': [1, 100],
  'wpBufferSizing.defaultDeltaT': [2, 40],
  'n2PressureTemp.toleranceBar': [0.05, 2],
  'jazCalc.okMin': [2, 7],
  'jazCalc.warnMin': [1, 6],
  'compressionRatio.okMax': [2, 12],
  'compressionRatio.warnMax': [3, 20],
  'co2Ventilation.outdoorPpm': [300, 600],
  'co2Ventilation.okBelowPpm': [600, 1500],
  'co2Ventilation.warnMaxPpm': [800, 3000],
  'filterEnergyCost.defaultEfficiency': [20, 100],
  'filterEnergyCost.defaultHours': [100, 8760],
  'filterEnergyCost.defaultPriceCt': [1, 200],
  'airDiffuser.maxVelocityOk': [0.5, 6],
  'airDiffuser.maxVelocityWarn': [0.5, 10],
} as const satisfies Record<string, readonly [number, number]>;

const FLOW_UNITS: readonly FlowUnit[] = ['lph', 'lpm', 'm3h'];
const SENSOR_IDS = Object.keys(SENSOR_DEFINITIONS) as SensorType[];

type RangeKey = keyof typeof NUMERIC_RANGES;

function rangeKey(module: string, key: string): RangeKey | null {
  const k = `${module}.${key}`;
  return Object.hasOwn(NUMERIC_RANGES, k) ? (k as RangeKey) : null;
}

export function getNumericRange(
  module: PresetModule,
  key: string
): readonly [number, number] | null {
  const k = rangeKey(module, key);
  return k ? NUMERIC_RANGES[k] : null;
}

/** Prüft einen einzelnen Wert gegen Typ, Aufzählung bzw. Zahlenbereich. */
export function isValidPresetValue(module: PresetModule, key: string, value: unknown): boolean {
  if (module === 'sensors' && key === 'defaultSensor') {
    return typeof value === 'string' && (SENSOR_IDS as string[]).includes(value);
  }
  if (module === 'thermalPower' && key === 'defaultFlowUnit') {
    return typeof value === 'string' && (FLOW_UNITS as string[]).includes(value);
  }
  if (module === 'thermalPower' && key === 'defaultMedium') {
    return typeof value === 'string' && (MEDIUM_IDS as string[]).includes(value);
  }
  if (module === 'fgas' && key === 'defaultRefrigerant') {
    return typeof value === 'string' && (REFRIGERANT_IDS as string[]).includes(value);
  }
  if (module === 'fgas' && (key === 'defaultHermetic' || key === 'defaultLeakDetection')) {
    return typeof value === 'boolean';
  }
  if (module === 'powerCurrent' && key === 'defaultVoltage') {
    return value === 230 || value === 400;
  }
  if (module === 'analogSignal' && key === 'defaultSignalType') {
    return typeof value === 'string' && (SIGNAL_TYPES as string[]).includes(value);
  }
  if (module === 'pipeSizing' && key === 'defaultPipeMaterial') {
    return typeof value === 'string' && (PIPE_MATERIALS as string[]).includes(value);
  }
  if (BOOLEAN_KEYS.has(`${module}.${key}`)) return typeof value === 'boolean';
  const enumKey = `${module}.${key}`;
  const enumValues = Object.hasOwn(ENUM_VALUES, enumKey) ? ENUM_VALUES[enumKey] : undefined;
  if (enumValues) return typeof value === 'string' && enumValues.includes(value);
  const range = getNumericRange(module, key);
  if (!range) return false;
  return (
    typeof value === 'number' && Number.isFinite(value) && value >= range[0] && value <= range[1]
  );
}

export function cloneDefaults(): CalcPresets {
  const copy: Record<string, unknown> = {};
  for (const [module, values] of Object.entries(DEFAULT_PRESETS)) copy[module] = { ...values };
  return copy as unknown as CalcPresets;
}

/**
 * Übernimmt aus beliebigen Rohdaten nur gültige Werte, alles andere
 * fällt Feld für Feld auf die Werkseinstellung zurück.
 */
export function sanitizePresets(raw: unknown): CalcPresets {
  const result = cloneDefaults();
  if (typeof raw !== 'object' || raw === null) return result;

  for (const module of PRESET_MODULES) {
    const rawModule = (raw as Record<string, unknown>)[module];
    if (typeof rawModule !== 'object' || rawModule === null) continue;
    const target = result[module] as Record<string, unknown>;
    for (const key of Object.keys(DEFAULT_PRESETS[module])) {
      const value = (rawModule as Record<string, unknown>)[key];
      if (isValidPresetValue(module, key, value)) {
        target[key] = value;
      }
    }
  }
  return result;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function getStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadPresets(storage: StorageLike | null = getStorage()): CalcPresets {
  if (!storage) return cloneDefaults();
  try {
    const text = storage.getItem(PRESETS_STORAGE_KEY);
    if (!text) return cloneDefaults();
    return sanitizePresets(JSON.parse(text));
  } catch {
    return cloneDefaults();
  }
}

/** Gibt `false` zurück, wenn der Speicher nicht verfügbar oder voll ist. */
export function savePresets(
  presets: CalcPresets,
  storage: StorageLike | null = getStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

/** Setzt einen Wert; ungültige Werte werden ignoriert (Rückgabe: unverändertes Objekt). */
export function applyPresetUpdate<M extends PresetModule, K extends keyof CalcPresets[M] & string>(
  presets: CalcPresets,
  module: M,
  key: K,
  value: CalcPresets[M][K]
): CalcPresets {
  if (!isValidPresetValue(module, key, value)) return presets;
  if (presets[module][key] === value) return presets;
  return { ...presets, [module]: { ...presets[module], [key]: value } };
}

export function resetModule(presets: CalcPresets, module: PresetModule): CalcPresets {
  return { ...presets, [module]: { ...DEFAULT_PRESETS[module] } };
}

export function resetAll(): CalcPresets {
  return cloneDefaults();
}

export function isModuleModified(presets: CalcPresets, module: PresetModule): boolean {
  const current = presets[module] as Record<string, unknown>;
  const defaults = DEFAULT_PRESETS[module] as Record<string, unknown>;
  return Object.keys(defaults).some((key) => current[key] !== defaults[key]);
}

export function isAnyModified(presets: CalcPresets): boolean {
  return PRESET_MODULES.some((m) => isModuleModified(presets, m));
}

/** Zahl als Eingabetext ohne überflüssige Nachkommastellen (3 → "3", 0.3 → "0.3"). */
export function presetToInputText(value: number): string {
  return String(Number(value.toFixed(4)));
}
