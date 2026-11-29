import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ChartPoint,
  type ResultSecondaryItem,
} from '../components';
import {
  TOLERANCE_CLASSES,
  calculateSensorTolerance,
  toleranceKelvin,
  type RtdType,
  type ToleranceClass,
} from '../calc/sensorTolerance';
import { formatDe, formatDeSig } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TYPE_OPTIONS = [
  { value: 'PT100' as const, label: 'Pt100' },
  { value: 'PT1000' as const, label: 'Pt1000' },
];
const CLASS_OPTIONS = (Object.keys(TOLERANCE_CLASSES) as ToleranceClass[]).map((c) => ({
  value: c,
  label: `Klasse ${c}`,
}));
const CHART_X = Array.from({ length: 37 }, (_, i) => -30 + i * 5);

export function SensorToleranceCalculator() {
  const {
    presets: { sensorTolerance: p },
  } = useCalcPresets();
  const [type, setType] = useState<RtdType>(p.defaultType);
  const [cls, setCls] = useState<ToleranceClass>(p.defaultClass);
  const [tempStr, setTempStr] = useState('100');

  const { result, error, errors, temp } = useMemo(() => {
    const f = {
      temp: parseField(
        tempStr,
        { ge: -200, le: 850 },
        'Temperatur zwischen −200 und 850 °C eingeben'
      ),
    };
    const out = runCalc(f, () => calculateSensorTolerance(type, cls, f.temp.value!));
    return { ...out, temp: f.temp.value };
  }, [type, cls, tempStr]);

  const chart = useMemo<ChartPoint[]>(
    () => CHART_X.map((t) => ({ x: t, y: toleranceKelvin(cls, t) })),
    [cls]
  );

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Zulässige Abweichung',
              value: `±${formatDe(result.toleranceOhm, 3)}`,
              unit: 'Ω',
            },
            {
              label: 'Kennliniensteigung',
              value: formatDeSig(result.slopeOhmPerK, 4),
              unit: 'Ω/K',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="straighten"
        color="var(--cat-msr)"
        title="Pt100 / Pt1000 Toleranzklasse"
        subtitle="Zulässige Fühlerabweichung nach IEC 60751 in K und Ω."
      />

      {result ? (
        <ResultCard
          primaryLabel="Zulässige Abweichung"
          primaryValue={`±${formatDe(result.toleranceK, 2)}`}
          primaryUnit="K"
          status={
            !result.inClassRange ? { label: 'Außerhalb Normbereich', tone: 'warn' } : undefined
          }
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Zulässige Abweichung"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Temperatur eingeben.'}
        />
      )}

      {result?.rangeWarning && (
        <aside
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-yellow)]"
            aria-hidden="true"
          >
            warning
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">{result.rangeWarning}</p>
        </aside>
      )}

      <LineChart
        ariaLabel={`Toleranz Klasse ${cls} in Kelvin über der Temperatur`}
        series={[{ points: chart }]}
        markers={
          result && temp !== null && temp >= -30 && temp <= 150
            ? [{ x: temp, y: result.toleranceK, label: `±${formatDe(result.toleranceK, 2)} K` }]
            : []
        }
        xUnit="T in °C"
        yUnit="± K"
        yFromZero
      />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Fühlertyp
        </span>
        <SegmentedControl
          ariaLabel="Fühlertyp"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />
      </div>
      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Toleranzklasse
        </span>
        <SegmentedControl
          ariaLabel="Toleranzklasse"
          options={CLASS_OPTIONS}
          value={cls}
          onChange={setCls}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Temperatur t"
          unit="°C"
          value={tempStr}
          onChange={setTempStr}
          allowNegative
          error={errors.temp}
        />
        <RangeSlider
          value={tempStr}
          onChange={setTempStr}
          min={-30}
          max={150}
          step={1}
          unit="°C"
          minLabel="−30 °C"
          maxLabel="150 °C"
          ariaLabel="Temperatur in Grad Celsius"
          className="transition-none"
        />
      </div>
    </div>
  );
}
