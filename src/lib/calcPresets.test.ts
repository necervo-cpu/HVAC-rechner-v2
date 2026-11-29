import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_PRESETS,
  PRESETS_STORAGE_KEY,
  applyPresetUpdate,
  isAnyModified,
  isModuleModified,
  isValidPresetValue,
  loadPresets,
  presetToInputText,
  resetAll,
  resetModule,
  sanitizePresets,
  savePresets,
} from './calcPresets';

function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(PRESETS_STORAGE_KEY, initial);
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
  };
}

describe('Werkseinstellungen', () => {
  it('entsprechen der Vorgabe', () => {
    expect(DEFAULT_PRESETS.voltageDrop).toEqual({
      maxDropPercent: 3.0,
      copperKappa: 56,
      defaultVoltage: 230,
      defaultInstallationMethod: 'C',
    });
    expect(DEFAULT_PRESETS.sensors).toEqual({ defaultSensor: 'PT1000' });
    expect(DEFAULT_PRESETS.thermalPower).toEqual({
      defaultFlowUnit: 'lph',
      defaultDeltaT: 5,
      defaultMedium: 'water',
    });
    expect(DEFAULT_PRESETS.mag).toEqual({
      prePressureOffsetBar: 0.3,
      minPrePressureBar: 1.0,
      fillPressureOffsetBar: 0.3,
      defaultSafetyValveBar: 3.0,
    });
    expect(DEFAULT_PRESETS.ventilation).toEqual({
      maxVelocityOk: 3.0,
      maxVelocityWarn: 5.0,
      defaultTargetVelocity: 3.0,
    });
  });
});

describe('loadPresets', () => {
  it('liefert Werkseinstellungen ohne gespeicherte Daten', () => {
    expect(loadPresets(memoryStorage())).toEqual(DEFAULT_PRESETS);
  });

  it('liefert Werkseinstellungen ohne Speicher', () => {
    expect(loadPresets(null)).toEqual(DEFAULT_PRESETS);
  });

  it('fällt bei kaputtem JSON auf Werkseinstellungen zurück', () => {
    expect(loadPresets(memoryStorage('{kaputt'))).toEqual(DEFAULT_PRESETS);
    expect(loadPresets(memoryStorage('null'))).toEqual(DEFAULT_PRESETS);
    expect(loadPresets(memoryStorage('42'))).toEqual(DEFAULT_PRESETS);
  });

  it('fällt fehlerhaften Speicherzugriff auf Werkseinstellungen zurück', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blockiert');
      },
      setItem: () => {
        throw new Error('blockiert');
      },
    };
    expect(loadPresets(throwing)).toEqual(DEFAULT_PRESETS);
    expect(savePresets(DEFAULT_PRESETS, throwing)).toBe(false);
  });

  it('übernimmt gültige Werte und ersetzt ungültige feldweise', () => {
    const stored = JSON.stringify({
      voltageDrop: { maxDropPercent: 4, copperKappa: -5, defaultVoltage: 'abc' },
      sensors: { defaultSensor: 'PT100' },
      thermalPower: { defaultFlowUnit: 'gallons', defaultDeltaT: 7, defaultMedium: 'pg_30' },
      mag: { prePressureOffsetBar: 0.5, minPrePressureBar: 999 },
      unbekannt: { x: 1 },
    });
    const p = loadPresets(memoryStorage(stored));
    expect(p.voltageDrop).toEqual({
      maxDropPercent: 4,
      copperKappa: 56,
      defaultVoltage: 230,
      defaultInstallationMethod: 'C',
    });
    expect(p.sensors.defaultSensor).toBe('PT100');
    expect(p.thermalPower).toEqual({
      defaultFlowUnit: 'lph',
      defaultDeltaT: 7,
      defaultMedium: 'pg_30',
    });
    expect(p.mag).toEqual({
      prePressureOffsetBar: 0.5,
      minPrePressureBar: 1.0,
      fillPressureOffsetBar: 0.3,
      defaultSafetyValveBar: 3.0,
    });
  });

  it('gibt keine geteilten Objekte mit DEFAULT_PRESETS heraus', () => {
    const p = loadPresets(memoryStorage());
    p.mag.minPrePressureBar = 2;
    expect(DEFAULT_PRESETS.mag.minPrePressureBar).toBe(1.0);
  });
});

