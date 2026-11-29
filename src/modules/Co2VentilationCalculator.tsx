import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  CO2_ACTIVITIES,
  CO2_ACTIVITY_IDS,
  calculateCo2,
  co2Status,
  type Co2ActivityId,
  type Co2Status,
} from '../calc/co2Ventilation';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<Co2Status, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<Co2Status, string> = {
  ok: 'Gute Luft',
  warn: 'Mäßig',
  critical: 'Schlechte Luft',
};
const ACTIVITY_OPTIONS = CO2_ACTIVITY_IDS.map((id) => ({
  value: id,
  label: CO2_ACTIVITIES[id].label,
}));
const FLOW_CHIPS = [50, 100, 200, 400].map((v) => ({ value: v, label: `${v} m³/h` }));
const GAUGE_MIN = 400;
const GAUGE_MAX = 2000;

export function Co2VentilationCalculator() {
  const {
    presets: { co2Ventilation: p },
  } = useCalcPresets();
  const [personsStr, setPersonsStr] = useState('2');
  const [activity, setActivity] = useState<Co2ActivityId>('sitting');
  const [flowStr, setFlowStr] = useState('100');
  const [outdoorStr, setOutdoorStr] = useState(() => presetToInputText(p.outdoorPpm));

  const { result, status, error, errors } = useMemo(() => {
    const f = {
      persons: parseField(personsStr, { gt: 0 }, 'Personenzahl eingeben (> 0)'),
      flow: parseField(flowStr, { gt: 0 }, 'Gültigen Volumenstrom eingeben (> 0 m³/h)'),
      outdoor: parseField(
        outdoorStr,
        { gt: 0, lt: 1000 },
        'Außenluft-CO₂ zwischen 0 und 1000 ppm eingeben'
      ),
    };
    const out = runCalc(f, () =>
      calculateCo2(f.persons.value!, activity, f.flow.value!, f.outdoor.value!)
    );
    return {
      ...out,
      status: out.result ? co2Status(out.result.ppm, p.okBelowPpm, p.warnMaxPpm) : null,
    };
  }, [personsStr, activity, flowStr, outdoorStr, p.okBelowPpm, p.warnMaxPpm]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Frischluft für 1000 ppm',
              value: formatDe(result.flowFor1000, 0),
              unit: 'm³/h',
            },
            {
              label: 'Je Person für 1000 ppm',
              value: formatDe(result.flowPerPersonFor1000, 1),
              unit: 'm³/h',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="co2"
        color="var(--cat-lueftung)"
        title="CO₂-Konzentration & Frischluft"
        subtitle="Gleichgewichts-CO₂ im Raum aus Personenzahl und Außenluft-Volumenstrom."
      />

      {result && status ? (
        <ResultCard
          primaryLabel="CO₂-Konzentration"
          primaryValue={formatDe(result.ppm, 0)}
          primaryUnit="ppm"
          status={{ label: LABEL[status], tone: TONE[status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="CO₂-Konzentration"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <GaugeBar
          label="CO₂-Skala"
          value={result.ppm}
          min={GAUGE_MIN}
          max={GAUGE_MAX}
          unit="ppm"
          zones={[
            { to: p.okBelowPpm, tone: 'ok' },
            { to: Math.min(p.warnMaxPpm, GAUGE_MAX), tone: 'warn' },
            { to: GAUGE_MAX, tone: 'critical' },
          ]}
          labels={[GAUGE_MIN, p.okBelowPpm, Math.min(p.warnMaxPpm, GAUGE_MAX), GAUGE_MAX]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <NumberInput
        label="Personenanzahl n"
        unit="Pers."
        value={personsStr}
        onChange={setPersonsStr}
        error={errors.persons}
      />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Aktivität
        </span>
        <SegmentedControl
          ariaLabel="Aktivität"
          options={ACTIVITY_OPTIONS}
          value={activity}
          onChange={setActivity}
        />
        <p className="text-[12px] text-[var(--text-tertiary)]">
          {CO2_ACTIVITIES[activity].litersPerHour} l/h CO₂ je Person
        </p>
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Außenluft-Volumenstrom V̇"
          unit="m³/h"
          value={flowStr}
          onChange={setFlowStr}
          error={errors.flow}
        />
        <QuickChips
          title="Typischer Volumenstrom"
          chips={FLOW_CHIPS}
          current={parseDecimalInput(flowStr)}
          onSelect={(v) => setFlowStr(String(v))}
        />
      </div>

      <NumberInput
        label="CO₂ der Außenluft"
        unit="ppm"
        value={outdoorStr}
        onChange={setOutdoorStr}
        error={errors.outdoor}
      />
    </div>
  );
}
