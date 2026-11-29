import { useId, useMemo, useState } from 'react';
import {
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  REFRIGERANTS,
  calculateFGas,
  getRefrigerant,
  type FGasResult,
  type FGasStatus,
} from '../calc/fgas';
import { parseDecimalInput } from '../lib/numberFormat';
import { CHARGE_KG_SCALE } from '../lib/steppedScale';
import { useCalcPresets } from '../hooks/useCalcPresets';

const QUICK_PICKS = ['R32', 'R410A', 'R454B', 'R134a', 'R290'] as const;

const STATUS_TONE: Record<FGasStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};

type YesNo = 'no' | 'yes';
const YES_NO_OPTIONS = [
  { value: 'no', label: 'Nein' },
  { value: 'yes', label: 'Ja' },
] as const;

/** Zahl mit deutschem Komma und fester Nachkommastellenzahl. */
function formatDe(value: number, digits: number): string {
  return value.toFixed(digits).replace('.', ',');
}

function formatKg(value: number): string {
  return formatDe(value, 2);
}

function formatGwp(gwp: number): string {
  return gwp < 10 ? String(gwp).replace('.', ',') : gwp.toLocaleString('de-DE');
}

function intervalLabel(result: FGasResult): string {
  if (result.intervalMonths === null) return 'Keine Prüfpflicht';
  return `Prüfung alle ${result.intervalMonths} Monate`;
}

export function FGasCalculator() {
  const {
    presets: { fgas: fgasPresets },
  } = useCalcPresets();

  const [refrigerantId, setRefrigerantId] = useState<string>(fgasPresets.defaultRefrigerant);
  const [chargeStr, setChargeStr] = useState<string>('2.5');
  const [isHermetic, setIsHermetic] = useState<YesNo>(fgasPresets.defaultHermetic ? 'yes' : 'no');
  const [isResidential, setIsResidential] = useState<YesNo>('no');
  const [hasLeakDetection, setHasLeakDetection] = useState<YesNo>(
    fgasPresets.defaultLeakDetection ? 'yes' : 'no'
  );
  const selectId = useId();

  const { result, error, fieldError } = useMemo<{
    result: FGasResult | null;
    error: string | null;
    fieldError: string | undefined;
  }>(() => {
    const charge = parseDecimalInput(chargeStr);
    if (charge === null || charge <= 0) {
      return { result: null, error: null, fieldError: 'Gültige Füllmenge eingeben (> 0 kg)' };
    }
    try {
      return {
        result: calculateFGas({
          refrigerantId,
          chargeKg: charge,
          isHermetic: isHermetic === 'yes',
          isResidential: isHermetic === 'yes' && isResidential === 'yes',
          hasLeakDetection: hasLeakDetection === 'yes',
        }),
        error: null,
        fieldError: undefined,
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldError: undefined,
      };
    }
  }, [refrigerantId, chargeStr, isHermetic, isResidential, hasLeakDetection]);

  const selected = getRefrigerant(refrigerantId);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const rows: ResultSecondaryItem[] = [
      { label: 'GWP', value: formatGwp(result.gwp) },
      { label: 'Sicherheitsklasse', value: result.refrigerant.safetyClass },
      {
        label: 'Prüfpflicht ab',
        value: result.thresholdKg === null ? 'nie (natürlich)' : formatKg(result.thresholdKg),
        unit: result.thresholdKg === null ? undefined : 'kg',
      },
      { label: 'Anlagenlogbuch', value: result.logbookRequired ? 'Pflicht' : 'Nicht erforderlich' },
    ];
    if (
      result.hfoChargeKg !== undefined &&
      result.refrigerant.hfoMassFraction !== undefined &&
      result.refrigerant.hfoMassFraction < 1
    ) {
      rows.push({
        label: 'HFO-Anteil (Anhang II)',
        value: formatKg(result.hfoChargeKg),
        unit: 'kg',
      });
    }
    return rows;
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-klima)' }}
            aria-hidden="true"
          >
            ac_unit
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            F-Gas & CO₂-Äquivalent
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          CO₂e = Füllmenge × GWP, Prüfintervall nach EU-VO 2024/573.
        </p>
      </div>

      {result ? (
        <ResultCard
          primaryLabel="CO₂-Äquivalent"
          primaryValue={formatDe(result.co2EquivalentTons, result.co2EquivalentTons < 10 ? 2 : 1)}
          primaryUnit="t CO₂e"
          status={{ label: intervalLabel(result), tone: STATUS_TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="CO₂-Äquivalent"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Füllmenge eingeben.'}
        />
      )}

      {result?.warning && (
        <aside
          role="alert"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-red-border)] bg-[var(--system-red-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-red)]"
            aria-hidden="true"
          >
            warning
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">{result.warning}</p>
        </aside>
      )}

      {/* Kältemittel */}
      <section className="space-y-3">
        <div className="pt-0.5">
          <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
            Häufige Kältemittel
          </span>
          <div className="tab-strip">
            {QUICK_PICKS.map((id) => {
              const active = refrigerantId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRefrigerantId(id)}
                  aria-pressed={active}
                  className={`tab-pill touch-spring text-[13px] ${active ? 'active' : ''}`}
                >
                  {id}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={selectId}
            className="block text-[13px] font-semibold text-[var(--text-secondary)]"
          >
            Kältemittel
          </label>
          <div className="ag-select-wrap">
            <select
              id={selectId}
              value={refrigerantId}
              onChange={(e) => setRefrigerantId(e.target.value)}
              className="ag-select-input"
            >
              {REFRIGERANTS.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                >
                  {`${r.name} · GWP ${formatGwp(r.gwp)} (${r.safetyClass})`}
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
          {selected && (
            <p className="text-[12px] whitespace-nowrap tabular-nums text-[var(--text-tertiary)]">
              GWP {formatGwp(selected.gwp)} · Klasse {selected.safetyClass}
            </p>
          )}
        </div>
      </section>

      {/* Füllmenge */}
      <div className="space-y-1">
        <NumberInput
          label="Füllmenge"
          unit="kg"
          value={chargeStr}
          onChange={setChargeStr}
          placeholder="2.5"
          error={fieldError}
          step={0.1}
          min={0.01}
        />
        <RangeSlider
          value={chargeStr}
          onChange={(v) => setChargeStr(String(Number(Number(v).toFixed(2))))}
          scale={CHARGE_KG_SCALE}
          unit="kg"
          minLabel="0,2 kg"
          maxLabel="50 kg"
          ariaLabel="Füllmenge in Kilogramm"
        />
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Hermetisch geschlossen
        </label>
        <SegmentedControl<YesNo>
          ariaLabel="Hermetisch geschlossen"
          value={isHermetic}
          onChange={setIsHermetic}
          options={YES_NO_OPTIONS}
        />
      </section>

      {isHermetic === 'yes' && (
        <section className="space-y-2">
          <label className="text-[13px] font-medium text-[var(--text-secondary)]">
            Wohngebäude (&lt; 3 kg befreit)
          </label>
          <SegmentedControl<YesNo>
            ariaLabel="Wohngebäude (unter 3 kg befreit)"
            value={isResidential}
            onChange={setIsResidential}
            options={YES_NO_OPTIONS}
          />
        </section>
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Leckage-Erkennung vorhanden
        </label>
        <SegmentedControl<YesNo>
          ariaLabel="Leckage-Erkennung vorhanden"
          value={hasLeakDetection}
          onChange={setHasLeakDetection}
          options={YES_NO_OPTIONS}
        />
      </section>
    </div>
  );
}
