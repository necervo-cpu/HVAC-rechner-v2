import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  LAYING_DISTANCES,
  PIPE_PER_M2,
  calculateUfhPipeLength,
  type LayingDistanceCm,
} from '../calc/ufhPipeLength';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const DISTANCE_OPTIONS = LAYING_DISTANCES.map((d) => ({ value: String(d), label: `${d} cm` }));
const MAX_CHIPS = [80, 100, 120].map((v) => ({ value: v, label: `${v} m` }));

export function UfhPipeLengthCalculator() {
  const {
    presets: { ufhPipeLength: p },
  } = useCalcPresets();
  const [areaStr, setAreaStr] = useState('20');
  const [distance, setDistance] = useState('15');
  const [connStr, setConnStr] = useState('10');
  const [maxStr, setMaxStr] = useState(() => presetToInputText(p.defaultMaxCircuitM));

  const { result, error, errors, max } = useMemo(() => {
    const f = {
      area: parseField(areaStr, { gt: 0 }, 'Gültige Fläche eingeben (> 0 m²)'),
      conn: parseField(connStr, { ge: 0 }, 'Anbindeleitung eingeben (≥ 0 m)'),
      max: parseField(maxStr, { gt: 0 }, 'Gültige maximale Kreislänge eingeben (> 0 m)'),
    };
    const out = runCalc(f, () =>
      calculateUfhPipeLength(
        f.area.value!,
        Number(distance) as LayingDistanceCm,
        f.conn.value!,
        f.max.value!
      )
    );
    return { ...out, max: f.max.value };
  }, [areaStr, distance, connStr, maxStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Rohr in der Fläche', value: formatDe(result.areaPipeM, 1), unit: 'm' },
            { label: 'Anbindung gesamt', value: formatDe(result.totalConnectionM, 1), unit: 'm' },
            { label: 'Anzahl Heizkreise', value: String(result.circuits) },
            {
              label: 'Durchschnittliche Kreislänge',
              value: formatDe(result.avgCircuitM, 1),
              unit: 'm',
            },
          ]
        : [],
    [result]
  );

  const gaugeMax = max === null ? 120 : Math.max(120, Math.ceil((max + 20) / 10) * 10);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="grid_4x4"
        color="var(--cat-hydraulik)"
        title="FBH-Rohrlänge & Heizkreise"
        subtitle="Gesamtrohrlänge und Zahl der Heizkreise aus Fläche und Verlegeabstand."
      />

      {result ? (
        <ResultCard
          primaryLabel="Gesamtrohrlänge"
          primaryValue={formatDe(result.totalPipeM, 0)}
          primaryUnit="m"
          status={{ label: `${result.circuits} Heizkreise`, tone: 'info' }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtrohrlänge"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && max !== null && (
        <GaugeBar
          label="Durchschnittliche Kreislänge"
          value={result.avgCircuitM}
          min={0}
          max={gaugeMax}
          unit="m"
          zones={[
            { to: max, tone: 'ok' },
            { to: gaugeMax, tone: 'critical' },
          ]}
          labels={[0, max, gaugeMax]}
          formatValue={(v) => formatDeTrim(v, 0)}
        />
      )}

      <NumberInput
        label="Heizfläche A"
        unit="m²"
        value={areaStr}
        onChange={setAreaStr}
        error={errors.area}
      />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Verlegeabstand
        </span>
        <SegmentedControl
          ariaLabel="Verlegeabstand"
          options={DISTANCE_OPTIONS}
          value={distance}
          onChange={setDistance}
        />
        <p className="text-[12px] text-[var(--text-tertiary)]">
          {formatDeTrim(PIPE_PER_M2[Number(distance) as LayingDistanceCm], 1)} m Rohr je m²
        </p>
      </div>

      <NumberInput
        label="Anbindeleitung je Kreis (hin und zurück)"
        unit="m"
        value={connStr}
        onChange={setConnStr}
        error={errors.conn}
      />

      <div className="space-y-2">
        <NumberInput
          label="Max. Kreislänge"
          unit="m"
          value={maxStr}
          onChange={setMaxStr}
          error={errors.max}
        />
        <QuickChips
          title="Typische Kreislänge"
          chips={MAX_CHIPS}
          current={parseDecimalInput(maxStr)}
          onSelect={(v) => setMaxStr(String(v))}
        />
      </div>
    </div>
  );
}
