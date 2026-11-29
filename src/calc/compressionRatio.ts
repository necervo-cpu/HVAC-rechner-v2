/** Verdichter-Druckverhältnis. Reine Rechenlogik. */

export const ATM_BAR = 1.013;

export type CompressionStatus = 'ok' | 'warn' | 'critical';

export interface CompressionRatioResult {
  suctionAbsBar: number;
  dischargeAbsBar: number;
  ratio: number;
  status: CompressionStatus;
}

export function compressionStatus(ratio: number, okMax = 6, warnMax = 9): CompressionStatus {
  return ratio <= okMax + 1e-9 ? 'ok' : ratio <= warnMax + 1e-9 ? 'warn' : 'critical';
}

export function calculateCompressionRatio(
  suctionBarG: number,
  dischargeBarG: number
): CompressionRatioResult {
  if (!Number.isFinite(suctionBarG) || suctionBarG + ATM_BAR <= 0)
    throw new Error('Saugdruck muss über −1,013 bar (ü) liegen.');
  if (!Number.isFinite(dischargeBarG) || dischargeBarG + ATM_BAR <= 0)
    throw new Error('Hochdruck muss über −1,013 bar (ü) liegen.');
  if (dischargeBarG <= suctionBarG)
    throw new Error('Hochdruck muss größer als der Saugdruck sein.');
  const suctionAbsBar = suctionBarG + ATM_BAR;
  const dischargeAbsBar = dischargeBarG + ATM_BAR;
  const ratio = dischargeAbsBar / suctionAbsBar;
  return { suctionAbsBar, dischargeAbsBar, ratio, status: compressionStatus(ratio) };
}
