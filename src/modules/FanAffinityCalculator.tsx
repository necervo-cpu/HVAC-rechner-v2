import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import { calculateFanAffinity, type FanAffinityResult } from '../calc/fanAffinity';
import { LineChart } from '../components/charts';
import { formatDe, formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function FanAffinityCalculator() {
  const [n1Str, setN1Str] = useState('50');
  const [n2Str, setN2Str] = useState('25');
  const [flowStr, setFlowStr] = useState('1000');
  const [pressStr, setPressStr] = useState('200');
  const [powerStr, setPowerStr] = useState('400');

  const { result, error, errors } = useMemo<{
    result: FanAffinityResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const [n1, n2, flow, press, power] = [n1Str, n2Str, flowStr, pressStr, powerStr].map((v) =>
      parseDecimalInput(v)
    );
    if (n1 === null || n1 <= 0) errs.n1 = 'Gültigen Ausgangswert eingeben (> 0)';
    if (n2 === null || n2 <= 0) errs.n2 = 'Gültigen Zielwert eingeben (> 0)';
    if (flow === null || flow <= 0) errs.flow = 'Gültigen Volumenstrom eingeben (> 0)';
    if (press === null || press <= 0) errs.press = 'Gültigen Druck eingeben (> 0)';
    if (power === null || power <= 0) errs.power = 'Gültige Leistung eingeben (> 0)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateFanAffinity(n1!, n2!, flow!, press!, power!),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [n1Str, n2Str, flowStr, pressStr, powerStr]);

  const chart = useMemo(() => {
    const n1 = parseDecimalInput(n1Str);
    const n2 = parseDecimalInput(n2Str);
    const p1 = parseDecimalInput(powerStr);
    if (!result || n1 === null || n2 === null || p1 === null || n1 <= 0) return null;
    const maxN = Math.max(n1, n2) * 1.15;
    const curve = [];
    for (let i = 0; i <= 30; i++) {
      const n = (maxN * i) / 30;
      curve.push({ x: n, y: p1 * (n / n1) ** 3 });
    }
    return {
      curve,
      markers: [
        { x: n1, y: p1, label: `Alt ${formatDeSig(p1, 4)} W`, variant: 'neutral' as const },
        { x: n2, y: result.powerW, label: `Neu ${formatDeSig(result.powerW, 4)} W` },
      ],
    };
  }, [result, n1Str, n2Str, powerStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Faktor k = n₂ / n₁', value: formatDe(result.factor, 3) },
      { label: 'Volumenstrom V̇₂', value: formatDeSig(result.flowM3h, 5), unit: 'm³/h' },
      { label: 'Druck Δp₂', value: formatDeSig(result.pressurePa, 4), unit: 'Pa' },
      {
        label: 'Leistungsänderung',
        value: `${result.powerChangePercent > 0 ? '+' : ''}${formatDe(result.powerChangePercent, 1)}`,
        unit: '%',
      },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="toys"
        color="var(--cat-lueftung)"
        title="Ventilator-Affinitätsgesetze"
        subtitle="V̇ ~ n, Δp ~ n², P ~ n³. Drehzahl oder Frequenz im selben Einheitensystem."
      />

      {result ? (
        <ResultCard
          primaryLabel="Neue Leistung P₂"
          primaryValue={formatDeSig(result.powerW, 4)}
          primaryUnit="W"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Neue Leistung P₂"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {chart && (
        <LineChart
          ariaLabel="Leistungskurve P ~ n³ mit altem und neuem Betriebspunkt"
          series={[{ points: chart.curve }]}
          markers={chart.markers}
          yFromZero
          xUnit="n in Hz bzw. 1/min"
          yUnit="P in W"
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Ausgangswert n₁"
          unit="Hz / 1/min"
          value={n1Str}
          onChange={setN1Str}
          error={errors.n1}
        />
        <NumberInput
          label="Zielwert n₂"
          unit="Hz / 1/min"
          value={n2Str}
          onChange={setN2Str}
          error={errors.n2}
        />
      </div>
      <NumberInput
        label="Volumenstrom V̇₁"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Druck Δp₁"
          unit="Pa"
          value={pressStr}
          onChange={setPressStr}
          error={errors.press}
        />
        <NumberInput
          label="Leistung P₁"
          unit="W"
          value={powerStr}
          onChange={setPowerStr}
          error={errors.power}
        />
      </div>
    </div>
  );
}
