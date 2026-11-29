import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SelectField,
  type ResultSecondaryItem,
} from '../components';
import {
  CABLE_TYPES,
  CABLE_TYPE_IDS,
  calculateCableWeight,
  type CableTypeId,
} from '../calc/cableWeight';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const LENGTH_CHIPS = [10, 25, 50, 100].map((v) => ({ value: v, label: `${v} m` }));
const TYPE_OPTIONS = CABLE_TYPE_IDS.map((id) => ({ value: id, label: CABLE_TYPES[id].label }));

export function CableWeightCalculator() {
  const [type, setType] = useState<CableTypeId>('nym5x2_5');
  const [lengthStr, setLengthStr] = useState('100');

  const { result, error, errors } = useMemo(() => {
    const f = { length: parseField(lengthStr, { gt: 0 }, 'Gültige Länge eingeben (> 0 m)') };
    return runCalc(f, () => calculateCableWeight(type, f.length.value!));
  }, [type, lengthStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Gesamtgewicht', value: formatDe(result.totalKg, 1), unit: 'kg' },
            { label: 'Kupferanteil', value: formatDe(result.copperSharePercent, 0), unit: '%' },
            {
              label: 'Gewicht je km',
              value: formatDe(CABLE_TYPES[type].weightKgPerKm, 0),
              unit: 'kg/km',
            },
            {
              label: 'Kupferzahl',
              value: formatDe(CABLE_TYPES[type].copperKgPerKm, 0),
              unit: 'kg/km',
            },
          ]
        : [],
    [result, type]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="scale"
        color="var(--cat-elektro)"
        title="Kabelgewicht & Kupferanteil"
        subtitle="Gesamtgewicht und Kupfergewicht nach Kabeltyp und Länge (Praxis-Richtwerte)."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kupfergewicht"
          primaryValue={formatDe(result.copperKg, 1)}
          primaryUnit="kg"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kupfergewicht"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Länge eingeben.'}
        />
      )}

      <SelectField label="Kabeltyp" value={type} options={TYPE_OPTIONS} onChange={setType} />

      <div className="space-y-2">
        <NumberInput
          label="Länge L"
          unit="m"
          value={lengthStr}
          onChange={setLengthStr}
          error={errors.length}
        />
        <QuickChips
          title="Typische Länge"
          chips={LENGTH_CHIPS}
          current={parseDecimalInput(lengthStr)}
          onSelect={(v) => setLengthStr(String(v))}
        />
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Praxis-Richtwerte: Gewichte weichen je nach Hersteller ab, im Zweifel das Datenblatt prüfen.
      </p>
    </div>
  );
}
