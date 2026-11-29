import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateDewPoint, type DewPointResult, type DewPointStatus } from '../calc/dewPoint';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<DewPointStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<DewPointStatus, string> = {
  ok: 'Trocken',
  warn: 'Grenzwertig',
  critical: 'Kondensationsgefahr',
};

export function DewPointCalculator() {
  const {
    presets: { dewPoint: p },
  } = useCalcPresets();

  const [tempStr, setTempStr] = useState('20');
  const [rhStr, setRhStr] = useState('50');
  const [useSurface, setUseSurface] = useState<'off' | 'on'>('off');
  const [surfaceStr, setSurfaceStr] = useState('12');

  const { result, error, errors } = useMemo<{
    result: DewPointResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const t = parseDecimalInput(tempStr);
    const rh = parseDecimalInput(rhStr);
    const surface = parseDecimalInput(surfaceStr);
    if (t === null) errs.temp = 'Lufttemperatur eingeben';
    if (rh === null || rh <= 0 || rh > 100) errs.rh = 'Feuchte zwischen 1 und 100 % eingeben';
    if (useSurface === 'on' && surface === null) errs.surface = 'Oberflächentemperatur eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateDewPoint({
          tempC: t!,
          relHumidity: rh!,
          surfaceTempC: useSurface === 'on' ? surface! : undefined,
          safetyMarginK: p.safetyMarginK,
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
  }, [tempStr, rhStr, useSurface, surfaceStr, p.safetyMarginK]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [
      { label: 'Absolute Feuchte', value: formatDe(result.absHumidityGm3, 1), unit: 'g/m³' },
    ];
    if (result.marginK !== null) {
      list.push({
        label: 'Abstand Oberfläche − Taupunkt',
        value: formatDe(result.marginK, 1),
        unit: 'K',
      });
    }
    return list;
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="dew_point"
        color="var(--cat-msr)"
        title="Taupunkt & Kondensation"
        subtitle="Taupunkt nach Magnus, Bewertung für kalte Oberflächen."
      />

      {result ? (
        <ResultCard
          primaryLabel={result.isFrostPoint ? 'Frostpunkt (über Eis)' : 'Taupunkttemperatur'}
          primaryValue={formatDe(result.dewPointC, 1)}
          primaryUnit="°C"
          status={
            result.status ? { label: LABEL[result.status], tone: TONE[result.status] } : undefined
          }
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Taupunkttemperatur"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result?.isFrostPoint && (
        <aside
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--accent)]"
            aria-hidden="true"
          >
            ac_unit
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Frostpunkt über Eis: Unter 0 °C erfolgt direkte Reifbildung (Sublimation).
          </p>
        </aside>
      )}

      {result?.status === 'critical' && (
        <aside
          role="alert"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-red-border)] bg-[var(--system-red-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-red)]"
            aria-hidden="true"
          >
            warning
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Kondensationsgefahr: Die Oberfläche ist nicht wärmer als der Taupunkt. Dämmen, Fläche
            erwärmen oder die Luft entfeuchten.
          </p>
        </aside>
      )}

      <div className="space-y-1">
        <NumberInput
          label="Lufttemperatur T"
          unit="°C"
          value={tempStr}
          onChange={setTempStr}
          allowNegative
          error={errors.temp}
        />
        <RangeSlider
          value={tempStr}
          onChange={setTempStr}
          min={0}
          max={40}
          step={0.5}
          unit="°C"
          ariaLabel="Lufttemperatur in Grad Celsius"
          className="transition-none"
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Relative Feuchte rF"
          unit="%"
          value={rhStr}
          onChange={setRhStr}
          error={errors.rh}
        />
        <RangeSlider
          value={rhStr}
          onChange={setRhStr}
          min={10}
          max={100}
          step={1}
          unit="%"
          ariaLabel="Relative Luftfeuchte in Prozent"
          className="transition-none"
        />
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Oberfläche prüfen
        </label>
        <SegmentedControl<'off' | 'on'>
          ariaLabel="Oberfläche prüfen"
          value={useSurface}
          onChange={setUseSurface}
          options={[
            { value: 'off', label: 'Nein' },
            { value: 'on', label: 'Ja' },
          ]}
        />
        {useSurface === 'on' && (
          <NumberInput
            label="Oberflächentemperatur T ober"
            unit="°C"
            value={surfaceStr}
            onChange={setSurfaceStr}
            allowNegative
            error={errors.surface}
          />
        )}
      </section>
    </div>
  );
}
