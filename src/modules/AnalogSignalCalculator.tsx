import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  SIGNAL_DEFINITIONS,
  SIGNAL_TYPES,
  calculateAnalogSignal,
  type AnalogMode,
  type AnalogResult,
  type SignalStatus,
  type SignalType,
} from '../calc/analogSignal';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

interface RangeChip {
  value: string;
  label: string;
  min: number;
  max: number;
  unit: string;
}

const RANGE_CHIPS: readonly RangeChip[] = [
  { value: 'temp-20-60', label: '-20…60 °C', min: -20, max: 60, unit: '°C' },
  { value: 'temp0-100', label: '0…100 °C', min: 0, max: 100, unit: '°C' },
  { value: 'bar', label: '0…10 bar', min: 0, max: 10, unit: 'bar' },
  { value: 'percent', label: '0…100 %', min: 0, max: 100, unit: '%' },
  { value: 'pa', label: '0…1000 Pa', min: 0, max: 1000, unit: 'Pa' },
];

const TONE: Record<SignalStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const STATUS_LABEL: Record<SignalStatus, string> = {
  ok: 'Im Messbereich',
  warn: 'Außerhalb',
  critical: 'Fehler',
};

export function AnalogSignalCalculator() {
  const {
    presets: { analogSignal: presets },
  } = useCalcPresets();

  const [signalType, setSignalType] = useState<SignalType>(presets.defaultSignalType);
  const [mode, setMode] = useState<AnalogMode>('signalToValue');
  const [minStr, setMinStr] = useState('0');
  const [maxStr, setMaxStr] = useState('10');
  const [unit, setUnit] = useState('bar');
  const [signalStr, setSignalStr] = useState('5');
  const [valueStr, setValueStr] = useState('5');

  const def = SIGNAL_DEFINITIONS[signalType];

  const { result, error, errors } = useMemo<{
    result: AnalogResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const min = parseDecimalInput(minStr);
    const max = parseDecimalInput(maxStr);
    if (min === null) errs.min = 'Messbereich-Anfang eingeben';
    if (max === null) errs.max = 'Messbereich-Ende eingeben';
    const raw = parseDecimalInput(mode === 'signalToValue' ? signalStr : valueStr);
    if (raw === null)
      errs.input = mode === 'signalToValue' ? 'Signal eingeben' : 'Messwert eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateAnalogSignal({
          signalType,
          mode,
          minVal: min!,
          maxVal: max!,
          signal: mode === 'signalToValue' ? raw! : undefined,
          value: mode === 'valueToSignal' ? raw! : undefined,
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
  }, [signalType, mode, minStr, maxStr, signalStr, valueStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [
      { label: 'Anteil am Messbereich', value: formatDe(result.percent, 1), unit: '%' },
    ];
    if (mode === 'signalToValue') {
      list.push({
        label: 'Gemessenes Signal',
        value: formatDeTrim(result.signal, 2),
        unit: def.unit,
      });
    } else {
      list.push({ label: 'Soll-Messwert', value: formatDeTrim(result.value, 2), unit });
    }
    if (result.message) list.push({ label: 'Hinweis', value: result.message });
    return list;
  }, [result, mode, def.unit, unit]);

  const rangeChipActive = RANGE_CHIPS.find(
    (c) =>
      parseDecimalInput(minStr) === c.min && parseDecimalInput(maxStr) === c.max && c.unit === unit
  );

  const primaryLabel = mode === 'signalToValue' ? 'Messwert' : 'Erwartetes Signal';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="tune"
        color="var(--cat-msr)"
        title="Normsignal-Umrechner"
        subtitle="0–10 V, 2–10 V, 0–20 mA und 4–20 mA linear skalieren."
      />

      {result ? (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue={
            mode === 'signalToValue'
              ? formatDeTrim(result.value, 2)
              : formatDeTrim(result.signal, 2)
          }
          primaryUnit={mode === 'signalToValue' ? unit : def.unit}
          status={{ label: STATUS_LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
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
            {result.message}. Signal unter dem Live-Zero-Wert, Leitung und Fühler prüfen.
          </p>
        </aside>
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Signaltyp</label>
        <SegmentedControl<SignalType>
          ariaLabel="Signaltyp"
          value={signalType}
          onChange={setSignalType}
          options={SIGNAL_TYPES.map((t) => ({ value: t, label: SIGNAL_DEFINITIONS[t].label }))}
        />
      </section>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<AnalogMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'signalToValue', label: 'Signal → Wert' },
            { value: 'valueToSignal', label: 'Wert → Signal' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <QuickChips
          title="Typische Messbereiche"
          chips={RANGE_CHIPS}
          current={rangeChipActive?.value ?? null}
          onSelect={(v) => {
            const chip = RANGE_CHIPS.find((c) => c.value === v)!;
            setMinStr(String(chip.min));
            setMaxStr(String(chip.max));
            setUnit(chip.unit);
          }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Bereich von"
            unit={unit}
            value={minStr}
            onChange={setMinStr}
            step={1}
            allowNegative
            error={errors.min}
          />
          <NumberInput
            label="Bereich bis"
            unit={unit}
            value={maxStr}
            onChange={setMaxStr}
            step={1}
            allowNegative
            error={errors.max}
          />
        </div>
      </div>

      <div className="space-y-1">
        {mode === 'signalToValue' ? (
          <>
            <NumberInput
              label="Gemessenes Signal"
              unit={def.unit}
              value={signalStr}
              onChange={setSignalStr}
              step={def.unit === 'mA' ? 0.1 : 0.05}
              min={0}
              error={errors.input}
            />
            <RangeSlider
              value={signalStr}
              onChange={setSignalStr}
              min={0}
              max={def.max}
              step={def.unit === 'mA' ? 0.1 : 0.05}
              unit={def.unit}
              ariaLabel={`Signal in ${def.unit}`}
              className="transition-none"
            />
          </>
        ) : (
          <>
            <NumberInput
              label="Soll-Messwert"
              unit={unit}
              value={valueStr}
              onChange={setValueStr}
              step={1}
              allowNegative
              error={errors.input}
            />
            <RangeSlider
              value={valueStr}
              onChange={setValueStr}
              min={Math.min(parseDecimalInput(minStr) ?? 0, parseDecimalInput(maxStr) ?? 100)}
              max={Math.max(parseDecimalInput(minStr) ?? 0, parseDecimalInput(maxStr) ?? 100)}
              step={
                Math.abs((parseDecimalInput(maxStr) ?? 100) - (parseDecimalInput(minStr) ?? 0)) /
                  200 || 1
              }
              unit={unit}
              ariaLabel="Messwert innerhalb des Messbereichs"
              className="transition-none"
            />
          </>
        )}
      </div>
    </div>
  );
}
