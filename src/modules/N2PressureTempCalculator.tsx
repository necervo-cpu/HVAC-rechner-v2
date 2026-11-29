import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateN2Pressure, type N2Status } from '../calc/n2PressureTemp';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<N2Status, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<N2Status, string> = {
  ok: 'In Ordnung',
  warn: 'Abweichung',
  critical: 'Leck wahrscheinlich',
};
const signed = (v: number, digits: number) =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatDe(Math.abs(v), digits)}`;

export function N2PressureTempCalculator() {
  const {
    presets: { n2PressureTemp: p },
  } = useCalcPresets();
  const [p1Str, setP1Str] = useState('30');
  const [t1Str, setT1Str] = useState('20');
  const [t2Str, setT2Str] = useState('0');
  const [actualStr, setActualStr] = useState('');

  const { result, error, errors } = useMemo(() => {
    const f = {
      p1: parseField(p1Str, { ge: 0 }, 'Fülldruck eingeben (≥ 0 bar)'),
      t1: parseField(t1Str, { gt: -273.15 }, 'Gültige Starttemperatur eingeben'),
      t2: parseField(t2Str, { gt: -273.15 }, 'Gültige neue Temperatur eingeben'),
    };
    const hasActual = actualStr.trim() !== '';
    const actual = hasActual
      ? parseField(actualStr, { ge: 0 }, 'Gemessenen Druck eingeben (≥ 0 bar) oder Feld leeren')
      : { value: null };
    return runCalc({ ...f, ...(hasActual ? { actual } : {}) }, () =>
      calculateN2Pressure(
        f.p1.value!,
        f.t1.value!,
        f.t2.value!,
        hasActual ? actual.value : null,
        p.toleranceBar
      )
    );
  }, [p1Str, t1Str, t2Str, actualStr, p.toleranceBar]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result || result.deviationBar === null) return [];
    return [
      {
        label: 'Gemessener Druck',
        value: formatDe(parseDecimalInput(actualStr) ?? 0, 2),
        unit: 'bar (ü)',
      },
      { label: 'Differenz Ist − Soll', value: signed(result.deviationBar, 2), unit: 'bar' },
    ];
  }, [result, actualStr]);

  const range = Math.max(1, p.toleranceBar * 5);
  const tol = p.toleranceBar;

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="science"
        color="var(--cat-klima)"
        title="N₂-Druckprobe Temperaturkompensation"
        subtitle="Soll-Druck bei neuer Temperatur: Leck oder nur Temperaturdrift?"
      />

      {result ? (
        <ResultCard
          primaryLabel="Soll-Druck bei neuer Temperatur"
          primaryValue={formatDe(result.targetBar, 2)}
          primaryUnit="bar (ü)"
          status={
            result.status
              ? result.deviationBar !== null && result.deviationBar > 0 && result.status !== 'ok'
                ? {
                    label: result.status === 'critical' ? 'Überdruck prüfen' : 'Leicht erhöht',
                    tone: 'warn',
                  }
                : { label: LABEL[result.status], tone: TONE[result.status] }
              : undefined
          }
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Soll-Druck bei neuer Temperatur"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Pflichtfelder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && result.deviationBar !== null && (
        <>
          <GaugeBar
            label="Abweichung Ist gegen Soll"
            value={result.deviationBar}
            min={-range}
            max={range}
            unit="bar"
            zones={[
              { to: -tol * 2.5, tone: 'critical' },
              { to: -tol, tone: 'warn' },
              { to: tol, tone: 'ok' },
              { to: tol * 2.5, tone: 'warn' },
              { to: range, tone: 'warn' },
            ]}
            labels={[-range, 0, range]}
            formatValue={(v) => signed(v, 2)}
          />
          {result.hint && <p className="text-[13px] text-[var(--text-secondary)]">{result.hint}</p>}
        </>
      )}

      <NumberInput
        label="Fülldruck p₁"
        unit="bar (ü)"
        value={p1Str}
        onChange={setP1Str}
        error={errors.p1}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Starttemperatur T₁"
          unit="°C"
          value={t1Str}
          onChange={setT1Str}
          allowNegative
          error={errors.t1}
        />
        <NumberInput
          label="Neue Temperatur T₂"
          unit="°C"
          value={t2Str}
          onChange={setT2Str}
          allowNegative
          error={errors.t2}
        />
      </div>
      <NumberInput
        label="Gemessener Druck (optional)"
        unit="bar (ü)"
        value={actualStr}
        onChange={setActualStr}
        placeholder="leer lassen"
        error={errors.actual}
      />
    </div>
  );
}