describe('savePresets / Round-Trip', () => {
  it('speichert und lädt identische Werte', () => {
    const storage = memoryStorage();
    const changed = applyPresetUpdate(DEFAULT_PRESETS, 'mag', 'defaultSafetyValveBar', 4);
    expect(savePresets(changed, storage)).toBe(true);
    expect(loadPresets(storage)).toEqual(changed);
  });
});

describe('applyPresetUpdate', () => {
  it('setzt gültige Werte, ohne das Original zu verändern', () => {
    const next = applyPresetUpdate(DEFAULT_PRESETS, 'voltageDrop', 'copperKappa', 57);
    expect(next.voltageDrop.copperKappa).toBe(57);
    expect(DEFAULT_PRESETS.voltageDrop.copperKappa).toBe(56);
    expect(next.mag).toBe(DEFAULT_PRESETS.mag);
  });

  it('ignoriert ungültige Werte', () => {
    expect(applyPresetUpdate(DEFAULT_PRESETS, 'voltageDrop', 'maxDropPercent', 0)).toBe(
      DEFAULT_PRESETS
    );
    expect(applyPresetUpdate(DEFAULT_PRESETS, 'voltageDrop', 'maxDropPercent', NaN)).toBe(
      DEFAULT_PRESETS
    );
    expect(applyPresetUpdate(DEFAULT_PRESETS, 'mag', 'fillPressureOffsetBar', -1)).toBe(
      DEFAULT_PRESETS
    );
  });

  it('setzt Aufzählungswerte', () => {
    const next = applyPresetUpdate(DEFAULT_PRESETS, 'thermalPower', 'defaultMedium', 'eg_35');
    expect(next.thermalPower.defaultMedium).toBe('eg_35');
  });
});

describe('Zurücksetzen und Änderungserkennung', () => {
  it('erkennt Abweichungen pro Modul', () => {
    expect(isAnyModified(DEFAULT_PRESETS)).toBe(false);
    const changed = applyPresetUpdate(DEFAULT_PRESETS, 'sensors', 'defaultSensor', 'KTY81_210');
    expect(isModuleModified(changed, 'sensors')).toBe(true);
    expect(isModuleModified(changed, 'mag')).toBe(false);
    expect(isAnyModified(changed)).toBe(true);
  });

  it('resetModule setzt nur das gewählte Modul zurück', () => {
    let p = applyPresetUpdate(DEFAULT_PRESETS, 'mag', 'minPrePressureBar', 1.5);
    p = applyPresetUpdate(p, 'thermalPower', 'defaultDeltaT', 10);
    const reset = resetModule(p, 'mag');
    expect(reset.mag).toEqual(DEFAULT_PRESETS.mag);
    expect(reset.thermalPower.defaultDeltaT).toBe(10);
  });

  it('resetAll stellt alle Werkseinstellungen her', () => {
    expect(resetAll()).toEqual(DEFAULT_PRESETS);
  });
});

describe('Hilfsfunktionen', () => {
  it('sanitizePresets verträgt Müll', () => {
    expect(sanitizePresets(undefined)).toEqual(DEFAULT_PRESETS);
    expect(sanitizePresets([])).toEqual(DEFAULT_PRESETS);
    expect(sanitizePresets({ mag: 'x' })).toEqual(DEFAULT_PRESETS);
  });

  it('isValidPresetValue prüft Bereiche und Aufzählungen', () => {
    expect(isValidPresetValue('voltageDrop', 'maxDropPercent', 3)).toBe(true);
    expect(isValidPresetValue('voltageDrop', 'maxDropPercent', 11)).toBe(false);
    expect(isValidPresetValue('sensors', 'defaultSensor', 'PT1000')).toBe(true);
    expect(isValidPresetValue('sensors', 'defaultSensor', 'PT9999')).toBe(false);
    expect(isValidPresetValue('mag', 'nichtVorhanden', 1)).toBe(false);
  });

  it('presetToInputText formatiert ohne überflüssige Nullen', () => {
    expect(presetToInputText(3)).toBe('3');
    expect(presetToInputText(0.3)).toBe('0.3');
    expect(presetToInputText(1.0)).toBe('1');
  });
});

