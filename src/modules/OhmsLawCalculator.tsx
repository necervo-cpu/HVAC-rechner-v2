import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import {
  OHM_PAIRS,
  calculateOhmsLaw,
  pairQuantities,
  type OhmPair,
  type OhmQuantity,
  type OhmValues,
} from '../calc/ohmsLaw';
import { formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const META: Record<OhmQuantity, { name: string; unit: string }> = {
  U: { name: 'Spannung U', unit: 'V' },
  I: { name: 'Strom I', unit: 'A' },
  R: { name: 'Widerstand R', unit: 'Ω' },
  P: { name: 'Leistung P', unit: 'W' },
};

const DEFAULT_VALUES: Record<OhmQuantity, string> = { U: '230', I: '10', R: '23', P: '2300' };
const ORDER: OhmQuantity[] = ['U', 'I', 'R', 'P'];

export function OhmsLawCalculator() {
  const {
    presets: { ohmsLaw: presets },
  } = useCalcPresets();

  const [pair, setPair] = useState<OhmPair>(presets.defaultPair);
  const [values, setValues] = useState<Record<OhmQuantity, string>>(DEFAULT_VALUES);
  const [first, second] = pairQuantities(pair);

  const { result, error, errors } = useMemo<{
    result: OhmValues | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const a = parseDecimalInput(values[first]);
    const b = parseDecimalInput(values[second]);
    if (a === null || a <= 0) errs[first] = `Gültigen Wert eingeben (> 0 ${META[first].unit})`;
    if (b === null || b <= 0) errs[second] = `Gültigen Wert eingeben (> 0 ${META[second].unit})`;
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateOhmsLaw(pair, a!, b!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [pair, first, second, values]);

  const unknown = ORDER.filter((q) => q !== first && q !== second);
  const primary = unknown[0];
  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return ORDER.filter((q) => q !== primary).map((q) => ({
      label: META[q].name,
      value: formatDeSig(result[q], 5),
      unit: META[q].unit,
    }));
  }, [result, primary]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="electric_meter"
        color="var(--cat-elektro)"
        title="Ohmsches Gesetz"
        subtitle="Zwei Größen bekannt, die anderen beiden werden berechnet."
      />

      {result ? (
        <ResultCard
          primaryLabel={META[primary].name}
          primaryValue={formatDeSig(result[primary], 5)}
          primaryUnit={META[primary].unit}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={META[primary].name}
          primaryValue="—"
          emptyText={error ?? 'Bitte beide Werte mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <QuickChips
        title="Bekannte Größen"
        chips={OHM_PAIRS.map((p) => ({ value: p, label: `${p[0]} + ${p[1]}` }))}
        current={pair}
        onSelect={setPair}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[first, second].map((q) => (
          <NumberInput
            key={q}
            label={META[q].name}
            unit={META[q].unit}
            value={values[q]}
            onChange={(raw) => setValues((prev) => ({ ...prev, [q]: raw }))}
            step={q === 'I' ? 0.1 : 1}
            min={0}
            error={errors[q]}
          />
        ))}
      </div>
    </div>
  );
}
