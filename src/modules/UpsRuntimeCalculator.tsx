import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ChartPoint,
  type ResultSecondaryItem,
} from '../components';
import { UPS_VOLTAGES, calculateUpsRuntime } from '../calc/upsRuntime';
import { formatDe, formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const VOLTAGE_OPTIONS = UPS_VOLTAGES.map((v) => ({ value: String(v), label: `${v} V` }));
const LOAD_CHIPS = [50, 100, 250, 500].map((v) => ({ value: v, label: `${v} W` }));

export function UpsRuntimeCalculator() {
  const {
    presets: { upsRuntime: p },
  } = useCalcPresets();
  const [voltage, setVoltage] = useState('24');
  const [capStr, setCapStr] = useState('10');
  const [loadStr, setLoadStr] = useState('100');
  const [effStr, setEffStr] = useState(() => presetToInputText(p.defaultEfficiency));
  const [dodStr, setDodStr] = useState(() => presetToInputText(p.defaultDod));

  const { result, error, errors, load, eff, dod, cap } = useMemo(() => {
    const f = {
      cap: parseField(capStr, { gt: 0 }, 'Gültige Kapazität eingeben (> 0 Ah)'),
      load: parseField(loadStr, { gt: 0 }, 'Gültige Last eingeben (> 0 W)'),
      eff: parseField(effStr, { gt: 0, le: 100 }, 'Wirkungsgrad zwischen 0 und 100 % eingeben'),
      dod: parseField(dodStr, { gt: 0, le: 100 }, 'Entladetiefe zwischen 0 und 100 % eingeben'),
    };
    const out = runCalc(f, () =>
      calculateUpsRuntime(Number(voltage), f.cap.value!, f.load.value!, f.eff.value!, f.dod.value!)
    );
    return { ...out, load: f.load.value, eff: f.eff.value, dod: f.dod.value, cap: f.cap.value };
  }, [voltage, capStr, loadStr, effStr, dodStr]);

  const chart = useMemo<ChartPoint[] | null>(() => {
    if (!result || load === null || cap === null || eff === null || dod === null) return null;
    const lo = load * 0.25;
    const hi = load * 2;
    return Array.from({ length: 25 }, (_, i) => {
      const w = lo + ((hi - lo) * i) / 24;
      return { x: w, y: calculateUpsRuntime(Number(voltage), cap, w, eff, dod).hours };
    });
  }, [result, load, cap, eff, dod, voltage]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Überbrückungszeit', value: result.text },
            {
              label: 'Nutzbare Energie',
              value: formatDeSig(result.usableWh / 1000, 4),
              unit: 'kWh',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="battery_alert"
        color="var(--cat-elektro)"
        title="USV-Überbrückungszeit"
        subtitle="Laufzeit aus Batteriekapazität, Last, Wirkungsgrad und Entladetiefe."
      />

      {result ? (
        <ResultCard
          primaryLabel="Überbrückungszeit"
          primaryValue={result.hhmm}
          primaryUnit="hh:mm"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Überbrückungszeit"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {chart && load !== null && result && (
        <LineChart
          ariaLabel="Überbrückungszeit über der Last mit aktuellem Arbeitspunkt"
          series={[{ points: chart }]}
          markers={[{ x: load, y: result.hours, label: `${formatDe(result.hours, 1)} h` }]}
          xUnit="Last in W"
          yUnit="Zeit in h"
          yDomain={[0, chart[0].y]}
        />
      )}

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Systemspannung
        </span>
        <SegmentedControl
          ariaLabel="Systemspannung"
          options={VOLTAGE_OPTIONS}
          value={voltage}
          onChange={setVoltage}
        />
      </div>

      <NumberInput
        label="Batteriekapazität C"
        unit="Ah"
        value={capStr}
        onChange={setCapStr}
        error={errors.cap}
      />

      <div className="space-y-2">
        <NumberInput
          label="Angeschlossene Last P"
          unit="W"
          value={loadStr}
          onChange={setLoadStr}
          error={errors.load}
        />
        <RangeSlider
          value={loadStr}
          onChange={setLoadStr}
          min={10}
          max={1000}
          step={10}
          unit="W"
          minLabel="10 W"
          maxLabel="1000 W"
          ariaLabel="Last in Watt"
          className="transition-none"
        />
        <QuickChips
          title="Typische Last"
          chips={LOAD_CHIPS}
          current={parseDecimalInput(loadStr)}
          onSelect={(v) => setLoadStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Wirkungsgrad η"
          unit="%"
          value={effStr}
          onChange={setEffStr}
          error={errors.eff}
        />
        <NumberInput
          label="Entladetiefe DoD"
          unit="%"
          value={dodStr}
          onChange={setDodStr}
          error={errors.dod}
        />
      </div>
    </div>
  );
}
