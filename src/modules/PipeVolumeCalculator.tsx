import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { PIPE_MATERIALS, PIPE_SERIES, PIPE_SYSTEMS, type PipeMaterial } from '../calc/pipeSizing';
import { calculatePipeVolume, type PipeVolumeResult } from '../calc/pipeVolume';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const FREE = 'free';

export function PipeVolumeCalculator() {
  const [material, setMaterial] = useState<PipeMaterial>('profipress');
  const [dimension, setDimension] = useState<string>('28×1,5');
  const [freeStr, setFreeStr] = useState('25');
  const [lengthStr, setLengthStr] = useState('100');

  const chooseMaterial = (m: PipeMaterial) => {
    const idx = Math.max(
      0,
      PIPE_SERIES[material].findIndex((d) => d.label === dimension)
    );
    setMaterial(m);
    if (dimension !== FREE)
      setDimension(PIPE_SERIES[m][Math.min(idx, PIPE_SERIES[m].length - 1)].label);
  };

  const innerMm = useMemo(() => {
    if (dimension === FREE) return parseDecimalInput(freeStr);
    return PIPE_SERIES[material].find((d) => d.label === dimension)?.innerMm ?? null;
  }, [dimension, freeStr, material]);

  const { result, error, errors } = useMemo<{
    result: PipeVolumeResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const l = parseDecimalInput(lengthStr);
    if (innerMm === null || innerMm <= 0) errs.d = 'Gültigen Innendurchmesser eingeben (> 0 mm)';
    if (l === null || l <= 0) errs.l = 'Gültige Rohrlänge eingeben (> 0 m)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculatePipeVolume(innerMm!, l!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [innerMm, lengthStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result || innerMm === null) return [];
    return [
      { label: 'Wasserinhalt je Meter', value: formatDe(result.litersPerMeter, 3), unit: 'l/m' },
      { label: 'Innendurchmesser dᵢ', value: formatDeTrim(innerMm, 1), unit: 'mm' },
    ];
  }, [result, innerMm]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="opacity"
        color="var(--cat-hydraulik)"
        title="Rohr-Wasserinhalt"
        subtitle="Wasserinhalt je Meter und gesamt, Viega-Rohrreihen oder freier Innendurchmesser."
      />

      {result ? (
        <ResultCard
          primaryLabel="Gesamtwasserinhalt"
          primaryValue={formatDe(result.totalLiters, 1)}
          primaryUnit="l"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtwasserinhalt"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Rohrsystem</label>
        <div className="tab-strip">
          {PIPE_MATERIALS.map((m) => {
            const active = m === material;
            return (
              <button
                key={m}
                type="button"
                onClick={() => chooseMaterial(m)}
                aria-pressed={active}
                className={`liquid-surface-inner flex min-h-[52px] shrink-0 flex-col items-center justify-center rounded-[var(--radius-control)] px-4 whitespace-nowrap transition-transform active:scale-95 ${
                  active
                    ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="text-[14px] font-medium">
                  {PIPE_SYSTEMS[m].name.split(' ')[0]}
                </span>
                <span className="text-[12px] opacity-75">{PIPE_SYSTEMS[m].material}</span>
              </button>
            );
          })}
        </div>
        <QuickChips
          title="Dimension (Außen × Wand in mm)"
          chips={[
            ...PIPE_SERIES[material].map((d) => ({ value: d.label, label: d.label })),
            { value: FREE, label: 'Freier dᵢ' },
          ]}
          current={dimension}
          onSelect={setDimension}
        />
        {dimension === FREE && (
          <NumberInput
            label="Innendurchmesser dᵢ"
            unit="mm"
            value={freeStr}
            onChange={setFreeStr}
            error={errors.d}
          />
        )}
      </section>

      <NumberInput
        label="Rohrlänge L"
        unit="m"
        value={lengthStr}
        onChange={setLengthStr}
        error={errors.l}
      />
    </div>
  );
}
