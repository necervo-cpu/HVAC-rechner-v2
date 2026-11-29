import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateLighting } from '../calc/lightingCalc';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const LUX_CHIPS = [
  { value: 150, label: '150 lx Flur' },
  { value: 300, label: '300 lx Büro' },
  { value: 500, label: '500 lx Technik/Werkstatt' },
];

export function LightingCalcCalculator() {
  const {
    presets: { lightingCalc: p },
  } = useCalcPresets();
  const [areaStr, setAreaStr] = useState('20');
  const [luxStr, setLuxStr] = useState('300');
  const [lumenStr, setLumenStr] = useState('3000');
  const [factorStr, setFactorStr] = useState(() => presetToInputText(p.defaultFactor));

  const { result, error, errors } = useMemo(() => {
    const f = {
      area: parseField(areaStr, { gt: 0 }, 'Gültige Fläche eingeben (> 0 m²)'),
      lux: parseField(luxStr, { gt: 0 }, 'Gültige Beleuchtungsstärke eingeben (> 0 lx)'),
      lumen: parseField(lumenStr, { gt: 0 }, 'Gültigen Lichtstrom eingeben (> 0 lm)'),
      factor: parseField(factorStr, { gt: 0, le: 1 }, 'Faktor zwischen 0 und 1 eingeben'),
    };
    return runCalc(f, () =>
      calculateLighting(f.area.value!, f.lux.value!, f.lumen.value!, f.factor.value!)
    );
  }, [areaStr, luxStr, lumenStr, factorStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Rechnerischer Bedarf',
              value: formatDe(result.exactCount, 2),
              unit: 'Leuchten',
            },
            {
              label: 'Erforderlicher Lampenlichtstrom',
              value: formatDeSig(result.requiredLumen, 5),
              unit: 'lm',
            },
            {
              label: 'Erreichte Beleuchtungsstärke',
              value: formatDe(result.achievedLux, 0),
              unit: 'lx',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="lightbulb"
        color="var(--cat-elektro)"
        title="Beleuchtungsstärke & Leuchtenzahl"
        subtitle="Leuchten für eine Ziel-Beleuchtungsstärke nach dem Wirkungsgradverfahren."
      />

      {result ? (
        <ResultCard
          primaryLabel="Benötigte Leuchten"
          primaryValue={String(result.count)}
          primaryUnit="Stück"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Benötigte Leuchten"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Raumfläche A"
        unit="m²"
        value={areaStr}
        onChange={setAreaStr}
        error={errors.area}
      />

      <div className="space-y-2">
        <NumberInput
          label="Ziel-Beleuchtungsstärke E"
          unit="lx"
          value={luxStr}
          onChange={setLuxStr}
          error={errors.lux}
        />
        <QuickChips
          title="Typische Beleuchtungsstärke"
          chips={LUX_CHIPS}
          current={parseDecimalInput(luxStr)}
          onSelect={(v) => setLuxStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Lichtstrom je Leuchte Φ"
          unit="lm"
          value={lumenStr}
          onChange={setLumenStr}
          error={errors.lumen}
        />
        <NumberInput
          label="Wartungs-/Raumwirkungsgrad"
          unit="–"
          value={factorStr}
          onChange={setFactorStr}
          error={errors.factor}
        />
      </div>
    </div>
  );
}
