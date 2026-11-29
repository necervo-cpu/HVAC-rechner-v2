import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ChartPoint,
  type ResultSecondaryItem,
} from '../components';
import { airDensityKgM3, calculateAirDensity } from '../calc/airDensity';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const TEMP_CHIPS = [-10, 0, 20, 40].map((v) => ({ value: v, label: `${v} °C` }));
const CHART_X = Array.from({ length: 33 }, (_, i) => -20 + i * 2.5);

export function AirDensityCalculator() {
  const [tempStr, setTempStr] = useState('20');
  const [heightStr, setHeightStr] = useState('0');

  const { result, error, errors, height } = useMemo(() => {
    const f = {
      t: parseField(tempStr, { gt: -100, le: 200 }, 'Temperatur zwischen −100 und 200 °C eingeben'),
      h: parseField(heightStr, { ge: 0, le: 5000 }, 'Höhe zwischen 0 und 5000 m eingeben'),
    };
    const out = runCalc(f, () => calculateAirDensity(f.t.value!, f.h.value!));
    return { ...out, height: f.h.value };
  }, [tempStr, heightStr]);

  const chart = useMemo<ChartPoint[] | null>(
    () => (height === null ? null : CHART_X.map((t) => ({ x: t, y: airDensityKgM3(t, height) }))),
    [height]
  );
  const temp = parseDecimalInput(tempStr);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Luftdruck', value: formatDe(result.pressurePa / 100, 1), unit: 'hPa' },
            {
              label: 'Korrekturfaktor gegen Normluft (1,20 kg/m³)',
              value: formatDe(result.factorVsNorm, 3),
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="air"
        color="var(--cat-lueftung)"
        title="Luftdichte-Korrektur"
        subtitle="Reale Luftdichte aus Temperatur und Höhe über Meer."
      />

      {result ? (
        <ResultCard
          primaryLabel="Luftdichte ρ"
          primaryValue={formatDe(result.densityKgM3, 3)}
          primaryUnit="kg/m³"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Luftdichte ρ"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {chart && (
        <LineChart
          ariaLabel="Luftdichte über der Temperatur mit aktuellem Arbeitspunkt"
          series={[{ points: chart }]}
          markers={
            result && temp !== null && temp >= -20 && temp <= 60
              ? [{ x: temp, y: result.densityKgM3, label: `${formatDe(result.densityKgM3, 3)}` }]
              : []
          }
          xUnit="T in °C"
          yUnit="ρ in kg/m³"
        />
      )}

      <div className="space-y-2">
        <NumberInput
          label="Lufttemperatur T"
          unit="°C"
          value={tempStr}
          onChange={setTempStr}
          allowNegative
          error={errors.t}
        />
        <QuickChips
          title="Typische Temperatur"
          chips={TEMP_CHIPS}
          current={temp}
          onSelect={(v) => setTempStr(String(v))}
        />
      </div>

      <NumberInput
        label="Höhe über Meer h"
        unit="m"
        value={heightStr}
        onChange={setHeightStr}
        error={errors.h}
      />
    </div>
  );
}
