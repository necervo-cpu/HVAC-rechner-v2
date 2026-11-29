/** GWP-Vergleich zweier Kältemittelfüllungen. Reine Rechenlogik. */
import { calculateFGas, type FGasResult } from './fgas';

export interface GwpCompareInput {
  oldRefrigerantId: string;
  oldChargeKg: number;
  newRefrigerantId: string;
  newChargeKg: number;
  isHermetic?: boolean;
  hasLeakDetection?: boolean;
}

export interface GwpCompareResult {
  old: FGasResult;
  next: FGasResult;
  /** Einsparung in t CO₂e (negativ = Mehrbelastung) */
  savingTons: number;
  /** Änderung in % (negativ = Reduktion) */
  changePercent: number;
}

export function compareGwp(input: GwpCompareInput): GwpCompareResult {
  const opts = {
    isHermetic: input.isHermetic ?? false,
    hasLeakDetection: input.hasLeakDetection ?? false,
  };
  const old = calculateFGas({
    refrigerantId: input.oldRefrigerantId,
    chargeKg: input.oldChargeKg,
    ...opts,
  });
  const next = calculateFGas({
    refrigerantId: input.newRefrigerantId,
    chargeKg: input.newChargeKg,
    ...opts,
  });
  return {
    old,
    next,
    savingTons: old.co2EquivalentTons - next.co2EquivalentTons,
    changePercent:
      old.co2EquivalentTons === 0
        ? 0
        : ((next.co2EquivalentTons - old.co2EquivalentTons) / old.co2EquivalentTons) * 100,
  };
}
