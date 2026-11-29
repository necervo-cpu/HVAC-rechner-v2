import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculatePidStep, type ActingDirection, type PidStepResult } from '../calc/pidStep';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

export function PidStepCalculator() {
  const {
    presets: { pidStep: p },
  } = useCalcPresets();

  const [direction, setDirection] = useState<ActingDirection>('heating');
  const [setStr, setSetStr] = useState('22');
  const [actStr, setActStr] = useState('20');
  const [xpStr, setXpStr] = useState(() => presetToInputText(p.defaultXp));
  const [baseStr, setBaseStr] = useState('0');

  const { result, error, errors } = useMemo<{
    result: PidStepResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const sp = parseDecimalInput(setStr);
    const act = parseDecimalInput(actStr);
    const xp = parseDecimalInput(xpStr);
    const base = parseDecimalInput(baseStr);
    if (sp === null) errs.sp = 'Sollwert eingeben';
    if (act === null) errs.act = 'Istwert eingeben';
    if (xp === null || xp <= 0) errs.xp = 'Gültiges Proportionalband eingeben (> 0)';
    if (base === null || base < 0 || base > 100)
      errs.base = 'Grundstellgrad zwischen 0 und 100 % eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculatePidStep({
          setpoint: sp!,
          actual: act!,
          xp: xp!,
          direction,
          baseOutputPercent: base!,
        }),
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
  }, [setStr, actStr, xpStr, baseStr, direction]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [
      { label: 'Regelabweichung e', value: formatDeTrim(result.deviation, 2) },
      { label: 'Verstärkung Kp', value: formatDeTrim(result.kp, 2), unit: '%/Einheit' },
      { label: 'Ausgang 0–10 V', value: formatDe(result.volts, 2), unit: 'V' },
      { label: 'Ausgang 4–20 mA', value: formatDe(result.milliamps, 2), unit: 'mA' },
    ];
    if (result.limited) list.push({ label: 'Hinweis', value: 'Auf 0–100 % begrenzt' });
    return list;
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="sliders"
        color="var(--cat-msr)"
        title="PID-Regler & Stellgrad"
        subtitle="P-Anteil: Stellgrad = Grundstellgrad + 100 / Xp · e."
      />

      {result ? (
        <ResultCard
          primaryLabel="Stellgrad"
          primaryValue={formatDe(result.outputPercent, 1)}
          primaryUnit="%"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Stellgrad"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Wirksinn</label>
        <SegmentedControl<ActingDirection>
          ariaLabel="Wirksinn"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'heating', label: 'Heizen' },
            { value: 'cooling', label: 'Kühlen' },
          ]}
        />
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Sollwert"
          unit="–"
          value={setStr}
          onChange={setSetStr}
          allowNegative
          error={errors.sp}
        />
        <NumberInput
          label="Istwert"
          unit="–"
          value={actStr}
          onChange={setActStr}
          allowNegative
          error={errors.act}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Proportionalband Xp"
          unit="–"
          value={xpStr}
          onChange={setXpStr}
          error={errors.xp}
        />
        <NumberInput
          label="Grundstellgrad"
          unit="%"
          value={baseStr}
          onChange={setBaseStr}
          error={errors.base}
        />
      </div>
    </div>
  );
}
