import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import { calculateVoltageDivider, type DividerResult } from '../calc/voltageDivider';
import { formatDe, formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function VoltageDividerCalculator() {
  const [uStr, setUStr] = useState('24');
  const [r1Str, setR1Str] = useState('1000');
  const [r2Str, setR2Str] = useState('1000');

  const { result, error, errors } = useMemo<{
    result: DividerResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const u = parseDecimalInput(uStr);
    const r1 = parseDecimalInput(r1Str);
    const r2 = parseDecimalInput(r2Str);
    if (u === null) errs.u = 'Eingangsspannung eingeben';
    if (r1 === null || r1 <= 0) errs.r1 = 'Gültigen Widerstand eingeben (> 0 Ω)';
    if (r2 === null || r2 <= 0) errs.r2 = 'Gültigen Widerstand eingeben (> 0 Ω)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateVoltageDivider(u!, r1!, r2!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [uStr, r1Str, r2Str]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Strom I', value: formatDeSig(result.currentMa, 4), unit: 'mA' },
      { label: 'Verlustleistung P₁', value: formatDeSig(result.p1Mw, 4), unit: 'mW' },
      { label: 'Verlustleistung P₂', value: formatDeSig(result.p2Mw, 4), unit: 'mW' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="call_split"
        color="var(--cat-msr)"
        title="Spannungsteiler"
        subtitle="U aus = U ein · R₂ / (R₁ + R₂), unbelastet."
      />

      {result ? (
        <ResultCard
          primaryLabel="Ausgangsspannung U aus"
          primaryValue={formatDe(result.outVolts, 3)}
          primaryUnit="V"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Ausgangsspannung U aus"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Eingangsspannung U ein"
        unit="V"
        value={uStr}
        onChange={setUStr}
        allowNegative
        error={errors.u}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Widerstand R₁"
          unit="Ω"
          value={r1Str}
          onChange={setR1Str}
          error={errors.r1}
        />
        <NumberInput
          label="Widerstand R₂"
          unit="Ω"
          value={r2Str}
          onChange={setR2Str}
          error={errors.r2}
        />
      </div>
    </div>
  );
}
