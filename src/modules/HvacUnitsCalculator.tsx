import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, QuickChips, SegmentedControl } from '../components';
import { UNIT_GROUPS, convertAll, type ConvertedValue, type UnitGroup } from '../calc/hvacUnits';
import { formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const DEFAULT_UNIT: Record<UnitGroup, string> = { pressure: 'Pa', flow: 'm3h' };
const DEFAULT_VALUE: Record<UnitGroup, string> = { pressure: '100', flow: '360' };

export function HvacUnitsCalculator() {
  const [group, setGroup] = useState<UnitGroup>('pressure');
  const [unit, setUnit] = useState<string>(DEFAULT_UNIT.pressure);
  const [valueStr, setValueStr] = useState(DEFAULT_VALUE.pressure);

  const changeGroup = (g: UnitGroup) => {
    setGroup(g);
    setUnit(DEFAULT_UNIT[g]);
    setValueStr(DEFAULT_VALUE[g]);
  };

  const { rows, error } = useMemo<{ rows: ConvertedValue[]; error: string | undefined }>(() => {
    const value = parseDecimalInput(valueStr);
    if (value === null) return { rows: [], error: 'Gültigen Wert eingeben' };
    try {
      return {
        rows: convertAll(group, unit, value).filter((r) => r.id !== unit),
        error: undefined,
      };
    } catch (e) {
      return { rows: [], error: e instanceof Error ? e.message : 'Berechnungsfehler' };
    }
  }, [group, unit, valueStr]);

  const units = UNIT_GROUPS[group];
  const current = units.find((u) => u.id === unit);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="swap_horiz"
        color="var(--cat-lueftung)"
        title="Druck- & Volumenstrom-Umrechner"
        subtitle="Ein Wert, alle Einheiten der Gruppe auf einen Blick."
      />

      <section
        aria-label="Umgerechnete Werte"
        className="rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-5 py-3"
      >
        {rows.length === 0 ? (
          <p className="py-2 text-[15px] text-[var(--text-tertiary)]">
            {error ?? 'Bitte einen Wert eingeben.'}
          </p>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="flex min-h-[48px] items-center justify-between gap-4 border-b border-[var(--border-separator)] py-2 last:border-b-0"
            >
              <span className="text-[14px] text-[var(--text-secondary)]">{row.label}</span>
              <span className="numeric text-right whitespace-nowrap tabular-nums font-[var(--font-mono)] text-[17px] font-medium text-[var(--text-primary)]">
                {formatDeSig(row.value, 5)}
              </span>
            </div>
          ))
        )}
      </section>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Größe</label>
        <SegmentedControl<UnitGroup>
          ariaLabel="Größe"
          value={group}
          onChange={changeGroup}
          options={[
            { value: 'pressure', label: 'Druck' },
            { value: 'flow', label: 'Volumenstrom' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <NumberInput
          label="Wert"
          unit={current?.label ?? ''}
          value={valueStr}
          onChange={setValueStr}
          allowNegative
          error={error && rows.length === 0 ? error : undefined}
        />
        <QuickChips
          title="Eingabeeinheit"
          chips={units.map((u) => ({ value: u.id, label: u.label }))}
          current={unit}
          onSelect={setUnit}
        />
      </div>
    </div>
  );
}
