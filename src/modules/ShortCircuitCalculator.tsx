import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  BREAKER_CURRENTS_A,
  calculateShortCircuit,
  type BreakerCharacteristic,
  type ShortCircuitResult,
} from '../calc/shortCircuit';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const BREAKER_CHIPS = BREAKER_CURRENTS_A.map((a) => ({ value: a, label: `${a} A` }));

export function ShortCircuitCalculator() {
  const {
    presets: { shortCircuit: p },
  } = useCalcPresets();

  const [zsStr, setZsStr] = useState('1.2');
  const [u0Str, setU0Str] = useState(() => presetToInputText(p.defaultVoltageU0));
  const [characteristic, setCharacteristic] = useState<BreakerCharacteristic>('B');
  const [inStr, setInStr] = useState('16');
  const [factor, setFactor] = useState<'yes' | 'no'>(p.useSafetyFactor ? 'yes' : 'no');

  const { result, error, errors } = useMemo<{
    result: ShortCircuitResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const zs = parseDecimalInput(zsStr);
    const u0 = parseDecimalInput(u0Str);
    const inA = parseDecimalInput(inStr);
    if (zs === null || zs <= 0) errs.zs = 'Gültige Schleifenimpedanz eingeben (> 0 Ω)';
    if (u0 === null || u0 <= 0) errs.u0 = 'Gültige Spannung eingeben (> 0 V)';
    if (inA === null || inA <= 0) errs.in = 'Gültigen Nennstrom eingeben (> 0 A)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateShortCircuit({
          loopImpedanceOhm: zs!,
          voltageV: u0!,
          characteristic,
          ratedCurrentA: inA!,
          useSafetyFactor: factor === 'yes',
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
  }, [zsStr, u0Str, characteristic, inStr, factor]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Zs max zulässig', value: formatDe(result.maxImpedanceOhm, 3), unit: 'Ω' },
      { label: 'Auslösestrom Ia', value: formatDeSig(result.tripCurrentA, 4), unit: 'A' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="flash_on"
        color="var(--cat-elektro)"
        title="Schleifenimpedanz & Kurzschlussstrom"
        subtitle="Ik = U₀ / Zs, Abschaltbedingung nach VDE 0100-600."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kurzschlussstrom Ik"
          primaryValue={formatDe(result.shortCircuitCurrentA, 1)}
          primaryUnit="A"
          status={{
            label: result.status === 'ok' ? 'Abschaltung gesichert' : 'Zs zu hoch',
            tone: result.status === 'ok' ? 'ok' : 'error',
          }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kurzschlussstrom Ik"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Schleifenimpedanz Zs"
          unit="Ω"
          value={zsStr}
          onChange={setZsStr}
          error={errors.zs}
        />
        <NumberInput
          label="Netzspannung U₀"
          unit="V"
          value={u0Str}
          onChange={setU0Str}
          error={errors.u0}
        />
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          LS-Charakteristik
        </label>
        <SegmentedControl<BreakerCharacteristic>
          ariaLabel="LS-Charakteristik"
          value={characteristic}
          onChange={setCharacteristic}
          options={[
            { value: 'B', label: 'B (5×)' },
            { value: 'C', label: 'C (10×)' },
            { value: 'D', label: 'D (20×)' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <NumberInput
          label="Nennstrom In"
          unit="A"
          value={inStr}
          onChange={setInStr}
          error={errors.in}
        />
        <QuickChips
          title="Standard-Nennströme"
          chips={BREAKER_CHIPS}
          current={parseDecimalInput(inStr)}
          onSelect={(v) => setInStr(String(v))}
        />
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Messunsicherheit (Faktor 2/3)
        </label>
        <SegmentedControl<'yes' | 'no'>
          ariaLabel="Faktor 2/3 berücksichtigen"
          value={factor}
          onChange={setFactor}
          options={[
            { value: 'yes', label: 'Berücksichtigen' },
            { value: 'no', label: 'Nein' },
          ]}
        />
      </section>
    </div>
  );
}
