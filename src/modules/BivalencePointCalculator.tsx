import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import {
  calculateBivalence,
  heatLoadAt,
  heatPumpPowerAt,
  type BivalenceInput,
  type BivalenceResult,
} from '../calc/bivalencePoint';
import { LineChart } from '../components/charts';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function BivalencePointCalculator() {
  const [loadStr, setLoadStr] = useState('10');
  const [natStr, setNatStr] = useState('-12');
  const [limitStr, setLimitStr] = useState('15');
  const [p2Str, setP2Str] = useState('8');
  const [p7Str, setP7Str] = useState('6');

  const { result, error, errors } = useMemo<{
    result: BivalenceResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const [load, nat, limit, p2, p7] = [loadStr, natStr, limitStr, p2Str, p7Str].map((v) =>
      parseDecimalInput(v)
    );
    if (load === null || load <= 0) errs.load = 'Gültige Heizlast eingeben (> 0 kW)';
    if (nat === null) errs.nat = 'Norm-Außentemperatur eingeben';
    if (limit === null) errs.limit = 'Heizgrenze eingeben';
    if (p2 === null || p2 <= 0) errs.p2 = 'Gültige Leistung eingeben (> 0 kW)';
    if (p7 === null || p7 <= 0) errs.p7 = 'Gültige Leistung eingeben (> 0 kW)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateBivalence({
          heatLoadKw: load!,
          designTempC: nat!,
          heatingLimitC: limit!,
          powerPlus2Kw: p2!,
          powerMinus7Kw: p7!,
        }),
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
  }, [loadStr, natStr, limitStr, p2Str, p7Str]);

  const chart = useMemo(() => {
    const [load, nat, limit, p2, p7] = [loadStr, natStr, limitStr, p2Str, p7Str].map((v) =>
      parseDecimalInput(v)
    );
    if (!result || load === null || nat === null || limit === null || p2 === null || p7 === null)
      return null;
    const input: BivalenceInput = {
      heatLoadKw: load,
      designTempC: nat,
      heatingLimitC: limit,
      powerPlus2Kw: p2,
      powerMinus7Kw: p7,
    };
    const loadLine = [];
    const wpLine = [];
    const from = Math.floor(nat);
    for (let i = 0; i <= 24; i++) {
      const t = from + ((limit - from) * i) / 24;
      loadLine.push({ x: t, y: heatLoadAt(input, t) });
      wpLine.push({ x: t, y: heatPumpPowerAt(input, t) });
    }
    const marker =
      result.bivalenceC === null
        ? []
        : [
            {
              x: result.bivalenceC,
              y: heatLoadAt(input, result.bivalenceC),
              label: `${formatDe(result.bivalenceC, 1)} °C`,
            },
          ];
    return { loadLine, wpLine, marker };
  }, [result, loadStr, natStr, limitStr, p2Str, p7Str]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: 'WP-Leistung bei NAT (extrapoliert)',
        value: formatDe(result.powerAtDesignKw, 2),
        unit: 'kW',
      },
      {
        label: 'Zusatzleistung (Heizstab) bei NAT',
        value: formatDe(result.auxiliaryKw, 2),
        unit: 'kW',
      },
      {
        label: 'Deckungsgrad bei NAT',
        value: formatDe(result.coverageAtDesignPercent, 0),
        unit: '%',
      },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="thermostat"
        color="var(--cat-klima)"
        title="Bivalenzpunkt-Abschätzung"
        subtitle="Schnittpunkt aus linearer Heizlastgerade und WP-Leistungskennlinie."
      />

      {result ? (
        <ResultCard
          primaryLabel="Bivalenzpunkt"
          primaryValue={result.bivalenceC === null ? 'Monovalent' : formatDe(result.bivalenceC, 1)}
          primaryUnit={result.bivalenceC === null ? undefined : '°C'}
          status={result.bivalenceC === null ? { label: 'Deckt NAT', tone: 'ok' } : undefined}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Bivalenzpunkt"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {chart && (
        <div className="space-y-1.5">
          <LineChart
            ariaLabel="Heizlastgerade und WP-Leistungskurve mit Bivalenzpunkt"
            series={[{ points: chart.loadLine }, { points: chart.wpLine }]}
            markers={chart.marker}
            fill={false}
            yFromZero
            xUnit="T A in °C"
            yUnit="kW"
          />
          <p className="px-1 text-[12px] text-[var(--text-tertiary)]">
            Durchgezogen: Heizlast des Gebäudes. Gestrichelt: Heizleistung der WP.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Norm-Heizlast Q HL"
          unit="kW"
          value={loadStr}
          onChange={setLoadStr}
          error={errors.load}
        />
        <NumberInput
          label="Norm-Außentemp. NAT"
          unit="°C"
          value={natStr}
          onChange={setNatStr}
          allowNegative
          error={errors.nat}
        />
      </div>
      <NumberInput
        label="Heizgrenze"
        unit="°C"
        value={limitStr}
        onChange={setLimitStr}
        allowNegative
        error={errors.limit}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="WP-Leistung bei +2 °C"
          unit="kW"
          value={p2Str}
          onChange={setP2Str}
          error={errors.p2}
        />
        <NumberInput
          label="WP-Leistung bei −7 °C"
          unit="kW"
          value={p7Str}
          onChange={setP7Str}
          error={errors.p7}
        />
      </div>
    </div>
  );
}
