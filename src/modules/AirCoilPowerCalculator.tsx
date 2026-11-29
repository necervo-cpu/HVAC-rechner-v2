import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  coilOutlet,
  coilPower,
  type CoilDirection,
  type CoilMode,
  type CoilResult,
} from '../calc/airCoilPower';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function AirCoilPowerCalculator() {
  const [mode, setMode] = useState<CoilMode>('power');
  const [direction, setDirection] = useState<CoilDirection>('heating');
  const [flowStr, setFlowStr] = useState('1000');
  const [t1Str, setT1Str] = useState('0');
  const [t2Str, setT2Str] = useState('20');
  const [powerStr, setPowerStr] = useState('6.8');

  const { result, error, errors } = useMemo<{
    result: CoilResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const flow = parseDecimalInput(flowStr);
    const t1 = parseDecimalInput(t1Str);
    const t2 = parseDecimalInput(t2Str);
    const q = parseDecimalInput(powerStr);
    if (flow === null || flow <= 0) errs.flow = 'Gültigen Volumenstrom eingeben (> 0 m³/h)';
    if (t1 === null) errs.t1 = 'Eintrittstemperatur eingeben';
    if (mode === 'power' && t2 === null) errs.t2 = 'Austrittstemperatur eingeben';
    if (mode === 'outlet' && (q === null || q <= 0)) errs.q = 'Gültige Leistung eingeben (> 0 kW)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result:
          mode === 'power' ? coilPower(flow!, t1!, t2!) : coilOutlet(flow!, t1!, q!, direction),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [mode, direction, flowStr, t1Str, t2Str, powerStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Betrieb', value: result.direction === 'heating' ? 'Heizen' : 'Kühlen' },
      mode === 'power'
        ? {
            label: 'Temperaturdifferenz',
            value: formatDe(Math.abs(parseDecimalInput(t2Str)! - parseDecimalInput(t1Str)!), 1),
            unit: 'K',
          }
        : { label: 'Leistung', value: formatDe(result.powerKw, 2), unit: 'kW' },
    ];
  }, [result, mode, t1Str, t2Str]);

  const label = mode === 'power' ? 'Registerleistung Q' : 'Austrittstemperatur T₂';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="hvac"
        color="var(--cat-lueftung)"
        title="Luft-Registerleistung"
        subtitle="Q = V̇ · 0,34 · ΔT / 1000 für Heiz- und sensible (trockene) Kühlregister ohne Entfeuchtung."
      />

      {result ? (
        <ResultCard
          primaryLabel={label}
          primaryValue={
            mode === 'power' ? formatDe(result.powerKw, 2) : formatDe(result.outletTempC, 1)
          }
          primaryUnit={mode === 'power' ? 'kW' : '°C'}
          status={{ label: result.direction === 'heating' ? 'Heizen' : 'Kühlen', tone: 'info' }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={label}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<CoilMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'power', label: 'Leistung' },
            { value: 'outlet', label: 'Austrittstemp.' },
          ]}
        />
        {mode === 'outlet' && (
          <SegmentedControl<CoilDirection>
            ariaLabel="Betrieb"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'heating', label: 'Heizen' },
              { value: 'cooling', label: 'Kühlen' },
            ]}
          />
        )}
      </section>

      <NumberInput
        label="Luftvolumenstrom V̇"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Eintritt T₁"
          unit="°C"
          value={t1Str}
          onChange={setT1Str}
          allowNegative
          error={errors.t1}
        />
        {mode === 'power' ? (
          <NumberInput
            label="Austritt T₂"
            unit="°C"
            value={t2Str}
            onChange={setT2Str}
            allowNegative
            error={errors.t2}
          />
        ) : (
          <NumberInput
            label="Leistung Q"
            unit="kW"
            value={powerStr}
            onChange={setPowerStr}
            error={errors.q}
          />
        )}
      </div>
    </div>
  );
}
