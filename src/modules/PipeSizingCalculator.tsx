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
import { GaugeBar } from '../components/charts';
import { MIN_VELOCITY_MS } from '../calc/pipeSizing';
import {
  PIPE_MATERIALS,
  PIPE_SYSTEMS,
  PIPE_SERIES,
  calculatePipeSizing,
  type PipeFlowUnit,
  type PipeMaterial,
  type PipeSizingResult,
  type PipeStatus,
} from '../calc/pipeSizing';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<PipeStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };

const UNIT_SLIDER: Record<PipeFlowUnit, { min: number; max: number; step: number; label: string }> =
  {
    lph: { min: 50, max: 10000, step: 50, label: 'l/h' },
    lpm: { min: 1, max: 170, step: 1, label: 'l/min' },
    m3h: { min: 0.1, max: 10, step: 0.1, label: 'm³/h' },
  };

export function PipeSizingCalculator() {
  const {
    presets: { pipeSizing: p },
  } = useCalcPresets();
  const safeMaxOk = Math.max(p.maxVelocityOk, MIN_VELOCITY_MS + 0.1);
  const maxWarn = Math.max(p.maxVelocityWarn, safeMaxOk);

  const gaugeMax = Math.max(Math.ceil(maxWarn * 1.6 * 2) / 2, maxWarn + 0.5);
  const [material, setMaterial] = useState<PipeMaterial>(p.defaultPipeMaterial);
  const [dimension, setDimension] = useState<string>(PIPE_SERIES[p.defaultPipeMaterial][3].label);
  const [unit, setUnit] = useState<PipeFlowUnit>('lph');
  const [flowStr, setFlowStr] = useState('1000');

  const chooseMaterial = (m: PipeMaterial) => {
    setMaterial(m);
    // gleiche Position in der Reihe beibehalten
    const idx = Math.max(
      0,
      PIPE_SERIES[material].findIndex((d) => d.label === dimension)
    );
    const next = PIPE_SERIES[m];
    setDimension(next[Math.min(idx, next.length - 1)].label);
  };

  const { result, error, fieldError } = useMemo<{
    result: PipeSizingResult | null;
    error: string | null;
    fieldError: string | undefined;
  }>(() => {
    const flow = parseDecimalInput(flowStr);
    if (flow === null || flow <= 0)
      return { result: null, error: null, fieldError: 'Gültigen Volumenstrom eingeben (> 0)' };
    try {
      return {
        result: calculatePipeSizing({
          material,
          dimension,
          flow,
          flowUnit: unit,
          maxVelocityOk: p.maxVelocityOk,
          maxVelocityWarn: maxWarn,
        }),
        error: null,
        fieldError: undefined,
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldError: undefined,
      };
    }
  }, [material, dimension, unit, flowStr, p.maxVelocityOk, maxWarn]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [
      {
        label: 'Innendurchmesser dᵢ',
        value: formatDeTrim(result.dimension.innerMm, 1),
        unit: 'mm',
      },
      {
        label: `Kleinste Dimension (v ≤ ${formatDeTrim(p.maxVelocityOk, 1)} m/s)`,
        value: result.recommended ? `${result.recommended.label} mm` : 'keine ausreichend',
      },
    ];
    if (result.message) list.push({ label: 'Hinweis', value: result.message });
    return list;
  }, [result, p.maxVelocityOk]);

  const slider = UNIT_SLIDER[unit];

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="water_drop"
        color="var(--cat-hydraulik)"
        title="Rohrdimensionierung"
        subtitle="v = V̇ / A mit realem Innendurchmesser."
      />

      {/* 2-Spalten-Layout auf Tablet: links Ergebnis & Gauge sticky, rechts Eingaben */}
      <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
        <div className="space-y-4 md:col-span-5 md:sticky md:top-20">
          {result ? (
            <ResultCard
              title={`${PIPE_SYSTEMS[material].name} ${result.dimension.label} mm`}
              primaryLabel="Fließgeschwindigkeit v"
              primaryValue={formatDe(result.velocityMs, 2)}
              primaryUnit="m/s"
              status={{
                label:
                  result.status === 'ok'
                    ? 'Gut'
                    : result.status === 'warn'
                      ? result.velocityMs < MIN_VELOCITY_MS - 1e-9
                        ? 'Zu niedrig'
                        : 'Erhöht'
                      : 'Zu hoch',
                tone: TONE[result.status],
              }}
              items={items}
            />
          ) : (
            <ResultCard
              primaryLabel="Fließgeschwindigkeit v"
              primaryValue="—"
              emptyText={error ?? 'Bitte einen gültigen Volumenstrom eingeben.'}
            />
          )}

          {result && (
            <GaugeBar
              label="Fließgeschwindigkeit v"
              unit="m/s"
              value={result.velocityMs}
              min={0}
              max={gaugeMax}
              zones={[
                { to: MIN_VELOCITY_MS, tone: 'warn' },
                { to: safeMaxOk, tone: 'ok' },
                { to: maxWarn, tone: 'warn' },
                { to: gaugeMax, tone: 'critical' },
              ]}
              labels={[0, MIN_VELOCITY_MS, safeMaxOk, maxWarn]}
              formatValue={(v) => v.toFixed(2).replace('.', ',')}
            />
          )}
        </div>

        <div className="mt-6 md:mt-0 md:col-span-7 space-y-5">
          <section className="space-y-2">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">Rohrtyp</label>
            <div className="tab-strip">
              {PIPE_MATERIALS.map((m) => {
                const active = m === material;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => chooseMaterial(m)}
                    aria-pressed={active}
                    className={`liquid-surface-inner touch-spring flex min-h-[52px] shrink-0 flex-col items-center justify-center rounded-[var(--radius-control)] px-4 whitespace-nowrap transition-transform ${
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
              chips={PIPE_SERIES[material].map((d) => ({ value: d.label, label: d.label }))}
              current={dimension}
              onSelect={setDimension}
            />
          </section>

          <section className="space-y-2">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Einheit Volumenstrom
            </label>
            <SegmentedControl<PipeFlowUnit>
              ariaLabel="Einheit Volumenstrom"
              value={unit}
              onChange={(u) => {
                setUnit(u);
                const flow = parseDecimalInput(flowStr);
                if (flow !== null) {
                  const factor: Record<PipeFlowUnit, number> = { lph: 1, lpm: 60, m3h: 1000 };
                  setFlowStr(String(Number(((flow * factor[unit]) / factor[u]).toFixed(3))));
                }
              }}
              options={[
                { value: 'lph', label: 'l/h' },
                { value: 'lpm', label: 'l/min' },
                { value: 'm3h', label: 'm³/h' },
              ]}
            />
          </section>

          <div className="space-y-1">
            <NumberInput
              label="Volumenstrom V̇"
              unit={slider.label}
              value={flowStr}
              onChange={setFlowStr}
              error={fieldError}
              step={slider.step}
              min={slider.min}
            />
            <RangeSlider
              value={flowStr}
              onChange={setFlowStr}
              min={slider.min}
              max={slider.max}
              step={slider.step}
              unit={slider.label}
              ariaLabel={`Volumenstrom in ${slider.label}`}
              className="transition-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
