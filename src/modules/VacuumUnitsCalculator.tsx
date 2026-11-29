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
  VACUUM_OK_MICRON,
  VACUUM_WARN_MICRON,
  convertVacuum,
  type VacuumStatus,
  type VacuumUnit,
} from '../calc/vacuumUnits';
import { formatDe, formatDeSig } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const UNIT_OPTIONS: { value: VacuumUnit; label: string }[] = [
  { value: 'micron', label: 'Micron' },
  { value: 'mbar', label: 'mbar' },
  { value: 'pa', label: 'Pa' },
  { value: 'torr', label: 'Torr' },
];
const UNIT_TEXT: Record<VacuumUnit, string> = {
  micron: 'µm Hg',
  mbar: 'mbar',
  pa: 'Pa',
  torr: 'Torr',
};
const MICRON_CHIPS = [200, 300, 500, 1000].map((v) => ({ value: v, label: `${v} Micron` }));
const TONE: Record<VacuumStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<VacuumStatus, string> = {
  ok: 'Trocken',
  warn: 'Warnung',
  critical: 'Kritisch',
};

export function VacuumUnitsCalculator() {
  const [unit, setUnit] = useState<VacuumUnit>('micron');
  const [valueStr, setValueStr] = useState('300');

  const { result, error, errors } = useMemo(() => {
    const f = { v: parseField(valueStr, { ge: 0 }, 'Gültigen Wert eingeben (≥ 0)') };
    return runCalc(f, () => convertVacuum(f.v.value!, unit));
  }, [valueStr, unit]);

  const handleUnit = (next: VacuumUnit) => {
    if (result) setValueStr(String(Number(result[next].toPrecision(5))).replace('.', ','));
    setUnit(next);
  };

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Millibar', value: formatDeSig(result.mbar, 4), unit: 'mbar' },
            { label: 'Pascal', value: formatDeSig(result.pa, 4), unit: 'Pa' },
            { label: 'Torr', value: formatDeSig(result.torr, 4), unit: 'Torr' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="compress"
        color="var(--cat-klima)"
        title="Vakuum-Einheiten-Umrechner"
        subtitle="Micron, mbar, Pa und Torr mit Bewertung für die Kälteanlagen-Evakuierung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Vakuum"
          primaryValue={formatDeSig(result.micron, 4)}
          primaryUnit="Micron"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Vakuum"
          primaryValue="—"
          emptyText={error ?? 'Bitte einen gültigen Wert eingeben.'}
        />
      )}

      {result && (
        <GaugeBar
          label="Vakuum-Qualität"
          value={result.micron}
          min={0}
          max={1500}
          unit="Micron"
          zones={[
            { to: VACUUM_OK_MICRON, tone: 'ok' },
            { to: VACUUM_WARN_MICRON, tone: 'warn' },
            { to: 1500, tone: 'critical' },
          ]}
          labels={[0, VACUUM_OK_MICRON, VACUUM_WARN_MICRON, 1500]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Eingabe-Einheit
        </span>
        <SegmentedControl
          ariaLabel="Einheit"
          options={UNIT_OPTIONS}
          value={unit}
          onChange={handleUnit}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Wert"
          unit={UNIT_TEXT[unit]}
          value={valueStr}
          onChange={setValueStr}
          error={errors.v}
        />
        {unit === 'micron' && (
          <QuickChips
            title="Typische Endwerte"
            chips={MICRON_CHIPS}
            current={parseDecimalInput(valueStr)}
            onSelect={(v) => setValueStr(String(v))}
          />
        )}
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        1 mbar = 100 Pa = 750,06 Micron. Bewertung: bis 500 Micron trocken, bis 1000 Micron Warnung,
        darüber kritisch.
      </p>
    </div>
  );
}
