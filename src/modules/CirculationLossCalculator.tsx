import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  CIRCULATION_STANDARDS,
  CIRCULATION_STANDARD_IDS,
  calculateCirculationLoss,
  type CirculationStandardId,
} from '../calc/circulationLoss';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const STANDARD_OPTIONS = CIRCULATION_STANDARD_IDS.map((id) => ({
  value: id,
  label: CIRCULATION_STANDARDS[id].label,
}));
const HOURS_CHIPS = [6, 12, 18, 24].map((v) => ({ value: v, label: `${v} h` }));

export function CirculationLossCalculator() {
  const {
    presets: { circulationLoss: p },
  } = useCalcPresets();
  const [lengthStr, setLengthStr] = useState('20');
  const [standard, setStandard] = useState<CirculationStandardId>('medium');
  const [hoursStr, setHoursStr] = useState(() => presetToInputText(p.defaultHoursPerDay));
  const [priceStr, setPriceStr] = useState(() => presetToInputText(p.defaultPriceCt));

  const { result, error, errors } = useMemo(() => {
    const f = {
      length: parseField(lengthStr, { gt: 0 }, 'Gültige Leitungslänge eingeben (> 0 m)'),
      hours: parseField(hoursStr, { gt: 0, le: 24 }, 'Laufzeit zwischen 0 und 24 h eingeben'),
      price: parseField(priceStr, { gt: 0 }, 'Gültigen Energiepreis eingeben (> 0 ct/kWh)'),
    };
    return runCalc(f, () =>
      calculateCirculationLoss(
        f.length.value!,
        CIRCULATION_STANDARDS[standard].wattPerM,
        f.hours.value!,
        f.price.value!
      )
    );
  }, [lengthStr, standard, hoursStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Verlustleistung', value: formatDeSig(result.watt, 4), unit: 'W' },
            { label: 'Kosten', value: formatDe(result.euroPerYear, 0), unit: '€/a' },
            {
              label: 'Spezifischer Verlust',
              value: String(CIRCULATION_STANDARDS[standard].wattPerM),
              unit: 'W/m',
            },
          ]
        : [],
    [result, standard]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="loop"
        color="var(--cat-hydraulik)"
        title="Zirkulations-Wärmeverlust"
        subtitle="Verlustleistung, Jahresverlust und Kosten der Zirkulationsleitung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Jahresverlust"
          primaryValue={formatDeSig(result.kwhPerYear, 4)}
          primaryUnit="kWh/a"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Jahresverlust"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="Jahresverlust aktuelle Laufzeit gegen 24 Stunden Dauerbetrieb"
          items={[
            {
              label: `Aktuell (${hoursStr} h/Tag)`,
              value: result.kwhPerYear,
              display: `${formatDeSig(result.kwhPerYear, 4)} kWh/a`,
            },
            {
              label: '24 h Dauerbetrieb',
              value: result.continuousKwhPerYear,
              display: `${formatDeSig(result.continuousKwhPerYear, 4)} kWh/a`,
            },
          ]}
        />
      )}

      <NumberInput
        label="Zirkulationsleitung L"
        unit="m"
        value={lengthStr}
        onChange={setLengthStr}
        error={errors.length}
      />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Dämmstandard
        </span>
        <SegmentedControl
          ariaLabel="Dämmstandard"
          options={STANDARD_OPTIONS}
          value={standard}
          onChange={setStandard}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Laufzeit pro Tag"
          unit="h"
          value={hoursStr}
          onChange={setHoursStr}
          error={errors.hours}
        />
        <QuickChips
          title="Typische Laufzeit"
          chips={HOURS_CHIPS}
          current={parseDecimalInput(hoursStr)}
          onSelect={(v) => setHoursStr(String(v))}
        />
      </div>

      <NumberInput
        label="Energiepreis"
        unit="ct/kWh"
        value={priceStr}
        onChange={setPriceStr}
        error={errors.price}
      />
    </div>
  );
}
