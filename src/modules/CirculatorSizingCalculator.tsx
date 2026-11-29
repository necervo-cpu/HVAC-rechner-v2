import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  SelectField,
} from '../components';
import {
  calculateCirculator,
  systemCurve,
  type CirculatorSystem,
  type HeadMode,
} from '../calc/circulatorSizing';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { req, safeCalc } from '../lib/safeCalc';

const DT_CHIPS = [
  { value: 5, label: '5 K FBH' },
  { value: 7, label: '7 K WP' },
  { value: 10, label: '10 K HK' },
  { value: 15, label: '15 K Altbau' },
] as const;

export function CirculatorSizingCalculator() {
  const [powerStr, setPowerStr] = useState('10');
  const [dtStr, setDtStr] = useState('10');
  const [system, setSystem] = useState<CirculatorSystem>('radiator');
  const [headMode, setHeadMode] = useState<HeadMode>('length');
  const [lengthStr, setLengthStr] = useState('60');
  const [rStr, setRStr] = useState('100');
  const [zStr, setZStr] = useState('30');
  const [headStr, setHeadStr] = useState('2');

  const { result, error } = useMemo(
    () =>
      safeCalc(() =>
        calculateCirculator({
          powerKw: req(powerStr),
          deltaTK: req(dtStr),
          system,
          headMode,
          lengthM: headMode === 'length' ? req(lengthStr) : undefined,
          rPaPerM: headMode === 'length' ? req(rStr) : undefined,
          fittingsPercent: headMode === 'length' ? req(zStr) : undefined,
          headM: headMode === 'direct' ? req(headStr) : undefined,
        })
      ),
    [powerStr, dtStr, system, headMode, lengthStr, rStr, zStr, headStr]
  );

  const curve = useMemo(
    () => (result ? systemCurve(result.flowM3h, result.headM) : null),
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="tune"
        color="var(--cat-pumpen)"
        title="Umwälzpumpe auslegen"
        subtitle="V̇ = P · 860 / (ΔT · 1000), Förderhöhe aus Rohrnetz und Regelungsart."
      />

      {result ? (
        <ResultCard
          primaryLabel="Förderstrom V̇"
          primaryValue={formatDe(result.flowM3h, 2)}
          primaryUnit="m³/h"
          items={[
            { label: 'Förderstrom', value: formatDe(result.flowLh, 0), unit: 'l/h' },
            { label: 'Förderhöhe H', value: formatDe(result.headM, 2), unit: 'm' },
            { label: 'Regelungsart', value: result.controlLabel },
          ]}
        />
      ) : (
        <ResultCard primaryLabel="Förderstrom V̇" primaryValue="—" emptyText={error ?? ''} />
      )}
      {result && (
        <p className="px-1 text-[13px] text-[var(--text-secondary)]">{result.controlHint}</p>
      )}

      {curve && result && (
        <LineChart
          ariaLabel="Anlagenkennlinie: Förderhöhe über Förderstrom"
          series={[{ points: curve }]}
          markers={[
            {
              x: result.flowM3h,
              y: result.headM,
              label: `${formatDe(result.flowM3h, 2)} m³/h`,
            },
          ]}
          xUnit="V̇ in m³/h"
          yUnit="H in m"
          yFromZero
        />
      )}

      <NumberInput label="Heizleistung Q" unit="kW" value={powerStr} onChange={setPowerStr} />
      <NumberInput label="Spreizung ΔT" unit="K" value={dtStr} onChange={setDtStr} />
      <QuickChips
        title="Typische Spreizung"
        chips={DT_CHIPS}
        current={parseDecimalInput(dtStr)}
        onSelect={(v) => setDtStr(String(v))}
      />

      <SelectField<CirculatorSystem>
        label="Anlagentyp"
        value={system}
        onChange={setSystem}
        options={[
          { value: 'radiator', label: 'Heizkörper mit TV' },
          { value: 'ufh', label: 'Fußbodenheizung' },
          { value: 'heatpump', label: 'Wärmepumpe / Kesselkreis' },
        ]}
      />

      <SegmentedControl<HeadMode>
        ariaLabel="Förderhöhe bestimmen"
        value={headMode}
        onChange={setHeadMode}
        options={[
          { value: 'length', label: 'Aus Rohrnetz' },
          { value: 'direct', label: 'Direkt in m' },
        ]}
      />
      {headMode === 'length' ? (
        <div className="space-y-4">
          <NumberInput
            label="Längster Strang L (Vor- und Rücklauf)"
            unit="m"
            value={lengthStr}
            onChange={setLengthStr}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberInput label="Rohrreibung R" unit="Pa/m" value={rStr} onChange={setRStr} />
            <NumberInput label="Zuschlag Armaturen" unit="%" value={zStr} onChange={setZStr} />
          </div>
          <p className="text-[12px] text-[var(--text-tertiary)]">
            Hinweis: Apparate-, Wärmeerzeuger- und Thermostatventil-Druckverluste über den Zuschlag
            oder im Modus „Direkt in m“ berücksichtigen.
          </p>
        </div>
      ) : (
        <NumberInput label="Förderhöhe H" unit="m" value={headStr} onChange={setHeadStr} />
      )}
    </div>
  );
}
