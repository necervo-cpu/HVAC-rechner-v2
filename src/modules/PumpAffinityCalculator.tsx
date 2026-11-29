import { useMemo, useState } from 'react';
import { LineChart, ModuleHeader, NumberInput, ResultCard, SegmentedControl } from '../components';
import { calculateAffinity, powerCurve, type AffinityMode } from '../calc/pumpAffinity';
import { formatDe, formatDeTrim } from '../lib/format';
import { req, safeCalc } from '../lib/safeCalc';

export function PumpAffinityCalculator() {
  const [mode, setMode] = useState<AffinityMode>('speed');
  const [fromStr, setFromStr] = useState('50');
  const [toStr, setToStr] = useState('40');
  const [qStr, setQStr] = useState('2');
  const [hStr, setHStr] = useState('5');
  const [pStr, setPStr] = useState('100');

  const { result, error } = useMemo(
    () =>
      safeCalc(() =>
        calculateAffinity({
          mode,
          from: req(fromStr),
          to: req(toStr),
          flowM3h: req(qStr),
          headM: req(hStr),
          powerW: req(pStr),
        })
      ),
    [mode, fromStr, toStr, qStr, hStr, pStr]
  );

  const p1 = safeCalc(() => req(pStr)).result;
  const factor = result?.factor;
  const curve = useMemo(
    () => (p1 !== null && p1 > 0 ? powerCurve(p1, factor) : null),
    [p1, factor]
  );

  const unit = mode === 'speed' ? 'Hz' : 'mm';
  const sign = result && result.powerChangePercent > 0 ? '+' : '';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="speed"
        color="var(--cat-pumpen)"
        title="Pumpen-Affinitätsgesetze"
        subtitle="Q₂ = Q₁ · k, H₂ = H₁ · k², P₂ = P₁ · k³."
      />

      {result ? (
        <ResultCard
          primaryLabel="Leistung P₂"
          primaryValue={formatDe(result.powerW, 1)}
          primaryUnit="W"
          items={[
            { label: 'Förderstrom Q₂', value: formatDe(result.flowM3h, 2), unit: 'm³/h' },
            { label: 'Förderhöhe H₂', value: formatDe(result.headM, 2), unit: 'm' },
            {
              label: 'Leistungsänderung',
              value: `${sign}${formatDeTrim(result.powerChangePercent, 1)}`,
              unit: '%',
            },
            { label: 'Faktor k', value: formatDe(result.factor, 3) },
          ]}
        />
      ) : (
        <ResultCard primaryLabel="Leistung P₂" primaryValue="—" emptyText={error ?? ''} />
      )}

      {curve && (
        <LineChart
          ariaLabel="Leistung über Drehzahl- bzw. Durchmesserfaktor"
          series={[{ points: curve }]}
          markers={[
            { x: 1, y: p1 ?? 0, label: 'Ausgang', variant: 'neutral' },
            ...(result ? [{ x: result.factor, y: result.powerW, label: 'Ziel' }] : []),
          ]}
          xUnit="Faktor k"
          yUnit="P in W"
          yFromZero
        />
      )}

      <SegmentedControl<AffinityMode>
        ariaLabel="Änderung durch"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setFromStr(m === 'speed' ? '50' : '150');
          setToStr(m === 'speed' ? '40' : '135');
        }}
        options={[
          { value: 'speed', label: 'Drehzahl / Frequenz' },
          { value: 'diameter', label: 'Laufraddurchmesser' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Ausgang" unit={unit} value={fromStr} onChange={setFromStr} />
        <NumberInput label="Ziel" unit={unit} value={toStr} onChange={setToStr} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Förderstrom Q₁" unit="m³/h" value={qStr} onChange={setQStr} />
        <NumberInput label="Förderhöhe H₁" unit="m" value={hStr} onChange={setHStr} />
      </div>
      <NumberInput label="Leistung P₁" unit="W" value={pStr} onChange={setPStr} />
    </div>
  );
}
