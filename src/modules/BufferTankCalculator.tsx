import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateBufferTank, type BufferTankResult } from '../calc/bufferTank';
import { formatDe } from '../lib/format';
import { formatDuration } from '../calc/batteryCharge';
import { parseDecimalInput } from '../lib/numberFormat';

const VOLUME_CHIPS = [100, 200, 300, 500, 800, 1000].map((v) => ({ value: v, label: `${v} l` }));

export function BufferTankCalculator() {
  const [volStr, setVolStr] = useState('500');
  const [t1Str, setT1Str] = useState('30');
  const [t2Str, setT2Str] = useState('55');
  const [powerStr, setPowerStr] = useState('10');

  const { result, error, errors } = useMemo<{
    result: BufferTankResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const v = parseDecimalInput(volStr);
    const t1 = parseDecimalInput(t1Str);
    const t2 = parseDecimalInput(t2Str);
    const p = parseDecimalInput(powerStr);
    if (v === null || v <= 0) errs.v = 'Gültiges Volumen eingeben (> 0 l)';
    if (t1 === null || t1 < 0 || t1 > 110) errs.t1 = 'Starttemperatur zwischen 0 und 110 °C eingeben';
    if (t2 === null || t2 < 0 || t2 > 110) errs.t2 = 'Zieltemperatur zwischen 0 und 110 °C eingeben';
    if (p === null || p <= 0) errs.p = 'Gültige Leistung eingeben (> 0 kW)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateBufferTank(v!, t1!, t2!, p!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [volStr, t1Str, t2Str, powerStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Speicherbare Wärmemenge Q',
              value: formatDe(result.energyKwh, 2),
              unit: 'kWh',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="propane"
        color="var(--cat-hydraulik)"
        title="Pufferspeicher & Aufheizzeit"
        subtitle="Q = V · 1,163 · ΔT / 1000, Zeit = Q / P."
      />

      {result ? (
        <ResultCard
          primaryLabel="Aufheizzeit"
          primaryValue={formatDuration(result.totalMinutes)}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Aufheizzeit"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="space-y-2">
        <NumberInput
          label="Speichervolumen V"
          unit="l"
          value={volStr}
          onChange={setVolStr}
          error={errors.v}
          step={50}
          min={10}
        />
        <QuickChips
          title="Typische Speichergrößen"
          chips={VOLUME_CHIPS}
          current={parseDecimalInput(volStr)}
          onSelect={(v) => setVolStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Start T₁"
          unit="°C"
          value={t1Str}
          onChange={setT1Str}
          error={errors.t1}
          min={0}
          max={110}
          step={1}
        />
        <NumberInput
          label="Ziel T₂"
          unit="°C"
          value={t2Str}
          onChange={setT2Str}
          error={errors.t2}
          min={0}
          max={110}
          step={1}
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Heizleistung P"
          unit="kW"
          value={powerStr}
          onChange={setPowerStr}
          error={errors.p}
          step={0.5}
          min={0.1}
        />
        <RangeSlider
          value={powerStr}
          onChange={setPowerStr}
          min={2}
          max={30}
          step={0.5}
          unit="kW"
          minLabel="2 kW"
          maxLabel="30 kW"
          ariaLabel="Heizleistung in Kilowatt"
          className="transition-none"
        />
      </div>
    </div>
  );
}
