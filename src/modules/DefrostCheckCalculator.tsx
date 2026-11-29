import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { checkDefrost, type DefrostResult, type DefrostStatus } from '../calc/defrostCheck';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const TONE: Record<DefrostStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<DefrostStatus, string> = {
  ok: 'Keine Vereisung',
  warn: 'Mäßige Vereisung',
  critical: 'Hohe Vereisungsgefahr',
};

export function DefrostCheckCalculator() {
  const [taStr, setTaStr] = useState('2');
  const [rhStr, setRhStr] = useState('90');
  const [t0Str, setT0Str] = useState('');

  const ta = parseDecimalInput(taStr);
  const autoT0 = ta === null ? null : ta - 6;

  const { result, error, errors } = useMemo<{
    result: DefrostResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const rh = parseDecimalInput(rhStr);
    const t0 = t0Str.trim() === '' ? undefined : parseDecimalInput(t0Str);
    if (ta === null) errs.ta = 'Außentemperatur eingeben';
    if (rh === null || rh <= 0 || rh > 100) errs.rh = 'Feuchte zwischen 1 und 100 % eingeben';
    if (t0 === null) errs.t0 = 'Gültige Verdampfungstemperatur eingeben oder leer lassen';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: checkDefrost(ta!, rh!, t0 ?? undefined), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [ta, rhStr, t0Str]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Taupunkt der Außenluft', value: formatDe(result.dewPointC, 1), unit: '°C' },
      { label: 'Verdampfungstemperatur t₀', value: formatDe(result.evaporationC, 1), unit: '°C' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="ac_unit"
        color="var(--cat-klima)"
        title="Abtau- & Vereisungs-Check"
        subtitle="Vereisungsrisiko am Verdampfer einer Luft-Wärmepumpe."
      />

      {result ? (
        <ResultCard
          primaryLabel="Bewertung"
          primaryValue={LABEL[result.status]}
          status={{
            label:
              result.status === 'ok'
                ? 'In Ordnung'
                : result.status === 'warn'
                  ? 'Prüfen'
                  : 'Kritisch',
            tone: TONE[result.status],
          }}
          items={[...items, { label: 'Hinweis', value: result.message }]}
        />
      ) : (
        <ResultCard
          primaryLabel="Bewertung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Außentemperatur T A"
          unit="°C"
          value={taStr}
          onChange={setTaStr}
          allowNegative
          error={errors.ta}
        />
        <NumberInput
          label="Relative Feuchte rF"
          unit="%"
          value={rhStr}
          onChange={setRhStr}
          error={errors.rh}
        />
      </div>
      <NumberInput
        label="Verdampfungstemperatur t₀"
        unit="°C"
        value={t0Str}
        onChange={setT0Str}
        allowNegative
        placeholder={autoT0 === null ? 'T A − 6' : `${formatDe(autoT0, 1)} (T A − 6 K)`}
        error={errors.t0}
      />
    </div>
  );
}
