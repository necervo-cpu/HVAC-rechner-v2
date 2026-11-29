import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  calculateReactivePower,
  type CompensationGrid,
  type ReactivePowerResult,
} from '../calc/reactivePower';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

export function ReactivePowerCalculator() {
  const {
    presets: { reactivePower: p },
  } = useCalcPresets();

  const [grid, setGrid] = useState<CompensationGrid>('3ph');
  const [powerStr, setPowerStr] = useState('10');
  const [cos1Str, setCos1Str] = useState('0.75');
  const [cos2Str, setCos2Str] = useState(() => presetToInputText(p.defaultTargetCosPhi));

  const voltage = grid === '3ph' ? 400 : 230;

  const { result, error, errors } = useMemo<{
    result: ReactivePowerResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const power = parseDecimalInput(powerStr);
    const c1 = parseDecimalInput(cos1Str);
    const c2 = parseDecimalInput(cos2Str);
    if (power === null || power <= 0) errs.power = 'Gültige Wirkleistung eingeben (> 0 kW)';
    if (c1 === null || c1 <= 0 || c1 > 1) errs.c1 = 'cos φ zwischen 0,1 und 1,0 eingeben';
    if (c2 === null || c2 <= 0 || c2 > 1) errs.c2 = 'cos φ zwischen 0,1 und 1,0 eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateReactivePower({
          powerKw: power!,
          cosPhi1: c1!,
          cosPhi2: c2!,
          voltageV: voltage,
          grid,
          frequencyHz: 50,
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
  }, [powerStr, cos1Str, cos2Str, grid, voltage]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result || !result.needed) return [];
    return [
      {
        label: grid === '3ph' ? 'Kapazität je Strang (Dreieck)' : 'Kapazität C',
        value: formatDe(result.capacityUf, 1),
        unit: 'µF',
      },
      { label: 'Spannung / Frequenz', value: `${voltage} V / 50 Hz` },
    ];
  }, [result, grid, voltage]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="waves"
        color="var(--cat-elektro)"
        title="Blindleistung & Kondensator"
        subtitle="Qc = P · (tan φ₁ − tan φ₂), Kapazität bei 50 Hz."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kompensationsleistung Qc"
          primaryValue={formatDe(result.qcKvar, 2)}
          primaryUnit="kvar"
          status={result.needed ? undefined : { label: 'Keine Kompensation nötig', tone: 'ok' }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kompensationsleistung Qc"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Netz</label>
        <SegmentedControl<CompensationGrid>
          ariaLabel="Netz"
          value={grid}
          onChange={setGrid}
          options={[
            { value: '1ph', label: '1~ (230 V)' },
            { value: '3ph', label: '3~ (400 V)' },
          ]}
        />
      </section>

      <NumberInput
        label="Wirkleistung P"
        unit="kW"
        value={powerStr}
        onChange={setPowerStr}
        error={errors.power}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Ist cos φ₁"
          unit="–"
          value={cos1Str}
          onChange={setCos1Str}
          error={errors.c1}
        />
        <NumberInput
          label="Soll cos φ₂"
          unit="–"
          value={cos2Str}
          onChange={setCos2Str}
          error={errors.c2}
        />
      </div>
    </div>
  );
}
