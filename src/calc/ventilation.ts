/**
 * Kanalquerschnitt & Luftgeschwindigkeit für Lüftungskanäle.
 * v = V̇ / A, V̇ in m³/h, A in m².
 */

export type VentilationMode = 'velocity' | 'sizing';
export type DuctShape = 'round' | 'rect';
export type VelocityStatus = 'ok' | 'warn' | 'critical';

/** Standard-Wickelfalzrohr DN in mm */
export const STANDARD_DN_MM = [
  80, 100, 125, 160, 180, 200, 224, 250, 280, 315, 355, 400, 450, 500, 560, 630, 710, 800, 1000,
  1250,
] as const;

/** Größtes Standard-Wickelfalzrohr in mm (darüber: Rechteckkanal oder parallele Rohre) */
export const MAX_STANDARD_DN_MM = STANDARD_DN_MM[STANDARD_DN_MM.length - 1];

export const DEFAULT_MAX_VELOCITY_OK = 3.0;
export const DEFAULT_MAX_VELOCITY_WARN = 5.0;

export interface VentilationInput {
  mode: VentilationMode;
  /** Volumenstrom V̇ in m³/h */
  volumeFlowM3h: number;
  /** Kanalform (mode 'velocity') */
  shape?: DuctShape;
  /** Durchmesser d in mm (shape 'round') */
  diameterMm?: number;
  /** Breite b in mm (shape 'rect') */
  widthMm?: number;
  /** Höhe h in mm (shape 'rect') */
  heightMm?: number;
  /** Ziel-Geschwindigkeit v_max in m/s (mode 'sizing') */
  targetVelocity?: number;
  /** Grenze für Status 'ok' in m/s (Standard 3,0) */
  maxVelocityOk?: number;
  /** Grenze für Status 'warn' in m/s (Standard 5,0) */
  maxVelocityWarn?: number;
}

export interface VelocityResult {
  mode: 'velocity';
  shape: DuctShape;
  volumeFlowM3h: number;
  areaM2: number;
  areaCm2: number;
  velocityMs: number;
  status: VelocityStatus;
  /** Durchmesser bei Rundrohr, sonst `null` */
  diameterMm: number | null;
  /** Gleichwertiger Durchmesser nach Huebscher (nur Rechteckkanal) */
  equivalentDiameterMm: number | null;
  /** Seitenverhältnis lange : kurze Seite, immer ≥ 1 (nur Rechteckkanal) */
  aspectRatio: number | null;
}

export interface SizingResult {
  mode: 'sizing';
  volumeFlowM3h: number;
  targetVelocity: number;
  /** Rechnerischer Mindestquerschnitt in m² */
  minAreaM2: number;
  /** Rechnerischer Mindestdurchmesser d_min in mm */
  minDiameterMm: number;
  /** Nächstgrößeres Standard-DN in mm, `null` wenn größer als das größte Standard-DN */
  recommendedDnMm: number | null;
  /** Querschnitt des empfohlenen DN in m² */
  areaM2: number | null;
  areaCm2: number | null;
  /** Reale Geschwindigkeit im empfohlenen DN in m/s */
  velocityMs: number | null;
  status: VelocityStatus | null;
}

export type VentilationResult = VelocityResult | SizingResult;

function requirePositive(value: number | undefined, message: string): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) {
    throw new Error(message);
  }
  return value;
}

/** Kreisfläche in m² aus Durchmesser in mm. */
export function roundAreaM2(diameterMm: number): number {
  const d = diameterMm / 1000;
  return (Math.PI * d * d) / 4;
}

/** Gleichwertiger Durchmesser nach Huebscher in mm (b und h in mm). */
export function equivalentDiameterMm(widthMm: number, heightMm: number): number {
  return (1.3 * Math.pow(widthMm * heightMm, 0.625)) / Math.pow(widthMm + heightMm, 0.25);
}

