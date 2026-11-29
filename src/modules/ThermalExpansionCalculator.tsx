import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SelectField,
  type ResultSecondaryItem,
} from '../components';
import {
  EXPANSION_MATERIALS,
  EXPANSION_MATERIAL_IDS,
  calculateThermalExpansion,
  type ExpansionMaterialId,
} from '../calc/thermalExpansion';
import { formatDe, formatDeSig } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const MATERIAL_OPTIONS = EXPANSION_MATERIAL_IDS.map((id) => ({
  value: id,
  label: `${EXPANSION_MATERIALS[id].label} (${formatDeSig(EXPANSION_MATERIALS[id].alpha, 3)} mm/(m·K))`,
}));
const DT_CHIPS = [20, 40, 50, 60].map((v) => ({ value: v, label: `${v} K` }));

export function ThermalExpansionCalculator() {
  const [material, setMaterial] = useState<ExpansionMaterialId>('copper');
  const [lengthStr, setLengthStr] = useState('10');
  const [dtStr, setDtStr] = useState('50');

  const { result, error, errors } = useMemo(() => {
    const f = {
      length: parseField(lengthStr, { gt: 0 }, 'Gültige Rohrlänge eingeben (> 0 m)'),
      dt: parseField(dtStr, { gt: 0 }, 'Gültige Temperaturdifferenz eingeben (> 0 K)'),
    };
    return runCalc(f, () => calculateThermalExpansion(material, f.length.value!, f.dt.value!));
  }, [material, lengthStr, dtStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Ausdehnungskoeffizient α',
              value: formatDeSig(EXPANSION_MATERIALS[material].alpha, 3),
              unit: 'mm/(m·K)',
            },
            {
              label: 'Dehnung C-Stahl (Referenz)',
              value: formatDe(result.steelDeltaLmm, 2),
              unit: 'mm',
            },
            { label: 'Verhältnis zu C-Stahl', value: formatDe(result.factorVsSteel, 2), unit: '×' },
          ]
        : [],
    [result, material]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="unfold_more"
        color="var(--cat-hydraulik)"
        title="Rohr-Längenausdehnung"
        subtitle="ΔL = α · L · ΔT für Kupfer, Stahl, Edelstahl und Kunststoffrohre."
      />

      {result ? (
        <ResultCard
          primaryLabel="Längenänderung ΔL"
          primaryValue={formatDe(result.deltaLmm, 2)}
          primaryUnit="mm"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Längenänderung ΔL"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="Längenänderung gewählter Werkstoff gegen C-Stahl"
          items={[
            {
              label: EXPANSION_MATERIALS[material].label,
              value: result.deltaLmm,
              display: `${formatDe(result.deltaLmm, 2)} mm`,
            },
            {
              label: 'C-Stahl (Referenz)',
              value: result.steelDeltaLmm,
              display: `${formatDe(result.steelDeltaLmm, 2)} mm`,
            },
          ]}
        />
      )}

      <SelectField
        label="Werkstoff"
        value={material}
        options={MATERIAL_OPTIONS}
        onChange={setMaterial}
      />
      <NumberInput
        label="Rohrlänge L"
        unit="m"
        value={lengthStr}
        onChange={setLengthStr}
        error={errors.length}
      />

      <div className="space-y-2">
        <NumberInput
          label="Temperaturdifferenz ΔT"
          unit="K"
          value={dtStr}
          onChange={setDtStr}
          error={errors.dt}
        />
        <QuickChips
          title="Typische Temperaturdifferenz"
          chips={DT_CHIPS}
          current={parseDecimalInput(dtStr)}
          onSelect={(v) => setDtStr(String(v))}
        />
      </div>
    </div>
  );
}
