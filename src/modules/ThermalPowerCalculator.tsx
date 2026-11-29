import { useMemo, useState } from 'react';
import {
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  MEDIA,
  MEDIUM_IDS,
  calculateThermalPower,
  flowFromLph,
  flowToLph,
  type FlowUnit,
  type MediumId,
  type ThermalMode,
  type ThermalPowerResult,
} from '../calc/thermalPower';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const FLOW_UNIT_LABEL: Record<FlowUnit, string> = {
  lph: 'l/h',
  lpm: 'l/min',
  m3h: 'm³/h',
};

const SPREAD_PRESETS = [
  { value: '5', label: '5 K WP' },
  { value: '7', label: '7 K FBH' },
  { value: '10', label: '10 K HK' },
  { value: '15', label: '15 K' },
  { value: '20', label: '20 K' },
] as const;

const DEFAULT_FLOW: Record<FlowUnit, string> = { lph: '1000', lpm: '16.7', m3h: '1' };

function formatFlow(value: number, unit: FlowUnit): string {
  if (unit === 'lph') return value.toFixed(value >= 100 ? 0 : 1);
  if (unit === 'lpm') return value.toFixed(2);
  return value.toFixed(value < 1 ? 3 : 2);
}

export function ThermalPowerCalculator() {
  const {
    presets: { thermalPower: thermalPresets },
  } = useCalcPresets();

  const [mode, setMode] = useState<ThermalMode>('power');
  const [medium, setMedium] = useState<MediumId>(thermalPresets.defaultMedium);
  const [flowUnit, setFlowUnit] = useState<FlowUnit>(thermalPresets.defaultFlowUnit);

  // Eingaben als Strings (Komma/Punkt-tauglich am Smartphone)
  const [flowStr, setFlowStr] = useState<string>(DEFAULT_FLOW[thermalPresets.defaultFlowUnit]);
  const [powerStr, setPowerStr] = useState<string>('10');
  const [deltaTStr, setDeltaTStr] = useState<string>(() =>
    presetToInputText(thermalPresets.defaultDeltaT)
  );

  const needsFlow = mode !== 'flow';
  const needsPower = mode !== 'power';
  const needsDeltaT = mode !== 'deltaT';

  // Beim Wechsel der Einheit bleibt der physikalische Wert gleich.
  const handleFlowUnitChange = (next: FlowUnit) => {
    const current = parseDecimalInput(flowStr);
    if (current !== null && current > 0) {
      const converted = flowFromLph(flowToLph(current, flowUnit), next);
      setFlowStr(String(Number(converted.toFixed(4))));
    } else {
      setFlowStr(DEFAULT_FLOW[next]);
    }
    setFlowUnit(next);
  };

  const { result, fieldErrors } = useMemo<{
    result: ThermalPowerResult | null;
    fieldErrors: Record<string, string>;
  }>(() => {
    const errors: Record<string, string> = {};

    let flowLph: number | undefined;
    if (needsFlow) {
      const parsed = parseDecimalInput(flowStr);
      if (parsed === null || parsed <= 0) {
        errors.flow = `Gültigen Volumenstrom eingeben (> 0 ${FLOW_UNIT_LABEL[flowUnit]})`;
      } else {
        flowLph = flowToLph(parsed, flowUnit);
      }
    }

    let powerKw: number | undefined;
    if (needsPower) {
      const parsed = parseDecimalInput(powerStr);
      if (parsed === null || parsed <= 0) {
        errors.power = 'Gültige Leistung eingeben (> 0 kW)';
      } else {
        powerKw = parsed;
      }
    }

    let deltaTK: number | undefined;
    if (needsDeltaT) {
      const parsed = parseDecimalInput(deltaTStr);
      if (parsed === null || parsed <= 0) {
        errors.deltaT = 'Gültige Spreizung eingeben (> 0 K)';
      } else {
        deltaTK = parsed;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { result: null, fieldErrors: errors };
    }

    try {
      return {
        result: calculateThermalPower({ mode, medium, flowLph, powerKw, deltaTK }),
        fieldErrors: {},
      };
    } catch (e) {
      return {
        result: null,
        fieldErrors: { general: e instanceof Error ? e.message : 'Berechnungsfehler' },
      };
    }
  }, [mode, medium, flowUnit, flowStr, powerStr, deltaTStr, needsFlow, needsPower, needsDeltaT]);

  const primaryLabel =
    mode === 'power' ? 'Wärmeleistung Q' : mode === 'flow' ? 'Volumenstrom V̇' : 'Spreizung ΔT';

  const resultCardData = useMemo(() => {
    if (!result) return null;

    let primaryValue: string;
    let primaryUnit: string;
    if (result.mode === 'power') {
      primaryValue = result.powerKw.toFixed(2);
      primaryUnit = 'kW';
    } else if (result.mode === 'flow') {
      primaryValue = formatFlow(result.flowLph, 'lph');
      primaryUnit = 'l/h';
    } else {
      primaryValue = result.deltaTK.toFixed(2);
      primaryUnit = 'K';
    }

    const items: ResultSecondaryItem[] = [];
    if (result.mode !== 'flow') {
      items.push({ label: 'Volumenstrom', value: formatFlow(result.flowLph, 'lph'), unit: 'l/h' });
    }
    items.push(
      { label: 'Volumenstrom', value: formatFlow(result.flowLpm, 'lpm'), unit: 'l/min' },
      { label: 'Volumenstrom', value: formatFlow(result.flowM3h, 'm3h'), unit: 'm³/h' },
      { label: 'Massenstrom', value: result.massFlowKgH.toFixed(0), unit: 'kg/h' },
      {
        label: 'Medium-Faktor ρ·c',
        value: result.specificFactorKwhM3K.toFixed(3),
        unit: 'kWh/(m³·K)',
      }
    );
    if (result.mode === 'flow') {
      items.push({ label: 'Spreizung ΔT', value: result.deltaTK.toFixed(1), unit: 'K' });
    }

    return {
      title: MEDIA[result.medium].label,
      primaryLabel,
      primaryValue,
      primaryUnit,
      items,
    };
  }, [result, primaryLabel]);

  return (
    <div className="space-y-6 pb-6">
      {/* Modul-Header */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-hydraulik)' }}
            aria-hidden="true"
          >
            water_drop
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            Wärmeleistung & Volumenstrom
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Q = V̇ · ρ · c · ΔT, auch für Glykol-Gemische.
        </p>
      </div>

      {/* 2-Spalten-Layout auf Tablet: links Ergebnis sticky, rechts Eingaben */}
      <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
        <div className="md:col-span-5 md:sticky md:top-20">
          {resultCardData ? (
            <ResultCard {...resultCardData} />
          ) : (
            <ResultCard
              primaryLabel={primaryLabel}
              primaryValue="—"
              emptyText={fieldErrors.general ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
            />
          )}
        </div>

        <div className="mt-6 md:mt-0 md:col-span-7 space-y-6">
          {/* Berechnungsziel */}
          <section className="space-y-2">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Berechnungsziel
            </label>
            <SegmentedControl<ThermalMode>
              ariaLabel="Berechnungsziel"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'power', label: 'Leistung Q' },
                { value: 'flow', label: 'Volumenstrom' },
                { value: 'deltaT', label: 'Spreizung ΔT' },
              ]}
            />
          </section>

          {/* Medium */}
          <section className="space-y-2">
            <label
              htmlFor="mediumSelect"
              className="text-[13px] font-medium text-[var(--text-secondary)]"
            >
              Medium
            </label>
            <div className="ag-select-wrap">
              <select
                id="mediumSelect"
                value={medium}
                onChange={(e) => setMedium(e.target.value as MediumId)}
                className="ag-select-input"
              >
                {MEDIUM_IDS.map((id) => (
                  <option
                    key={id}
                    value={id}
                    className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                  >
                    {MEDIA[id].label}
                  </option>
                ))}
              </select>
              <span
                className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                unfold_more
              </span>
            </div>
          </section>

          {/* Eingaben je nach Berechnungsziel */}
          <div key={mode} className="anim-fade-slide space-y-5">
            {needsPower && (
              <NumberInput
                label="Heizleistung Q"
                unit="kW"
                value={powerStr}
                onChange={setPowerStr}
                placeholder="10"
                error={fieldErrors.power}
                step={1}
                min={0.1}
              />
            )}

            {needsFlow && (
              <div className="space-y-2">
                <NumberInput
                  label="Volumenstrom V̇"
                  unit={FLOW_UNIT_LABEL[flowUnit]}
                  value={flowStr}
                  onChange={setFlowStr}
                  placeholder={DEFAULT_FLOW[flowUnit]}
                  error={fieldErrors.flow}
                  step={flowUnit === 'm3h' ? 0.1 : flowUnit === 'lpm' ? 1 : 50}
                  min={0.01}
                />
                <SegmentedControl<FlowUnit>
                  ariaLabel="Einheit Volumenstrom"
                  value={flowUnit}
                  onChange={handleFlowUnitChange}
                  options={[
                    { value: 'lph', label: 'l/h' },
                    { value: 'lpm', label: 'l/min' },
                    { value: 'm3h', label: 'm³/h' },
                  ]}
                />
              </div>
            )}

            {needsDeltaT && (
              <div className="space-y-2">
                <NumberInput
                  label="Spreizung ΔT"
                  unit="K"
                  value={deltaTStr}
                  onChange={setDeltaTStr}
                  placeholder="10"
                  error={fieldErrors.deltaT}
                  step={0.5}
                  min={0.5}
                />
                <RangeSlider
                  value={deltaTStr}
                  onChange={setDeltaTStr}
                  min={2}
                  max={25}
                  step={0.5}
                  unit="K"
                  ariaLabel="Spreizung in Kelvin"
                />
                <div className="pt-0.5">
                  <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
                    Typische Spreizung
                  </span>
                  <div className="tab-strip">
                    {SPREAD_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setDeltaTStr(preset.value)}
                        aria-pressed={deltaTStr === preset.value}
                        className={`tab-pill touch-spring text-[13px] ${
                          deltaTStr === preset.value ? 'active' : ''
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
