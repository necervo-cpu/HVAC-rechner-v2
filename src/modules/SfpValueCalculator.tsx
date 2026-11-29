import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateSfp, type SfpResult, type SfpStatus } from '../calc/sfpValue';
import { formatDe, formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const TONE: Record<SfpStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };

export function SfpValueCalculator() {
  const [powerStr, setPowerStr] = useState('100');
  const [flowStr, setFlowStr] = useState('360');

  const { result, error, errors } = useMemo<{
    result: SfpResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const p = parseDecimalInput(powerStr);
    const v = parseDecimalInput(flowStr);
    if (p === null || p <= 0) errs.p = 'Gültige Leistungsaufnahme eingeben (> 0 W)';
    if (v === null || v <= 0) errs.v = 'Gültigen Volumenstrom eingeben (> 0 m³/h)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateSfp(p!, v!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [powerStr, flowStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Spezifischer Energiebedarf',
              value: formatDeSig(result.whPerM3, 4),
              unit: 'Wh/m³',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="speed"
        color="var(--cat-lueftung)"
        title="Ventilator-SFP-Wert"
        subtitle="SFP = P el / V̇, Klasse nach DIN EN 16798."
      />

      {result ? (
        <ResultCard
          primaryLabel="SFP"
          primaryValue={formatDe(result.sfp, 0)}
          primaryUnit="W/(m³/s)"
          status={{ label: `SFP ${result.sfpClass}`, tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="SFP"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Leistungsaufnahme P el"
          unit="W"
          value={powerStr}
          onChange={setPowerStr}
          step={10}
          min={0}
          error={errors.p}
        />
        <NumberInput
          label="Volumenstrom V̇"
          unit="m³/h"
          value={flowStr}
          onChange={setFlowStr}
          step={10}
          min={0}
          error={errors.v}
        />
      </div>
    </div>
  );
}
