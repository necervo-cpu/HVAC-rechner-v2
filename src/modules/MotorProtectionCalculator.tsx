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
  START_FACTORS,
  calculateMotor,
  type MotorGrid,
  type MotorResult,
  type StartMethod,
} from '../calc/motorProtection';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const START_CHIPS = (Object.keys(START_FACTORS) as StartMethod[]).map((s) => ({
  value: s,
  label: `${START_FACTORS[s].label} ${String(START_FACTORS[s].factor).replace('.', ',')}×`,
}));

export function MotorProtectionCalculator() {
  const [powerStr, setPowerStr] = useState('4');
  const [grid, setGrid] = useState<MotorGrid>('3ph');
  const [cosStr, setCosStr] = useState('0.85');
  const [effStr, setEffStr] = useState('88');
  const [start, setStart] = useState<StartMethod>('direct');

  const handleGridChange = (nextGrid: MotorGrid) => {
    setGrid(nextGrid);
    if (nextGrid === '1ph' && start === 'starDelta') {
      setStart('direct');
    }
  };

  const availableStartChips =
    grid === '1ph' ? START_CHIPS.filter((c) => c.value !== 'starDelta') : START_CHIPS;

  const { result, error, errors } = useMemo<{
    result: MotorResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const p = parseDecimalInput(powerStr);
    const cos = parseDecimalInput(cosStr);
    const eff = parseDecimalInput(effStr);
    if (p === null || p <= 0) errs.p = 'Gültige Leistung eingeben (> 0 kW)';
    if (cos === null || cos <= 0 || cos > 1) errs.cos = 'cos φ zwischen 0,1 und 1,0 eingeben';
    if (eff === null || eff <= 0 || eff > 100)
      errs.eff = 'Wirkungsgrad zwischen 1 und 100 % eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateMotor({ powerKw: p!, grid, cosPhi: cos!, efficiencyPercent: eff!, start }),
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
  }, [powerStr, grid, cosStr, effStr, start]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: `Anlaufstrom I A (${START_FACTORS[start].label})`,
        value: formatDe(result.startCurrentA, 1),
        unit: 'A',
      },
      { label: 'Anlaufstromfaktor', value: `${formatDeTrim(result.startFactor, 1)}×` },
      { label: 'Spannung', value: String(result.voltageV), unit: 'V' },
    ];
  }, [result, start]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="settings_power"
        color="var(--cat-elektro)"
        title="Motorschutz & Anlaufstrom"
        subtitle="Nennstrom aus Wellenleistung, Anlaufstrom nach Anlaufart (Richtwerte)."
      />

      {result ? (
        <ResultCard
          primaryLabel="Nennstrom I n"
          primaryValue={formatDe(result.ratedCurrentA, 2)}
          primaryUnit="A"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Nennstrom I n"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Netz</label>
        <SegmentedControl<MotorGrid>
          ariaLabel="Netz"
          value={grid}
          onChange={handleGridChange}
          options={[
            { value: '1ph', label: '1~ (230 V)' },
            { value: '3ph', label: '3~ (400 V)' },
          ]}
        />
      </section>

      <NumberInput
        label="Mechanische Nennleistung P N"
        unit="kW"
        value={powerStr}
        onChange={setPowerStr}
        error={errors.p}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="cos φ"
          unit="–"
          value={cosStr}
          onChange={setCosStr}
          error={errors.cos}
        />
        <NumberInput
          label="Wirkungsgrad η"
          unit="%"
          value={effStr}
          onChange={setEffStr}
          error={errors.eff}
        />
      </div>

      <QuickChips
        title="Anlaufart"
        chips={availableStartChips}
        current={start}
        onSelect={setStart}
      />
    </div>
  );
}
