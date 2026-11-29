import { useSyncExternalStore } from 'react';
import { isBetaUnlocked, subscribeBetaUnlock } from '../lib/betaUnlock';

/** `true`, solange BETA-Rechner auf diesem Gerät freigeschaltet sind. */
export function useBetaUnlock(): boolean {
  return useSyncExternalStore(subscribeBetaUnlock, () => isBetaUnlocked(), () => false);
}
