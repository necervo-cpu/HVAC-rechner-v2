/** Rohrdimensionierung und Fließgeschwindigkeit. Reine Rechenlogik. */

export type PipeMaterial = 'profipress' | 'prestabo' | 'sanpress' | 'raxofix';
export type PipeFlowUnit = 'lph' | 'lpm' | 'm3h';
export type PipeStatus = 'ok' | 'warn' | 'critical';

export interface PipeDimension {
  /** z. B. "28×1,5" */
  label: string;
  /** Realer Innendurchmesser in mm */
  innerMm: number;
}

/** Viega-Rohrsysteme: Kurzname und Werkstoff. */
export const PIPE_SYSTEMS: Record<PipeMaterial, { name: string; material: string }> = {
  profipress: { name: 'Profipress', material: 'Kupfer' },
  prestabo: { name: 'Prestabo', material: 'C-Stahl' },
  sanpress: { name: 'Sanpress Inox', material: 'Edelstahl' },
  raxofix: { name: 'Raxofix', material: 'Verbundrohr' },
};

export const PIPE_MATERIAL_LABELS: Record<PipeMaterial, string> = {
  profipress: 'Viega Profipress (Kupfer)',
  prestabo: 'Viega Prestabo (C-Stahl)',
  sanpress: 'Viega Sanpress Inox (Edelstahl)',
  raxofix: 'Viega Raxofix (Verbundrohr)',
};

export const PIPE_SERIES: Record<PipeMaterial, readonly PipeDimension[]> = {
  profipress: [
    { label: '15×1,0', innerMm: 13 },
    { label: '18×1,0', innerMm: 16 },
    { label: '22×1,0', innerMm: 20 },
    { label: '28×1,5', innerMm: 25 },
    { label: '35×1,5', innerMm: 32 },
    { label: '42×1,5', innerMm: 39 },
    { label: '54×2,0', innerMm: 50 },
    { label: '76,1×2,0', innerMm: 72.1 },
    { label: '88,9×2,0', innerMm: 84.9 },
    { label: '108×2,5', innerMm: 103 },
  ],
  prestabo: [
    { label: '15×1,2', innerMm: 12.6 },
    { label: '18×1,2', innerMm: 15.6 },
    { label: '22×1,5', innerMm: 19 },
    { label: '28×1,5', innerMm: 25 },
    { label: '35×1,5', innerMm: 32 },
    { label: '42×1,5', innerMm: 39 },
    { label: '54×1,5', innerMm: 51 },
    { label: '76,1×2,0', innerMm: 72.1 },
    { label: '88,9×2,0', innerMm: 84.9 },
    { label: '108×2,0', innerMm: 104 },
  ],
  sanpress: [
    { label: '15×1,0', innerMm: 13 },
    { label: '18×1,0', innerMm: 16 },
    { label: '22×1,2', innerMm: 19.6 },
    { label: '28×1,2', innerMm: 25.6 },
    { label: '35×1,5', innerMm: 32 },
    { label: '42×1,5', innerMm: 39 },
    { label: '54×1,5', innerMm: 51 },
    { label: '76,1×2,0', innerMm: 72.1 },
    { label: '88,9×2,0', innerMm: 84.9 },
    { label: '108×2,0', innerMm: 104 },
  ],
  raxofix: [
    { label: '16×2,2', innerMm: 11.6 },
    { label: '20×2,8', innerMm: 14.4 },
    { label: '25×2,7', innerMm: 19.6 },
    { label: '32×3,2', innerMm: 25.6 },
    { label: '40×3,5', innerMm: 33 },
    { label: '50×4,0', innerMm: 42 },
    { label: '63×4,5', innerMm: 54 },
  ],
};

export const PIPE_MATERIALS = Object.keys(PIPE_SERIES) as PipeMaterial[];

/** Gewöhnliche Untergrenze: darunter schlechte Entlüftung. */
export const MIN_VELOCITY_MS = 0.3;

export interface PipeSizingInput {
  material: PipeMaterial;
  /** Bezeichnung der Dimension, z. B. "28×1,5" */
  dimension: string;
  flow: number;
  flowUnit: PipeFlowUnit;
  maxVelocityOk?: number;
  maxVelocityWarn?: number;
}

export interface PipeSizingResult {
  material: PipeMaterial;
  dimension: PipeDimension;
  velocityMs: number;
  status: PipeStatus;
  /** Kleinste Dimension mit v ≤ maxVelocityOk, `null` wenn keine reicht */
  recommended: PipeDimension | null;
  message: string | null;
}

export function flowToM3s(flow: number, unit: PipeFlowUnit): number {
  switch (unit) {
    case 'lph':
      return flow / 3.6e6;
    case 'lpm':
      return flow / 6e4;
    case 'm3h':
      return flow / 3600;
  }
}

export function velocityMs(flowM3s: number, innerMm: number): number {
  const d = innerMm / 1000;
  return flowM3s / ((Math.PI / 4) * d * d);
}

export function classifyPipeVelocity(v: number, maxOk: number, maxWarn: number): PipeStatus {
  if (v > maxWarn + 1e-9) return 'critical';
  if (v > maxOk + 1e-9 || v < MIN_VELOCITY_MS - 1e-9) return 'warn';
  return 'ok';
}

export function calculatePipeSizing(input: PipeSizingInput): PipeSizingResult {
  const series = PIPE_SERIES[input.material];
  if (!series) throw new Error('Unbekannter Rohrtyp.');
  const dimension = series.find((d) => d.label === input.dimension);
  if (!dimension) throw new Error('Unbekannte Rohrdimension.');
  if (!Number.isFinite(input.flow) || input.flow <= 0)
    throw new Error('Volumenstrom muss größer als 0 sein.');

  const maxOk = input.maxVelocityOk ?? 1.0;
  const maxWarn = Math.max(input.maxVelocityWarn ?? 1.5, maxOk);
  const q = flowToM3s(input.flow, input.flowUnit);
  const v = velocityMs(q, dimension.innerMm);
  const status = classifyPipeVelocity(v, maxOk, maxWarn);

  const recommended = series.find((d) => velocityMs(q, d.innerMm) <= maxOk + 1e-9) ?? null;

  let message: string | null = null;
  if (status === 'critical') message = 'Strömungsgeräusche möglich, größere Dimension wählen.';
  else if (v < MIN_VELOCITY_MS - 1e-9) message = 'Geschwindigkeit niedrig, schlechte Entlüftung.';
  else if (status === 'warn') message = 'Geschwindigkeit erhöht, Geräusche möglich.';

  return { material: input.material, dimension, velocityMs: v, status, recommended, message };
}