describe('Lüftung', () => {
  it('lädt ältere Speicherstände ohne ventilation mit Werkseinstellungen', () => {
    const old = JSON.stringify({ mag: { defaultSafetyValveBar: 4 } });
    const p = loadPresets(memoryStorage(old));
    expect(p.mag.defaultSafetyValveBar).toBe(4);
    expect(p.ventilation).toEqual(DEFAULT_PRESETS.ventilation);
  });

  it('prüft Bereiche, speichert und setzt zurück', () => {
    expect(isValidPresetValue('ventilation', 'maxVelocityOk', 0)).toBe(false);
    expect(isValidPresetValue('ventilation', 'defaultTargetVelocity', 4.5)).toBe(true);
    const changed = applyPresetUpdate(DEFAULT_PRESETS, 'ventilation', 'defaultTargetVelocity', 4.5);
    expect(isModuleModified(changed, 'ventilation')).toBe(true);
    const storage = memoryStorage();
    savePresets(changed, storage);
    expect(loadPresets(storage).ventilation.defaultTargetVelocity).toBe(4.5);
    expect(resetModule(changed, 'ventilation').ventilation).toEqual(DEFAULT_PRESETS.ventilation);
  });
});

describe('localStorage (jsdom)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('nutzt standardmäßig localStorage', () => {
    const changed = applyPresetUpdate(DEFAULT_PRESETS, 'voltageDrop', 'defaultVoltage', 400);
    expect(savePresets(changed)).toBe(true);
    expect(localStorage.getItem(PRESETS_STORAGE_KEY)).toContain('400');
    expect(loadPresets().voltageDrop.defaultVoltage).toBe(400);
  });

  it('alter Rohrtyp „copper“ im Speicher fällt auf Profipress zurück', () => {
    const p = sanitizePresets({
      pipeSizing: { defaultPipeMaterial: 'copper', maxVelocityOk: 1.2 },
    });
    expect(p.pipeSizing.defaultPipeMaterial).toBe('profipress');
    expect(p.pipeSizing.maxVelocityOk).toBe(1.2);
  });
});

describe('Voreinstellungen der Module 62–91', () => {
  it('Werkseinstellungen liegen im erlaubten Bereich', () => {
    for (const module of [
      'upsRuntime',
      'evCharging',
      'powerSupply24v',
      'lightingCalc',
      'pvAutarky',
      'sensorTolerance',
      'heatMeterCheck',
      'ufhPipeLength',
      'pipeHeatLoss',
      'circulationLoss',
      'wpBufferSizing',
      'n2PressureTemp',
      'jazCalc',
      'compressionRatio',
      'acNoiseNeighbor',
      'co2Ventilation',
      'filterEnergyCost',
      'airDiffuser',
    ] as const) {
      for (const [key, value] of Object.entries(DEFAULT_PRESETS[module])) {
        expect(isValidPresetValue(module, key, value), `${module}.${key}`).toBe(true);
      }
    }
  });
  it('ungültige Werte werden verworfen, gültige übernommen', () => {
    const p = sanitizePresets({
      upsRuntime: { defaultEfficiency: 5, defaultDod: 70 },
      sensorTolerance: { defaultClass: 'X', defaultType: 'PT100' },
    });
    expect(p.upsRuntime.defaultEfficiency).toBe(85);
    expect(p.upsRuntime.defaultDod).toBe(70);
    expect(p.sensorTolerance.defaultClass).toBe('B');
    expect(p.sensorTolerance.defaultType).toBe('PT100');
  });
  it('Änderung wird erkannt und lässt sich zurücksetzen', () => {
    const changed = applyPresetUpdate(DEFAULT_PRESETS, 'jazCalc', 'okMin', 4.5);
    expect(isModuleModified(changed, 'jazCalc')).toBe(true);
    expect(resetModule(changed, 'jazCalc').jazCalc).toEqual(DEFAULT_PRESETS.jazCalc);
  });
});
