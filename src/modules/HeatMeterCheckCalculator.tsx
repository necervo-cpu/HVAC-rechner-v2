import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateHeatMeterCheck, type HeatMeterStatus } from '../calc/heatMeterCheck';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<HeatMeterStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<HeatMeterStatus, string> = {
  ok: 'In Ordnung',
  warn: 'Warnung',
  critical: 'Kritisch',
};
const signed = (v: number, digits: number) =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatDe(Math.abs(v), digits)}`;

export function HeatMeterCheckCalculator() {
  const {
    presets: { heatMeterCheck: p },
  } = useCalcPresets();
  const [meterStr, setMeterStr] = useState('11,5');
  const [flowStr, setFlowStr] = useState('1000');
  const [vlStr, setVlStr] = useState('45');
  const [rlStr, setRlStr] = useState('35');

  const { result, meterKw, error, errors } = useMemo(() => {
    const f = {
      meter: parseField(meterStr, { ge: 0 }, 'WMZ-Leistung eingeben (≥ 0 kW)'),
      flow: parseField(flowStr, { gt: 0 }, 'Gültigen Volumenstrom eingeben (> 0 l/h)'),
      vl: parseField(vlStr, {}, 'Vorlauftemperatur eingeben'),
      rl: parseField(rlStr, {}, 'Rücklauftemperatur eingeben'),
    };
    const out = runCalc(f, () =>
      calculateHeatMeterCheck(f.meter.value!, f.flow.value!, f.vl.value!, f.rl.value!, {
        okPercent: p.okPercent,
        warnPercent: p.warnPercent,
      })
    );
    if (f.vl.value !== null && f.rl.value !== null && f.vl.value <= f.rl.value)
      out.errors.vl = 'Vorlauf muss wärmer als der Rücklauf sein';
    return { ...out, meterKw: f.meter.value };
  }, [meterStr, flowStr, vlStr, rlStr, p.okPercent, p.warnPercent]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Abweichung', value: signed(result.deviationKw, 2), unit: 'kW' },
            {
              label: 'Leistung aus Kontrollmessung',
              value: formatDe(result.calculatedKw, 2),
              unit: 'kW',
            },
            { label: 'Spreizung', value: formatDe(result.deltaT, 1), unit: 'K' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="fact_check"
        color="var(--cat-msr)"
        title="Wärmemengenzähler-Check"
        subtitle="WMZ-Anzeige gegen eigene Kontrollmessung aus Volumenstrom und Spreizung."
      />

      {result && !errors.vl ? (
        <ResultCard
          primaryLabel="Abweichung"
          primaryValue={signed(result.deviationPercent, 1)}
          primaryUnit="%"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Abweichung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && !errors.vl && meterKw !== null && (
        <CompareBar
          ariaLabel="WMZ-Anzeige gegen Kontrollrechnung"
          items={[
            { label: 'WMZ-Anzeige', value: meterKw, display: `${formatDe(meterKw, 2)} kW` },
            {
              label: 'Kontrollrechnung',
              value: result.calculatedKw,
              display: `${formatDe(result.calculatedKw, 2)} kW`,
            },
          ]}
        />
      )}

      <NumberInput
        label="WMZ-Anzeige P WMZ"
        unit="kW"
        value={meterStr}
        onChange={setMeterStr}
        error={errors.meter}
      />
      <NumberInput
        label="Volumenstrom V̇"
        unit="l/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Vorlauf T VL"
          unit="°C"
          value={vlStr}
          onChange={setVlStr}
          allowNegative
          error={errors.vl}
        />
        <NumberInput
          label="Rücklauf T RL"
          unit="°C"
          value={rlStr}
          onChange={setRlStr}
          allowNegative
          error={errors.rl}
        />
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Kontrollrechnung für Wasser: P = V̇ · 1,163 · (T VL − T RL) / 1000. Glykol oder andere Medien
        weichen ab.
      </p>
    </div>
  );
}
