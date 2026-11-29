/** Längenausdehnung von Rohrleitungen. Reine Rechenlogik. */

export type ExpansionMaterialId = 'copper' | 'steel' | 'stainless' | 'composite' | 'pex';

/** Längenausdehnungskoeffizient α in mm/(m·K) */
export const EXPANSION_MATERIALS: Record<ExpansionMaterialId, { label: string; alpha: number }> = {
  copper: { label: 'Kupfer', alpha: 0.0165 },
  steel: { label: 'C-Stahl', alpha: 0.012 },
  stainless: { label: 'Edelstahl', alpha: 0.016 },
  composite: { label: 'Verbundrohr', alpha: 0.025 },
  pex: { label: 'PE-X', alpha: 0.14 },
};

export const EXPANSION_MATERIAL_IDS = Object.keys(EXPANSION_MATERIALS) as ExpansionMaterialId[];

export interface ThermalExpansionResult {
  /** Längenänderung in mm */
  deltaLmm: number;
  /** Längenänderung von C-Stahl unter gleichen Bedingungen in mm */
  steelDeltaLmm: number;
  /** Verhältnis zu C-Stahl */
  factorVsSteel: number;
}

export function calculateThermalExpansion(
  material: ExpansionMaterialId,
  lengthM: number,
  deltaT: number
): ThermalExpansionResult {
  const m = EXPANSION_MATERIALS[material];
  if (!m) throw new Error('Unbekannter Werkstoff.');
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Rohrlänge muss größer als 0 m sein.');
  if (!Number.isFinite(deltaT) || deltaT <= 0)
    throw new Error('Temperaturdifferenz muss größer als 0 K sein.');
  const deltaLmm = m.alpha * lengthM * deltaT;
  const steelDeltaLmm = EXPANSION_MATERIALS.steel.alpha * lengthM * deltaT;
  return { deltaLmm, steelDeltaLmm, factorVsSteel: deltaLmm / steelDeltaLmm };
}
