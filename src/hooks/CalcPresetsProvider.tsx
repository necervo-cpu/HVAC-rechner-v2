import type { ReactNode } from 'react';
import { CalcPresetsContext, useCalcPresetsState } from './useCalcPresets';

export function CalcPresetsProvider({ children }: { children: ReactNode }) {
  const api = useCalcPresetsState();
  return <CalcPresetsContext.Provider value={api}>{children}</CalcPresetsContext.Provider>;
}
