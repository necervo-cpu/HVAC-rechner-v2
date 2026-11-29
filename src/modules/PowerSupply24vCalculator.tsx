import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  PSU_VOLTAGE,
  calculatePowerSupply,
  type LoadUnit,
  type PsuLoad,
} from '../calc/powerSupply24v';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc, type ParsedField } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

interface Row {
  id: number;
  name: string;
  countStr: string;
  valueStr: string;
  unit: LoadUnit;
}

const UNIT_OPTIONS = [
  { value: 'mA' as const, label: 'mA' },
  { value: 'W' as const, label: 'W' },
];

export function PowerSupply24vCalculator() {
  const {
    presets: { powerSupply24v: p },
  } = useCalcPresets();
  const [rows, setRows] = useState<Row[]>([
    { id: 1, name: 'Stellantriebe', countStr: '4', valueStr: '150', unit: 'mA' },
    { id: 2, name: 'Regler', countStr: '1', valueStr: '12', unit: 'W' },
  ]);
  const [nextId, setNextId] = useState(3);
  const [reserveStr, setReserveStr] = useState(() => presetToInputText(p.defaultReservePercent));

  const { result, error, rowErrors, errors } = useMemo(() => {
    const parsed = rows.map((r) => ({
      count: parseField(r.countStr, { gt: 0 }, 'Anzahl > 0 eingeben'),
      value: parseField(
        r.valueStr,
        { gt: 0 },
        r.unit === 'mA' ? 'Strom > 0 mA eingeben' : 'Leistung > 0 W eingeben'
      ),
    }));
    const rowErrors = parsed.map((x) => ({ count: x.count.error, value: x.value.error }));
    const flat: Record<string, ParsedField> = {
      reserve: parseField(reserveStr, { ge: 0, le: 200 }, 'Reserve zwischen 0 und 200 % eingeben'),
    };
    parsed.forEach((x, i) => {
      flat[`c${i}`] = x.count;
      flat[`v${i}`] = x.value;
    });
    const out = runCalc(flat, () => {
      const loads: PsuLoad[] = rows.map((r, i) => ({
        name: r.name,
        count: parsed[i].count.value!,
        value: parsed[i].value.value!,
        unit: r.unit,
      }));
      return calculatePowerSupply(loads, flat.reserve.value!);
    });
    return { result: out.result, error: out.error, rowErrors, errors: out.errors };
  }, [rows, reserveStr]);

  const update = (id: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id: number) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  const add = () => {
    setRows((prev) => [...prev, { id: nextId, name: '', countStr: '1', valueStr: '', unit: 'mA' }]);
    setNextId((n) => n + 1);
  };

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: `Summenstrom bei ${PSU_VOLTAGE} V (ohne Reserve)`,
              value: formatDe(result.baseCurrentA, 2),
              unit: 'A',
            },
            {
              label: 'Gesamtleistung inkl. Reserve',
              value: formatDe(result.totalPowerW, 1),
              unit: 'W',
            },
            {
              label: 'Empfohlenes Netzteil',
              value:
                result.recommendedA === null
                  ? 'über 20 A: mehrere Netzteile'
                  : formatDeTrim(result.recommendedA, 2),
              unit: result.recommendedA === null ? undefined : 'A',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="power"
        color="var(--cat-elektro)"
        title="24-V-Netzteil-Auslegung"
        subtitle="Gesamtstrom, Reserve und passendes Hutschienen-Netzteil."
      />

      {result ? (
        <ResultCard
          primaryLabel="Gesamtstrom inkl. Reserve"
          primaryValue={formatDe(result.totalCurrentA, 2)}
          primaryUnit="A"
          status={{
            label:
              result.recommendedA === null
                ? 'Kein Einzelnetzteil'
                : `Auslastung ${formatDe(result.utilizationPercent ?? 0, 0)} %`,
            tone: result.status === 'critical' ? 'error' : result.status,
          }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtstrom inkl. Reserve"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Verbraucher mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && result.utilizationPercent !== null && (
        <GaugeBar
          label="Auslastung des empfohlenen Netzteils"
          value={result.utilizationPercent}
          min={0}
          max={100}
          unit="%"
          zones={[
            { to: 80, tone: 'ok' },
            { to: 95, tone: 'warn' },
            { to: 100, tone: 'critical' },
          ]}
          labels={[0, 80, 95, 100]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="space-y-3">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">Verbraucher</h2>
        {rows.map((r, i) => (
          <div
            key={r.id}
            className="liquid-surface-inner space-y-3 rounded-[var(--radius-control)] p-3"
          >
            <div className="flex items-end gap-2">
              <div className="ag-input-group min-w-0 flex-1">
                <label htmlFor={`psu-name-${r.id}`}>Bezeichnung</label>
                <div className="ag-input-wrapper">
                  <input
                    id={`psu-name-${r.id}`}
                    type="text"
                    autoComplete="off"
                    value={r.name}
                    onChange={(e) => update(r.id, { name: e.target.value })}
                    placeholder="Verbraucher"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(r.id)}
                disabled={rows.length <= 1}
                aria-label={`Verbraucher ${r.name || i + 1} entfernen`}
                className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[var(--radius-control)] text-[var(--system-red)] transition-transform active:scale-95 disabled:opacity-30"
              >
                <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
                  delete
                </span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInput
                label="Anzahl"
                unit="Stk."
                value={r.countStr}
                onChange={(v) => update(r.id, { countStr: v })}
                error={rowErrors[i].count}
              />
              <NumberInput
                label={r.unit === 'mA' ? 'Strom je Stück' : 'Leistung je Stück'}
                unit={r.unit}
                value={r.valueStr}
                onChange={(v) => update(r.id, { valueStr: v })}
                error={rowErrors[i].value}
              />
            </div>
            <SegmentedControl
              ariaLabel="Einheit"
              options={UNIT_OPTIONS}
              value={r.unit}
              onChange={(u) => update(r.id, { unit: u })}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-separator)] text-[14px] font-medium text-[var(--accent)] transition-transform active:scale-95"
        >
          <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
            add
          </span>
          Verbraucher hinzufügen
        </button>
      </div>

      <NumberInput
        label="Reservezuschlag"
        unit="%"
        value={reserveStr}
        onChange={setReserveStr}
        error={errors.reserve}
      />
    </div>
  );
}
