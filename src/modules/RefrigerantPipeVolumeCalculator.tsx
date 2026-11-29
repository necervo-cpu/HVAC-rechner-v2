import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import {
  REFRIGERANT_PIPES,
  calculateRefrigerantPipeVolume,
  type RefrigerantPipeId,
  type RefrigerantPipeResult,
} from '../calc/refrigerantPipeVolume';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const CHIPS = REFRIGERANT_PIPES.map((p) => ({ value: p.id, label: p.label }));

export function RefrigerantPipeVolumeCalculator() {
  const [liquid, setLiquid] = useState<RefrigerantPipeId>('1/4');
  const [suction, setSuction] = useState<RefrigerantPipeId>('1/2');
  const [lengthStr, setLengthStr] = useState('10');

  const { result, error, fieldError } = useMemo<{
    result: RefrigerantPipeResult | null;
    error: string | null;
    fieldError: string | undefined;
  }>(() => {
    const l = parseDecimalInput(lengthStr);
    if (l === null || l <= 0)
      return { result: null, error: null, fieldError: 'Gültige Leitungslänge eingeben (> 0 m)' };
    try {
      return {
        result: calculateRefrigerantPipeVolume(liquid, suction, l),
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
  }, [liquid, suction, lengthStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Flüssigkeitsleitung', value: formatDe(result.liquid.liters, 3), unit: 'l' },
      { label: 'Saugleitung', value: formatDe(result.suction.liters, 3), unit: 'l' },
      { label: 'Gesamtvolumen', value: formatDeTrim(result.total.cm3, 0), unit: 'cm³' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="straighten"
        color="var(--cat-klima)"
        title="Kältemittel-Rohrinhalt"
        subtitle="Innenvolumen von Flüssigkeits- und Saugleitung (Kupfer, Zoll)."
      />

      {result ? (
        <ResultCard
          primaryLabel="Gesamtvolumen beider Leitungen"
          primaryValue={formatDe(result.total.liters, 3)}
          primaryUnit="l"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtvolumen beider Leitungen"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Leitungslänge eingeben.'}
        />
      )}

      <QuickChips title="Flüssigkeitsleitung" chips={CHIPS} current={liquid} onSelect={setLiquid} />
      <QuickChips title="Saugleitung" chips={CHIPS} current={suction} onSelect={setSuction} />

      <NumberInput
        label="Einfache Leitungslänge L"
        unit="m"
        value={lengthStr}
        onChange={setLengthStr}
        error={fieldError}
      />
    </div>
  );
}
