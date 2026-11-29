import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateWpBuffer } from '../calc/wpBufferSizing';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const BLOCK_CHIPS = [
  { value: 1, label: '1 h' },
  { value: 2, label: '2 h' },
];

export function WpBufferSizingCalculator() {
  const {
    presets: { wpBufferSizing: p },
  } = useCalcPresets();
  const [loadStr, setLoadStr] = useState('6');
  const [blockStr, setBlockStr] = useState('2');
  const [dtStr, setDtStr] = useState(() => presetToInputText(p.defaultDeltaT));

  const { result, error, errors } = useMemo(() => {
    const f = {
      load: parseField(loadStr, { gt: 0 }, 'Gültige Heizlast eingeben (> 0 kW)'),
      block: parseField(blockStr, { gt: 0, le: 24 }, 'Sperrzeit zwischen 0 und 24 h eingeben'),
      dt: parseField(dtStr, { gt: 0 }, 'Gültige Spreizung eingeben (> 0 K)'),
    };
    return runCalc(f, () => calculateWpBuffer(f.load.value!, f.block.value!, f.dt.value!));
  }, [loadStr, blockStr, dtStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: 'Nächstgrößerer Standard-Puffer',
        value:
          result.recommendedL === null
            ? `über 1000 l: ${result.parallelCount} Speicher oder Sonderspeicher`
            : String(result.recommendedL),
        unit: result.recommendedL === null ? undefined : 'l',
      },
      { label: 'Zu überbrückende Energie', value: formatDe(result.energyKwh, 1), unit: 'kWh' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="hourglass_empty"
        color="var(--cat-hydraulik)"
        title="WP-Sperrzeit-Pufferspeicher"
        subtitle="Mindestvolumen für die Überbrückung der EVU-Sperrzeit."
      />

      {result ? (
        <ResultCard
          primaryLabel="Mindestvolumen"
          primaryValue={String(result.volumeL)}
          primaryUnit="l"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Mindestvolumen"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Gebäude-Heizlast Q"
        unit="kW"
        value={loadStr}
        onChange={setLoadStr}
        error={errors.load}
      />

      <div className="space-y-2">
        <NumberInput
          label="EVU-Sperrzeit t"
          unit="h"
          value={blockStr}
          onChange={setBlockStr}
          error={errors.block}
        />
        <QuickChips
          title="Typische Sperrzeit"
          chips={BLOCK_CHIPS}
          current={parseDecimalInput(blockStr)}
          onSelect={(v) => setBlockStr(String(v))}
        />
      </div>

      <NumberInput
        label="Nutzbare Speicher-Spreizung ΔT"
        unit="K"
        value={dtStr}
        onChange={setDtStr}
        error={errors.dt}
      />
    </div>
  );
}
