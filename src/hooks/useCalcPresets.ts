import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PRESETS,
  applyPresetUpdate,
  loadPresets,
  resetAll,
  resetModule,
  savePresets,
  type CalcPresets,
  type PresetModule,
} from '../lib/calcPresets';

export interface CalcPresetsApi {
  presets: CalcPresets;
  updatePreset: <M extends PresetModule, K extends keyof CalcPresets[M] & string>(
    module: M,
    key: K,
    value: CalcPresets[M][K]
  ) => void;
  resetModulePresets: (module: PresetModule) => void;
  resetAllPresets: () => void;
}

/** Zustand + dauerhafte Speicherung in localStorage (vom Provider genutzt). */
export function useCalcPresetsState(): CalcPresetsApi {
  const [presets, setPresets] = useState<CalcPresets>(() => loadPresets());

  useEffect(() => {
    savePresets(presets);
  }, [presets]);

  const updatePreset = useCallback<CalcPresetsApi['updatePreset']>((module, key, value) => {
    setPresets((prev) => applyPresetUpdate(prev, module, key, value));
  }, []);

  const resetModulePresets = useCallback((module: PresetModule) => {
    setPresets((prev) => resetModule(prev, module));
  }, []);

  const resetAllPresets = useCallback(() => {
    setPresets(resetAll());
  }, []);

  return useMemo(
    () => ({ presets, updatePreset, resetModulePresets, resetAllPresets }),
    [presets, updatePreset, resetModulePresets, resetAllPresets]
  );
}

/** Ohne Provider (z. B. in Tests) gelten die Werkseinstellungen, Änderungen sind wirkungslos. */
const FALLBACK_API: CalcPresetsApi = {
  presets: DEFAULT_PRESETS,
  updatePreset: () => {},
  resetModulePresets: () => {},
  resetAllPresets: () => {},
};

export const CalcPresetsContext = createContext<CalcPresetsApi>(FALLBACK_API);

export function useCalcPresets(): CalcPresetsApi {
  return useContext(CalcPresetsContext);
}
