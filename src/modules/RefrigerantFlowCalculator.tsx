import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateRefrigerantFlow, type RefrigerantFlowResult } from '../calc/refrigerantFlow';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const DH_CHIPS = [
  { value: 250, label: 'R32 ~250' },
  { value: 165, label: 'R410A ~165' },
  { value: 280, label: 'R290 ~280' },
  { value: 150, label: 'R134a ~150' },
  { value: 115, label: 'R404A ~115 kJ/kg' },
];

export function RefrigerantFlowCalculator() {
  const [qStr, setQStr] = useState('10');
  const [dhStr, setDhStr] = useState('250');

  const { result, error, errors } = useMemo<{
    result: RefrigerantFlowResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const q = parseDecimalInput(qStr);
    const dh = parseDecimalInput(dhStr);
    if (q === null || q <= 0) errs.q = 'Gültige Kälteleistung eingeben (> 0 kW)';
    if (dh === null || dh <= 0) errs.dh = 'Gültige Enthalpiedifferenz eingeben (> 0 kJ/kg)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateRefrigerantFlow(q!, dh!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [qStr, dhStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result ? [{ label: 'Massenstrom', value: formatDe(result.kgPerHour, 1), unit: 'kg/h' }] : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="air"
        color="var(--cat-klima)"
        title="Kältemittel-Massenstrom"
        subtitle="ṁ = Q₀ / Δh. Die Chips sind grobe Richtwerte, Δh hängt vom Betriebspunkt ab."
      />

      {result ? (
        <ResultCard
          primaryLabel="Massenstrom ṁ"
          primaryValue={formatDe(result.gramsPerSecond, 1)}
          primaryUnit="g/s"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Massenstrom ṁ"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Kälteleistung Q₀"
        unit="kW"
        value={qStr}
        onChange={setQStr}
        error={errors.q}
      />

      <div className="space-y-2">
        <NumberInput
          label="Enthalpiedifferenz Δh"
          unit="kJ/kg"
          value={dhStr}
          onChange={setDhStr}
          error={errors.dh}
        />
        <QuickChips
          title="Typische Enthalpiedifferenz"
          chips={DH_CHIPS}
          current={parseDecimalInput(dhStr)}
          onSelect={(v) => setDhStr(String(v))}
        />
      </div>
    </div>
  );
}
