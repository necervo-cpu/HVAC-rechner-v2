/** Lüftungsstufen nach DIN 1946-6 (Näherung). Reine Rechenlogik. */

export type InsulationLevel = 'high' | 'low';

export const MOISTURE_FACTORS: Record<InsulationLevel, number> = {
  high: 0.3,
  low: 0.4,
};

export const DIN1946_STAGES = [
  { id: 'moisture', label: 'Feuchteschutz', factor: 0.3 },
  { id: 'reduced', label: 'Reduzierte Lüftung', factor: 0.7 },
  { id: 'nominal', label: 'Nennlüftung', factor: 1.0 },
  { id: 'intensive', label: 'Intensivlüftung', factor: 1.3 },
] as const;

export type Din1946StageId = (typeof DIN1946_STAGES)[number]['id'];

export interface Din1946Result {
  /** Nennlüftung in m³/h */
  nominalM3h: number;
  stages: { id: Din1946StageId; label: string; factor: number; flowM3h: number }[];
}

/** V̇_NL = −0,001·A² + 1,15·A + 20 */
export function nominalVentilationM3h(areaM2: number): number {
  return -0.001 * areaM2 ** 2 + 1.15 * areaM2 + 20;
}

export function calculateDin1946(
  areaM2: number,
  insulation: InsulationLevel = 'high'
): Din1946Result {
  if (!Number.isFinite(areaM2) || areaM2 < 30 || areaM2 > 300)
    throw new Error('Nutzfläche muss zwischen 30 und 300 m² liegen.');
  if (!(insulation in MOISTURE_FACTORS)) throw new Error('Unbekannter Wärmeschutz-Standard.');
  const nominalM3h = nominalVentilationM3h(areaM2);
  return {
    nominalM3h,
    stages: DIN1946_STAGES.map((s) => {
      const factor = s.id === 'moisture' ? MOISTURE_FACTORS[insulation] : s.factor;
      return {
        id: s.id,
        label: s.label,
        factor,
        flowM3h: Number((nominalM3h * factor).toFixed(9)),
      };
    }),
  };
}
