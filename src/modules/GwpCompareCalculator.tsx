import { useId, useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import { REFRIGERANTS } from '../calc/fgas';
import { CompareBar } from '../components/charts';
import { compareGwp, type GwpCompareResult } from '../calc/gwpCompare';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

function intervalText(months: number | null): string {
  return months === null ? 'keine Pflicht' : `${months} Monate`;
}

interface RefrigerantSelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

function RefrigerantSelect({ label, value, onChange }: RefrigerantSelectProps) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-[13px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      <div className="ag-select-wrap">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="ag-select-input"
        >
          {REFRIGERANTS.map((r) => (
            <option
              key={r.id}
              value={r.id}
              className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
            >
              {`${r.name} · GWP ${r.gwp < 10 ? String(r.gwp).replace('.', ',') : r.gwp.toLocaleString('de-DE')}`}
            </option>
          ))}
        </select>
        <span
          className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
          aria-hidden="true"
        >
          unfold_more
        </span>
      </div>
    </div>
  );
}

export function GwpCompareCalculator() {
  const [oldId, setOldId] = useState('R410A');
  const [oldStr, setOldStr] = useState('3');
  const [newId, setNewId] = useState('R32');
  const [newStr, setNewStr] = useState('2.5');

  const { result, error, errors } = useMemo<{
    result: GwpCompareResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const o = parseDecimalInput(oldStr);
    const n = parseDecimalInput(newStr);
    if (o === null || o <= 0) errs.o = 'Gültige Füllmenge eingeben (> 0 kg)';
    if (n === null || n <= 0) errs.n = 'Gültige Füllmenge eingeben (> 0 kg)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: compareGwp({
          oldRefrigerantId: oldId,
          oldChargeKg: o!,
          newRefrigerantId: newId,
          newChargeKg: n!,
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
  }, [oldId, oldStr, newId, newStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: `Alt: ${result.old.refrigerant.name}`,
        value: formatDe(result.old.co2EquivalentTons, 2),
        unit: 't CO₂e',
      },
      {
        label: `Neu: ${result.next.refrigerant.name}`,
        value: formatDe(result.next.co2EquivalentTons, 2),
        unit: 't CO₂e',
      },
      {
        label: 'Änderung',
        value: `${result.changePercent > 0 ? '+' : ''}${formatDe(result.changePercent, 1)}`,
        unit: '%',
      },
      { label: 'Prüfintervall alt', value: intervalText(result.old.intervalMonths) },
      { label: 'Prüfintervall neu', value: intervalText(result.next.intervalMonths) },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="compare_arrows"
        color="var(--cat-klima)"
        title="GWP-Vergleich Alt vs. Neu"
        subtitle="CO₂-Äquivalent und Prüfintervall bei Kältemittelwechsel (EU-VO 2024/573)."
      />

      {result ? (
        <ResultCard
          primaryLabel={result.savingTons >= 0 ? 'Einsparung' : 'Mehrbelastung'}
          primaryValue={formatDe(Math.abs(result.savingTons), 2)}
          primaryUnit="t CO₂e"
          status={{
            label: result.savingTons >= 0 ? 'Reduktion' : 'Erhöhung',
            tone: result.savingTons >= 0 ? 'ok' : 'error',
          }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Einsparung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="CO₂-Äquivalent alt gegen neu"
          items={[
            {
              label: `Alt: ${result.old.refrigerant.name}`,
              value: result.old.co2EquivalentTons,
              display: `${formatDe(result.old.co2EquivalentTons, 2)} t`,
            },
            {
              label: `Neu: ${result.next.refrigerant.name}`,
              value: result.next.co2EquivalentTons,
              display: `${formatDe(result.next.co2EquivalentTons, 2)} t`,
            },
          ]}
        />
      )}

      <section className="space-y-3">
        <RefrigerantSelect label="Kältemittel alt" value={oldId} onChange={setOldId} />
        <NumberInput
          label="Füllmenge alt"
          unit="kg"
          value={oldStr}
          onChange={setOldStr}
          error={errors.o}
        />
      </section>
      <section className="space-y-3">
        <RefrigerantSelect label="Kältemittel neu" value={newId} onChange={setNewId} />
        <NumberInput
          label="Füllmenge neu"
          unit="kg"
          value={newStr}
          onChange={setNewStr}
          error={errors.n}
        />
      </section>
    </div>
  );
}
