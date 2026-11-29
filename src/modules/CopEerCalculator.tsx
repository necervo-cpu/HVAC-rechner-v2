import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateCop, type CopResult, type CopStatus } from '../calc/copEer';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const TONE: Record<CopStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<CopStatus, string> = { ok: 'Gut', warn: 'Mittel', critical: 'Schwach' };

export function CopEerCalculator() {
  const [qStr, setQStr] = useState('10');
  const [pStr, setPStr] = useState('2.5');
  const [priceStr, setPriceStr] = useState('35');

  const { result, error, errors } = useMemo<{
    result: CopResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const q = parseDecimalInput(qStr);
    const p = parseDecimalInput(pStr);
    const price = parseDecimalInput(priceStr);
    if (q === null || q <= 0) errs.q = 'Gültige Leistung eingeben (> 0 kW)';
    if (p === null || p <= 0) errs.p = 'Gültige Aufnahme eingeben (> 0 kW)';
    if (price === null || price < 0) errs.price = 'Gültigen Strompreis eingeben (≥ 0 ct/kWh)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateCop(q!, p!, price!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [qStr, pStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Umweltwärme (WP)',
              value: formatDe(result.ambientHeatKw, 2),
              unit: 'kW',
            },
            {
              label: 'Umweltanteil',
              value: formatDe(result.ambientSharePercent, 1),
              unit: '%',
            },
            {
              label: 'Wärme-/Kältepreis',
              value: formatDe(result.effectivePriceCt, 1),
              unit: 'ct/kWh',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="eco"
        color="var(--cat-klima)"
        title="COP / EER & Wärmepreis"
        subtitle="COP = Q / P el, Preis = Strompreis / COP."
      />

      {result ? (
        <ResultCard
          primaryLabel="COP / EER"
          primaryValue={formatDe(result.cop, 2)}
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="COP / EER"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Thermische Leistung Q"
          unit="kW"
          value={qStr}
          onChange={setQStr}
          error={errors.q}
        />
        <NumberInput
          label="Elektrische Aufnahme P el"
          unit="kW"
          value={pStr}
          onChange={setPStr}
          error={errors.p}
        />
      </div>
      <NumberInput
        label="Strompreis"
        unit="ct/kWh"
        value={priceStr}
        onChange={setPriceStr}
        error={errors.price}
      />
    </div>
  );
}
