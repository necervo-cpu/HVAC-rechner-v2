import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  SENSOR_KIND_LABELS,
  SENSOR_SLOPES,
  calculateSensorCableError,
  type CableErrorResult,
  type CableErrorStatus,
  type SensorKind,
} from '../calc/sensorCableError';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const TONE: Record<CableErrorStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<CableErrorStatus, string> = {
  ok: 'Vernachlässigbar',
  warn: 'Spürbar',
  critical: 'Zu groß',
};
const CROSS_CHIPS = [0.5, 0.75, 1, 1.5].map((v) => ({
  value: v,
  label: `${String(v).replace('.', ',')} mm²`,
}));

export function SensorCableErrorCalculator() {
  const [lengthStr, setLengthStr] = useState('28');
  const [crossStr, setCrossStr] = useState('0.5');
  const [sensor, setSensor] = useState<SensorKind>('PT100');

  const { result, error, errors } = useMemo<{
    result: CableErrorResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const l = parseDecimalInput(lengthStr);
    const a = parseDecimalInput(crossStr);
    if (l === null || l <= 0) errs.l = 'Gültige Länge eingeben (> 0 m)';
    if (a === null || a <= 0) errs.a = 'Gültigen Querschnitt eingeben (> 0 mm²)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateSensorCableError(l!, a!, sensor), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [lengthStr, crossStr, sensor]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Schleifenwiderstand R_L', value: formatDe(result.loopResistanceOhm, 2), unit: 'Ω' },
      {
        label: `Steigung (${SENSOR_KIND_LABELS[sensor]})`,
        value: formatDe(SENSOR_SLOPES[sensor], 3),
        unit: 'Ω/K',
      },
    ];
  }, [result, sensor]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="cable"
        color="var(--cat-msr)"
        title="Fühler-Leitungsfehler (2-Leiter)"
        subtitle="Temperaturfehler durch den Widerstand der Zuleitung (Kupfer, κ = 56)."
      />

      {result ? (
        <ResultCard
          primaryLabel="Messfehler ΔT (zu hoch angezeigt)"
          primaryValue={`+${formatDe(result.errorK, 2)}`}
          primaryUnit="K"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Messfehler ΔT"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Fühlertyp</label>
        <SegmentedControl<SensorKind>
          ariaLabel="Fühlertyp"
          value={sensor}
          onChange={setSensor}
          options={[
            { value: 'PT100', label: 'Pt100' },
            { value: 'PT1000', label: 'Pt1000' },
            { value: 'Ni1000', label: 'Ni1000 DIN' },
            { value: 'LG_Ni1000', label: 'LG-Ni1000' },
          ]}
        />
      </section>

      <NumberInput
        label="Einfache Kabellänge L"
        unit="m"
        value={lengthStr}
        onChange={setLengthStr}
        error={errors.l}
      />

      <div className="space-y-2">
        <NumberInput
          label="Aderquerschnitt A"
          unit="mm²"
          value={crossStr}
          onChange={setCrossStr}
          error={errors.a}
        />
        <QuickChips
          title="Typische Querschnitte"
          chips={CROSS_CHIPS}
          current={parseDecimalInput(crossStr)}
          onSelect={(v) => setCrossStr(String(v))}
        />
      </div>
    </div>
  );
}
