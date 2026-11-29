import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  ATMOSPHERIC_BAR,
  PT_MAX_C,
  PT_MIN_C,
  PT_REFRIGERANTS,
  gaugeRangeBar,
  isGlide,
  ptFromGauge,
  ptFromTemperature,
  type PtMode,
  type PtRefrigerantId,
  type PtResult,
  type PtSide,
} from '../calc/ptChart';
import { formatDe } from '../lib/format';
import { LineChart } from '../components/charts';
import { parseDecimalInput } from '../lib/numberFormat';

const CHIPS = PT_REFRIGERANTS.map((r) => ({ value: r.id, label: r.id }));

export function PtChartCalculator() {
  const [refrigerant, setRefrigerant] = useState<PtRefrigerantId>('R32');
  const [mode, setMode] = useState<PtMode>('tempToPressure');
  const [side, setSide] = useState<PtSide>('dew');
  const [tempStr, setTempStr] = useState('0');
  const [pressStr, setPressStr] = useState('7');

  const glide = isGlide(refrigerant);
  const effectiveSide: PtSide = glide ? side : 'dew';
  const [gMin, gMax] = gaugeRangeBar(refrigerant, effectiveSide);

  const { result, other, error, fieldError } = useMemo<{
    result: PtResult | null;
    other: PtResult | null;
    error: string | null;
    fieldError: string | undefined;
  }>(() => {
    const raw = parseDecimalInput(mode === 'tempToPressure' ? tempStr : pressStr);
    if (raw === null)
      return { result: null, other: null, error: null, fieldError: 'Gültigen Wert eingeben' };
    try {
      const run = (s: PtSide) =>
        mode === 'tempToPressure'
          ? ptFromTemperature(refrigerant, raw, s)
          : ptFromGauge(refrigerant, raw, s);
      const main = run(effectiveSide);
      let otherResult: PtResult | null = null;
      if (glide) {
        try {
          otherResult = run(effectiveSide === 'dew' ? 'bubble' : 'dew');
        } catch {
          otherResult = null;
        }
      }
      return {
        result: main,
        other: otherResult,
        error: null,
        fieldError: undefined,
      };
    } catch (e) {
      return {
        result: null,
        other: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldError: undefined,
      };
    }
  }, [refrigerant, mode, effectiveSide, glide, tempStr, pressStr]);

  const chart = useMemo(() => {
    const curve = (s: PtSide) => {
      const pts = [];
      for (let t = PT_MIN_C; t <= PT_MAX_C; t += 2.5)
        pts.push({ x: t, y: ptFromTemperature(refrigerant, t, s).gaugeBar });
      return pts;
    };
    const series = [{ points: curve(effectiveSide) }];
    if (glide) series.push({ points: curve(effectiveSide === 'dew' ? 'bubble' : 'dew') });
    return series;
  }, [refrigerant, effectiveSide, glide]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [];
    if (mode === 'tempToPressure') {
      list.push({ label: 'Absolutdruck', value: formatDe(result.absBar, 2), unit: 'bar' });
      if (other) {
        list.push({
          label: effectiveSide === 'dew' ? 'Siedepunkt: Überdruck' : 'Taupunkt: Überdruck',
          value: formatDe(other.gaugeBar, 2),
          unit: 'bar (ü)',
        });
      }
    } else {
      list.push({ label: 'Absolutdruck', value: formatDe(result.absBar, 2), unit: 'bar' });
      if (other) {
        list.push({
          label: effectiveSide === 'dew' ? 'Siedepunkt-Temperatur' : 'Taupunkt-Temperatur',
          value: formatDe(other.tempC, 1),
          unit: '°C',
        });
      }
    }
    return list;
  }, [result, other, mode, effectiveSide]);

  const sideLabel = effectiveSide === 'dew' ? 'Taupunkt' : 'Siedepunkt';
  const primaryLabel =
    mode === 'tempToPressure' ? `Überdruck bei ${sideLabel}` : `Temperatur (${sideLabel})`;

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="speed"
        color="var(--cat-klima)"
        title="Druck-Temperatur-Rechner P/T"
        subtitle={`Sättigung von ${PT_MIN_C} bis +${PT_MAX_C} °C, Überdruck bezogen auf ${String(ATMOSPHERIC_BAR).replace('.', ',')} bar.`}
      />

      {result ? (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue={
            mode === 'tempToPressure' ? formatDe(result.gaugeBar, 2) : formatDe(result.tempC, 1)
          }
          primaryUnit={mode === 'tempToPressure' ? 'bar (ü)' : '°C'}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue="—"
          emptyText={error ?? 'Bitte einen gültigen Wert eingeben.'}
        />
      )}

      <LineChart
        ariaLabel={`Dampfdruckkurve ${refrigerant}`}
        series={chart}
        markers={
          result
            ? [
                {
                  x: result.tempC,
                  y: result.gaugeBar,
                  label: `${formatDe(result.tempC, 1)} °C · ${formatDe(result.gaugeBar, 2)} bar`,
                },
              ]
            : []
        }
        xUnit="°C"
        yUnit="bar (ü)"
      />

      {glide && (
        <aside
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-yellow)]"
            aria-hidden="true"
          >
            info
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            {refrigerant} hat Temperaturgleit. Verdampferseite und Überhitzung: Taupunkt.
            Verflüssigerseite und Unterkühlung: Siedepunkt. Die Mitteltemperatur liegt dazwischen.
          </p>
        </aside>
      )}

      <QuickChips
        title="Kältemittel"
        chips={CHIPS}
        current={refrigerant}
        onSelect={setRefrigerant}
      />

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<PtMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'tempToPressure', label: '°C → bar (ü)' },
            { value: 'pressureToTemp', label: 'bar (ü) → °C' },
          ]}
        />
        {glide && (
          <SegmentedControl<PtSide>
            ariaLabel="Bezugspunkt bei Gleit"
            value={side}
            onChange={setSide}
            options={[
              { value: 'dew', label: 'Taupunkt' },
              { value: 'bubble', label: 'Siedepunkt' },
            ]}
          />
        )}
      </section>

      <div className="space-y-1">
        {mode === 'tempToPressure' ? (
          <>
            <NumberInput
              label="Temperatur"
              unit="°C"
              value={tempStr}
              onChange={setTempStr}
              allowNegative
              error={fieldError}
              step={0.5}
            />
            <RangeSlider
              value={tempStr}
              onChange={setTempStr}
              min={PT_MIN_C}
              max={PT_MAX_C}
              step={1}
              unit="°C"
              ariaLabel="Temperatur in Grad Celsius"
              className="transition-none"
            />
          </>
        ) : (
          <>
            <NumberInput
              label="Überdruck"
              unit="bar (ü)"
              value={pressStr}
              onChange={setPressStr}
              allowNegative
              error={fieldError}
              step={0.1}
            />
            <RangeSlider
              value={pressStr}
              onChange={setPressStr}
              min={gMin}
              max={gMax}
              step={0.1}
              unit="bar (ü)"
              ariaLabel="Überdruck in bar"
              className="transition-none"
            />
          </>
        )}
      </div>
    </div>
  );
}
