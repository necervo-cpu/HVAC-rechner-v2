/** Hydraulischer Abgleich: Volumenstrom und kv-Wert eines Heizkörpers bzw. Heizkreises. Reine Rechenlogik. */

export interface HydraulicBalanceResult {
  flowLph: number;
  kv: number;
  hint: string;
}

/**
 * Grobe Orientierung für Thermostatventil-Voreinstellungen.
 * Typische Bandbreiten, die Herstellertabelle des konkreten Ventils ist maßgeblich.
 */
export function presettingHint(kv: number): string {
  if (kv < 0.1) return 'Stufe 1–2 (stark gedrosselt)';
  if (kv < 0.2) return 'Stufe 3–4';
  if (kv < 0.35) return 'Stufe 5–6';
  return 'N (voll geöffnet)';
}

export function calculateHydraulicBalance(
  powerW: number,
  deltaTK: number,
  dpMbar: number
): HydraulicBalanceResult {
  if (!Number.isFinite(powerW) || powerW <= 0)
    throw new Error('Leistung muss größer als 0 W sein.');
  if (!Number.isFinite(deltaTK) || deltaTK <= 0)
    throw new Error('Spreizung muss größer als 0 K sein.');
  if (!Number.isFinite(dpMbar) || dpMbar <= 0)
    throw new Error('Differenzdruck muss größer als 0 mbar sein.');

  const flowLph = powerW / (1.163 * deltaTK);
  const kv = flowLph / 1000 / Math.sqrt(dpMbar / 1000);
  return { flowLph, kv, hint: presettingHint(kv) };
}
