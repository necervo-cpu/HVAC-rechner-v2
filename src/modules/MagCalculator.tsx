import { useMemo, useState } from 'react';
import {
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  MAG_MAX_TEMP_C,
  MAG_MIN_TEMP_C,
  MAG_STANDARD_SIZES_L,
  calculateMag,
  type MagMedium,
  type MagResult,
} from '../calc/mag';
import { presetToInputText } from '../lib/calcPresets';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TEMP_PRESETS = [
  { value: 40, label: '40 °C' },
  { value: 55, label: '55 °C WP' },
  { value: 70, label: '70 °C HK' },
  { value: 90, label: '90 °C' },
] as const;

const SAFETY_VALVE_PRESETS = [
  { value: 2.5, label: '2,5 bar' },
  { value: 3.0, label: '3,0 bar' },
  { value: 4.0, label: '4,0 bar' },
  { value: 6.0, label: '6,0 bar' },
] as const;

interface PresetStripProps {
  title: string;
  presets: readonly { value: number; label: string }[];
  current: number | null;
  onSelect: (value: number) => void;
}

function PresetStrip({ title, presets, current, onSelect }: PresetStripProps) {
  return (
    <div className="pt-0.5">
      <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
        {title}
      </span>
      <div className="tab-strip">
        {presets.map((preset) => {
          const active = current === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onSelect(preset.value)}
              aria-pressed={active}
              className={`tab-pill touch-spring text-[13px] ${active ? 'active' : ''}`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MagCalculator() {
  const {
    presets: { mag: magPresets },
  } = useCalcPresets();
  const { prePressureOffsetBar, minPrePressureBar, fillPressureOffsetBar } = magPresets;

  const [medium, setMedium] = useState<MagMedium>('water');

  // Eingaben als Strings (Komma/Punkt-tauglich am Smartphone)
  const [volumeStr, setVolumeStr] = useState<string>('200');
  const [tempStr, setTempStr] = useState<string>('70');
  const [heightStr, setHeightStr] = useState<string>('7');
  const [valveStr, setValveStr] = useState<string>(() =>
    presetToInputText(magPresets.defaultSafetyValveBar)
  );

  const { result, error, fieldErrors } = useMemo<{
    result: MagResult | null;
    error: string | null;
    fieldErrors: Record<string, string>;
  }>(() => {
    const errors: Record<string, string> = {};

    const volume = parseDecimalInput(volumeStr);
    if (volume === null || volume <= 0) {
      errors.volume = 'Gültiges Anlagenvolumen eingeben (> 0 l)';
    }

    const temp = parseDecimalInput(tempStr);
    if (temp === null || temp < MAG_MIN_TEMP_C || temp > MAG_MAX_TEMP_C) {
      errors.temp = `Temperatur zwischen ${MAG_MIN_TEMP_C} und ${MAG_MAX_TEMP_C} °C eingeben`;
    }

    const height = parseDecimalInput(heightStr);
    if (height === null || height < 0) {
      errors.height = 'Statische Höhe eingeben (≥ 0 m)';
    }

    const valve = parseDecimalInput(valveStr);
    if (valve === null || valve <= 0) {
      errors.valve = 'Gültigen Ansprechdruck eingeben (> 0 bar)';
    }

    if (Object.keys(errors).length > 0) {
      return { result: null, error: null, fieldErrors: errors };
    }

    try {
      const res = calculateMag({
        volumeL: volume!,
        maxTempC: temp!,
        staticHeightM: height!,
        safetyValveBar: valve!,
        medium,
        prePressureOffsetBar,
        minPrePressureBar,
        fillPressureOffsetBar,
      });
      return { result: res, error: null, fieldErrors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldErrors: {},
      };
    }
  }, [
    medium,
    volumeStr,
    tempStr,
    heightStr,
    valveStr,
    prePressureOffsetBar,
    minPrePressureBar,
    fillPressureOffsetBar,
  ]);

  const resultCardData = useMemo(() => {
    if (!result) return null;

    const largest = MAG_STANDARD_SIZES_L[MAG_STANDARD_SIZES_L.length - 1];
    const items: ResultSecondaryItem[] = [
      { label: 'Mindestvolumen Vn,min', value: formatDe(result.minNominalVolumeL, 2), unit: 'l' },
      { label: 'MAG-Vordruck p₀ (Ü)', value: formatDe(result.precharge, 2), unit: 'bar (ü)' },
      { label: 'Fülldruck pF (kalt, Ü)', value: formatDe(result.fillPressureBar, 2), unit: 'bar (ü)' },
      { label: 'Ausdehnungsvolumen Ve', value: formatDe(result.expansionVolumeL, 2), unit: 'l' },
      { label: 'Wasservorlage Vv', value: formatDe(result.waterSealL, 2), unit: 'l' },
      { label: 'Enddruck pe (Ü)', value: formatDe(result.finalPressureBar, 2), unit: 'bar (ü)' },
    ];

    return {
      title: medium === 'water' ? 'Heizungswasser' : 'Glykol 30 %',
      primaryLabel: 'Empfohlenes MAG',
      primaryValue: result.nominalSizeL !== null ? String(result.nominalSizeL) : `> ${largest}`,
      primaryUnit: 'l',
      status:
        result.nominalSizeL === null
          ? { label: 'Mehrere Gefäße', tone: 'warn' as const }
          : undefined,
      items,
    };
  }, [result, medium]);

  return (
    <div className="space-y-6 pb-6">
      {/* Modul-Header */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-hydraulik)' }}
            aria-hidden="true"
          >
            propane_tank
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            MAG-Auslegung
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Ausdehnungsgefäß nach DIN EN 12828 / VDI 4708.
        </p>
      </div>

      {/* Ergebnis-Karte immer oben im Blickfeld */}
      {resultCardData ? (
        <ResultCard {...resultCardData} />
      ) : (
        <ResultCard
          primaryLabel="Empfohlenes MAG"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {/* Medium */}
      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Medium</label>
        <SegmentedControl<MagMedium>
          ariaLabel="Medium"
          value={medium}
          onChange={setMedium}
          options={[
            { value: 'water', label: 'Wasser' },
            { value: 'glycol_30', label: 'Glykol 30 %' },
          ]}
        />
      </section>

      {/* Eingaben */}
      <div className="space-y-5">
        <NumberInput
          label="Anlagenvolumen VA"
          unit="l"
          value={volumeStr}
          onChange={setVolumeStr}
          placeholder="200"
          error={fieldErrors.volume}
          step={50}
          min={10}
        />

        <div className="space-y-2">
          <NumberInput
            label="Maximale Vorlauftemperatur tmax"
            unit="°C"
            value={tempStr}
            onChange={setTempStr}
            placeholder="70"
            error={fieldErrors.temp}
            step={5}
            min={MAG_MIN_TEMP_C}
            max={MAG_MAX_TEMP_C}
          />
          <PresetStrip
            title="Typische Vorlauftemperatur"
            presets={TEMP_PRESETS}
            current={parseDecimalInput(tempStr)}
            onSelect={(v) => setTempStr(String(v))}
          />
        </div>

        <div className="space-y-1">
          <NumberInput
            label="Statische Höhe hstat"
            unit="m"
            value={heightStr}
            onChange={setHeightStr}
            placeholder="7"
            error={fieldErrors.height}
            step={0.5}
            min={0}
            max={30}
          />
          <RangeSlider
            value={heightStr}
            onChange={setHeightStr}
            min={0}
            max={30}
            step={0.5}
            unit="m"
            ariaLabel="Statische Höhe in Meter"
          />
        </div>

        <div className="space-y-2">
          <NumberInput
            label="Sicherheitsventil pSV"
            unit="bar"
            value={valveStr}
            onChange={setValveStr}
            placeholder="3.0"
            error={fieldErrors.valve}
            step={0.5}
            min={1.5}
          />
          <PresetStrip
            title="Typischer Ansprechdruck"
            presets={SAFETY_VALVE_PRESETS}
            current={parseDecimalInput(valveStr)}
            onSelect={(v) => setValveStr(v.toFixed(1))}
          />
        </div>
      </div>

      {/* Praxistipp */}
      <aside
        role="note"
        className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] px-3.5 py-3"
      >
        <span
          className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--text-secondary)]"
          aria-hidden="true"
        >
          lightbulb
        </span>
        <p className="text-[14px] text-[var(--text-primary)]">
          Vordruck p₀ immer wasserseitig drucklos am Kappenventil prüfen und einstellen.
        </p>
      </aside>
    </div>
  );
}
