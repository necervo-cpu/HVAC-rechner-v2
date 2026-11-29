import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { SHOWER_LITERS, calculateDhw, type DhwResult } from '../calc/dhwCalc';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const VOLUME_CHIPS = [100, 150, 200, 300, 500].map((v) => ({ value: v, label: `${v} l` }));

export function DhwCalcCalculator() {
  const [volStr, setVolStr] = useState('200');
  const [spStr, setSpStr] = useState('50');
  const [coldStr, setColdStr] = useState('10');
  const [tapStr, setTapStr] = useState('40');

  const { result, error, errors } = useMemo<{
    result: DhwResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const v = parseDecimalInput(volStr);
    const sp = parseDecimalInput(spStr);
    const cold = parseDecimalInput(coldStr);
    const tap = parseDecimalInput(tapStr);
    if (v === null || v <= 0) errs.v = 'Gültiges Volumen eingeben (> 0 l)';
    if (sp === null) errs.sp = 'Speichertemperatur eingeben';
    if (cold === null) errs.cold = 'Kaltwassertemperatur eingeben';
    if (tap === null) errs.tap = 'Zapftemperatur eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateDhw(v!, sp!, cold!, tap!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [volStr, spStr, coldStr, tapStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [{ label: `Duschvorgänge (à ${SHOWER_LITERS} l)`, value: String(result.showers) }];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="shower"
        color="var(--cat-hydraulik)"
        title="Warmwasser-Mischmenge"
        subtitle="V misch = V Speicher · (T Sp − T k) / (T z − T k)"
      />

      {result ? (
        <ResultCard
          primaryLabel="Nutzbare Mischwassermenge"
          primaryValue={formatDe(result.mixedLiters, 0)}
          primaryUnit="l"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Nutzbare Mischwassermenge"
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
        />
        <QuickChips
          title="Typische Speichergrößen"
          chips={VOLUME_CHIPS}
          current={parseDecimalInput(volStr)}
          onSelect={(v) => setVolStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberInput
          label="Speicher"
          unit="°C"
          value={spStr}
          onChange={setSpStr}
          error={errors.sp}
        />
        <NumberInput
          label="Kaltwasser"
          unit="°C"
          value={coldStr}
          onChange={setColdStr}
          error={errors.cold}
        />
        <NumberInput
          label="Zapfung"
          unit="°C"
          value={tapStr}
          onChange={setTapStr}
          error={errors.tap}
        />
      </div>
    </div>
  );
}
