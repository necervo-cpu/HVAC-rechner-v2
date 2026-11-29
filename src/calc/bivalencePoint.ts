/** Bivalenzpunkt aus Heizlastgerade und WP-Leistungskennlinie. Reine Rechenlogik. */

export interface BivalenceInput {
  /** Norm-Heizlast in kW bei NAT */
  heatLoadKw: number;
  /** Norm-Außentemperatur in °C */
  designTempC: number;
  /** Heizgrenze in °C */
  heatingLimitC: number;
  /** WP-Heizleistung bei +2 °C in kW */
  powerPlus2Kw: number;
  /** WP-Heizleistung bei −7 °C in kW */
  powerMinus7Kw: number;
}

export interface BivalenceResult {
  /** `null`, wenn die WP die Heizlast bis zur NAT allein deckt */
  bivalenceC: number | null;
  /** WP-Leistung bei NAT (linear extrapoliert) in kW */
  powerAtDesignKw: number;
  /** Zusatzleistung (Heizstab) bei NAT in kW */
  auxiliaryKw: number;
  /** Deckungsgrad der WP bei NAT in % */
  coverageAtDesignPercent: number;
}

/** Heizlast der Gebäudegeraden bei Außentemperatur `tempC` in kW (0 oberhalb der Heizgrenze). */
export function heatLoadAt(input: BivalenceInput, tempC: number): number {
  return Math.max(
    0,
    (input.heatLoadKw * (input.heatingLimitC - tempC)) / (input.heatingLimitC - input.designTempC)
  );
}

/** WP-Heizleistung der linearen Kennlinie durch (+2 °C, P+2) und (−7 °C, P−7) in kW. */
export function heatPumpPowerAt(input: BivalenceInput, tempC: number): number {
  return Math.max(
    0,
    input.powerMinus7Kw + ((input.powerPlus2Kw - input.powerMinus7Kw) / 9) * (tempC + 7)
  );
}

export function calculateBivalence(input: BivalenceInput): BivalenceResult {
  const { heatLoadKw, designTempC, heatingLimitC, powerPlus2Kw: p2, powerMinus7Kw: p7 } = input;
  if (![heatLoadKw, designTempC, heatingLimitC, p2, p7].every(Number.isFinite))
    throw new Error('Eingaben ungültig.');
  if (heatLoadKw <= 0) throw new Error('Heizlast muss größer als 0 kW sein.');
  if (heatingLimitC <= designTempC)
    throw new Error('Heizgrenze muss über der Norm-Außentemperatur liegen.');
  if (p2 <= 0 || p7 <= 0) throw new Error('WP-Leistungen müssen größer als 0 kW sein.');
  if (p2 < p7)
    throw new Error('Die WP-Leistung bei +2 °C muss mindestens der bei −7 °C entsprechen.');

  const a = heatLoadKw / (heatingLimitC - designTempC);
  const slope = (p2 - p7) / 9;
  const powerAt = (t: number) => Math.max(0, p7 + slope * (t + 7));
  const t = (a * heatingLimitC - p7 - 7 * slope) / (a + slope);

  const powerAtDesignKw = powerAt(designTempC);
  const covered = powerAtDesignKw >= heatLoadKw - 1e-9;
  const clampedBivalence = t > heatingLimitC || powerAt(heatingLimitC) <= 0 ? heatingLimitC : t;
  return {
    bivalenceC: covered || clampedBivalence < designTempC ? null : clampedBivalence,
    powerAtDesignKw,
    auxiliaryKw: Math.max(0, heatLoadKw - powerAtDesignKw),
    coverageAtDesignPercent: Math.min(100, (powerAtDesignKw / heatLoadKw) * 100),
  };
}
