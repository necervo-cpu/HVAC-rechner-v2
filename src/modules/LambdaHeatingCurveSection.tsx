import { useMemo, useState } from 'react';
import {
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { LineChart, type ChartMarker } from '../components/charts';
import {
  LAMBDA_PRESETS,
  LAMBDA_SUPPORT_POINTS_C,
  calculateLambdaFlowTemp,
  evaluateLambdaHeatingCurve,
  type LambdaHeatingCurveResult,
  type LambdaPreset,
} from '../calc/heatingCurve';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { presetToInputText } from '../lib/calcPresets';

export interface LambdaCurveState {
  outdoorStr: string;
  warmStr: string;
  midStr: string;
  coldStr: string;
  offsetStr: string;
  heatingLimitStr: string;
}

export const INITIAL_LAMBDA_STATE: LambdaCurveState = {
  outdoorStr: '0',
  warmStr: '25',
  midStr: '30',
  coldStr: '35',
  offsetStr: '0',
  heatingLimitStr: '16',
};

const PRESET_CHIPS = LAMBDA_PRESETS.map((preset) => ({
  value: preset.id,
  label: preset.label,
}));

export function LambdaHeatingCurveSection({
  state,
  onChange,
}: {
  state: LambdaCurveState;
  onChange: (next: LambdaCurveState) => void;
}) {
  const [tipOpen, setTipOpen] = useState(false);

  const update = (patch: Partial<LambdaCurveState>) => onChange({ ...state, ...patch });

  const { evaluation, supportValues, error, errors } = useMemo<{
    evaluation: LambdaHeatingCurveResult | null;
    supportValues: Array<{ outdoorTempC: number; flowTempC: number }>;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const outdoor = parseDecimalInput(state.outdoorStr);
    const warm = parseDecimalInput(state.warmStr);
    const mid = parseDecimalInput(state.midStr);
    const cold = parseDecimalInput(state.coldStr);
    const offset = parseDecimalInput(state.offsetStr);
    const limit = parseDecimalInput(state.heatingLimitStr);

    if (outdoor === null) errs.outdoor = 'Außentemperatur eingeben';
    if (warm === null || warm < 15 || warm > 45)
      errs.warm = 'Warmpunkt (+22 °C) zwischen 15 und 45 °C eingeben';
    if (mid === null || mid < 20 || mid > 60)
      errs.mid = 'Mittelpunkt (0 °C) zwischen 20 und 60 °C eingeben';
    if (cold === null || cold < 25 || cold > 75)
      errs.cold = 'Kaltpunkt (−22 °C) zwischen 25 und 75 °C eingeben';
    if (offset === null || offset < -10 || offset > 10)
      errs.offset = 'Vorlauf-Offset zwischen −10 und +10 K eingeben';
    if (limit === null || limit < 10 || limit > 22)
      errs.limit = 'Heizgrenze zwischen 10 und 22 °C eingeben';

    if (Object.keys(errs).length > 0) {
      return { evaluation: null, supportValues: [], error: null, errors: errs };
    }

    try {
      const evalResult = evaluateLambdaHeatingCurve({
        outdoorTempC: outdoor!,
        warmPointC: warm!,
        midPointC: mid!,
        coldPointC: cold!,
        offsetK: offset!,
        heatingLimitC: limit!,
      });
      const supports = LAMBDA_SUPPORT_POINTS_C.map((t) => ({
        outdoorTempC: t,
        flowTempC: calculateLambdaFlowTemp({
          outdoorTempC: t,
          warmPointC: warm!,
          midPointC: mid!,
          coldPointC: cold!,
          offsetK: offset!,
        }),
      }));
      return { evaluation: evalResult, supportValues: supports, error: null, errors: {} };
    } catch (e) {
      return {
        evaluation: null,
        supportValues: [],
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [state]);

  const chartData = useMemo(() => {
    const warm = parseDecimalInput(state.warmStr);
    const mid = parseDecimalInput(state.midStr);
    const cold = parseDecimalInput(state.coldStr);
    const offset = parseDecimalInput(state.offsetStr);
    const outdoor = parseDecimalInput(state.outdoorStr);
    const limit = parseDecimalInput(state.heatingLimitStr);
    if (
      warm === null || warm < 15 || warm > 45 ||
      mid === null || mid < 20 || mid > 60 ||
      cold === null || cold < 25 || cold > 75 ||
      offset === null || offset < -10 || offset > 10
    ) {
      return null;
    }

    try {
      const activeCurve = LAMBDA_SUPPORT_POINTS_C.map((t) => ({
        x: t,
        y: calculateLambdaFlowTemp({
          outdoorTempC: t,
          warmPointC: warm,
          midPointC: mid,
          coldPointC: cold,
          offsetK: offset,
        }),
      }));

      const series = [{ points: activeCurve }];
      if (offset !== 0) {
        const baseCurve = LAMBDA_SUPPORT_POINTS_C.map((t) => ({
          x: t,
          y: calculateLambdaFlowTemp({
            outdoorTempC: t,
            warmPointC: warm,
            midPointC: mid,
            coldPointC: cold,
            offsetK: 0,
          }),
        }));
        series.push({ points: baseCurve, dashed: true } as (typeof series)[number]);
      }

      const markers: ChartMarker[] = activeCurve.map((pt) => ({
        x: pt.x,
        y: pt.y,
        label: `${formatDe(pt.y, 1)} °C`,
        variant: 'neutral',
      }));

      if (outdoor !== null && evaluation) {
        const clampedX = Math.max(-22, Math.min(22, outdoor));
        const activeAtX = calculateLambdaFlowTemp({
          outdoorTempC: clampedX,
          warmPointC: warm,
          midPointC: mid,
          coldPointC: cold,
          offsetK: offset,
        });
        markers.push({
          x: clampedX,
          y: activeAtX,
          label: `${formatDe(evaluation.flowTempC, 1)} °C`,
          variant: 'accent',
        });
      }

      const vLines =
        limit !== null && limit >= 10 && limit <= 22
          ? [{ x: limit, label: `Heizgrenze ${formatDe(limit, 0)} °C` }]
          : [];

      return { series, markers, vLines };
    } catch {
      return null;
    }
  }, [state, evaluation]);

  const activePreset = useMemo<LambdaPreset['id'] | null>(() => {
    const warm = parseDecimalInput(state.warmStr);
    const mid = parseDecimalInput(state.midStr);
    const cold = parseDecimalInput(state.coldStr);
    const offset = parseDecimalInput(state.offsetStr);
    const match = LAMBDA_PRESETS.find(
      (p) =>
        p.warmPointC === warm &&
        p.midPointC === mid &&
        p.coldPointC === cold &&
        p.offsetK === offset
    );
    return match ? match.id : null;
  }, [state.warmStr, state.midStr, state.coldStr, state.offsetStr]);

  const applyPreset = (id: LambdaPreset['id']) => {
    const preset = LAMBDA_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    update({
      warmStr: presetToInputText(preset.warmPointC),
      midStr: presetToInputText(preset.midPointC),
      coldStr: presetToInputText(preset.coldPointC),
      offsetStr: presetToInputText(preset.offsetK),
    });
  };

  const items: ResultSecondaryItem[] = supportValues.map((pt) => ({
    label: `Stützpunkt ${pt.outdoorTempC > 0 ? '+' : ''}${pt.outdoorTempC} °C`,
    value: formatDe(pt.flowTempC, 1),
    unit: '°C',
  }));

  const status = evaluation
    ? !evaluation.isMonotonic
      ? {
          label: 'Plausibilität prüfen: Kurve fällt nicht monoton (Warm ≤ Mittel ≤ Kalt)',
          tone: 'warn' as const,
        }
      : evaluation.isSummerMode
        ? { label: 'Sommerbetrieb (aus) – über Heizgrenze', tone: 'info' as const }
        : undefined
    : undefined;

  return (
    <div className="space-y-6">
      {evaluation ? (
        <ResultCard
          moduleName="Heizkurve Lambda (3-Punkt)"
          title="Stützpunkte (inkl. Offset)"
          primaryLabel="Vorlauf-Solltemperatur"
          primaryValue={evaluation.isSummerMode ? 'Aus' : formatDe(evaluation.flowTempC, 1)}
          primaryUnit={evaluation.isSummerMode ? undefined : '°C'}
          status={status}
          items={items}
        />
      ) : (
        <ResultCard
          moduleName="Heizkurve Lambda (3-Punkt)"
          primaryLabel="Vorlauf-Solltemperatur"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {evaluation && !evaluation.isMonotonic && evaluation.isSummerMode && (
        <div
          role="status"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-inner-bg)] px-3.5 py-2.5 text-[13px] text-[var(--text-secondary)]"
        >
          Sommerbetrieb (aus): Außentemperatur liegt über der eingestellten Heizgrenze.
        </div>
      )}

      {chartData && (
        <LineChart
          ariaLabel="Lambda 3-Punkt-Heizkurve: Vorlauftemperatur über Außentemperatur"
          series={chartData.series}
          markers={chartData.markers}
          vLines={chartData.vLines}
          xDomain={[-22, 22]}
          reverseX
          xUnit="T A in °C"
          yUnit="T VL in °C"
        />
      )}

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--card-shadow)]">
        <button
          type="button"
          onClick={() => setTipOpen((v) => !v)}
          aria-expanded={tipOpen}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <span className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
            <span className="material-symbols-rounded text-[18px] text-[var(--accent)]" aria-hidden="true">
              lightbulb
            </span>
            Warum 3-Punkt statt Steilheit? (Praxis-Tipp)
          </span>
          <span
            className={`material-symbols-rounded text-[20px] text-[var(--text-secondary)] transition-transform ${
              tipOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            expand_more
          </span>
        </button>

        {tipOpen && (
          <div className="mt-3 space-y-2.5 border-t border-[var(--border-separator)] pt-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            <p>
              <strong className="text-[var(--text-primary)]">Direkt statt abstrakt:</strong> Statt Faktoren wie „Steilheit 0,4“ stellst du direkt echte Vorlauftemperaturen an drei festen Außentemperaturen (+22 °C, 0 °C, −22 °C) ein.
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Getrennte Bereiche:</strong> Übergangszeit (+22 °C bis 0 °C) und strenger Frost (0 °C bis −22 °C) lassen sich unabhängig voneinander nachregeln – eine Korrektur bei Frost verstellt nicht automatisch die Übergangszeit.
            </p>
            <div className="space-y-1 rounded-xl bg-[var(--surface-inner-bg)] px-3 py-2.5">
              <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                Kundendienst-Faustregel
              </div>
              <ul className="space-y-1">
                <li>• <em>Übergangszeit zu kühl?</em> → Warmpunkt (+22 °C) oder Mittelpunkt (0 °C) leicht erhöhen.</li>
                <li>• <em>Bei Frost zu kühl?</em> → Kaltpunkt (−22 °C) anheben.</li>
                <li>• <em>Immer zu warm/kalt?</em> → Vorlauf-Offset parallel verschieben.</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <QuickChips
        title="Praxis-Presets"
        chips={PRESET_CHIPS}
        current={activePreset}
        onSelect={applyPreset}
      />

      <div className="space-y-1">
        <NumberInput
          label="Außentemperatur T A"
          unit="°C"
          value={state.outdoorStr}
          onChange={(v) => update({ outdoorStr: v })}
          allowNegative
          step={0.5}
          error={errors.outdoor}
        />
        <RangeSlider
          value={state.outdoorStr}
          onChange={(v) => update({ outdoorStr: v })}
          min={-22}
          max={22}
          step={0.5}
          unit="°C"
          minLabel="−22 °C"
          maxLabel="+22 °C"
          ariaLabel="Außentemperatur in Grad Celsius"
          className="transition-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberInput
          label="Warmpunkt (+22 °C AT)"
          unit="°C"
          value={state.warmStr}
          onChange={(v) => update({ warmStr: v })}
          step={0.5}
          min={15}
          max={45}
          error={errors.warm}
        />
        <NumberInput
          label="Mittelpunkt (0 °C AT)"
          unit="°C"
          value={state.midStr}
          onChange={(v) => update({ midStr: v })}
          step={0.5}
          min={20}
          max={60}
          error={errors.mid}
        />
        <NumberInput
          label="Kaltpunkt (−22 °C AT)"
          unit="°C"
          value={state.coldStr}
          onChange={(v) => update({ coldStr: v })}
          step={0.5}
          min={25}
          max={75}
          error={errors.cold}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <NumberInput
            label="Vorlauf-Offset (Parallelverschiebung)"
            unit="K"
            value={state.offsetStr}
            onChange={(v) => update({ offsetStr: v })}
            allowNegative
            step={0.5}
            min={-10}
            max={10}
            error={errors.offset}
          />
          <RangeSlider
            value={state.offsetStr}
            onChange={(v) => update({ offsetStr: v })}
            min={-10}
            max={10}
            step={0.5}
            unit="K"
            minLabel="−10 K"
            maxLabel="+10 K"
            ariaLabel="Vorlauf-Offset in Kelvin"
            className="transition-none"
          />
        </div>
        <NumberInput
          label="Heizgrenze (Sommerabschaltung)"
          unit="°C"
          value={state.heatingLimitStr}
          onChange={(v) => update({ heatingLimitStr: v })}
          step={0.5}
          min={10}
          max={22}
          error={errors.limit}
        />
      </div>
    </div>
  );
}
