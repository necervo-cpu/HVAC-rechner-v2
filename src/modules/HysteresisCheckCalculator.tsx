import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  checkHysteresis,
  type ControlDirection,
  type HysteresisMode,
  type HysteresisResult,
  type SwitchState,
} from '../calc/hysteresisCheck';
import { formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const STATE_LABEL: Record<SwitchState, string> = {
  on: 'EIN',
  off: 'AUS',
  hold: 'Hysterese-Band, Zustand halten',
};
const STATE_TONE: Record<SwitchState, ResultStatusTone> = { on: 'ok', off: 'info', hold: 'warn' };

export function HysteresisCheckCalculator() {
  const [direction, setDirection] = useState<ControlDirection>('heating');
  const [mode, setMode] = useState<HysteresisMode>('symmetric');
  const [setStr, setSetStr] = useState('20');
  const [hysStr, setHysStr] = useState('2');
  const [actStr, setActStr] = useState('20');

  const { result, error, errors } = useMemo<{
    result: HysteresisResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const sp = parseDecimalInput(setStr);
    const h = parseDecimalInput(hysStr);
    const act = parseDecimalInput(actStr);
    if (sp === null) errs.sp = 'Sollwert eingeben';
    if (h === null || h <= 0) errs.h = 'Gültige Hysterese eingeben (> 0 K)';
    if (act === null) errs.act = 'Istwert eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: checkHysteresis(sp!, h!, mode, direction, act!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [setStr, hysStr, actStr, mode, direction]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Einschaltpunkt', value: formatDeTrim(result.onPoint, 2), unit: '°C' },
      { label: 'Ausschaltpunkt', value: formatDeTrim(result.offPoint, 2), unit: '°C' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="toggle_on"
        color="var(--cat-msr)"
        title="Zweipunkt-Regler / Hysterese"
        subtitle="Schaltpunkte und aktueller Schaltzustand."
      />

      {result ? (
        <ResultCard
          primaryLabel="Aktueller Zustand"
          primaryValue={result.state === 'hold' ? 'Halten' : STATE_LABEL[result.state]}
          status={{ label: STATE_LABEL[result.state], tone: STATE_TONE[result.state] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Aktueller Zustand"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Wirksinn</label>
        <SegmentedControl<ControlDirection>
          ariaLabel="Wirksinn"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'heating', label: 'Heizen' },
            { value: 'cooling', label: 'Kühlen' },
          ]}
        />
      </section>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Lage der Hysterese
        </label>
        <SegmentedControl<HysteresisMode>
          ariaLabel="Lage der Hysterese"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'symmetric', label: 'Symmetrisch' },
            { value: 'below', label: 'Unterhalb' },
            { value: 'above', label: 'Oberhalb' },
          ]}
        />
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Sollwert"
          unit="°C"
          value={setStr}
          onChange={setSetStr}
          allowNegative
          error={errors.sp}
        />
        <NumberInput
          label="Hysterese H"
          unit="K"
          value={hysStr}
          onChange={setHysStr}
          error={errors.h}
        />
      </div>
      <NumberInput
        label="Istwert"
        unit="°C"
        value={actStr}
        onChange={setActStr}
        allowNegative
        error={errors.act}
      />
    </div>
  );
}
