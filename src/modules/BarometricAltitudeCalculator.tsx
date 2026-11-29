import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  type ChartPoint,
  type ResultSecondaryItem,
} from '../components';
import { calculateBarometricAltitude, pressureAtAltitudeHpa } from '../calc/barometricAltitude';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const HEIGHT_CHIPS = [0, 500, 1000, 2000].map((v) => ({ value: v, label: `${v} m` }));
const CHART: ChartPoint[] = Array.from({ length: 31 }, (_, i) => ({
  x: i * 100,
  y: pressureAtAltitudeHpa(i * 100),
}));

export function BarometricAltitudeCalculator() {
  const [heightStr, setHeightStr] = useState('500');

  const { result, error, errors } = useMemo(() => {
    const f = {
      h: parseField(heightStr, { ge: 0, le: 3000 }, 'Höhe zwischen 0 und 3000 m eingeben'),
    };
    return runCalc(f, () => calculateBarometricAltitude(f.h.value!));
  }, [heightStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Luftdruck', value: formatDe(result.pressureBar, 3), unit: 'bar' },
            {
              label: 'Siedepunkt von Wasser',
              value: formatDe(result.boilingPointC, 1),
              unit: '°C',
            },
            {
              label: 'Anteil am Meeresspiegeldruck',
              value: formatDe(result.percentOfSeaLevel, 1),
              unit: '%',
            },
          ]
        : [],
    [result]
  );
  const h = parseDecimalInput(heightStr);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="terrain"
        color="var(--cat-msr)"
        title="Barometrische Höhenkorrektur"
        subtitle="Norm-Luftdruck und Siedepunkt von Wasser nach Höhe über Meer."
      />

      {result ? (
        <ResultCard
          primaryLabel="Norm-Luftdruck"
          primaryValue={formatDe(result.pressureHpa, 1)}
          primaryUnit="hPa"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Norm-Luftdruck"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Höhe eingeben.'}
        />
      )}

      <LineChart
        ariaLabel="Luftdruck über der Höhe mit aktuellem Arbeitspunkt"
        series={[{ points: CHART }]}
        markers={
          result && h !== null
            ? [{ x: h, y: result.pressureHpa, label: `${formatDe(result.pressureHpa, 0)} hPa` }]
            : []
        }
        xUnit="Höhe in m"
        yUnit="p in hPa"
      />

      <div className="space-y-2">
        <NumberInput
          label="Höhe über Meer h"
          unit="m"
          value={heightStr}
          onChange={setHeightStr}
          error={errors.h}
        />
        <RangeSlider
          value={heightStr}
          onChange={setHeightStr}
          min={0}
          max={3000}
          step={50}
          unit="m"
          minLabel="0 m"
          maxLabel="3000 m"
          ariaLabel="Höhe in Metern"
          className="transition-none"
        />
        <QuickChips
          title="Typische Höhe"
          chips={HEIGHT_CHIPS}
          current={h}
          onSelect={(v) => setHeightStr(String(v))}
        />
      </div>
    </div>
  );
}