export function classifyVelocity(
  velocityMs: number,
  maxVelocityOk: number = DEFAULT_MAX_VELOCITY_OK,
  maxVelocityWarn: number = DEFAULT_MAX_VELOCITY_WARN
): VelocityStatus {
  if (velocityMs <= maxVelocityOk) return 'ok';
  if (velocityMs <= maxVelocityWarn) return 'warn';
  return 'critical';
}

export function findNextStandardDn(minDiameterMm: number): number | null {
  return STANDARD_DN_MM.find((dn) => dn >= minDiameterMm) ?? null;
}

export function calculateVentilation(input: VentilationInput): VentilationResult {
  const maxOk = input.maxVelocityOk ?? DEFAULT_MAX_VELOCITY_OK;
  const maxWarn = input.maxVelocityWarn ?? DEFAULT_MAX_VELOCITY_WARN;
  requirePositive(maxOk, 'Grenzwert „ok“ muss größer als 0 sein.');
  requirePositive(maxWarn, 'Grenzwert „erhöht“ muss größer als 0 sein.');
  if (maxWarn < maxOk) {
    throw new Error('Grenzwert „erhöht“ darf nicht kleiner als Grenzwert „ok“ sein.');
  }

  const volumeFlowM3h = requirePositive(
    input.volumeFlowM3h,
    'Volumenstrom muss größer als 0 sein.'
  );
  const flowM3s = volumeFlowM3h / 3600;

  if (input.mode === 'velocity') {
    const shape = input.shape ?? 'round';

    if (shape === 'round') {
      const diameterMm = requirePositive(input.diameterMm, 'Durchmesser muss größer als 0 sein.');
      const areaM2 = roundAreaM2(diameterMm);
      const velocityMs = flowM3s / areaM2;
      return {
        mode: 'velocity',
        shape,
        volumeFlowM3h,
        areaM2,
        areaCm2: areaM2 * 10000,
        velocityMs,
        status: classifyVelocity(velocityMs, maxOk, maxWarn),
        diameterMm,
        equivalentDiameterMm: null,
        aspectRatio: null,
      };
    }

    if (shape === 'rect') {
      const widthMm = requirePositive(input.widthMm, 'Breite muss größer als 0 sein.');
      const heightMm = requirePositive(input.heightMm, 'Höhe muss größer als 0 sein.');
      const areaM2 = (widthMm / 1000) * (heightMm / 1000);
      const velocityMs = flowM3s / areaM2;
      return {
        mode: 'velocity',
        shape,
        volumeFlowM3h,
        areaM2,
        areaCm2: areaM2 * 10000,
        velocityMs,
        status: classifyVelocity(velocityMs, maxOk, maxWarn),
        diameterMm: null,
        equivalentDiameterMm: equivalentDiameterMm(widthMm, heightMm),
        aspectRatio: Math.max(widthMm, heightMm) / Math.min(widthMm, heightMm),
      };
    }

    throw new Error(`Unbekannte Kanalform: ${String(shape)}`);
  }

  if (input.mode === 'sizing') {
    const targetVelocity = requirePositive(
      input.targetVelocity,
      'Ziel-Geschwindigkeit muss größer als 0 sein.'
    );
    const minAreaM2 = flowM3s / targetVelocity;
    const minDiameterMm = Math.sqrt((4 * minAreaM2) / Math.PI) * 1000;
    const recommendedDnMm = findNextStandardDn(minDiameterMm);

    let areaM2: number | null = null;
    let velocityMs: number | null = null;
    let status: VelocityStatus | null = null;
    if (recommendedDnMm !== null) {
      areaM2 = roundAreaM2(recommendedDnMm);
      velocityMs = flowM3s / areaM2;
      status = classifyVelocity(velocityMs, maxOk, maxWarn);
    }

    return {
      mode: 'sizing',
      volumeFlowM3h,
      targetVelocity,
      minAreaM2,
      minDiameterMm,
      recommendedDnMm,
      areaM2,
      areaCm2: areaM2 === null ? null : areaM2 * 10000,
      velocityMs,
      status,
    };
  }

  throw new Error(`Unbekannter Berechnungsmodus: ${String(input.mode)}`);
}
